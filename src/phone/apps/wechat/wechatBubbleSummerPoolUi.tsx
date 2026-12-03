import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** 夏日泳池风：泳池蓝渐变 + 焦散光纹 + 汽水气泡 + 六键常驻 */
export const SUMMER_POOL = {
  bgTop: '#BDF0FF',
  bgBottom: '#7FD6F5',
  primary: '#1DA7E0',
  selfTo: '#5ED0F0',
  yellow: '#FFE14D',
  coral: '#FF7F6B',
  ink: '#0E3B52',
  muted: '#5F95AD',
  icon: '#0E6FA0',
  white: '#FFFFFF',
  glass: 'rgba(255,255,255,0.55)',
  glassHeader: 'rgba(255,255,255,0.5)',
  otherBubble: 'rgba(255,255,255,0.75)',
  track: 'rgba(29,167,224,0.22)',
  trackRest: 'rgba(95,149,173,0.28)',
  caustic: 'rgba(255,255,255,0.25)',
  radius: 20,
  pillRadius: 999,
  panelRadius: 20,
  composerRadius: 22,
  headerH: 56,
  inputH: 60,
  composerH: 40,
  sendBtn: 38,
  avatar: 48,
  bodySize: 15,
  bodyLh: 1.45,
  metaSize: 12,
  captionSize: 11,
  enterMs: 350,
  hoverMs: 300,
  panelMs: 300,
  translateMs: 260,
  shutterMs: 280,
  sendMs: 300,
  causticMs: 8000,
  typingPeriod: 1.2,
  plusMenuExtraPx: 64,
  spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
  springEase: [0.22, 1, 0.36, 1] as [number, number, number, number],
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
  shadowSoft: '0 4px 18px rgba(29,167,224,0.18)',
  shadowYellow: '0 4px 14px rgba(255,225,77,0.35)',
  blur: 'blur(12px)',
  blurHeader: 'blur(14px)',
} as const

export const SUMMER_POOL_PRESET_MARK = '--wx-summer-pool-preset'

export function isSummerPoolPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'summer-pool' || bubble?.messengerBubbleStyle === 'summer-pool') {
    return true
  }
  return (theme.chatSkinOverrides?.[SUMMER_POOL_PRESET_MARK] ?? '').trim() === '1'
}

export const SUMMER_POOL_ENTER_TRANSITION = {
  duration: SUMMER_POOL.enterMs / 1000,
  ease: SUMMER_POOL.springEase,
}

export const SUMMER_POOL_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
}

export const SUMMER_POOL_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function summerPoolFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: SUMMER_POOL.font,
    fontSize: SUMMER_POOL.bodySize,
    fontWeight: 600,
    lineHeight: SUMMER_POOL.bodyLh,
    letterSpacing: 0,
    color: SUMMER_POOL.ink,
    ...extra,
  }
}

export function summerPoolMetaStyle(extra?: CSSProperties): CSSProperties {
  return summerPoolFontStyle({
    fontSize: SUMMER_POOL.metaSize,
    color: SUMMER_POOL.muted,
    lineHeight: 1.45,
    fontWeight: 600,
    ...extra,
  })
}

export function summerPoolBgGradient(): string {
  return `linear-gradient(180deg, ${SUMMER_POOL.bgTop} 0%, ${SUMMER_POOL.bgBottom} 100%)`
}

export function summerPoolSelfBubbleBg(): string {
  return `linear-gradient(135deg, ${SUMMER_POOL.primary} 0%, ${SUMMER_POOL.selfTo} 100%)`
}

export function summerPoolHeaderBg(): string {
  return SUMMER_POOL.glassHeader
}

export function summerPoolGlassSurface(
  base: string = SUMMER_POOL.glass,
  opts?: { border?: string; radius?: number | string; extraShadow?: string; blur?: string },
): CSSProperties {
  const radius = opts?.radius ?? SUMMER_POOL.radius
  return {
    background: base,
    backdropFilter: opts?.blur ?? SUMMER_POOL.blur,
    WebkitBackdropFilter: opts?.blur ?? SUMMER_POOL.blur,
    border: opts?.border ? `1px solid ${opts.border}` : '1px solid rgba(255,255,255,0.55)',
    borderRadius: radius,
    boxShadow: [
      'inset 0 1px 0 rgba(255,255,255,0.65)',
      'inset 0 -1px 0 rgba(29,167,224,0.08)',
      opts?.extraShadow ?? SUMMER_POOL.shadowSoft,
    ].join(', '),
  }
}

export function summerPoolSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: SUMMER_POOL.primary,
    rpBg: `linear-gradient(145deg, ${SUMMER_POOL.coral} 0%, #FF9A88 100%)`,
    rpBorder: 'rgba(255,255,255,0.55)',
    rpText: SUMMER_POOL.white,
    rpTag: 'rgba(255,255,255,0.78)',
    surface: SUMMER_POOL.glass,
    ink: SUMMER_POOL.ink,
    muted: SUMMER_POOL.muted,
    tfPending: SUMMER_POOL.primary,
    voiceSelfBg: SUMMER_POOL.primary,
    voiceOtherBg: SUMMER_POOL.otherBubble,
    voiceWaveActive: SUMMER_POOL.primary,
    voiceWaveIdle: SUMMER_POOL.muted,
  })
}

export function summerPoolCssVars(): Record<string, string> {
  return {
    [SUMMER_POOL_PRESET_MARK]: '1',
    '--wx-chat-room-bg': SUMMER_POOL.bgTop,
    '--wx-summer-pool-primary': SUMMER_POOL.primary,
    '--wx-summer-pool-yellow': SUMMER_POOL.yellow,
    '--wx-summer-pool-ink': SUMMER_POOL.ink,
    '--wx-summer-pool-font': SUMMER_POOL.font,
    '--wx-text': SUMMER_POOL.ink,
    '--wx-text-muted': SUMMER_POOL.muted,
    '--wx-self-bubble-bg': SUMMER_POOL.primary,
    '--wx-other-bubble-bg': SUMMER_POOL.otherBubble,
    '--wx-self-bubble-text': SUMMER_POOL.white,
    '--wx-other-bubble-text': SUMMER_POOL.ink,
    '--wx-chat-input-bar-bg': SUMMER_POOL.glass,
    '--wx-chat-input-bar-border': 'rgba(255,255,255,0.55)',
    '--wx-input-bg': SUMMER_POOL.otherBubble,
    '--wx-plus-tile-bg': SUMMER_POOL.glass,
    '--wx-plus-icon-color': SUMMER_POOL.primary,
    '--wx-plus-label-color': SUMMER_POOL.muted,
    '--wx-chat-font': SUMMER_POOL.font,
    ...summerPoolSpecialSkinOverrides(),
  }
}

export function SummerPoolFontFaces() {
  return (
    <style>{`
      [data-wx-summer-pool-scope],
      [data-wx-summer-pool-scope] button,
      [data-wx-summer-pool-scope] input,
      [data-wx-summer-pool-scope] textarea,
      [data-wx-summer-pool-settings],
      [data-wx-summer-pool-settings] button,
      [data-wx-summer-pool-psyche],
      [data-wx-summer-pool-emoji],
      [data-wx-summer-pool-time] {
        font-family: ${SUMMER_POOL.font};
      }
      [data-wx-summer-pool-scope] .text-black,
      [data-wx-summer-pool-settings] .text-black {
        color: ${SUMMER_POOL.ink} !important;
      }
      [data-wx-summer-pool-composer] textarea::placeholder,
      [data-wx-summer-pool-composer] [data-placeholder]::before {
        color: ${SUMMER_POOL.icon};
        opacity: 1;
      }
      @keyframes wxSummerPoolMenuIn {
        0% { opacity: 0; transform: scale(0.88) translateY(6px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes wxSummerPoolCaustic {
        0% { background-position: 0% 40%, 100% 60%, 40% 0%; }
        50% { background-position: 60% 20%, 20% 80%, 80% 50%; }
        100% { background-position: 0% 40%, 100% 60%, 40% 0%; }
      }
      @keyframes wxSummerPoolBubbleRise {
        0% { opacity: 0; transform: translateY(12px) scale(0.6); }
        15% { opacity: 0.55; }
        100% { opacity: 0; transform: translateY(-110px) scale(1.05); }
      }
      @keyframes wxSummerPoolWaveShift {
        0% { transform: translateX(0); }
        100% { transform: translateX(-48px); }
      }
      @keyframes wxSummerPoolRipple {
        0% { opacity: 0.55; transform: scale(0.4); }
        100% { opacity: 0; transform: scale(1.8); }
      }
      @keyframes wxSummerPoolTypingBubble {
        0%, 70%, 100% { transform: translateY(0) scale(1); opacity: 0.45; }
        35% { transform: translateY(-7px) scale(1.15); opacity: 0.95; }
      }
      @keyframes wxSummerPoolReadFloat {
        0% { opacity: 0.85; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-10px) scale(0.85); }
      }
      @keyframes wxSummerPoolSplash {
        0% { opacity: 0.9; transform: translate(-50%, -50%) scale(0.4); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 10px)), calc(-50% + var(--dy, -12px))) scale(1.15); }
      }
      @keyframes wxSummerPoolShutterFlash {
        0% { opacity: 0.55; }
        100% { opacity: 0; }
      }
      @keyframes wxSummerPoolEnterRipple {
        0% { opacity: 0.4; transform: scale(0.6); }
        100% { opacity: 0; transform: scale(1.5); }
      }
      .wx-summer-pool-press:active {
        transform: scale(0.94);
        transition: transform ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring};
      }
      .wx-summer-pool-typing-bubble {
        animation: wxSummerPoolTypingBubble ${SUMMER_POOL.typingPeriod}s ease-in-out infinite;
      }
      .wx-summer-pool-typing-bubble:nth-child(2) { animation-delay: 0.18s; }
      .wx-summer-pool-typing-bubble:nth-child(3) { animation-delay: 0.36s; }
      .wx-summer-pool-soda-alert {
        animation: wxSummerPoolTypingBubble 0.55s ease-in-out infinite;
      }
      .wx-summer-pool-hover-lift:hover {
        transform: translateY(-3px);
        transition: transform ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring};
      }
      ${decorativeSpecialBubbleCss('data-wx-summer-pool-scope', {
        radius: SUMMER_POOL.radius,
        pressMs: 120,
        cardShadow: SUMMER_POOL.shadowSoft,
      })}
      @keyframes wxSummerPoolPinPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(29,167,224,0.45); }
        70% { box-shadow: 0 0 0 10px rgba(29,167,224,0); }
      }
      [data-wx-summer-pool-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxSummerPoolPinPulse 1.6s ease-out infinite;
      }
      @keyframes wxSummerPoolGameBreath {
        0%, 100% { box-shadow: 0 0 0 0 rgba(29,167,224,0.3); }
        50% { box-shadow: 0 0 0 6px rgba(29,167,224,0.15); }
      }
      [data-wx-summer-pool-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        animation: wxSummerPoolGameBreath 2s ease-in-out infinite;
      }
    `}</style>
  )
}

/** 泳池底 + 焦散光纹 + 上升汽水泡 */
export function SummerPoolRoomBackdrop() {
  const bubbles = [
    { left: '12%', delay: '0s', size: 8, dur: '7s' },
    { left: '28%', delay: '1.4s', size: 6, dur: '8.5s' },
    { left: '48%', delay: '2.8s', size: 10, dur: '6.8s' },
    { left: '66%', delay: '0.7s', size: 7, dur: '9s' },
    { left: '82%', delay: '3.5s', size: 9, dur: '7.6s' },
    { left: '38%', delay: '5s', size: 5, dur: '8.2s' },
  ] as const
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: summerPoolBgGradient() }} />
      <div
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage: [
            `radial-gradient(ellipse 40% 28% at 20% 30%, ${SUMMER_POOL.caustic}, transparent 70%)`,
            `radial-gradient(ellipse 35% 24% at 75% 55%, ${SUMMER_POOL.caustic}, transparent 70%)`,
            `radial-gradient(ellipse 30% 20% at 45% 80%, ${SUMMER_POOL.caustic}, transparent 70%)`,
          ].join(','),
          backgroundSize: '180% 180%, 200% 160%, 160% 200%',
          animation: `wxSummerPoolCaustic ${SUMMER_POOL.causticMs}ms ease-in-out infinite`,
        }}
      />
      {bubbles.map((b, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: b.left,
            bottom: '4%',
            width: b.size,
            height: b.size,
            border: '1.5px solid rgba(255,255,255,0.7)',
            background: 'rgba(255,255,255,0.2)',
            animation: `wxSummerPoolBubbleRise ${b.dur} ease-in infinite`,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  )
}

export function SummerPoolWaveLine({ color = 'rgba(255,255,255,0.85)' }: { color?: string }) {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[7px] w-[200%]"
      viewBox="0 0 240 7"
      preserveAspectRatio="none"
      aria-hidden
      style={{ animation: 'wxSummerPoolWaveShift 6s linear infinite' }}
    >
      <path
        d="M0 3.5 Q20 0.5 40 3.5 T80 3.5 T120 3.5 T160 3.5 T200 3.5 T240 3.5"
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function formatSummerPoolTimeLabel(ms?: number): string {
  const d = ms != null && Number.isFinite(ms) ? new Date(ms) : new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function SummerPoolMsgMeta({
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
      className={`mt-1 flex items-center gap-1.5 ${align === 'right' ? 'justify-end' : 'justify-start'}`}
      style={summerPoolMetaStyle({ fontSize: 11 })}
    >
      {readLabel ? (
        <span
          aria-hidden
          className="inline-block h-2 w-2 rounded-full"
          style={{
            background: SUMMER_POOL.primary,
            opacity: 0.75,
            animation: `wxSummerPoolReadFloat 1.6s ${SUMMER_POOL.spring} infinite`,
          }}
        />
      ) : null}
      <span>{timeLabel}</span>
    </div>
  )
}

export function SummerPoolQuoteBlock({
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
  const accent = isSelf ? 'rgba(255,255,255,0.9)' : SUMMER_POOL.yellow
  const muted = isSelf ? 'rgba(255,255,255,0.78)' : SUMMER_POOL.muted
  const bg = isSelf ? 'rgba(255,255,255,0.18)' : 'rgba(29,167,224,0.1)'
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...summerPoolFontStyle({ fontSize: 12, fontWeight: 600, color: muted, lineHeight: 1.4 }),
        background: bg,
        borderLeft: `3px solid ${accent}`,
        borderRadius: '0 14px 14px 0',
        padding: '6px 10px',
      }}
    >
      <span className="block truncate" style={{ color: accent, fontWeight: 700 }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function SummerPoolTranslateToggle({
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
      className="wx-summer-pool-press inline-flex items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...summerPoolMetaStyle({
          fontSize: 10,
          color: open ? SUMMER_POOL.primary : SUMMER_POOL.muted,
          opacity: open ? 1 : 0.5,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginInline: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}

export function SummerPoolTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full overflow-hidden break-words px-2.5 py-1.5"
      style={{
        ...summerPoolFontStyle({ fontSize: 14 }),
        ...summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
          border: 'rgba(255,255,255,0.6)',
          radius: 14,
        }),
        borderLeft: `2px solid ${SUMMER_POOL.yellow}`,
        transition: `max-height ${SUMMER_POOL.translateMs}ms ${SUMMER_POOL.spring}, opacity ${SUMMER_POOL.translateMs}ms ease`,
      }}
    >
      {trimmed}
    </div>
  )
}

export function SummerPoolOnOffToggle({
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
      className="wx-summer-pool-press relative inline-flex h-7 w-12 items-center disabled:opacity-50"
      style={{
        background: on ? SUMMER_POOL.primary : SUMMER_POOL.trackRest,
        borderRadius: SUMMER_POOL.pillRadius,
        boxShadow: 'inset 0 -2px 4px rgba(29,167,224,0.18), inset 0 1px 0 rgba(255,255,255,0.45)',
      }}
    >
      <span
        className="absolute h-5 w-5 rounded-full"
        style={{
          left: on ? 26 : 4,
          background: SUMMER_POOL.white,
          boxShadow: SUMMER_POOL.shadowSoft,
          transition: `left ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring}`,
        }}
      />
    </button>
  )
}

export function SummerPoolSectionTitle({ title }: { title: string }) {
  return (
    <div
      className="px-4 py-2"
      style={summerPoolMetaStyle({
        fontSize: 12,
        fontWeight: 700,
        color: SUMMER_POOL.primary,
      })}
    >
      ✦ {title}
    </div>
  )
}

export function SummerPoolChevron() {
  return (
    <span aria-hidden style={{ ...summerPoolMetaStyle({ fontSize: 14, color: SUMMER_POOL.primary }) }}>
      ›
    </span>
  )
}

export function SummerPoolRangeTrack({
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
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 rounded-full"
        style={{ background: SUMMER_POOL.trackRest, height: 4 }}
      />
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
        style={{ width: `${pct * 100}%`, background: SUMMER_POOL.primary, height: 4 }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 11px)`,
          background: SUMMER_POOL.white,
          boxShadow: SUMMER_POOL.shadowSoft,
          border: `1.5px solid ${SUMMER_POOL.primary}`,
          transform: `translateY(-50%) scale(${dragging ? 1.1 : 1})`,
          transition: `transform ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring}`,
        }}
      />
    </div>
  )
}

export function SummerPoolSolidButton({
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
      className={`wx-summer-pool-press px-4 py-2 disabled:opacity-50 ${className}`}
      style={{
        ...summerPoolFontStyle({
          fontSize: 13,
          fontWeight: 700,
          color: primary ? SUMMER_POOL.white : SUMMER_POOL.ink,
        }),
        ...(primary
          ? {
              background: summerPoolSelfBubbleBg(),
              borderRadius: SUMMER_POOL.pillRadius,
              boxShadow: SUMMER_POOL.shadowSoft,
              border: 'none',
            }
          : summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
              border: 'rgba(29,167,224,0.45)',
              radius: SUMMER_POOL.pillRadius,
            })),
      }}
    >
      {children}
    </button>
  )
}

export function SummerPoolMenuEntryRow({
  icon,
  label,
  onClick,
  index = 0,
}: {
  icon?: ReactNode
  label: string
  onClick?: () => void
  index?: number
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="wx-summer-pool-hover-lift flex w-full flex-col items-center gap-1.5 px-1 py-2"
      style={{
        animation: `wxSummerPoolMenuIn ${SUMMER_POOL.panelMs}ms ${SUMMER_POOL.spring} ${index * 40}ms both`,
      }}
    >
      <span
        className="relative flex h-12 w-12 items-center justify-center text-[20px]"
        style={summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
          border: 'rgba(255,255,255,0.7)',
          radius: 999,
        })}
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-full"
          aria-hidden
          style={{
            boxShadow: `inset 0 0 0 2px ${SUMMER_POOL.yellow}`,
            opacity: 0.55,
          }}
        />
        {icon}
      </span>
      <span style={summerPoolMetaStyle({ fontSize: 11, color: SUMMER_POOL.ink })}>{label}</span>
    </button>
  )
}

export function SummerPoolIconBtn({
  children,
  onClick,
  active = false,
  disabled = false,
  'aria-label': ariaLabel,
  className = '',
  ripple = false,
}: {
  children: ReactNode
  onClick?: () => void
  active?: boolean
  disabled?: boolean
  'aria-label'?: string
  className?: string
  ripple?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className={`wx-summer-pool-press relative flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-50 ${className}`}
      style={{
        color: SUMMER_POOL.icon,
        background: active ? 'rgba(29,167,224,0.16)' : 'transparent',
        borderRadius: SUMMER_POOL.pillRadius,
      }}
    >
      {children}
      {ripple ? (
        <span
          className="pointer-events-none absolute inset-0 rounded-full border border-white/70"
          aria-hidden
          style={{ animation: `wxSummerPoolRipple ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring}` }}
        />
      ) : null}
    </button>
  )
}

export function SummerPoolSendBtn({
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
      className="wx-summer-pool-press relative flex shrink-0 items-center justify-center disabled:opacity-45"
      style={{
        width: SUMMER_POOL.sendBtn,
        height: SUMMER_POOL.sendBtn,
        background: SUMMER_POOL.primary,
        borderRadius: SUMMER_POOL.pillRadius,
        boxShadow: SUMMER_POOL.shadowSoft,
        color: SUMMER_POOL.white,
        transform: bursting ? 'scale(0.9)' : 'scale(1)',
        transition: `transform ${SUMMER_POOL.sendMs}ms ${SUMMER_POOL.spring}`,
      }}
    >
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="m22 2-7 20-4-9-9-4Z"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M22 2 11 13" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      </svg>
      {bursting
        ? [0, 1, 2].map((i) => (
            <span
              key={i}
              className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-white"
              aria-hidden
              style={{
                left: '50%',
                top: '40%',
                ['--dx' as string]: `${(i - 1) * 12}px`,
                ['--dy' as string]: `${-10 - i * 4}px`,
                animation: `wxSummerPoolSplash ${SUMMER_POOL.sendMs}ms ${SUMMER_POOL.spring} both`,
              }}
            />
          ))
        : null}
    </button>
  )
}

export function SummerPoolPlusBtn({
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
      className="wx-summer-pool-press relative flex h-10 w-10 shrink-0 items-center justify-center"
      style={{
        background: SUMMER_POOL.yellow,
        borderRadius: SUMMER_POOL.pillRadius,
        boxShadow: SUMMER_POOL.shadowYellow,
        color: SUMMER_POOL.ink,
        fontSize: 22,
        fontWeight: 700,
        lineHeight: 1,
      }}
    >
      <span
        className="pointer-events-none absolute inset-[-2px] rounded-full"
        aria-hidden
        style={{ boxShadow: `inset 0 0 0 2.5px ${SUMMER_POOL.yellow}`, opacity: 0.85 }}
      />
      ＋
    </button>
  )
}

export function SummerPoolBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 5.5 8.5 12 15 18.5"
        stroke={SUMMER_POOL.icon}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SummerPoolSunIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke={SUMMER_POOL.icon} strokeWidth={2} />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.05 5.05l1.55 1.55M17.4 17.4l1.55 1.55M5.05 18.95l1.55-1.55M17.4 6.6l1.55-1.55"
        stroke={SUMMER_POOL.icon}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SummerPoolSodaCupIcon({ alert = false }: { alert?: boolean }) {
  const stroke = alert ? SUMMER_POOL.coral : SUMMER_POOL.icon
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 4h10l-1.2 14.2A2 2 0 0 1 13.81 20H10.2a2 2 0 0 1-1.99-1.8L7 4Z"
        stroke={stroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path d="M6 4h12" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
      <path
        d="M10 8.5c.4-.8.8-1.2 1.3-1.2s.9.5 1.2 1.2.7 1.1 1.2 1.1"
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinecap="round"
        className={alert ? 'wx-summer-pool-soda-alert' : undefined}
      />
      <circle cx="11" cy="13" r="0.9" fill={stroke} opacity={0.7} />
      <circle cx="13.2" cy="15.2" r="0.7" fill={stroke} opacity={0.55} />
    </svg>
  )
}

export function SummerPoolBubbleDots() {
  return (
    <span className="inline-flex items-end gap-0.5" aria-hidden>
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: SUMMER_POOL.primary, opacity: 0.85 }}
      />
      <span
        className="mb-0.5 h-2.5 w-2.5 rounded-full"
        style={{ background: SUMMER_POOL.yellow, opacity: 0.9 }}
      />
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: SUMMER_POOL.selfTo, opacity: 0.85 }}
      />
    </span>
  )
}

export function SummerPoolSunSmileIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="7" stroke={SUMMER_POOL.icon} strokeWidth={2} />
      <circle cx="9.2" cy="10.5" r="1" fill={SUMMER_POOL.icon} />
      <circle cx="14.8" cy="10.5" r="1" fill={SUMMER_POOL.icon} />
      <path
        d="M9 14c.8 1.2 2 1.8 3 1.8s2.2-.6 3-1.8"
        stroke={SUMMER_POOL.icon}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M12 2.8v1.4M12 19.8v1.4M2.8 12h1.4M19.8 12h1.4"
        stroke={SUMMER_POOL.yellow}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SummerPoolTypingBubbles() {
  return (
    <span className="inline-flex items-end gap-1 px-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="wx-summer-pool-typing-bubble inline-block rounded-full"
          style={{
            width: 7 + i,
            height: 7 + i,
            border: '1.5px solid rgba(255,255,255,0.85)',
            background: 'rgba(255,255,255,0.35)',
          }}
        />
      ))}
    </span>
  )
}

export function SummerPoolSegmented({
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
        background: 'rgba(255,255,255,0.45)',
        borderRadius: SUMMER_POOL.pillRadius,
        border: '1px solid rgba(255,255,255,0.55)',
        backdropFilter: SUMMER_POOL.blur,
      }}
    >
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="wx-summer-pool-press border-0 px-3 py-1.5"
            style={summerPoolFontStyle({
              fontSize: 13,
              color: on ? SUMMER_POOL.primary : SUMMER_POOL.muted,
              background: on ? SUMMER_POOL.white : 'transparent',
              borderRadius: SUMMER_POOL.pillRadius,
              boxShadow: on ? SUMMER_POOL.shadowSoft : 'none',
              transition: `background 250ms ${SUMMER_POOL.spring}, color 250ms ease-out`,
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export const SUMMER_POOL_PLUS_MENU_HEIGHT_PX = 240 + SUMMER_POOL.plusMenuExtraPx
