import { useEffect, useRef } from 'react'
import { finishBootOverlay, markBootProgress } from '../boot/lumiBootBridge'
import {
  formatBytes,
  getBootDownloadProgress,
  subscribeBootDownloadProgress,
} from '../boot/meteredAssetDownload'
import {
  isMobileBootClient,
  preloadAllNonJubenshaBootResources,
  scheduleBackgroundAppWarm,
} from '../boot/warmShellCache'
import { isWeChatAppModuleReady } from '../boot/wechatAppModule'
import { isChristmasGiftEventDay } from '../apps/christmas/christmasStorage'
import {
  ensureChristmasLetterFontsLoaded,
  warmChristmasLetterFonts,
} from '../apps/christmas/christmasLetterFont'
import { isQixiEnvelopeEventDay } from '../apps/qixi/qixiEnvelopeStorage'
import { ensureQixiLetterFontLoaded, warmQixiLetterFont } from '../apps/qixi/qixiFont'

type BootResourceGateProps = {
  /** false 时立刻关掉 HTML 加载层（如 OAuth 跳过开屏） */
  enabled: boolean
  onReady: () => void
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function paintDownloadProgress(labelFallback?: string) {
  const p = getBootDownloadProgress()
  if (p.assetsReady && !p.active) {
    markBootProgress(Math.min(99, Math.max(40, Math.round(p.ratio * 100) || 99)), p.label || '资源已缓存', {
      loadedBytes: p.loadedBytes || p.totalBytes,
      totalBytes: p.totalBytes || p.loadedBytes,
      speedBps: 0,
    })
    return
  }
  if (p.totalBytes > 0 || p.loadedBytes > 0) {
    const pct = Math.max(1, Math.min(99, Math.round(p.ratio * 100) || (p.loadedBytes > 0 ? 8 : 1)))
    markBootProgress(pct, p.label || labelFallback || '正在下载…', {
      loadedBytes: p.loadedBytes,
      totalBytes: p.totalBytes,
      speedBps: p.speedBps,
    })
    return
  }
  if (p.active) {
    markBootProgress(Math.max(8, Math.round(p.ratio * 100) || 8), p.label || labelFallback || '正在下载…')
  }
}

/**
 * 接管 index.html 里的 #lumi-boot。
 * 进度以真实下载字节/预热任务为准；未就绪绝不报 100%。
 */
export function BootResourceGate({ enabled, onReady }: BootResourceGateProps) {
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady
  const sealedRef = useRef(false)

  useEffect(() => {
    if (!enabled) {
      if (!sealedRef.current) {
        sealedRef.current = true
        onReadyRef.current()
        finishBootOverlay(undefined, { forceComplete: false })
        scheduleBackgroundAppWarm()
      }
      return
    }

    let cancelled = false
    const mobile = isMobileBootClient()
    let stuckWatch = 0
    let lastProgressAt = Date.now()
    let lastRatio = 0

    const unsubDownload = subscribeBootDownloadProgress(() => {
      if (sealedRef.current) return
      lastProgressAt = Date.now()
      paintDownloadProgress()
    })

    const sealReady = (opts?: { forceComplete?: boolean; label?: string }) => {
      if (sealedRef.current) return
      sealedRef.current = true
      if (stuckWatch) {
        window.clearInterval(stuckWatch)
        stuckWatch = 0
      }
      const wechatOk = isWeChatAppModuleReady()
      const forceComplete = opts?.forceComplete === true && wechatOk
      if (forceComplete) {
        const p = getBootDownloadProgress()
        markBootProgress(100, opts?.label || '准备就绪', {
          loadedBytes: p.totalBytes || p.loadedBytes,
          totalBytes: p.totalBytes || p.loadedBytes,
          speedBps: 0,
        })
      } else if (!wechatOk) {
        const p = getBootDownloadProgress()
        const pct =
          p.totalBytes > 0
            ? Math.max(1, Math.min(99, Math.round(p.ratio * 100)))
            : Math.min(99, Math.max(8, Math.round(lastRatio * 100)))
        markBootProgress(
          pct,
          opts?.label ||
            (p.totalBytes > 0
              ? `未下完 ${formatBytes(p.loadedBytes)} / ${formatBytes(p.totalBytes)}，先进桌面…`
              : '微信未就绪，先进桌面…'),
          p.totalBytes > 0
            ? { loadedBytes: p.loadedBytes, totalBytes: p.totalBytes, speedBps: 0 }
            : undefined,
        )
      }
      try {
        onReadyRef.current()
      } catch (err) {
        console.error('[Lumi] boot onReady failed', err)
      }
      finishBootOverlay(undefined, {
        forceComplete,
        label: opts?.label,
      })
      scheduleBackgroundAppWarm()
    }

    const onBootTimeout = () => {
      sealReady({ forceComplete: false, label: '加载较慢，正在进入桌面…' })
    }
    window.addEventListener('lumi-boot-timeout', onBootTimeout)

    const run = async () => {
      try {
        markBootProgress(8, '核心模块就绪…')

        const letterFontDay = isQixiEnvelopeEventDay() || isChristmasGiftEventDay()
        const christmasDay = isChristmasGiftEventDay()
        if (letterFontDay) {
          if (christmasDay) warmChristmasLetterFonts()
          else warmQixiLetterFont()
          markBootProgress(10, christmasDay ? '正在准备圣诞手写信…' : '正在准备七夕信纸…')
        }

        await Promise.race([
          typeof document !== 'undefined' && document.fonts?.ready
            ? document.fonts.ready.catch(() => undefined)
            : Promise.resolve(),
          sleep(400),
        ])
        if (cancelled || sealedRef.current) return

        markBootProgress(12, '正在检查资源版本…')

        stuckWatch = window.setInterval(() => {
          if (sealedRef.current) return
          if (Date.now() - lastProgressAt < 22_000) return
          markBootProgress(
            Math.min(99, Math.max(12, Math.round(lastRatio * 100) || 40)),
            '资源较慢，先进入桌面…',
          )
          sealReady({ forceComplete: false, label: '资源较慢，先进入桌面…' })
        }, 2500)

        const bootWarm = preloadAllNonJubenshaBootResources((p) => {
          if (sealedRef.current) return
          if (p.ratio > lastRatio + 0.005 || p.label) {
            lastProgressAt = Date.now()
            lastRatio = p.ratio
          }
          const download = getBootDownloadProgress()
          // 有字节清单时以字节进度为主；否则用任务完成比例
          if (download.totalBytes > 0 && download.active) {
            paintDownloadProgress(p.label)
            return
          }
          const pct = Math.max(12, Math.min(99, Math.round(p.ratio * 100)))
          const detail =
            download.totalBytes > 0
              ? {
                  loadedBytes: download.loadedBytes,
                  totalBytes: download.totalBytes,
                  speedBps: download.speedBps,
                }
              : undefined
          markBootProgress(pct, p.label || '正在准备应用资源…', detail)
        })

        if (letterFontDay) {
          if (christmasDay) void ensureChristmasLetterFontsLoaded()
          else void ensureQixiLetterFontLoaded()
        }

        await Promise.race([
          bootWarm,
          sleep(mobile ? 70_000 : 90_000),
        ])
        if (stuckWatch) {
          window.clearInterval(stuckWatch)
          stuckWatch = 0
        }
        if (sealedRef.current) return

        if (letterFontDay && !cancelled) {
          markBootProgress(
            Math.min(99, Math.max(Math.round(lastRatio * 100), 90)),
            christmasDay ? '正在铺开圣诞手写信…' : '正在铺开七夕信纸…',
          )
          await Promise.race([
            christmasDay ? ensureChristmasLetterFontsLoaded() : ensureQixiLetterFontLoaded(),
            sleep(mobile ? 20_000 : 18_000),
          ])
        }
        if (sealedRef.current) return

        if (isWeChatAppModuleReady()) {
          const p = getBootDownloadProgress()
          markBootProgress(100, '准备就绪', {
            loadedBytes: p.totalBytes || p.loadedBytes,
            totalBytes: p.totalBytes || p.loadedBytes,
            speedBps: 0,
          })
          sealReady({ forceComplete: true, label: '准备就绪' })
        } else {
          sealReady({
            forceComplete: false,
            label: '微信未就绪，先进桌面…',
          })
        }
      } catch (err) {
        console.warn('[Lumi] boot gate failed, force enter', err)
        sealReady({ forceComplete: false, label: '加载异常，先进桌面…' })
      }
    }

    void run()
    return () => {
      cancelled = true
      unsubDownload()
      if (stuckWatch) {
        window.clearInterval(stuckWatch)
        stuckWatch = 0
      }
      window.removeEventListener('lumi-boot-timeout', onBootTimeout)
    }
  }, [enabled])

  return null
}
