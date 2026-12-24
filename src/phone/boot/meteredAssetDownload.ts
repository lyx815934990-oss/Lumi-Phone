/**
 * 游戏下载式真实进度：已下字节 / 总大小 / 网速。
 * 构建期 manifest → fetch 流式计量 → 再 import（走 HTTP 缓存）。
 */

export type BootDownloadFile = {
  file: string
  bytes: number
}

export type BootDownloadManifest = {
  totalBytes: number
  files: BootDownloadFile[]
  /** 构建时间戳，仅调试 */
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
  /** true：清单计量下载已全部成功 */
  assetsReady: boolean
  /** true：正在下载或等待 */
  active: boolean
  error: string | null
}

const MANIFEST_NAME = 'boot-download-manifest.json'
const EMPTY: BootDownloadProgress = {
  loadedBytes: 0,
  totalBytes: 0,
  ratio: 0,
  speedBps: 0,
  label: '准备下载…',
  assetsReady: false,
  active: false,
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
        return { totalBytes, files, generatedAt: raw.generatedAt }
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
  // 缓存命中时有时 body 为空流但已完整
  if (received === 0 && totalHint > 0 && res.ok) {
    onChunk(totalHint)
    return totalHint
  }
  return received
}

/**
 * 按清单流式下载关键资源到 HTTP 缓存；返回是否全部成功。
 * 可重复调用；已成功则立即 true。
 */
export async function ensureBootAssetsDownloaded(
  opts?: { label?: string; concurrency?: number },
): Promise<boolean> {
  if (assetsReadyFlag) {
    setProgress({
      assetsReady: true,
      active: false,
      ratio: 1,
      label: opts?.label || '资源已就绪',
      error: null,
    })
    return true
  }
  if (downloadPromise) return downloadPromise

  downloadPromise = (async () => {
    const label = opts?.label || '正在下载微信…'
    const concurrency = Math.max(1, Math.min(opts?.concurrency ?? 3, 4))
    speedSamples.length = 0

    const manifest = await loadBootDownloadManifest()
    if (!manifest) {
      // 开发态 / 旧部署：无清单，不假装有总大小
      setProgress({
        loadedBytes: 0,
        totalBytes: 0,
        ratio: 0,
        speedBps: 0,
        label: '清单不可用，改用模块加载…',
        assetsReady: false,
        active: false,
        error: null,
      })
      return false
    }

    const totalBytes = Math.max(
      1,
      manifest.totalBytes || manifest.files.reduce((s, f) => s + f.bytes, 0),
    )
    let loadedBytes = 0
    setProgress({
      loadedBytes: 0,
      totalBytes,
      ratio: 0,
      speedBps: 0,
      label,
      assetsReady: false,
      active: true,
      error: null,
    })

    const bump = (n: number) => {
      loadedBytes = Math.min(totalBytes, loadedBytes + n)
      const speedBps = noteSpeedSample(loadedBytes)
      const ratio = Math.min(0.99, loadedBytes / totalBytes)
      setProgress({
        loadedBytes,
        totalBytes,
        ratio,
        speedBps,
        label,
        active: true,
        assetsReady: false,
        error: null,
      })
    }

    const queue = [...manifest.files]
    let failed = 0

    const worker = async () => {
      while (queue.length) {
        const item = queue.shift()
        if (!item) break
        const url = resolveAssetUrl(item.file)
        try {
          const res = await fetch(url, { credentials: 'same-origin' })
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          await readBodyWithProgress(res, item.bytes, bump)
        } catch {
          failed += 1
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()))

    const ok = failed === 0
    assetsReadyFlag = ok
    loadedBytes = ok ? totalBytes : loadedBytes
    setProgress({
      loadedBytes,
      totalBytes,
      ratio: ok ? 1 : Math.min(0.99, loadedBytes / totalBytes),
      speedBps: 0,
      label: ok ? '资源下载完成' : '部分资源下载失败',
      assetsReady: ok,
      active: false,
      error: ok ? null : `有 ${failed} 个文件未下完`,
    })
    return ok
  })().finally(() => {
    downloadPromise = null
  })

  return downloadPromise
}

/** 测试或强刷后可清状态（一般不需要） */
export function resetBootDownloadState() {
  assetsReadyFlag = false
  downloadPromise = null
  manifestPromise = null
  speedSamples.length = 0
  progress = { ...EMPTY }
  emit()
}
