/**
 * 游戏下载式真实进度 + 版本化本地缓存。
 * - 首次：按清单下载并写入 Cache Storage（与 SW 同名，下次 cache-first）
 * - 再次打开：revision 未变且缓存齐全 → 跳过下载
 * - 有更新：只拉缺失/新 hash 文件，开屏提示「发现更新 · XX MB」
 */

export type BootDownloadFile = {
  file: string
  bytes: number
}

export type BootDownloadManifest = {
  totalBytes: number
  files: BootDownloadFile[]
  /** 内容指纹：文件名+体积；发版 hash 一变就会变 */
  revision: string
  generatedAt?: string
}

export type BootDownloadProgress = {
  loadedBytes: number
  totalBytes: number
  /** 0–1；未完成前 < 1 */
  ratio: number
  /** 最近约 1s 的字节/秒 */
  speedBps: number
  label: string
  /** true：本机已对齐当前清单（缓存命中或刚下完） */
  assetsReady: boolean
  /** true：正在下载 */
  active: boolean
  /** 本次是增量更新（非首次全量） */
  isUpdate: boolean
  error: string | null
}

/** 必须与 public/sw.js 的 ASSET_CACHE 一致，才能被 SW cache-first 命中 */
const ASSET_CACHE = 'lumi-runtime-assets-v8'
const MANIFEST_NAME = 'boot-download-manifest.json'
const INSTALLED_KEY = 'lumi-boot-assets-installed-v1'

type InstalledRecord = {
  revision: string
  totalBytes: number
  files: string[]
  installedAt: number
}

const EMPTY: BootDownloadProgress = {
  loadedBytes: 0,
  totalBytes: 0,
  ratio: 0,
  speedBps: 0,
  label: '准备下载…',
  assetsReady: false,
  active: false,
  isUpdate: false,
  error: null,
}

let progress: BootDownloadProgress = { ...EMPTY }
const listeners = new Set<() => void>()
let manifestPromise: Promise<BootDownloadManifest | null> | null = null
let downloadPromise: Promise<boolean> | null = null
let assetsReadyFlag = false

const speedSamples: Array<{ t: number; loaded: number }> = []

function emit() {
  for (const cb of listeners) {
    try {
      cb()
    } catch {
      /* ignore */
    }
  }
}

function setProgress(patch: Partial<BootDownloadProgress>) {
  progress = { ...progress, ...patch }
  emit()
}

function noteSpeedSample(loaded: number) {
  const t = Date.now()
  speedSamples.push({ t, loaded })
  while (speedSamples.length > 1 && t - speedSamples[0]!.t > 1200) {
    speedSamples.shift()
  }
  if (speedSamples.length < 2) return 0
  const first = speedSamples[0]!
  const last = speedSamples[speedSamples.length - 1]!
  const dt = Math.max(1, last.t - first.t) / 1000
  return Math.max(0, (last.loaded - first.loaded) / dt)
}

export function getBootDownloadProgress(): BootDownloadProgress {
  return progress
}

export function subscribeBootDownloadProgress(cb: () => void): () => void {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—'
  if (n < 1024) return `${Math.round(n)} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

export function formatSpeed(bps: number): string {
  if (!Number.isFinite(bps) || bps <= 0) return '—'
  return `${formatBytes(bps)}/s`
}

function resolveManifestUrl(): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')
  return `${base}${MANIFEST_NAME}`
}

function resolveAssetUrl(file: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')
  const clean = file.replace(/^\//, '')
  return `${base}${clean}`
}

function readInstalled(): InstalledRecord | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(INSTALLED_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as InstalledRecord
    if (!parsed?.revision || !Array.isArray(parsed.files)) return null
    return parsed
  } catch {
    return null
  }
}

function writeInstalled(rec: InstalledRecord) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(INSTALLED_KEY, JSON.stringify(rec))
  } catch {
    /* ignore */
  }
}

export function clearBootAssetsInstalledMark() {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(INSTALLED_KEY)
  } catch {
    /* ignore */
  }
}

async function openAssetCache(): Promise<Cache | null> {
  if (typeof caches === 'undefined') return null
  try {
    return await caches.open(ASSET_CACHE)
  } catch {
    return null
  }
}

async function cacheHas(cache: Cache, url: string): Promise<boolean> {
  try {
    const hit = await cache.match(url, { ignoreSearch: false })
    return Boolean(hit)
  } catch {
    return false
  }
}

function notifySwCacheUrls(urls: string[]) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  void navigator.serviceWorker.ready
    .then((reg) => {
      reg.active?.postMessage({ type: 'lumi-cache-urls', urls })
    })
    .catch(() => {})
}

export async function loadBootDownloadManifest(): Promise<BootDownloadManifest | null> {
  if (!manifestPromise) {
    manifestPromise = (async () => {
      try {
        const res = await fetch(resolveManifestUrl(), {
          credentials: 'same-origin',
          cache: 'no-cache',
        })
        if (!res.ok) return null
        const raw = (await res.json()) as BootDownloadManifest
        if (!raw || !Array.isArray(raw.files) || raw.files.length === 0) return null
        const files = raw.files
          .map((f) => ({
            file: String(f.file || '').replace(/^\//, ''),
            bytes: Math.max(0, Number(f.bytes) || 0),
          }))
          .filter((f) => f.file)
        if (!files.length) return null
        const totalBytes =
          Number(raw.totalBytes) > 0
            ? Number(raw.totalBytes)
            : files.reduce((s, f) => s + f.bytes, 0)
        const revision =
          String(raw.revision || '').trim() ||
          // 旧清单无 revision：用文件列表凑一个稳定指纹
          files.map((f) => `${f.file}:${f.bytes}`).join('|')
        return { totalBytes, files, revision, generatedAt: raw.generatedAt }
      } catch {
        return null
      }
    })()
  }
  return manifestPromise
}

async function readBodyWithProgress(
  res: Response,
  expectedBytes: number,
  onChunk: (n: number) => void,
): Promise<number> {
  const headerLen = Number(res.headers.get('content-length') || 0)
  const totalHint = headerLen > 0 ? headerLen : expectedBytes

  if (!res.body) {
    const blob = await res.blob()
    onChunk(blob.size || totalHint)
    return blob.size || totalHint
  }

  const reader = res.body.getReader()
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    const n = value?.byteLength ?? 0
    if (n > 0) {
      received += n
      onChunk(n)
    }
  }
  if (received === 0 && totalHint > 0 && res.ok) {
    onChunk(totalHint)
    return totalHint
  }
  return received
}

/**
 * 按清单确保资源在本地 Cache；已安装且无更新则秒过。
 */
export async function ensureBootAssetsDownloaded(
  opts?: { label?: string; concurrency?: number },
): Promise<boolean> {
  if (assetsReadyFlag) {
    setProgress({
      assetsReady: true,
      active: false,
      ratio: 1,
      isUpdate: false,
      label: opts?.label || '资源已缓存',
      error: null,
    })
    return true
  }
  if (downloadPromise) return downloadPromise

  downloadPromise = (async () => {
    const concurrency = Math.max(1, Math.min(opts?.concurrency ?? 3, 4))
    speedSamples.length = 0

    const manifest = await loadBootDownloadManifest()
    if (!manifest) {
      // 本地 vite dev 没有生产清单：不假装有总大小，由 meterDevNetworkDuring 在 import 时计量
      setProgress({
        loadedBytes: 0,
        totalBytes: 0,
        ratio: 0,
        speedBps: 0,
        label: import.meta.env.DEV
          ? '开发模式：按模块实时计量…'
          : '清单不可用，改用模块加载…',
        assetsReady: false,
        active: false,
        isUpdate: false,
        error: null,
      })
      return false
    }

    const cache = await openAssetCache()
    const installed = readInstalled()
    const missing: BootDownloadFile[] = []

    if (cache) {
      for (const f of manifest.files) {
        const url = resolveAssetUrl(f.file)
        const ok = await cacheHas(cache, url)
        if (!ok) missing.push(f)
      }
    } else {
      // 无 Cache API：每次都当需要下载（仍尽量走 HTTP 缓存）
      missing.push(...manifest.files)
    }

    const revisionMatch = Boolean(installed?.revision && installed.revision === manifest.revision)
    const fullyCached = missing.length === 0

    if (fullyCached && (revisionMatch || !installed)) {
      // 缓存齐全：记一次安装标记，下次 revision 对比更快
      writeInstalled({
        revision: manifest.revision,
        totalBytes: manifest.totalBytes,
        files: manifest.files.map((f) => f.file),
        installedAt: Date.now(),
      })
      assetsReadyFlag = true
      notifySwCacheUrls(manifest.files.map((f) => resolveAssetUrl(f.file)))
      setProgress({
        loadedBytes: manifest.totalBytes,
        totalBytes: manifest.totalBytes,
        ratio: 1,
        speedBps: 0,
        label: '资源已缓存，无需下载',
        assetsReady: true,
        active: false,
        isUpdate: false,
        error: null,
      })
      return true
    }

    const isUpdate = Boolean(installed?.revision && installed.revision !== manifest.revision)
    const jobBytes = Math.max(
      1,
      missing.reduce((s, f) => s + f.bytes, 0),
    )
    const label = isUpdate
      ? `发现更新 · ${formatBytes(jobBytes)}，正在下载…`
      : opts?.label || `正在下载资源 · ${formatBytes(jobBytes)}…`

    let loadedBytes = 0
    setProgress({
      loadedBytes: 0,
      totalBytes: jobBytes,
      ratio: 0,
      speedBps: 0,
      label,
      assetsReady: false,
      active: true,
      isUpdate,
      error: null,
    })

    const bump = (n: number) => {
      loadedBytes = Math.min(jobBytes, loadedBytes + n)
      const speedBps = noteSpeedSample(loadedBytes)
      setProgress({
        loadedBytes,
        totalBytes: jobBytes,
        ratio: Math.min(0.99, loadedBytes / jobBytes),
        speedBps,
        label,
        active: true,
        assetsReady: false,
        isUpdate,
        error: null,
      })
    }

    const queue = [...missing]
    let failed = 0

    const worker = async () => {
      while (queue.length) {
        const item = queue.shift()
        if (!item) break
        const url = resolveAssetUrl(item.file)
        try {
          const res = await fetch(url, { credentials: 'same-origin', cache: 'no-cache' })
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          // 先 clone 进 Cache，再读 body 计量（clone 共享底层数据）
          if (cache) {
            try {
              await cache.put(url, res.clone())
            } catch {
              /* quota — 仍继续读，至少热 HTTP 缓存 */
            }
          }
          await readBodyWithProgress(res, item.bytes, bump)
        } catch {
          failed += 1
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()))

    // 再核对缺失
    let stillMissing = 0
    if (cache) {
      for (const f of manifest.files) {
        if (!(await cacheHas(cache, resolveAssetUrl(f.file)))) stillMissing += 1
      }
    } else {
      stillMissing = failed
    }

    const ok = stillMissing === 0 && failed === 0
    if (ok) {
      assetsReadyFlag = true
      writeInstalled({
        revision: manifest.revision,
        totalBytes: manifest.totalBytes,
        files: manifest.files.map((f) => f.file),
        installedAt: Date.now(),
      })
      notifySwCacheUrls(manifest.files.map((f) => resolveAssetUrl(f.file)))
    }

    setProgress({
      loadedBytes: ok ? jobBytes : loadedBytes,
      totalBytes: jobBytes,
      ratio: ok ? 1 : Math.min(0.99, loadedBytes / jobBytes),
      speedBps: 0,
      label: ok
        ? isUpdate
          ? '更新完成，已写入缓存'
          : '下载完成，已写入缓存'
        : '部分资源下载失败',
      assetsReady: ok,
      active: false,
      isUpdate,
      error: ok ? null : `仍有 ${stillMissing || failed} 个文件未就绪`,
    })
    return ok
  })().finally(() => {
    downloadPromise = null
  })

  return downloadPromise
}

/**
 * 本地 dev / 无清单时：在 Promise 执行期间用 PerformanceObserver 计量真实传输字节与网速。
 * 没有「总大小」（Vite 按需编译，事先不知全量），但会显示已加载量与 MB/s。
 */
export async function meterDevNetworkDuring<T>(
  label: string,
  work: () => Promise<T>,
): Promise<T> {
  speedSamples.length = 0
  let loadedBytes = 0
  const seen = new Set<string>()

  const considerEntry = (e: PerformanceResourceTiming) => {
    const name = String(e.name || '')
    if (!name || seen.has(name)) return
    // vite dev：/src、/@fs、/@id、node_modules/.vite、/assets
    if (
      !name.includes('/src/') &&
      !name.includes('/@fs/') &&
      !name.includes('/@id/') &&
      !name.includes('/node_modules/') &&
      !name.includes('/.vite/') &&
      !name.includes('/assets/')
    ) {
      return
    }
    const size = Number(e.transferSize || e.encodedBodySize || e.decodedBodySize || 0)
    if (size <= 0 && !(e.responseEnd > 0)) return
    seen.add(name)
    const add = size > 0 ? size : 32_768
    loadedBytes += add
    const speedBps = noteSpeedSample(loadedBytes)
    // 无总大小：用缓增假顶估计进度上限，但不假装精确总包
    const softTotal = Math.max(loadedBytes + 200_000, loadedBytes * 1.15)
    setProgress({
      loadedBytes,
      totalBytes: softTotal,
      ratio: Math.min(0.95, loadedBytes / softTotal),
      speedBps,
      label,
      active: true,
      assetsReady: false,
      isUpdate: false,
      error: null,
    })
  }

  // 已有资源
  try {
    for (const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) {
      considerEntry(e)
    }
  } catch {
    /* ignore */
  }

  let observer: PerformanceObserver | null = null
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      observer = new PerformanceObserver((list) => {
        for (const e of list.getEntries() as PerformanceResourceTiming[]) {
          considerEntry(e)
        }
      })
      observer.observe({ type: 'resource', buffered: true } as PerformanceObserverInit)
    } catch {
      try {
        observer = new PerformanceObserver((list) => {
          for (const e of list.getEntries() as PerformanceResourceTiming[]) {
            considerEntry(e)
          }
        })
        observer.observe({ entryTypes: ['resource'] })
      } catch {
        observer = null
      }
    }
  }

  setProgress({
    loadedBytes,
    totalBytes: Math.max(loadedBytes + 200_000, 1),
    ratio: loadedBytes > 0 ? Math.min(0.5, loadedBytes / (loadedBytes + 200_000)) : 0.02,
    speedBps: 0,
    label,
    active: true,
    assetsReady: false,
    isUpdate: false,
    error: null,
  })

  try {
    return await work()
  } finally {
    try {
      observer?.disconnect()
    } catch {
      /* ignore */
    }
    setProgress({
      loadedBytes,
      totalBytes: loadedBytes > 0 ? loadedBytes : progress.totalBytes,
      ratio: 1,
      speedBps: 0,
      label: '模块已加载',
      active: false,
      assetsReady: false,
      isUpdate: false,
      error: null,
    })
  }
}

/** 测试或清数据后可重置内存态 */
export function resetBootDownloadState() {
  assetsReadyFlag = false
  downloadPromise = null
  manifestPromise = null
  speedSamples.length = 0
  progress = { ...EMPTY }
  emit()
}
