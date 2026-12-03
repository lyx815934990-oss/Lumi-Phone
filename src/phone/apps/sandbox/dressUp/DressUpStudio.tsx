import { useEffect, useMemo, useRef, useState } from 'react'
import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import {
  equipItem,
  fileToDataUrl,
  loadDressUpState,
  saveDressUpState,
  uid,
  unequipSlot,
} from './store'
import {
  WEAR_SLOT_LABEL,
  WEAR_SLOT_ORDER,
  type ClothItem,
  type DressUpState,
  type WearSlot,
} from './types'

const PREVIEW_BG_PRESETS = [
  { id: 'checker', label: '棋盘' },
  { id: '#ffffff', label: '白' },
  { id: '#111111', label: '黑' },
  { id: '#ff3b5c', label: '红' },
  { id: '#2dd4bf', label: '青' },
  { id: '#f5c542', label: '黄' },
] as const

function StageBackground({ bg }: { bg: string }) {
  if (bg === 'checker') {
    return (
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#ddd6c8',
          backgroundImage:
            'linear-gradient(45deg,#cfc6b6 25%,transparent 25%),linear-gradient(-45deg,#cfc6b6 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#cfc6b6 75%),linear-gradient(-45deg,transparent 75%,#cfc6b6 75%)',
          backgroundSize: '18px 18px',
          backgroundPosition: '0 0,0 9px,9px -9px,-9px 0',
        }}
      />
    )
  }
  return <div className="absolute inset-0" style={{ background: bg }} />
}

export function DressUpStudio({ onBack }: { onBack: () => void }) {
  const { themeStyle } = useCustomization()
  const [state, setState] = useState<DressUpState>(() => loadDressUpState())
  const [slotFilter, setSlotFilter] = useState<WearSlot | 'all'>('all')
  const [status, setStatus] = useState('')
  const baseInputRef = useRef<HTMLInputElement>(null)
  const itemInputRef = useRef<HTMLInputElement>(null)
  const addSlotRef = useRef<WearSlot>('outfit')

  useEffect(() => {
    saveDressUpState(state)
  }, [state])

  const equippedOutfit = useMemo(() => {
    const id = state.equipped.outfit
    if (!id) return null
    return state.items.find((it) => it.id === id) ?? null
  }, [state.equipped.outfit, state.items])

  const equippedLayers = useMemo(() => {
    // 整身套装：替换素体，不再叠单件
    if (equippedOutfit) return [equippedOutfit]
    const byId = new Map(state.items.map((it) => [it.id, it]))
    const layers: ClothItem[] = []
    for (const slot of WEAR_SLOT_ORDER) {
      if (slot === 'outfit') continue
      const id = state.equipped[slot]
      if (!id) continue
      const item = byId.get(id)
      if (item) layers.push(item)
    }
    return layers
  }, [equippedOutfit, state.equipped, state.items])

  const visibleItems = useMemo(() => {
    if (slotFilter === 'all') return state.items
    return state.items.filter((it) => it.slot === slotFilter)
  }, [slotFilter, state.items])

  const patch = (fn: (s: DressUpState) => DressUpState) => {
    setState((prev) => fn(prev))
  }

  const onPickBase = async (file: File | undefined) => {
    if (!file) return
    try {
      const url = await fileToDataUrl(file)
      patch((s) => ({ ...s, baseUrl: url }))
      setStatus('已更新素体底图')
    } catch {
      setStatus('底图读取失败')
    }
  }

  const onAddItem = async (file: File | undefined) => {
    if (!file) return
    try {
      const url = await fileToDataUrl(file)
      const slot = addSlotRef.current
      const item: ClothItem = {
        id: uid(slot),
        name: file.name.replace(/\.[^.]+$/, '') || WEAR_SLOT_LABEL[slot],
        slot,
        layerUrl: url,
        createdAt: Date.now(),
      }
      patch((s) => equipItem({ ...s, items: [item, ...s.items] }, item))
      setStatus(`已添加并穿上：${item.name}`)
    } catch {
      setStatus('服装读取失败')
    }
  }

  const wear = (item: ClothItem) => {
    patch((s) => equipItem(s, item))
    setStatus(`已穿上：${item.name}`)
  }

  const takeOff = (slot: WearSlot) => {
    patch((s) => unequipSlot(s, slot))
    setStatus(`已卸下${WEAR_SLOT_LABEL[slot]}`)
  }

  const removeItem = (id: string) => {
    patch((s) => {
      const items = s.items.filter((it) => it.id !== id)
      const equipped = { ...s.equipped }
      for (const slot of WEAR_SLOT_ORDER) {
        if (equipped[slot] === id) delete equipped[slot]
      }
      return { ...s, items, equipped }
    })
    setStatus('已删除单品')
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col bg-[#0c0a12]"
      data-phone-page="app"
      data-app-id="sandbox"
      style={{ ...themeStyle, fontFamily: 'var(--phone-font)', color: '#f2eef8' }}
    >
      <header
        className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 pb-2"
        style={{ paddingTop: 'max(12px, env(safe-area-inset-top, 0px))' }}
      >
        <Pressable onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-full" aria-label="返回">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Pressable>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-serif text-[16px] font-semibold tracking-wide">换装台</h1>
          <p className="truncate text-[11px] text-violet-200/55">上传素体与服装层 · 点击穿上即时预览</p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
        {/* 舞台 */}
        <section className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl border border-white/10">
          <div className="relative aspect-[3/4] w-full">
            <StageBackground bg={state.previewBg} />
            <div className="absolute inset-0 flex items-center justify-center p-2">
              <div className="relative h-full w-full">
                {!equippedOutfit ? (
                  <img
                    src={state.baseUrl}
                    className="absolute inset-0 h-full w-full object-contain"
                    draggable={false}
                    alt="素体"
                  />
                ) : null}
                {equippedLayers.map((layer) => (
                  <img
                    key={layer.id}
                    src={layer.layerUrl}
                    className="absolute inset-0 h-full w-full object-contain"
                    draggable={false}
                    alt={layer.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 预览底色 */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-violet-200/55">预览底</span>
          {PREVIEW_BG_PRESETS.map((p) => (
            <Pressable
              key={p.id}
              onClick={() => patch((s) => ({ ...s, previewBg: p.id }))}
              className={`h-7 min-w-7 rounded-md border px-1.5 text-[10px] ${
                state.previewBg === p.id ? 'border-teal-300/80' : 'border-white/15'
              }`}
              style={p.id === 'checker' ? undefined : { background: p.id, color: p.id === '#ffffff' ? '#111' : '#fff' }}
            >
              {p.id === 'checker' ? '棋' : ''}
            </Pressable>
          ))}
          <label className="flex h-7 w-7 overflow-hidden rounded-md border border-white/15">
            <input
              type="color"
              className="h-full w-full cursor-pointer border-0 p-0"
              value={state.previewBg.startsWith('#') ? state.previewBg : '#1a1814'}
              onChange={(e) => patch((s) => ({ ...s, previewBg: e.target.value }))}
              aria-label="自定义预览底色"
            />
          </label>
        </div>

        {/* 当前装备 */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-violet-200/70">当前穿着</p>
          <div className="flex flex-wrap gap-1.5">
            {WEAR_SLOT_ORDER.map((slot) => {
              const id = state.equipped[slot]
              const item = id ? state.items.find((x) => x.id === id) : null
              if (!item) return null
              return (
                <Pressable
                  key={slot}
                  onClick={() => takeOff(slot)}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-violet-100/90"
                >
                  {WEAR_SLOT_LABEL[slot]} · {item.name} ×
                </Pressable>
              )
            })}
            {equippedLayers.length === 0 && (
              <span className="text-[12px] text-violet-200/45">尚未穿戴，上传服装后点选即可</span>
            )}
          </div>
        </div>

        {/* 操作 */}
        <div className="grid grid-cols-2 gap-2">
          <Pressable
            onClick={() => baseInputRef.current?.click()}
            className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-[13px] font-medium"
          >
            更换素体
          </Pressable>
          <Pressable
            onClick={() => {
              addSlotRef.current = slotFilter === 'all' ? 'outfit' : slotFilter
              itemInputRef.current?.click()
            }}
            className="rounded-xl border border-teal-400/30 bg-teal-500/15 py-2.5 text-center text-[13px] font-medium text-teal-100"
          >
            添加服装
          </Pressable>
          <input
            ref={baseInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void onPickBase(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <input
            ref={itemInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void onAddItem(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>

        {/* 分栏 */}
        <div className="flex gap-1 overflow-x-auto pb-1">
          <Pressable
            onClick={() => setSlotFilter('all')}
            className={`shrink-0 rounded-full px-3 py-1 text-[12px] ${
              slotFilter === 'all' ? 'bg-violet-400/25 text-violet-50' : 'bg-white/5 text-violet-200/60'
            }`}
          >
            全部
          </Pressable>
          {WEAR_SLOT_ORDER.map((slot) => (
            <Pressable
              key={slot}
              onClick={() => setSlotFilter(slot)}
              className={`shrink-0 rounded-full px-3 py-1 text-[12px] ${
                slotFilter === slot ? 'bg-violet-400/25 text-violet-50' : 'bg-white/5 text-violet-200/60'
              }`}
            >
              {WEAR_SLOT_LABEL[slot]}
            </Pressable>
          ))}
        </div>

        {slotFilter !== 'all' && (
          <p className="text-[11px] text-violet-200/50">
            添加时将归入「{WEAR_SLOT_LABEL[slotFilter]}」。新手建议先用「整身套装」：同姿势穿好衣服的全身/半身透明图。
          </p>
        )}

        {/* 衣柜 */}
        <div className="grid grid-cols-3 gap-2 pb-6">
          {visibleItems.map((item) => {
            const on = state.equipped[item.slot] === item.id
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-xl border ${
                  on ? 'border-teal-300/70' : 'border-white/10'
                } bg-white/[0.04]`}
              >
                <Pressable onClick={() => wear(item)} className="block">
                  <div
                    className="relative aspect-square"
                    style={{
                      backgroundColor: '#2a2433',
                      backgroundImage:
                        'linear-gradient(45deg,#3a3344 25%,transparent 25%),linear-gradient(-45deg,#3a3344 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#3a3344 75%),linear-gradient(-45deg,transparent 75%,#3a3344 75%)',
                      backgroundSize: '12px 12px',
                      backgroundPosition: '0 0,0 6px,6px -6px,-6px 0',
                    }}
                  >
                    <img src={item.layerUrl} alt="" className="absolute inset-0 h-full w-full object-contain p-1" />
                  </div>
                  <div className="px-1.5 py-1.5">
                    <p className="truncate text-[11px] font-medium text-violet-50/90">{item.name}</p>
                    <p className="truncate text-[10px] text-violet-200/45">{WEAR_SLOT_LABEL[item.slot]}</p>
                  </div>
                </Pressable>
                <div className="flex border-t border-white/10">
                  <Pressable
                    onClick={() => wear(item)}
                    className="flex-1 py-1.5 text-center text-[10px] text-teal-200/90"
                  >
                    穿上
                  </Pressable>
                  <Pressable
                    onClick={() => removeItem(item.id)}
                    className="flex-1 border-l border-white/10 py-1.5 text-center text-[10px] text-rose-200/70"
                  >
                    删除
                  </Pressable>
                </div>
              </div>
            )
          })}
        </div>

        {visibleItems.length === 0 && (
          <p className="pb-8 text-center text-[13px] leading-relaxed text-violet-200/50">
            衣柜还是空的。
            <br />
            用素体同姿势生成穿着图 → 抠透明 → 点「添加服装」。
          </p>
        )}

        {status ? <p className="pb-4 text-center text-[11px] text-teal-200/70">{status}</p> : null}
      </div>
    </div>
  )
}
