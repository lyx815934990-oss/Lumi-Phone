import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** 莫兰迪雾感风：低饱和色块 + 纸纹 + 六键常驻 */
export const MORANDI_FOG = {
  bg: '#EDE8E3',
  panel: '#F3EFEA',
  pink: '#D8BFBA',
  fogBlue: '#AEB9C2',
  sage: '#B7BFAE',
  oat: '#D9CFC1',
  otherBubble: '#E3DACD',
  selfBubble: '#AEB9C2',
  selfText: '#3F4A52',
  ink: '#4A4540',
  muted: '#9B948C',
  icon: '#7A736B',
  alert: '#C99A96',
  hangup: '#E5484D',
  translatePanel: '#DDE2D6',
  softWhite: '#F7F3EE',
  track: 'rgba(174,185,194,0.45)',
  trackRest: 'rgba(155,148,140,0.28)',
  radius: 16,
  pillRadius: 999,
  panelRadius: 16,
  composerRadius: 20,
  avatarRadius: 12,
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
  hoverMs: 350,
  panelMs: 350,
  translateMs: 250,
  shutterMs: 280,
  sendMs: 350,
  typingPeriod: 1.4,
  plusMenuExtraPx: 48,
  spring: 'ease-in-out',
  springEase: [0.42, 0, 0.58, 1] as [number, number, number, number],
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
  shadowSoft: '0 2px 12px rgba(74,69,64,0.06)',
  blur: 'blur(12px)',
  blurHeader: 'blur(12px)',
  letterSpacing: '0.01em',
} as const

export const MORANDI_FOG_PRESET_MARK = '--wx-morandi-fog-preset'

export function isMorandiFogPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'morandi-fog' || bubble?.messengerBubbleStyle === 'morandi-fog') {
    return true
  }
  return (theme.chatSkinOverrides?.[MORANDI_FOG_PRESET_MARK] ?? '').trim() === '1'
}

export const MORANDI_FOG_ENTER_TRANSITION = {
  duration: MORANDI_FOG.enterMs / 1000,
  ease: MORANDI_FOG.springEase,
}

export const MORANDI_FOG_ENTER_INITIAL = {
  opacity: 0,
  y: 6,
}

export const MORANDI_FOG_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function morandiFogFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: MORANDI_FOG.font,
    fontSize: MORANDI_FOG.bodySize,
    fontWeight: 400,
    lineHeight: MORANDI_FOG.bodyLh,
    letterSpacing: MORANDI_FOG.letterSpacing,
    color: MORANDI_FOG.ink,
    ...extra,
  }
}

export function morandiFogMetaStyle(extra?: CSSProperties): CSSProperties {
  return morandiFogFontStyle({
    fontSize: MORANDI_FOG.metaSize,
    color: MORANDI_FOG.muted,
    lineHeight: 1.45,
    fontWeight: 400,
    ...extra,
  })
}

export function morandiFogBgGradient(): string {
  return MORANDI_FOG.bg
}

export function morandiFogSelfBubbleBg(): string {
  return MORANDI_FOG.selfBubble
}

export function morandiFogHeaderBg(): string {
  return 'rgba(237,232,227,0.85)'
}

/** 无描边色块表面，靠明度差分层 */
export function morandiFogGlassSurface(
  base: string = MORANDI_FOG.softWhite,
  opts?: { border?: string; radius?: number | string; extraShadow?: string; blur?: string },
): CSSProperties {
  const radius = opts?.radius ?? MORANDI_FOG.radius
  return {
    background: base,
    backdropFilter: opts?.blur ?? MORANDI_FOG.blur,
    WebkitBackdropFilter: opts?.blur ?? MORANDI_FOG.blur,
    border: opts?.border ? `1px solid ${opts.border}` : 'none',
    borderRadius: radius,
    boxShadow: opts?.extraShadow ?? MORANDI_FOG.shadowSoft,
  }
}

export function morandiFogSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: MORANDI_FOG.fogBlue,
    rpBg: MORANDI_FOG.pink,
    rpBorder: 'transparent',
    rpText: MORANDI_FOG.ink,
    rpTag: MORANDI_FOG.muted,
    surface: MORANDI_FOG.softWhite,
    ink: MORANDI_FOG.ink,
    muted: MORANDI_FOG.muted,
    tfPending: MORANDI_FOG.fogBlue,
    voiceSelfBg: MORANDI_FOG.selfBubble,
    voiceOtherBg: MORANDI_FOG.otherBubble,
    voiceWaveActive: MORANDI_FOG.fogBlue,
    voiceWaveIdle: MORANDI_FOG.muted,
    gameAccent: MORANDI_FOG.fogBlue,
  })
}

export function morandiFogCssVars(): Record<string, string> {
  return {
    [MORANDI_FOG_PRESET_MARK]: '1',
    '--wx-chat-room-bg': MORANDI_FOG.bg,
    '--wx-morandi-fog-primary': MORANDI_FOG.fogBlue,
    '--wx-morandi-fog-pink': MORANDI_FOG.pink,
    '--wx-morandi-fog-sage': MORANDI_FOG.sage,
    '--wx-morandi-fog-ink': MORANDI_FOG.ink,
    '--wx-morandi-fog-font': MORANDI_FOG.font,
    '--wx-text': MORANDI_FOG.ink,
    '--wx-text-muted': MORANDI_FOG.muted,
    '--wx-self-bubble-bg': MORANDI_FOG.selfBubble,
    '--wx-other-bubble-bg': MORANDI_FOG.otherBubble,
    '--wx-self-bubble-text': MORANDI_FOG.selfText,
    '--wx-other-bubble-text': MORANDI_FOG.ink,
    '--wx-chat-input-bar-bg': 'rgba(237,232,227,0.85)',
    '--wx-chat-input-bar-border': 'transparent',
    '--wx-input-bg': MORANDI_FOG.otherBubble,
    '--wx-plus-tile-bg': MORANDI_FOG.softWhite,
    '--wx-plus-icon-color': MORANDI_FOG.icon,
    '--wx-plus-label-color': MORANDI_FOG.muted,
    '--wx-chat-font': MORANDI_FOG.font,
    ...morandiFogSpecialSkinOverrides(),
  }
}

export function MorandiFogFontFaces() {
  return (
    <style>{`
      [data-wx-morandi-fog-scope],
      [data-wx-morandi-fog-scope] button,
      [data-wx-morandi-fog-scope] input,
      [data-wx-morandi-fog-scope] textarea,
      [data-wx-morandi-fog-settings],
      [data-wx-morandi-fog-settings] button,
      [data-wx-morandi-fog-psyche],
      [data-wx-morandi-fog-emoji],
      [data-wx-morandi-fog-time] {
        font-family: ${MORANDI_FOG.font};
      }
      [data-wx-morandi-fog-scope] .text-black,
      [data-wx-morandi-fog-settings] .text-black {
        color: ${MORANDI_FOG.ink} !important;
      }
      [data-wx-morandi-fog-composer] textarea::placeholder,
      [data-wx-morandi-fog-composer] [data-placeholder]::before {
        color: ${MORANDI_FOG.muted};
        opacity: 0.75;
      }
      @keyframes wxMorandiFogCaustic {
        0% { background-position: 0% 40%, 100% 60%, 40% 0%; }
        50% { background-position: 60% 20%, 20% 80%, 80% 50%; }
        100% { background-position: 0% 40%, 100% 60%, 40% 0%; }
      }
      @keyframes wxMorandiFogBubbleRise {
        0% { opacity: 0; transform: translateY(12px) scale(0.6); }
        15% { opacity: 0.55; }
        100% { opacity: 0; transform: translateY(-110px) scale(1.05); }
      }
      @keyframes wxMorandiFogWaveShift {
        0% { transform: translateX(0); }
        100% { transform: translateX(-48px); }
      }
      @keyframes wxMorandiFogRipple {
        0% { opacity: 0.55; transform: scale(0.4); }
        100% { opacity: 0; transform: scale(1.8); }
      }
      @keyframes wxMorandiFogMenuIn {
        0% { opacity: 0; transform: scale(0.88) translateY(6px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes wxMorandiFogTypingBubble {
        0%, 70%, 100% { transform: translateY(0) scale(1); opacity: 0.45; }
        35% { transform: translateY(-7px) scale(1.15); opacity: 0.95; }
      }
      @keyframes wxMorandiFogReadFloat {
        0% { opacity: 0.85; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-10px) scale(0.85); }
      }
      @keyframes wxMorandiFogSplash {
        0% { opacity: 0.9; transform: translate(-50%, -50%) scale(0.4); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 10px)), calc(-50% + var(--dy, -12px))) scale(1.15); }
      }
      @keyframes wxMorandiFogShutterFlash {
        0% { opacity: 0.55; }
        100% { opacity: 0; }
      }
      @keyframes wxMorandiFogEnterRipple {
        0% { opacity: 0.4; transform: scale(0.6); }
        100% { opacity: 0; transform: scale(1.5); }
      }
      .wx-morandi-fog-press:active {
        transform: scale(0.94);
        transition: transform ${MORANDI_FOG.hoverMs}ms ${MORANDI_FOG.spring};
      }
      .wx-morandi-fog-typing-bubble {
        animation: wxMorandiFogTypingBubble ${MORANDI_FOG.typingPeriod}s ease-in-out infinite;
      }
      .wx-morandi-fog-typing-bubble:nth-child(2) { animation-delay: 0.18s; }
      .wx-morandi-fog-typing-bubble:nth-child(3) { animation-delay: 0.36s; }
      .wx-morandi-fog-soda-alert {
        animation: wxMorandiFogTypingBubble 0.55s ease-in-out infinite;
      }
      .wx-morandi-fog-hover-lift:hover {
        transform: translateY(-3px);
        transition: transform ${MORANDI_FOG.hoverMs}ms ${MORANDI_FOG.spring};
      }
      ${decorativeSpecialBubbleCss('data-wx-morandi-fog-scope', {
        radius: MORANDI_FOG.radius,
        pressMs: 120,
        cardShadow: MORANDI_FOG.shadowSoft,
      })}
      @keyframes wxMorandiFogPinPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(174,185,194,0.45); }
        70% { box-shadow: 0 0 0 10px rgba(174,185,194,0); }
      }
      [data-wx-morandi-fog-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxMorandiFogPinPulse 1.6s ease-out infinite;
      }
      @keyframes wxMorandiFogGameBreath {
        0%, 100% { box-shadow: 0 0 0 0 rgba(174,185,194,0.3); }
        50% { box-shadow: 0 0 0 6px rgba(174,185,194,0.15); }
      }
      [data-wx-morandi-fog-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        animation: wxMorandiFogGameBreath 2s ease-in-out infinite;
      }
    `}</style>
  )
}

/** 莫兰迪底 + 极淡纸纹 */
export function MorandiFogRoomBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: MORANDI_FOG.bg }} />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 18% 22%, rgba(74,69,64,0.035) 0.6px, transparent 0.8px)',
            'radial-gradient(circle at 72% 48%, rgba(74,69,64,0.03) 0.5px, transparent 0.7px)',
            'radial-gradient(circle at 40% 78%, rgba(74,69,64,0.028) 0.55px, transparent 0.75px)',
          ].join(','),
          backgroundSize: '48px 48px, 62px 62px, 54px 54px',
        }}
      />
    </div>
  )
}

/** 顶/底栏无分隔线，保留空组件以兼容接线 */
export function MorandiFogWaveLine(_props?: { color?: string }) {
  return null
}

export function formatMorandiFogTimeLabel(ms?: number): string {
  const d = ms != null && Number.isFinite(ms) ? new Date(ms) : new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function MorandiFogMsgMeta({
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
      style={morandiFogMetaStyle({ fontSize: 11 })}
    >
      {readLabel ? <span style={{ color: MORANDI_FOG.muted }}>{readLabel}</span> : null}
      <span>{timeLabel}</span>
    </div>
  )
}

export function MorandiFogQuoteBlock({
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
  const accent = isSelf ? MORANDI_FOG.selfText : MORANDI_FOG.fogBlue
  const muted = isSelf ? 'rgba(63,74,82,0.72)' : MORANDI_FOG.muted
  const bg = isSelf ? 'rgba(247,243,238,0.35)' : 'rgba(174,185,194,0.18)'
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...morandiFogFontStyle({ fontSize: 12, fontWeight: 400, color: muted, lineHeight: 1.4 }),
        background: bg,
        borderLeft: `3px solid ${accent}`,
        borderRadius: '0 14px 14px 0',
        padding: '6px 10px',
      }}
    >
      <span className="block truncate" style={{ color: accent, fontWeight: 400 }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function MorandiFogTranslateToggle({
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
      className="wx-morandi-fog-press inline-flex items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...morandiFogMetaStyle({
          fontSize: 10,
          color: open ? MORANDI_FOG.fogBlue : MORANDI_FOG.muted,
          opacity: open ? 1 : 0.45,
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

export function MorandiFogTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full overflow-hidden break-words px-2.5 py-1.5"
      style={{
        ...morandiFogFontStyle({ fontSize: 14 }),
        background: MORANDI_FOG.translatePanel,
        borderRadius: 12,
        boxShadow: 'none',
        transition: `max-height ${MORANDI_FOG.translateMs}ms ease-in-out, opacity ${MORANDI_FOG.translateMs}ms ease-in-out`,
      }}
    >
      {trimmed}
    </div>
  )
}

export function MorandiFogOnOffToggle({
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
      className="wx-morandi-fog-press relative inline-flex h-7 w-12 items-center disabled:opacity-50"
      style={{
        background: on ? MORANDI_FOG.fogBlue : MORANDI_FOG.trackRest,
        borderRadius: MORANDI_FOG.pillRadius,
        boxShadow: 'inset 0 -2px 4px rgba(174,185,194,0.18), inset 0 1px 0 rgba(255,255,255,0.45)',
      }}
    >
      <span
        className="absolute h-5 w-5 rounded-full"
        style={{
          left: on ? 26 : 4,
          background: MORANDI_FOG.softWhite,
          boxShadow: MORANDI_FOG.shadowSoft,
          transition: `left ${MORANDI_FOG.hoverMs}ms ${MORANDI_FOG.spring}`,
        }}
      />
    </button>
  )
}

export function MorandiFogSectionTitle({ title }: { title: string }) {
  return (
    <div
      className="px-4 py-2"
      style={morandiFogMetaStyle({
        fontSize: 12,
        fontWeight: 700,
        color: MORANDI_FOG.fogBlue,
      })}
    >
      ✦ {title}
    </div>
  )
}

export function MorandiFogChevron() {
  return (
    <span aria-hidden style={{ ...morandiFogMetaStyle({ fontSize: 14, color: MORANDI_FOG.fogBlue }) }}>
      ›
    </span>
  )
}

export function MorandiFogRangeTrack({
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
        style={{ background: MORANDI_FOG.trackRest, height: 4 }}
      />
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
        style={{ width: `${pct * 100}%`, background: MORANDI_FOG.fogBlue, height: 4 }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 11px)`,
          background: MORANDI_FOG.softWhite,
          boxShadow: MORANDI_FOG.shadowSoft,
          border: `1.5px solid ${MORANDI_FOG.fogBlue}`,
          transform: `translateY(-50%) scale(${dragging ? 1.1 : 1})`,
          transition: `transform ${MORANDI_FOG.hoverMs}ms ${MORANDI_FOG.spring}`,
        }}
      />
    </div>
  )
}

export function MorandiFogSolidButton({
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
      className={`wx-morandi-fog-press px-4 py-2 disabled:opacity-50 ${className}`}
      style={{
        ...morandiFogFontStyle({
          fontSize: 13,
          fontWeight: 700,
          color: primary ? '#F7F3EE' : MORANDI_FOG.ink,
        }),
        ...(primary
          ? {
              background: morandiFogSelfBubbleBg(),
              borderRadius: MORANDI_FOG.pillRadius,
              boxShadow: MORANDI_FOG.shadowSoft,
              border: 'none',
            }
          : morandiFogGlassSurface(MORANDI_FOG.otherBubble, {
              border: 'rgba(174,185,194,0.45)',
              radius: MORANDI_FOG.pillRadius,
            })),
      }}
    >
      {children}
    </button>
  )
}

export function MorandiFogMenuEntryRow({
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
      className="wx-morandi-fog-press flex w-full flex-col items-center gap-1.5 px-1 py-2"
      style={{
        animation: `wxMorandiFogMenuIn ${MORANDI_FOG.panelMs}ms ease-in-out ${index * 40}ms both`,
      }}
    >
      {icon}
      <span style={morandiFogMetaStyle({ fontSize: 12, color: MORANDI_FOG.ink })}>{label}</span>
    </button>
  )
}

export function MorandiFogIconBtn({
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
      className={`wx-morandi-fog-press relative flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-50 ${className}`}
      style={{
        color: MORANDI_FOG.icon,
        background: active ? 'rgba(174,185,194,0.22)' : 'transparent',
        borderRadius: MORANDI_FOG.pillRadius,
      }}
    >
      {children}
      {ripple ? (
        <span
          className="pointer-events-none absolute inset-0 rounded-full border border-white/70"
          aria-hidden
          style={{ animation: `wxMorandiFogRipple ${MORANDI_FOG.hoverMs}ms ${MORANDI_FOG.spring}` }}
        />
      ) : null}
    </button>
  )
}

export function MorandiFogSendBtn({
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
      className="wx-morandi-fog-press relative flex shrink-0 items-center justify-center disabled:opacity-45"
      style={{
        width: MORANDI_FOG.sendBtn,
        height: MORANDI_FOG.sendBtn,
        background: MORANDI_FOG.fogBlue,
        borderRadius: MORANDI_FOG.pillRadius,
        boxShadow: MORANDI_FOG.shadowSoft,
        color: '#F7F3EE',
        transform: bursting ? 'scale(0.9)' : 'scale(1)',
        transition: `transform ${MORANDI_FOG.sendMs}ms ${MORANDI_FOG.spring}`,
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
                animation: `wxMorandiFogSplash ${MORANDI_FOG.sendMs}ms ${MORANDI_FOG.spring} both`,
              }}
            />
          ))
        : null}
    </button>
  )
}

export function MorandiFogPlusBtn({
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
      className="wx-morandi-fog-press relative flex h-10 w-10 shrink-0 items-center justify-center"
      style={{
        background: MORANDI_FOG.pink,
        borderRadius: MORANDI_FOG.pillRadius,
        boxShadow: MORANDI_FOG.shadowSoft,
        color: MORANDI_FOG.ink,
        fontSize: 22,
        fontWeight: 400,
        lineHeight: 1,
      }}
    >
      ＋
    </button>
  )
}

export function MorandiFogBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 5.5 8.5 12 15 18.5"
        stroke={MORANDI_FOG.icon}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 剧情时间：圆形细线时钟 */
export function MorandiFogSunIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" stroke={MORANDI_FOG.icon} strokeWidth={1.6} />
      <path
        d="M12 7.5V12l3 2"
        stroke={MORANDI_FOG.icon}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 体征：细线心形；异常时雾红 */
export function MorandiFogSodaCupIcon({ alert = false }: { alert?: boolean }) {
  const stroke = alert ? MORANDI_FOG.alert : MORANDI_FOG.icon
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20s-7-4.4-7-9.2C5 7.5 7.2 5.5 9.6 5.5c1.4 0 2.5.7 3.4 1.8.9-1.1 2-1.8 3.4-1.8C18.8 5.5 21 7.5 21 10.8 21 15.6 12 20 12 20Z"
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinejoin="round"
        className={alert ? 'wx-morandi-fog-soda-alert' : undefined}
      />
    </svg>
  )
}

export function MorandiFogBubbleDots() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="6" cy="12" r="1.4" fill={MORANDI_FOG.icon} />
      <circle cx="12" cy="12" r="1.4" fill={MORANDI_FOG.icon} />
      <circle cx="18" cy="12" r="1.4" fill={MORANDI_FOG.icon} />
    </svg>
  )
}

export function MorandiFogSunSmileIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="7.5" stroke={MORANDI_FOG.icon} strokeWidth={1.6} />
      <circle cx="9.2" cy="10.5" r="1" fill={MORANDI_FOG.icon} />
      <circle cx="14.8" cy="10.5" r="1" fill={MORANDI_FOG.icon} />
      <path
        d="M9 14c.8 1.1 2 1.7 3 1.7s2.2-.6 3-1.7"
        stroke={MORANDI_FOG.icon}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function MorandiFogTypingBubbles() {
  return (
    <span className="inline-flex items-center gap-1.5 px-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="wx-morandi-fog-typing-bubble inline-block rounded-full"
          style={{
            width: 6,
            height: 6,
            background: MORANDI_FOG.muted,
            animationDelay: `${i * 0.18}s`,
          }}
        />
      ))}
    </span>
  )
}

export function MorandiFogSegmented({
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
        borderRadius: MORANDI_FOG.pillRadius,
        border: '1px solid rgba(255,255,255,0.55)',
        backdropFilter: MORANDI_FOG.blur,
      }}
    >
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="wx-morandi-fog-press border-0 px-3 py-1.5"
            style={morandiFogFontStyle({
              fontSize: 13,
              color: on ? MORANDI_FOG.fogBlue : MORANDI_FOG.muted,
              background: on ? MORANDI_FOG.softWhite : 'transparent',
              borderRadius: MORANDI_FOG.pillRadius,
              boxShadow: on ? MORANDI_FOG.shadowSoft : 'none',
              transition: `background 250ms ${MORANDI_FOG.spring}, color 250ms ease-out`,
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export const MORANDI_FOG_PLUS_MENU_HEIGHT_PX = 240 + MORANDI_FOG.plusMenuExtraPx
