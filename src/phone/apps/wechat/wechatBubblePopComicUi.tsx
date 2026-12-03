import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** 波普漫画风：明黄网点纸 + 硬描边硬阴影 + steps 按压 */
export const POP_COMIC = {
  bg: '#FFD93D',
  bgExact: '#FFD93B',
  primary: '#E63946',
  secondary: '#1D3557',
  cyan: '#2EC4F1',
  ink: '#111111',
  muted: '#5A5A5A',
  white: '#FFFFFF',
  yellow: '#FFD93B',
  halftone: 'rgba(230,57,70,0.18)',
  radius: 4,
  panelRadius: 6,
  headerH: 56,
  inputH: 60,
  composerH: 40,
  sendBtn: 36,
  avatar: 48,
  bodySize: 15,
  bodyLh: 1.4,
  metaSize: 12,
  captionSize: 11,
  border: 3,
  shadow: '4px 4px 0 #111111',
  shadowPress: '0 0 0 #111111',
  pressMs: 150,
  enterMs: 200,
  panelMs: 250,
  translateMs: 200,
  shutterMs: 180,
  sendMs: 200,
  typingPeriod: 0.9,
  plusMenuExtraPx: 56,
  font: '"Impact", "Arial Black", "PingFang SC", "Microsoft YaHei", sans-serif',
} as const

export const POP_COMIC_PRESET_MARK = '--wx-pop-comic-preset'

export function isPopComicPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'pop-comic' || bubble?.messengerBubbleStyle === 'pop-comic') {
    return true
  }
  return (theme.chatSkinOverrides?.[POP_COMIC_PRESET_MARK] ?? '').trim() === '1'
}

export const POP_COMIC_ENTER_TRANSITION = {
  duration: POP_COMIC.enterMs / 1000,
  ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number],
}

export const POP_COMIC_ENTER_INITIAL = {
  opacity: 0,
  scale: 0.92,
  y: 6,
}

export const POP_COMIC_ENTER_ANIMATE = {
  opacity: 1,
  scale: 1,
  y: 0,
}

export function popComicFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: POP_COMIC.font,
    fontSize: POP_COMIC.bodySize,
    fontWeight: 700,
    lineHeight: POP_COMIC.bodyLh,
    letterSpacing: 0,
    color: POP_COMIC.ink,
    ...extra,
  }
}

export function popComicMetaStyle(extra?: CSSProperties): CSSProperties {
  return popComicFontStyle({
    fontSize: POP_COMIC.metaSize,
    color: POP_COMIC.muted,
    lineHeight: 1.4,
    fontWeight: 700,
    ...extra,
  })
}

export function popComicTitleStyle(extra?: CSSProperties): CSSProperties {
  return popComicFontStyle({
    fontSize: 16,
    fontWeight: 900,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    ...extra,
  })
}

/** 8px 红色半调网点叠在明黄色上 */
export function popComicBgLayers(base = POP_COMIC.yellow): string {
  const dot = `radial-gradient(circle, ${POP_COMIC.halftone} 1.1px, transparent 1.2px)`
  return `${dot}, ${base}`
}

export function popComicHardSurface(
  bg: string,
  opts?: { radius?: number; shadow?: string; borderColor?: string },
): CSSProperties {
  return {
    background: bg,
    border: `${POP_COMIC.border}px solid ${opts?.borderColor ?? POP_COMIC.ink}`,
    borderRadius: opts?.radius ?? POP_COMIC.radius,
    boxShadow: opts?.shadow ?? POP_COMIC.shadow,
  }
}

export function popComicSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: POP_COMIC.primary,
    rpBg: POP_COMIC.primary,
    rpBorder: POP_COMIC.ink,
    rpText: POP_COMIC.white,
    rpTag: 'rgba(255,255,255,0.75)',
    surface: POP_COMIC.white,
    ink: POP_COMIC.ink,
    muted: POP_COMIC.muted,
    voiceSelfBg: POP_COMIC.cyan,
    voiceOtherBg: POP_COMIC.white,
    voiceWaveActive: POP_COMIC.primary,
    voiceWaveIdle: POP_COMIC.muted,
  })
}

export function popComicCssVars(): Record<string, string> {
  return {
    [POP_COMIC_PRESET_MARK]: '1',
    '--wx-chat-room-bg': POP_COMIC.yellow,
    '--wx-pop-comic-primary': POP_COMIC.primary,
    '--wx-pop-comic-cyan': POP_COMIC.cyan,
    '--wx-pop-comic-ink': POP_COMIC.ink,
    '--wx-pop-comic-muted': POP_COMIC.muted,
    '--wx-pop-comic-font': POP_COMIC.font,
    '--wx-text': POP_COMIC.ink,
    '--wx-text-muted': POP_COMIC.muted,
    '--wx-self-bubble-bg': POP_COMIC.cyan,
    '--wx-other-bubble-bg': POP_COMIC.white,
    '--wx-self-bubble-text': POP_COMIC.ink,
    '--wx-other-bubble-text': POP_COMIC.ink,
    '--wx-chat-input-bar-bg': POP_COMIC.white,
    '--wx-chat-input-bar-border': POP_COMIC.ink,
    '--wx-input-bg': POP_COMIC.white,
    '--wx-plus-tile-bg': POP_COMIC.white,
    '--wx-plus-icon-color': POP_COMIC.ink,
    '--wx-plus-label-color': POP_COMIC.muted,
    '--wx-chat-font': POP_COMIC.font,
    ...popComicSpecialSkinOverrides(),
  }
}

export function PopComicFontFaces() {
  return (
    <style>{`
      [data-wx-pop-comic-scope],
      [data-wx-pop-comic-scope] button,
      [data-wx-pop-comic-scope] input,
      [data-wx-pop-comic-scope] textarea,
      [data-wx-pop-comic-settings],
      [data-wx-pop-comic-settings] button,
      [data-wx-pop-comic-psyche],
      [data-wx-pop-comic-emoji],
      [data-wx-pop-comic-time] {
        font-family: ${POP_COMIC.font} !important;
      }
      [data-wx-pop-comic-scope] .text-black,
      [data-wx-pop-comic-settings] .text-black {
        color: ${POP_COMIC.ink} !important;
      }
      [data-wx-pop-comic-composer] textarea::placeholder,
      [data-wx-pop-comic-composer] [data-placeholder]::before {
        color: ${POP_COMIC.muted} !important;
        font-weight: 700;
        opacity: 0.7;
      }
      @keyframes wxPopComicPow {
        0% { opacity: 0; transform: scale(0.4) rotate(-12deg); }
        35% { opacity: 1; transform: scale(1.15) rotate(4deg); }
        100% { opacity: 0; transform: scale(1) rotate(0deg); }
      }
      @keyframes wxPopComicTyping {
        0%, 80%, 100% { transform: scale(0.7); opacity: 0.35; }
        40% { transform: scale(1.25); opacity: 1; }
      }
      @keyframes wxPopComicShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-2px); }
        75% { transform: translateX(2px); }
      }
      @keyframes wxPopComicBam {
        0% { opacity: 0; transform: scale(0.5) translateY(4px); }
        40% { opacity: 1; transform: scale(1.2) translateY(-2px); }
        100% { opacity: 0; transform: scale(1) translateY(-10px); }
      }
      @keyframes wxPopComicClick {
        0% { opacity: 0; transform: scale(0.6); }
        40% { opacity: 1; transform: scale(1.1); }
        100% { opacity: 0; transform: scale(1) translateY(-8px); }
      }
      @keyframes wxPopComicVibrate {
        0%, 100% { transform: scaleY(0.6); opacity: 0.35; }
        50% { transform: scaleY(1.2); opacity: 1; }
      }
      .wx-pop-comic-press {
        transition: box-shadow ${POP_COMIC.pressMs}ms steps(2), transform ${POP_COMIC.pressMs}ms steps(2);
      }
      .wx-pop-comic-press:active {
        box-shadow: ${POP_COMIC.shadowPress} !important;
        transform: translate(4px, 4px);
      }
      .wx-pop-comic-typing-dot {
        animation: wxPopComicTyping ${POP_COMIC.typingPeriod}s steps(2) infinite;
      }
      .wx-pop-comic-typing-dot:nth-child(2) { animation-delay: 0.12s; }
      .wx-pop-comic-typing-dot:nth-child(3) { animation-delay: 0.24s; }
      .wx-pop-comic-shake {
        animation: wxPopComicShake 0.35s steps(2) infinite;
      }
      ${decorativeSpecialBubbleCss('data-wx-pop-comic-scope', {
        radius: POP_COMIC.radius,
        pressMs: 120,
        hardBorder: true,
        hardBorderColor: POP_COMIC.ink,
        hardShadow: POP_COMIC.shadow,
      })}
      @keyframes wxPopComicPinPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(230,57,70,0.45); }
        70% { box-shadow: 0 0 0 10px rgba(230,57,70,0); }
      }
      [data-wx-pop-comic-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxPopComicPinPulse 1.6s ease-out infinite;
      }
      @keyframes wxPopComicGameBreath {
        0%, 100% { box-shadow: 4px 4px 0 rgba(230,57,70,0.35); }
        50% { box-shadow: 4px 4px 0 rgba(230,57,70,0.8); }
      }
      [data-wx-pop-comic-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        animation: wxPopComicGameBreath 2s steps(2) infinite;
      }
    `}</style>
  )
}

export function PopComicRoomBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden
      style={{
        backgroundColor: POP_COMIC.yellow,
        backgroundImage: `radial-gradient(circle, ${POP_COMIC.halftone} 1.1px, transparent 1.2px)`,
        backgroundSize: '8px 8px',
        backgroundPosition: '0 0',
      }}
    />
  )
}

export function formatPopComicTimeLabel(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function PopComicMsgMeta({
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
      style={popComicMetaStyle({ fontSize: 11 })}
    >
      <span>{timeLabel}</span>
      {readLabel ? (
        <span style={{ color: POP_COMIC.ink, fontWeight: 900, textTransform: 'uppercase' }}>{readLabel}</span>
      ) : null}
    </div>
  )
}

export function PopComicQuoteBlock({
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
  const bg = isSelf ? 'rgba(255,255,255,0.55)' : POP_COMIC.yellow
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...popComicFontStyle({ fontSize: 12, color: POP_COMIC.ink, lineHeight: 1.4 }),
        ...popComicHardSurface(bg, { radius: 0, shadow: '2px 2px 0 #111' }),
        borderLeft: `4px solid ${POP_COMIC.primary}`,
        padding: '5px 8px',
      }}
    >
      <span className="block truncate" style={{ color: POP_COMIC.primary, textTransform: 'uppercase' }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function PopComicTranslateToggle({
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
      className="wx-pop-comic-press shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...popComicMetaStyle({
          fontSize: 10,
          color: open ? POP_COMIC.primary : POP_COMIC.ink,
          textTransform: 'uppercase',
          opacity: open ? 1 : 0.45,
          letterSpacing: '0.04em',
        }),
        marginLeft: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? 'CLOSE' : 'TR.'}
    </button>
  )
}

export function PopComicTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full break-words px-2.5 py-1.5"
      style={{
        ...popComicFontStyle({ fontSize: 14 }),
        ...popComicHardSurface(POP_COMIC.yellow, { radius: 0, shadow: '3px 3px 0 #111' }),
      }}
    >
      {trimmed}
    </div>
  )
}

export function PopComicOnOffToggle({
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
      className="wx-pop-comic-press relative inline-flex h-8 w-[64px] items-center justify-center disabled:opacity-50"
      style={{
        ...popComicFontStyle({
          fontSize: 11,
          fontWeight: 900,
          color: on ? POP_COMIC.white : POP_COMIC.ink,
          textTransform: 'uppercase',
        }),
        ...popComicHardSurface(on ? POP_COMIC.primary : POP_COMIC.white, { radius: 0 }),
      }}
    >
      {on ? 'ON' : 'OFF'}
    </button>
  )
}

export function PopComicSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="px-4 py-2">
      {en ? (
        <p style={popComicMetaStyle({ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em' })}>
          {en}
        </p>
      ) : null}
      <p style={popComicTitleStyle({ fontSize: 14, marginTop: en ? 2 : 0 })}>{title}</p>
    </div>
  )
}

export function PopComicChevron() {
  return (
    <span aria-hidden style={{ ...popComicMetaStyle({ fontSize: 16, color: POP_COMIC.ink, fontWeight: 900 }) }}>
      ›
    </span>
  )
}

export function PopComicRangeTrack({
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
        className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2"
        style={{ height: 4, background: 'rgba(17,17,17,0.18)', borderRadius: 0 }}
      />
      <div
        className="absolute left-0 top-1/2 h-1 -translate-y-1/2"
        style={{ width: `${pct * 100}%`, height: 4, background: POP_COMIC.primary, borderRadius: 0 }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 11px)`,
          ...popComicHardSurface(POP_COMIC.white, {
            radius: 999,
            shadow: dragging ? '2px 2px 0 #111' : '3px 3px 0 #111',
          }),
          transform: `translateY(-50%) scale(${dragging ? 1.1 : 1})`,
          transition: `transform ${POP_COMIC.pressMs}ms steps(2)`,
        }}
      />
    </div>
  )
}

export function PopComicSolidButton({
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
      className={`wx-pop-comic-press px-4 py-2 disabled:opacity-50 ${className}`}
      style={{
        ...popComicFontStyle({
          fontSize: 13,
          fontWeight: 900,
          color: primary ? POP_COMIC.white : POP_COMIC.ink,
          textTransform: 'uppercase',
        }),
        ...popComicHardSurface(primary ? POP_COMIC.primary : POP_COMIC.white, { radius: 0 }),
      }}
    >
      {children}
    </button>
  )
}

export function PopComicMenuEntryRow({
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
      className="wx-pop-comic-press group flex w-full flex-col items-center gap-1.5 px-1 py-2"
      style={{
        animationDelay: `${index * 20}ms`,
      }}
    >
      <span
        className="flex h-12 w-12 items-center justify-center text-[20px] transition-colors"
        style={{
          ...popComicHardSurface(POP_COMIC.white, { radius: 0 }),
          color: POP_COMIC.ink,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = POP_COMIC.yellow
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = POP_COMIC.white
        }}
      >
        {icon}
      </span>
      <span style={popComicMetaStyle({ fontSize: 11, color: POP_COMIC.ink })}>{label}</span>
    </button>
  )
}

export function PopComicIconBtn({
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
      className={`wx-pop-comic-press flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-50 ${className}`}
      style={{
        ...popComicHardSurface(active ? POP_COMIC.yellow : POP_COMIC.white, { radius: 0 }),
        color: POP_COMIC.ink,
      }}
    >
      {children}
    </button>
  )
}

export function PopComicPlusBtn({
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
      className="wx-pop-comic-press flex h-9 w-9 shrink-0 items-center justify-center"
      style={{
        ...popComicHardSurface(POP_COMIC.primary, { radius: 0 }),
        color: POP_COMIC.white,
        fontSize: 22,
        fontWeight: 900,
        lineHeight: 1,
      }}
    >
      ＋
    </button>
  )
}

export function PopComicSendBtn({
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
      className="wx-pop-comic-press relative flex shrink-0 items-center justify-center disabled:opacity-45"
      style={{
        width: POP_COMIC.sendBtn,
        height: POP_COMIC.sendBtn,
        ...popComicHardSurface(POP_COMIC.primary, { radius: 0 }),
        color: POP_COMIC.white,
      }}
    >
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 12h12M13 6l6 6-6 6" stroke="currentColor" strokeWidth={3} strokeLinecap="square" />
      </svg>
      {bursting ? (
        <span
          className="pointer-events-none absolute"
          aria-hidden
          style={{
            left: '50%',
            top: '-6px',
            marginLeft: -18,
            fontSize: 11,
            fontWeight: 900,
            color: POP_COMIC.ink,
            animation: `wxPopComicBam ${POP_COMIC.sendMs}ms steps(3) both`,
          }}
        >
          BAM!
        </span>
      ) : null}
    </button>
  )
}

export function PopComicBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M15 5 8 12l7 7" stroke={POP_COMIC.ink} strokeWidth={3} strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  )
}

/** 爆炸气泡里的时钟 */
export function PopComicClockIcon() {
  return (
    <span className="relative inline-flex h-6 w-6 items-center justify-center" aria-hidden>
      <span
        className="absolute inset-0"
        style={{
          background: POP_COMIC.yellow,
          border: `2px solid ${POP_COMIC.ink}`,
          clipPath: 'polygon(50% 0%, 62% 18%, 85% 12%, 78% 35%, 100% 50%, 78% 65%, 85% 88%, 62% 82%, 50% 100%, 38% 82%, 15% 88%, 22% 65%, 0% 50%, 22% 35%, 15% 12%, 38% 18%)',
        }}
      />
      <svg width={14} height={14} viewBox="0 0 24 24" fill="none" className="relative">
        <circle cx="12" cy="12" r="7" stroke={POP_COMIC.ink} strokeWidth={2.5} />
        <path d="M12 8v4.2L15 14" stroke={POP_COMIC.ink} strokeWidth={2.5} strokeLinecap="square" />
      </svg>
    </span>
  )
}

export function PopComicHeartIcon({ alert = false }: { alert?: boolean }) {
  return (
    <span className={`inline-flex flex-col items-center ${alert ? 'wx-pop-comic-shake' : ''}`} aria-hidden>
      <svg width={20} height={18} viewBox="0 0 24 22" fill="none">
        <path
          d="M12 19S4.5 14.2 2.2 10.2C0.8 7.8 2.1 4.8 5 4 7 3.5 9.2 4.5 12 7c2.8-2.5 5-3.5 7-3 2.9.8 4.2 3.8 2.8 6.2C19.5 14.2 12 19 12 19Z"
          fill={alert ? POP_COMIC.primary : POP_COMIC.ink}
          stroke={POP_COMIC.ink}
          strokeWidth={1.5}
        />
      </svg>
      <span
        style={{
          fontSize: 7,
          fontWeight: 900,
          color: alert ? POP_COMIC.primary : POP_COMIC.muted,
          letterSpacing: '-0.02em',
          lineHeight: 1,
          marginTop: 1,
        }}
      >
        ドキドキ
      </span>
    </span>
  )
}

export function PopComicMoreDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: POP_COMIC.ink }} />
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: POP_COMIC.ink }} />
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: POP_COMIC.ink }} />
    </span>
  )
}

export function PopComicSegmented({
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
        background: 'rgba(17,17,17,0.06)',
        border: `2px solid ${POP_COMIC.ink}`,
        borderRadius: 0,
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
              ...popComicFontStyle({
                fontSize: 12,
                fontWeight: 900,
                color: on ? POP_COMIC.primary : POP_COMIC.muted,
                textTransform: 'uppercase',
              }),
              background: on ? POP_COMIC.white : 'transparent',
              boxShadow: on ? '2px 2px 0 #111' : 'none',
              transition: `background ${POP_COMIC.panelMs}ms steps(3), color ${POP_COMIC.panelMs}ms steps(3)`,
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

/** 新消息 POW 星闪 */
export function PopComicPowBurst({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <span
      className="pointer-events-none absolute -right-1 -top-2 z-[4]"
      aria-hidden
      style={{
        fontSize: 10,
        fontWeight: 900,
        color: POP_COMIC.primary,
        animation: `wxPopComicPow ${POP_COMIC.enterMs}ms steps(3) both`,
      }}
    >
      POW!
    </span>
  )
}

/** 与 WeChatChatPlusMenu 分页栅格高度对齐：基础 240 + 额外分格间距 */
export const POP_COMIC_PLUS_MENU_HEIGHT_PX = 240 + POP_COMIC.plusMenuExtraPx
