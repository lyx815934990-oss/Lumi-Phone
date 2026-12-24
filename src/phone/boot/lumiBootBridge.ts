export type LumiBootDetail = {
  loadedBytes?: number
  totalBytes?: number
  speedBps?: number
}

export type LumiBootDoneOptions = {
  /** 默认 false：不强制刷到 100%，避免超时假完成 */
  forceComplete?: boolean
  label?: string
}

export type LumiBootApi = {
  set: (percent: number, label?: string, detail?: LumiBootDetail) => void
  /** 淡出开屏加载层；默认不把进度强行改成 100% */
  done: (onHidden?: () => void, opts?: LumiBootDoneOptions) => void
  get: () => number
  isVisible: () => boolean
  /** 主模块已执行：避免未就绪时强拆加载层导致白屏 */
  markReactAlive?: () => void
}

declare global {
  interface Window {
    __lumiBoot?: LumiBootApi
  }
}

export function markBootProgress(percent: number, label?: string, detail?: LumiBootDetail) {
  window.__lumiBoot?.set(percent, label, detail)
}

export function markBootReactAlive() {
  window.__lumiBoot?.markReactAlive?.()
}

export function finishBootOverlay(onHidden?: () => void, opts?: LumiBootDoneOptions) {
  const boot = window.__lumiBoot
  if (!boot) {
    onHidden?.()
    return
  }
  boot.done(onHidden, opts)
}

export function isBootOverlayVisible() {
  return window.__lumiBoot?.isVisible() ?? false
}
