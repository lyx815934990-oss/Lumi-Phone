/**
 * 按存储分项列出可勾选删除的条目（字体 / 配图 / 语音等大块侧存）。
 */

import { utf8ByteLength } from './constants'
import {
  DATING_PLOT_IMAGE_KV_PREFIX,
  isRedundantPhoneKvCacheKey,
} from './archiveUserDataFilter'
import { DATING_PLOT_FONT_KV_PREFIX } from '../wechat/dating/datingPlotFontPersist'
import { WECHAT_BUBBLE_SIDE_FONT_KV_PREFIX } from '../wechat/wechatBubbleSideFontPersist'
import { PHONE_GLOBAL_FONT_KV_PREFIX } from '../../phoneGlobalFontPersist'
import { personaDb } from '../wechat/newFriendsPersona/idb'

export type StorageBrowseItem = {
  key: string
  /** 列表主文案 */
  title: string
  /** 次要说明 */
  subtitle?: string
  bytes: number
  kind: 'font' | 'image' | 'voice' | 'cache' | 'other'
}

/** 饼图分项名 → 是否支持点开明细清理 */
export const BROWSABLE_SEGMENT_NAMES = new Set([
  '字体文件（按角色/气泡各存一份）',
  '约会 · 剧情配图',
  '微信 · 相册图片',
  '微信 · 朋友圈图片',
  '微信 · 语音',
  '微信 · 头像挂件',
])

export const REBUILDABLE_CACHE_SEGMENT_NAME = '可重建缓存（听一听 / TTS 等）'

function estimateValueBytes(value: unknown): number {
  if (value == null) return 0
  if (typeof value === 'string') return utf8ByteLength(value)
  try {
    return utf8ByteLength(JSON.stringify(value))
  } catch {
    return 64
  }
}

function formatShortId(id: string, max = 18): string {
  const t = id.trim()
  if (t.length <= max) return t
  return `${t.slice(0, 8)}…${t.slice(-6)}`
}

function describePhoneKvKey(key: string): Omit<StorageBrowseItem, 'key' | 'bytes'> | null {
  if (key.startsWith(DATING_PLOT_FONT_KV_PREFIX)) {
    const rest = key.slice(DATING_PLOT_FONT_KV_PREFIX.length)
    const [cid = '', aid = ''] = rest.split('::')
    return {
      title: `剧情字体 · ${formatShortId(aid || '未命名')}`,
      subtitle: cid ? `角色 ${formatShortId(cid)}` : '约会剧情字体',
      kind: 'font',
    }
  }
  if (key.startsWith(WECHAT_BUBBLE_SIDE_FONT_KV_PREFIX)) {
    const id = key.slice(WECHAT_BUBBLE_SIDE_FONT_KV_PREFIX.length).trim()
    return {
      title: `气泡字体 · ${formatShortId(id || '未命名')}`,
      subtitle: '聊天气泡自定义字体',
      kind: 'font',
    }
  }
  if (key.startsWith(PHONE_GLOBAL_FONT_KV_PREFIX)) {
    const id = key.slice(PHONE_GLOBAL_FONT_KV_PREFIX.length).trim()
    return {
      title: `全局字体 · ${formatShortId(id || '未命名')}`,
      subtitle: '手机全局自定义字体',
      kind: 'font',
    }
  }
  if (key.startsWith(DATING_PLOT_IMAGE_KV_PREFIX)) {
    const id = key.slice(DATING_PLOT_IMAGE_KV_PREFIX.length).trim()
    return {
      title: `剧情配图 · ${formatShortId(id || '未命名')}`,
      subtitle: '约会剧情附图',
      kind: 'image',
    }
  }
  if (key.startsWith('wechat-album-image-')) {
    return {
      title: `相册图 · ${formatShortId(key.slice('wechat-album-image-'.length))}`,
      subtitle: '微信相册',
      kind: 'image',
    }
  }
  if (key.startsWith('wechat-user-moment-image-')) {
    return {
      title: `朋友圈图 · ${formatShortId(key.slice('wechat-user-moment-image-'.length))}`,
      subtitle: '朋友圈配图',
      kind: 'image',
    }
  }
  if (
    key.startsWith('wechat-favorite-voice-audio-') ||
    key.startsWith('wechat-shared-record-voice-audio-')
  ) {
    return {
      title: `语音 · ${formatShortId(key.replace(/^wechat-[a-z-]+-voice-audio-/, ''))}`,
      subtitle: '收藏/共享语音',
      kind: 'voice',
    }
  }
  if (key.startsWith('wechat-avatar-chrome-')) {
    return {
      title: `头像挂件 · ${formatShortId(key.slice('wechat-avatar-chrome-'.length))}`,
      subtitle: '头像框/角标资源',
      kind: 'image',
    }
  }
  if (isRedundantPhoneKvCacheKey(key)) {
    return {
      title: formatShortId(key, 28),
      subtitle: '可重建缓存',
      kind: 'cache',
    }
  }
  return null
}

function matchesSegment(segmentName: string, key: string): boolean {
  if (segmentName === '字体文件（按角色/气泡各存一份）') {
    return (
      key.startsWith(DATING_PLOT_FONT_KV_PREFIX) ||
      key.startsWith(WECHAT_BUBBLE_SIDE_FONT_KV_PREFIX) ||
      key.startsWith(PHONE_GLOBAL_FONT_KV_PREFIX)
    )
  }
  if (segmentName === '约会 · 剧情配图') return key.startsWith(DATING_PLOT_IMAGE_KV_PREFIX)
  if (segmentName === '微信 · 相册图片') return key.startsWith('wechat-album-image-')
  if (segmentName === '微信 · 朋友圈图片') return key.startsWith('wechat-user-moment-image-')
  if (segmentName === '微信 · 语音') {
    return (
      key.startsWith('wechat-favorite-voice-audio-') ||
      key.startsWith('wechat-shared-record-voice-audio-')
    )
  }
  if (segmentName === '微信 · 头像挂件') return key.startsWith('wechat-avatar-chrome-')
  if (segmentName === REBUILDABLE_CACHE_SEGMENT_NAME) return isRedundantPhoneKvCacheKey(key)
  return false
}

export function isBrowsableSegmentName(name: string): boolean {
  return BROWSABLE_SEGMENT_NAMES.has(name) || name === REBUILDABLE_CACHE_SEGMENT_NAME
}

async function listAllPhoneKvEntries(): Promise<Array<{ key: string; value: unknown }>> {
  const dbName = 'wechat-personas-v1'
  return await new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName)
    req.onerror = () => reject(req.error ?? new Error('open idb'))
    req.onsuccess = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('phoneKv')) {
        db.close()
        resolve([])
        return
      }
      const tx = db.transaction('phoneKv', 'readonly')
      const store = tx.objectStore('phoneKv')
      const getAll = store.getAll()
      getAll.onsuccess = () => {
        const raw = (getAll.result as Array<{ key?: string; value?: unknown }>) ?? []
        db.close()
        resolve(
          raw
            .map((r) => ({ key: String(r.key ?? '').trim(), value: r.value }))
            .filter((r) => r.key),
        )
      }
      getAll.onerror = () => {
        db.close()
        reject(getAll.error ?? new Error('phoneKv getAll'))
      }
    }
  })
}

/** 列出某分项下的全部条目（按体积降序） */
export async function listStorageCategoryItems(segmentName: string): Promise<StorageBrowseItem[]> {
  if (!isBrowsableSegmentName(segmentName)) return []
  const entries = await listAllPhoneKvEntries()
  const items: StorageBrowseItem[] = []
  for (const { key, value } of entries) {
    if (!matchesSegment(segmentName, key)) continue
    const meta = describePhoneKvKey(key)
    if (!meta) continue
    const bytes = estimateValueBytes(value) + utf8ByteLength(key)
    items.push({ key, bytes, ...meta })
  }
  items.sort((a, b) => b.bytes - a.bytes)
  return items
}

export async function deleteStorageCategoryItems(keys: string[]): Promise<{
  removed: number
  approxFreedBytes: number
}> {
  const unique = [...new Set(keys.map((k) => k.trim()).filter(Boolean))]
  if (!unique.length) return { removed: 0, approxFreedBytes: 0 }

  let approxFreedBytes = 0
  let removed = 0

  await personaDb.runWithIndexedTrashSuspended(async () => {
    for (const key of unique) {
      try {
        const prev = await personaDb.getPhoneKv(key)
        approxFreedBytes += estimateValueBytes(prev) + utf8ByteLength(key)
        await personaDb.deletePhoneKv(key)
        removed += 1
      } catch {
        /* skip failed key */
      }
    }
  })

  try {
    window.dispatchEvent(new CustomEvent('wechat-storage-changed'))
  } catch {
    /* ignore */
  }

  return { removed, approxFreedBytes }
}

export function formatStorageBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
