/** 微信主包单例：开屏预加载与进应用共用同一 Promise，避免「开屏说好了、点开又重下」 */

import type { ComponentType } from 'react'
import { importNamedWithRetry } from '../lazyWithRetry'
import { ensureBootAssetsDownloaded } from './meteredAssetDownload'

type WeChatAppProps = { onBack: () => void }
type WeChatMod = { WeChatApp: ComponentType<WeChatAppProps> }
type WeChatLazyDefault = { default: ComponentType<WeChatAppProps> }

let wechatModulePromise: Promise<WeChatMod> | null = null
let wechatDefaultPromise: Promise<WeChatLazyDefault> | null = null
let wechatReady = false

async function prefetchWeChatAssetsThenImport(): Promise<WeChatMod> {
  // 生产包：先按清单计量下载（真实体积/网速）；失败仍尝试 import
  try {
    await ensureBootAssetsDownloaded({ label: '正在下载微信…', concurrency: 3 })
  } catch {
    /* ignore — 下面 import 再试 */
  }
  return importNamedWithRetry(
    () => import('../apps/wechat/WeChatApp') as Promise<WeChatMod>,
    { retries: 5, baseDelayMs: 700 },
  )
}

export function loadWeChatAppModule(): Promise<WeChatMod> {
  if (!wechatModulePromise) {
    wechatModulePromise = prefetchWeChatAssetsThenImport().catch((err) => {
      wechatModulePromise = null
      wechatDefaultPromise = null
      wechatReady = false
      throw err
    })
  }
  return wechatModulePromise
}

/** 供 React.lazy：缓存同一 default Promise，避免每次 .then 新建挂起 */
export function loadWeChatAppDefault(): Promise<WeChatLazyDefault> {
  if (!wechatDefaultPromise) {
    wechatDefaultPromise = loadWeChatAppModule()
      .then((m) => {
        wechatReady = true
        return { default: m.WeChatApp }
      })
      .catch((err) => {
        wechatDefaultPromise = null
        wechatReady = false
        throw err
      })
  }
  return wechatDefaultPromise
}

/** 强制丢掉失败缓存，便于开屏外层再试一轮（带 cache-bust） */
export function resetWeChatAppModuleCache(): void {
  wechatModulePromise = null
  wechatDefaultPromise = null
  wechatReady = false
}

/** 模块 import 是否已成功（开屏拉完应为 true） */
export function isWeChatAppModuleReady(): boolean {
  return wechatReady
}

export function isWeChatAppModuleCached(): boolean {
  return wechatModulePromise != null
}
