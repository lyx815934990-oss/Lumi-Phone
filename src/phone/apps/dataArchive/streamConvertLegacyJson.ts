/**
 * 流式把旧版整包 JSON（v1/v2）转成 v3 .lumi ZIP。
 * 不整包 JSON.parse：按值扫描边界，IDB 行尽量原样抄成 NDJSON，峰值远低于整树解析。
 * 200MB+ 大档请开 slim（默认建议），边扫边丢掉字体/大图/语音侧存。
 */
import { strToU8, zipSync } from 'fflate'
import {
  shouldSlimDropLocalStorageKey,
  shouldSlimDropPhoneKvKey,
} from './archiveUserDataFilter'
import { ARCHIVE_KIND, ARCHIVE_VERSION, WECHAT_PERSONA_DB_NAME } from './constants'
import type { LumiZipManifest, LumiZipManifestStoreMeta } from './lumiArchiveZip'

export type StreamConvertOptions = {
  slim?: boolean
  /** 进度回调（0–1），可选 */
  onProgress?: (ratio: number, label: string) => void
  /** 每隔多少行让出事件循环 */
  yieldEvery?: number
}

export type StreamConvertResult = {
  blob: Blob
  approxBytes: number
  manifest: LumiZipManifest
  fromVersion: 1 | 2
  slimDropped: number
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0)
  })
}

function skipWs(text: string, i: number): number {
  const n = text.length
  while (i < n) {
    const c = text.charCodeAt(i)
    if (c === 32 || c === 9 || c === 10 || c === 13) i += 1
    else break
  }
  return i
}

/** 从 start 起扫描一个完整 JSON 值，返回值结束后的下一个下标（不含） */
export function scanJsonValueEnd(text: string, start: number): number {
  let i = skipWs(text, start)
  if (i >= text.length) throw new Error('JSON 值扫描越界')
  const ch = text[i]

  if (ch === '"') {
    i += 1
    while (i < text.length) {
      const c = text[i]
      if (c === '\\') {
        i += 2
        continue
      }
      if (c === '"') return i + 1
      i += 1
    }
    throw new Error('字符串未闭合')
  }

  if (ch === '{' || ch === '[') {
    const open = ch
    const close = ch === '{' ? '}' : ']'
    let depth = 1
    i += 1
    while (i < text.length && depth > 0) {
      const c = text[i]
      if (c === '"') {
        i += 1
        while (i < text.length) {
          const s = text[i]
          if (s === '\\') {
            i += 2
            continue
          }
          if (s === '"') {
            i += 1
            break
          }
          i += 1
        }
        continue
      }
      if (c === open) depth += 1
      else if (c === close) depth -= 1
      i += 1
    }
    if (depth !== 0) throw new Error('括号未闭合')
    return i
  }

  // number / literal
  while (i < text.length) {
    const c = text.charCodeAt(i)
    if (
      (c >= 48 && c <= 57) ||
      c === 45 ||
      c === 43 ||
      c === 46 ||
      c === 101 ||
      c === 69 ||
      c === 110 || // n ull
      c === 117 ||
      c === 108 ||
      c === 116 || // t rue
      c === 114 ||
      c === 102 || // f alse
      c === 97 ||
      c === 115
    ) {
      i += 1
      continue
    }
    break
  }
  return i
}

/** 在 object 内找 `"name"` 键，返回 value 起始下标；找不到返回 -1 */
function findObjectKeyValueStart(text: string, objStart: number, key: string): number {
  const end = scanJsonValueEnd(text, objStart)
  let i = skipWs(text, objStart + 1)
  const needle = `"${key}"`
  while (i < end) {
    if (text[i] === '}') break
    if (text[i] !== '"') {
      // 容错：跳到下一引号
      const next = text.indexOf('"', i)
      if (next < 0 || next >= end) return -1
      i = next
      continue
    }
    const keyEnd = scanJsonValueEnd(text, i)
    const keyRaw = text.slice(i, keyEnd)
    i = skipWs(text, keyEnd)
    if (text[i] !== ':') return -1
    i = skipWs(text, i + 1)
    if (keyRaw === needle || keyRaw === `"${key}"`) return i
    i = scanJsonValueEnd(text, i)
    i = skipWs(text, i)
    if (text[i] === ',') i = skipWs(text, i + 1)
  }
  return -1
}

function readStringAt(text: string, start: number): { value: string; end: number } {
  const end = scanJsonValueEnd(text, start)
  const raw = text.slice(skipWs(text, start), end)
  return { value: JSON.parse(raw) as string, end }
}

function peekPhoneKvKeyFromObjectSlice(slice: string): string {
  // 快路径：多数行是 {"key":"...", "value":...}
  const m = slice.match(/"key"\s*:\s*"((?:\\.|[^"\\])*)"/)
  if (!m) return ''
  try {
    return JSON.parse(`"${m[1]}"`) as string
  } catch {
    return m[1]
  }
}

type NdjsonBuf = { parts: string[]; chars: number; rows: number }

function ndjsonPush(buf: NdjsonBuf, line: string) {
  buf.parts.push(line)
  if (!line.endsWith('\n')) buf.parts.push('\n')
  buf.chars += line.length + (line.endsWith('\n') ? 0 : 1)
  buf.rows += 1
}

function ndjsonJoin(buf: NdjsonBuf): string {
  const t = buf.parts.join('')
  buf.parts.length = 0
  return t
}

async function iterateObjectEntries(
  text: string,
  objStart: number,
  onEntry: (key: string, valueStart: number, valueEnd: number) => void | Promise<void>,
  yieldEvery: number,
): Promise<number> {
  const objEnd = scanJsonValueEnd(text, objStart)
  let i = skipWs(text, objStart + 1)
  let n = 0
  while (i < objEnd) {
    i = skipWs(text, i)
    if (text[i] === '}') break
    if (text[i] !== '"') throw new Error('对象键须为字符串')
    const { value: key, end: keyEnd } = readStringAt(text, i)
    i = skipWs(text, keyEnd)
    if (text[i] !== ':') throw new Error('对象缺少冒号')
    const valueStart = skipWs(text, i + 1)
    const valueEnd = scanJsonValueEnd(text, valueStart)
    await onEntry(key, valueStart, valueEnd)
    n += 1
    if (yieldEvery > 0 && n % yieldEvery === 0) await yieldToUi()
    i = skipWs(text, valueEnd)
    if (text[i] === ',') i = skipWs(text, i + 1)
  }
  return objEnd
}

async function iterateArrayValues(
  text: string,
  arrStart: number,
  onItem: (itemStart: number, itemEnd: number, raw: string) => void | Promise<void>,
  yieldEvery: number,
): Promise<number> {
  const arrEnd = scanJsonValueEnd(text, arrStart)
  let i = skipWs(text, arrStart + 1)
  let n = 0
  while (i < arrEnd) {
    i = skipWs(text, i)
    if (text[i] === ']') break
    const itemStart = i
    const itemEnd = scanJsonValueEnd(text, itemStart)
    const raw = text.slice(itemStart, itemEnd)
    await onItem(itemStart, itemEnd, raw)
    n += 1
    if (yieldEvery > 0 && n % yieldEvery === 0) await yieldToUi()
    i = skipWs(text, itemEnd)
    if (text[i] === ',') i = skipWs(text, i + 1)
  }
  return arrEnd
}

/**
 * 流式转换：text 为整文件 UTF-8 字符串（仍占一份文件体积，但不再叠整棵 parse 树）。
 */
export async function streamConvertLegacyLumiJsonTextToV3Zip(
  text: string,
  options: StreamConvertOptions = {},
): Promise<StreamConvertResult> {
  const slim = options.slim === true
  const yieldEvery = options.yieldEvery ?? 80
  const onProgress = options.onProgress

  onProgress?.(0.02, '定位归档结构…')

  const rootStart = skipWs(text, 0)
  if (text[rootStart] !== '{') throw new Error('归档格式无效（根节点须为对象）。')

  const kindStart = findObjectKeyValueStart(text, rootStart, 'kind')
  if (kindStart < 0) throw new Error('不是 Lumi 数据中心归档文件（缺少识别标记）。')
  const kindEnd = scanJsonValueEnd(text, kindStart)
  const kind = JSON.parse(text.slice(kindStart, kindEnd)) as unknown
  if (kind !== ARCHIVE_KIND) throw new Error('不是 Lumi 数据中心归档文件（缺少识别标记）。')

  const verStart = findObjectKeyValueStart(text, rootStart, 'version')
  if (verStart < 0) throw new Error('归档缺少 version。')
  const ver = Number(JSON.parse(text.slice(verStart, scanJsonValueEnd(text, verStart))))
  if (ver !== 1 && ver !== 2) {
    throw new Error(`仅支持转换 v1/v2 整包 JSON，当前 version=${String(ver)}。`)
  }

  let exportedAt = Date.now()
  const expStart = findObjectKeyValueStart(text, rootStart, 'exportedAt')
  if (expStart >= 0) {
    try {
      const n = Number(JSON.parse(text.slice(expStart, scanJsonValueEnd(text, expStart))))
      if (Number.isFinite(n)) exportedAt = n
    } catch {
      /* ignore */
    }
  }

  const files: Record<string, Uint8Array> = {}
  const storeMeta: Record<string, LumiZipManifestStoreMeta> = {}
  let slimDropped = 0
  let approxBytes = 0

  // —— localStorage → ndjson ——
  onProgress?.(0.08, '编码设置键…')
  const lsStart = findObjectKeyValueStart(text, rootStart, 'localStorage')
  if (lsStart < 0 || text[skipWs(text, lsStart)] !== '{') {
    throw new Error('归档中缺少 localStorage 快照。')
  }
  const lsBuf: NdjsonBuf = { parts: [], chars: 0, rows: 0 }
  await iterateObjectEntries(
    text,
    lsStart,
    (key, valueStart, valueEnd) => {
      if (slim && shouldSlimDropLocalStorageKey(key)) {
        slimDropped += 1
        return
      }
      const vRaw = text.slice(valueStart, valueEnd)
      let vJson: string
      try {
        const parsed = JSON.parse(vRaw) as unknown
        if (parsed === null || parsed === undefined) vJson = 'null'
        else if (typeof parsed === 'string') vJson = JSON.stringify(parsed)
        else vJson = JSON.stringify(JSON.stringify(parsed))
      } catch {
        return
      }
      ndjsonPush(lsBuf, `{"k":${JSON.stringify(key)},"v":${vJson}}`)
    },
    yieldEvery,
  )
  const localStorageRows = lsBuf.rows
  const lsText = ndjsonJoin(lsBuf)
  files['localStorage.ndjson'] = strToU8(lsText)
  approxBytes += lsText.length

  let dbName: string | null = null
  let dbVersion: number | null = null

  if (ver >= 2) {
    onProgress?.(0.2, '扫描 IndexedDB 快照…')
    const idbStart = findObjectKeyValueStart(text, rootStart, 'wechatIndexedDb')
    if (idbStart >= 0 && text[skipWs(text, idbStart)] === '{') {
      const nameStart = findObjectKeyValueStart(text, idbStart, 'dbName')
      if (nameStart >= 0) {
        try {
          const n = JSON.parse(text.slice(nameStart, scanJsonValueEnd(text, nameStart)))
          if (typeof n === 'string' && n.trim()) dbName = n.trim()
        } catch {
          /* ignore */
        }
      }
      const verKeyStart = findObjectKeyValueStart(text, idbStart, 'dbVersion')
      if (verKeyStart >= 0) {
        try {
          const n = Number(JSON.parse(text.slice(verKeyStart, scanJsonValueEnd(text, verKeyStart))))
          if (Number.isFinite(n)) dbVersion = n
        } catch {
          /* ignore */
        }
      }
      if (!dbName) dbName = WECHAT_PERSONA_DB_NAME

      const storesStart = findObjectKeyValueStart(text, idbStart, 'stores')
      if (storesStart >= 0 && text[skipWs(text, storesStart)] === '{') {
        let storeIndex = 0
        await iterateObjectEntries(
          text,
          storesStart,
          async (storeName, valueStart) => {
            storeIndex += 1
            onProgress?.(Math.min(0.2 + storeIndex * 0.08, 0.9), `编码 IndexedDB · ${storeName}…`)
            const arrAt = skipWs(text, valueStart)
            if (text[arrAt] !== '[') return
            const buf: NdjsonBuf = { parts: [], chars: 0, rows: 0 }
            await iterateArrayValues(
              text,
              arrAt,
              (_a, _b, raw) => {
                if (slim && storeName === 'phoneKv') {
                  const key = peekPhoneKvKeyFromObjectSlice(raw)
                  if (key && shouldSlimDropPhoneKvKey(key)) {
                    slimDropped += 1
                    return
                  }
                }
                ndjsonPush(buf, raw)
              },
              yieldEvery,
            )
            const rowCount = buf.rows
            const approxChars = buf.chars
            const body = ndjsonJoin(buf)
            storeMeta[storeName] = { rows: rowCount, approxChars }
            files[`idb/${storeName}.ndjson`] = strToU8(body)
            approxBytes += approxChars
          },
          0,
        )
      }
    }
  }

  onProgress?.(0.92, '打包 ZIP…')
  const manifest: LumiZipManifest = {
    kind: ARCHIVE_KIND,
    version: ARCHIVE_VERSION,
    exportedAt,
    dbName,
    dbVersion,
    stores: storeMeta,
    localStorageRows,
    meta: {
      generator: 'Lumi Phone · streamConvertLegacyJson',
      note: slim
        ? `流式转换自旧版 JSON（v${ver}）；slim 已剔除字体/大图/语音等侧存 ${slimDropped} 行。`
        : `流式转换自旧版整包 JSON（v${ver}）的 v3 分片包。`,
    },
  }
  const manifestText = JSON.stringify(manifest)
  files['manifest.json'] = strToU8(manifestText)
  approxBytes += manifestText.length

  let zipped: Uint8Array
  try {
    zipped = zipSync(files, { level: 6 })
  } catch (e) {
    throw e instanceof Error ? e : new Error('打包 ZIP 失败')
  } finally {
    for (const k of Object.keys(files)) delete files[k]
  }

  const copy = new Uint8Array(zipped.byteLength)
  copy.set(zipped)
  const blob = new Blob([copy], { type: 'application/octet-stream' })
  onProgress?.(1, '完成')
  return {
    blob,
    approxBytes: Math.max(approxBytes, zipped.byteLength),
    manifest,
    fromVersion: ver as 1 | 2,
    slimDropped,
  }
}

/** ≥ 此体积默认建议 / 自动开启 slim */
export const STREAM_CONVERT_AUTO_SLIM_BYTES = 40 * 1024 * 1024
