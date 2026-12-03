/**
 * 流式：旧版整包 JSON（v1/v2）→ Lumi v3 ZIP（.lumi）
 * 不整包 JSON.parse，200MB+ 可转。
 *
 *   node scripts/convert-lumi-json-to-v3-zip.mjs "备份.json"
 *   node scripts/convert-lumi-json-to-v3-zip.mjs "备份.json" --slim
 *   node --max-old-space-size=4096 scripts/convert-lumi-json-to-v3-zip.mjs "大档.json" --slim
 *
 * --slim：丢掉字体/剧情配图/相册/语音/缓存侧存（≥40MB 默认开启，可用 --full 强制完整）
 */
import fs from 'node:fs'
import path from 'node:path'
import { zipSync, strToU8 } from 'fflate'

const ARCHIVE_KIND = 'lumi-cloud-archive'
const ARCHIVE_VERSION = 3
const AUTO_SLIM_BYTES = 40 * 1024 * 1024

const SLIM_PHONE_KV_PREFIXES = [
  'wechat-dating-plot-font-',
  'wechat-bubble-side-font-',
  'phone-global-font-',
  'wechat-dating-plot-img-',
  'wechat-album-image-',
  'wechat-user-moment-image-',
  'wechat-favorite-voice-audio-',
  'wechat-shared-record-voice-audio-',
  'wechat-avatar-chrome-',
  'listen-together-',
  'wechat-local-embedding-model-cache-',
  'wechat-dating-vn-line-voice-cache-',
  'wechat-dating-vn-line-tts-req-',
  'wx-pv-anchor-grp:',
  'wx-grp-anchor-pv:',
  'wechat-dm-bullets-v1',
]

function usage() {
  console.error(`用法:
  node scripts/convert-lumi-json-to-v3-zip.mjs <输入.json> [输出.lumi] [--slim|--full]

  --slim  去掉字体/大图/语音/缓存（推荐大档；≥40MB 默认）
  --full  强制完整转换（不精简）`)
  process.exit(1)
}

function skipWs(text, i) {
  const n = text.length
  while (i < n) {
    const c = text.charCodeAt(i)
    if (c === 32 || c === 9 || c === 10 || c === 13) i += 1
    else break
  }
  return i
}

function scanJsonValueEnd(text, start) {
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

  while (i < text.length) {
    const c = text.charCodeAt(i)
    if (
      (c >= 48 && c <= 57) ||
      c === 45 ||
      c === 43 ||
      c === 46 ||
      c === 101 ||
      c === 69 ||
      c === 110 ||
      c === 117 ||
      c === 108 ||
      c === 116 ||
      c === 114 ||
      c === 102 ||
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

function findObjectKeyValueStart(text, objStart, key) {
  const end = scanJsonValueEnd(text, objStart)
  let i = skipWs(text, objStart + 1)
  const needle = `"${key}"`
  while (i < end) {
    if (text[i] === '}') break
    if (text[i] !== '"') {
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
    if (keyRaw === needle) return i
    i = scanJsonValueEnd(text, i)
    i = skipWs(text, i)
    if (text[i] === ',') i = skipWs(text, i + 1)
  }
  return -1
}

function readStringAt(text, start) {
  const end = scanJsonValueEnd(text, start)
  const raw = text.slice(skipWs(text, start), end)
  return { value: JSON.parse(raw), end }
}

function shouldDropPhoneKvKey(key, slim) {
  if (!slim || !key) return false
  return SLIM_PHONE_KV_PREFIXES.some((p) => key.startsWith(p))
}

function shouldDropLsKey(key, slim) {
  if (!slim || !key) return false
  return SLIM_PHONE_KV_PREFIXES.some((p) => key.startsWith(p))
}

function peekPhoneKvKey(slice) {
  const m = slice.match(/"key"\s*:\s*"((?:\\.|[^"\\])*)"/)
  if (!m) return ''
  try {
    return JSON.parse(`"${m[1]}"`)
  } catch {
    return m[1]
  }
}

function iterateObjectEntries(text, objStart, onEntry) {
  const objEnd = scanJsonValueEnd(text, objStart)
  let i = skipWs(text, objStart + 1)
  while (i < objEnd) {
    i = skipWs(text, i)
    if (text[i] === '}') break
    if (text[i] !== '"') throw new Error('对象键须为字符串')
    const { value: key, end: keyEnd } = readStringAt(text, i)
    i = skipWs(text, keyEnd)
    if (text[i] !== ':') throw new Error('对象缺少冒号')
    const valueStart = skipWs(text, i + 1)
    const valueEnd = scanJsonValueEnd(text, valueStart)
    onEntry(key, valueStart, valueEnd)
    i = skipWs(text, valueEnd)
    if (text[i] === ',') i = skipWs(text, i + 1)
  }
  return objEnd
}

function iterateArrayValues(text, arrStart, onItem) {
  const arrEnd = scanJsonValueEnd(text, arrStart)
  let i = skipWs(text, arrStart + 1)
  while (i < arrEnd) {
    i = skipWs(text, i)
    if (text[i] === ']') break
    const itemStart = i
    const itemEnd = scanJsonValueEnd(text, itemStart)
    onItem(text.slice(itemStart, itemEnd))
    i = skipWs(text, itemEnd)
    if (text[i] === ',') i = skipWs(text, i + 1)
  }
  return arrEnd
}

const argv = process.argv.slice(2).filter((a) => a !== '--')
const forceSlim = argv.includes('--slim')
const forceFull = argv.includes('--full')
const positional = argv.filter((a) => a !== '--slim' && a !== '--full')
const inputPath = positional[0]
if (!inputPath) usage()

const absIn = path.resolve(inputPath)
if (!fs.existsSync(absIn)) {
  console.error('找不到文件:', absIn)
  process.exit(1)
}

const sizeBytes = fs.statSync(absIn).size
const slim = forceFull ? false : forceSlim || sizeBytes >= AUTO_SLIM_BYTES
const absOut =
  positional[1] != null
    ? path.resolve(positional[1])
    : absIn.replace(/\.(json|lumi)$/i, '') + (slim ? '.slim.lumi' : '.lumi')

console.log(`读取 ${absIn} (${(sizeBytes / 1e6).toFixed(1)} MB)…`)
if (slim) console.log('模式: slim（剔除字体/配图/语音/缓存）')
else console.log('模式: full（完整转换）')

let text
try {
  text = fs.readFileSync(absIn, 'utf8')
} catch (e) {
  console.error('读取失败:', e instanceof Error ? e.message : e)
  process.exit(1)
}

console.log('流式扫描（不整包 JSON.parse）…')

const rootStart = skipWs(text, 0)
if (text[rootStart] !== '{') {
  console.error('根节点须为对象')
  process.exit(1)
}

const kindStart = findObjectKeyValueStart(text, rootStart, 'kind')
if (kindStart < 0) {
  console.error('缺少 kind')
  process.exit(1)
}
const kind = JSON.parse(text.slice(kindStart, scanJsonValueEnd(text, kindStart)))
if (kind !== ARCHIVE_KIND) {
  console.error('不是 Lumi 归档')
  process.exit(1)
}

const verStart = findObjectKeyValueStart(text, rootStart, 'version')
if (verStart < 0) {
  console.error('缺少 version')
  process.exit(1)
}
const ver = Number(JSON.parse(text.slice(verStart, scanJsonValueEnd(text, verStart))))
if (ver !== 1 && ver !== 2) {
  console.error(`仅支持 v1/v2，当前 ${ver}`)
  process.exit(1)
}

const files = {}
const storeMeta = {}
let slimDropped = 0
let lsRows = 0

const lsStart = findObjectKeyValueStart(text, rootStart, 'localStorage')
if (lsStart < 0 || text[skipWs(text, lsStart)] !== '{') {
  console.error('缺少 localStorage')
  process.exit(1)
}

const lsParts = []
iterateObjectEntries(text, lsStart, (key, valueStart, valueEnd) => {
  if (shouldDropLsKey(key, slim)) {
    slimDropped += 1
    return
  }
  const vRaw = text.slice(valueStart, valueEnd)
  let vJson
  try {
    const parsed = JSON.parse(vRaw)
    if (parsed === null || parsed === undefined) vJson = 'null'
    else if (typeof parsed === 'string') vJson = JSON.stringify(parsed)
    else vJson = JSON.stringify(JSON.stringify(parsed))
  } catch {
    return
  }
  lsParts.push(`{"k":${JSON.stringify(key)},"v":${vJson}}\n`)
  lsRows += 1
})
files['localStorage.ndjson'] = strToU8(lsParts.join(''))
console.log('localStorage 行数', lsRows)

let dbName = null
let dbVersion = null

if (ver >= 2) {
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
    const dvStart = findObjectKeyValueStart(text, idbStart, 'dbVersion')
    if (dvStart >= 0) {
      try {
        const n = Number(JSON.parse(text.slice(dvStart, scanJsonValueEnd(text, dvStart))))
        if (Number.isFinite(n)) dbVersion = n
      } catch {
        /* ignore */
      }
    }
    if (!dbName) dbName = 'wechat-personas-v1'

    const storesStart = findObjectKeyValueStart(text, idbStart, 'stores')
    if (storesStart >= 0 && text[skipWs(text, storesStart)] === '{') {
      iterateObjectEntries(text, storesStart, (storeName, valueStart) => {
        const arrAt = skipWs(text, valueStart)
        if (text[arrAt] !== '[') return
        console.log('编码 store', storeName, '…')
        const parts = []
        let rows = 0
        let chars = 0
        let dropped = 0
        iterateArrayValues(text, arrAt, (raw) => {
          if (slim && storeName === 'phoneKv') {
            const key = peekPhoneKvKey(raw)
            if (shouldDropPhoneKvKey(key, true)) {
              dropped += 1
              slimDropped += 1
              return
            }
          }
          parts.push(raw, '\n')
          chars += raw.length + 1
          rows += 1
        })
        if (dropped) console.log('  slim 丢弃', dropped, '行')
        storeMeta[storeName] = { rows, approxChars: chars }
        files[`idb/${storeName}.ndjson`] = strToU8(parts.join(''))
      })
    }
  }
}

// 尽早释放源文本引用（V8 未必立刻回收，但有助于大档）
text = ''

const manifest = {
  kind: ARCHIVE_KIND,
  version: ARCHIVE_VERSION,
  exportedAt: Date.now(),
  dbName,
  dbVersion,
  stores: storeMeta,
  localStorageRows: lsRows,
  meta: {
    generator: 'Lumi Phone · convert-lumi-json-to-v3-zip (stream)',
    note: slim
      ? `流式转换自旧版 JSON（v${ver}）；slim 已剔除侧存 ${slimDropped} 行。`
      : `流式转换自旧版 JSON（v${ver}）。`,
    slim: slim || undefined,
    slimDroppedRows: slim ? slimDropped : undefined,
  },
}
files['manifest.json'] = strToU8(JSON.stringify(manifest))

console.log('压缩 ZIP…')
let zipped
try {
  zipped = zipSync(files, { level: 6 })
} catch (e) {
  console.error('ZIP 失败:', e instanceof Error ? e.message : e)
  process.exit(1)
}
for (const k of Object.keys(files)) delete files[k]

fs.writeFileSync(absOut, zipped)
console.log(`已写出 ${absOut} (${(zipped.byteLength / 1e6).toFixed(1)} MB)`)
if (slim) console.log(`slim 共丢弃 ${slimDropped} 行`)
console.log('请在 Lumi「数据中心 → 恢复导入」选择该 .lumi。')
