import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 老式诺基亚单色 LCD 屏：仅深绿黑 / 浅绿两阶，零外挂字体 */
export const NOKIA_LCD = {
  /** 经典 LCD 绿灰底 */
  bg: '#9CB23E',
  /** 深绿黑（像素“开”） */
  ink: '#2E3A1F',
  /** 浅绿（像素“关”/高亮底） */
  lite: '#C5D18A',
  /** 输入框白绿底 */
  inputBg: '#DCE6A8',
  /** 机身深灰边框 */
  chassis: '#3A3A3A',
  chassisDark: '#2A2A2A',
  headerH: 48,
  inputH: 56,
  bodySize: 14,
  metaSize: 12,
  titleSize: 14,
  radius: 2,
  border: 2,
  enterMs: 100,
  hoverMs: 150,
  shutterMs: 150,
  pressMs: 100,
  cursorMs: 500,
  blinkMs: 400,
  phoneMax: 420,
  plusMenuExtraPx: 80,
  font: '"Courier New", "PingFang SC", "Microsoft YaHei", monospace',
} as const

export const NOKIA_LCD_PRESET_MARK = '--wx-nokia-lcd-preset'

export function isNokiaLcdPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'nokia-lcd' || bubble?.messengerBubbleStyle === 'nokia-lcd') {
    return true
  }
  return (theme.chatSkinOverrides?.[NOKIA_LCD_PRESET_MARK] ?? '').trim() === '1'
}

export const NOKIA_LCD_ENTER_TRANSITION = {
  duration: NOKIA_LCD.enterMs / 1000,
  ease: 'linear' as const,
}

export const NOKIA_LCD_ENTER_INITIAL = {
  opacity: 0,
}

export const NOKIA_LCD_ENTER_ANIMATE = {
  opacity: 1,
}

export function nokiaLcdFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: NOKIA_LCD.font,
    fontSize: NOKIA_LCD.bodySize,
    lineHeight: 1.6,
    letterSpacing: 0,
    color: NOKIA_LCD.ink,
    WebkitFontSmoothing: 'none',
    MozOsxFontSmoothing: 'unset',
    ...extra,
  }
}

export function nokiaLcdMetaStyle(extra?: CSSProperties): CSSProperties {
  return nokiaLcdFontStyle({
    fontSize: NOKIA_LCD.metaSize,
    lineHeight: 1.4,
    ...extra,
  })
}

/** 英文标题像素粗体模拟 */
export function nokiaLcdPixelBoldStyle(extra?: CSSProperties): CSSProperties {
  return nokiaLcdFontStyle({
    fontWeight: 700,
    textShadow: `1px 1px 0 rgba(46,58,31,0.3)`,
    ...extra,
  })
}

export function nokiaLcdSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: NOKIA_LCD.ink,
    rpBg: NOKIA_LCD.ink,
    rpBorder: NOKIA_LCD.ink,
    rpText: NOKIA_LCD.lite,
    rpTag: NOKIA_LCD.bg,
    surface: NOKIA_LCD.lite,
    ink: NOKIA_LCD.ink,
    muted: NOKIA_LCD.ink,
    tfPending: NOKIA_LCD.ink,
  })
}

export function nokiaLcdCssVars(): Record<string, string> {
  return {
    [NOKIA_LCD_PRESET_MARK]: '1',
    '--wx-chat-room-bg': NOKIA_LCD.bg,
    '--wx-nokia-lcd-ink': NOKIA_LCD.ink,
    '--wx-nokia-lcd-lite': NOKIA_LCD.lite,
    '--wx-nokia-lcd-input': NOKIA_LCD.inputBg,
    '--wx-nokia-lcd-font': NOKIA_LCD.font,
    '--wx-text': NOKIA_LCD.ink,
    '--wx-text-muted': NOKIA_LCD.ink,
    '--wx-self-bubble-bg': NOKIA_LCD.lite,
    '--wx-other-bubble-bg': NOKIA_LCD.lite,
    '--wx-self-bubble-text': NOKIA_LCD.ink,
    '--wx-other-bubble-text': NOKIA_LCD.ink,
    '--wx-chat-input-bar-bg': NOKIA_LCD.lite,
    '--wx-chat-input-bar-border': NOKIA_LCD.ink,
    '--wx-input-bg': NOKIA_LCD.inputBg,
    '--wx-plus-tile-bg': NOKIA_LCD.lite,
    '--wx-plus-icon-color': NOKIA_LCD.ink,
    '--wx-plus-label-color': NOKIA_LCD.ink,
    '--wx-chat-font': NOKIA_LCD.font,
    ...nokiaLcdSpecialSkinOverrides(),
  }
}

export function NokiaLcdFontFaces() {
  return (
    <style>{`
      @keyframes wxNokiaLcdCursorBlink {
        0%, 49% { opacity: 1; }
        50%, 100% { opacity: 0; }
      }
      @keyframes wxNokiaLcdInkBlink {
        0%, 49% { opacity: 1; }
        50%, 100% { opacity: 0.15; }
      }
      @keyframes wxNokiaLcdShutter {
        0%, 100% { opacity: 0; }
        5%, 95% { opacity: 1; }
      }
      [data-wx-nokia-lcd-scope],
      [data-wx-nokia-lcd-scope] button,
      [data-wx-nokia-lcd-scope] input,
      [data-wx-nokia-lcd-scope] textarea,
      [data-wx-nokia-lcd-settings],
      [data-wx-nokia-lcd-settings] button,
      [data-wx-nokia-lcd-psyche],
      [data-wx-nokia-lcd-emoji],
      [data-wx-nokia-lcd-time] {
        font-family: ${NOKIA_LCD.font};
        -webkit-font-smoothing: none;
        letter-spacing: 0;
      }
      [data-wx-nokia-lcd-scope] .text-black,
      [data-wx-nokia-lcd-settings] .text-black {
        color: ${NOKIA_LCD.ink} !important;
      }
      [data-wx-nokia-lcd-composer] textarea::placeholder,
      [data-wx-nokia-lcd-composer] [data-placeholder]::before {
        color: ${NOKIA_LCD.ink};
        opacity: 0.55;
      }
      [data-wx-nokia-lcd-composer] textarea {
        caret-color: transparent;
      }
      [data-wx-nokia-lcd-composer][data-nokia-caret='1']::after {
        content: '';
        position: absolute;
        width: 8px;
        height: 14px;
        background: ${NOKIA_LCD.ink};
        animation: wxNokiaLcdCursorBlink ${NOKIA_LCD.cursorMs}ms steps(1) infinite;
        pointer-events: none;
        right: 10px;
        bottom: 14px;
      }
    `}</style>
  )
}

/** CSS 画 4 根信号柱 */
export function NokiaLcdSignalBars({
  level = 4,
  className = '',
}: {
  level?: 0 | 1 | 2 | 3 | 4
  className?: string
}) {
  const bars = [6, 9, 12, 15]
  return (
    <span
      className={`inline-flex items-end gap-px ${className}`}
      style={{ height: 16 }}
      aria-hidden
    >
      {bars.map((h, i) => (
        <span
          key={i}
          style={{
            width: 3,
            height: h,
            background: i < level ? NOKIA_LCD.ink : NOKIA_LCD.lite,
            border: `1px solid ${NOKIA_LCD.ink}`,
            boxSizing: 'border-box',
          }}
        />
      ))}
    </span>
  )
}

/** 电池图标：异常时电量格深绿闪烁 */
export function NokiaLcdBatteryIcon({
  pct = 72,
  abnormal = false,
  onClick,
}: {
  pct?: number
  abnormal?: boolean
  onClick?: () => void
}) {
  const clamp = Math.max(0, Math.min(100, Math.round(pct)))
  const fillW = Math.max(2, Math.round((clamp / 100) * 14))
  const body = (
    <span
      className="relative inline-flex items-center"
      style={{ width: 22, height: 12 }}
      aria-hidden
    >
      <span
        style={{
          width: 18,
          height: 10,
          border: `2px solid ${NOKIA_LCD.ink}`,
          borderRadius: 1,
          boxSizing: 'border-box',
          position: 'relative',
          background: NOKIA_LCD.lite,
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 1,
            top: 1,
            bottom: 1,
            width: fillW,
            background: NOKIA_LCD.ink,
            animation: abnormal ? `wxNokiaLcdInkBlink ${NOKIA_LCD.blinkMs}ms steps(1) infinite` : undefined,
          }}
        />
      </span>
      <span
        style={{
          width: 2,
          height: 5,
          marginLeft: 1,
          background: NOKIA_LCD.ink,
        }}
      />
    </span>
  )
  if (!onClick) return body
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 border-0 bg-transparent p-1 active:opacity-70"
      aria-label="体征与心理监测"
    >
      {body}
    </button>
  )
}

/** 待机屏状态行：信号 + 电量 + 时间 */
export function NokiaLcdStatusStrip({
  timeLabel = '21:36',
  signal = 4,
  batteryPct = 72,
  abnormal = false,
}: {
  timeLabel?: string
  signal?: 0 | 1 | 2 | 3 | 4
  batteryPct?: number
  abnormal?: boolean
}) {
  return (
    <div
      className="flex w-full items-center justify-between px-2"
      style={{
        ...nokiaLcdMetaStyle({ fontWeight: 700 }),
        height: 22,
        background: NOKIA_LCD.lite,
        borderBottom: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
      }}
      data-wx-nokia-lcd-status=""
    >
      <NokiaLcdSignalBars level={signal} />
      <span>{timeLabel}</span>
      <NokiaLcdBatteryIcon pct={batteryPct} abnormal={abnormal} />
    </div>
  )
}

/** 整页机身容器：深灰边框 + 顶部品牌行 */
export function NokiaLcdPhoneShell({
  children,
  brand = 'NOKIA',
  className = '',
}: {
  children: ReactNode
  brand?: string
  className?: string
}) {
  return (
    <div
      className={`relative mx-auto flex h-full min-h-0 w-full flex-col ${className}`}
      style={{
        maxWidth: NOKIA_LCD.phoneMax,
        background: NOKIA_LCD.chassis,
        border: `3px solid ${NOKIA_LCD.chassisDark}`,
        borderRadius: 4,
        boxShadow: 'none',
        padding: 6,
      }}
      data-wx-nokia-lcd-phone=""
    >
      <div
        className="mb-1 flex shrink-0 items-center justify-center"
        style={nokiaLcdPixelBoldStyle({
          fontSize: 11,
          color: NOKIA_LCD.lite,
          letterSpacing: '0.2em',
          height: 18,
        })}
        aria-hidden
      >
        {brand}
      </div>
      <div
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
        style={{
          background: NOKIA_LCD.bg,
          border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          borderRadius: NOKIA_LCD.radius,
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** 短信收件箱行：发件人 + 首行预览；点击展开全文 */
export function NokiaLcdInboxRow({
  sender,
  preview,
  expanded,
  fullText,
  onToggle,
  align = 'left',
}: {
  sender: string
  preview: string
  expanded: boolean
  fullText: ReactNode
  onToggle: () => void
  align?: 'left' | 'right'
}) {
  return (
    <div className="w-full" style={{ textAlign: align }}>
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-baseline gap-1 border-0 bg-transparent px-2 py-1.5 text-left active:opacity-80"
        style={nokiaLcdFontStyle({ fontWeight: 700 })}
      >
        <span className="shrink-0 truncate" style={{ maxWidth: '36%' }}>
          {sender}
        </span>
        <span className="min-w-0 flex-1 truncate" style={{ fontWeight: 400, opacity: 0.9 }}>
          {preview}
        </span>
        <span className="shrink-0" style={nokiaLcdMetaStyle()} aria-hidden>
          {expanded ? '▼' : '▶'}
        </span>
      </button>
      {expanded ? (
        <div
          className="mx-2 mb-2 break-words px-2 py-2"
          style={{
            ...nokiaLcdFontStyle(),
            background: NOKIA_LCD.lite,
            border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
            borderRadius: NOKIA_LCD.radius,
            boxShadow: 'none',
          }}
        >
          {fullText}
        </div>
      ) : null}
    </div>
  )
}

/** 脱离气泡的引用条（ChatRoom renderMessageReply） */
export function NokiaLcdDetachedQuoteReply({
  senderName,
  content,
  isSelf,
  showAvatarGutter = false,
  deleted = false,
  onClick,
}: {
  senderName: string
  content: string
  isSelf: boolean
  showAvatarGutter?: boolean
  deleted?: boolean
  onClick?: () => void
}) {
  const shell = (
    <div
      className={`max-w-[min(280px,calc(100%-24px-80px))] px-2.5 py-1.5 text-left ${
        isSelf ? 'mr-1.5' : 'ml-1.5'
      }`}
      style={{
        ...nokiaLcdFontStyle({ fontSize: NOKIA_LCD.metaSize, opacity: deleted ? 0.7 : 1 }),
        background: NOKIA_LCD.lite,
        border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
        borderRadius: NOKIA_LCD.radius,
        boxShadow: 'none',
      }}
    >
      <span className="block truncate" style={{ fontWeight: 700 }}>
        {`引用 · ${senderName}`}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content || '…'}</span>
    </div>
  )

  const clickable = onClick ? (
    <button type="button" onClick={onClick} className="border-0 bg-transparent p-0 text-left">
      {shell}
    </button>
  ) : (
    shell
  )

  if (isSelf) {
    return (
      <div className="mb-1 w-full max-w-full">
        <div className="mr-[24px] ml-auto flex max-w-full flex-row justify-end gap-[12px]">
          <div className="flex min-w-0 flex-col items-end">{clickable}</div>
          {showAvatarGutter ? <div className="h-10 w-10 shrink-0" aria-hidden /> : null}
        </div>
      </div>
    )
  }

  return (
    <div className="mb-1 w-full max-w-full">
      <div className="ml-[24px] mr-auto flex max-w-full flex-row gap-[12px]">
        {showAvatarGutter ? <div className="h-10 w-10 shrink-0" aria-hidden /> : null}
        <div className="flex min-w-0 flex-1 flex-col items-start">{clickable}</div>
      </div>
    </div>
  )
}

export function NokiaLcdTranslateToggle({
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
      className="inline-block border-0 bg-transparent p-0"
      style={{
        ...nokiaLcdMetaStyle({
          color: NOKIA_LCD.ink,
          opacity: open ? 1 : 0.55,
          transition: `opacity ${NOKIA_LCD.hoverMs}ms linear`,
          fontSize: 12,
        }),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.55'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '[收起]' : '[译]'}
    </button>
  )
}

export function NokiaLcdTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="w-full break-words px-2.5 py-1.5"
      style={{
        ...nokiaLcdFontStyle({ fontSize: NOKIA_LCD.metaSize }),
        background: NOKIA_LCD.bg,
        borderLeft: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
        borderRight: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
        borderBottom: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
        borderTop: 'none',
        borderRadius: `0 0 ${NOKIA_LCD.radius}px ${NOKIA_LCD.radius}px`,
        boxShadow: 'none',
        marginTop: -NOKIA_LCD.border,
      }}
    >
      <div
        style={{
          borderTop: `${NOKIA_LCD.border}px dashed ${NOKIA_LCD.ink}`,
          paddingTop: 6,
        }}
      >
        {trimmed}
      </div>
    </div>
  )
}

export function NokiaLcdTextBtn({
  label,
  onClick,
  active = false,
  pressed = false,
}: {
  label: string
  onClick?: () => void
  active?: boolean
  pressed?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 border-0 bg-transparent px-1.5 py-2"
      style={nokiaLcdFontStyle({
        fontSize: 12,
        fontWeight: 700,
        color: NOKIA_LCD.ink,
        minHeight: 40,
        background: active ? NOKIA_LCD.ink : 'transparent',
        ...(active ? { color: NOKIA_LCD.lite } : null),
        transform: pressed ? 'translateY(1px)' : undefined,
        borderRadius: NOKIA_LCD.radius,
      })}
      aria-label={label}
    >
      {label}
    </button>
  )
}

/** 深绿实心发送键 */
export function NokiaLcdSendBtn({
  onClick,
  disabled = false,
}: {
  onClick?: () => void
  disabled?: boolean
}) {
  const [pressed, setPressed] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        if (disabled) return
        setPressed(true)
        window.setTimeout(() => setPressed(false), NOKIA_LCD.pressMs)
        onClick?.()
      }}
      disabled={disabled}
      className="shrink-0 border-0 disabled:opacity-40"
      style={{
        ...nokiaLcdFontStyle({
          fontSize: 12,
          fontWeight: 700,
          color: NOKIA_LCD.lite,
        }),
        width: 36,
        height: 36,
        background: NOKIA_LCD.ink,
        borderRadius: NOKIA_LCD.radius,
        transform: pressed ? 'translateY(1px)' : undefined,
        boxShadow: 'none',
      }}
      aria-label="发送"
    >
      发送
    </button>
  )
}

/** 功能表行：序号 + 文字；选中反色 */
export function NokiaLcdMenuEntryRow({
  index,
  label,
  selected = false,
  onClick,
  disabled = false,
}: {
  index: number
  label: string
  selected?: boolean
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center gap-2 border-0 px-3 py-2.5 text-left disabled:opacity-35"
      style={nokiaLcdFontStyle({
        fontWeight: selected ? 700 : 400,
        background: selected ? NOKIA_LCD.ink : NOKIA_LCD.lite,
        color: selected ? NOKIA_LCD.lite : NOKIA_LCD.ink,
        borderRadius: 0,
        boxShadow: 'none',
      })}
    >
      <span className="shrink-0" style={{ width: 28 }}>
        {String(index).padStart(2, '0')}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  )
}

/** 开/关 文字开关 */
export function NokiaLcdOnOffToggle({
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
      className="shrink-0 border-0 bg-transparent px-1 py-1 active:opacity-70 disabled:opacity-40"
      style={nokiaLcdFontStyle({
        fontSize: 12,
        fontWeight: on ? 700 : 400,
        color: NOKIA_LCD.ink,
        minHeight: 32,
      })}
    >
      {on ? '开' : '关'}
    </button>
  )
}

export function NokiaLcdSectionTitle({ title }: { title: string }) {
  return (
    <p
      className="mx-3 mt-4 mb-1"
      style={nokiaLcdFontStyle({
        fontSize: 12,
        fontWeight: 700,
        borderBottom: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
        paddingBottom: 4,
      })}
    >
      {title}
    </p>
  )
}

export function NokiaLcdChevron() {
  return (
    <span
      className="shrink-0"
      style={nokiaLcdFontStyle({ fontSize: 12, fontWeight: 700 })}
      aria-hidden
    >
      ›
    </span>
  )
}

/** 分段：选中深绿反色 */
export function NokiaLcdSegmented({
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
      className="flex flex-wrap"
      style={{ border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`, borderRadius: NOKIA_LCD.radius }}
    >
      {options.map((opt, i) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="border-0 px-2.5 py-1.5"
            style={nokiaLcdFontStyle({
              fontSize: 12,
              fontWeight: on ? 700 : 400,
              color: on ? NOKIA_LCD.lite : NOKIA_LCD.ink,
              background: on ? NOKIA_LCD.ink : NOKIA_LCD.lite,
              borderRight:
                i < options.length - 1 ? `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}` : undefined,
              borderRadius: 0,
              boxShadow: 'none',
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

/** 像素方块轨道滑杆 */
export function NokiaLcdRangeTrack({
  value,
  min,
  max,
  steps = 10,
}: {
  value: number
  min: number
  max: number
  steps?: number
}) {
  const pct = max <= min ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)))
  const filled = Math.round(pct * steps)
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 gap-px" aria-hidden>
      {Array.from({ length: steps }, (_, i) => (
        <span
          key={i}
          style={{
            flex: 1,
            height: 10,
            background: i < filled ? NOKIA_LCD.ink : NOKIA_LCD.lite,
            border: `1px solid ${NOKIA_LCD.ink}`,
            boxSizing: 'border-box',
          }}
        />
      ))}
      <span
        style={{
          position: 'absolute',
          left: `calc(${pct * 100}% - 5px)`,
          top: -2,
          width: 10,
          height: 14,
          background: NOKIA_LCD.ink,
          border: `1px solid ${NOKIA_LCD.ink}`,
        }}
      />
    </div>
  )
}

/** 九宫格 T9 装饰（可收起） */
export function NokiaLcdT9Decor({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  if (!open) return null
  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['*', '0', '#'],
  ]
  return (
    <div
      className="w-full shrink-0 px-2 pb-2"
      style={{
        background: NOKIA_LCD.lite,
        borderTop: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
      }}
      data-wx-nokia-lcd-t9=""
    >
      <div className="flex items-center justify-between py-1">
        <span style={nokiaLcdMetaStyle({ fontWeight: 700 })}>T9</span>
        <button
          type="button"
          onClick={onClose}
          className="border-0 bg-transparent px-2 py-1"
          style={nokiaLcdMetaStyle({ fontWeight: 700 })}
        >
          收起
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {keys.flat().map((k) => (
          <div
            key={k}
            className="flex items-center justify-center"
            style={{
              ...nokiaLcdFontStyle({ fontWeight: 700, fontSize: 16 }),
              height: 36,
              background: NOKIA_LCD.bg,
              border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
              borderRadius: NOKIA_LCD.radius,
              boxShadow: 'none',
            }}
          >
            {k}
          </div>
        ))}
      </div>
    </div>
  )
}

/** 空状态逐字打出 */
export function NokiaLcdTypewriter({
  text,
  active = true,
  msPerChar = 80,
}: {
  text: string
  active?: boolean
  msPerChar?: number
}) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!active) {
      setN(text.length)
      return
    }
    setN(0)
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= text.length) window.clearInterval(id)
    }, msPerChar)
    return () => window.clearInterval(id)
  }, [text, active, msPerChar])
  return (
    <span style={nokiaLcdFontStyle()}>
      {text.slice(0, n)}
      <span
        style={{
          display: 'inline-block',
          width: 8,
          height: 14,
          marginLeft: 2,
          background: NOKIA_LCD.ink,
          verticalAlign: 'text-bottom',
          animation: `wxNokiaLcdCursorBlink ${NOKIA_LCD.cursorMs}ms steps(1) infinite`,
        }}
        aria-hidden
      />
    </span>
  )
}

export function formatNokiaLcdTimeLabel(d = new Date()): string {
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export function NokiaLcdSolidButton({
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
      className={`border-0 disabled:opacity-40 ${className}`}
      style={{
        ...nokiaLcdFontStyle({
          fontWeight: 700,
          color: NOKIA_LCD.lite,
          textAlign: 'center',
        }),
        background: NOKIA_LCD.ink,
        borderRadius: NOKIA_LCD.radius,
        padding: '10px 16px',
        boxShadow: 'none',
      }}
    >
      {children}
    </button>
  )
}
