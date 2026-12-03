import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { ARCHIVE_KIND, ARCHIVE_VERSION, WECHAT_PERSONA_DB_NAME } from './constants'

export type LumiZipManifestStoreMeta = {
  rows: number
  approxChars: number
}

export type LumiZipManifest = {
  kind: typeof ARCHIVE_KIND
  version: typeof ARCHIVE_VERSION
  exportedAt: number
  dbName: string | null
  dbVersion: number | null
  stores: Record<string, LumiZipManifestStoreMeta>
  localStorageRows: number
  meta: { generator: string; note: string }
}

const te = new TextEncoder()

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0)
  })
}

/** ZIP 本地文件头魔数 PK\\x03\\x04 */
export function isZipArchiveBytes(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
}

/** 逐行扫 NDJSON，避免 text.split('\\n') 一次生成巨数组 */
export function* iterateNdjsonLines(text: string): Generator<string> {
  let start = 0
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) !== 10) continue
    if (i > start) {
      const line = text.slice(start, i)
      if (line.trim()) yield line
    }
    start = i + 1
  }
  if (start < text.length) {
    const line = text.slice(start)
    if (line.trim()) yield line
  }
}

export async function* parseNdjsonRecords(text: string): AsyncGenerator<unknown> {
  let n = 0
  for (const line of iterateNdjsonLines(text)) {
    try {
      yield JSON.parse(line) as unknown
    } catch {
      /* 坏行跳过 */
    }
    n += 1
    if (n % 40 === 0) await yieldToUi()
  }
}

function rowsToNdjson(rows: unknown[]): { text: string; approxChars: number } {
  const parts: string[] = []
  let approxChars = 0
  for (let i = 0; i < rows.length; i += 1) {
    let line: string
    try {
      line = JSON.stringify(rows[i])
    } catch {
      continue
    }
    parts.push(line)
    parts.push('\n')
    approxChars += line.length + 1
    ;(rows as unknown[])[i] = undefined
  }
  return { text: parts.join(''), approxChars }
}

function localStorageToNdjson(snap: Record<string, string | null>): {
  text: string
  rows: number
  approxChars: number
} {
  const parts: string[] = []
  let rows = 0
  let approxChars = 0
  for (const key of Object.keys(snap)) {
    const v = snap[key] ?? null
    const line = JSON.stringify({ k: key, v })
    parts.push(line)
    parts.push('\n')
    approxChars += line.length + 1
    rows += 1
    delete snap[key]
  }
  return { text: parts.join(''), rows, approxChars }
}

/**
 * 将旧版整包 JSON（v1/v2，已 parse）转为 v3 ZIP Blob。
 * 边编码边丢掉 store / localStorage 字段，减轻峰值内存。
 */
export async function convertLegacyLumiJsonObjectToV3ZipBlob(
  parsed: Record<string, unknown>,
): Promise<{ blob: Blob; approxBytes: number; manifest: LumiZipManifest; fromVersion: 1 | 2 }> {
  if (parsed.kind !== ARCHIVE_KIND) {
    throw new Error('不是 Lumi 数据中心归档文件（缺少识别标记）。')
  }
  const ver = Number(parsed.version)
  if (ver !== 1 && ver !== 2) {
    throw new Error(
      `仅支持转换 v1/v2 整包 JSON，当前 version=${String(parsed.version)}。`,
    )
  }

  const lsRaw = parsed.localStorage
  if (!lsRaw || typeof lsRaw !== 'object' || Array.isArray(lsRaw)) {
    throw new Error('归档中缺少 localStorage 快照。')
  }

  const localStorageSnap: Record<string, string | null> = {}
  for (const [k, v] of Object.entries(lsRaw as Record<string, unknown>)) {
    if (!k.trim()) continue
    if (v === null || v === undefined) localStorageSnap[k] = null
    else if (typeof v === 'string') localStorageSnap[k] = v
    else {
      try {
        localStorageSnap[k] = JSON.stringify(v)
      } catch {
        /* skip bad value */
      }
    }
  }
  try {
    ;(parsed as { localStorage?: unknown }).localStorage = undefined
  } catch {
    /* ignore */
  }
  await yieldToUi()

  let idb: {
    dbName: string
    dbVersion: number
    stores: Record<string, unknown[]>
  } | null = null

  if (ver >= 2) {
    const idbRaw = parsed.wechatIndexedDb
    if (idbRaw && typeof idbRaw === 'object' && !Array.isArray(idbRaw)) {
      const bag = idbRaw as Record<string, unknown>
      const storesRaw = bag.stores
      if (storesRaw && typeof storesRaw === 'object' && !Array.isArray(storesRaw)) {
        const stores: Record<string, unknown[]> = {}
        for (const [name, rows] of Object.entries(storesRaw as Record<string, unknown>)) {
          if (!Array.isArray(rows)) continue
          stores[name] = rows as unknown[]
        }
        idb = {
          dbName:
            typeof bag.dbName === 'string' && bag.dbName.trim()
              ? bag.dbName.trim()
              : WECHAT_PERSONA_DB_NAME,
          dbVersion: typeof bag.dbVersion === 'number' ? bag.dbVersion : 1,
          stores,
        }
      }
      try {
        ;(parsed as { wechatIndexedDb?: unknown }).wechatIndexedDb = undefined
      } catch {
        /* ignore */
      }
    }
  }
  await yieldToUi()

  const built = await buildLumiZipBlob(localStorageSnap, idb, {
    exportedAt: typeof parsed.exportedAt === 'number' ? parsed.exportedAt : Date.now(),
    generator: 'Lumi Phone · Legacy JSON → v3',
    note: `由旧版整包 JSON（v${ver}）自动转换的 v3 分片包。`,
  })
  return { ...built, fromVersion: ver as 1 | 2 }
}

/** 解析 UTF-8 文本后转为 v3 ZIP */
export async function convertLegacyLumiJsonTextToV3ZipBlob(
  text: string,
): Promise<{ blob: Blob; approxBytes: number; manifest: LumiZipManifest; fromVersion: 1 | 2 }> {
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    throw new Error('文件不是有效的 JSON，无法解析。')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('归档格式无效（根节点须为对象）。')
  }
  return convertLegacyLumiJsonObjectToV3ZipBlob(parsed as Record<string, unknown>)
}

/**
 * 将已过滤的 localStorage + IDB 快照打成 v3 ZIP Blob。
 * 边编码边丢掉 store 数组，避免再叠一份巨型 JSON 根对象。
 */
export async function buildLumiZipBlob(
  localStorageSnap: Record<string, string | null>,
  idb: {
    dbName: string
    dbVersion: number
    stores: Record<string, unknown[]>
  } | null,
  metaOverride?: {
    exportedAt?: number
    generator?: string
    note?: string
  },
): Promise<{ blob: Blob; approxBytes: number; manifest: LumiZipManifest }> {
  const files: Record<string, Uint8Array> = {}
  const storeMeta: Record<string, LumiZipManifestStoreMeta> = {}
  let approxBytes = 0

  const ls = localStorageToNdjson(localStorageSnap)
  files['localStorage.ndjson'] = strToU8(ls.text)
  approxBytes += ls.approxChars
  await yieldToUi()

  if (idb) {
    const names = Object.keys(idb.stores)
    for (const storeName of names) {
      const rows = idb.stores[storeName] ?? []
      const { text, approxChars } = rowsToNdjson(rows)
      storeMeta[storeName] = { rows: rows.length, approxChars }
      files[`idb/${storeName}.ndjson`] = strToU8(text)
      approxBytes += approxChars
      delete idb.stores[storeName]
      await yieldToUi()
    }
  }

  const manifest: LumiZipManifest = {
    kind: ARCHIVE_KIND,
    version: ARCHIVE_VERSION,
    exportedAt: metaOverride?.exportedAt ?? Date.now(),
    dbName: idb?.dbName ?? null,
    dbVersion: idb?.dbVersion ?? null,
    stores: storeMeta,
    localStorageRows: ls.rows,
    meta: {
      generator: metaOverride?.generator ?? 'Lumi Phone · Data Archive',
      note:
        metaOverride?.note ??
        (idb
          ? 'v3 ZIP：localStorage.ndjson + idb/*.ndjson；已排除代码内置默认项与可重建缓存。'
          : 'v3 ZIP：仅 localStorage.ndjson；已排除代码内置默认项与可重建缓存。'),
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
  return { blob, approxBytes: Math.max(approxBytes, zipped.byteLength), manifest }
}

export type UnzippedLumiArchive = {
  manifest: LumiZipManifest
  /** path -> utf8 text；调用方处理完应 delete */
  files: Record<string, string>
}

export function unzipLumiArchive(bytes: Uint8Array): UnzippedLumiArchive {
  let unzipped: Record<string, Uint8Array>
  try {
    unzipped = unzipSync(bytes)
  } catch {
    throw new Error('无法解压归档：不是有效的 Lumi ZIP（.lumi）文件。')
  }

  const manifestBytes = unzipped['manifest.json']
  if (!manifestBytes) {
    throw new Error('归档缺少 manifest.json，不是 Lumi v3 数据包。')
  }

  let manifest: LumiZipManifest
  try {
    manifest = JSON.parse(strFromU8(manifestBytes)) as LumiZipManifest
  } catch {
    throw new Error('manifest.json 无法解析。')
  }

  if (manifest.kind !== ARCHIVE_KIND) {
    throw new Error('不是 Lumi 数据中心归档文件（缺少识别标记）。')
  }
  if (Number(manifest.version) !== ARCHIVE_VERSION) {
    throw new Error(`ZIP 归档版本不支持：${String(manifest.version)}（需要 ${ARCHIVE_VERSION}）。`)
  }

  const files: Record<string, string> = {}
  for (const [path, data] of Object.entries(unzipped)) {
    if (path === 'manifest.json') continue
    files[path] = strFromU8(data)
  }

  return { manifest, files }
}

export function idbNdjsonPath(storeName: string): string {
  return `idb/${storeName}.ndjson`
}

export function defaultZipDbName(manifest: LumiZipManifest): string {
  return manifest.dbName?.trim() || WECHAT_PERSONA_DB_NAME
}

/** 粗估未压缩字符体积（用于大档提示） */
export function estimateUnzippedChars(files: Record<string, string>, manifest: LumiZipManifest): number {
  let n = 0
  for (const t of Object.values(files)) n += t.length
  n += JSON.stringify(manifest).length
  return n
}

export function utf8BytesOf(s: string): number {
  try {
    return te.encode(s).length
  } catch {
    return s.length * 2
  }
}
