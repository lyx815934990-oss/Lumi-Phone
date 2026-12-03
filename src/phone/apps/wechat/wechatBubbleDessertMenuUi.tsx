import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** 甜点店菜单：奶油格纹 + 草莓/巧克力配色 + 蕾丝边 + 六键常驻 */
export const DESSERT_MENU = {
  bg: '#FFF5E6',
  headerBg: '#FFEBD0',
  primary: '#E8556D',
  selfBubble: '#F6A5B5',
  chocolate: '#5A3A2E',
  matcha: '#9DBF8B',
  ink: '#4A332A',
  muted: '#A8917F',
  white: '#FFFFFF',
  border: 'rgba(90,58,46,0.2)',
  shadow: '0 2px 0 rgba(90,58,46,0.1)',
  shadowSoft: '0 4px 16px rgba(90,58,46,0.08)',
  radius: 14,
  panelRadius: 14,
  pillRadius: 999,
  headerH: 56,
  inputH: 60,
  composerH: 40,
  sendBtn: 36,
  avatar: 48,
  bodySize: 15,
  bodyLh: 1.45,
  metaSize: 12,
  captionSize: 11,
  pressMs: 180,
  enterMs: 300,
  panelMs: 250,
  translateMs: 250,
  shutterMs: 220,
  sendMs: 250,
  typingPeriod: 1.05,
  plusMenuExtraPx: 40,
  spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
  springEase: [0.22, 1, 0.36, 1] as [number, number, number, number],
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
  serif: '"Songti SC", "STSong", "Noto Serif SC", "Songti SC", serif',
  mono: 'ui-monospace, "SF Mono", Consolas, "Cascadia Mono", monospace',
  laceH: 6,
} as const

export const DESSERT_MENU_PRESET_MARK = '--wx-dessert-menu-preset'

export function isDessertMenuPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'dessert-menu' || bubble?.messengerBubbleStyle === 'dessert-menu') {
    return true
  }
  return (theme.chatSkinOverrides?.[DESSERT_MENU_PRESET_MARK] ?? '').trim() === '1'
}

export const DESSERT_MENU_ENTER_TRANSITION = {
  duration: DESSERT_MENU.enterMs / 1000,
  ease: DESSERT_MENU.springEase,
}

export const DESSERT_MENU_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
}

export const DESSERT_MENU_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function dessertMenuFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: DESSERT_MENU.font,
    fontSize: DESSERT_MENU.bodySize,
    fontWeight: 400,
    lineHeight: DESSERT_MENU.bodyLh,
    letterSpacing: 0,
    color: DESSERT_MENU.ink,
    ...extra,
  }
}

export function dessertMenuMetaStyle(extra?: CSSProperties): CSSProperties {
  return dessertMenuFontStyle({
    fontSize: DESSERT_MENU.metaSize,
    color: DESSERT_MENU.muted,
    lineHeight: 1.45,
    fontWeight: 400,
    ...extra,
  })
}

export function dessertMenuTitleStyle(extra?: CSSProperties): CSSProperties {
  return dessertMenuFontStyle({
    fontFamily: DESSERT_MENU.serif,
    fontSize: 16,
    fontWeight: 600,
    letterSpacing: '0.02em',
    ...extra,
  })
}

export function dessertMenuPriceStyle(extra?: CSSProperties): CSSProperties {
  return dessertMenuFontStyle({
    fontFamily: DESSERT_MENU.mono,
    fontSize: 12,
    color: DESSERT_MENU.muted,
    letterSpacing: '0.04em',
    ...extra,
  })
}

/** 细格纹桌布叠在奶油底上 */
export function dessertMenuBgLayers(base = DESSERT_MENU.bg): string {
  const grid =
    `linear-gradient(rgba(90,58,46,0.05) 1px, transparent 1px),` +
    `linear-gradient(90deg, rgba(90,58,46,0.05) 1px, transparent 1px)`
  return `${grid}, ${base}`
}

export function dessertMenuSurface(
  bg: string,
  opts?: { radius?: number | string; shadow?: string; border?: string },
): CSSProperties {
  return {
    background: bg,
    border: `1px solid ${opts?.border ?? DESSERT_MENU.border}`,
    borderRadius: opts?.radius ?? DESSERT_MENU.radius,
    boxShadow: opts?.shadow ?? DESSERT_MENU.shadow,
  }
}

export function dessertMenuSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: DESSERT_MENU.primary,
    rpBg: '#F6A5B5',
    rpBorder: DESSERT_MENU.chocolate,
    rpText: DESSERT_MENU.ink,
    rpTag: DESSERT_MENU.muted,
    surface: DESSERT_MENU.bg,
    ink: DESSERT_MENU.ink,
    muted: DESSERT_MENU.muted,
    voiceSelfBg: DESSERT_MENU.selfBubble,
    voiceOtherBg: DESSERT_MENU.white,
    voiceWaveActive: DESSERT_MENU.primary,
    voiceWaveIdle: DESSERT_MENU.muted,
  })
}

export function dessertMenuCssVars(): Record<string, string> {
  return {
    [DESSERT_MENU_PRESET_MARK]: '1',
    '--wx-chat-room-bg': DESSERT_MENU.bg,
    '--wx-dessert-menu-primary': DESSERT_MENU.primary,
    '--wx-dessert-menu-chocolate': DESSERT_MENU.chocolate,
    '--wx-dessert-menu-matcha': DESSERT_MENU.matcha,
    '--wx-dessert-menu-ink': DESSERT_MENU.ink,
    '--wx-dessert-menu-muted': DESSERT_MENU.muted,
    '--wx-dessert-menu-font': DESSERT_MENU.font,
    '--wx-text': DESSERT_MENU.ink,
    '--wx-text-muted': DESSERT_MENU.muted,
    '--wx-self-bubble-bg': DESSERT_MENU.selfBubble,
    '--wx-other-bubble-bg': DESSERT_MENU.white,
    '--wx-self-bubble-text': DESSERT_MENU.ink,
    '--wx-other-bubble-text': DESSERT_MENU.ink,
    '--wx-chat-input-bar-bg': DESSERT_MENU.headerBg,
    '--wx-chat-input-bar-border': DESSERT_MENU.border,
    '--wx-input-bg': DESSERT_MENU.white,
    '--wx-plus-tile-bg': DESSERT_MENU.white,
    '--wx-plus-icon-color': DESSERT_MENU.chocolate,
    '--wx-plus-label-color': DESSERT_MENU.muted,
    '--wx-chat-font': DESSERT_MENU.font,
    ...dessertMenuSpecialSkinOverrides(),
  }
}

export function DessertMenuFontFaces() {
  return (
    <style>{`
      [data-wx-dessert-menu-scope],
      [data-wx-dessert-menu-scope] button,
      [data-wx-dessert-menu-scope] input,
      [data-wx-dessert-menu-scope] textarea,
      [data-wx-dessert-menu-settings],
      [data-wx-dessert-menu-settings] button,
      [data-wx-dessert-menu-psyche],
      [data-wx-dessert-menu-emoji],
      [data-wx-dessert-menu-time] {
        font-family: ${DESSERT_MENU.font} !important;
      }
      [data-wx-dessert-menu-scope] .text-black,
      [data-wx-dessert-menu-settings] .text-black {
        color: ${DESSERT_MENU.ink} !important;
      }
      [data-wx-dessert-menu-composer] textarea::placeholder,
      [data-wx-dessert-menu-composer] [data-placeholder]::before {
        color: ${DESSERT_MENU.muted} !important;
        opacity: 0.85;
      }
      @keyframes wxDessertMenuCreamBounce {
        0%, 80%, 100% { transform: translateY(0) scale(0.85); opacity: 0.4; }
        40% { transform: translateY(-5px) scale(1.08); opacity: 1; }
      }
      @keyframes wxDessertMenuShake {
        0%, 100% { transform: translateX(0) rotate(0deg); }
        25% { transform: translateX(-2px) rotate(-4deg); }
        75% { transform: translateX(2px) rotate(4deg); }
      }
      @keyframes wxDessertMenuDing {
        0% { opacity: 0; transform: scale(0.6) translateY(4px); }
        45% { opacity: 1; transform: scale(1.12) translateY(-2px); }
        100% { opacity: 0; transform: scale(1) translateY(-12px); }
      }
      @keyframes wxDessertMenuPolaroid {
        0% { opacity: 0; transform: scale(1.04); }
        35% { opacity: 0.85; }
        100% { opacity: 0; transform: scale(1); }
      }
      @keyframes wxDessertMenuBreath {
        0%, 100% { opacity: 0.55; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.08); }
      }
      .wx-dessert-menu-press {
        transition: transform ${DESSERT_MENU.pressMs}ms ${DESSERT_MENU.spring},
          box-shadow ${DESSERT_MENU.pressMs}ms ${DESSERT_MENU.spring},
          border-color ${DESSERT_MENU.pressMs}ms ease-out;
      }
      .wx-dessert-menu-press:active {
        transform: scale(0.96);
      }
      .wx-dessert-menu-cream-dot {
        animation: wxDessertMenuCreamBounce ${DESSERT_MENU.typingPeriod}s ${DESSERT_MENU.spring} infinite;
      }
      .wx-dessert-menu-cream-dot:nth-child(2) { animation-delay: 0.12s; }
      .wx-dessert-menu-cream-dot:nth-child(3) { animation-delay: 0.24s; }
      .wx-dessert-menu-shake {
        animation: wxDessertMenuShake 0.45s ${DESSERT_MENU.spring} infinite;
      }
      .wx-dessert-menu-breath {
        animation: wxDessertMenuBreath 1.2s ease-in-out infinite;
      }
      ${decorativeSpecialBubbleCss('data-wx-dessert-menu-scope', {
        radius: DESSERT_MENU.radius,
        pressMs: 120,
        cardShadow: DESSERT_MENU.shadow,
      })}
      @keyframes wxDessertMenuPinPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(232,85,109,0.45); }
        70% { box-shadow: 0 0 0 10px rgba(232,85,109,0); }
      }
      [data-wx-dessert-menu-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxDessertMenuPinPulse 1.6s ease-out infinite;
      }
      @keyframes wxDessertMenuGameBreath {
        0%, 100% { box-shadow: 0 0 0 0 rgba(232,85,109,0.3); }
        50% { box-shadow: 0 0 0 6px rgba(232,85,109,0.15); }
      }
      [data-wx-dessert-menu-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        animation: wxDessertMenuGameBreath 2s ease-in-out infinite;
      }
    `}</style>
  )
}

/** 蛋糕蕾丝锯齿边 */
export function DessertMenuLaceEdge({
  color = DESSERT_MENU.headerBg,
  flip = false,
  height = DESSERT_MENU.laceH,
}: {
  color?: string
  flip?: boolean
  height?: number
}) {
  const teeth = 28
  const pts: string[] = []
  if (flip) {
    pts.push('0,100')
    for (let i = 0; i <= teeth; i++) {
      const x = (i / teeth) * 100
      const y = i % 2 === 0 ? 100 : 0
      pts.push(`${x},${y}`)
    }
    pts.push('100,100')
  } else {
    pts.push('0,0')
    for (let i = 0; i <= teeth; i++) {
      const x = (i / teeth) * 100
      const y = i % 2 === 0 ? 0 : 100
      pts.push(`${x},${y}`)
    }
    pts.push('100,0')
  }
  return (
    <svg
      className="pointer-events-none absolute left-0 right-0 w-full"
      style={{
        height,
        bottom: flip ? undefined : -height + 1,
        top: flip ? -height + 1 : undefined,
        zIndex: 1,
      }}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <polygon points={pts.join(' ')} fill={color} />
    </svg>
  )
}

/** 对方气泡底部奶油糖霜波浪 */
export function DessertMenuFrostingWave({ color = DESSERT_MENU.white }: { color?: string }) {
  return (
    <svg
      className="pointer-events-none absolute inset-x-1 -bottom-[5px] h-[8px] w-[calc(100%-8px)]"
      viewBox="0 0 120 8"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0 4 Q7.5 0 15 4 Q22.5 8 30 4 Q37.5 0 45 4 Q52.5 8 60 4 Q67.5 0 75 4 Q82.5 8 90 4 Q97.5 0 105 4 Q112.5 8 120 4 V8 H0 Z"
        fill={color}
        stroke={DESSERT_MENU.border}
        strokeWidth={0.6}
      />
    </svg>
  )
}

export function DessertMenuRoomBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden
      style={{
        backgroundColor: DESSERT_MENU.bg,
        backgroundImage:
          'linear-gradient(rgba(90,58,46,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,58,46,0.05) 1px, transparent 1px)',
        backgroundSize: '16px 16px, 16px 16px',
      }}
    />
  )
}

export function formatDessertMenuTimeLabel(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function DessertMenuMsgMeta({
  timeLabel,
  readLabel,
  align,
}: {
  timeLabel: string
  readLabel?: string
  align: 'left' | 'right'
}) {
  return (
    <div
      className={`mb-1 flex items-center gap-1 ${align === 'right' ? 'justify-end' : 'justify-start'}`}
      style={dessertMenuPriceStyle()}
    >
      <span aria-hidden>···········</span>
      <span>{timeLabel}</span>
      {readLabel ? <span style={{ color: DESSERT_MENU.matcha }}>{readLabel}</span> : null}
    </div>
  )
}

export function DessertMenuQuoteBlock({
  senderName,
  content,
  isSelf,
  onClick,
}: {
  senderName: string
  content: string
  isSelf: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...dessertMenuFontStyle({ fontSize: 12, lineHeight: 1.45 }),
        ...dessertMenuSurface(isSelf ? 'rgba(255,255,255,0.55)' : DESSERT_MENU.bg, {
          radius: 12,
          shadow: 'none',
        }),
        borderLeft: `2px solid ${DESSERT_MENU.primary}`,
        padding: '6px 10px',
      }}
    >
      <span className="block truncate" style={{ color: DESSERT_MENU.primary, fontWeight: 600 }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function DessertMenuTranslateToggle({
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
      className="wx-dessert-menu-press shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...dessertMenuMetaStyle({
          fontSize: 10,
          color: open ? DESSERT_MENU.primary : DESSERT_MENU.muted,
          opacity: open ? 1 : 0.5,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginLeft: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}

export function DessertMenuTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full break-words px-2.5 py-1.5"
      style={{
        ...dessertMenuFontStyle({ fontSize: 14 }),
        background: DESSERT_MENU.bg,
        borderTop: `1px dashed ${DESSERT_MENU.border}`,
        borderBottom: `1px dashed ${DESSERT_MENU.border}`,
        borderLeft: `2px solid ${DESSERT_MENU.primary}`,
      }}
    >
      {trimmed}
    </div>
  )
}

export function DessertMenuOnOffToggle({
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
      className="wx-dessert-menu-press relative inline-flex h-7 w-12 items-center disabled:opacity-50"
      style={{
        background: on ? DESSERT_MENU.primary : 'rgba(90,58,46,0.12)',
        borderRadius: DESSERT_MENU.pillRadius,
        border: `1px solid ${on ? DESSERT_MENU.primary : DESSERT_MENU.border}`,
        transition: `background ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}`,
      }}
    >
      <span
        className="absolute top-0.5 h-[22px] w-[22px] rounded-full bg-white"
        style={{
          left: on ? 'calc(100% - 24px)' : 2,
          boxShadow: DESSERT_MENU.shadow,
          transition: `left ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}`,
        }}
      />
    </button>
  )
}

export function DessertMenuSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="px-4 py-2">
      {en ? <p style={dessertMenuMetaStyle({ fontSize: 10, letterSpacing: '0.08em' })}>{en}</p> : null}
      <p style={dessertMenuTitleStyle({ fontSize: 14, marginTop: en ? 2 : 0 })}>{title}</p>
    </div>
  )
}

export function DessertMenuChevron() {
  return (
    <span aria-hidden style={{ ...dessertMenuMetaStyle({ fontSize: 16, color: DESSERT_MENU.muted }) }}>
      ›
    </span>
  )
}

export function DessertMenuRangeTrack({
  value,
  min = 0,
  max = 100,
  dragging = false,
}: {
  value: number
  min?: number
  max?: number
  dragging?: boolean
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))
  return (
    <div className="relative h-5 w-full">
      <div
        className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full"
        style={{ height: 4, background: 'rgba(90,58,46,0.12)' }}
      />
      <div
        className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full"
        style={{ width: `${pct * 100}%`, height: 4, background: DESSERT_MENU.primary }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 11px)`,
          background: DESSERT_MENU.white,
          border: `1px solid ${DESSERT_MENU.border}`,
          boxShadow: DESSERT_MENU.shadow,
          transform: `translateY(-50%) scale(${dragging ? 1.1 : 1})`,
          transition: `transform ${DESSERT_MENU.pressMs}ms ${DESSERT_MENU.spring}`,
        }}
      />
    </div>
  )
}

export function DessertMenuSolidButton({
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
      className={`wx-dessert-menu-press px-4 py-2 disabled:opacity-50 ${className}`}
      style={{
        ...dessertMenuFontStyle({
          fontSize: 13,
          fontWeight: 600,
          color: primary ? DESSERT_MENU.white : DESSERT_MENU.ink,
        }),
        ...dessertMenuSurface(primary ? DESSERT_MENU.primary : DESSERT_MENU.white, {
          radius: DESSERT_MENU.pillRadius,
          border: primary ? DESSERT_MENU.primary : DESSERT_MENU.border,
        }),
      }}
    >
      {children}
    </button>
  )
}

export function DessertMenuMenuEntryRow({
  icon,
  label,
  onClick,
  index = 0,
  hint,
}: {
  icon?: ReactNode
  label: string
  onClick?: () => void
  index?: number
  hint?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="wx-dessert-menu-press flex w-full items-center gap-3 px-3 py-2.5 text-left"
      style={{
        animationDelay: `${index * 20}ms`,
        borderBottom: `1px dotted ${DESSERT_MENU.border}`,
      }}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center"
        style={{
          ...dessertMenuSurface(DESSERT_MENU.white, { radius: 12, shadow: 'none' }),
          color: DESSERT_MENU.chocolate,
        }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate" style={dessertMenuFontStyle({ fontSize: 14 })}>
        {label}
      </span>
      <span style={dessertMenuPriceStyle({ fontSize: 12 })}>{hint ?? '········'}</span>
    </button>
  )
}

export function DessertMenuIconBtn({
  children,
  onClick,
  active = false,
  disabled = false,
  'aria-label': ariaLabel,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  active?: boolean
  disabled?: boolean
  'aria-label'?: string
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className={`wx-dessert-menu-press flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-50 ${className}`}
      style={{
        color: active ? DESSERT_MENU.primary : DESSERT_MENU.chocolate,
        background: 'transparent',
        border: 'none',
      }}
    >
      {children}
    </button>
  )
}

export function DessertMenuPlusBtn({
  onClick,
  active = false,
}: {
  onClick?: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={active ? '收起更多功能' : '更多功能'}
      onClick={onClick}
      className="wx-dessert-menu-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
      style={{
        background: DESSERT_MENU.primary,
        color: DESSERT_MENU.white,
        boxShadow: DESSERT_MENU.shadow,
        fontSize: 22,
        fontWeight: 600,
        lineHeight: 1,
        transform: active ? 'rotate(45deg)' : undefined,
        transition: `transform ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}`,
      }}
    >
      ＋
    </button>
  )
}

export function DessertMenuSendBtn({
  onClick,
  disabled = false,
  bursting = false,
}: {
  onClick?: () => void
  disabled?: boolean
  bursting?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label="发送"
      className="wx-dessert-menu-press relative flex shrink-0 items-center justify-center rounded-full disabled:opacity-45"
      style={{
        width: DESSERT_MENU.sendBtn,
        height: DESSERT_MENU.sendBtn,
        background: DESSERT_MENU.primary,
        color: DESSERT_MENU.white,
        boxShadow: DESSERT_MENU.shadow,
      }}
    >
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4 11.5 19 4l-5.5 16-2.2-6.3L4 11.5Z"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity={0.15}
        />
      </svg>
      {bursting ? (
        <span
          className="pointer-events-none absolute"
          aria-hidden
          style={{
            left: '50%',
            top: '-8px',
            marginLeft: -10,
            fontSize: 12,
            color: DESSERT_MENU.primary,
            animation: `wxDessertMenuDing ${DESSERT_MENU.sendMs}ms ${DESSERT_MENU.spring} both`,
          }}
        >
          叮
        </span>
      ) : null}
    </button>
  )
}

export function DessertMenuBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 6 9 12l6 6"
        stroke={DESSERT_MENU.chocolate}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DessertMenuClockIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="13" r="7" stroke={DESSERT_MENU.chocolate} strokeWidth={2} />
      <path d="M12 10v3.2L14.2 15" stroke={DESSERT_MENU.chocolate} strokeWidth={2} strokeLinecap="round" />
      <path
        d="M9 5.2c.6-.9 1.7-1.5 3-1.5s2.4.6 3 1.5"
        stroke={DESSERT_MENU.primary}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <circle cx="12" cy="3.8" r="1.2" fill={DESSERT_MENU.primary} />
    </svg>
  )
}

export function DessertMenuStrawberryIcon({ alert = false }: { alert?: boolean }) {
  return (
    <span className={`inline-flex ${alert ? 'wx-dessert-menu-shake' : ''}`} aria-hidden>
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 21c-4.2-1.6-7-4.8-7-8.2C5 8.4 8 6.5 12 6.5s7 1.9 7 6.3c0 3.4-2.8 6.6-7 8.2Z"
          fill={alert ? '#C62828' : DESSERT_MENU.primary}
          stroke={DESSERT_MENU.chocolate}
          strokeWidth={1.2}
        />
        <path
          d="M9.2 6.8c.8-1.4 2-2.2 2.8-2.2s2 .8 2.8 2.2"
          stroke={DESSERT_MENU.matcha}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <circle cx="10" cy="12" r="0.9" fill={DESSERT_MENU.white} />
        <circle cx="13.5" cy="14.2" r="0.9" fill={DESSERT_MENU.white} />
        <circle cx="14.2" cy="11" r="0.8" fill={DESSERT_MENU.white} />
      </svg>
    </span>
  )
}

export function DessertMenuCandyDots() {
  return (
    <span className="inline-flex items-center gap-1.5" aria-hidden>
      <span className="h-2 w-2 rounded-full" style={{ background: DESSERT_MENU.primary }} />
      <span className="h-2 w-2 rounded-full" style={{ background: DESSERT_MENU.matcha }} />
      <span className="h-2 w-2 rounded-full" style={{ background: '#F0C27A' }} />
    </span>
  )
}

export function DessertMenuCookieFaceIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" fill="#F0C27A" stroke={DESSERT_MENU.chocolate} strokeWidth={1.6} />
      <circle cx="9" cy="10.5" r="1.1" fill={DESSERT_MENU.chocolate} />
      <circle cx="15" cy="10.5" r="1.1" fill={DESSERT_MENU.chocolate} />
      <path
        d="M9 14.2c.9 1.2 2 1.8 3 1.8s2.1-.6 3-1.8"
        stroke={DESSERT_MENU.chocolate}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="8.2" r="1" fill="#8B5A2B" />
      <circle cx="7.8" cy="13" r="0.9" fill="#8B5A2B" />
    </svg>
  )
}

export function DessertMenuSegmented({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div
      className="relative inline-flex flex-wrap gap-0.5 p-0.5"
      style={{
        background: 'rgba(90,58,46,0.06)',
        borderRadius: DESSERT_MENU.pillRadius,
        border: `1px solid ${DESSERT_MENU.border}`,
      }}
    >
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="border-0 px-3 py-1.5"
            style={{
              ...dessertMenuFontStyle({
                fontSize: 12,
                fontWeight: on ? 600 : 400,
                color: on ? DESSERT_MENU.primary : DESSERT_MENU.muted,
              }),
              background: on ? DESSERT_MENU.white : 'transparent',
              borderRadius: DESSERT_MENU.pillRadius,
              boxShadow: on ? DESSERT_MENU.shadow : 'none',
              transition: `background ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}, color ${DESSERT_MENU.panelMs}ms ease-out`,
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export const DESSERT_MENU_PLUS_MENU_HEIGHT_PX = 240 + DESSERT_MENU.plusMenuExtraPx
