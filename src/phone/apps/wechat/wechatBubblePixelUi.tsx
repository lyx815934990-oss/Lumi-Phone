import type { CSSProperties, ReactNode } from 'react'
import { steps } from 'framer-motion'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 复古掌机像素风色板与动效 */
export const PIXEL = {
  bg: '#0F1A1E',
  bgDay: '#1E3038',
  bgDusk: '#2E2438',
  bgNight: '#0F1A1E',
  chrome: '#1A2429',
  otherBubble: '#2A3B3F',
  selfBubble: '#1E3A34',
  mint: '#7FD1B9',
  yellow: '#F2C14E',
  danger: '#E05B5B',
  white: '#F5F7F6',
  muted: '#8FA3A8',
  black: '#0A1012',
  border: 2,
  radius: 0,
  headerH: 64,
  inputH: 72,
  avatar: 46,
  /** 外置功能键最小点按区 */
  iconBtn: 44,
  bodySize: 14,
  /** 14px 整数倍：正文 14 / 标注 14 */
  captionSize: 14,
  lineHeight: 28,
  enterMs: 200,
  shutterMs: 80,
  backFlashMs: 150,
  cursorMs: 500,
  steps: 4,
  gridPx: 4,
  plusMenuExtraPx: 48,
  /** 优先本机 Zpix；CDN 缝合像素按 unicode-range 分包；monospace 兜底 */
  font: '"Zpix", "Fusion Pixel", ui-monospace, monospace',
} as const

/** jsDelivr：Fusion Pixel 12px 等比 · unicode-range 分包 CSS（勿引整包 TTF） */
export const PIXEL_FONT_CSS_HREFS = [
  'https://cdn.jsdelivr.net/npm/@vp-tw/cjk-web-fonts-fusion-pixel-font@0.0.1/dist/12px/proportional/latin/Fusion-Pixel-12px-Proportional-Latin.css',
  'https://cdn.jsdelivr.net/npm/@vp-tw/cjk-web-fonts-fusion-pixel-font@0.0.1/dist/12px/proportional/zh_hans/Fusion-Pixel-12px-Proportional-Simplified-Chinese.css',
] as const

export const PIXEL_PRESET_MARK = '--wx-pixel-preset'
export const PIXEL_PERIOD_MARK = '--wx-pixel-period'

export type PixelPeriod = 'day' | 'dusk' | 'night'

export function pixelPeriodFromHour(hour: number): PixelPeriod {
  const h = ((Math.floor(hour) % 24) + 24) % 24
  if (h >= 6 && h < 17) return 'day'
  if (h >= 17 && h < 20) return 'dusk'
  return 'night'
}

export function pixelBgForPeriod(period: PixelPeriod): string {
  if (period === 'day') return PIXEL.bgDay
  if (period === 'dusk') return PIXEL.bgDusk
  return PIXEL.bgNight
}

export function isPixelPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'pixel' || bubble?.messengerBubbleStyle === 'pixel') {
    return true
  }
  return (theme.chatSkinOverrides?.[PIXEL_PRESET_MARK] ?? '').trim() === '1'
}

/** Motion 阶梯缓动（CSS `steps(n)` 字符串不在 Easing 联合类型里） */
export const PIXEL_STEPS_EASE = steps(PIXEL.steps)

export const PIXEL_ENTER_TRANSITION = {
  duration: PIXEL.enterMs / 1000,
  ease: PIXEL_STEPS_EASE,
}

export const PIXEL_ENTER_INITIAL = {
  opacity: 0,
  y: -2,
  clipPath: 'inset(0 0 100% 0)',
}

export const PIXEL_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
  clipPath: 'inset(0 0 0% 0)',
}

export function pixelFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: PIXEL.font,
    fontSize: PIXEL.bodySize,
    lineHeight: `${PIXEL.lineHeight}px`,
    letterSpacing: 0,
    WebkitFontSmoothing: 'none',
    MozOsxFontSmoothing: 'unset',
    fontSmooth: 'never',
    imageRendering: 'pixelated',
    textRendering: 'geometricPrecision',
    ...extra,
  } as CSSProperties
}

export function pixelCaptionStyle(extra?: CSSProperties): CSSProperties {
  return pixelFontStyle({
    fontSize: PIXEL.captionSize,
    lineHeight: `${PIXEL.lineHeight}px`,
    color: PIXEL.muted,
    ...extra,
  })
}

/** 4px 像素网格叠层（透明 0.05） */
export function pixelGridBackground(baseColor: string): CSSProperties {
  const line = 'rgba(255,255,255,0.05)'
  return {
    backgroundColor: baseColor,
    backgroundImage: `
      linear-gradient(${line} 1px, transparent 1px),
      linear-gradient(90deg, ${line} 1px, transparent 1px)
    `,
    backgroundSize: `${PIXEL.gridPx}px ${PIXEL.gridPx}px`,
    imageRendering: 'pixelated',
  }
}

export function pixelSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: PIXEL.yellow,
    rpBg: PIXEL.danger,
    rpBorder: PIXEL.white,
    rpText: PIXEL.white,
    rpTag: 'rgba(245,247,246,0.75)',
    surface: PIXEL.chrome,
    ink: PIXEL.white,
    muted: PIXEL.muted,
    tfPending: PIXEL.mint,
    voiceSelfBg: PIXEL.selfBubble,
    voiceOtherBg: PIXEL.otherBubble,
    voiceWaveActive: PIXEL.mint,
  })
}

export function pixelCssVars(period: PixelPeriod = 'night'): Record<string, string> {
  const bg = pixelBgForPeriod(period)
  return {
    [PIXEL_PRESET_MARK]: '1',
    [PIXEL_PERIOD_MARK]: period,
    '--wx-chat-room-bg': bg,
    '--wx-pixel-mint': PIXEL.mint,
    '--wx-pixel-yellow': PIXEL.yellow,
    '--wx-pixel-danger': PIXEL.danger,
    '--wx-pixel-chrome': PIXEL.chrome,
    '--wx-pixel-font': PIXEL.font,
    '--wx-text': PIXEL.white,
    '--wx-text-muted': PIXEL.muted,
    '--wx-self-bubble-bg': PIXEL.selfBubble,
    '--wx-other-bubble-bg': PIXEL.otherBubble,
    '--wx-self-bubble-text': PIXEL.white,
    '--wx-other-bubble-text': PIXEL.white,
    ...pixelSpecialSkinOverrides(),
    '--wx-chat-input-bar-bg': PIXEL.chrome,
    '--wx-chat-input-bar-border': PIXEL.white,
    '--wx-input-bg': PIXEL.black,
    '--wx-plus-tile-bg': PIXEL.chrome,
    '--wx-plus-icon-color': PIXEL.mint,
    '--wx-plus-label-color': PIXEL.white,
    '--wx-chat-font': PIXEL.font,
  }
}

/** 注入 Fusion Pixel 分包 CSS + Zpix/Fusion Pixel 别名；全程 font-display: swap */
export function PixelFontFaces() {
  return (
    <>
      {PIXEL_FONT_CSS_HREFS.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      <style>{`
        /* 本机已装 Zpix 时优先；否则走下方 Fusion Pixel 别名 → CDN 分包 */
        @font-face {
          font-family: "Zpix";
          src: local("Zpix"), local("zpix");
          font-display: swap;
          font-weight: 400;
          font-style: normal;
        }
        /* 本机若装了 Fusion Pixel 族名则命中；否则靠下方栈里的 CDN 分包族名 */
        @font-face {
          font-family: "Fusion Pixel";
          src: local("Fusion Pixel"),
               local("Fusion Pixel 12px Proportional Simplified Chinese"),
               local("Fusion Pixel 12px Proportional Latin");
          font-display: swap;
          font-weight: 400;
          font-style: normal;
        }
        @keyframes wxPixelCursorBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes wxPixelBarFlash {
          0%, 100% { background-color: ${PIXEL.danger}; }
          50% { background-color: ${PIXEL.yellow}; }
        }
        @keyframes wxPixelBackFlash {
          0%, 100% { color: ${PIXEL.white}; }
          30%, 70% { color: ${PIXEL.yellow}; }
        }
        @keyframes wxPixelShutter {
          0%, 100% { opacity: 0; }
          10%, 40% { opacity: 1; }
        }
        @keyframes wxPixelMenuReveal {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes wxPixelTextBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0.15; }
        }
        .wx-pixel-hard {
          font-family: ${PIXEL.font};
          image-rendering: pixelated;
          -webkit-font-smoothing: none;
          font-smooth: never;
          letter-spacing: 0;
        }
        /*
          用户栈："Zpix", "Fusion Pixel", ui-monospace, monospace
          其后追加 CDN 分包真实族名，保证未装本机字体时仍按 unicode-range 拉 woff2
        */
        [data-wx-pixel-scope],
        [data-wx-pixel-scope] button,
        [data-wx-pixel-scope] input,
        [data-wx-pixel-scope] textarea {
          font-family: "Zpix", "Fusion Pixel",
            "Fusion Pixel 12px Proportional Simplified Chinese",
            "Fusion Pixel 12px Proportional Latin",
            ui-monospace, monospace;
          -webkit-font-smoothing: none;
          letter-spacing: 0;
        }
        /* 深色聊天/设置底上，Tailwind text-black 会看不见 */
        [data-wx-pixel-scope] .text-black,
        [data-wx-pixel-settings] .text-black {
          color: ${PIXEL.white} !important;
        }
        [data-wx-pixel-settings] .text-\\[\\#8e8e8e\\],
        [data-wx-pixel-settings] .text-\\[\\#576b95\\] {
          color: ${PIXEL.mint} !important;
        }
      `}</style>
    </>
  )
}

function PixelCorner({ place }: { place: 'tl' | 'tr' | 'bl' | 'br' }) {
  const base: CSSProperties = {
    position: 'absolute',
    width: 6,
    height: 6,
    background: PIXEL.white,
    pointerEvents: 'none',
  }
  if (place === 'tl') return <span style={{ ...base, top: -2, left: -2 }} aria-hidden />
  if (place === 'tr') return <span style={{ ...base, top: -2, right: -2 }} aria-hidden />
  if (place === 'bl') return <span style={{ ...base, bottom: -2, left: -2 }} aria-hidden />
  return <span style={{ ...base, bottom: -2, right: -2 }} aria-hidden />
}

export function PixelDialogFrame({
  children,
  className = '',
  style,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`relative ${className}`}
      style={{
        background: PIXEL.chrome,
        border: `${PIXEL.border}px solid ${PIXEL.white}`,
        borderRadius: PIXEL.radius,
        boxShadow: 'none',
        ...style,
      }}
    >
      <PixelCorner place="tl" />
      <PixelCorner place="tr" />
      <PixelCorner place="bl" />
      <PixelCorner place="br" />
      {children}
    </div>
  )
}

export function PixelStatBars({
  moodPct = 72,
  staminaPct = 58,
  abnormal = false,
  onClick,
}: {
  moodPct?: number
  staminaPct?: number
  abnormal?: boolean
  onClick?: () => void
}) {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
  const mood = clamp(moodPct)
  const stamina = clamp(staminaPct)
  const Bar = ({
    label,
    pct,
    color,
  }: {
    label: string
    pct: number
    color: string
  }) => (
    <div className="flex items-center gap-1.5">
      <span style={pixelCaptionStyle({ color: PIXEL.white, width: 20, fontSize: 14, lineHeight: '14px' })}>
        {label}
      </span>
      <div
        style={{
          width: 52,
          height: 10,
          background: PIXEL.black,
          border: `2px solid ${PIXEL.white}`,
          imageRendering: 'pixelated',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: abnormal && pct < 40 ? PIXEL.danger : color,
            animation: abnormal && pct < 40 ? 'wxPixelBarFlash 0.4s steps(2) 3' : undefined,
          }}
        />
      </div>
    </div>
  )
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className="flex flex-col gap-0.5 border-0 bg-transparent p-0 text-left active:opacity-70 disabled:opacity-100"
      aria-label="体征与心理监测"
    >
      <Bar label="♥" pct={mood} color={PIXEL.mint} />
      <Bar label="⚡" pct={stamina} color={PIXEL.yellow} />
    </button>
  )
}

export function PixelRpgSubtitle({
  level = 12,
  affectionStars = 3,
}: {
  level?: number | string
  affectionStars?: number
}) {
  const stars = Math.max(0, Math.min(4, Math.round(affectionStars)))
  const filled = '★'.repeat(stars)
  const empty = '☆'.repeat(4 - stars)
  return (
    <p className="mt-0.5 truncate" style={pixelCaptionStyle({ color: PIXEL.mint, textTransform: 'none' })}>
      {`Lv.${level} · 好度 ${filled}${empty}`}
    </p>
  )
}

export function PixelMsgMeta({
  timeLabel,
  readLabel,
  align = 'left',
}: {
  timeLabel: string
  readLabel?: string
  align?: 'left' | 'right'
}) {
  const text = [timeLabel, readLabel].filter(Boolean).join(' · ')
  return (
    <p
      className="mb-1"
      style={{
        ...pixelCaptionStyle({ color: PIXEL.muted }),
        textAlign: align,
      }}
    >
      {text}
    </p>
  )
}

/** 像素「翻译」：硬边黄框方块，静置 0.55 / 悬停 1 */
export function PixelTranslateToggle({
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
      className="wx-pixel-translate-btn inline-block shrink-0 whitespace-nowrap border-0 bg-transparent px-0.5 py-0"
      style={{
        ...pixelFontStyle({
          fontSize: 11,
          lineHeight: '14px',
          color: open ? PIXEL.yellow : PIXEL.mint,
          opacity: open ? 1 : 0.5,
          transition: `opacity ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
        }),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.5'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '[收起]' : '[译]'}
    </button>
  )
}

/** 气泡下方译文折叠条：左黄竖线 + 像素字（不展示语种） */
export function PixelTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative w-full max-w-full"
      style={{
        marginTop: 0,
        paddingLeft: 10,
        paddingRight: 8,
        paddingTop: 6,
        paddingBottom: 6,
        background: PIXEL.chrome,
        border: `2px solid ${PIXEL.chrome}`,
        borderTop: 'none',
        borderRadius: 0,
        boxShadow: 'none',
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 2,
          background: PIXEL.yellow,
        }}
      />
      <p
        style={{
          ...pixelFontStyle({
            color: PIXEL.white,
            margin: 0,
            wordBreak: 'break-word',
          }),
        }}
      >
        {trimmed}
      </p>
    </div>
  )
}

/** 像素外置功能键：硬边方块，最小 44×44 */
export function PixelIconButton({
  label,
  onClick,
  color = PIXEL.white,
  children,
  wide = false,
}: {
  label: string
  onClick?: () => void
  color?: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="shrink-0 active:opacity-70"
      style={{
        ...pixelFontStyle({
          color,
          fontSize: wide ? 12 : 20,
          lineHeight: `${PIXEL.iconBtn}px`,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: wide ? 52 : PIXEL.iconBtn,
          height: PIXEL.iconBtn,
          minWidth: wide ? 52 : PIXEL.iconBtn,
          minHeight: PIXEL.iconBtn,
          background: PIXEL.black,
          border: `2px solid ${color}`,
          borderRadius: 0,
          padding: 0,
        }),
      }}
    >
      {children}
    </button>
  )
}

/** 像素 A 键发送钮 */
export function PixelAButton({
  pressed,
  disabled,
  onClick,
}: {
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="发送"
      className="shrink-0 disabled:pointer-events-none disabled:opacity-40"
      style={{
        width: PIXEL.iconBtn,
        height: PIXEL.iconBtn,
        background: PIXEL.yellow,
        border: `2px solid ${PIXEL.black}`,
        borderRadius: 2,
        boxShadow: pressed ? 'none' : `0 3px 0 ${PIXEL.black}`,
        transform: pressed ? 'translateY(3px)' : 'translateY(0)',
        transition: `transform ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
        color: PIXEL.black,
        ...pixelFontStyle({
          fontSize: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }),
      }}
    >
      ▲
    </button>
  )
}

/** ON/OFF 像素方块拨杆 */
export function PixelOnOffToggle({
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
      className="shrink-0 active:opacity-70 disabled:opacity-40"
      style={{
        ...pixelFontStyle({
          fontSize: 12,
          lineHeight: '20px',
          color: on ? PIXEL.black : PIXEL.muted,
          background: on ? PIXEL.mint : PIXEL.black,
          border: `2px solid ${PIXEL.white}`,
          borderRadius: 0,
          padding: '2px 8px',
          minWidth: 52,
          textAlign: 'center',
          transition: `background ${PIXEL.enterMs}ms steps(${PIXEL.steps}), color ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
        }),
      }}
    >
      {on ? 'ON' : 'OFF'}
    </button>
  )
}

/** 黑底白框操作钮；primary 时黄底黑字 */
export function PixelActionButton({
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
      className={`active:opacity-70 disabled:opacity-40 ${className}`}
      style={{
        ...pixelFontStyle({
          fontSize: 14,
          lineHeight: '28px',
          color: primary ? PIXEL.black : PIXEL.white,
          background: primary ? PIXEL.yellow : PIXEL.black,
          border: `2px solid ${PIXEL.white}`,
          borderRadius: 0,
          padding: '6px 12px',
          width: '100%',
          textAlign: 'center',
          transition: `background ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
        }),
      }}
    >
      {children}
    </button>
  )
}

/** 黄描边像素按钮（生成状态等） */
export function PixelOutlineButton({
  children,
  onClick,
  disabled = false,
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
      onClick={onClick}
      disabled={disabled}
      className={`active:opacity-70 disabled:opacity-40 ${className}`}
      style={{
        ...pixelFontStyle({
          fontSize: 12,
          lineHeight: '20px',
          color: PIXEL.yellow,
          background: PIXEL.chrome,
          border: `2px solid ${PIXEL.yellow}`,
          borderRadius: 0,
          padding: '4px 10px',
          transition: `opacity ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
        }),
      }}
    >
      {children}
    </button>
  )
}

/** 功能菜单行：▶ 光标 + 薄荷绿字 */
export function PixelMenuEntryRow({
  label,
  onClick,
  disabled = false,
  selected = false,
  index = 0,
}: {
  label: string
  onClick?: () => void
  disabled?: boolean
  selected?: boolean
  /** 步进入场延迟序号 */
  index?: number
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center gap-2 border-0 bg-transparent text-left disabled:opacity-35"
      style={{
        ...pixelFontStyle({
          fontSize: 14,
          lineHeight: '28px',
          color: selected ? PIXEL.yellow : PIXEL.mint,
          padding: '6px 4px',
          animation: `wxPixelMenuReveal ${PIXEL.enterMs}ms steps(${PIXEL.steps}) both`,
          animationDelay: `${index * 50}ms`,
        }),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.dataset.hover = '1'
      }}
      onMouseLeave={(e) => {
        delete e.currentTarget.dataset.hover
      }}
    >
      <span
        className="w-4 shrink-0"
        style={{
          color: selected ? PIXEL.yellow : PIXEL.mint,
          opacity: selected ? 1 : 0.35,
          animation: selected ? `wxPixelCursorBlink ${PIXEL.cursorMs}ms steps(1) infinite` : undefined,
        }}
        aria-hidden
      >
        ▶
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  )
}

export function PixelChevron() {
  return (
    <span
      className="shrink-0"
      style={pixelFontStyle({ fontSize: 14, color: PIXEL.muted, lineHeight: '14px' })}
      aria-hidden
    >
      ▶
    </span>
  )
}

export function PixelSectionTitle({ title }: { title: string }) {
  return (
    <p
      className="mx-3 mt-4 mb-1"
      style={pixelFontStyle({
        fontSize: 12,
        color: PIXEL.yellow,
        lineHeight: '24px',
      })}
    >
      {`◆ ${title}`}
    </p>
  )
}

/** 像素血条（与顶栏 ♥/⚡ 同材质） */
export function PixelMeterBar({
  label,
  pct,
  color = PIXEL.mint,
  abnormal = false,
}: {
  label: string
  pct: number
  color?: string
  abnormal?: boolean
}) {
  const v = Math.max(0, Math.min(100, Math.round(pct)))
  return (
    <div className="flex items-center gap-2 py-1">
      <span style={pixelCaptionStyle({ color: PIXEL.white, width: 56, fontSize: 12, lineHeight: '14px' })}>
        {label}
      </span>
      <div
        className="min-w-0 flex-1"
        style={{
          height: 12,
          background: PIXEL.black,
          border: `2px solid ${PIXEL.white}`,
          imageRendering: 'pixelated',
        }}
      >
        <div
          style={{
            width: `${v}%`,
            height: '100%',
            background: abnormal && v < 40 ? PIXEL.danger : color,
            animation: abnormal && v < 40 ? 'wxPixelBarFlash 0.4s steps(2) 3' : undefined,
            transition: `width ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
          }}
        />
      </div>
      <span
        className="w-10 shrink-0 text-right tabular-nums"
        style={pixelCaptionStyle({ color: PIXEL.muted, fontSize: 12, lineHeight: '14px' })}
      >
        {v}
      </span>
    </div>
  )
}

/** 分段：2px 白框方块组，选中黄底黑字 */
export function PixelSegmented({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-0" role="tablist">
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(opt.id)}
            className="border-0 active:opacity-70"
            style={pixelFontStyle({
              fontSize: 12,
              lineHeight: '22px',
              color: on ? PIXEL.black : PIXEL.white,
              background: on ? PIXEL.yellow : PIXEL.black,
              border: `2px solid ${PIXEL.white}`,
              borderRadius: 0,
              padding: '4px 10px',
              marginLeft: -2,
              transition: `background ${PIXEL.enterMs}ms steps(${PIXEL.steps}), color ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * 像素血条滑杆：薄荷绿方块填充 + 深色剩余格 + 闪烁像素滑块。
 * 受控显示用 value；拖动由外层 CommitOnRelease / 直接 onChange 驱动。
 */
export function PixelHpRangeTrack({
  value,
  min,
  max,
  segments = 20,
}: {
  value: number
  min: number
  max: number
  segments?: number
}) {
  const pct = max <= min ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)))
  const filled = Math.round(pct * segments)
  const thumbAt = Math.max(0, Math.min(segments - 1, filled > 0 ? filled - 1 : 0))
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-stretch gap-px px-0.5"
      style={{
        border: `2px solid ${PIXEL.white}`,
        background: PIXEL.black,
        imageRendering: 'pixelated',
      }}
      aria-hidden
    >
      {Array.from({ length: segments }, (_, i) => {
        const on = i < filled
        const isThumb = i === thumbAt
        return (
          <div
            key={i}
            className="min-w-0 flex-1"
            style={{
              background: on ? PIXEL.mint : PIXEL.chrome,
              outline: isThumb ? `1px solid ${PIXEL.yellow}` : undefined,
              outlineOffset: -1,
              animation: isThumb
                ? `wxPixelCursorBlink ${PIXEL.cursorMs}ms steps(1) infinite`
                : undefined,
            }}
          />
        )
      })}
    </div>
  )
}
