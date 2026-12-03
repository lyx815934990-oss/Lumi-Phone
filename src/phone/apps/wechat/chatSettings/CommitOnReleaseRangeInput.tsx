import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { MAGAZINE } from '../wechatBubbleMagazineUi'
import { OTOME, OtomeRangeTrack } from '../wechatBubbleOtomeUi'
import { PIXEL, PixelHpRangeTrack } from '../wechatBubblePixelUi'
import { RECEIPT, ReceiptRangeTrack } from '../wechatBubbleReceiptUi'
import { SEOUL, SeoulRangeTrack } from '../wechatBubbleSeoulUi'
import { VAPOR, VaporRangeTrack } from '../wechatBubbleVaporUi'
import { NOKIA_LCD, NokiaLcdRangeTrack } from '../wechatBubbleNokiaLcdUi'
import { WIN_XP, WinXpRangeTrack } from '../wechatBubbleWinXpUi'
import { QQ_2008, Qq2008RangeTrack } from '../wechatBubbleQq2008Ui'
import { Y2K_JELLY, Y2kJellyRangeTrack } from '../wechatBubbleY2kJellyUi'
import { POP_COMIC, PopComicRangeTrack } from '../wechatBubblePopComicUi'
import { DESSERT_MENU, DessertMenuRangeTrack } from '../wechatBubbleDessertMenuUi'
import { SUMMER_POOL, SummerPoolRangeTrack } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, MorandiFogRangeTrack } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, SakuraStoryRangeTrack } from '../wechatBubbleSakuraStoryUi'
import { PURE_BLACK, PureBlackRangeTrack } from '../wechatBubblePureBlackUi'
import { DiscordRangeTrack, resolveDiscordPalette } from '../wechatBubbleDiscordUi'

type CommitOnReleaseRangeInputProps = {
  value: number
  onCommit: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
  'aria-label'?: string
  /** 拖动中同步草稿（用于旁边百分比文案） */
  onDraftChange?: (value: number) => void
  /** 按下开始拖动 / 松手或取消结束拖动 */
  onDragStateChange?: (dragging: boolean) => void
  /** 主题滑杆视觉（仍保持松手提交） */
  variant?: 'default' | 'magazine' | 'pixel' | 'receipt' | 'seoul' | 'otome' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'pure-black' | 'discord' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008'
  /** Discord 日/夜色板 */
  discordNight?: boolean
}

/**
 * `<input type="range">`：拖动只更新本地值，松手（或非拖动的键盘微调）才回调 onCommit，
 * 避免每 1% 写 IndexedDB / 广播导致设置页卡顿。
 */
export function CommitOnReleaseRangeInput({
  value,
  onCommit,
  min = 0,
  max = 100,
  step = 1,
  className,
  'aria-label': ariaLabel,
  onDraftChange,
  onDragStateChange,
  variant = 'default',
  discordNight = true,
}: CommitOnReleaseRangeInputProps) {
  const discordPal = resolveDiscordPalette(discordNight)
  const [draft, setDraft] = useState(value)
  const [draggingUi, setDraggingUi] = useState(false)
  const draggingRef = useRef(false)

  useEffect(() => {
    if (draggingRef.current) return
    setDraft(value)
  }, [value])

  const applyDraft = (next: number) => {
    setDraft(next)
    onDraftChange?.(next)
  }

  const setDragging = (next: boolean) => {
    if (draggingRef.current === next) return
    draggingRef.current = next
    setDraggingUi(next)
    onDragStateChange?.(next)
  }

  const commit = (next: number) => {
    applyDraft(next)
    if (next !== value) onCommit(next)
  }

  const rangeHandlers = {
    onPointerDown: () => {
      setDragging(true)
    },
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const next = Number(e.target.value)
      applyDraft(next)
      if (!draggingRef.current) commit(next)
    },
    onPointerUp: (e: PointerEvent<HTMLInputElement>) => {
      if (!draggingRef.current) return
      const next = Number(e.currentTarget.value)
      commit(next)
      setDragging(false)
    },
    onPointerCancel: () => {
      setDragging(false)
      applyDraft(value)
    },
  }

  if (variant === 'pixel') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <PixelHpRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: PIXEL.mint } as CSSProperties}
          {...rangeHandlers}
        />
      </div>
    )
  }

  if (variant === 'receipt') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <ReceiptRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-0 [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0"
          style={
            {
              ['--receipt-thumb' as string]: RECEIPT.accent,
            } as CSSProperties
          }
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            background: ${RECEIPT.accent};
            box-shadow: none;
          }
          input[type=range]::-moz-range-thumb {
            background: ${RECEIPT.accent};
            box-shadow: none;
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 2px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 2px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'seoul') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <SeoulRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-moz-range-thumb]:h-2 [&::-moz-range-thumb]:w-2 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0"
          style={
            {
              ['--seoul-thumb' as string]: SEOUL.accent,
            } as CSSProperties
          }
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            background: ${SEOUL.accent};
            box-shadow: none;
          }
          input[type=range]::-moz-range-thumb {
            background: ${SEOUL.accent};
            box-shadow: none;
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 1px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 1px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'magazine') {
    const pct = max <= min ? 0 : ((draft - min) / (max - min)) * 100
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <div
          className="pointer-events-none absolute left-0 right-0 top-1/2 h-px -translate-y-1/2"
          style={{ background: MAGAZINE.rule }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-0 top-1/2 h-px -translate-y-1/2"
          style={{ width: `${pct}%`, background: MAGAZINE.accent }}
          aria-hidden
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:bg-white"
          style={
            {
              ['--mag-thumb-border' as string]: MAGAZINE.accent,
            } as CSSProperties
          }
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            border-color: ${MAGAZINE.accent};
            box-shadow: none;
          }
          input[type=range]::-moz-range-thumb {
            border-color: ${MAGAZINE.accent};
            box-shadow: none;
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 1px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 1px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'otome') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <OtomeRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:bg-white"
          style={
            {
              ['--otome-thumb-border' as string]: OTOME.accent,
            } as CSSProperties
          }
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            border-color: ${OTOME.accent};
            box-shadow: ${OTOME.shadow};
          }
          input[type=range]::-moz-range-thumb {
            border-color: ${OTOME.accent};
            box-shadow: ${OTOME.shadow};
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'y2k-jelly') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <Y2kJellyRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: Y2K_JELLY.pink } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'dessert-menu') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <DessertMenuRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: DESSERT_MENU.primary } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'summer-pool') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <SummerPoolRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: SUMMER_POOL.primary } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'pure-black') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <PureBlackRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: PURE_BLACK.white } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 2px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 2px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'discord') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <DiscordRangeTrack value={draft} min={min} max={max} night={discordNight} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-sm [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:rounded-sm [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: discordPal.blurple } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 6px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 6px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'sakura-story') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <SakuraStoryRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: SAKURA_STORY.accent } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'morandi-fog') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <MorandiFogRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: MORANDI_FOG.fogBlue } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'pop-comic') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <PopComicRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[22px] [&::-webkit-slider-thumb]:w-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: POP_COMIC.primary } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'vapor') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <VaporRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:bg-white"
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            border-color: ${VAPOR.cyan};
            box-shadow: ${VAPOR.glowCyan};
          }
          input[type=range]::-moz-range-thumb {
            border-color: ${VAPOR.cyan};
            box-shadow: ${VAPOR.glowCyan};
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 4px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 4px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'nokia-lcd') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <NokiaLcdRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-2 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: NOKIA_LCD.ink } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            background: transparent;
            box-shadow: none;
          }
          input[type=range]::-moz-range-thumb {
            background: transparent;
            box-shadow: none;
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 10px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 10px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'win-xp') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <WinXpRangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: WIN_XP.select } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            background: transparent;
            box-shadow: none;
          }
          input[type=range]::-moz-range-thumb {
            background: transparent;
            box-shadow: none;
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 10px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 10px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'qq-2008') {
    return (
      <div className={`relative h-5 w-full ${className ?? ''}`}>
        <Qq2008RangeTrack value={draft} min={min} max={max} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-none [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: QQ_2008.accent } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{`
          input[type=range]::-webkit-slider-thumb {
            background: transparent;
            box-shadow: none;
          }
          input[type=range]::-moz-range-thumb {
            background: transparent;
            box-shadow: none;
          }
          input[type=range]::-webkit-slider-runnable-track {
            height: 10px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 10px;
            background: transparent;
          }
        `}</style>
      </div>
    )
  }

  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={draft}
      className={className}
      aria-label={ariaLabel}
      {...rangeHandlers}
    />
  )
}
