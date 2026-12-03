import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** 纯黑极简：OLED 纯黑无彩色，六键常驻 */
export const PURE_BLACK = {
  bg: '#000000',
  surface: '#0A0A0A',
  elevate: '#141414',
  line: '#1F1F1F',
  ink: '#F5F5F5',
  muted: '#7A7A7A',
  white: '#FFFFFF',
  selfBubble: '#F5F5F5',
  selfText: '#000000',
  otherBubble: '#141414',
  danger: '#E5484D',
  headerH: 56,
  inputH: 60,
  composerH: 40,
  sendBtn: 36,
  avatar: 44,
  radius: 14,
  pillRadius: 999,
  composerRadius: 20,
  bodySize: 15,
  bodyLh: 1.45,
  metaSize: 12,
  captionSize: 11,
  pressMs: 120,
  enterMs: 150,
  panelMs: 200,
  translateMs: 250,
  shutterMs: 200,
  sendMs: 200,
  typingPeriod: 1.0,
  plusMenuExtraPx: 48,
  ease: 'linear' as const,
  spring: 'linear',
  springEase: [0, 0, 1, 1] as [number, number, number, number],
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
  mono: 'ui-monospace, "SF Mono", Consolas, "Cascadia Mono", monospace',
  serif: 'ui-serif, "Songti SC", "Noto Serif SC", "Times New Roman", serif',
} as const

export const PURE_BLACK_PRESET_MARK = '--wx-pure-black-preset'

export function isPureBlackPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'pure-black' || bubble?.messengerBubbleStyle === 'pure-black') {
    return true
  }
  return (theme.chatSkinOverrides?.[PURE_BLACK_PRESET_MARK] ?? '').trim() === '1'
}

export const PURE_BLACK_ENTER_TRANSITION = {
  duration: PURE_BLACK.enterMs / 1000,
  ease: 'linear' as const,
}

export const PURE_BLACK_ENTER_INITIAL = {
  opacity: 0,
  y: 6,
}

export const PURE_BLACK_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function pureBlackFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: PURE_BLACK.font,
    fontSize: PURE_BLACK.bodySize,
    fontWeight: 400,
    lineHeight: PURE_BLACK.bodyLh,
    letterSpacing: 0,
    color: PURE_BLACK.ink,
    ...extra,
  }
}

export function pureBlackMetaStyle(extra?: CSSProperties): CSSProperties {
  return pureBlackFontStyle({
    fontSize: PURE_BLACK.metaSize,
    color: PURE_BLACK.muted,
    lineHeight: 1.4,
    ...extra,
  })
}

export function pureBlackCaptionStyle(extra?: CSSProperties): CSSProperties {
  return pureBlackFontStyle({
    fontSize: PURE_BLACK.captionSize,
    color: PURE_BLACK.muted,
    letterSpacing: '0.28em',
    textTransform: 'uppercase',
    ...extra,
  })
}

export function pureBlackTitleStyle(extra?: CSSProperties): CSSProperties {
  return pureBlackFontStyle({
    fontSize: 16,
    fontWeight: 600,
    color: PURE_BLACK.white,
    ...extra,
  })
}

export function pureBlackSurface(
  bg: string = PURE_BLACK.surface,
  opts?: { radius?: number | string; border?: string },
): CSSProperties {
  return {
    background: bg,
    border: `1px solid ${opts?.border ?? PURE_BLACK.line}`,
    borderRadius: opts?.radius ?? PURE_BLACK.radius,
    boxShadow: 'none',
  }
}

export function pureBlackSpecialSkinOverrides(): Record<string, string> {
  return {
    ...buildDecorativeSpecialSkinOverrides({
      accent: PURE_BLACK.white,
      rpBg: PURE_BLACK.bg,
      rpBorder: PURE_BLACK.white,
      rpText: PURE_BLACK.ink,
      rpTag: PURE_BLACK.muted,
      surface: PURE_BLACK.elevate,
      ink: PURE_BLACK.ink,
      muted: PURE_BLACK.muted,
      tfPending: PURE_BLACK.white,
      voiceSelfBg: PURE_BLACK.selfBubble,
      voiceOtherBg: PURE_BLACK.otherBubble,
      voiceWaveActive: PURE_BLACK.white,
      voiceWaveIdle: PURE_BLACK.muted,
      gameAccent: PURE_BLACK.white,
    }),
    // 己方气泡为浅色，文字/波形用黑；对方气泡深色用白
    '--wx-special-voice-text-self': PURE_BLACK.selfText,
    '--wx-special-voice-wave-active-self': PURE_BLACK.selfText,
    '--wx-special-voice-play-bg': PURE_BLACK.elevate,
    '--wx-special-voice-border-self': PURE_BLACK.line,
    '--wx-special-voice-border-other': PURE_BLACK.line,
    '--wx-special-voice-panel-border-self': PURE_BLACK.line,
    '--wx-special-voice-panel-divider': PURE_BLACK.line,
  }
}

export function pureBlackCssVars(): Record<string, string> {
  return {
    [PURE_BLACK_PRESET_MARK]: '1',
    '--wx-chat-room-bg': PURE_BLACK.bg,
    '--wx-pure-black-ink': PURE_BLACK.ink,
    '--wx-pure-black-muted': PURE_BLACK.muted,
    '--wx-pure-black-line': PURE_BLACK.line,
    '--wx-pure-black-font': PURE_BLACK.font,
    '--wx-text': PURE_BLACK.ink,
    '--wx-text-muted': PURE_BLACK.muted,
    '--wx-border': PURE_BLACK.line,
    '--wx-self-bubble-bg': PURE_BLACK.selfBubble,
    '--wx-other-bubble-bg': PURE_BLACK.otherBubble,
    '--wx-self-bubble-text': PURE_BLACK.selfText,
    '--wx-other-bubble-text': PURE_BLACK.ink,
    '--wx-chat-input-bar-bg': PURE_BLACK.bg,
    '--wx-chat-input-bar-border': PURE_BLACK.line,
    '--wx-input-bg': PURE_BLACK.elevate,
    '--wx-plus-tile-bg': PURE_BLACK.elevate,
    '--wx-plus-icon-color': PURE_BLACK.white,
    '--wx-plus-label-color': PURE_BLACK.ink,
    '--wx-chat-font': PURE_BLACK.font,
    ...pureBlackSpecialSkinOverrides(),
  }
}

export function PureBlackFontFaces() {
  return (
    <style>{`
      @keyframes wxPureBlackFadeIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes wxPureBlackVitalBlink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.2; }
      }
      @keyframes wxPureBlackBreath {
        0%, 100% { opacity: 0.35; }
        50% { opacity: 0.9; }
      }
      @keyframes wxPureBlackTyping {
        0%, 80%, 100% { opacity: 0.25; }
        40% { opacity: 1; }
      }
      [data-wx-pure-black-scope],
      [data-wx-pure-black-scope] button,
      [data-wx-pure-black-scope] input,
      [data-wx-pure-black-scope] textarea,
      [data-wx-pure-black-settings],
      [data-wx-pure-black-settings] button,
      [data-wx-pure-black-psyche],
      [data-wx-pure-black-emoji],
      [data-wx-pure-black-time] {
        font-family: ${PURE_BLACK.font};
        font-weight: 400;
        -webkit-font-smoothing: antialiased;
      }
      [data-wx-pure-black-scope] .text-black,
      [data-wx-pure-black-settings] .text-black,
      [data-wx-pure-black-settings] [class*="text-black"],
      [data-wx-pure-black-settings] [class*="text-[#111827]"],
      [data-wx-pure-black-settings] [class*="text-[#000]"] {
        color: ${PURE_BLACK.ink} !important;
      }
      [data-wx-pure-black-settings] .text-\\[\\#576b95\\],
      [data-wx-pure-black-settings] .text-\\[\\#8e8e8e\\],
      [data-wx-pure-black-settings] .text-\\[\\#b0b0b0\\],
      [data-wx-pure-black-settings] .text-\\[\\#c7c7cc\\],
      [data-wx-pure-black-settings] .text-\\[\\#9CA3AF\\],
      [data-wx-pure-black-settings] .text-\\[\\#525252\\],
      [data-wx-pure-black-settings] .text-\\[\\#666\\],
      [data-wx-pure-black-settings] [class*="text-[#576b95]"],
      [data-wx-pure-black-settings] [class*="text-[#8e8e8e]"],
      [data-wx-pure-black-settings] [class*="text-[#b0b0b0]"],
      [data-wx-pure-black-settings] [class*="text-[#c7c7cc]"],
      [data-wx-pure-black-settings] [class*="text-[#9CA3AF]"],
      [data-wx-pure-black-settings] [class*="text-[#525252]"],
      [data-wx-pure-black-settings] [class*="text-[#6B7280]"],
      [data-wx-pure-black-settings] [class*="text-gray-"] {
        color: ${PURE_BLACK.muted} !important;
      }
      [data-wx-pure-black-settings] .bg-white,
      [data-wx-pure-black-settings] .bg-\\[\\#f7f7f7\\],
      [data-wx-pure-black-settings] .bg-\\[\\#f2f2f7\\],
      [data-wx-pure-black-settings] .bg-\\[\\#ededed\\],
      [data-wx-pure-black-settings] [class*="bg-white"],
      [data-wx-pure-black-settings] [class*="bg-[#f7f7f7]"],
      [data-wx-pure-black-settings] [class*="bg-[#f2f2f7]"],
      [data-wx-pure-black-settings] [class*="bg-[#ededed]"] {
        background-color: ${PURE_BLACK.elevate} !important;
      }
      [data-wx-pure-black-settings] .border-\\[\\#e5e5e5\\],
      [data-wx-pure-black-settings] .border-\\[\\#d0d0d0\\],
      [data-wx-pure-black-settings] .border-\\[\\#9CA3AF\\],
      [data-wx-pure-black-settings] [class*="border-[#e5e5e5]"],
      [data-wx-pure-black-settings] [class*="border-[#d0d0d0]"],
      [data-wx-pure-black-settings] [class*="border-[#9CA3AF]"] {
        border-color: ${PURE_BLACK.line} !important;
      }
      [data-wx-pure-black-settings] input,
      [data-wx-pure-black-settings] textarea,
      [data-wx-pure-black-settings] select {
        color: ${PURE_BLACK.ink} !important;
        background-color: ${PURE_BLACK.elevate} !important;
        border-color: ${PURE_BLACK.line} !important;
        caret-color: ${PURE_BLACK.white};
        -webkit-text-fill-color: ${PURE_BLACK.ink} !important;
      }
      [data-wx-pure-black-settings] input::placeholder,
      [data-wx-pure-black-settings] textarea::placeholder {
        color: ${PURE_BLACK.muted} !important;
        -webkit-text-fill-color: ${PURE_BLACK.muted} !important;
        opacity: 0.9;
      }
      [data-wx-pure-black-settings] input:focus,
      [data-wx-pure-black-settings] textarea:focus {
        border-color: ${PURE_BLACK.white} !important;
        outline: none;
      }
      [data-wx-pure-black-settings] input[type='number'],
      [data-wx-pure-black-settings] input[type='text'],
      [data-wx-pure-black-settings] input[inputmode='numeric'],
      [data-wx-pure-black-settings] input[inputmode='decimal'] {
        color: ${PURE_BLACK.ink} !important;
        -webkit-text-fill-color: ${PURE_BLACK.ink} !important;
        background-color: ${PURE_BLACK.elevate} !important;
      }
      [data-wx-pure-black-settings] input:-webkit-autofill,
      [data-wx-pure-black-settings] input:-webkit-autofill:hover,
      [data-wx-pure-black-settings] input:-webkit-autofill:focus {
        -webkit-text-fill-color: ${PURE_BLACK.ink} !important;
        box-shadow: 0 0 0 1000px ${PURE_BLACK.elevate} inset !important;
        transition: background-color 99999s ease-in-out 0s;
      }
      [data-wx-pure-black-settings] .accent-black,
      [data-wx-pure-black-settings] [class*="accent-black"],
      [data-wx-pure-black-settings] [class*="focus:border-[#07c160]"] {
        accent-color: ${PURE_BLACK.white};
      }
      [data-wx-pure-black-composer] textarea::placeholder,
      [data-wx-pure-black-composer] [data-placeholder]::before {
        color: ${PURE_BLACK.muted};
        opacity: 0.85;
      }
      ${decorativeSpecialBubbleCss('[data-wx-pure-black-scope]', {
        radius: PURE_BLACK.radius,
        pressMs: PURE_BLACK.pressMs,
        cardShadow: 'none',
        hardBorder: true,
        hardBorderColor: PURE_BLACK.line,
      })}
      [data-wx-pure-black-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxPureBlackBreath 1.6s linear infinite;
      }
      [data-wx-pure-black-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        box-shadow: 0 0 0 1px rgba(255,255,255,0.35);
        animation: wxPureBlackBreath 2s linear infinite;
      }
      [data-wx-pure-black-scope] [data-wx-msg-kind="favorite"] .text-gray-900,
      [data-wx-pure-black-scope] [data-wx-msg-kind="favorite"] .text-gray-800,
      [data-wx-pure-black-scope] [data-wx-msg-kind="favorite"] [data-wx-special-part="label"] {
        color: ${PURE_BLACK.ink} !important;
      }
      [data-wx-pure-black-scope] [data-wx-msg-kind="favorite"] .text-gray-400,
      [data-wx-pure-black-scope] [data-wx-msg-kind="favorite"] [data-wx-special-part="status"] {
        color: ${PURE_BLACK.muted} !important;
      }
      [data-wx-pure-black-scope] [data-wx-msg-kind="favorite"] [data-wx-special-card] {
        box-shadow: none !important;
      }
      [data-wx-pure-black-location] {
        font-family: ${PURE_BLACK.font};
        color: ${PURE_BLACK.ink};
      }
      [data-wx-pure-black-location] input {
        color: ${PURE_BLACK.ink} !important;
        border-color: ${PURE_BLACK.line} !important;
      }
      [data-wx-pure-black-location] input::placeholder {
        color: ${PURE_BLACK.muted} !important;
      }
    `}</style>
  )
}

export function formatPureBlackTimeLabel(ms?: number): string {
  const d = typeof ms === 'number' && Number.isFinite(ms) ? new Date(ms) : new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function PureBlackMsgMeta({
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
      className={`mb-1 flex items-center gap-1.5 ${align === 'right' ? 'justify-end' : 'justify-start'}`}
      style={pureBlackMetaStyle({ fontSize: 11 })}
    >
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{timeLabel}</span>
      {readLabel ? (
        <span style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}>{readLabel}</span>
      ) : null}
    </div>
  )
}

export function PureBlackQuoteBlock({
  senderName,
  content,
  onClick,
}: {
  senderName: string
  content: string
  isSelf?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...pureBlackFontStyle({ fontSize: 12, lineHeight: 1.45 }),
        ...pureBlackSurface(PURE_BLACK.surface, { radius: 12 }),
        borderLeft: `2px solid ${PURE_BLACK.white}`,
        padding: '6px 10px',
      }}
    >
      <span className="block truncate" style={{ color: PURE_BLACK.white, fontWeight: 600 }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words" style={{ color: PURE_BLACK.muted }}>
        {content}
      </span>
    </button>
  )
}

export function PureBlackTranslateToggle({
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
      className="inline-flex shrink-0 items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...pureBlackMetaStyle({
          fontSize: 10,
          color: open ? PURE_BLACK.ink : PURE_BLACK.muted,
          opacity: open ? 0.85 : 0.38,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginInline: 4,
        transition: `opacity ${PURE_BLACK.translateMs}ms linear, color ${PURE_BLACK.translateMs}ms linear`,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}

export function PureBlackTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full break-words px-2.5 py-1.5"
      style={{
        ...pureBlackFontStyle({ fontSize: 14 }),
        background: 'transparent',
        border: `1px solid ${PURE_BLACK.white}`,
        borderLeft: `2px solid ${PURE_BLACK.white}`,
        borderRadius: PURE_BLACK.radius,
      }}
    >
      {trimmed}
    </div>
  )
}

export function PureBlackOnOffToggle({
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
      className="relative inline-flex h-7 w-12 items-center disabled:opacity-50"
      style={{
        background: on ? PURE_BLACK.white : PURE_BLACK.elevate,
        borderRadius: PURE_BLACK.pillRadius,
        border: `1px solid ${on ? PURE_BLACK.white : PURE_BLACK.line}`,
        transition: `background ${PURE_BLACK.panelMs}ms linear`,
      }}
    >
      <span
        className="absolute top-0.5 h-[22px] w-[22px] rounded-full"
        style={{
          left: on ? 'calc(100% - 24px)' : 2,
          background: on ? PURE_BLACK.bg : PURE_BLACK.muted,
          transition: `left ${PURE_BLACK.panelMs}ms linear`,
        }}
      />
    </button>
  )
}

export function PureBlackIconBtn({
  children,
  onClick,
  'aria-label': ariaLabel,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  'aria-label'?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-40"
      style={{
        color: PURE_BLACK.white,
        background: 'transparent',
        border: 'none',
        transition: `opacity ${PURE_BLACK.pressMs}ms linear`,
      }}
    >
      {children}
    </button>
  )
}

export function PureBlackSolidButton({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-11 w-full items-center justify-center text-[14px] font-medium disabled:opacity-40 ${className}`}
      style={{
        ...pureBlackFontStyle({ color: PURE_BLACK.bg, fontWeight: 600 }),
        background: PURE_BLACK.white,
        borderRadius: PURE_BLACK.radius,
        border: 'none',
        transition: `transform ${PURE_BLACK.pressMs}ms linear, opacity ${PURE_BLACK.pressMs}ms linear`,
      }}
    >
      {children}
    </button>
  )
}

export function PureBlackGhostButton({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-11 w-full items-center justify-center text-[14px] disabled:opacity-40 ${className}`}
      style={{
        ...pureBlackFontStyle({ color: PURE_BLACK.white }),
        background: 'transparent',
        borderRadius: PURE_BLACK.radius,
        border: `1px solid ${PURE_BLACK.white}`,
        transition: `opacity ${PURE_BLACK.pressMs}ms linear`,
      }}
    >
      {children}
    </button>
  )
}

export function PureBlackSegmented({
  options,
  value,
  onChange,
}: {
  options: Array<{ id: string; label: string }>
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div
      className="relative flex p-0.5"
      style={{
        ...pureBlackSurface(PURE_BLACK.elevate, { radius: PURE_BLACK.pillRadius }),
      }}
    >
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="relative z-[1] flex-1 px-3 py-1.5 text-center"
            style={{
              ...pureBlackMetaStyle({
                fontSize: 12,
                color: on ? PURE_BLACK.bg : PURE_BLACK.muted,
                fontWeight: on ? 600 : 400,
              }),
              background: on ? PURE_BLACK.white : 'transparent',
              borderRadius: PURE_BLACK.pillRadius,
              border: 'none',
              transition: `background ${PURE_BLACK.translateMs}ms linear, color ${PURE_BLACK.translateMs}ms linear`,
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function PureBlackSlider({
  value,
  min = 0,
  max = 100,
  onChange,
  leftLabel,
  rightLabel,
}: {
  value: number
  min?: number
  max?: number
  onChange: (v: number) => void
  leftLabel?: string
  rightLabel?: string
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / Math.max(1, max - min)))
  return (
    <div className="w-full">
      <div className="relative h-[22px] w-full">
        <div
          className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2"
          style={{ background: PURE_BLACK.line, borderRadius: 2 }}
        />
        <div
          className="absolute left-0 top-1/2 h-1 -translate-y-1/2"
          style={{
            width: `${pct * 100}%`,
            background: PURE_BLACK.white,
            borderRadius: 2,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value) || min)}
          className="absolute inset-0 z-[1] w-full cursor-pointer opacity-0"
        />
        <div
          className="pointer-events-none absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
          style={{
            left: `calc(${pct * 100}% - 11px)`,
            background: PURE_BLACK.white,
            border: `1px solid ${PURE_BLACK.line}`,
          }}
        />
      </div>
      {(leftLabel || rightLabel) && (
        <div className="mt-1 flex justify-between">
          <span style={pureBlackMetaStyle({ fontSize: 12 })}>{leftLabel}</span>
          <span style={pureBlackMetaStyle({ fontSize: 12 })}>{rightLabel}</span>
        </div>
      )}
    </div>
  )
}

export function PureBlackTypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1.5 w-1.5 rounded-full"
          style={{
            background: PURE_BLACK.white,
            animation: `wxPureBlackTyping ${PURE_BLACK.typingPeriod}s linear infinite`,
            animationDelay: `${i * 0.16}s`,
          }}
        />
      ))}
    </span>
  )
}

export function PureBlackVitalsDot({ alert = false }: { alert?: boolean }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 rounded-full"
      style={{
        background: PURE_BLACK.white,
        animation: alert ? 'wxPureBlackVitalBlink 1s linear infinite' : undefined,
      }}
      aria-hidden
    />
  )
}

export function PureBlackBackArrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 18l-6-6 6-6"
        stroke={PURE_BLACK.white}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PureBlackClockText({ label }: { label: string }) {
  return (
    <span
      style={pureBlackFontStyle({
        fontSize: 13,
        color: PURE_BLACK.white,
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '0.02em',
      })}
    >
      {label}
    </span>
  )
}

export function PureBlackSettingsLines() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 9h14" stroke={PURE_BLACK.white} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M5 15h14" stroke={PURE_BLACK.white} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function PureBlackPlusBtn({
  onClick,
  active,
}: {
  onClick?: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      aria-label="功能菜单"
      onClick={onClick}
      className="flex h-10 w-10 shrink-0 items-center justify-center"
      style={{
        color: PURE_BLACK.white,
        opacity: active ? 1 : 0.85,
        background: 'transparent',
        border: 'none',
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </button>
  )
}

export function PureBlackSendBtn({
  onClick,
  disabled,
}: {
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label="发送"
      disabled={disabled}
      onClick={onClick}
      className="flex h-9 w-9 shrink-0 items-center justify-center disabled:opacity-35"
      style={{
        width: PURE_BLACK.sendBtn,
        height: PURE_BLACK.sendBtn,
        borderRadius: 999,
        background: PURE_BLACK.white,
        border: 'none',
        transition: `transform ${PURE_BLACK.pressMs}ms linear, filter ${PURE_BLACK.pressMs}ms linear`,
      }}
      onPointerDown={(e) => {
        e.currentTarget.style.filter = 'invert(1)'
        e.currentTarget.style.transform = 'scale(0.96)'
      }}
      onPointerUp={(e) => {
        e.currentTarget.style.filter = 'none'
        e.currentTarget.style.transform = 'scale(1)'
      }}
      onPointerCancel={(e) => {
        e.currentTarget.style.filter = 'none'
        e.currentTarget.style.transform = 'scale(1)'
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M5 12h12M13 6l6 6-6 6"
          stroke={PURE_BLACK.bg}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

export function PureBlackEmptyIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="8" y="10" width="24" height="20" rx="3" stroke={PURE_BLACK.white} strokeWidth="1.2" />
      <path d="M14 18h12M14 23h8" stroke={PURE_BLACK.muted} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

export function PureBlackRoomBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden
      style={{ backgroundColor: PURE_BLACK.bg }}
    />
  )
}

export function PureBlackSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="px-4 py-2">
      {en ? (
        <p
          style={pureBlackCaptionStyle({
            fontSize: 11,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: PURE_BLACK.muted,
          })}
        >
          {en}
        </p>
      ) : null}
      <p style={pureBlackFontStyle({ fontSize: 14, color: PURE_BLACK.white, fontWeight: 600, marginTop: en ? 2 : 0 })}>
        {title}
      </p>
    </div>
  )
}

export function PureBlackChevron() {
  return (
    <span aria-hidden style={{ ...pureBlackMetaStyle({ fontSize: 16, color: PURE_BLACK.muted }) }}>
      ›
    </span>
  )
}

export function PureBlackRangeTrack({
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
        style={{ height: 2, background: PURE_BLACK.line }}
      />
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
        style={{ width: `${pct * 100}%`, height: 2, background: PURE_BLACK.white }}
      />
      <div
        className="absolute top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 9px)`,
          background: PURE_BLACK.white,
          border: `1px solid ${PURE_BLACK.line}`,
          transform: dragging ? 'translateY(-50%) scale(1.08)' : 'translateY(-50%) scale(1)',
          transition: `transform ${PURE_BLACK.pressMs}ms linear`,
        }}
      />
    </div>
  )
}

export function PureBlackMenuEntryRow({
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
      className="flex w-full items-center gap-3 px-3 py-2.5 text-left active:opacity-70"
      style={{
        animationDelay: `${index * 16}ms`,
        borderBottom: `1px solid ${PURE_BLACK.line}`,
        background: 'transparent',
      }}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center"
        style={{
          ...pureBlackSurface(PURE_BLACK.elevate, { radius: 12 }),
          color: PURE_BLACK.white,
        }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate" style={pureBlackFontStyle({ fontSize: 14, color: PURE_BLACK.ink })}>
        {label}
      </span>
      <span style={pureBlackMetaStyle({ fontSize: 11, letterSpacing: '0.14em' })}>
        {hint ?? '›'}
      </span>
    </button>
  )
}

export const PURE_BLACK_PLUS_MENU_HEIGHT_PX = 240 + PURE_BLACK.plusMenuExtraPx
