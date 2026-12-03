/** 换装台 · 分层立绘 */

export type WearSlot = 'outfit' | 'top' | 'bottom' | 'outer' | 'hair' | 'accessory'

export const WEAR_SLOT_ORDER: WearSlot[] = ['bottom', 'top', 'outer', 'outfit', 'hair', 'accessory']

export const WEAR_SLOT_LABEL: Record<WearSlot, string> = {
  outfit: '整身套装',
  top: '上衣',
  bottom: '下装',
  outer: '外套',
  hair: '发型',
  accessory: '饰品',
}

export type ClothItem = {
  id: string
  name: string
  slot: WearSlot
  /** data URL 或站点相对路径 */
  layerUrl: string
  createdAt: number
}

export type DressUpState = {
  version: 1
  /** 素体 / 底图 */
  baseUrl: string
  items: ClothItem[]
  equipped: Partial<Record<WearSlot, string>>
  previewBg: string
}

export const DEFAULT_BASE_URL = `${String(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')}sandbox/dress-up/base-default.png`

export function createDefaultDressUpState(): DressUpState {
  return {
    version: 1,
    baseUrl: DEFAULT_BASE_URL,
    items: [],
    equipped: {},
    previewBg: 'checker',
  }
}
