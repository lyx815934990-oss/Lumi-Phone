import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 奶油玫瑰金 · 乙女风色板与动效（系统字体为主，按钮无衬线） */
export const OTOME = {
  bgTop: '#FDF6F0',
  bgBottom: '#F7EEF6',
  bg: '#FDF6F0',
  page: '#FFFFFF',
  ink: '#4A3B3C',
  muted: '#A89A96',
  accent: '#B76E79',
  champagne: '#D4B483',
  fog: '#9B8AA6',
  berry: '#B5495A',
  icon: '#B08A85',
  softPink: '#F2DFE0',
  softStroke: '#E8CFCB',
  white: '#FFFFFF',
  selfFrom: '#C98A8F',
  selfTo: '#B76E79',
  composerFill: 'rgba(183,110,121,0.06)',
  translateFill: 'rgba(183,110,121,0.08)',
  glass: 'rgba(255,255,255,0.8)',
  dim: 'rgba(74,59,60,0.3)',
  radius: 16,
  panelRadius: 20,
  pillRadius: 22,
  headerH: 56,
  inputH: 60,
  composerH: 40,
  sendBtn: 36,
  avatar: 48,
  bodySize: 15,
  bodyLh: 1.75,
  metaSize: 12,
  captionSize: 11,
  enterMs: 350,
  hoverMs: 200,
  panelMs: 300,
  shutterMs: 200,
  sendMs: 280,
  readMs: 300,
  typingPeriod: 1.2,
  msgStaggerMs: 60,
  plusMenuExtraPx: 56,
  shadow: '0 2px 16px rgba(183,110,121,0.08)',
  spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
  /** 可选正文楷体（仅气泡正文，按钮仍用无衬线） */
  bodySerif: '"LXGW WenKai", "霞鹜文楷", "Songti SC", serif',
} as const

export const OTOME_PRESET_MARK = '--wx-otome-preset'

export const OTOME_WENKAI_CSS_HREF =
  'https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/style.css'

export function isOtomePresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'otome' || bubble?.messengerBubbleStyle === 'otome') {
    return true
  }
  return (theme.chatSkinOverrides?.[OTOME_PRESET_MARK] ?? '').trim() === '1'
}

export const OTOME_ENTER_TRANSITION = {
  duration: OTOME.enterMs / 1000,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
}

export const OTOME_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
}

export const OTOME_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function otomeFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: OTOME.font,
    fontSize: OTOME.bodySize,
    lineHeight: OTOME.bodyLh,
    letterSpacing: 0,
    color: OTOME.ink,
    ...extra,
  }
}

export function otomeMetaStyle(extra?: CSSProperties): CSSProperties {
  return otomeFontStyle({
    fontSize: OTOME.metaSize,
    color: OTOME.muted,
    lineHeight: 1.5,
    ...extra,
  })
}

export function otomeBodySerifStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: OTOME.bodySerif,
    fontSize: OTOME.bodySize,
    lineHeight: OTOME.bodyLh,
    color: OTOME.ink,
    ...extra,
  }
}

export function otomeBgGradient(): string {
  return `linear-gradient(180deg, ${OTOME.bgTop} 0%, ${OTOME.bgBottom} 100%)`
}

export function otomeSelfBubbleBg(): string {
  return `linear-gradient(135deg, ${OTOME.selfFrom} 0%, ${OTOME.selfTo} 100%)`
}

export function otomeSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: OTOME.accent,
    rpBg: OTOME.berry,
    rpBorder: OTOME.softStroke,
    rpText: OTOME.white,
    rpTag: 'rgba(255,255,255,0.8)',
    surface: OTOME.white,
    ink: OTOME.ink,
    muted: OTOME.muted,
    tfPending: OTOME.champagne,
    voiceSelfBg: OTOME.selfTo,
    voiceOtherBg: OTOME.softPink,
  })
}

export function otomeCssVars(): Record<string, string> {
  return {
    [OTOME_PRESET_MARK]: '1',
    '--wx-chat-room-bg': OTOME.bgTop,
    '--wx-otome-accent': OTOME.accent,
    '--wx-otome-ink': OTOME.ink,
    '--wx-otome-muted': OTOME.muted,
    '--wx-otome-soft': OTOME.softPink,
    '--wx-otome-font': OTOME.font,
    '--wx-text': OTOME.ink,
    '--wx-text-muted': OTOME.muted,
    '--wx-self-bubble-bg': OTOME.selfTo,
    '--wx-other-bubble-bg': OTOME.white,
    '--wx-self-bubble-text': OTOME.white,
    '--wx-other-bubble-text': OTOME.ink,
    '--wx-chat-input-bar-bg': OTOME.glass,
    '--wx-chat-input-bar-border': OTOME.accent,
    '--wx-input-bg': OTOME.composerFill,
    '--wx-plus-tile-bg': OTOME.page,
    '--wx-plus-icon-color': OTOME.icon,
    '--wx-plus-label-color': OTOME.muted,
    '--wx-chat-font': OTOME.font,
    ...otomeSpecialSkinOverrides(),
  }
}

export function OtomeFontFaces() {
  return (
    <>
      <link rel="stylesheet" href={OTOME_WENKAI_CSS_HREF} />
      <style>{`
        @keyframes wxOtomeTypingDot {
          0%, 80%, 100% { opacity: 0.35; transform: translateY(0); }
          40% { opacity: 1; transform: translateY(-2px); }
        }
        @keyframes wxOtomeMicBreathe {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        @keyframes wxOtomePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.55; }
        }
        @keyframes wxOtomeShutter {
          0% { opacity: 0; background: ${OTOME.accent}; }
          20% { opacity: 0.55; }
          100% { opacity: 0; background: transparent; }
        }
        @keyframes wxOtomeSpark {
          0% { opacity: 0.9; transform: scale(0.4) translate(0, 0); }
          100% { opacity: 0; transform: scale(1) translate(var(--dx), var(--dy)); }
        }
        .wx-otome-mic-breathe {
          animation: wxOtomeMicBreathe ${OTOME.typingPeriod}s ease-in-out infinite;
        }
        .wx-otome-pulse {
          animation: wxOtomePulse 1.4s ease-in-out infinite;
        }
      `}</style>
    </>
  )
}

export function OtomeIconBtn({
  children,
  onClick,
  label,
  color = OTOME.icon,
  className = '',
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  label: string
  color?: string
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-10 w-10 shrink-0 items-center justify-center border-0 bg-transparent active:opacity-60 disabled:opacity-35 ${className}`}
      style={{ color, transition: `transform ${OTOME.hoverMs}ms ${OTOME.spring}, opacity ${OTOME.hoverMs}ms ease-out` }}
    >
      {children}
    </button>
  )
}

export function OtomeOnOffToggle({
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
        borderRadius: 999,
        background: on ? OTOME.accent : OTOME.softPink,
        boxShadow: OTOME.shadow,
        transition: `background ${OTOME.panelMs}ms ${OTOME.spring}`,
      }}
    >
      <span
        className="absolute top-0.5 size-6 rounded-full bg-white"
        style={{
          left: on ? 22 : 2,
          boxShadow: OTOME.shadow,
          transition: `left ${OTOME.panelMs}ms ${OTOME.spring}`,
        }}
        aria-hidden
      />
    </button>
  )
}

export function OtomeChevron() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M9 5l7 7-7 7"
        stroke={OTOME.muted}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function OtomeSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="mx-4 mt-5 mb-1">
      {en ? (
        <p style={otomeMetaStyle({ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase' })}>
          {en}
        </p>
      ) : null}
      <p style={otomeMetaStyle({ marginTop: en ? 2 : 0 })}>{title}</p>
    </div>
  )
}

export function OtomeTextButton({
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
      style={otomeFontStyle({
        fontSize: 13,
        color: primary ? OTOME.white : OTOME.ink,
        background: primary ? OTOME.accent : 'rgba(183,110,121,0.08)',
        border: primary ? 'none' : `1px solid ${OTOME.softPink}`,
        borderRadius: 999,
        padding: '10px 14px',
        width: '100%',
        textAlign: 'center',
        boxShadow: primary ? OTOME.shadow : 'none',
        transition: `transform ${OTOME.hoverMs}ms ${OTOME.spring}, opacity ${OTOME.hoverMs}ms ease-out`,
      })}
    >
      {children}
    </button>
  )
}

export function OtomeMenuEntryRow({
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
          color: OTOME.icon,
          borderRadius: OTOME.radius,
          background: OTOME.page,
          border: `1px solid ${OTOME.softPink}`,
          boxShadow: OTOME.shadow,
        }}
      >
        {icon}
      </span>
      <span style={otomeMetaStyle({ fontSize: 12, textAlign: 'center' })}>{label}</span>
    </button>
  )
}

export function OtomeTranslateToggle({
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
      style={otomeMetaStyle({
        fontSize: 10,
        color: open ? OTOME.accent : OTOME.icon,
        opacity: open ? 1 : 0.45,
        textDecoration: open ? 'underline' : 'none',
        transition: `opacity ${OTOME.hoverMs}ms ease-out`,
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
      {open ? '收起' : '译'}
    </button>
  )
}

export function OtomeTranslationPanel({ text }: { text: string }) {
  return (
    <div
      className="relative mt-1.5 pl-2.5 pr-1"
      style={{
        borderLeft: `2px solid ${OTOME.accent}`,
      }}
    >
      <p style={otomeFontStyle({ fontSize: 14, color: OTOME.ink })}>{text}</p>
    </div>
  )
}

/** 分段：浅粉底；选中白底玫瑰金字 + 细阴影 */
export function OtomeSegmented({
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
      className="inline-flex flex-wrap gap-0.5 p-0.5"
      style={{
        background: OTOME.translateFill,
        borderRadius: 999,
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
            style={otomeFontStyle({
              fontSize: 13,
              color: on ? OTOME.accent : OTOME.muted,
              background: on ? OTOME.white : 'transparent',
              borderRadius: 999,
              boxShadow: on ? OTOME.shadow : 'none',
              transition: `background ${OTOME.panelMs}ms ${OTOME.spring}, color ${OTOME.panelMs}ms ease-out`,
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

/** 滑杆视觉轨：已填充玫瑰金，剩余浅粉 */
export function OtomeRangeTrack({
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
        className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full"
        style={{ background: OTOME.softPink }}
      />
      <div
        className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full"
        style={{ width: `${pct}%`, background: OTOME.accent }}
      />
    </div>
  )
}

/** 心动剧情气泡四角细小花瓣（透明度 ≤ 0.3） */
export function OtomeHeartPetals({ className = '' }: { className?: string }) {
  const petals: CSSProperties[] = [
    { top: 2, left: 4, transform: 'rotate(-18deg)' },
    { top: 2, right: 4, transform: 'rotate(22deg)' },
    { bottom: 2, left: 6, transform: 'rotate(-12deg)' },
    { bottom: 2, right: 6, transform: 'rotate(28deg)' },
  ]
  return (
    <span
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden
      style={{ opacity: 0.28 }}
    >
      {petals.map((style, i) => (
        <span
          key={i}
          className="absolute text-[10px] leading-none"
          style={{ ...style, color: OTOME.accent }}
        >
          ✿
        </span>
      ))}
    </span>
  )
}

export function formatOtomeTimeLabel(ms: number): string {
  const d = new Date(ms)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

/** 气泡内引用：己方玫瑰金底用浅白条，对方白底用软粉条 */
export function OtomeQuoteBlock({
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
  const accent = isSelf ? 'rgba(255,255,255,0.92)' : OTOME.accent
  const muted = isSelf ? 'rgba(255,255,255,0.78)' : OTOME.muted
  const bg = isSelf ? 'rgba(255,255,255,0.18)' : OTOME.translateFill
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...otomeFontStyle({ fontSize: 12, color: muted, lineHeight: 1.45 }),
        background: bg,
        borderLeft: `2px solid ${accent}`,
        borderRadius: '0 12px 12px 0',
        padding: '6px 10px',
      }}
    >
      <span className="block truncate" style={{ color: accent, fontWeight: 600 }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function OtomeMsgMeta({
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
      className="mb-1.5 flex items-center gap-1.5"
      style={{
        ...otomeMetaStyle({ fontSize: OTOME.metaSize }),
        justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        textAlign: align,
      }}
    >
      <span>{timeLabel}</span>
      {readLabel ? (
        <span
          className="wx-otome-read-fade"
          style={{
            color: OTOME.accent,
            opacity: 1,
            animation: `wxOtomeReadFade ${OTOME.readMs}ms ease-out both`,
          }}
        >
          {readLabel}
        </span>
      ) : null}
      <style>{`
        @keyframes wxOtomeReadFade {
          from { opacity: 0.4; }
          to { opacity: 1; }
        }
      `}</style>
    </p>
  )
}

export function OtomeBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 5l-7 7 7 7"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function OtomeClockIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth={1.5} />
      <path
        d="M12 8v4.25L15 14"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 细线心电图标；异常时由外层着色莓红并加脉动 */
export function OtomeEcgIcon({ alert = false }: { alert?: boolean }) {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={alert ? 'wx-otome-pulse' : undefined}
    >
      <path
        d="M3 12h4l2-5 3 10 2-5h7"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function OtomeMoreDots() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5.5" r="1.35" />
      <circle cx="12" cy="12" r="1.35" />
      <circle cx="12" cy="18.5" r="1.35" />
    </svg>
  )
}
