import {
  ARCHIVE_JSON_VERSIONS,
  ARCHIVE_KIND,
  ARCHIVE_VERSION,
  LUMI_ARCHIVE_IMPORTED_EVENT,
} from './constants'
import {
  filterIdbSnapshotForUserData,
  filterLocalStorageSnapshotForUserData,
} from './archiveUserDataFilter'
import {
  buildLumiZipBlob,
  convertLegacyLumiJsonTextToV3ZipBlob,
  estimateUnzippedChars,
  idbNdjsonPath,
  isZipArchiveBytes,
  parseNdjsonRecords,
  unzipLumiArchive,
} from './lumiArchiveZip'
import {
  STREAM_CONVERT_AUTO_SLIM_BYTES,
  streamConvertLegacyLumiJsonTextToV3Zip,
} from './streamConvertLegacyJson'
import {
  dumpWeChatPersonaIndexedDbSnapshot,
  restoreWeChatPersonaIndexedDbFromStoreIterators,
  restoreWeChatPersonaIndexedDbSnapshot,
} from './scanWeChatPersonaIndexedDb'

export type LumiCloudArchive = {
  kind: typeof ARCHIVE_KIND
  /** 1：仅 localStorage；2：含 wechatIndexedDb；3：见 ZIP manifest */
  version: 1 | 2 | 3
  exportedAt: number
  localStorage: Record<string, string | null>
  wechatIndexedDb?: {
    dbName: string
    dbVersion: number
    stores: Record<string, unknown[]>
  }
  meta: { generator: string; note?: string }
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0)
  })
}

/** 粗估 localStorage 体积（字符数），用于导出前提示 */
export function estimateLocalStorageChars(): number {
  if (typeof localStorage === 'undefined') return 0
  let n = 0
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i)
    if (!key) continue
    n += key.length
    n += (localStorage.getItem(key) ?? '').length
  }
  return n
}

export function collectLocalStorageSnapshot(): Record<string, string | null> {
  const out: Record<string, string | null> = {}
  if (typeof localStorage === 'undefined') return out
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i)
    if (!key) continue
    out[key] = localStorage.getItem(key)
  }
  return out
}

/** 默认归档主文件名（不含后缀） */
export function defaultLumiArchiveBaseName(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `Lumi_Archive_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`
}

function sanitizeUserArchiveBaseName(input: string): string {
  let t = input.replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_').replace(/\s+/g, ' ').trim()
  t = t.replace(/\.(lumi|json)$/i, '')
  t = t.replace(/^\.+/, '').replace(/\.+$/g, '').trim()
  if (t.length > 100) t = t.slice(0, 100)
  return t
}

/** 生成安全下载文件名：v3 默认 .lumi（ZIP） */
export function buildLumiArchiveDownloadFilename(userLabel: string | null | undefined): string {
  const cleaned = sanitizeUserArchiveBaseName(userLabel ?? '')
  const base = cleaned || defaultLumiArchiveBaseName()
  return `${base}.lumi`
}

function toExportError(error: unknown): Error {
  if (error instanceof Error) {
    const msg = error.message || ''
    const name = error.name || ''
    if (
      name === 'RangeError' ||
      /out of memory|allocation failed|invalid string length|maximum call stack/i.test(msg)
    ) {
      return new Error(
        '本机数据过大，导出时内存不足。请先删掉部分桌面组件大图 / 名片自定义字体后再试，或换电脑浏览器导出。',
      )
    }
    return error
  }
  return new Error('导出失败')
}

function isIosLike(): boolean {
  if (typeof navigator === 'undefined') return false
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

export async function exportDataToFile(options?: {
  /** 用户自定义主文件名，可不含后缀；非法字符会替换为下划线 */
  displayName?: string | null
}): Promise<{ blob: Blob; filename: string; approxBytes: number }> {
  await yieldToUi()
  const idbRaw = await dumpWeChatPersonaIndexedDbSnapshot()
  await yieldToUi()
  const lsRaw = collectLocalStorageSnapshot()
  await yieldToUi()

  const localStorageSnap = filterLocalStorageSnapshotForUserData(lsRaw)
  const idbSnap = idbRaw ? filterIdbSnapshotForUserData(idbRaw) : null
  await yieldToUi()

  let blob: Blob
  let approxBytes: number
  try {
    const built = await buildLumiZipBlob(localStorageSnap, idbSnap)
    blob = built.blob
    approxBytes = built.approxBytes
  } catch (e) {
    throw toExportError(e)
  }

  await yieldToUi()
  await yieldToUi()

  const filename = buildLumiArchiveDownloadFilename(options?.displayName)
  return { blob, filename, approxBytes }
}

type ShareNavigator = Navigator & {
  share?: (data: ShareData) => Promise<void>
  canShare?: (data: ShareData) => boolean
}

/**
 * 触发下载。
 * iOS：只用系统分享保存文件；禁止再走 a.download（Safari 会无视文件名，另存成「文本」）。
 * 桌面：a.download。
 *
 * 重要：iOS 上 `navigator.share` 必须在用户点击的同步调用栈里发起（不能先 await 再 share），
 * 否则会 NotAllowed / Abort，表现为「加载完什么都没有」。
 */
export type DownloadBlobResult = 'saved' | 'aborted' | 'triggered' | 'not-allowed'

/** iOS 对未知后缀 .lumi 的 canShare 常为 false；分享时用 .zip（内容仍是同一份 ZIP）更稳 */
export function buildShareableArchiveFile(blob: Blob, filename: string): File {
  const raw = (filename || 'Lumi_Archive').trim() || 'Lumi_Archive'
  const base = raw.replace(/\.(lumi|zip|json)$/i, '') || 'Lumi_Archive'
  const bytes =
    blob.type === 'application/zip' || blob.type === 'application/octet-stream'
      ? blob
      : new Blob([blob], { type: 'application/zip' })

  if (isIosLike()) {
    // Files App 认 .zip；导入侧仍接受改后缀后的 zip 魔数
    return new File([bytes], `${base}.zip`, {
      type: 'application/zip',
      lastModified: Date.now(),
    })
  }
  const safeName = /\.(json|lumi|zip)$/i.test(raw) ? raw : `${base}.lumi`
  return new File([bytes], safeName, {
    type: 'application/octet-stream',
    lastModified: Date.now(),
  })
}

function shareFileFromUserGesture(file: File): Promise<DownloadBlobResult> {
  const nav = navigator as ShareNavigator
  if (typeof nav.share !== 'function') {
    return Promise.reject(new Error('当前浏览器不支持系统分享。'))
  }
  // 尽量少做事：不要在 share 前跑 canShare（部分 iOS 上会干扰手势）
  const data: ShareData = { files: [file] }
  return nav
    .share(data)
    .then(() => 'saved' as const)
    .catch((e: unknown) => {
      const name = e instanceof Error ? e.name : ''
      if (name === 'AbortError') return 'aborted' as const
      if (name === 'NotAllowedError') return 'not-allowed' as const
      throw new Error(
        e instanceof Error && e.message
          ? e.message
          : '无法打开系统分享面板。请再点「保存到文件」，或换电脑导出。',
      )
    })
}

/** 同步触发 <a download>（作 iOS share 失败时的兜底；须在用户手势里调用） */
export function triggerAnchorDownloadFromUserGesture(file: File): void {
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  a.rel = 'noopener'
  a.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/**
 * 用预先建好的 File 分享（推荐：打包结束时建好，点击时零准备）。
 * 必须在用户点击的同步调用栈里调用。
 */
export function beginShareFileFromUserGesture(file: File): Promise<DownloadBlobResult> {
  if (isIosLike()) {
    return shareFileFromUserGesture(file)
  }
  const url = URL.createObjectURL(file)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    return Promise.resolve('triggered')
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 2500)
  }
}

/** 在用户点击回调里同步调用；返回的 Promise 可再 await 结果 */
export function beginDownloadBlobFromUserGesture(
  blob: Blob,
  filename: string,
): Promise<DownloadBlobResult> {
  const file = buildShareableArchiveFile(blob, filename)
  return beginShareFileFromUserGesture(file)
}

export async function downloadBlob(blob: Blob, filename: string): Promise<DownloadBlobResult> {
  // 兼容旧调用：非手势场景在桌面仍可用 a.download；iOS 会失败，调用方应改走「点按保存」
  if (isIosLike()) {
    return beginDownloadBlobFromUserGesture(blob, filename)
  }
  return beginDownloadBlobFromUserGesture(blob, filename)
}

export type ImportArchiveResult = {
  keysRestored: number
  keysSkippedQuota: number
  keysSkippedIdbMirror: number
  indexedDbRestored: boolean
  /** 未压缩内容粗估，供 UI 决定是否提示刷新 */
  approxContentBytes?: number
  format?: 'json' | 'zip'
  /** 导入前已将旧整包 JSON（v1/v2）自动转为 v3 分片包 */
  convertedFromLegacyJson?: boolean
  legacyJsonVersion?: 1 | 2
}

/**
 * 主数据在 IndexedDB（聊天 / 人设 / phoneKv 媒体）。
 * localStorage 只承载设置类小键；下列键若出现在旧档 LS 快照里，IDB 已恢复后绝不再强写，避免顶爆配额。
 */
const LS_IDB_MIRROR_KEYS = new Set(['wechat-dating-archives-v1'])
const LS_IDB_MIRROR_PREFIXES = [
  'wechat-dating-plot-img-',
  'wechat-dating-plot-font-',
  'wechat-bubble-side-font-',
  'phone-global-font-',
  'wechat-album-image-',
  'wechat-user-moment-image-',
  'wechat-favorite-voice-audio-',
  'wechat-shared-record-voice-audio-',
  'wechat-avatar-chrome-',
] as const
/** IDB 已恢复时，单键超过此字符数视为误塞进 LS 的大 payload，跳过 */
const LS_SKIP_HUGE_WHEN_IDB_CHARS = 256 * 1024

function isIdbMirrorLocalStorageKey(key: string): boolean {
  if (LS_IDB_MIRROR_KEYS.has(key)) return true
  return LS_IDB_MIRROR_PREFIXES.some((p) => key.startsWith(p))
}

function isQuotaExceededError(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false
  const err = e as { name?: string; code?: number; message?: string }
  if (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED') return true
  if (err.code === 22 || err.code === 1014) return true
  const msg = typeof err.message === 'string' ? err.message : ''
  return /quota|exceeded|存储空间|空间不足/i.test(msg)
}

function serializeLsValue(v: unknown): string {
  return typeof v === 'string' ? v : JSON.stringify(v)
}

async function notifyArchiveImportedSync(): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const { markWechatStorePendingDiskRehydrate } = await import('../wechat/useWechatStore')
    markWechatStorePendingDiskRehydrate()
  } catch {
    /* ignore */
  }
  try {
    const { emitWeChatStorageChanged } = await import('../wechat/newFriendsPersona/idb')
    emitWeChatStorageChanged()
  } catch {
    window.dispatchEvent(new CustomEvent('wechat-storage-changed'))
  }
  window.dispatchEvent(new CustomEvent(LUMI_ARCHIVE_IMPORTED_EVENT))
}

async function writeLocalStorageEntries(
  entries: Array<{ k: string; v: string | null }>,
  indexedDbRestored: boolean,
): Promise<{ n: number; keysSkippedQuota: number; keysSkippedIdbMirror: number }> {
  if (typeof localStorage !== 'undefined') {
    for (const mirrorKey of LS_IDB_MIRROR_KEYS) {
      try {
        localStorage.removeItem(mirrorKey)
      } catch {
        /* ignore */
      }
    }
  }

  type LsWrite = { k: string; value: string | null; size: number }
  const writes: LsWrite[] = []
  let keysSkippedIdbMirror = 0
  for (const { k, v } of entries) {
    if (typeof k !== 'string' || !k.trim()) continue
    if (indexedDbRestored && isIdbMirrorLocalStorageKey(k)) {
      keysSkippedIdbMirror += 1
      continue
    }
    if (v === null || v === undefined) {
      writes.push({ k, value: null, size: 0 })
    } else {
      const value = serializeLsValue(v)
      const size = k.length + value.length
      if (indexedDbRestored && size >= LS_SKIP_HUGE_WHEN_IDB_CHARS) {
        keysSkippedIdbMirror += 1
        continue
      }
      writes.push({ k, value, size })
    }
  }
  writes.sort((a, b) => a.size - b.size)

  let n = 0
  let keysSkippedQuota = 0
  for (const { k, value } of writes) {
    try {
      if (value === null) {
        localStorage.removeItem(k)
      } else {
        localStorage.setItem(k, value)
      }
      n += 1
    } catch (e) {
      if (isQuotaExceededError(e)) {
        keysSkippedQuota += 1
        continue
      }
      if (indexedDbRestored || n > 0) {
        keysSkippedQuota += 1
        continue
      }
      throw e instanceof Error ? e : new Error('写入设置键（localStorage）失败。')
    }
  }

  return { n, keysSkippedQuota, keysSkippedIdbMirror }
}

async function afterIndexedDbRestored(): Promise<void> {
  try {
    const { reconcileWeChatCharacterOwnershipAfterArchiveImport } = await import(
      '../wechat/wechatAccountPersistence',
    )
    await reconcileWeChatCharacterOwnershipAfterArchiveImport()
  } catch {
    /* 归属修复失败不阻断导入 */
  }
}

/**
 * 旧版整包 JSON（v1/v2）。v3 请走 importDataFromFileBlob。
 */
export async function importDataFromFile(text: string): Promise<ImportArchiveResult> {
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    throw new Error('文件不是有效的 JSON，无法解析。')
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('归档格式无效（根节点须为对象）。')
  const o = parsed as Record<string, unknown>
  if (o.kind !== ARCHIVE_KIND) throw new Error('不是 Lumi 数据中心归档文件（缺少识别标记）。')
  const ver = Number(o.version)
  if (!(ARCHIVE_JSON_VERSIONS as readonly number[]).includes(ver)) {
    throw new Error(
      `不支持的归档版本：${String(o.version)}（整包 JSON 支持 ${ARCHIVE_JSON_VERSIONS.join('/')}；ZIP 请用 .lumi v${ARCHIVE_VERSION}）。`,
    )
  }

  let indexedDbRestored = false
  if (ver >= 2) {
    const idb = o.wechatIndexedDb
    if (idb && typeof idb === 'object' && !Array.isArray(idb)) {
      const stores = (idb as Record<string, unknown>).stores
      if (stores && typeof stores === 'object' && !Array.isArray(stores)) {
        await restoreWeChatPersonaIndexedDbSnapshot(stores as Record<string, unknown[]>)
        indexedDbRestored = true
        try {
          ;(o as { wechatIndexedDb?: unknown }).wechatIndexedDb = undefined
        } catch {
          /* ignore */
        }
      }
    }
  }

  const snap = o.localStorage
  if (!snap || typeof snap !== 'object' || Array.isArray(snap)) {
    throw new Error('归档中缺少 localStorage 快照。')
  }

  const entries = Object.entries(snap as Record<string, unknown>).map(([k, v]) => ({
    k,
    v: v === null || v === undefined ? null : serializeLsValue(v),
  }))

  const { n, keysSkippedQuota, keysSkippedIdbMirror } = await writeLocalStorageEntries(
    entries,
    indexedDbRestored,
  )

  if (n <= 0 && !indexedDbRestored) {
    throw new Error(
      '设置项无法写入本机（localStorage 空间不足），且归档里没有 IndexedDB 主库。请先点「清理本机冗余缓存」，或删除部分壁纸/字体后再导入。',
    )
  }

  if (indexedDbRestored) await afterIndexedDbRestored()
  await notifyArchiveImportedSync()

  return {
    keysRestored: n,
    keysSkippedQuota,
    keysSkippedIdbMirror,
    indexedDbRestored,
    approxContentBytes: text.length * 2,
    format: 'json',
  }
}

async function importDataFromZipBytes(bytes: Uint8Array): Promise<ImportArchiveResult> {
  const { manifest, files } = unzipLumiArchive(bytes)
  const approxContentBytes = estimateUnzippedChars(files, manifest) * 2

  let indexedDbRestored = false
  const hasIdbFiles = Object.keys(files).some((p) => p.startsWith('idb/') && p.endsWith('.ndjson'))
  if (hasIdbFiles) {
    await restoreWeChatPersonaIndexedDbFromStoreIterators((storeName) => {
      const path = idbNdjsonPath(storeName)
      const text = files[path]
      if (text == null) return null
      delete files[path]
      return parseNdjsonRecords(text)
    })
    indexedDbRestored = true
    for (const path of Object.keys(files)) {
      if (path.startsWith('idb/')) delete files[path]
    }
    await yieldToUi()
  }

  const lsText = files['localStorage.ndjson']
  delete files['localStorage.ndjson']
  if (lsText == null) {
    throw new Error('归档缺少 localStorage.ndjson。')
  }

  const entries: Array<{ k: string; v: string | null }> = []
  for await (const row of parseNdjsonRecords(lsText)) {
    if (!row || typeof row !== 'object') continue
    const r = row as { k?: unknown; v?: unknown }
    if (typeof r.k !== 'string' || !r.k.trim()) continue
    if (r.v === null || r.v === undefined) {
      entries.push({ k: r.k, v: null })
    } else if (typeof r.v === 'string') {
      entries.push({ k: r.k, v: r.v })
    } else {
      entries.push({ k: r.k, v: serializeLsValue(r.v) })
    }
  }

  const { n, keysSkippedQuota, keysSkippedIdbMirror } = await writeLocalStorageEntries(
    entries,
    indexedDbRestored,
  )

  if (n <= 0 && !indexedDbRestored) {
    throw new Error(
      '设置项无法写入本机（localStorage 空间不足），且归档里没有 IndexedDB 主库。请先点「清理本机冗余缓存」，或删除部分壁纸/字体后再导入。',
    )
  }

  if (indexedDbRestored) await afterIndexedDbRestored()
  await notifyArchiveImportedSync()

  return {
    keysRestored: n,
    keysSkippedQuota,
    keysSkippedIdbMirror,
    indexedDbRestored,
    approxContentBytes,
    format: 'zip',
  }
}

export type ConvertLegacyJsonOptions = {
  /** 丢掉字体/大图/语音等侧存；大档默认 true */
  slim?: boolean
  onProgress?: (ratio: number, label: string) => void
}

/**
 * 仅转换：旧整包 JSON（v1/v2）→ v3 .lumi Blob（不写入本机）。
 * 走流式扫描，不整包 JSON.parse，200MB+ 可转（建议 slim）。
 */
export async function convertLegacyJsonBlobToV3Lumi(
  file: Blob,
  options: ConvertLegacyJsonOptions = {},
): Promise<{
  blob: Blob
  filename: string
  fromVersion: 1 | 2
  approxBytes: number
  slim: boolean
  slimDropped: number
}> {
  const autoSlim = file.size >= STREAM_CONVERT_AUTO_SLIM_BYTES
  const slim = options.slim ?? autoSlim
  const text = await file.text()
  await yieldToUi()
  let converted
  try {
    converted = await streamConvertLegacyLumiJsonTextToV3Zip(text, {
      slim,
      onProgress: options.onProgress,
    })
  } catch (e) {
    if (e instanceof Error) {
      const msg = e.message || ''
      if (
        /out of memory|allocation failed|invalid string length|maximum call stack/i.test(msg) ||
        e.name === 'RangeError'
      ) {
        throw new Error(
          '旧版整包 JSON 过大，手机内存不足无法转换。请到数据中心点「复制提示词」，打开豆包等 AI，上传旧 .json + 粘贴提示词，下载生成的 .lumi 再导入。',
        )
      }
    }
    // 流式失败时小档回退旧路径
    if (file.size < STREAM_CONVERT_AUTO_SLIM_BYTES) {
      try {
        const fallback = await convertLegacyLumiJsonTextToV3ZipBlob(text)
        const base =
          file instanceof File && file.name.trim()
            ? file.name.replace(/\.(json|lumi)$/i, '').trim()
            : defaultLumiArchiveBaseName()
        return {
          blob: fallback.blob,
          filename: buildLumiArchiveDownloadFilename(base || defaultLumiArchiveBaseName()),
          fromVersion: fallback.fromVersion,
          approxBytes: fallback.approxBytes,
          slim: false,
          slimDropped: 0,
        }
      } catch {
        /* fall through */
      }
    }
    throw e instanceof Error ? e : new Error('转换失败')
  }
  const base =
    file instanceof File && file.name.trim()
      ? file.name.replace(/\.(json|lumi)$/i, '').trim()
      : defaultLumiArchiveBaseName()
  const nameBase = (base || defaultLumiArchiveBaseName()) + (slim ? '.slim' : '')
  return {
    blob: converted.blob,
    filename: buildLumiArchiveDownloadFilename(nameBase),
    fromVersion: converted.fromVersion,
    approxBytes: converted.approxBytes,
    slim,
    slimDropped: converted.slimDropped,
  }
}

/**
 * 统一入口：按 ZIP 魔数分流 v3 .lumi；旧整包 JSON（v1/v2）自动转为 v3 后再导入。
 */
export async function importDataFromFileBlob(file: Blob): Promise<ImportArchiveResult> {
  const buf = await file.arrayBuffer()
  const bytes = new Uint8Array(buf)
  if (isZipArchiveBytes(bytes)) {
    return importDataFromZipBytes(bytes)
  }

  const text = new TextDecoder('utf-8').decode(bytes)
  await yieldToUi()

  // 旧整包 JSON → 流式转 v3 分片包再导入（大档自动 slim）
  const slim = bytes.byteLength >= STREAM_CONVERT_AUTO_SLIM_BYTES
  let converted
  try {
    converted = await streamConvertLegacyLumiJsonTextToV3Zip(text, { slim })
  } catch (convertErr) {
    const msg = convertErr instanceof Error ? convertErr.message : ''
    if (/out of memory|allocation failed|invalid string length|RangeError|内存不足/i.test(msg)) {
      throw new Error(
        '旧版整包 JSON 过大，浏览器无法转换导入。请到数据中心点「复制提示词」，打开豆包等 AI，上传旧 .json + 粘贴提示词，下载 .lumi 后再「恢复导入」。',
      )
    }
    // 非 Lumi / 流式扫失败：小档尝试旧 parse；否则抛出
    if (bytes.byteLength < STREAM_CONVERT_AUTO_SLIM_BYTES) {
      try {
        const legacy = await convertLegacyLumiJsonTextToV3ZipBlob(text)
        const zipBytes = new Uint8Array(await legacy.blob.arrayBuffer())
        const result = await importDataFromZipBytes(zipBytes)
        return {
          ...result,
          convertedFromLegacyJson: true,
          legacyJsonVersion: legacy.fromVersion,
        }
      } catch {
        return importDataFromFile(text)
      }
    }
    throw convertErr instanceof Error ? convertErr : new Error('旧档转换失败')
  }

  const zipBytes = new Uint8Array(await converted.blob.arrayBuffer())
  const result = await importDataFromZipBytes(zipBytes)
  return {
    ...result,
    convertedFromLegacyJson: true,
    legacyJsonVersion: converted.fromVersion,
  }
}
