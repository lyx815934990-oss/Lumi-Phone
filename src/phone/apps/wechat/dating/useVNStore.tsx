import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { personaDb } from '../newFriendsPersona/idb'
import {
  isPresetSpriteEmotion,
  newCustomEmotionId,
  resolveSpriteEmotionKey,
  VN_SPRITE_EMOTIONS,
  type SpriteCustomEmotionDef,
  type SpriteEmotionKey,
  type VnSpriteEmotion,
} from './vnSpriteEmotion'
import { setVnSpriteConfigCache } from './vnSpriteWardrobeCatalog'

type VnPlaySpeed = 1 | 1.5 | 2

export interface ChromaKeyConfig {
  enabled: boolean
  targetColor: string
  tolerance: number
  edgeSoftness: number
}

/** 衣柜中的一套服装（含该套的各表情立绘，键可为内置或自定义 id） */
export interface SpriteOutfit {
  id: string
  name: string
  /** 本套默认/平静立绘 */
  imageUrl: string
  emotionImages: Record<string, string>
}

export interface SpriteConfig {
  charId: string
  /** @deprecated 兼容旧存档；迁移进 outfits[0] */
  imageUrl: string
  /** @deprecated 兼容旧存档 */
  emotionImages: Record<string, string>
  /** 衣柜：多套服装 */
  outfits: SpriteOutfit[]
  /** 无换装指令时的默认套装 id */
  defaultOutfitId: string
  /** 用户自定义情绪槽（跨套装共用定义；每套单独传图） */
  customEmotions: SpriteCustomEmotionDef[]
  scale: number
  /**
   * 采用相对舞台中心的百分比偏移，保证跨容器尺寸一致：
   * x: 相对舞台宽度百分比；y: 相对舞台高度百分比
   */
  position: { x: number; y: number }
  chromaKey: ChromaKeyConfig
}

const DEFAULT_CHROMA_KEY: ChromaKeyConfig = {
  enabled: false,
  targetColor: '#00FF00',
  tolerance: 24,
  edgeSoftness: 18,
}

export const VN_SPRITE_CONFIG_KV_KEY = 'wechat-dating-vn-sprite-configs-v1'

function newOutfitId(): string {
  return `outfit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function normalizeCustomEmotions(raw: unknown): SpriteCustomEmotionDef[] {
  if (!Array.isArray(raw)) return []
  const out: SpriteCustomEmotionDef[] = []
  const seen = new Set<string>()
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue
    const r = row as Partial<SpriteCustomEmotionDef>
    const name = String(r.name || '').trim()
    if (!name) continue
    const id = String(r.id || '').trim() || newCustomEmotionId()
    if (seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      name,
      description: String(r.description || '').trim(),
    })
  }
  return out
}

function normalizeEmotionImages(
  raw: unknown,
  fallbackUrl: string,
  customEmotions?: SpriteCustomEmotionDef[],
): Record<string, string> {
  const out: Record<string, string> = {}
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof v !== 'string' || !v.trim()) continue
      const key = resolveSpriteEmotionKey(k, customEmotions)
      out[key] = v
    }
  }
  if (fallbackUrl && !out.calm) out.calm = fallbackUrl
  return out
}

function normalizeOutfit(
  raw: unknown,
  fallbackIndex: number,
  customEmotions: SpriteCustomEmotionDef[],
): SpriteOutfit | null {
  if (!raw || typeof raw !== 'object') return null
  const row = raw as Partial<SpriteOutfit> & { emotionImages?: unknown }
  const id = String(row.id || '').trim() || newOutfitId()
  const name = String(row.name || '').trim() || (fallbackIndex === 0 ? '默认' : `套装${fallbackIndex + 1}`)
  const imageUrl = typeof row.imageUrl === 'string' ? row.imageUrl : ''
  return {
    id,
    name,
    imageUrl,
    emotionImages: normalizeEmotionImages(row.emotionImages, imageUrl, customEmotions),
  }
}

function ensureOutfits(row: {
  imageUrl?: string
  emotionImages?: unknown
  outfits?: unknown
  defaultOutfitId?: string
  customEmotions?: unknown
}): {
  outfits: SpriteOutfit[]
  defaultOutfitId: string
  imageUrl: string
  emotionImages: Record<string, string>
  customEmotions: SpriteCustomEmotionDef[]
} {
  const customEmotions = normalizeCustomEmotions(row.customEmotions)
  const legacyUrl = typeof row.imageUrl === 'string' ? row.imageUrl : ''
  const legacyEmotions = normalizeEmotionImages(row.emotionImages, legacyUrl, customEmotions)
  const outfits: SpriteOutfit[] = []
  if (Array.isArray(row.outfits)) {
    row.outfits.forEach((o, i) => {
      const next = normalizeOutfit(o, i, customEmotions)
      if (next) outfits.push(next)
    })
  }
  if (!outfits.length) {
    const id = newOutfitId()
    outfits.push({
      id,
      name: '默认',
      imageUrl: legacyUrl,
      emotionImages: legacyEmotions,
    })
  }
  const first = outfits[0]!
  if (!first.imageUrl && legacyUrl) {
    first.imageUrl = legacyUrl
    first.emotionImages = { ...legacyEmotions, ...first.emotionImages, calm: first.emotionImages.calm || legacyUrl }
  }
  let defaultOutfitId = String(row.defaultOutfitId || '').trim()
  if (!outfits.some((o) => o.id === defaultOutfitId)) defaultOutfitId = outfits[0]!.id
  const def = outfits.find((o) => o.id === defaultOutfitId) || outfits[0]!
  return {
    outfits,
    defaultOutfitId,
    imageUrl: def.imageUrl || legacyUrl,
    emotionImages: Object.keys(def.emotionImages).length ? def.emotionImages : legacyEmotions,
    customEmotions,
  }
}

function normalizeLoadedSpriteConfigs(raw: unknown): Record<string, SpriteConfig> {
  if (!raw || typeof raw !== 'object') return {}
  const input = raw as Record<string, unknown>
  const out: Record<string, SpriteConfig> = {}
  for (const [id, value] of Object.entries(input)) {
    if (!value || typeof value !== 'object') continue
    const row = value as Omit<Partial<SpriteConfig>, 'chromaKey' | 'emotionImages' | 'outfits' | 'customEmotions'> & {
      chromaKey?: Partial<ChromaKeyConfig>
      emotionImages?: unknown
      outfits?: unknown
      customEmotions?: unknown
    }
    const charId = String(row.charId || id || '').trim()
    if (!charId) continue
    const scale = Number.isFinite(row.scale as number) ? Number(row.scale) : 1
    const posRaw = row.position ?? { x: 0, y: 0 }
    const x = Number.isFinite((posRaw as { x?: number }).x) ? Number((posRaw as { x?: number }).x) : 0
    const y = Number.isFinite((posRaw as { y?: number }).y) ? Number((posRaw as { y?: number }).y) : 0
    const ck = row.chromaKey ?? {}
    const packed = ensureOutfits(row)
    out[charId] = {
      charId,
      imageUrl: packed.imageUrl,
      emotionImages: packed.emotionImages,
      outfits: packed.outfits,
      defaultOutfitId: packed.defaultOutfitId,
      customEmotions: packed.customEmotions,
      scale,
      position: { x, y },
      chromaKey: {
        enabled: typeof ck.enabled === 'boolean' ? ck.enabled : DEFAULT_CHROMA_KEY.enabled,
        targetColor: typeof ck.targetColor === 'string' ? ck.targetColor : DEFAULT_CHROMA_KEY.targetColor,
        tolerance: Number.isFinite(ck.tolerance as number) ? Number(ck.tolerance) : DEFAULT_CHROMA_KEY.tolerance,
        edgeSoftness: Number.isFinite(ck.edgeSoftness as number)
          ? Number(ck.edgeSoftness)
          : DEFAULT_CHROMA_KEY.edgeSoftness,
      },
    }
  }
  return out
}

export function createEmptySpriteConfig(charId: string): SpriteConfig {
  const outfitId = newOutfitId()
  return {
    charId,
    imageUrl: '',
    emotionImages: {},
    outfits: [{ id: outfitId, name: '默认', imageUrl: '', emotionImages: {} }],
    defaultOutfitId: outfitId,
    customEmotions: [],
    scale: 1,
    position: { x: 0, y: 0 },
    chromaKey: { ...DEFAULT_CHROMA_KEY },
  }
}

export function createEmptyOutfit(name = '新套装'): SpriteOutfit {
  return { id: newOutfitId(), name, imageUrl: '', emotionImages: {} }
}

export function findSpriteOutfit(
  config: SpriteConfig | null | undefined,
  outfitIdOrName: string | null | undefined,
): SpriteOutfit | null {
  if (!config?.outfits?.length) return null
  const key = String(outfitIdOrName || '').trim()
  if (!key) {
    return config.outfits.find((o) => o.id === config.defaultOutfitId) || config.outfits[0] || null
  }
  const byId = config.outfits.find((o) => o.id === key)
  if (byId) return byId
  const want = key.toLowerCase().replace(/\s+/g, '')
  for (const o of config.outfits) {
    const n = String(o.name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
    if (n && n === want) return o
  }
  for (const o of config.outfits) {
    const n = String(o.name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
    if (n && (n.includes(want) || want.includes(n))) return o
  }
  return config.outfits.find((o) => o.id === config.defaultOutfitId) || config.outfits[0] || null
}

function resolveFromOutfit(
  outfit: SpriteOutfit | null | undefined,
  emotionKey: SpriteEmotionKey,
): string {
  if (!outfit) return ''
  const map = outfit.emotionImages || {}
  const direct = String(map[emotionKey] || '').trim()
  if (direct) return direct
  const calm = String(map.calm || '').trim()
  if (calm) return calm
  const legacy = String(outfit.imageUrl || '').trim()
  if (legacy) return legacy
  for (const key of VN_SPRITE_EMOTIONS) {
    const u = String(map[key] || '').trim()
    if (u) return u
  }
  for (const u of Object.values(map)) {
    const s = String(u || '').trim()
    if (s) return s
  }
  return ''
}

/** 按套装 + 情绪取立绘；缺表情回退该套平静/默认图 */
export function resolveSpriteImageUrl(
  config: SpriteConfig | null | undefined,
  emotion: SpriteEmotionKey | VnSpriteEmotion | string | null | undefined,
  outfitIdOrName?: string | null,
): string {
  if (!config) return ''
  const e = resolveSpriteEmotionKey(emotion, config.customEmotions)
  const outfit = findSpriteOutfit(config, outfitIdOrName)
  const fromOutfit = resolveFromOutfit(outfit, e)
  if (fromOutfit) return fromOutfit
  const map = config.emotionImages || {}
  const direct = String(map[e] || '').trim()
  if (direct) return direct
  const calm = String(map.calm || '').trim()
  if (calm) return calm
  return String(config.imageUrl || '').trim()
}

function syncLegacyFields(config: SpriteConfig): SpriteConfig {
  const def = findSpriteOutfit(config, config.defaultOutfitId) || config.outfits[0]
  return {
    ...config,
    imageUrl: def?.imageUrl || config.imageUrl || '',
    emotionImages: def?.emotionImages || config.emotionImages || {},
    customEmotions: config.customEmotions || [],
  }
}

function resolveEmotionWriteKey(
  emotion: string,
  customEmotions: SpriteCustomEmotionDef[],
): SpriteEmotionKey {
  const raw = String(emotion || '').trim()
  if (!raw) return 'calm'
  if (isPresetSpriteEmotion(raw)) return raw
  return resolveSpriteEmotionKey(raw, customEmotions)
}

type SpriteConfigPatch = Partial<
  Omit<SpriteConfig, 'charId' | 'chromaKey' | 'emotionImages' | 'outfits' | 'customEmotions'>
> & {
  chromaKey?: Partial<ChromaKeyConfig>
  emotionImages?: Record<string, string | null>
  outfits?: SpriteOutfit[]
  customEmotions?: SpriteCustomEmotionDef[]
}

type VnStore = {
  isAutoPlay: boolean
  playSpeed: VnPlaySpeed
  isInnerVoiceMode: boolean
  logOpen: boolean
  spriteConfigs: Record<string, SpriteConfig>
  toggleAutoPlay: () => void
  cyclePlaySpeed: () => void
  toggleInnerVoiceMode: () => void
  openLog: () => void
  closeLog: () => void
  setSpriteConfig: (charId: string, patch: SpriteConfigPatch) => void
  addSpriteOutfit: (charId: string, name?: string) => string
  renameSpriteOutfit: (charId: string, outfitId: string, name: string) => void
  removeSpriteOutfit: (charId: string, outfitId: string) => void
  setDefaultSpriteOutfit: (charId: string, outfitId: string) => void
  setSpriteEmotionImage: (
    charId: string,
    emotion: SpriteEmotionKey,
    imageUrl: string,
    outfitId?: string,
  ) => void
  clearSpriteEmotionImage: (charId: string, emotion: SpriteEmotionKey, outfitId?: string) => void
  addCustomSpriteEmotion: (charId: string, name: string, description?: string) => string
  updateCustomSpriteEmotion: (
    charId: string,
    emotionId: string,
    patch: { name?: string; description?: string },
  ) => void
  removeCustomSpriteEmotion: (charId: string, emotionId: string) => void
  clearSpriteConfig: (charId: string) => void
}

const VnStoreContext = createContext<VnStore | null>(null)

export function VNStoreProvider({ children }: { children: ReactNode }) {
  const [isAutoPlay, setIsAutoPlay] = useState(false)
  const [playSpeed, setPlaySpeed] = useState<VnPlaySpeed>(1)
  const [isInnerVoiceMode, setIsInnerVoiceMode] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const [spriteConfigs, setSpriteConfigs] = useState<Record<string, SpriteConfig>>({})
  const [spriteConfigsHydrated, setSpriteConfigsHydrated] = useState(false)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const raw = await personaDb.getPhoneKv(VN_SPRITE_CONFIG_KV_KEY)
        if (cancelled) return
        const normalized = normalizeLoadedSpriteConfigs(raw)
        setSpriteConfigs(normalized)
        setVnSpriteConfigCache(normalized)
      } catch {
        if (!cancelled) {
          setSpriteConfigs({})
          setVnSpriteConfigCache({})
        }
      } finally {
        if (!cancelled) setSpriteConfigsHydrated(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!spriteConfigsHydrated) return
    setVnSpriteConfigCache(spriteConfigs)
    void personaDb.setPhoneKv(VN_SPRITE_CONFIG_KV_KEY, spriteConfigs).catch(() => {})
  }, [spriteConfigs, spriteConfigsHydrated])

  const value = useMemo<VnStore>(
    () => ({
      isAutoPlay,
      playSpeed,
      isInnerVoiceMode,
      logOpen,
      spriteConfigs,
      toggleAutoPlay: () => setIsAutoPlay((v) => !v),
      cyclePlaySpeed: () => {
        setPlaySpeed((v) => (v === 1 ? 1.5 : v === 1.5 ? 2 : 1))
      },
      toggleInnerVoiceMode: () => setIsInnerVoiceMode((v) => !v),
      openLog: () => setLogOpen(true),
      closeLog: () => setLogOpen(false),
      setSpriteConfig: (charId, patch) => {
        const id = String(charId || '').trim()
        if (!id) return
        setSpriteConfigs((prev) => {
          const current = prev[id] ?? createEmptySpriteConfig(id)
          let next = { ...current }
          if (patch.outfits) next.outfits = patch.outfits
          if (patch.defaultOutfitId) next.defaultOutfitId = patch.defaultOutfitId
          if (patch.customEmotions) next.customEmotions = normalizeCustomEmotions(patch.customEmotions)
          if (patch.scale !== undefined) next.scale = Number(patch.scale)
          if (patch.position) next.position = { ...current.position, ...patch.position }
          if (patch.chromaKey) next.chromaKey = { ...current.chromaKey, ...patch.chromaKey }
          if (patch.imageUrl !== undefined || patch.emotionImages) {
            const outfits = next.outfits.map((o) => ({ ...o, emotionImages: { ...o.emotionImages } }))
            const target =
              outfits.find((o) => o.id === next.defaultOutfitId) || outfits[0] || createEmptyOutfit('默认')
            if (!outfits.includes(target)) outfits.unshift(target)
            if (patch.imageUrl !== undefined) {
              target.imageUrl = String(patch.imageUrl || '')
              if (target.imageUrl) target.emotionImages.calm = target.imageUrl
            }
            if (patch.emotionImages) {
              for (const [k, v] of Object.entries(patch.emotionImages)) {
                const emotion = resolveEmotionWriteKey(k, next.customEmotions)
                if (v == null || !String(v).trim()) delete target.emotionImages[emotion]
                else target.emotionImages[emotion] = String(v)
              }
              if (target.emotionImages.calm) target.imageUrl = target.emotionImages.calm
            }
            next.outfits = outfits
          }
          next = syncLegacyFields(next)
          return { ...prev, [id]: next }
        })
      },
      addSpriteOutfit: (charId, name) => {
        const id = String(charId || '').trim()
        const outfit = createEmptyOutfit(String(name || '').trim() || `套装${Date.now() % 1000}`)
        if (!id) return outfit.id
        setSpriteConfigs((prev) => {
          const current = prev[id] ?? createEmptySpriteConfig(id)
          const next = syncLegacyFields({
            ...current,
            outfits: [...current.outfits, outfit],
          })
          return { ...prev, [id]: next }
        })
        return outfit.id
      },
      renameSpriteOutfit: (charId, outfitId, name) => {
        const id = String(charId || '').trim()
        const oid = String(outfitId || '').trim()
        const nextName = String(name || '').trim()
        if (!id || !oid || !nextName) return
        setSpriteConfigs((prev) => {
          const current = prev[id]
          if (!current) return prev
          return {
            ...prev,
            [id]: syncLegacyFields({
              ...current,
              outfits: current.outfits.map((o) => (o.id === oid ? { ...o, name: nextName } : o)),
            }),
          }
        })
      },
      removeSpriteOutfit: (charId, outfitId) => {
        const id = String(charId || '').trim()
        const oid = String(outfitId || '').trim()
        if (!id || !oid) return
        setSpriteConfigs((prev) => {
          const current = prev[id]
          if (!current) return prev
          if (current.outfits.length <= 1) return prev
          const outfits = current.outfits.filter((o) => o.id !== oid)
          if (!outfits.length) return prev
          const defaultOutfitId =
            current.defaultOutfitId === oid ? outfits[0]!.id : current.defaultOutfitId
          const next = syncLegacyFields({ ...current, outfits, defaultOutfitId })
          const hasAny = outfits.some(
            (o) =>
              String(o.imageUrl || '').trim() ||
              Object.values(o.emotionImages || {}).some((u) => String(u || '').trim()),
          )
          if (!hasAny && !(current.customEmotions || []).length) {
            const copy = { ...prev }
            delete copy[id]
            return copy
          }
          return { ...prev, [id]: next }
        })
      },
      setDefaultSpriteOutfit: (charId, outfitId) => {
        const id = String(charId || '').trim()
        const oid = String(outfitId || '').trim()
        if (!id || !oid) return
        setSpriteConfigs((prev) => {
          const current = prev[id]
          if (!current || !current.outfits.some((o) => o.id === oid)) return prev
          return { ...prev, [id]: syncLegacyFields({ ...current, defaultOutfitId: oid }) }
        })
      },
      setSpriteEmotionImage: (charId, emotion, imageUrl, outfitId) => {
        const id = String(charId || '').trim()
        const url = String(imageUrl || '').trim()
        if (!id || !url) return
        setSpriteConfigs((prev) => {
          const current = prev[id] ?? createEmptySpriteConfig(id)
          const e = resolveEmotionWriteKey(emotion, current.customEmotions)
          const outfits = current.outfits.map((o) => ({ ...o, emotionImages: { ...o.emotionImages } }))
          const target =
            outfits.find((o) => o.id === (outfitId || current.defaultOutfitId)) ||
            outfits[0] ||
            createEmptyOutfit('默认')
          if (!outfits.some((o) => o.id === target.id)) outfits.push(target)
          target.emotionImages[e] = url
          if (e === 'calm' || !target.imageUrl) target.imageUrl = url
          return {
            ...prev,
            [id]: syncLegacyFields({ ...current, outfits, defaultOutfitId: current.defaultOutfitId || target.id }),
          }
        })
      },
      clearSpriteEmotionImage: (charId, emotion, outfitId) => {
        const id = String(charId || '').trim()
        if (!id) return
        setSpriteConfigs((prev) => {
          const current = prev[id]
          if (!current) return prev
          const e = resolveEmotionWriteKey(emotion, current.customEmotions)
          const outfits = current.outfits.map((o) => ({ ...o, emotionImages: { ...o.emotionImages } }))
          const target = outfits.find((o) => o.id === (outfitId || current.defaultOutfitId)) || outfits[0]
          if (!target) return prev
          delete target.emotionImages[e]
          if (e === 'calm') target.imageUrl = String(target.emotionImages.calm || '')
          const hasAny = outfits.some(
            (o) =>
              String(o.imageUrl || '').trim() ||
              Object.values(o.emotionImages || {}).some((u) => String(u || '').trim()),
          )
          if (!hasAny && !(current.customEmotions || []).length) {
            const copy = { ...prev }
            delete copy[id]
            return copy
          }
          return { ...prev, [id]: syncLegacyFields({ ...current, outfits }) }
        })
      },
      addCustomSpriteEmotion: (charId, name, description) => {
        const id = String(charId || '').trim()
        const emotionName = String(name || '').trim()
        const emotionId = newCustomEmotionId()
        if (!id || !emotionName) return emotionId
        setSpriteConfigs((prev) => {
          const current = prev[id] ?? createEmptySpriteConfig(id)
          const customEmotions = [
            ...(current.customEmotions || []),
            {
              id: emotionId,
              name: emotionName,
              description: String(description || '').trim(),
            },
          ]
          return { ...prev, [id]: syncLegacyFields({ ...current, customEmotions }) }
        })
        return emotionId
      },
      updateCustomSpriteEmotion: (charId, emotionId, patch) => {
        const id = String(charId || '').trim()
        const eid = String(emotionId || '').trim()
        if (!id || !eid) return
        setSpriteConfigs((prev) => {
          const current = prev[id]
          if (!current) return prev
          const customEmotions = (current.customEmotions || []).map((c) => {
            if (c.id !== eid) return c
            return {
              ...c,
              name: patch.name !== undefined ? String(patch.name || '').trim() || c.name : c.name,
              description:
                patch.description !== undefined
                  ? String(patch.description || '').trim()
                  : c.description,
            }
          })
          return { ...prev, [id]: syncLegacyFields({ ...current, customEmotions }) }
        })
      },
      removeCustomSpriteEmotion: (charId, emotionId) => {
        const id = String(charId || '').trim()
        const eid = String(emotionId || '').trim()
        if (!id || !eid) return
        setSpriteConfigs((prev) => {
          const current = prev[id]
          if (!current) return prev
          const customEmotions = (current.customEmotions || []).filter((c) => c.id !== eid)
          const outfits = current.outfits.map((o) => {
            const emotionImages = { ...o.emotionImages }
            delete emotionImages[eid]
            return { ...o, emotionImages }
          })
          return { ...prev, [id]: syncLegacyFields({ ...current, customEmotions, outfits }) }
        })
      },
      clearSpriteConfig: (charId) => {
        const id = String(charId || '').trim()
        if (!id) return
        setSpriteConfigs((prev) => {
          if (!(id in prev)) return prev
          const next = { ...prev }
          delete next[id]
          return next
        })
      },
    }),
    [isAutoPlay, playSpeed, isInnerVoiceMode, logOpen, spriteConfigs],
  )

  return <VnStoreContext.Provider value={value}>{children}</VnStoreContext.Provider>
}

export function useVNStore() {
  const ctx = useContext(VnStoreContext)
  if (!ctx) throw new Error('useVNStore must be used within VNStoreProvider')
  return ctx
}

export function useActiveSprite(speakerId: string | null | undefined) {
  const { spriteConfigs } = useVNStore()
  const id = String(speakerId || '').trim()
  if (!id) return null
  return spriteConfigs[id] ?? null
}

export type { SpriteCustomEmotionDef, SpriteEmotionKey, VnSpriteEmotion }
