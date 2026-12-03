import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** Windows XP Luna / 经典窗体色板（零外挂字体） */
export const WIN_XP = {
  desk: '#3A6EA5',
  deskSoft: '#7BA0D4',
  blissHint: '#A8C4E8',
  face: '#ECE9D8',
  faceLite: '#F5F4EA',
  faceDark: '#ACA899',
  faceDk: '#716F64',
  white: '#FFFFFF',
  ink: '#000000',
  muted: '#5A574A',
  titleTop: '#0A246A',
  titleMid: '#1665CA',
  titleBot: '#8CB0E8',
  titleText: '#FFFFFF',
  select: '#316AC5',
  link: '#0000FF',
  startTop: '#3C8D3E',
  startBot: '#2A6B2C',
  startHi: '#6FBF5A',
  bubbleOther: '#FFFFFF',
  bubbleSelf: '#D6E6FA',
  balloon: '#FFFFE1',
  close: '#C75050',
  closeHi: '#E57373',
  inputBg: '#FFFFFF',
  track: '#D4D0C8',
  radius: 3,
  headerH: 52,
  inputH: 58,
  bodySize: 13,
  metaSize: 11,
  titleSize: 13,
  enterMs: 160,
  hoverMs: 120,
  panelMs: 200,
  shutterMs: 180,
  sendMs: 200,
  plusMenuExtraPx: 64,
  font: 'Tahoma, "MS Sans Serif", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
} as const

export const WIN_XP_PRESET_MARK = '--wx-win-xp-preset'

export function isWinXpPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'win-xp' || bubble?.messengerBubbleStyle === 'win-xp') {
    return true
  }
  return (theme.chatSkinOverrides?.[WIN_XP_PRESET_MARK] ?? '').trim() === '1'
}

export const WIN_XP_ENTER_TRANSITION = {
  duration: WIN_XP.enterMs / 1000,
  ease: 'easeOut' as const,
}

export const WIN_XP_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
}

export const WIN_XP_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function winXpFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: WIN_XP.font,
    fontSize: WIN_XP.bodySize,
    lineHeight: 1.45,
    letterSpacing: 0,
    color: WIN_XP.ink,
    ...extra,
  }
}

export function winXpMetaStyle(extra?: CSSProperties): CSSProperties {
  return winXpFontStyle({
    fontSize: WIN_XP.metaSize,
    color: WIN_XP.muted,
    lineHeight: 1.35,
    ...extra,
  })
}

/** 经典凸起按钮边 */
export function winXpRaisedBorder(extra?: CSSProperties): CSSProperties {
  return {
    borderStyle: 'solid',
    borderWidth: 2,
    borderTopColor: WIN_XP.white,
    borderLeftColor: WIN_XP.white,
    borderRightColor: WIN_XP.faceDk,
    borderBottomColor: WIN_XP.faceDk,
    boxShadow: `inset -1px -1px 0 ${WIN_XP.faceDark}, inset 1px 1px 0 ${WIN_XP.faceLite}`,
    ...extra,
  }
}

/** 经典凹陷输入边 */
export function winXpInsetBorder(extra?: CSSProperties): CSSProperties {
  return {
    borderStyle: 'solid',
    borderWidth: 2,
    borderTopColor: WIN_XP.faceDk,
    borderLeftColor: WIN_XP.faceDk,
    borderRightColor: WIN_XP.white,
    borderBottomColor: WIN_XP.white,
    boxShadow: `inset 1px 1px 0 ${WIN_XP.faceDark}`,
    ...extra,
  }
}

export function winXpTitleBarGradient(): string {
  return `linear-gradient(180deg, ${WIN_XP.titleTop} 0%, ${WIN_XP.titleMid} 45%, ${WIN_XP.titleBot} 100%)`
}

export function winXpDeskGradient(): string {
  return `linear-gradient(180deg, ${WIN_XP.blissHint} 0%, ${WIN_XP.deskSoft} 42%, ${WIN_XP.desk} 100%)`
}

export function winXpStartGradient(): string {
  return `linear-gradient(180deg, ${WIN_XP.startHi} 0%, ${WIN_XP.startTop} 40%, ${WIN_XP.startBot} 100%)`
}

export function winXpSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: WIN_XP.select,
    rpBg: WIN_XP.close,
    rpBorder: WIN_XP.faceDk,
    rpText: WIN_XP.white,
    rpTag: 'rgba(255,255,255,0.85)',
    surface: WIN_XP.faceLite,
    ink: WIN_XP.ink,
    muted: WIN_XP.muted,
    tfPending: WIN_XP.startTop,
  })
}

export function winXpCssVars(): Record<string, string> {
  return {
    [WIN_XP_PRESET_MARK]: '1',
    '--wx-chat-room-bg': winXpDeskGradient(),
    '--wx-win-xp-face': WIN_XP.face,
    '--wx-win-xp-ink': WIN_XP.ink,
    '--wx-win-xp-select': WIN_XP.select,
    '--wx-win-xp-font': WIN_XP.font,
    '--wx-text': WIN_XP.ink,
    '--wx-text-muted': WIN_XP.muted,
    '--wx-self-bubble-bg': WIN_XP.bubbleSelf,
    '--wx-other-bubble-bg': WIN_XP.bubbleOther,
    '--wx-self-bubble-text': WIN_XP.ink,
    '--wx-other-bubble-text': WIN_XP.ink,
    '--wx-chat-input-bar-bg': WIN_XP.face,
    '--wx-chat-input-bar-border': WIN_XP.faceDk,
    '--wx-input-bg': WIN_XP.inputBg,
    '--wx-plus-tile-bg': WIN_XP.face,
    '--wx-plus-icon-color': WIN_XP.ink,
    '--wx-plus-label-color': WIN_XP.ink,
    '--wx-chat-font': WIN_XP.font,
    ...winXpSpecialSkinOverrides(),
  }
}

export function WinXpFontFaces() {
  return (
    <style>{`
      [data-wx-win-xp-scope],
      [data-wx-win-xp-scope] button,
      [data-wx-win-xp-scope] input,
      [data-wx-win-xp-scope] textarea,
      [data-wx-win-xp-settings],
      [data-wx-win-xp-settings] button,
      [data-wx-win-xp-psyche],
      [data-wx-win-xp-emoji],
      [data-wx-win-xp-time] {
        font-family: ${WIN_XP.font};
      }
      [data-wx-win-xp-scope] .text-black,
      [data-wx-win-xp-settings] .text-black {
        color: ${WIN_XP.ink} !important;
      }
      [data-wx-win-xp-composer] textarea::placeholder,
      [data-wx-win-xp-composer] [data-placeholder]::before {
        color: ${WIN_XP.muted};
        opacity: 0.85;
      }
    `}</style>
  )
}

export function WinXpWindowControls({
  onClose,
  onMinimize,
  onMaximize,
}: {
  onClose?: () => void
  onMinimize?: () => void
  onMaximize?: () => void
}) {
  const btnBase: CSSProperties = {
    width: 21,
    height: 21,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
    fontWeight: 700,
    lineHeight: 1,
    color: WIN_XP.titleText,
    borderRadius: 3,
    border: '1px solid rgba(255,255,255,0.55)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
    cursor: 'pointer',
  }
  return (
    <span className="inline-flex items-center gap-0.5">
      <button
        type="button"
        aria-label="最小化"
        onClick={onMinimize}
        style={{
          ...btnBase,
          background: `linear-gradient(180deg, #6BA3E8 0%, ${WIN_XP.titleMid} 100%)`,
        }}
      >
        _
      </button>
      <button
        type="button"
        aria-label="最大化"
        onClick={onMaximize}
        style={{
          ...btnBase,
          background: `linear-gradient(180deg, #6BA3E8 0%, ${WIN_XP.titleMid} 100%)`,
        }}
      >
        □
      </button>
      <button
        type="button"
        aria-label="关闭"
        onClick={onClose}
        style={{
          ...btnBase,
          background: `linear-gradient(180deg, ${WIN_XP.closeHi} 0%, ${WIN_XP.close} 100%)`,
        }}
      >
        ×
      </button>
    </span>
  )
}

export function WinXpTranslateToggle({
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
      className="inline-block border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...winXpMetaStyle({
          color: open ? WIN_XP.select : WIN_XP.muted,
          fontSize: 10,
          opacity: open ? 1 : 0.55,
          textDecoration: open ? 'underline' : 'none',
        }),
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}

export function WinXpTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="w-full break-words px-2.5 py-1.5"
      style={{
        ...winXpFontStyle({ fontSize: WIN_XP.metaSize }),
        background: WIN_XP.balloon,
        borderLeft: `2px solid ${WIN_XP.select}`,
        borderRight: `1px solid ${WIN_XP.faceDark}`,
        borderBottom: `1px solid ${WIN_XP.faceDark}`,
        borderTop: 'none',
        borderRadius: `0 0 ${WIN_XP.radius}px ${WIN_XP.radius}px`,
        marginTop: -1,
      }}
    >
      {trimmed}
    </div>
  )
}

export function WinXpTextBtn({
  label,
  onClick,
  active = false,
  disabled = false,
}: {
  label: string
  onClick?: () => void
  active?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="shrink-0 px-2 py-1 active:translate-x-px active:translate-y-px disabled:opacity-50"
      style={{
        ...winXpFontStyle({ fontSize: 11, fontWeight: 700 }),
        background: active ? WIN_XP.select : WIN_XP.face,
        color: active ? WIN_XP.white : WIN_XP.ink,
        ...winXpRaisedBorder({ borderWidth: 2 }),
        minHeight: 28,
      }}
    >
      {label}
    </button>
  )
}

export function WinXpSendBtn({
  onClick,
  disabled = false,
}: {
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="shrink-0 px-2.5 py-1 active:translate-x-px active:translate-y-px disabled:opacity-50"
      style={{
        ...winXpFontStyle({ fontSize: 11, fontWeight: 700, color: WIN_XP.white }),
        background: winXpStartGradient(),
        border: `1px solid ${WIN_XP.startBot}`,
        borderRadius: WIN_XP.radius,
        boxShadow: `inset 0 1px 0 ${WIN_XP.startHi}`,
        minHeight: 28,
      }}
    >
      发送
    </button>
  )
}

export function WinXpStartBtn({
  label = '开始',
  onClick,
  active = false,
}: {
  label?: string
  onClick?: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1 px-2.5 py-1 active:translate-x-px active:translate-y-px"
      style={{
        ...winXpFontStyle({ fontSize: 12, fontWeight: 700, color: WIN_XP.white }),
        background: winXpStartGradient(),
        border: `1px solid ${WIN_XP.startBot}`,
        borderRadius: '12px 3px 3px 12px',
        boxShadow: active
          ? 'inset 1px 1px 0 rgba(0,0,0,0.25)'
          : `inset 0 1px 0 ${WIN_XP.startHi}`,
        minHeight: 30,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 14,
          height: 14,
          borderRadius: 2,
          background: 'linear-gradient(135deg, #F4C542, #E36C09)',
          border: '1px solid rgba(0,0,0,0.25)',
        }}
      />
      {label}
    </button>
  )
}

export function WinXpMenuEntryRow({
  index,
  label,
  onClick,
}: {
  index: number
  label: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-2 py-1.5 text-left"
      style={{
        ...winXpFontStyle({ fontSize: 12 }),
        background: WIN_XP.face,
        borderBottom: `1px solid ${WIN_XP.faceDark}`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = WIN_XP.select
        e.currentTarget.style.color = WIN_XP.white
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = WIN_XP.face
        e.currentTarget.style.color = WIN_XP.ink
      }}
    >
      <span style={{ width: 18, opacity: 0.7 }}>{index}.</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  )
}

export function WinXpOnOffToggle({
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
      onClick={() => {
        if (disabled) return
        onToggle()
      }}
      className="relative inline-flex h-5 w-10 items-center disabled:opacity-50"
      style={{
        background: on ? WIN_XP.select : WIN_XP.track,
        ...winXpInsetBorder({ borderWidth: 1 }),
        borderRadius: 2,
      }}
    >
      <span
        className="absolute h-4 w-4"
        style={{
          left: on ? 22 : 2,
          background: WIN_XP.face,
          ...winXpRaisedBorder({ borderWidth: 1 }),
          borderRadius: 1,
          transition: `left ${WIN_XP.hoverMs}ms linear`,
        }}
      />
    </button>
  )
}

export function WinXpSectionTitle({ title }: { title: string }) {
  return (
    <div
      className="px-3 py-1.5"
      style={{
        ...winXpFontStyle({ fontSize: 11, fontWeight: 700, color: WIN_XP.titleText }),
        background: winXpTitleBarGradient(),
      }}
    >
      {title}
    </div>
  )
}

export function WinXpChevron() {
  return (
    <span aria-hidden style={{ ...winXpMetaStyle({ fontSize: 12 }) }}>
      ›
    </span>
  )
}

export function WinXpSegmented({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="inline-flex" style={winXpInsetBorder({ borderWidth: 1, background: WIN_XP.track })}>
      {options.map((opt) => {
        const active = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="px-2.5 py-1"
            style={{
              ...winXpFontStyle({
                fontSize: 11,
                fontWeight: active ? 700 : 400,
                color: active ? WIN_XP.white : WIN_XP.ink,
              }),
              background: active ? WIN_XP.select : WIN_XP.face,
              ...(active ? { border: `1px solid ${WIN_XP.select}` } : winXpRaisedBorder({ borderWidth: 1 })),
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function WinXpRangeTrack({
  value,
  min = 0,
  max = 100,
  onChange,
}: {
  value: number
  min?: number
  max?: number
  onChange?: (v: number) => void
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))
  return (
    <div
      className="relative h-4 w-full"
      style={{ background: WIN_XP.track, ...winXpInsetBorder({ borderWidth: 1 }) }}
      onPointerDown={(e) => {
        if (!onChange) return
        const rect = e.currentTarget.getBoundingClientRect()
        const next = min + ((e.clientX - rect.left) / rect.width) * (max - min)
        onChange(Math.max(min, Math.min(max, next)))
      }}
    >
      <div
        className="absolute inset-y-0 left-0"
        style={{ width: `${pct * 100}%`, background: WIN_XP.select }}
      />
      <div
        className="absolute top-1/2 h-4 w-3 -translate-y-1/2"
        style={{
          left: `calc(${pct * 100}% - 6px)`,
          background: WIN_XP.face,
          ...winXpRaisedBorder({ borderWidth: 1 }),
        }}
      />
    </div>
  )
}

export function WinXpSolidButton({
  children,
  onClick,
  primary = false,
  disabled = false,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  primary?: boolean
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`px-3 py-1.5 active:translate-x-px active:translate-y-px disabled:opacity-50 ${className}`}
      style={{
        ...winXpFontStyle({
          fontSize: 12,
          fontWeight: 700,
          color: primary ? WIN_XP.white : WIN_XP.ink,
        }),
        background: primary ? winXpStartGradient() : WIN_XP.face,
        ...(primary
          ? { border: `1px solid ${WIN_XP.startBot}`, borderRadius: WIN_XP.radius }
          : winXpRaisedBorder()),
      }}
    >
      {children}
    </button>
  )
}
