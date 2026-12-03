import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'

/** 樱花物语：淡粉渐变 + 玻璃拟态 + 花瓣飘落 */
export const SAKURA_STORY = {
  bgTop: '#FFF5F7',
  bgBottom: '#FFE6EE',
  primary: '#F5A3B8', // 主色樱粉
  deep: '#E0709A', // 深樱
  accent: '#F08CAF', // 强调（按钮/选中）
  ink: '#5A3D48', // 文字
  muted: '#B995A2', // 次要
  matcha: '#BFDDB0', // 嫩绿点缀
  white: '#FFFFFF',
  glass: 'rgba(255,255,255,0.7)',
  glassBorder: 'rgba(240,140,175,0.35)', // 淡粉描边
  otherBubble: 'rgba(255,255,255,0.85)',
  selfBubbleTop: '#F7B6C8',
  selfBubbleBottom: '#F08CAF',
  headerBg: 'rgba(255,245,247,0.8)',
  danger: '#E5484D',
  shadow: '0 4px 20px rgba(224,112,154,0.12)',
  shadowSoft: '0 8px 28px rgba(224,112,154,0.1)',
  radius: 20,
  panelRadius: 20,
  composerRadius: 22,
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
  pressMs: 120,
  enterMs: 280,
  panelMs: 400,
  translateMs: 280,
  shutterMs: 400,
  sendMs: 400,
  typingPeriod: 1.2,
  plusMenuExtraPx: 40,
  ease: 'easeInOut',
  spring: 'cubic-bezier(0.4, 0, 0.2, 1)',
  springEase: [0.4, 0, 0.2, 1] as [number, number, number, number],
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
  rounded: '"Yuanti SC", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif', // 圆体标题
  serif: '"Songti SC", "STSong", "Noto Serif SC", serif',
  mono: 'ui-monospace, "SF Mono", Consolas, "Cascadia Mono", monospace',
} as const

export const SAKURA_STORY_PRESET_MARK = '--wx-sakura-story-preset'

export function isSakuraStoryPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'sakura-story' || bubble?.messengerBubbleStyle === 'sakura-story') {
    return true
  }
  return (theme.chatSkinOverrides?.[SAKURA_STORY_PRESET_MARK] ?? '').trim() === '1'
}

export const SAKURA_STORY_ENTER_TRANSITION = {
  duration: SAKURA_STORY.enterMs / 1000,
  ease: SAKURA_STORY.ease,
}

export const SAKURA_STORY_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
}

export const SAKURA_STORY_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function sakuraStoryFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: SAKURA_STORY.font,
    fontSize: SAKURA_STORY.bodySize,
    fontWeight: 400,
    lineHeight: SAKURA_STORY.bodyLh,
    letterSpacing: 0,
    color: SAKURA_STORY.ink,
    ...extra,
  }
}

export function sakuraStoryMetaStyle(extra?: CSSProperties): CSSProperties {
  return sakuraStoryFontStyle({
    fontSize: SAKURA_STORY.metaSize,
    color: SAKURA_STORY.muted,
    lineHeight: 1.45,
    fontWeight: 400,
    ...extra,
  })
}

export function sakuraStoryTitleStyle(extra?: CSSProperties): CSSProperties {
  return sakuraStoryFontStyle({
    fontFamily: SAKURA_STORY.rounded,
    fontSize: 16,
    fontWeight: 600,
    letterSpacing: '0.02em',
    ...extra,
  })
}

export function sakuraStoryPriceStyle(extra?: CSSProperties): CSSProperties {
  return sakuraStoryFontStyle({
    fontFamily: SAKURA_STORY.mono,
    fontSize: 12,
    color: SAKURA_STORY.muted,
    letterSpacing: '0.04em',
    ...extra,
  })
}

export function sakuraStoryBgGradient(): string {
  return `linear-gradient(160deg, ${SAKURA_STORY.bgTop} 0%, ${SAKURA_STORY.bgBottom} 100%)`
}

export function sakuraStorySurface(
  bg: string = SAKURA_STORY.glass,
  opts?: { radius?: number | string; shadow?: string; border?: string; blur?: string },
): CSSProperties {
  const blur = opts?.blur ?? 'blur(12px)'
  return {
    background: bg,
    border: `1px solid ${opts?.border ?? SAKURA_STORY.glassBorder}`,
    borderRadius: opts?.radius ?? SAKURA_STORY.radius,
    boxShadow: opts?.shadow ?? SAKURA_STORY.shadowSoft,
    backdropFilter: blur,
    WebkitBackdropFilter: blur,
  }
}

export function sakuraStorySpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: SAKURA_STORY.accent,
    rpBg: `linear-gradient(145deg, ${SAKURA_STORY.selfBubbleTop} 0%, ${SAKURA_STORY.selfBubbleBottom} 100%)`,
    rpBorder: SAKURA_STORY.deep,
    rpText: SAKURA_STORY.white,
    rpTag: 'rgba(255,255,255,0.78)',
    surface: SAKURA_STORY.bgTop,
    ink: SAKURA_STORY.ink,
    muted: SAKURA_STORY.muted,
    voiceSelfBg: `linear-gradient(180deg, ${SAKURA_STORY.selfBubbleTop} 0%, ${SAKURA_STORY.selfBubbleBottom} 100%)`,
    voiceOtherBg: SAKURA_STORY.otherBubble,
    voiceWaveActive: SAKURA_STORY.accent,
    voiceWaveIdle: SAKURA_STORY.muted,
  })
}

export function sakuraStoryCssVars(): Record<string, string> {
  return {
    [SAKURA_STORY_PRESET_MARK]: '1',
    '--wx-chat-room-bg': SAKURA_STORY.bgTop,
    '--wx-sakura-story-primary': SAKURA_STORY.primary,
    '--wx-sakura-story-deep': SAKURA_STORY.deep,
    '--wx-sakura-story-accent': SAKURA_STORY.accent,
    '--wx-sakura-story-matcha': SAKURA_STORY.matcha,
    '--wx-sakura-story-ink': SAKURA_STORY.ink,
    '--wx-sakura-story-muted': SAKURA_STORY.muted,
    '--wx-sakura-story-font': SAKURA_STORY.font,
    '--wx-text': SAKURA_STORY.ink,
    '--wx-text-muted': SAKURA_STORY.muted,
    '--wx-self-bubble-bg': SAKURA_STORY.selfBubbleBottom,
    '--wx-other-bubble-bg': SAKURA_STORY.otherBubble,
    '--wx-self-bubble-text': SAKURA_STORY.white,
    '--wx-other-bubble-text': SAKURA_STORY.ink,
    '--wx-chat-input-bar-bg': SAKURA_STORY.headerBg,
    '--wx-chat-input-bar-border': SAKURA_STORY.glassBorder,
    '--wx-input-bg': SAKURA_STORY.glass,
    '--wx-plus-tile-bg': SAKURA_STORY.glass,
    '--wx-plus-icon-color': SAKURA_STORY.deep,
    '--wx-plus-label-color': SAKURA_STORY.muted,
    '--wx-chat-font': SAKURA_STORY.font,
    ...sakuraStorySpecialSkinOverrides(),
  }
}

function SakuraPetalSvg({
  size = 14,
  color = SAKURA_STORY.primary,
  opacity = 0.55,
}: {
  size?: number
  color?: string
  opacity?: number
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden style={{ opacity }}>
      <path
        d="M12 3.2c1.6 2.4 2.2 4.6 1.6 6.4 1.9-.4 3.8.2 5.2 1.6-1.8 1.1-3.9 1.4-5.6.9.6 1.8.2 4-1.2 6.1-1.4-2.1-1.8-4.3-1.2-6.1-1.7.5-3.8.2-5.6-.9 1.4-1.4 3.3-2 5.2-1.6-.6-1.8 0-4 1.6-6.4Z"
        fill={color}
      />
      <circle cx="12" cy="11.2" r="1.4" fill={SAKURA_STORY.matcha} opacity={0.85} />
    </svg>
  )
}

export function SakuraStoryFontFaces() {
  return (
    <style>{`
      [data-wx-sakura-story-scope],
      [data-wx-sakura-story-scope] button,
      [data-wx-sakura-story-scope] input,
      [data-wx-sakura-story-scope] textarea,
      [data-wx-sakura-story-settings],
      [data-wx-sakura-story-settings] button,
      [data-wx-sakura-story-psyche],
      [data-wx-sakura-story-emoji],
      [data-wx-sakura-story-time] {
        font-family: ${SAKURA_STORY.font} !important;
      }
      [data-wx-sakura-story-scope] .text-black,
      [data-wx-sakura-story-settings] .text-black {
        color: ${SAKURA_STORY.ink} !important;
      }
      [data-wx-sakura-story-composer] textarea::placeholder,
      [data-wx-sakura-story-composer] [data-placeholder]::before {
        color: ${SAKURA_STORY.muted} !important;
        opacity: 0.85;
      }
      [data-wx-sakura-story-header],
      [data-wx-sakura-story-composer],
      [data-wx-sakura-story-plus] {
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      @keyframes wxSakuraStoryPetalFall {
        0% { transform: translate3d(0, -8%, 0) rotate(0deg); opacity: 0; }
        8% { opacity: 0.5; }
        50% { transform: translate3d(-28px, 48vh, 0) rotate(140deg); opacity: 0.5; }
        100% { transform: translate3d(-56px, 105vh, 0) rotate(280deg); opacity: 0; }
      }
      @keyframes wxSakuraStoryPetalSway {
        0%, 100% { margin-left: 0; }
        50% { margin-left: 10px; }
      }
      @keyframes wxSakuraStoryTypingPetal {
        0%, 80%, 100% { transform: translateY(0) rotate(-8deg) scale(0.9); opacity: 0.4; }
        40% { transform: translateY(-5px) rotate(12deg) scale(1.08); opacity: 1; }
      }
      @keyframes wxSakuraStoryReadFade {
        from { opacity: 0; transform: scale(0.85); }
        to { opacity: 1; transform: scale(1); }
      }
      @keyframes wxSakuraStoryPetalBurst {
        0% { opacity: 0.95; transform: translate(-50%, -50%) scale(0.5) rotate(0deg); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 12px)), calc(-50% + var(--dy, -16px))) scale(1.1) rotate(80deg); }
      }
      @keyframes wxSakuraStoryBudFall {
        0% { opacity: 0.9; transform: translate(0, 0) rotate(0deg); }
        100% { opacity: 0; transform: translate(8px, 14px) rotate(55deg); }
      }
      @keyframes wxSakuraStoryFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-3px); }
      }
      @keyframes wxSakuraStoryBreath {
        0%, 100% { opacity: 0.55; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.08); }
      }
      @keyframes wxSakuraStoryPinPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(240,140,175,0.45); }
        70% { box-shadow: 0 0 0 10px rgba(240,140,175,0); }
      }
      @keyframes wxSakuraStoryGameBreath {
        0%, 100% { box-shadow: 0 0 0 0 rgba(240,140,175,0.3); }
        50% { box-shadow: 0 0 0 6px rgba(240,140,175,0.15); }
      }
      .wx-sakura-story-press {
        transition: transform ${SAKURA_STORY.pressMs}ms ${SAKURA_STORY.spring},
          box-shadow ${SAKURA_STORY.pressMs}ms ${SAKURA_STORY.spring},
          border-color ${SAKURA_STORY.pressMs}ms ease-out;
      }
      .wx-sakura-story-press:active {
        transform: scale(0.96);
      }
      .wx-sakura-story-typing-petal {
        animation: wxSakuraStoryTypingPetal ${SAKURA_STORY.typingPeriod}s ${SAKURA_STORY.ease} infinite;
      }
      .wx-sakura-story-typing-petal:nth-child(2) { animation-delay: 0.14s; }
      .wx-sakura-story-typing-petal:nth-child(3) { animation-delay: 0.28s; }
      .wx-sakura-story-breath {
        animation: wxSakuraStoryBreath 1.2s ease-in-out infinite;
      }
      .wx-sakura-story-mic-ripple {
        position: relative;
      }
      .wx-sakura-story-mic-ripple::after {
        content: '';
        position: absolute;
        inset: -4px;
        border-radius: 999px;
        border: 1.5px solid ${SAKURA_STORY.accent};
        opacity: 0.55;
        animation: wxSakuraStoryBreath 1.4s ease-in-out infinite;
        pointer-events: none;
      }
      .wx-sakura-story-bud-alert {
        animation: wxSakuraStoryTypingPetal 0.9s ease-in-out infinite;
      }
      .wx-sakura-story-hover-float:hover {
        animation: wxSakuraStoryFloat 1.6s ease-in-out infinite;
      }
      .wx-sakura-story-glass {
        background: ${SAKURA_STORY.glass};
        border: 1px solid ${SAKURA_STORY.glassBorder};
        border-radius: ${SAKURA_STORY.radius}px;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: ${SAKURA_STORY.shadowSoft};
      }
      ${decorativeSpecialBubbleCss('data-wx-sakura-story-scope', {
        radius: SAKURA_STORY.radius,
        pressMs: SAKURA_STORY.pressMs,
        cardShadow: SAKURA_STORY.shadowSoft,
      })}
      [data-wx-sakura-story-scope] [data-wx-msg-kind="location"] [data-wx-special-part="pin"] {
        animation: wxSakuraStoryPinPulse 1.6s ease-out infinite;
      }
      [data-wx-sakura-story-scope] [data-wx-msg-kind="mini-game"][data-wx-special-status="playing"] [data-wx-special-card] {
        animation: wxSakuraStoryGameBreath 2s ease-in-out infinite;
      }
    `}</style>
  )
}

export function SakuraStoryRoomBackdrop() {
  const petals = [
    { left: '78%', top: '-4%', size: 16, delay: '0s', dur: '14s', color: SAKURA_STORY.primary },
    { left: '88%', top: '2%', size: 12, delay: '1.8s', dur: '16s', color: SAKURA_STORY.accent },
    { left: '68%', top: '-2%', size: 14, delay: '3.2s', dur: '12s', color: '#F7B6C8' },
    { left: '92%', top: '8%', size: 10, delay: '5s', dur: '18s', color: SAKURA_STORY.primary },
    { left: '74%', top: '12%', size: 13, delay: '6.5s', dur: '15s', color: SAKURA_STORY.accent },
    { left: '84%', top: '-6%', size: 11, delay: '8s', dur: '13s', color: '#FFD0DC' },
    { left: '62%', top: '4%', size: 15, delay: '9.5s', dur: '17s', color: SAKURA_STORY.primary },
  ] as const
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: sakuraStoryBgGradient() }} />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 42% 30% at 18% 22%, rgba(255,255,255,0.55), transparent 70%)',
            'radial-gradient(ellipse 36% 26% at 82% 18%, rgba(240,140,175,0.18), transparent 72%)',
            'radial-gradient(ellipse 40% 28% at 55% 78%, rgba(191,221,176,0.16), transparent 70%)',
          ].join(','),
        }}
      />
      {petals.map((p, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: p.left,
            top: p.top,
            opacity: 0.5,
            animation: `wxSakuraStoryPetalFall ${p.dur} ${SAKURA_STORY.ease} ${p.delay} infinite, wxSakuraStoryPetalSway ${Number.parseFloat(p.dur) * 0.45}s ease-in-out ${p.delay} infinite`,
          }}
        >
          <SakuraPetalSvg size={p.size} color={p.color} opacity={0.55} />
        </span>
      ))}
    </div>
  )
}

export function formatSakuraStoryTimeLabel(ms: number): string {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function SakuraStoryMsgMeta({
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
      style={sakuraStoryMetaStyle({ fontSize: SAKURA_STORY.captionSize })}
    >
      <span>{timeLabel}</span>
      {readLabel ? (
        <span
          className="inline-flex items-center gap-0.5"
          style={{
            color: SAKURA_STORY.accent,
            animation: `wxSakuraStoryReadFade ${SAKURA_STORY.translateMs}ms ${SAKURA_STORY.ease} both`,
          }}
        >
          <span aria-hidden style={{ fontSize: 10, lineHeight: 1 }}>
            🌸
          </span>
          <span>{readLabel}</span>
        </span>
      ) : null}
    </div>
  )
}

export function SakuraStoryQuoteBlock({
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
  /** 我方嵌在樱粉气泡内：粉白玻璃 + 樱粉竖线；对方同款材质，避免默认灰条 */
  const surfaceBg = isSelf
    ? 'linear-gradient(160deg, rgba(255,255,255,0.78) 0%, rgba(255,245,247,0.7) 100%)'
    : 'rgba(255,245,247,0.92)'
  return (
    <button
      type="button"
      onClick={onClick}
      data-wx-bubble-reply=""
      data-wx-sakura-story-quote={isSelf ? 'self' : 'other'}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...sakuraStoryFontStyle({ fontSize: 12, lineHeight: 1.45, color: SAKURA_STORY.ink }),
        background: surfaceBg,
        border: `1px solid ${SAKURA_STORY.glassBorder}`,
        borderLeft: `2px solid ${SAKURA_STORY.accent}`,
        borderRadius: 14,
        boxShadow: isSelf ? '0 2px 10px rgba(224,112,154,0.12)' : 'none',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        padding: '7px 10px',
      }}
    >
      <span className="block truncate" style={{ color: SAKURA_STORY.deep, fontWeight: 600 }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words" style={{ color: SAKURA_STORY.ink, opacity: 0.9 }}>
        {content}
      </span>
    </button>
  )
}

export function SakuraStoryTranslateToggle({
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
      className="wx-sakura-story-press shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...sakuraStoryMetaStyle({
          fontSize: 10,
          color: open ? SAKURA_STORY.accent : SAKURA_STORY.muted,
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

export function SakuraStoryTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-1 w-full break-words px-2.5 py-1.5"
      style={{
        ...sakuraStoryFontStyle({ fontSize: 14 }),
        background: 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, #FFF5F7 100%)',
        borderLeft: `2px solid ${SAKURA_STORY.primary}`,
        borderRadius: '0 12px 12px 0',
      }}
    >
      {trimmed}
    </div>
  )
}

export function SakuraStoryOnOffToggle({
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
      className="wx-sakura-story-press relative inline-flex h-7 w-12 items-center disabled:opacity-50"
      style={{
        background: on
          ? `linear-gradient(135deg, ${SAKURA_STORY.primary} 0%, ${SAKURA_STORY.accent} 100%)`
          : 'rgba(185,149,162,0.22)',
        borderRadius: SAKURA_STORY.pillRadius,
        border: `1px solid ${on ? SAKURA_STORY.accent : SAKURA_STORY.glassBorder}`,
        transition: `background ${SAKURA_STORY.panelMs}ms ${SAKURA_STORY.spring}`,
      }}
    >
      <span
        className="absolute top-0.5 h-[22px] w-[22px] rounded-full bg-white"
        style={{
          left: on ? 'calc(100% - 24px)' : 2,
          boxShadow: SAKURA_STORY.shadow,
          transition: `left ${SAKURA_STORY.panelMs}ms ${SAKURA_STORY.spring}`,
        }}
      />
    </button>
  )
}

export function SakuraStorySectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="px-4 py-2">
      {en ? (
        <p
          style={sakuraStoryMetaStyle({
            fontSize: 11,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: SAKURA_STORY.muted,
          })}
        >
          {en}
        </p>
      ) : null}
      <p style={sakuraStoryTitleStyle({ fontSize: 14, marginTop: en ? 2 : 0 })}>{title}</p>
    </div>
  )
}

export function SakuraStoryChevron() {
  return (
    <span aria-hidden style={{ ...sakuraStoryMetaStyle({ fontSize: 16, color: SAKURA_STORY.muted }) }}>
      ›
    </span>
  )
}

export function SakuraStoryRangeTrack({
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
        style={{ height: 4, background: 'rgba(185,149,162,0.22)' }}
      />
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full"
        style={{ width: `${pct * 100}%`, height: 4, background: SAKURA_STORY.accent }}
      />
      <div
        className="absolute top-1/2 h-[22px] w-[22px] -translate-y-1/2 rounded-full"
        style={{
          left: `calc(${pct * 100}% - 11px)`,
          background: SAKURA_STORY.white,
          border: `1px solid ${SAKURA_STORY.glassBorder}`,
          boxShadow: SAKURA_STORY.shadow,
          transform: `translateY(-50%) scale(${dragging ? 1.1 : 1})`,
          transition: `transform ${SAKURA_STORY.pressMs}ms ${SAKURA_STORY.spring}`,
        }}
      />
    </div>
  )
}

export function SakuraStorySolidButton({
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
      className={`wx-sakura-story-press px-4 py-2 disabled:opacity-50 ${className}`}
      style={{
        ...sakuraStoryFontStyle({
          fontSize: 13,
          fontWeight: 600,
          color: primary ? SAKURA_STORY.white : SAKURA_STORY.ink,
        }),
        ...sakuraStorySurface(
          primary
            ? `linear-gradient(135deg, ${SAKURA_STORY.selfBubbleTop} 0%, ${SAKURA_STORY.accent} 100%)`
            : SAKURA_STORY.white,
          {
            radius: SAKURA_STORY.pillRadius,
            border: primary ? SAKURA_STORY.accent : SAKURA_STORY.glassBorder,
            blur: 'none',
            shadow: primary ? SAKURA_STORY.shadow : 'none',
          },
        ),
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }}
    >
      {children}
    </button>
  )
}

export function SakuraStoryMenuEntryRow({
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
      className="wx-sakura-story-press wx-sakura-story-hover-float flex w-full items-center gap-3 px-3 py-2.5 text-left"
      style={{
        animationDelay: `${index * 20}ms`,
        borderBottom: `1px solid ${SAKURA_STORY.glassBorder}`,
      }}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center"
        style={{
          background: `linear-gradient(160deg, #FFF5F7 0%, #FFD6E4 100%)`,
          color: SAKURA_STORY.deep,
          clipPath: 'ellipse(48% 42% at 50% 52%)',
          borderRadius: '46% 54% 48% 52% / 52% 46% 54% 48%',
          boxShadow: SAKURA_STORY.shadow,
        }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate" style={sakuraStoryFontStyle({ fontSize: 14 })}>
        {label}
      </span>
      <span style={sakuraStoryPriceStyle({ fontSize: 12 })}>{hint ?? '···'}</span>
    </button>
  )
}

export function SakuraStoryIconBtn({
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
      className={`wx-sakura-story-press flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-50 ${className}`}
      style={{
        color: active ? SAKURA_STORY.accent : SAKURA_STORY.deep,
        background: 'transparent',
        border: 'none',
      }}
    >
      {children}
    </button>
  )
}

export function SakuraStoryPlusBtn({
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
      className="wx-sakura-story-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
      style={{
        background: active ? 'rgba(240,140,175,0.16)' : 'transparent',
        color: SAKURA_STORY.accent,
        border: `2px solid ${SAKURA_STORY.accent}`,
        fontSize: 22,
        fontWeight: 600,
        lineHeight: 1,
        transform: active ? 'rotate(45deg)' : undefined,
        transition: `transform ${SAKURA_STORY.panelMs}ms ${SAKURA_STORY.spring}, background ${SAKURA_STORY.panelMs}ms ease-out`,
      }}
    >
      ＋
    </button>
  )
}

export function SakuraStorySendBtn({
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
      className="wx-sakura-story-press relative flex shrink-0 items-center justify-center rounded-full disabled:opacity-45"
      style={{
        width: SAKURA_STORY.sendBtn,
        height: SAKURA_STORY.sendBtn,
        background: `linear-gradient(135deg, ${SAKURA_STORY.selfBubbleTop} 0%, ${SAKURA_STORY.accent} 100%)`,
        color: SAKURA_STORY.white,
        boxShadow: SAKURA_STORY.shadow,
      }}
    >
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4 11.5 19 4l-5.5 16-2.2-6.3L4 11.5Z"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity={0.2}
        />
      </svg>
      {bursting ? (
        <>
          <span
            className="pointer-events-none absolute"
            aria-hidden
            style={
              {
                left: '50%',
                top: '40%',
                ['--dx' as string]: '14px',
                ['--dy' as string]: '-18px',
                animation: `wxSakuraStoryPetalBurst ${SAKURA_STORY.sendMs}ms ${SAKURA_STORY.ease} both`,
              } as CSSProperties
            }
          >
            <SakuraPetalSvg size={10} color={SAKURA_STORY.primary} opacity={0.9} />
          </span>
          <span
            className="pointer-events-none absolute"
            aria-hidden
            style={
              {
                left: '50%',
                top: '45%',
                ['--dx' as string]: '-12px',
                ['--dy' as string]: '-10px',
                animation: `wxSakuraStoryPetalBurst ${SAKURA_STORY.sendMs}ms ${SAKURA_STORY.ease} 40ms both`,
              } as CSSProperties
            }
          >
            <SakuraPetalSvg size={9} color={SAKURA_STORY.accent} opacity={0.85} />
          </span>
        </>
      ) : null}
    </button>
  )
}

export function SakuraStoryBackArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 6 9 12l6 6"
        stroke={SAKURA_STORY.deep}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SakuraStoryClockIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="13.2" r="6.6" stroke={SAKURA_STORY.deep} strokeWidth={1.8} />
      <path
        d="M12 10.4v3L14.2 14.8"
        stroke={SAKURA_STORY.deep}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 2.8c.7 1.1 1 2.1.7 2.9.9-.2 1.7.1 2.4.7-.8.5-1.8.6-2.6.4.3.8.1 1.8-.6 2.8-.7-1-.9-2-.6-2.8-.8.2-1.8.1-2.6-.4.7-.6 1.5-.9 2.4-.7-.3-.8 0-1.8.7-2.9Z"
        fill={SAKURA_STORY.primary}
        stroke={SAKURA_STORY.deep}
        strokeWidth={0.8}
      />
      <circle cx="12" cy="6.4" r="0.9" fill={SAKURA_STORY.matcha} />
    </svg>
  )
}

export function SakuraStoryBudIcon({ alert = false }: { alert?: boolean }) {
  return (
    <span className="relative inline-flex" aria-hidden>
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 20c-3.2-1.4-5.2-3.8-5.2-6.6C6.8 9.8 9 7.6 12 7.6s5.2 2.2 5.2 5.8c0 2.8-2 5.2-5.2 6.6Z"
          fill={alert ? SAKURA_STORY.accent : SAKURA_STORY.primary}
          stroke={SAKURA_STORY.deep}
          strokeWidth={1.2}
        />
        <path
          d="M12 7.6c-.4-1.8.1-3.4 1.2-4.4"
          stroke={SAKURA_STORY.matcha}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path
          d="M12 7.6c.5-1.5 1.6-2.6 3-3"
          stroke={SAKURA_STORY.matcha}
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.75}
        />
        <circle cx="12" cy="13.2" r="1.2" fill={SAKURA_STORY.white} opacity={0.85} />
      </svg>
      {alert ? (
        <span
          className="pointer-events-none absolute"
          style={{
            right: -2,
            top: 0,
            animation: `wxSakuraStoryBudFall 0.9s ${SAKURA_STORY.ease} infinite`,
          }}
        >
          <SakuraPetalSvg size={8} color={SAKURA_STORY.accent} opacity={0.9} />
        </span>
      ) : null}
    </span>
  )
}

export function SakuraStoryPetalDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      <SakuraPetalSvg size={8} color={SAKURA_STORY.primary} opacity={0.85} />
      <SakuraPetalSvg size={8} color={SAKURA_STORY.accent} opacity={0.85} />
      <SakuraPetalSvg size={8} color={SAKURA_STORY.matcha} opacity={0.8} />
    </span>
  )
}

export function SakuraStoryFlowerFaceIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden>
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M12 4.2c.7 1.1 1 2 .7 2.8.8-.2 1.6.1 2.2.7-.7.4-1.6.6-2.3.4.2.7 0 1.6-.6 2.5-.6-.9-.8-1.8-.6-2.5-.7.2-1.6.0-2.3-.4.6-.6 1.4-.9 2.2-.7-.3-.8 0-1.7.7-2.8Z"
          fill={SAKURA_STORY.primary}
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
      <circle cx="12" cy="12" r="3.6" fill={SAKURA_STORY.white} stroke={SAKURA_STORY.deep} strokeWidth={1.1} />
      <circle cx="10.6" cy="11.4" r="0.7" fill={SAKURA_STORY.deep} />
      <circle cx="13.4" cy="11.4" r="0.7" fill={SAKURA_STORY.deep} />
      <path
        d="M10.4 13.2c.5.7 1.1 1 1.6 1s1.1-.3 1.6-1"
        stroke={SAKURA_STORY.deep}
        strokeWidth={1.2}
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SakuraStorySegmented({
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
        borderRadius: SAKURA_STORY.pillRadius,
        border: `1px solid ${SAKURA_STORY.glassBorder}`,
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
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
              ...sakuraStoryFontStyle({
                fontSize: 12,
                fontWeight: on ? 600 : 400,
                color: on ? SAKURA_STORY.accent : SAKURA_STORY.muted,
              }),
              background: on ? 'rgba(255,255,255,0.92)' : 'transparent',
              borderRadius: SAKURA_STORY.pillRadius,
              boxShadow: on ? SAKURA_STORY.shadow : 'none',
              transition: `background 250ms ${SAKURA_STORY.ease}, color 250ms ${SAKURA_STORY.ease}, box-shadow 250ms ${SAKURA_STORY.ease}`,
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export const SAKURA_STORY_PLUS_MENU_HEIGHT_PX = 240 + SAKURA_STORY.plusMenuExtraPx

export function SakuraStoryAvatarRing({
  size = SAKURA_STORY.avatar + 10,
}: {
  size?: number
}) {
  const r = size / 2
  return (
    <svg
      className="pointer-events-none absolute"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        overflow: 'visible',
      }}
      aria-hidden
    >
      {[0, 72, 144, 216, 288].map((deg) => {
        const rad = ((deg - 90) * Math.PI) / 180
        const cx = r + Math.cos(rad) * (r - 3)
        const cy = r + Math.sin(rad) * (r - 3)
        return (
          <g key={deg} transform={`translate(${cx} ${cy}) rotate(${deg})`}>
            <path
              d="M0 -5.2c.9 1.4 1.2 2.6.9 3.6 1.1-.2 2.1.1 2.9.9-1 .6-2.1.7-3.1.5.3 1 .1 2.2-.8 3.4-.9-1.2-1.1-2.4-.8-3.4-1 .2-2.1.1-3.1-.5.8-.8 1.8-1.1 2.9-.9-.3-1 0-2.2.9-3.6Z"
              fill={SAKURA_STORY.primary}
              opacity={0.75}
            />
          </g>
        )
      })}
    </svg>
  )
}

export function SakuraStoryHeaderBranchSilhouette({
  color = SAKURA_STORY.deep,
}: {
  color?: string
}) {
  return (
    <svg
      className="pointer-events-none"
      width={56}
      height={36}
      viewBox="0 0 56 36"
      fill="none"
      aria-hidden
      style={{ opacity: 0.28 }}
    >
      <path
        d="M4 30c10-2 18-10 24-18 3-4 7-8 14-10"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path d="M28 12c2-3 4-4 6-4" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M20 20c1.5-2.5 3.5-3.5 5.5-3.2" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
      <ellipse cx="40" cy="8" rx="3.2" ry="2.2" fill={color} transform="rotate(-28 40 8)" />
      <ellipse cx="46" cy="11" rx="2.6" ry="1.8" fill={color} transform="rotate(18 46 11)" />
      <ellipse cx="36" cy="14" rx="2.8" ry="1.9" fill={color} transform="rotate(-10 36 14)" />
      <ellipse cx="26" cy="18" rx="2.4" ry="1.6" fill={color} transform="rotate(22 26 18)" />
      <circle cx="42" cy="10" r="1" fill={SAKURA_STORY.matcha} opacity={0.7} />
    </svg>
  )
}
