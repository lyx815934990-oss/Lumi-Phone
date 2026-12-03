import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChromaKeyRenderer } from './ChromaKeyRenderer'
import {
  createEmptySpriteConfig,
  resolveSpriteImageUrl,
  useVNStore,
} from './useVNStore'
import {
  spriteEmotionLabel,
  VN_SPRITE_EMOTION_LABELS,
  VN_SPRITE_EMOTIONS,
  type SpriteEmotionKey,
} from './vnSpriteEmotion'

type SpriteActor = {
  id: string
  name: string
  avatarUrl?: string
}

type Props = {
  open: boolean
  actors: SpriteActor[]
  onClose: () => void
}

const COLOR_PRESETS = ['#00FF00', '#0000FF', '#FFFFFF', '#000000'] as const

type EyeDropperLike = {
  open: () => Promise<{ sRGBHex: string }>
}

type WindowWithEyeDropper = Window & {
  EyeDropper?: new () => EyeDropperLike
}

export function SpriteEditorPage({ open, actors, onClose }: Props) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const {
    spriteConfigs,
    setSpriteConfig,
    addSpriteOutfit,
    renameSpriteOutfit,
    removeSpriteOutfit,
    setDefaultSpriteOutfit,
    setSpriteEmotionImage,
    clearSpriteEmotionImage,
    addCustomSpriteEmotion,
    updateCustomSpriteEmotion,
    removeCustomSpriteEmotion,
    clearSpriteConfig,
  } = useVNStore()
  const [activeId, setActiveId] = useState<string>(() => actors[0]?.id ?? '')
  const [activeOutfitId, setActiveOutfitId] = useState('')
  const [activeEmotion, setActiveEmotion] = useState<SpriteEmotionKey>('calm')
  const [lowQualityPreview, setLowQualityPreview] = useState(false)
  const [renameDraft, setRenameDraft] = useState('')
  const [customNameDraft, setCustomNameDraft] = useState('')
  const [customDescDraft, setCustomDescDraft] = useState('')

  const activeActorId = useMemo(() => {
    if (actors.some((x) => x.id === activeId)) return activeId
    return actors[0]?.id ?? ''
  }, [activeId, actors])

  const activeConfig = spriteConfigs[activeActorId] ?? createEmptySpriteConfig(activeActorId)
  const outfits = activeConfig.outfits?.length
    ? activeConfig.outfits
    : createEmptySpriteConfig(activeActorId).outfits
  const customEmotions = activeConfig.customEmotions || []

  useEffect(() => {
    if (!outfits.length) return
    if (outfits.some((o) => o.id === activeOutfitId)) return
    setActiveOutfitId(activeConfig.defaultOutfitId || outfits[0]!.id)
  }, [activeConfig.defaultOutfitId, activeOutfitId, outfits])

  const activeOutfit = outfits.find((o) => o.id === activeOutfitId) || outfits[0]
  const resolvedOutfitId = activeOutfit?.id || ''

  useEffect(() => {
    setRenameDraft(activeOutfit?.name || '')
  }, [activeOutfit?.id, activeOutfit?.name])

  // 切角色或删自定义后，保证当前选中情绪仍有效
  useEffect(() => {
    const presetOk = (VN_SPRITE_EMOTIONS as readonly string[]).includes(activeEmotion)
    const customOk = customEmotions.some((c) => c.id === activeEmotion)
    if (presetOk || customOk) return
    setActiveEmotion('calm')
  }, [activeEmotion, customEmotions])

  const previewUrl = resolveSpriteImageUrl(activeConfig, activeEmotion, resolvedOutfitId)
  const emotionLabel = spriteEmotionLabel(activeEmotion, customEmotions)

  const uploadedEmotionKeys = useMemo(() => {
    const set = new Set<string>()
    if (!activeOutfit) return set
    for (const [k, v] of Object.entries(activeOutfit.emotionImages || {})) {
      if (String(v || '').trim()) set.add(k)
    }
    if (String(activeOutfit.imageUrl || '').trim()) set.add('calm')
    return set
  }, [activeOutfit])

  const toStagePx = (xPct: number, yPct: number) => {
    const stage = stageRef.current
    if (!stage) return { x: 0, y: 0 }
    const rect = stage.getBoundingClientRect()
    return {
      x: (xPct / 100) * rect.width,
      y: (yPct / 100) * rect.height,
    }
  }

  /** 与滑杆一致：允许大幅上下/左右挪，避免底栏挡住时调不动 */
  const SPRITE_POS_PCT_MIN = -160
  const SPRITE_POS_PCT_MAX = 160

  const toStagePct = (xPx: number, yPx: number) => {
    const stage = stageRef.current
    if (!stage) return { x: 0, y: 0 }
    const rect = stage.getBoundingClientRect()
    const clamp = (v: number) => Math.max(SPRITE_POS_PCT_MIN, Math.min(SPRITE_POS_PCT_MAX, v))
    return {
      x: clamp((xPx / Math.max(1, rect.width)) * 100),
      y: clamp((yPx / Math.max(1, rect.height)) * 100),
    }
  }

  const pickColorFromScreen = async () => {
    const win = window as WindowWithEyeDropper
    if (!win.EyeDropper) return
    try {
      const eyeDropper = new win.EyeDropper()
      const result = await eyeDropper.open()
      if (result?.sRGBHex) {
        setSpriteConfig(activeActorId, { chromaKey: { targetColor: result.sRGBHex.toUpperCase() } })
      }
    } catch {
      // 用户取消吸色时忽略
    }
  }

  if (!open) return null

  const editingCustom = customEmotions.find((c) => c.id === activeEmotion) || null

  return (
    <div className="fixed inset-0 z-[95] h-[100dvh] bg-[#F6F7F9]">
      <div className="flex h-full flex-col">
        <div
          ref={stageRef}
          className="relative h-[42%] overflow-hidden border-b border-[#E8EBEF] bg-[#0F1115]/78 backdrop-blur-xl"
        >
          <div className="absolute inset-x-0 bottom-0 h-28 bg-white/12 backdrop-blur-sm" />
          <div className="absolute inset-x-4 bottom-3 rounded-xl border border-white/30 bg-white/20 px-4 py-2 text-center text-[12px] text-white/90">
            {activeOutfit?.name || '未命名套装'} · {emotionLabel}
          </div>

          {previewUrl ? (
            <motion.div
              drag
              dragMomentum={false}
              onDragEnd={(_, info) => {
                const base = toStagePx(activeConfig.position.x, activeConfig.position.y)
                const next = toStagePct(base.x + info.offset.x, base.y + info.offset.y)
                setSpriteConfig(activeActorId, { position: next })
              }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 touch-none"
              style={{
                x: toStagePx(activeConfig.position.x, activeConfig.position.y).x,
                y: toStagePx(activeConfig.position.x, activeConfig.position.y).y,
                scale: activeConfig.scale,
                transformOrigin: 'center bottom',
              }}
              animate={{ opacity: [0, 1] }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              key={`${activeActorId}-${resolvedOutfitId}-${activeEmotion}-${previewUrl.slice(0, 48)}`}
            >
              <ChromaKeyRenderer
                imageUrl={previewUrl}
                chromaKey={activeConfig.chromaKey}
                lowQualityPreview={lowQualityPreview}
                className="max-h-[36dvh] w-auto rounded-lg"
              />
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[12px] text-white/65">
              「{activeOutfit?.name || '套装'}」尚未上传「{emotionLabel}」
              <br />
              缺表情时剧情会回退本套平静/默认图
            </div>
          )}
        </div>

        <div className="h-[58%] overflow-y-auto rounded-t-[24px] border-t border-[#E4E7EC] bg-white px-4 pb-6 pt-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file || !activeActorId || !resolvedOutfitId) return
              const reader = new FileReader()
              reader.onload = () => {
                const src = typeof reader.result === 'string' ? reader.result : ''
                if (!src) return
                setSpriteEmotionImage(activeActorId, activeEmotion, src, resolvedOutfitId)
              }
              reader.readAsDataURL(file)
              e.currentTarget.value = ''
            }}
          />

          <div className="mb-4">
            <p className="mb-2 text-[12px] tracking-[0.08em] text-[#8A93A1]">出场人物</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {actors.map((a) => {
                const active = a.id === activeActorId
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setActiveId(a.id)}
                    className="shrink-0 rounded-full border px-3 py-1.5 text-[12px]"
                    style={{
                      borderColor: active ? '#D4AF37' : '#E6EAF0',
                      color: '#202733',
                      boxShadow: active ? '0 0 0 1px rgba(212,175,55,0.55)' : 'none',
                      background: '#fff',
                    }}
                  >
                    {a.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mb-4 rounded-[14px] border border-[#ECEFF4] px-3 py-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[12px] tracking-[0.08em] text-[#8A93A1]">衣柜套装</p>
              <button
                type="button"
                onClick={() => {
                  const oid = addSpriteOutfit(activeActorId, `套装${outfits.length + 1}`)
                  setActiveOutfitId(oid)
                }}
                className="rounded-[8px] border border-[#E2E7EF] px-2 py-1 text-[11px] text-[#2C3442]"
              >
                + 新套装
              </button>
            </div>
            <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
              {outfits.map((o) => {
                const active = o.id === resolvedOutfitId
                const isDefault = o.id === activeConfig.defaultOutfitId
                const hasImg =
                  !!String(o.imageUrl || '').trim() ||
                  Object.values(o.emotionImages || {}).some((u) => String(u || '').trim())
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setActiveOutfitId(o.id)}
                    className="shrink-0 rounded-full border px-2.5 py-1 text-[11px]"
                    style={{
                      borderColor: active ? '#D4AF37' : '#E6EAF0',
                      background: active ? 'rgba(212,175,55,0.12)' : '#fff',
                      color: '#202733',
                      opacity: hasImg || active ? 1 : 0.7,
                    }}
                  >
                    {o.name}
                    {isDefault ? ' ·默认' : ''}
                    {hasImg ? ' ✓' : ''}
                  </button>
                )
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                onBlur={() => {
                  const name = renameDraft.trim()
                  if (name && resolvedOutfitId) renameSpriteOutfit(activeActorId, resolvedOutfitId, name)
                }}
                placeholder="套装名称（剧情换装会用到）"
                className="min-w-[140px] flex-1 rounded-[10px] border border-[#E2E7EF] px-2.5 py-1.5 text-[12px] text-[#2C3442] outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                disabled={!resolvedOutfitId || resolvedOutfitId === activeConfig.defaultOutfitId}
                onClick={() => setDefaultSpriteOutfit(activeActorId, resolvedOutfitId)}
                className="rounded-[10px] border border-[#E2E7EF] px-2.5 py-1.5 text-[11px] text-[#2C3442] disabled:opacity-40"
              >
                设为默认
              </button>
              <button
                type="button"
                disabled={outfits.length <= 1}
                onClick={() => {
                  if (!resolvedOutfitId || outfits.length <= 1) return
                  removeSpriteOutfit(activeActorId, resolvedOutfitId)
                }}
                className="rounded-[10px] border border-[#E2E7EF] px-2.5 py-1.5 text-[11px] text-[#8A93A1] disabled:opacity-40"
              >
                删除套装
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#9AA3B2]">
              每套衣服可单独传表情。剧情用「【立绘服装】套装名」换装；没写换装行时保持上场服装，绝不无故跳变。
            </p>
          </div>

          <div className="mb-4">
            <p className="mb-2 text-[12px] tracking-[0.08em] text-[#8A93A1]">本套表情 · 内置</p>
            <div className="flex flex-wrap gap-1.5">
              {VN_SPRITE_EMOTIONS.map((e) => {
                const active = e === activeEmotion
                const has = uploadedEmotionKeys.has(e)
                return (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setActiveEmotion(e)}
                    className="rounded-full border px-2.5 py-1 text-[11px]"
                    style={{
                      borderColor: active ? '#D4AF37' : '#E6EAF0',
                      background: active ? 'rgba(212,175,55,0.12)' : '#fff',
                      color: '#202733',
                      opacity: has || active ? 1 : 0.72,
                    }}
                    title={has ? '已上传' : '未上传（回退平静）'}
                  >
                    {VN_SPRITE_EMOTION_LABELS[e]}
                    {has ? ' ·✓' : ''}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mb-4 rounded-[14px] border border-[#ECEFF4] px-3 py-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[12px] tracking-[0.08em] text-[#8A93A1]">自定义情绪 / 动作</p>
            </div>
            <p className="mb-2 text-[11px] leading-relaxed text-[#9AA3B2]">
              名称会写进剧情提示词；模型用「【立绘表情】名称」植入。请写清何时用这张立绘（如「咬下唇、隐忍心动」）。
            </p>
            {customEmotions.length > 0 ? (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {customEmotions.map((c) => {
                  const active = c.id === activeEmotion
                  const has = uploadedEmotionKeys.has(c.id)
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveEmotion(c.id)}
                      className="rounded-full border px-2.5 py-1 text-[11px]"
                      style={{
                        borderColor: active ? '#D4AF37' : '#E6EAF0',
                        background: active ? 'rgba(212,175,55,0.12)' : '#fff',
                        color: '#202733',
                        opacity: has || active ? 1 : 0.72,
                      }}
                      title={c.description || c.name}
                    >
                      {c.name}
                      {has ? ' ·✓' : ''}
                    </button>
                  )
                })}
              </div>
            ) : null}

            {editingCustom ? (
              <div className="mb-3 space-y-2 rounded-[10px] border border-[#F0F2F6] bg-[#FAFBFC] px-2.5 py-2">
                <label className="block text-[11px] text-[#8A93A1]">
                  名称（控制行用）
                  <input
                    value={editingCustom.name}
                    onChange={(e) =>
                      updateCustomSpriteEmotion(activeActorId, editingCustom.id, {
                        name: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-[8px] border border-[#E2E7EF] px-2.5 py-1.5 text-[12px] text-[#2C3442] outline-none focus:border-[#D4AF37]"
                  />
                </label>
                <label className="block text-[11px] text-[#8A93A1]">
                  语义说明（告诉模型何时切换）
                  <textarea
                    value={editingCustom.description}
                    onChange={(e) =>
                      updateCustomSpriteEmotion(activeActorId, editingCustom.id, {
                        description: e.target.value,
                      })
                    }
                    rows={2}
                    placeholder="例：克制地咬下唇、隐忍心动或不敢直视时"
                    className="mt-1 w-full resize-none rounded-[8px] border border-[#E2E7EF] px-2.5 py-1.5 text-[12px] text-[#2C3442] outline-none focus:border-[#D4AF37]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    removeCustomSpriteEmotion(activeActorId, editingCustom.id)
                    setActiveEmotion('calm')
                  }}
                  className="rounded-[8px] border border-[#E2E7EF] px-2.5 py-1 text-[11px] text-[#8A93A1]"
                >
                  删除此自定义情绪
                </button>
              </div>
            ) : null}

            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-[100px] flex-1 text-[11px] text-[#8A93A1]">
                新名称
                <input
                  value={customNameDraft}
                  onChange={(e) => setCustomNameDraft(e.target.value)}
                  placeholder="如：咬唇"
                  className="mt-1 w-full rounded-[8px] border border-[#E2E7EF] px-2.5 py-1.5 text-[12px] text-[#2C3442] outline-none focus:border-[#D4AF37]"
                />
              </label>
              <label className="min-w-[140px] flex-[2] text-[11px] text-[#8A93A1]">
                语义
                <input
                  value={customDescDraft}
                  onChange={(e) => setCustomDescDraft(e.target.value)}
                  placeholder="何时用这张图"
                  className="mt-1 w-full rounded-[8px] border border-[#E2E7EF] px-2.5 py-1.5 text-[12px] text-[#2C3442] outline-none focus:border-[#D4AF37]"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  const name = customNameDraft.trim()
                  if (!name || !activeActorId) return
                  const eid = addCustomSpriteEmotion(activeActorId, name, customDescDraft.trim())
                  setActiveEmotion(eid)
                  setCustomNameDraft('')
                  setCustomDescDraft('')
                }}
                className="rounded-[10px] border border-[#E2E7EF] px-3 py-2 text-[12px] text-[#2C3442]"
              >
                + 新增
              </button>
            </div>
          </div>

          <div className="mb-4 rounded-[14px] border border-[#ECEFF4] px-3 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-[10px] border border-[#E2E7EF] px-3 py-2 text-[12px] text-[#2C3442]"
              >
                + 上传「{activeOutfit?.name || '套装'}·{emotionLabel}」
              </button>
              <button
                type="button"
                onClick={() => clearSpriteEmotionImage(activeActorId, activeEmotion, resolvedOutfitId)}
                className="rounded-[10px] border border-[#E2E7EF] px-3 py-2 text-[12px] text-[#8A93A1]"
              >
                清除本表情
              </button>
              <button
                type="button"
                onClick={() => clearSpriteConfig(activeActorId)}
                className="rounded-[10px] border border-[#E2E7EF] px-3 py-2 text-[12px] text-[#8A93A1]"
              >
                清除该角色全部
              </button>
            </div>

            <div className="mt-3 space-y-3">
              <label className="block text-[12px] text-[#8A93A1]">
                大小（全套共用）· {activeConfig.scale.toFixed(2)}
                <input
                  type="range"
                  min={0.4}
                  max={2.4}
                  step={0.01}
                  value={activeConfig.scale}
                  onChange={(e) => setSpriteConfig(activeActorId, { scale: Number(e.target.value) })}
                  className="mt-1 h-px w-full accent-[#B7BFCB]"
                />
              </label>
              <label className="block text-[12px] text-[#8A93A1]">
                左右位置（全套共用）· {Math.round(activeConfig.position.x)}
                <input
                  type="range"
                  min={SPRITE_POS_PCT_MIN}
                  max={SPRITE_POS_PCT_MAX}
                  step={1}
                  value={activeConfig.position.x}
                  onChange={(e) =>
                    setSpriteConfig(activeActorId, {
                      position: { ...activeConfig.position, x: Number(e.target.value) },
                    })
                  }
                  className="mt-1 h-px w-full accent-[#B7BFCB]"
                />
              </label>
              <label className="block text-[12px] text-[#8A93A1]">
                垂直高度（全套共用）· {Math.round(activeConfig.position.y)}
                <span className="mt-0.5 block text-[10px] text-[#9AA3B2]">
                  负值上移、正值下移；范围已加大，可把人像抬出对话框与底栏
                </span>
                <input
                  type="range"
                  min={SPRITE_POS_PCT_MIN}
                  max={SPRITE_POS_PCT_MAX}
                  step={1}
                  value={activeConfig.position.y}
                  onChange={(e) =>
                    setSpriteConfig(activeActorId, {
                      position: { ...activeConfig.position, y: Number(e.target.value) },
                    })
                  }
                  className="mt-1 h-px w-full accent-[#B7BFCB]"
                />
              </label>
            </div>
          </div>

          <div className="rounded-[14px] border border-[#ECEFF4] px-3 py-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[12px] text-[#8A93A1]">色度抠图实验室</p>
              <label className="flex items-center gap-2 text-[12px] text-[#2C3442]">
                <input
                  type="checkbox"
                  checked={activeConfig.chromaKey.enabled}
                  onChange={(e) => setSpriteConfig(activeActorId, { chromaKey: { enabled: e.target.checked } })}
                />
                启用抠图
              </label>
            </div>

            <div className="mb-3 flex items-center gap-2">
              <input
                type="color"
                value={activeConfig.chromaKey.targetColor}
                onChange={(e) => {
                  setSpriteConfig(activeActorId, { chromaKey: { targetColor: e.target.value.toUpperCase() } })
                  e.currentTarget.blur()
                }}
                className="h-8 w-8 rounded border border-[#E2E7EF] bg-transparent p-0"
              />
              <button
                type="button"
                onClick={pickColorFromScreen}
                className="rounded-[10px] border border-[#E2E7EF] px-2.5 py-1 text-[11px] text-[#4B5563]"
              >
                系统吸色
              </button>
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="h-6 w-6 rounded-full border border-[#DDE3EC]"
                  style={{ background: c }}
                  onClick={() => setSpriteConfig(activeActorId, { chromaKey: { targetColor: c } })}
                  aria-label={`预设颜色 ${c}`}
                />
              ))}
            </div>

            <label className="block text-[12px] text-[#8A93A1]">
              抠图强度
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={activeConfig.chromaKey.tolerance}
                onPointerDown={() => setLowQualityPreview(true)}
                onPointerUp={() => setLowQualityPreview(false)}
                onChange={(e) => setSpriteConfig(activeActorId, { chromaKey: { tolerance: Number(e.target.value) } })}
                className="mt-1 h-px w-full accent-[#B7BFCB]"
              />
            </label>
            <label className="mt-3 block text-[12px] text-[#8A93A1]">
              边缘羽化
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={activeConfig.chromaKey.edgeSoftness}
                onPointerDown={() => setLowQualityPreview(true)}
                onPointerUp={() => setLowQualityPreview(false)}
                onChange={(e) => setSpriteConfig(activeActorId, { chromaKey: { edgeSoftness: Number(e.target.value) } })}
                className="mt-1 h-px w-full accent-[#B7BFCB]"
              />
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[12px] bg-[#111827] px-4 py-2 text-[12px] text-white"
            >
              完成
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
