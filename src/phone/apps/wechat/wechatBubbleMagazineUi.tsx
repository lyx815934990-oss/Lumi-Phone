import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 杂志风色板与排版（暖纸多层，避免一片死白） */
export const MAGAZINE = {
  /** 聊天室主纸面 */
  bg: '#F3EEE4',
  /** 顶栏 / 底栏略深一档；底栏本身无底色，仅作分隔参考 */
  chrome: '#EBE4D8',
  /** 功能格 / 弱底；二级页纯白 */
  tile: '#E0D8C9',
  page: '#FFFFFF',
  ink: '#1C1916',
  muted: '#8C8C8C',
  accent: '#C4553B',
  rule: '#E5E5E0',
  underline: '#D0D0CA',
  serif: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif',
  sans: 'system-ui, -apple-system, "PingFang SC", "Helvetica Neue", sans-serif',
  bodySize: 16,
  bodyLh: 1.9,
  bodyTracking: '0.02em',
  captionSize: 11,
  captionTracking: '0.15em',
  headerH: 64,
  inputH: 64,
  msgGap: 24,
  selfIndentPct: 20,
  enterY: 4,
  enterMs: 300,
  focusGrowMs: 400,
  shutterMs: 80,
  hoverMs: 200,
  /** 功能菜单：原 240 + 刊头标题区 */
  plusMenuExtraPx: 80,
} as const

export const MAGAZINE_PRESET_MARK = '--wx-magazine-preset'

export const MAGAZINE_ENTER_TRANSITION = {
  duration: MAGAZINE.enterMs / 1000,
  ease: 'easeOut' as const,
}

export const MAGAZINE_ENTER_INITIAL = {
  opacity: 0,
  y: MAGAZINE.enterY,
}

export const MAGAZINE_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function isMagazinePresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'magazine' || bubble?.messengerBubbleStyle === 'magazine') {
    return true
  }
  return (theme.chatSkinOverrides?.[MAGAZINE_PRESET_MARK] ?? '').trim() === '1'
}

export function magazineCaptionStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: MAGAZINE.sans,
    fontSize: MAGAZINE.captionSize,
    letterSpacing: MAGAZINE.captionTracking,
    textTransform: 'uppercase',
    color: MAGAZINE.muted,
    lineHeight: 1.4,
    ...extra,
  }
}

export function magazineBodyStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: MAGAZINE.serif,
    fontSize: MAGAZINE.bodySize,
    lineHeight: MAGAZINE.bodyLh,
    letterSpacing: MAGAZINE.bodyTracking,
    color: MAGAZINE.ink,
    ...extra,
  }
}

export function magazineSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: MAGAZINE.accent,
    rpBg: MAGAZINE.accent,
    rpBorder: MAGAZINE.accent,
    rpText: '#FFFFFF',
    rpTag: 'rgba(255,255,255,0.78)',
    surface: MAGAZINE.page,
    ink: MAGAZINE.ink,
    muted: MAGAZINE.muted,
    tfPending: MAGAZINE.accent,
  })
}

export function magazineCssVars(): Record<string, string> {
  return {
    [MAGAZINE_PRESET_MARK]: '1',
    '--wx-chat-room-bg': MAGAZINE.bg,
    '--wx-magazine-serif': MAGAZINE.serif,
    '--wx-magazine-accent': MAGAZINE.accent,
    '--wx-magazine-ink': MAGAZINE.ink,
    '--wx-magazine-muted': MAGAZINE.muted,
    '--wx-magazine-rule': MAGAZINE.rule,
    '--wx-magazine-chrome': MAGAZINE.chrome,
    '--wx-text': MAGAZINE.ink,
    '--wx-text-muted': MAGAZINE.muted,
    '--wx-self-bubble-bg': 'transparent',
    '--wx-other-bubble-bg': 'transparent',
    '--wx-self-bubble-text': MAGAZINE.ink,
    '--wx-other-bubble-text': MAGAZINE.ink,
    '--wx-chat-input-bar-bg': MAGAZINE.chrome,
    '--wx-chat-input-bar-border': MAGAZINE.rule,
    '--wx-input-bg': MAGAZINE.chrome,
    '--wx-plus-tile-bg': MAGAZINE.tile,
    '--wx-plus-icon-color': MAGAZINE.ink,
    '--wx-plus-label-color': MAGAZINE.muted,
    ...magazineSpecialSkinOverrides(),
  }
}

/** 杂志引文：左 2px 砖红竖线 + 衬线斜体 */
export function MagazineQuoteBlock({
  senderName,
  content,
  onClick,
}: {
  senderName: string
  content: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-2 w-full max-w-full border-0 bg-transparent p-0 text-left"
      style={{
        borderLeft: `2px solid ${MAGAZINE.accent}`,
        paddingLeft: 10,
        fontFamily: MAGAZINE.serif,
        fontStyle: 'italic',
        color: MAGAZINE.muted,
        fontSize: 13,
        lineHeight: 1.7,
      }}
    >
      <span className="block truncate not-italic" style={magazineCaptionStyle({ marginBottom: 2 })}>
        {senderName}
      </span>
      <span className="line-clamp-3 block break-words">{content}</span>
    </button>
  )
}

export function MagazineMsgMeta({
  timeLabel,
  readLabel,
  align = 'left',
}: {
  timeLabel: string
  readLabel?: string
  align?: 'left' | 'right'
}) {
  const text = [timeLabel, readLabel].filter(Boolean).join(' · ')
  return (
    <p
      className="mb-1.5"
      style={{
        ...magazineCaptionStyle(),
        textAlign: align,
      }}
    >
      {text}
    </p>
  )
}

export function MagazineHairline({ className = '' }: { className?: string }) {
  return (
    <div
      className={className}
      style={{ height: 1, background: MAGAZINE.rule, width: '100%' }}
      aria-hidden
    />
  )
}

/**
 * 杂志页边注：
 * PULSE → 线上时间设置
 * MOOD → 体征 / 心理监测
 */
export function MagazinePulseNote({
  pulse,
  mood,
  abnormal = false,
  onPulseClick,
  onMoodClick,
}: {
  pulse?: string | number | null
  mood?: string | null
  abnormal?: boolean
  onPulseClick?: () => void
  onMoodClick?: () => void
}): ReactNode {
  const pulseText = pulse == null || pulse === '' ? '—' : String(pulse)
  const moodText = mood?.trim() || '—'
  const linkStyle = (active: boolean): CSSProperties =>
    magazineCaptionStyle({
      color: active ? MAGAZINE.accent : MAGAZINE.muted,
      border: 0,
      background: 'transparent',
      padding: 0,
      cursor: active ? 'pointer' : 'default',
    })

  return (
    <span
      className={`inline-flex max-w-[168px] shrink-0 select-none items-baseline gap-1 ${
        abnormal ? 'wx-magazine-pulse-blink' : ''
      }`}
    >
      <button
        type="button"
        onClick={onPulseClick}
        disabled={!onPulseClick}
        className="active:opacity-60 disabled:opacity-100"
        style={linkStyle(Boolean(onPulseClick))}
        aria-label="线上时间设置"
      >
        {`PULSE ${pulseText}`}
      </button>
      <span style={magazineCaptionStyle({ color: MAGAZINE.rule })} aria-hidden>
        ·
      </span>
      <button
        type="button"
        onClick={onMoodClick}
        disabled={!onMoodClick}
        className="active:opacity-60 disabled:opacity-100"
        style={linkStyle(Boolean(onMoodClick) || abnormal)}
        aria-label="体征与心理监测"
      >
        {`MOOD ${moodText}`}
      </button>
    </span>
  )
}

/** 杂志风「译 TRANSLATE」：页边注，静置 0.55 / 悬停 1 */
export function MagazineTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="inline-block border-0 bg-transparent p-0"
      style={{
        ...magazineCaptionStyle({
          color: MAGAZINE.muted,
          opacity: open ? 1 : 0.55,
          transition: `opacity ${MAGAZINE.hoverMs}ms ease-out`,
          textTransform: 'none',
        }),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.55'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? 'CLOSE' : 'TR'}
    </button>
  )
}

/** 译文：左 2px 砖红竖线 + 衬线斜体 15px（不展示语种） */
export function MagazineTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative w-full max-w-full"
      style={{
        marginTop: 6,
        paddingLeft: 10,
        paddingRight: 8,
        paddingTop: 4,
        paddingBottom: 4,
        borderLeft: `2px solid ${MAGAZINE.accent}`,
        background: 'transparent',
        boxShadow: 'none',
      }}
    >
      <p
        className="break-words"
        style={{
          ...magazineBodyStyle({
            fontSize: 15,
            fontStyle: 'italic',
            color: MAGAZINE.ink,
            margin: 0,
          }),
        }}
      >
        {trimmed}
      </p>
    </div>
  )
}

/** 细线滑杆开关；激活砖红 */
export function MagazineOnOffToggle({
  on,
  onToggle,
  disabled = false,
  'aria-label': ariaLabel,
}: {
  on: boolean
  onToggle: () => void
  disabled?: boolean
  'aria-label'?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onToggle}
      className="relative shrink-0 disabled:opacity-40"
      style={{
        width: 34,
        height: 18,
        borderRadius: 9,
        border: `1px solid ${on ? MAGAZINE.accent : MAGAZINE.rule}`,
        background: on ? MAGAZINE.accent : MAGAZINE.page,
        padding: 0,
        transition: `background ${MAGAZINE.hoverMs}ms ease-out, border-color ${MAGAZINE.hoverMs}ms ease-out`,
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          top: 2,
          left: on ? 16 : 2,
          width: 12,
          height: 12,
          borderRadius: 6,
          background: MAGAZINE.page,
          border: `1px solid ${on ? MAGAZINE.accent : MAGAZINE.underline}`,
          transition: `left ${MAGAZINE.hoverMs}ms ease-out`,
        }}
      />
    </button>
  )
}

export function MagazineChevron() {
  return (
    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M9 5l7 7-7 7"
        stroke={MAGAZINE.muted}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MagazineSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="mx-4 mt-5 mb-1">
      {en ? <p style={magazineCaptionStyle()}>{en}</p> : null}
      <p
        style={{
          ...magazineBodyStyle({ fontSize: 14, fontStyle: 'italic', color: MAGAZINE.muted }),
          marginTop: en ? 2 : 0,
        }}
      >
        {title}
      </p>
    </div>
  )
}

/** 加宽字距文字按钮；primary 砖红 */
export function MagazineTextButton({
  children,
  onClick,
  disabled = false,
  primary = false,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  primary?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`border-0 bg-transparent active:opacity-55 disabled:opacity-40 ${className}`}
      style={magazineCaptionStyle({
        color: primary ? MAGAZINE.accent : MAGAZINE.ink,
        padding: '10px 4px',
        width: '100%',
        textAlign: 'center',
        textTransform: 'none',
      })}
    >
      {children}
    </button>
  )
}

/** 目录条目：英文小标 + 中文 */
export function MagazineMenuEntryRow({
  labelZh,
  labelEn,
  onClick,
  disabled = false,
}: {
  labelZh: string
  labelEn: string
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full flex-col items-start gap-0.5 border-0 bg-transparent py-3 text-left active:opacity-55 disabled:opacity-35"
      style={{ boxShadow: 'none' }}
    >
      <span style={magazineCaptionStyle()}>{labelEn}</span>
      <span style={magazineBodyStyle({ fontSize: 15 })}>{labelZh}</span>
    </button>
  )
}

/** 分段：并排文字，选中砖红下划线 */
export function MagazineSegmented({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="flex items-center gap-4">
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="relative border-0 bg-transparent px-0 pb-1.5 pt-0.5"
            style={magazineCaptionStyle({
              color: on ? MAGAZINE.accent : MAGAZINE.muted,
              textTransform: 'none',
            })}
          >
            {opt.label}
            {on ? (
              <span
                className="absolute bottom-0 left-0 right-0 h-px"
                style={{ background: MAGAZINE.accent }}
                aria-hidden
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

/** 极细滑杆：1px 轨道 + 砖红填充 + 小圆点 */
export function MagazineRangeInput({
  value,
  min,
  max,
  step = 1,
  onChange,
  'aria-label': ariaLabel,
}: {
  value: number
  min: number
  max: number
  step?: number
  onChange: (n: number) => void
  'aria-label'?: string
}) {
  const pct = max <= min ? 0 : ((value - min) / (max - min)) * 100
  return (
    <div className="relative h-5 w-full">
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
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:bg-white"
        style={
          {
            ['--mag-thumb-border' as string]: MAGAZINE.accent,
          } as CSSProperties
        }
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
