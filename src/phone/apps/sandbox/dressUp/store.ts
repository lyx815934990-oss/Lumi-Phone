import { createDefaultDressUpState, type ClothItem, type DressUpState, type WearSlot } from './types'

const LS_KEY = 'lumi.sandbox.dressUp.v1'

function safeParse(raw: string | null): DressUpState | null {
  if (!raw) return null
  try {
    const o = JSON.parse(raw) as DressUpState
    if (!o || o.version !== 1 || typeof o.baseUrl !== 'string') return null
    return {
      version: 1,
      baseUrl: o.baseUrl || createDefaultDressUpState().baseUrl,
      items: Array.isArray(o.items) ? o.items : [],
      equipped: o.equipped && typeof o.equipped === 'object' ? o.equipped : {},
      previewBg: typeof o.previewBg === 'string' ? o.previewBg : 'checker',
    }
  } catch {
    return null
  }
}

export function loadDressUpState(): DressUpState {
  if (typeof localStorage === 'undefined') return createDefaultDressUpState()
  return safeParse(localStorage.getItem(LS_KEY)) ?? createDefaultDressUpState()
}

export function saveDressUpState(state: DressUpState) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* quota */
  }
}

export function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function equipItem(state: DressUpState, item: ClothItem): DressUpState {
  const equipped = { ...state.equipped }
  // 整身套装与单件互斥：穿套装清空单件；穿单件卸套装
  if (item.slot === 'outfit') {
    delete equipped.top
    delete equipped.bottom
    delete equipped.outer
    equipped.outfit = item.id
  } else {
    delete equipped.outfit
    equipped[item.slot] = item.id
  }
  return { ...state, equipped }
}

export function unequipSlot(state: DressUpState, slot: WearSlot): DressUpState {
  const equipped = { ...state.equipped }
  delete equipped[slot]
  return { ...state, equipped }
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('read failed'))
    reader.readAsDataURL(file)
  })
}
