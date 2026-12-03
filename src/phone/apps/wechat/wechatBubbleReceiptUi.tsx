import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 便利店小票风色板与排版（零外挂字体） */
export const RECEIPT = {
  bg: '#F7F5F0',
  ink: '#2B2B2B',
  muted: '#8C8C8C',
  rule: '#C9C5BC',
  accent: '#D9534F',
  white: '#FFFFFF',
  headerH: 52,
  inputH: 56,
  ticketMax: 380,
  ticketMin: 320,
  bodySize: 13,
  metaSize: 12,
  titleSize: 14,
  captionSize: 10,
  enterMs: 200,
  shutterMs: 120,
  printMs: 200,
  hoverMs: 200,
  /** ChatRoom：相对默认 PLUS_MENU_HEIGHT(240) 的增量；第二联实际高度 280 */
  plusMenuExtraPx: 40,
  font: '"SF Mono", "JetBrains Mono", "Courier New", "PingFang SC", "Microsoft YaHei", monospace',
} as const

export const RECEIPT_PRESET_MARK = '--wx-receipt-preset'

export function isReceiptPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'receipt' || bubble?.messengerBubbleStyle === 'receipt') {
    return true
  }
  return (theme.chatSkinOverrides?.[RECEIPT_PRESET_MARK] ?? '').trim() === '1'
}

export const RECEIPT_ENTER_TRANSITION = {
  duration: RECEIPT.enterMs / 1000,
  ease: 'easeOut' as const,
}

export const RECEIPT_ENTER_INITIAL = {
  opacity: 0,
  y: -10,
  clipPath: 'inset(0 0 100% 0)',
}

export const RECEIPT_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
  clipPath: 'inset(0 0 0% 0)',
}

export function receiptFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: RECEIPT.font,
    fontSize: RECEIPT.bodySize,
    lineHeight: 1.8,
    letterSpacing: 0,
    color: RECEIPT.ink,
    ...extra,
  }
}

export function receiptMetaStyle(extra?: CSSProperties): CSSProperties {
  return receiptFontStyle({
    fontSize: RECEIPT.metaSize,
    color: RECEIPT.muted,
    lineHeight: 1.5,
    ...extra,
  })
}

export function receiptSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: RECEIPT.accent,
    rpBg: RECEIPT.accent,
    rpBorder: RECEIPT.ink,
    rpText: RECEIPT.white,
    rpTag: 'rgba(255,255,255,0.8)',
    surface: RECEIPT.white,
    ink: RECEIPT.ink,
    muted: RECEIPT.muted,
    tfPending: RECEIPT.accent,
  })
}

export function receiptCssVars(): Record<string, string> {
  return {
    [RECEIPT_PRESET_MARK]: '1',
    '--wx-chat-room-bg': RECEIPT.bg,
    '--wx-receipt-accent': RECEIPT.accent,
    '--wx-receipt-ink': RECEIPT.ink,
    '--wx-receipt-muted': RECEIPT.muted,
    '--wx-receipt-rule': RECEIPT.rule,
    '--wx-receipt-font': RECEIPT.font,
    '--wx-text': RECEIPT.ink,
    '--wx-text-muted': RECEIPT.muted,
    '--wx-self-bubble-bg': 'transparent',
    '--wx-other-bubble-bg': 'transparent',
    '--wx-self-bubble-text': RECEIPT.ink,
    '--wx-other-bubble-text': RECEIPT.ink,
    '--wx-chat-input-bar-bg': RECEIPT.bg,
    '--wx-chat-input-bar-border': RECEIPT.rule,
    '--wx-input-bg': 'transparent',
    '--wx-plus-tile-bg': RECEIPT.bg,
    '--wx-plus-icon-color': RECEIPT.ink,
    '--wx-plus-label-color': RECEIPT.muted,
    '--wx-chat-font': RECEIPT.font,
    ...receiptSpecialSkinOverrides(),
  }
}

/** 锯齿撕纸边：用 repeating-linear-gradient 模拟 */
export function receiptSerratedEdge(edge: 'top' | 'bottom'): CSSProperties {
  const size = 8
  const mask = `repeating-linear-gradient(90deg, #000 0 ${size / 2}px, transparent ${size / 2}px ${size}px)`
  if (edge === 'top') {
    return {
      height: size,
      background: RECEIPT.bg,
      WebkitMaskImage: mask,
      maskImage: mask,
      transform: 'translateY(-1px)',
    }
  }
  return {
    height: size,
    background: RECEIPT.bg,
    WebkitMaskImage: mask,
    maskImage: mask,
    transform: 'translateY(1px)',
  }
}

export function ReceiptTicketShell({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`relative mx-auto flex h-full min-h-0 w-full flex-col ${className}`}
      style={{
        maxWidth: RECEIPT.ticketMax,
        minWidth: Math.min(RECEIPT.ticketMin, RECEIPT.ticketMax),
        background: RECEIPT.bg,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.04)',
      }}
      data-wx-receipt-ticket=""
    >
      <div aria-hidden style={receiptSerratedEdge('top')} />
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
      <div aria-hidden style={receiptSerratedEdge('bottom')} />
    </div>
  )
}

export function ReceiptDashedRule({ className = '' }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        height: 1,
        width: '100%',
        backgroundImage: `repeating-linear-gradient(90deg, ${RECEIPT.rule} 0 4px, transparent 4px 8px)`,
      }}
      aria-hidden
    />
  )
}

/** 小票商品行：左名 ····· 右时间 */
export function ReceiptLedgerRow({
  left,
  right,
  align = 'left',
  emphasis = false,
}: {
  left: string
  right?: string
  align?: 'left' | 'right'
  emphasis?: boolean
}) {
  return (
    <div
      className="flex w-full items-baseline gap-1"
      style={{
        ...receiptFontStyle({
          fontSize: emphasis ? RECEIPT.titleSize : RECEIPT.bodySize,
          fontWeight: emphasis ? 700 : 400,
          letterSpacing: emphasis ? '0.08em' : 0,
          textAlign: align,
        }),
      }}
    >
      <span className="shrink-0 truncate">{left}</span>
      <span
        className="min-w-[12px] flex-1 overflow-hidden"
        style={{
          ...receiptMetaStyle({ color: RECEIPT.rule }),
          letterSpacing: 0,
        }}
        aria-hidden
      >
        {'.'.repeat(48)}
      </span>
      {right ? (
        <span className="shrink-0" style={receiptMetaStyle()}>
          {right}
        </span>
      ) : null}
    </div>
  )
}

export function ReceiptMemberStatus({
  label = '会员状态',
  abnormal = false,
  onClick,
}: {
  label?: string
  abnormal?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className="shrink-0 border-0 bg-transparent p-0 active:opacity-70 disabled:opacity-100"
      style={receiptMetaStyle({
        color: abnormal ? RECEIPT.accent : RECEIPT.muted,
        fontWeight: abnormal ? 700 : 400,
      })}
      aria-label="体征与心理监测"
    >
      {abnormal ? `${label} !!` : label}
    </button>
  )
}

export function ReceiptTranslateToggle({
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
        ...receiptMetaStyle({
          color: RECEIPT.muted,
          opacity: open ? 1 : 0.55,
          transition: `opacity ${RECEIPT.hoverMs}ms ease`,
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

export function ReceiptTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div className="mt-1 w-full" style={{ paddingTop: 4, paddingBottom: 4 }}>
      <ReceiptDashedRule />
      <p
        className="my-1 break-words"
        style={receiptFontStyle({ fontSize: RECEIPT.metaSize, color: RECEIPT.ink })}
      >
        {`备注: ${trimmed}`}
      </p>
      <ReceiptDashedRule />
    </div>
  )
}

/** 周结算小票彩蛋骨架 */
export function ReceiptWeeklySettlement({
  dayLabel = '第 7 天结算',
  lines = [
    { name: '剧情推进', delta: '+12.00' },
    { name: '好感度', delta: '+52.00' },
    { name: '心动瞬间', delta: '+8.00' },
  ],
}: {
  dayLabel?: string
  lines?: Array<{ name: string; delta: string }>
}) {
  return (
    <div
      className="mx-auto my-4 w-full max-w-full px-3 py-3"
      style={{
        ...receiptFontStyle(),
        borderTop: `1px dashed ${RECEIPT.rule}`,
        borderBottom: `1px dashed ${RECEIPT.rule}`,
      }}
    >
      <p style={receiptFontStyle({ fontWeight: 700, letterSpacing: '0.12em', textAlign: 'center' })}>
        *** WEEKLY RECEIPT ***
      </p>
      <p className="mt-1 text-center" style={receiptMetaStyle()}>
        {dayLabel}
      </p>
      <div className="mt-3 space-y-1">
        {lines.map((l) => (
          <ReceiptLedgerRow key={l.name} left={l.name} right={l.delta} />
        ))}
      </div>
      <div
        className="mx-auto mt-4 h-10 w-[86%]"
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, ${RECEIPT.ink} 0 2px, transparent 2px 4px)`,
          opacity: 0.85,
        }}
        aria-hidden
      />
      <p
        className="mt-3 text-center"
        style={receiptMetaStyle({ letterSpacing: '0.14em', color: RECEIPT.ink })}
      >
        THANK YOU FOR PLAYING
      </p>
    </div>
  )
}

export function ReceiptTextBtn({
  label,
  onClick,
  color = RECEIPT.ink,
  danger = false,
}: {
  label: string
  onClick?: () => void
  color?: string
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 border-0 bg-transparent px-1.5 py-2 active:opacity-60"
      style={receiptFontStyle({
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '0.06em',
        color: danger ? RECEIPT.accent : color,
        minHeight: 40,
      })}
      aria-label={label}
    >
      {label}
    </button>
  )
}

/** 功能菜单：照片 ······ [进入] */
export function ReceiptMenuEntryRow({
  label,
  onClick,
  disabled = false,
  trailing = '[进入]',
}: {
  label: string
  onClick?: () => void
  disabled?: boolean
  trailing?: string
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-baseline gap-1 border-0 bg-transparent py-2 text-left active:opacity-60 disabled:opacity-35"
      style={receiptFontStyle({ fontSize: RECEIPT.bodySize })}
    >
      <span className="shrink-0 truncate">{label}</span>
      <span
        className="min-w-[12px] flex-1 overflow-hidden"
        style={receiptMetaStyle({ color: RECEIPT.rule })}
        aria-hidden
      >
        {'.'.repeat(48)}
      </span>
      <span className="shrink-0" style={receiptMetaStyle({ color: RECEIPT.muted })}>
        {trailing}
      </span>
    </button>
  )
}

/** [ON] / [OFF] 等宽文字开关 */
export function ReceiptOnOffToggle({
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
      className="shrink-0 border-0 bg-transparent px-1 py-1 active:opacity-60 disabled:opacity-40"
      style={receiptFontStyle({
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '0.08em',
        color: on ? RECEIPT.accent : RECEIPT.muted,
        minHeight: 32,
      })}
    >
      {on ? '[ON]' : '[OFF]'}
    </button>
  )
}

/** 虚线框操作钮；danger 时收银红描边 */
export function ReceiptDashedButton({
  children,
  onClick,
  disabled = false,
  danger = false,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  danger?: boolean
  className?: string
}) {
  const color = danger ? RECEIPT.accent : RECEIPT.ink
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full border-0 bg-transparent py-2.5 active:opacity-70 disabled:opacity-40 ${className}`}
      style={{
        ...receiptFontStyle({
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.1em',
          color,
          textAlign: 'center',
        }),
        border: `1px dashed ${color}`,
        borderRadius: 0,
      }}
    >
      {children}
    </button>
  )
}

/** --- 分类 --- 虚线包夹分组标题 */
export function ReceiptSectionTitle({ title }: { title: string }) {
  return (
    <p
      className="mx-3 mt-5 mb-1 text-center"
      style={receiptFontStyle({
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.12em',
        color: RECEIPT.muted,
      })}
    >
      {`--- ${title} ---`}
    </p>
  )
}

export function ReceiptChevron() {
  return (
    <span
      className="shrink-0"
      style={receiptFontStyle({ fontSize: 12, fontWeight: 700, color: RECEIPT.muted })}
      aria-hidden
    >
      {'[>]'}
    </span>
  )
}

/** 分段：等宽 [选项]；选中收银红描边 */
export function ReceiptSegmented({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const on = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className="border-0 bg-transparent px-1.5 py-1 active:opacity-70"
            style={receiptFontStyle({
              fontSize: 12,
              fontWeight: on ? 700 : 400,
              color: on ? RECEIPT.accent : RECEIPT.ink,
              border: on ? `1px solid ${RECEIPT.accent}` : `1px dashed ${RECEIPT.rule}`,
              borderRadius: 0,
              letterSpacing: '0.04em',
            })}
          >
            {`[${opt.label}]`}
          </button>
        )
      })}
    </div>
  )
}

/** 虚线轨道 + 收银红实线填充视觉轨（滑块由外层 range thumb 承担） */
export function ReceiptRangeTrack({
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
    <div className="pointer-events-none absolute inset-x-0 top-1/2 h-3 -translate-y-1/2" aria-hidden>
      <div
        className="absolute left-0 right-0 top-1/2 h-0 -translate-y-1/2"
        style={{ borderTop: `1px dashed ${RECEIPT.rule}` }}
      />
      <div
        className="absolute left-0 top-1/2 h-0 -translate-y-1/2"
        style={{ width: `${pct}%`, borderTop: `2px solid ${RECEIPT.accent}` }}
      />
    </div>
  )
}

/** 上下锯齿 + 纸色底的第二联容器 */
export function ReceiptStubSheet({
  children,
  className = '',
  maxWidth = RECEIPT.ticketMax,
}: {
  children: ReactNode
  className?: string
  maxWidth?: number | string
}) {
  return (
    <div
      className={`mx-auto flex w-full flex-col overflow-hidden ${className}`}
      style={{
        maxWidth,
        backgroundColor: RECEIPT.bg,
        fontFamily: RECEIPT.font,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.04)',
      }}
      data-wx-receipt-stub=""
    >
      <div aria-hidden style={receiptSerratedEdge('top')} />
      <div className="min-h-0 flex-1">{children}</div>
      <div aria-hidden style={receiptSerratedEdge('bottom')} />
    </div>
  )
}
