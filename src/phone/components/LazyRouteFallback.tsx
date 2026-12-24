import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  formatBytes,
  formatSpeed,
  getBootDownloadProgress,
  subscribeBootDownloadProgress,
  type BootDownloadProgress,
} from '../boot/meteredAssetDownload'

function useBootDownloadProgress(): BootDownloadProgress {
  return useSyncExternalStore(
    subscribeBootDownloadProgress,
    getBootDownloadProgress,
    getBootDownloadProgress,
  )
}

/** 路由级 lazy 加载占位：真实下载字节 / 总大小 / 网速；禁止时间假爬升 */
export function LazyRouteFallback({ label = '加载中' }: { label?: string }) {
  const download = useBootDownloadProgress()
  const [fallbackPct, setFallbackPct] = useState(1)

  const hasBytes = download.totalBytes > 0
  const pct = hasBytes
    ? Math.max(1, Math.min(99, Math.round(download.ratio * 100)))
    : download.active
      ? Math.max(1, Math.min(95, Math.round(download.ratio * 100) || fallbackPct))
      : fallbackPct

  useEffect(() => {
    // 无清单时：只做极慢的「仍在加载」提示（不超过 30%），绝不假爬到 90%+
    if (hasBytes || download.assetsReady) return
    const start = Date.now()
    const id = window.setInterval(() => {
      const t = (Date.now() - start) / 1000
      setFallbackPct(Math.min(30, Math.round(1 + t * 1.2)))
    }, 400)
    return () => window.clearInterval(id)
  }, [hasBytes, download.assetsReady, label])

  const title =
    download.assetsReady && !download.active
      ? download.label?.trim() || '资源已缓存'
      : download.label?.trim() || label
  const xfer = download.assetsReady && !download.active
    ? download.isUpdate
      ? '已是最新'
      : '本地已缓存'
    : hasBytes
      ? [
          download.isUpdate ? '更新' : null,
          `${formatBytes(download.loadedBytes)} / ${formatBytes(download.totalBytes)}`,
          download.speedBps > 0 ? formatSpeed(download.speedBps) : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : download.loadedBytes > 0
        ? formatBytes(download.loadedBytes)
        : ''

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center bg-[#f2f2f4] px-8">
      <div className="w-[min(280px,82vw)]">
        <div
          className="h-[2px] w-full overflow-hidden rounded-full"
          style={{ background: 'rgba(28, 28, 30, 0.08)' }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={title}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300 ease-out"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #c5a880 0%, #d4af37 55%, #e8d5a3 100%)',
              boxShadow: '0 0 10px rgba(212, 175, 55, 0.28)',
            }}
          />
        </div>
        <div
          className="mt-3.5 flex items-center justify-between gap-3 text-[11px] tracking-[0.12em]"
          style={{ color: 'rgba(28, 28, 30, 0.42)', fontFamily: '"Songti SC", "STSong", "SimSun", serif' }}
        >
          <span className="min-w-0 truncate">{title}</span>
          <span
            className="ml-3 shrink-0 tabular-nums tracking-[0.08em]"
            style={{
              color: 'rgba(28, 28, 30, 0.55)',
              fontFamily: '"SF Pro Text", "Helvetica Neue", sans-serif',
            }}
          >
            {pct}%
          </span>
        </div>
        {xfer ? (
          <div
            className="mt-2 text-center text-[10px] tabular-nums tracking-[0.06em]"
            style={{
              color: 'rgba(28, 28, 30, 0.38)',
              fontFamily: '"SF Pro Text", "Helvetica Neue", sans-serif',
            }}
          >
            {xfer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
