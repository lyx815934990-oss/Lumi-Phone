import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** Y2K 果冻软糖：粉蓝渐变 + 果冻高光 + 常驻底栏 */
export const Y2K_JELLY = {
  bgTop: '#FDE7F6',
  bgBottom: '#E4F0FF',
  pink: '#FF7EC8',
  blue: '#6CB8FF',
  yellow: '#FFE45C',
  ink: '#4B3A5E',
  muted: '#A08BB5',
  white: '#FFFFFF',
  selfFrom: '#FF7EC8',
  selfTo: '#C77DFF',
  otherBg: '#FFFFFF',
  glass: 'rgba(255,255,255,0.82)',
  track: 'rgba(255,126,200,0.18)',
  trackRest: 'rgba(160,139,181,0.22)',
  radius: 18,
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
  translateMs: 250,
  shutterMs: 220,
  sendMs: 280,
  typingPeriod: 1.1,
  plusMenuExtraPx: 64,
  spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
  springEase: [0.22, 1, 0.36, 1] as [number, number, number, number],
  font: '"Nunito", "Varela Round", -apple-system, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif',
  jellyHighlight:
    'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 55%)',
  shadowPink: '0 4px 16px rgba(255,126,200,0.22)',
  shadowSoft: '0 2px 12px rgba(108,184,255,0.16)',
} as const

export const Y2K_JELLY_PRESET_MARK = '--wx-y2k-jelly-preset'

export function isY2kJellyPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'y2k-jelly' || bubble?.messengerBubbleStyle === 'y2k-jelly') {
    return true
  }
  return (theme.chatSkinOverrides?.[Y2K_JELLY_PRESET_MARK] ?? '').trim() === '1'
}

export const Y2K_JELLY_ENTER_TRANSITION = {
  duration: Y2K_JELLY.enterMs / 1000,
  ease: Y2K_JELLY.springEase,
}

export const Y2K_JELLY_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
  scale: 0.94,
}

export const Y2K_JELLY_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
  scale: 1,
}

export function y2kJellyFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: Y2K_JELLY.font,
    fontSize: Y2K_JELLY.bodySize,
    fontWeight: 600,
    lineHeight: Y2K_JELLY.bodyLh,
    letterSpacing: 0,
    color: Y2K_JELLY.ink,
    ...extra,
  }
}

export function y2kJellyMetaStyle(extra?: CSSProperties): CSSProperties {
  return y2kJellyFontStyle({
    fontSize: Y2K_JELLY.metaSize,
    color: Y2K_JELLY.muted,
    lineHeight: 1.45,
    fontWeight: 600,
    ...extra,
  })
}

export function y2kJellyBgGradient(): string {
  return `linear-gradient(180deg, ${Y2K_JELLY.bgTop} 0%, ${Y2K_JELLY.bgBottom} 100%)`
}

export function y2kJellySelfBubbleBg(): string {
  return `linear-gradient(135deg, ${Y2K_JELLY.selfFrom} 0%, ${Y2K_JELLY.selfTo} 100%)`
}

export function y2kJellyHeaderBg(): string {
  return `linear-gradient(180deg, #FFF5FB 0%, ${Y2K_JELLY.bgTop} 55%, #F5EBFF 100%)`
}

/** 果冻高光 + 底部同色内阴影 */
export function y2kJellySurface(
  base: string,
  opts?: { border?: string; radius?: number | string; extraShadow?: string },
): CSSProperties {
  const radius = opts?.radius ?? Y2K_JELLY.radius
  const rawBorder = opts?.border?.trim()
  const border = !rawBorder
    ? undefined
    : /(?:^|\s)(?:solid|dashed|dotted|double)\b/i.test(rawBorder) || /^\d/.test(rawBorder)
      ? rawBorder
      : `1px solid ${rawBorder}`
  return {
    background: base,
    backgroundImage: `${Y2K_JELLY.jellyHighlight}, ${base.startsWith('linear') ? base : `linear-gradient(180deg, ${base}, ${base})`}`,
    backgroundBlendMode: 'normal',
    border,
    borderRadius: radius,
    boxShadow: [
      `inset 0 -3px 6px rgba(255,126,200,0.18)`,
      `inset 0 1px 0 rgba(255,255,255,0.65)`,
      opts?.extraShadow ?? Y2K_JELLY.shadowSoft,
    ].join(', '),
  }
}

export function y2kJellySpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: Y2K_JELLY.pink,
    rpBg: 'linear-gradient(145deg, #FFE0F2 0%, #FFB8DC 55%, #FF9AD0 100%)',
    rpBorder: 'color-mix(in srgb, #FF7EC8 55%, #6CB8FF)',
    rpText: Y2K_JELLY.ink,
    rpTag: Y2K_JELLY.muted,
    surface: Y2K_JELLY.white,
    ink: Y2K_JELLY.ink,
    muted: Y2K_JELLY.muted,
    voiceSelfBg: Y2K_JELLY.pink,
    voiceOtherBg: Y2K_JELLY.white,
    voiceWaveActive: Y2K_JELLY.pink,
    voiceWaveIdle: Y2K_JELLY.muted,
  })
}

export function y2kJellyCssVars(): Record<string, string> {
  return {
    [Y2K_JELLY_PRESET_MARK]: '1',
    '--wx-chat-room-bg': Y2K_JELLY.bgTop,
    '--wx-y2k-jelly-pink': Y2K_JELLY.pink,
    '--wx-y2k-jelly-blue': Y2K_JELLY.blue,
    '--wx-y2k-jelly-ink': Y2K_JELLY.ink,
    '--wx-y2k-jelly-font': Y2K_JELLY.font,
    '--wx-text': Y2K_JELLY.ink,
    '--wx-text-muted': Y2K_JELLY.muted,
    '--wx-self-bubble-bg': Y2K_JELLY.selfFrom,
    '--wx-other-bubble-bg': Y2K_JELLY.otherBg,
    '--wx-self-bubble-text': Y2K_JELLY.white,
    '--wx-other-bubble-text': Y2K_JELLY.ink,
    '--wx-chat-input-bar-bg': Y2K_JELLY.glass,
    '--wx-chat-input-bar-border': Y2K_JELLY.pink,
    '--wx-input-bg': Y2K_JELLY.white,
    '--wx-plus-tile-bg': Y2K_JELLY.white,
    '--wx-plus-icon-color': Y2K_JELLY.pink,
    '--wx-plus-label-color': Y2K_JELLY.muted,
    '--wx-chat-font': Y2K_JELLY.font,
    ...y2kJellySpecialSkinOverrides(),
  }
}

export function Y2kJellyFontFaces() {
  return (
    <style>{`
      [data-wx-y2k-jelly-scope],
      [data-wx-y2k-jelly-scope] button,
      [data-wx-y2k-jelly-scope] input,
      [data-wx-y2k-jelly-scope] textarea,
      [data-wx-y2k-jelly-settings],
      [data-wx-y2k-jelly-settings] button,
      [data-wx-y2k-jelly-psyche],
      [data-wx-y2k-jelly-emoji],
      [data-wx-y2k-jelly-time] {
        font-family: ${Y2K_JELLY.font};
      }
      [data-wx-y2k-jelly-scope] .text-black,
      [data-wx-y2k-jelly-settings] .text-black {
        color: ${Y2K_JELLY.ink} !important;
      }
      [data-wx-y2k-jelly-composer] textarea::placeholder,
      [data-wx-y2k-jelly-composer] [data-placeholder]::before {
        color: ${Y2K_JELLY.muted};
        opacity: 0.75;
      }
      @keyframes wxY2kJellyTwinkle {
        0%, 100% { opacity: 0.35; transform: scale(0.92) rotate(0deg); }
        50% { opacity: 0.7; transform: scale(1.08) rotate(8deg); }
      }
      @keyframes wxY2kJellyTypingBean {
        0%, 70%, 100% { transform: translateY(0) scale(1); }
        35% { transform: translateY(-5px) scale(1.12); }
      }
      @keyframes wxY2kJellyHeartBeat {
        0%, 100% { transform: scale(1); }
        20% { transform: scale(1.22); }
        40% { transform: scale(0.96); }
        60% { transform: scale(1.16); }
      }
      @keyframes wxY2kJellySquish {
        0% { transform: scale(1, 1); }
        40% { transform: scale(1.12, 0.86); }
        100% { transform: scale(1, 1); }
      }
      @keyframes wxY2kJellyStarFly {
        0% { opacity: 0.95; transform: translate(-50%, -50%) scale(0.5); }
        100% { opacity: 0; transform: translate(calc(-50% + 14px), calc(-50% - 22px)) scale(1.2); }
      }
      .wx-y2k-jelly-press:active {
        animation: wxY2kJellySquish ${Y2K_JELLY.hoverMs}ms ${Y2K_JELLY.spring};
      }
      .wx-y2k-jelly-twinkle {
        animation: wxY2kJellyTwinkle 2.8s ease-in-out infinite;
      }
      .wx-y2k-jelly-typing-bean {
        animation: wxY2kJellyTypingBean ${Y2K_JELLY.typingPeriod}s ease-in-out infinite;
      }
      .wx-y2k-jelly-typing-bean:nth-child(2) { animation-delay: 0.15s; }
      .wx-y2k-jelly-typing-bean:nth-child(3) { animation-delay: 0.3s; }
      .wx-y2k-jelly-heart-beat {
        animation: wxY2kJellyHeartBeat 0.7s ease-in-out infinite;
      }
      ${decorativeSpecialBubbleCss('data-wx-y2k-jelly-scope', {
        radius: Y2K_JELLY.radius,
        pressMs: 120,
        cardShadow: Y2K_JELLY.shadowSoft,
        jellyHighlight: true,
      })}
      @keyframes wxY2kJellyPinPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(255,126,200,0.45); }
        70% { box-shadow: 0 0 0 10px rgba(255,126,200,0); }
      }
      [data-wx-y2k-jelly-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxY2kJellyPinPulse 1.6s ease-out infinite;
      }
      @keyframes wxY2kJellyGameBreath {
        0%, 100% { box-shadow: 0 0 0 0 rgba(255,126,200,0.3); }
        50% { box-shadow: 0 0 0 6px rgba(255,126,200,0.15); }
      }
      [data-wx-y2k-jelly-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        animation: wxY2kJellyGameBreath 2s ease-in-out infinite;
      }
      @keyframes wxY2kJellyPayBreath {
        0%, 100% { box-shadow: 0 0 0 0 rgba(255,126,200,0.35), inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -3px 6px rgba(255,126,200,0.18); }
        50% { box-shadow: 0 0 0 8px rgba(255,126,200,0.12), inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -3px 6px rgba(255,126,200,0.18); }
      }
      [data-wx-y2k-jelly-scope] [data-wx-y2k-pay="candy-wrapper"] [data-wx-special-card],
      [data-wx-y2k-jelly-scope] [data-wx-y2k-pay="sticker-card"] [data-wx-special-card] {
        animation: wxY2kJellyPayBreath 2.4s ease-in-out infinite;
      }
    `}</style>
  )
}

/** 四角星 / 爱心贴纸背景装饰 */
export function Y2kJellyRoomBackdrop() {
  const stickers = [
    { t: '✦', top: '8%', left: '6%', color: Y2K_JELLY.pink, delay: '0s', size: 18 },
    { t: '♡', top: '14%', right: '8%', color: Y2K_JELLY.blue, delay: '0.6s', size: 16 },
    { t: '★', bottom: '22%', left: '10%', color: Y2K_JELLY.yellow, delay: '1.1s', size: 14 },
    { t: '✦', bottom: '18%', right: '12%', color: Y2K_JELLY.pink, delay: '1.7s', size: 20 },
    { t: '♡', top: '42%', left: '4%', color: Y2K_JELLY.blue, delay: '0.9s', size: 12 },
    { t: '★', top: '58%', right: '5%', color: Y2K_JELLY.pink, delay: '1.4s', size: 13 },
  ] as const
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: y2kJellyBgGradient() }} />
      {stickers.map((s, i) => (
        <span
          key={i}
          className="wx-y2k-jelly-twinkle absolute"
          style={{
            top: 'top' in s ? s.top : undefined,
            bottom: 'bottom' in s ? s.bottom : undefined,
            left: 'left' in s ? s.left : undefined,
            right: 'right' in s ? s.right : undefined,
            color: s.color,
            fontSize: s.size,
            opacity: 0.5,
            animationDelay: s.delay,
            fontWeight: 700,
          }}
        >
          {s.t}
        </span>
      ))}
    </div>
  )
}

export function Y2kJellyCandyWave({ color = Y2K_JELLY.pink }: { color?: string }) {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[6px] w-full"
      viewBox="0 0 120 6"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0 3 Q10 0 20 3 T40 3 T60 3 T80 3 T100 3 T120 3 V6 H0 Z"
        fill={color}
        opacity={0.55}
      />
      <path
        d="M0 4 Q10 1.5 20 4 T40 4 T60 4 T80 4 T100 4 T120 4"
        fill="none"
        stroke={Y2K_JELLY.blue}
        strokeWidth="1.2"
        opacity={0.7}
      />
    </svg>
  )
}

export function formatY2kJellyTimeLabel(ms?: number): string {
  const d = ms != null && Number.isFinite(ms) ? new Date(ms) : new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function Y2kJellyMsgMeta({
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
      className={`mt-1 flex items-center gap-1 ${align === 'right' ? 'justify-end' : 'justify-start'}`}
      style={y2kJellyMetaStyle({ fontSize: 11 })}
    >
      {readLabel ? (
        <span aria-hidden style={{ color: Y2K_JELLY.pink, fontSize: 12 }}>
          {readLabel}
        </span>
      ) : null}
      <span>{timeLabel}</span>
    </div>
  )
}

/** 气泡内引用：己方/对方同一套果冻条，仅配色随气泡底反色 */
export function Y2kJellyQuoteBlock({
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
  const accent = isSelf ? 'rgba(255,255,255,0.9)' : Y2K_JELLY.pink
  const muted = isSelf ? 'rgba(255,255,255,0.78)' : Y2K_JELLY.muted
  const bg = isSelf ? 'rgba(255,255,255,0.2)' : 'rgba(255,126,200,0.1)'
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...y2kJellyFontStyle({ fontSize: 12, fontWeight: 600, color: muted, lineHeight: 1.4 }),
        background: bg,
        borderLeft: `3px solid ${accent}`,
        borderRadius: '0 12px 12px 0',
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

export function Y2kJellyTranslateToggle({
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
      className="wx-y2k-jelly-press inline-flex items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...y2kJellyMetaStyle({
          fontSize: 10,
          color: open ? Y2K_JELLY.pink : Y2K_JELLY.blue,
          opacity: open ? 1 : 0.45,
          textDecoration: open ? 'underline' : 'none',
        }),
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}

export function Y2kJellyTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full break-words px-2.5 py-1.5"
      style={{
        ...y2kJellyFontStyle({ fontSize: 14 }),
        ...y2kJellySurface('#FFF8FC', {
          border: 'rgba(255,126,200,0.35)',
          radius: 14,
        }),
        borderLeft: `3px solid transparent`,
        borderImage: `linear-gradient(180deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue}) 1`,
      }}
    >
      {trimmed}
    </div>
  )
}

export function Y2kJellyOnOffToggle({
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
      className="wx-y2k-jelly-press relative inline-flex h-7 w-12 items-center disabled:opacity-50"
      style={{
        background: on ? Y2K_JELLY.pink : Y2K_JELLY.trackRest,
        borderRadius: Y2K_JELLY.pillRadius,
        boxShadow: 'inset 0 -2px 4px rgba(255,126,200,0.2), inset 0 1px 0 rgba(255,255,255,0.5)',
      }}
    >
      <span
        className="absolute h-5 w-5 rounded-full"
        style={{
          left: on ? 26 : 4,
          background: Y2K_JELLY.white,
          boxShadow: Y2K_JELLY.shadowPink,
          backgroundImage: Y2K_JELLY.jellyHighlight,
          transition: `left ${Y2K_JELLY.hoverMs}ms ${Y2K_JELLY.spring}`,
        }}
      />
    </button>
  )
}

export function Y2kJellySectionTitle({ title }: { title: string }) {
  return (
    <div
      className="px-4 py-2"
      style={y2kJellyMetaStyle({
        fontSize: 12,
        fontWeight: 700,
        color: Y2K_JELLY.pink,
      })}
    >
      ✦ {title}
    </div>
  )
}

export function Y2kJellyChevron() {
  return (
    <span aria-hidden style={{ ...y2kJellyMetaStyle({ fontSize: 14, color: Y2K_JELLY.pink }) }}>
      ›
    </span>
  )
}

export function Y2kJellyRangeTrack({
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
        style={{ background: Y2K_JELLY.trackRest, height: 4 }}
      />
      <div
        className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full"
        style={{ width: `${pct * 100}%`, background: Y2K_JELLY.pink, height: 4 }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 11px)`,
          background: Y2K_JELLY.white,
          backgroundImage: Y2K_JELLY.jellyHighlight,
          boxShadow: Y2K_JELLY.shadowPink,
          border: `1.5px solid ${Y2K_JELLY.pink}`,
          transform: `translateY(-50%) scale(${dragging ? 1.1 : 1})`,
          transition: `transform ${Y2K_JELLY.hoverMs}ms ${Y2K_JELLY.spring}`,
        }}
      />
    </div>
  )
}

export function Y2kJellySolidButton({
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
      className={`wx-y2k-jelly-press px-4 py-2 disabled:opacity-50 ${className}`}
      style={{
        ...y2kJellyFontStyle({
          fontSize: 13,
          fontWeight: 700,
          color: primary ? Y2K_JELLY.white : Y2K_JELLY.ink,
        }),
        ...y2kJellySurface(
          primary ? y2kJellySelfBubbleBg() : Y2K_JELLY.white,
          {
            border: primary ? undefined : Y2K_JELLY.pink,
            radius: Y2K_JELLY.pillRadius,
            extraShadow: primary ? Y2K_JELLY.shadowPink : Y2K_JELLY.shadowSoft,
          },
        ),
      }}
    >
      {children}
    </button>
  )
}

export function Y2kJellyMenuEntryRow({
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
      className="wx-y2k-jelly-press flex w-full flex-col items-center gap-1.5 px-1 py-2"
      style={{
        animation: `wxY2kJellySquish ${Y2K_JELLY.panelMs}ms ${Y2K_JELLY.spring} ${index * 40}ms both`,
      }}
    >
      <span
        className="flex h-12 w-12 items-center justify-center text-[20px]"
        style={y2kJellySurface(Y2K_JELLY.white, {
          border: 'rgba(255,126,200,0.35)',
          radius: 16,
        })}
      >
        {icon}
      </span>
      <span style={y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.ink })}>{label}</span>
    </button>
  )
}

export function Y2kJellyIconBtn({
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
      className={`wx-y2k-jelly-press flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-50 ${className}`}
      style={{
        ...y2kJellySurface(active ? 'rgba(255,126,200,0.2)' : Y2K_JELLY.white, {
          border: active ? Y2K_JELLY.pink : 'rgba(255,126,200,0.28)',
          radius: Y2K_JELLY.pillRadius,
          extraShadow: 'none',
        }),
        color: Y2K_JELLY.pink,
      }}
    >
      {children}
    </button>
  )
}

export function Y2kJellySendBtn({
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
      className="wx-y2k-jelly-press relative flex shrink-0 items-center justify-center disabled:opacity-45"
      style={{
        width: Y2K_JELLY.sendBtn,
        height: Y2K_JELLY.sendBtn,
        ...y2kJellySurface(y2kJellySelfBubbleBg(), {
          radius: Y2K_JELLY.pillRadius,
          extraShadow: Y2K_JELLY.shadowPink,
        }),
        color: Y2K_JELLY.white,
        fontSize: 16,
        transform: bursting ? 'scale(0.88)' : 'scale(1)',
        transition: `transform ${Y2K_JELLY.sendMs}ms ${Y2K_JELLY.spring}`,
      }}
    >
      <span aria-hidden style={{ lineHeight: 1 }}>
        ♥↗
      </span>
      {bursting ? (
        <span
          className="pointer-events-none absolute"
          aria-hidden
          style={{
            left: '50%',
            top: '30%',
            fontSize: 12,
            color: Y2K_JELLY.yellow,
            animation: `wxY2kJellyStarFly ${Y2K_JELLY.sendMs}ms ${Y2K_JELLY.spring} both`,
          }}
        >
          ★
        </span>
      ) : null}
    </button>
  )
}

export function Y2kJellyBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 5.5 8.5 12 15 18.5"
        stroke={Y2K_JELLY.pink}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Y2kJellyHourglassIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 3h10M7 21h10M8 3c0 4 3 5.5 4 7s4 3 4 7M16 3c0 4-3 5.5-4 7s-4 3-4 7"
        stroke={Y2K_JELLY.pink}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Y2kJellyHeartIcon({ alert = false }: { alert?: boolean }) {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20s-7-4.4-9.2-8.2C1.2 9 2.4 6 5.2 5.2 7 4.7 9 5.5 12 8c3-2.5 5-3.3 6.8-2.8 2.8.8 4 3.8 2.4 6.6C19 15.6 12 20 12 20Z"
        fill={alert ? '#FF4D6D' : Y2K_JELLY.pink}
        stroke={alert ? '#FF4D6D' : Y2K_JELLY.pink}
        strokeWidth={1.2}
      />
    </svg>
  )
}

export function Y2kJellyCandyDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      <span className="h-2 w-2 rounded-full" style={{ background: Y2K_JELLY.pink }} />
      <span className="h-2 w-2 rounded-full" style={{ background: Y2K_JELLY.blue }} />
      <span className="h-2 w-2 rounded-full" style={{ background: Y2K_JELLY.yellow }} />
    </span>
  )
}

export function Y2kJellySegmented({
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
        borderRadius: Y2K_JELLY.pillRadius,
        border: `1px solid rgba(255,126,200,0.28)`,
      }}
    >
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="wx-y2k-jelly-press border-0 px-3 py-1.5"
            style={y2kJellyFontStyle({
              fontSize: 13,
              color: on ? Y2K_JELLY.pink : Y2K_JELLY.muted,
              background: on ? Y2K_JELLY.white : 'transparent',
              borderRadius: Y2K_JELLY.pillRadius,
              boxShadow: on ? Y2K_JELLY.shadowPink : 'none',
              transition: `background ${Y2K_JELLY.translateMs}ms ${Y2K_JELLY.spring}, color ${Y2K_JELLY.translateMs}ms ease-out`,
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
