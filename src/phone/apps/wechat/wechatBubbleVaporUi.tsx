import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 蒸汽波霓虹 · 色板与动效（等宽字体，零外部加载） */
export const VAPOR = {
  bgTop: '#1A0B2E',
  bgBottom: '#0D0618',
  bg: '#0D0618',
  page: '#2A1548',
  ink: '#F0E6FF',
  muted: 'rgba(240,230,255,0.55)',
  pink: '#FF6EC7',
  cyan: '#00F0FF',
  bubbleOther: '#2A1548',
  bubbleSelf: '#1A0B2E',
  glass: 'rgba(13,6,24,0.85)',
  dim: 'rgba(0,0,0,0.55)',
  softCyan: 'rgba(0,240,255,0.35)',
  softPink: 'rgba(255,110,199,0.35)',
  track: '#1A0B2E',
  radius: 4,
  panelRadius: 4,
  pillRadius: 999,
  headerH: 56,
  inputH: 60,
  composerH: 40,
  sendBtn: 36,
  avatar: 46,
  bodySize: 14,
  bodyLh: 1.7,
  metaSize: 11,
  captionSize: 10,
  enterMs: 200,
  hoverMs: 200,
  panelMs: 280,
  shutterMs: 220,
  sendMs: 320,
  readMs: 280,
  typingPeriod: 1.1,
  msgStaggerMs: 50,
  plusMenuExtraPx: 56,
  glowPink: '0 0 12px rgba(255,110,199,0.65)',
  glowCyan: '0 0 12px rgba(0,240,255,0.65)',
  glowPinkSoft: '0 0 8px rgba(255,110,199,0.4)',
  glowCyanSoft: '0 0 8px rgba(0,240,255,0.4)',
  font: '"SF Mono", "JetBrains Mono", "Courier New", "PingFang SC", "Microsoft YaHei", monospace',
} as const

export const VAPOR_PRESET_MARK = '--wx-vapor-preset'

export function isVaporPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'vapor' || bubble?.messengerBubbleStyle === 'vapor') {
    return true
  }
  return (theme.chatSkinOverrides?.[VAPOR_PRESET_MARK] ?? '').trim() === '1'
}

export const VAPOR_ENTER_TRANSITION = {
  duration: VAPOR.enterMs / 1000,
  ease: 'linear' as const,
}

export const VAPOR_ENTER_INITIAL = {
  opacity: 0,
  x: -2,
}

export const VAPOR_ENTER_ANIMATE = {
  opacity: 1,
  x: 0,
}

export function vaporFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: VAPOR.font,
    fontSize: VAPOR.bodySize,
    lineHeight: VAPOR.bodyLh,
    letterSpacing: 0,
    color: VAPOR.ink,
    ...extra,
  }
}

export function vaporMetaStyle(extra?: CSSProperties): CSSProperties {
  return vaporFontStyle({
    fontSize: VAPOR.metaSize,
    color: VAPOR.muted,
    lineHeight: 1.4,
    ...extra,
  })
}

export function vaporDecoEnStyle(extra?: CSSProperties): CSSProperties {
  return vaporFontStyle({
    fontSize: VAPOR.captionSize,
    letterSpacing: '0.28em',
    textTransform: 'uppercase',
    color: VAPOR.cyan,
    textShadow: `0 0 8px ${VAPOR.cyan}`,
    ...extra,
  })
}

export function vaporRgbTextShadow(base = VAPOR.ink): string {
  return `1px 0 0 rgba(255,110,199,0.45), -1px 0 0 rgba(0,240,255,0.4), 0 0 0 ${base}`
}

export function vaporBgGradient(): string {
  return `linear-gradient(180deg, ${VAPOR.bgTop} 0%, ${VAPOR.bgBottom} 100%)`
}

export function vaporSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: VAPOR.pink,
    rpBg: VAPOR.pink,
    rpBorder: VAPOR.cyan,
    rpText: '#0D0618',
    rpTag: 'rgba(13,6,24,0.7)',
    surface: VAPOR.page,
    ink: VAPOR.ink,
    muted: VAPOR.muted,
    tfPending: VAPOR.cyan,
    voiceSelfBg: VAPOR.bubbleSelf,
    voiceOtherBg: VAPOR.bubbleOther,
    voiceWaveActive: VAPOR.cyan,
  })
}

export function vaporCssVars(): Record<string, string> {
  return {
    [VAPOR_PRESET_MARK]: '1',
    '--wx-chat-room-bg': VAPOR.bgBottom,
    '--wx-vapor-pink': VAPOR.pink,
    '--wx-vapor-cyan': VAPOR.cyan,
    '--wx-vapor-ink': VAPOR.ink,
    '--wx-vapor-font': VAPOR.font,
    '--wx-text': VAPOR.ink,
    '--wx-text-muted': VAPOR.muted,
    '--wx-self-bubble-bg': VAPOR.bubbleSelf,
    '--wx-other-bubble-bg': VAPOR.bubbleOther,
    '--wx-self-bubble-text': VAPOR.ink,
    '--wx-other-bubble-text': VAPOR.ink,
    '--wx-chat-input-bar-bg': VAPOR.glass,
    '--wx-chat-input-bar-border': VAPOR.cyan,
    '--wx-input-bg': VAPOR.bg,
    '--wx-plus-tile-bg': VAPOR.page,
    '--wx-plus-icon-color': VAPOR.cyan,
    '--wx-plus-label-color': VAPOR.muted,
    '--wx-chat-font': VAPOR.font,
    ...vaporSpecialSkinOverrides(),
  }
}

export function VaporFontFaces() {
  return (
    <style>{`
      @keyframes wxVaporTypingDot {
        0%, 70%, 100% { opacity: 0.25; box-shadow: none; }
        35% { opacity: 1; box-shadow: 0 0 10px ${VAPOR.cyan}; }
      }
      @keyframes wxVaporMicBreathe {
        0%, 100% { opacity: 1; box-shadow: 0 0 8px ${VAPOR.pink}; }
        50% { opacity: 0.45; box-shadow: 0 0 18px ${VAPOR.pink}; }
      }
      @keyframes wxVaporAlertFlash {
        0%, 100% { opacity: 1; filter: none; }
        40% { opacity: 0.35; filter: hue-rotate(20deg); }
      }
      @keyframes wxVaporGlitch {
        0% { opacity: 0; transform: translate(-2px, 1px); text-shadow: 2px 0 ${VAPOR.pink}, -2px 0 ${VAPOR.cyan}; }
        40% { opacity: 1; transform: translate(2px, -1px); }
        70% { opacity: 0.85; transform: translate(-1px, 0); }
        100% { opacity: 1; transform: none; text-shadow: none; }
      }
      @keyframes wxVaporShutter {
        0% { opacity: 0; background: #fff; filter: none; }
        25% { opacity: 0.85; filter: hue-rotate(90deg) saturate(2); }
        55% { opacity: 0.4; transform: translate(2px, -1px); }
        100% { opacity: 0; background: transparent; }
      }
      @keyframes wxVaporSendBurst {
        0% { box-shadow: 0 0 0 0 rgba(255,110,199,0.8); }
        100% { box-shadow: 0 0 28px 10px rgba(255,110,199,0); }
      }
      @keyframes wxVaporGridScroll {
        0% { background-position: 50% 0; }
        100% { background-position: 50% 80px; }
      }
      @keyframes wxVaporCursorBlink {
        0%, 49% { opacity: 1; }
        50%, 100% { opacity: 0; }
      }
      @keyframes wxVaporRgbHover {
        0%, 100% { text-shadow: none; transform: none; }
        30% { text-shadow: 2px 0 ${VAPOR.pink}, -2px 0 ${VAPOR.cyan}; transform: translate(1px, 0); }
        60% { text-shadow: -1px 0 ${VAPOR.pink}, 1px 0 ${VAPOR.cyan}; transform: translate(-1px, 0); }
      }
      .wx-vapor-mic-breathe {
        animation: wxVaporMicBreathe ${VAPOR.typingPeriod}s ease-in-out infinite;
      }
      .wx-vapor-alert {
        animation: wxVaporAlertFlash 0.45s steps(2) infinite;
        color: ${VAPOR.pink} !important;
      }
      .wx-vapor-glitch-hover:hover {
        animation: wxVaporRgbHover 0.35s steps(2);
      }
      .wx-vapor-scope {
        font-family: ${VAPOR.font};
        color: ${VAPOR.ink};
      }
    `}</style>
  )
}

/** 透视网格地平线背景层 */
export function VaporRoomBackdrop({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div
        className="absolute inset-0"
        style={{ backgroundImage: vaporBgGradient(), backgroundColor: VAPOR.bgBottom }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[55%]"
        style={{
          backgroundImage: `
            linear-gradient(transparent 0%, rgba(255,110,199,0.08) 100%),
            linear-gradient(90deg, rgba(0,240,255,0.15) 1px, transparent 1px),
            linear-gradient(rgba(0,240,255,0.12) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 40px 40px, 40px 40px',
          transform: 'perspective(420px) rotateX(58deg)',
          transformOrigin: '50% 100%',
          animation: 'wxVaporGridScroll 8s linear infinite',
          opacity: 0.55,
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 35%, #000 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 35%, #000 100%)',
        }}
      />
      <span
        className="absolute"
        style={{
          top: '18%',
          left: '12%',
          width: 48,
          height: 48,
          border: `1px solid ${VAPOR.pink}`,
          boxShadow: VAPOR.glowPinkSoft,
          opacity: 0.35,
          transform: 'rotate(18deg)',
        }}
      />
      <span
        className="absolute"
        style={{
          top: '28%',
          right: '10%',
          width: 0,
          height: 0,
          borderLeft: '18px solid transparent',
          borderRight: '18px solid transparent',
          borderBottom: `28px solid ${VAPOR.cyan}`,
          filter: `drop-shadow(0 0 8px ${VAPOR.cyan})`,
          opacity: 0.28,
        }}
      />
      <span
        className="absolute rounded-full"
        style={{
          bottom: '38%',
          left: '70%',
          width: 20,
          height: 20,
          border: `1px solid ${VAPOR.cyan}`,
          boxShadow: VAPOR.glowCyanSoft,
          opacity: 0.4,
        }}
      />
    </div>
  )
}

export function VaporIconBtn({
  children,
  onClick,
  label,
  color = VAPOR.cyan,
  className = '',
  disabled = false,
  glow = false,
}: {
  children: ReactNode
  onClick?: () => void
  label: string
  color?: string
  className?: string
  disabled?: boolean
  glow?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-10 w-10 shrink-0 items-center justify-center border-0 bg-transparent active:opacity-70 disabled:opacity-35 ${className}`}
      style={{
        color,
        boxShadow: glow ? `0 0 12px ${color}` : 'none',
        transition: `box-shadow ${VAPOR.hoverMs}ms ease-out, opacity ${VAPOR.hoverMs}ms ease-out`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = `0 0 14px ${color}`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = glow ? `0 0 12px ${color}` : 'none'
      }}
    >
      {children}
    </button>
  )
}

export function VaporOnOffToggle({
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
      className="relative h-7 w-12 shrink-0 border-0 p-0 disabled:opacity-40"
      style={{
        borderRadius: VAPOR.radius,
        background: on ? 'rgba(255,110,199,0.25)' : VAPOR.track,
        border: `1px solid ${on ? VAPOR.pink : VAPOR.softCyan}`,
        boxShadow: on ? VAPOR.glowPinkSoft : 'none',
        transition: `background ${VAPOR.panelMs}ms ease-out, box-shadow ${VAPOR.panelMs}ms ease-out`,
      }}
    >
      <span
        className="absolute top-0.5 size-5"
        style={{
          left: on ? 22 : 2,
          borderRadius: 2,
          background: on ? VAPOR.pink : VAPOR.ink,
          boxShadow: on ? VAPOR.glowPink : 'none',
          transition: `left ${VAPOR.panelMs}ms ease-out`,
        }}
        aria-hidden
      />
    </button>
  )
}

export function VaporChevron() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M9 5l7 7-7 7"
        stroke={VAPOR.cyan}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function VaporSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="mx-4 mt-5 mb-1">
      {en ? <p style={vaporDecoEnStyle()}>{en}</p> : null}
      <p style={vaporMetaStyle({ marginTop: en ? 2 : 0, color: VAPOR.ink })}>{title}</p>
    </div>
  )
}

export function VaporTextButton({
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
      className={`disabled:opacity-40 ${className}`}
      style={vaporFontStyle({
        fontSize: 12,
        letterSpacing: '0.08em',
        color: primary ? VAPOR.pink : VAPOR.cyan,
        background: 'transparent',
        border: `1px solid ${primary ? VAPOR.pink : VAPOR.cyan}`,
        borderRadius: VAPOR.radius,
        padding: '10px 14px',
        width: '100%',
        textAlign: 'center',
        boxShadow: primary ? VAPOR.glowPinkSoft : VAPOR.glowCyanSoft,
        transition: `box-shadow ${VAPOR.hoverMs}ms ease-out`,
      })}
      onMouseDown={(e) => {
        if (primary) e.currentTarget.style.animation = `wxVaporSendBurst ${VAPOR.sendMs}ms ease-out`
      }}
      onAnimationEnd={(e) => {
        e.currentTarget.style.animation = ''
      }}
    >
      {children}
    </button>
  )
}

export function VaporMenuEntryRow({
  label,
  icon,
  onClick,
  disabled = false,
}: {
  label: string
  icon?: ReactNode
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 border-0 bg-transparent p-2 active:opacity-60 disabled:opacity-35"
    >
      <span
        className="flex size-11 items-center justify-center"
        style={{
          color: VAPOR.cyan,
          borderRadius: VAPOR.radius,
          background: VAPOR.page,
          border: `1px solid ${VAPOR.cyan}`,
          boxShadow: 'none',
          transition: `box-shadow ${VAPOR.hoverMs}ms ease-out`,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = VAPOR.glowCyan
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        {icon}
      </span>
      <span style={vaporMetaStyle({ fontSize: 11, textAlign: 'center' })}>{label}</span>
    </button>
  )
}

export function VaporTranslateToggle({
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
      className="shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={vaporMetaStyle({
        fontSize: 9,
        letterSpacing: '0.14em',
        color: open ? VAPOR.pink : VAPOR.cyan,
        opacity: open ? 1 : 0.45,
        textShadow: open ? VAPOR.glowCyanSoft : 'none',
        transition: `opacity ${VAPOR.hoverMs}ms ease-out, text-shadow ${VAPOR.hoverMs}ms ease-out`,
        marginLeft: 4,
      })}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.45'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? 'CLOSE' : 'TR'}
    </button>
  )
}

export function VaporTranslationPanel({ text }: { text: string }) {
  return (
    <div
      className="relative mt-1.5 pl-2.5 pr-1"
      style={{
        borderLeft: `2px solid ${VAPOR.pink}`,
        animation: `wxVaporGlitch ${VAPOR.enterMs}ms steps(2)`,
      }}
    >
      <p
        style={vaporFontStyle({
          fontSize: 13,
          color: VAPOR.ink,
          textShadow: vaporRgbTextShadow(),
        })}
      >
        {text}
      </p>
    </div>
  )
}

export function VaporSegmented({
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
      className="inline-flex flex-wrap gap-1 p-0.5"
      style={{
        background: VAPOR.track,
        borderRadius: VAPOR.radius,
        border: `1px solid ${VAPOR.softCyan}`,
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
            style={vaporFontStyle({
              fontSize: 12,
              color: on ? VAPOR.pink : VAPOR.muted,
              background: 'transparent',
              borderRadius: VAPOR.radius,
              border: on ? `1px solid ${VAPOR.pink}` : '1px solid transparent',
              boxShadow: on ? VAPOR.glowPinkSoft : 'none',
              transition: `box-shadow ${VAPOR.panelMs}ms ease-out, color ${VAPOR.panelMs}ms ease-out`,
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function VaporRangeTrack({
  value,
  min,
  max,
}: {
  value: number
  min: number
  max: number
}) {
  const pct = max <= min ? 0 : Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/2 h-4 -translate-y-1/2" aria-hidden>
      <div
        className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2"
        style={{ background: VAPOR.page, borderRadius: 1 }}
      />
      <div
        className="absolute left-0 top-1/2 h-1 -translate-y-1/2"
        style={{
          width: `${pct}%`,
          borderRadius: 1,
          background: `linear-gradient(90deg, ${VAPOR.pink}, ${VAPOR.cyan})`,
          boxShadow: VAPOR.glowPinkSoft,
        }}
      />
    </div>
  )
}

export function formatVaporTimeLabel(ms: number): string {
  const d = new Date(ms)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  const s = String(d.getSeconds()).padStart(2, '0')
  return `${h}:${m}:${s}`
}

/** 气泡内引用：己方粉霓虹 / 对方青霓虹竖线，两侧同结构 */
export function VaporQuoteBlock({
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
  const accent = isSelf ? VAPOR.pink : VAPOR.cyan
  const muted = isSelf ? 'rgba(255,255,255,0.78)' : VAPOR.muted
  const bg = isSelf ? 'rgba(255,255,255,0.12)' : 'rgba(0,255,255,0.08)'
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...vaporFontStyle({ fontSize: 12, color: muted, lineHeight: 1.4 }),
        background: bg,
        borderLeft: `2px solid ${accent}`,
        boxShadow: isSelf ? VAPOR.glowPinkSoft : VAPOR.glowCyanSoft,
        borderRadius: '0 10px 10px 0',
        padding: '6px 10px',
      }}
    >
      <span className="block truncate" style={{ color: accent, letterSpacing: '0.04em' }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function VaporMsgMeta({
  timeLabel,
  readLabel,
  align = 'left',
}: {
  timeLabel: string
  readLabel?: string
  align?: 'left' | 'right'
}) {
  return (
    <p
      className="mb-1 flex items-center gap-2"
      style={{
        ...vaporMetaStyle({ fontSize: 10, letterSpacing: '0.08em' }),
        justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        textAlign: align,
      }}
    >
      <span style={{ color: VAPOR.muted }}>{timeLabel}</span>
      {readLabel ? (
        <span
          style={{
            color: VAPOR.cyan,
            textShadow: `0 0 8px ${VAPOR.cyan}`,
            opacity: 1,
            animation: `wxVaporGlitch ${VAPOR.readMs}ms steps(2)`,
          }}
        >
          {readLabel}
        </span>
      ) : null}
    </p>
  )
}

/** 全宽霓虹横幅（约每 10 条插一条） */
export function VaporNostalgiaBanner({ label = 'N O S T A L G I A' }: { label?: string }) {
  return (
    <div className="my-3 flex w-full items-center justify-center px-4" aria-hidden>
      <div
        className="w-full py-1.5 text-center"
        style={{
          borderTop: `1px solid ${VAPOR.pink}`,
          borderBottom: `1px solid ${VAPOR.cyan}`,
          boxShadow: `${VAPOR.glowPinkSoft}, inset 0 0 12px rgba(255,110,199,0.12)`,
          background: 'rgba(42,21,72,0.55)',
        }}
      >
        <span style={vaporDecoEnStyle({ fontSize: 11, color: VAPOR.pink })}>{label}</span>
      </div>
    </div>
  )
}

export function VaporBackArrow() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 5l-7 7 7 7"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function VaporVhsClockIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="12" rx="1" stroke="currentColor" strokeWidth={1.5} />
      <path d="M7 10h4M7 14h2M14 10h3M14 14h3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  )
}

export function VaporHeartIcon({ alert = false }: { alert?: boolean }) {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={alert ? 'wx-vapor-alert' : undefined}
    >
      <path
        d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function VaporMenuLines() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 7h14M5 12h14M5 17h14" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  )
}
