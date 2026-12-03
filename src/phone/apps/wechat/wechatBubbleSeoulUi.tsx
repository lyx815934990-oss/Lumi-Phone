import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 首尔极简：韩系 ins 米白纸面，细线 + 留白，零外挂字体 */
export const SEOUL = {
  bg: '#FAF8F5',
  ink: '#3C3A37',
  muted: '#B5AFA6',
  accent: '#B08968',
  sage: '#A8B5A0',
  fog: '#D9D4CC',
  rule: '#ECE8E2',
  selfBubble: '#F1EDE7',
  otherBubble: 'transparent',
  alert: '#C97B6D',
  headerH: 60,
  inputH: 58,
  composerH: 40,
  radius: 8,
  bodySize: 15,
  bodyLh: 1.8,
  metaSize: 12,
  labelSize: 10,
  labelTracking: '0.2em',
  msgGap: 20,
  enterY: 3,
  enterMs: 300,
  hoverMs: 200,
  panelMs: 250,
  shutterMs: 150,
  sendMs: 300,
  plusMenuExtraPx: 48,
  font: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',
} as const

export const SEOUL_PRESET_MARK = '--wx-seoul-preset'

export function isSeoulPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'seoul' || bubble?.messengerBubbleStyle === 'seoul') {
    return true
  }
  return (theme.chatSkinOverrides?.[SEOUL_PRESET_MARK] ?? '').trim() === '1'
}

export const SEOUL_ENTER_TRANSITION = {
  duration: SEOUL.enterMs / 1000,
  ease: 'easeOut' as const,
}

export const SEOUL_ENTER_INITIAL = {
  opacity: 0,
  y: SEOUL.enterY,
}

export const SEOUL_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function seoulFontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: SEOUL.font,
    fontSize: SEOUL.bodySize,
    lineHeight: SEOUL.bodyLh,
    letterSpacing: 0,
    color: SEOUL.ink,
    ...extra,
  }
}

export function seoulMetaStyle(extra?: CSSProperties): CSSProperties {
  return seoulFontStyle({
    fontSize: SEOUL.metaSize,
    color: SEOUL.muted,
    lineHeight: 1.5,
    ...extra,
  })
}

/** 装饰性英文小标：10px / 0.2em */
export function seoulLabelStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: SEOUL.font,
    fontSize: SEOUL.labelSize,
    letterSpacing: SEOUL.labelTracking,
    textTransform: 'uppercase',
    color: SEOUL.muted,
    lineHeight: 1.4,
    fontWeight: 500,
    ...extra,
  }
}

export function seoulSpecialSkinOverrides(): Record<string, string> {
  return buildDecorativeSpecialSkinOverrides({
    accent: SEOUL.accent,
    rpBg: SEOUL.alert,
    rpBorder: SEOUL.fog,
    rpText: '#FFFFFF',
    rpTag: 'rgba(255,255,255,0.78)',
    surface: '#FFFFFF',
    ink: SEOUL.ink,
    muted: SEOUL.muted,
    tfPending: SEOUL.sage,
  })
}

export function seoulCssVars(): Record<string, string> {
  return {
    [SEOUL_PRESET_MARK]: '1',
    '--wx-chat-room-bg': SEOUL.bg,
    '--wx-seoul-accent': SEOUL.accent,
    '--wx-seoul-ink': SEOUL.ink,
    '--wx-seoul-muted': SEOUL.muted,
    '--wx-seoul-rule': SEOUL.rule,
    '--wx-seoul-sage': SEOUL.sage,
    '--wx-seoul-font': SEOUL.font,
    '--wx-text': SEOUL.ink,
    '--wx-text-muted': SEOUL.muted,
    '--wx-self-bubble-bg': SEOUL.selfBubble,
    '--wx-other-bubble-bg': SEOUL.otherBubble,
    '--wx-self-bubble-text': SEOUL.ink,
    '--wx-other-bubble-text': SEOUL.ink,
    '--wx-chat-input-bar-bg': SEOUL.bg,
    '--wx-chat-input-bar-border': SEOUL.rule,
    '--wx-input-bg': SEOUL.selfBubble,
    '--wx-plus-tile-bg': SEOUL.bg,
    '--wx-plus-icon-color': SEOUL.ink,
    '--wx-plus-label-color': SEOUL.muted,
    '--wx-chat-font': SEOUL.font,
    ...seoulSpecialSkinOverrides(),
  }
}

export function formatSeoulTimeLabel(ms: number): string {
  const d = new Date(ms)
  const h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${ampm} ${h12}:${m}`
}

/** 气泡内引用：己方/对方同结构，竖线用焦糖棕强调色 */
export function SeoulQuoteBlock({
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
  const accent = SEOUL.accent
  const muted = isSelf ? 'rgba(74,59,60,0.55)' : SEOUL.muted
  const bg = isSelf ? 'rgba(0,0,0,0.04)' : 'rgba(201,123,109,0.08)'
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
      style={{
        ...seoulFontStyle({ fontSize: 12, color: muted, lineHeight: 1.45 }),
        background: bg,
        borderLeft: `2px solid ${accent}`,
        borderRadius: '0 8px 8px 0',
        padding: '5px 9px',
      }}
    >
      <span className="block truncate" style={{ ...seoulLabelStyle({ color: accent }) }}>
        {senderName}
      </span>
      <span className="mt-0.5 line-clamp-2 block break-words">{content}</span>
    </button>
  )
}

export function SeoulMsgMeta({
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
    <p className="mb-1.5" style={{ ...seoulLabelStyle(), textAlign: align }}>
      {text}
    </p>
  )
}

export function SeoulHairline({ className = '' }: { className?: string }) {
  return (
    <div className={className} style={{ height: 1, background: SEOUL.rule, width: '100%' }} aria-hidden />
  )
}

/** 心动剧情：左侧 2px 焦糖棕竖线 */
export function SeoulAccentRail({ children }: { children: ReactNode }) {
  return (
    <div
      className="w-full max-w-full"
      style={{ borderLeft: `2px solid ${SEOUL.accent}`, paddingLeft: 10 }}
    >
      {children}
    </div>
  )
}

export function SeoulTranslateToggle({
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
        ...seoulLabelStyle({
          color: SEOUL.muted,
          opacity: open ? 1 : 0.55,
          transition: `opacity ${SEOUL.hoverMs}ms ease-out`,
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
      {open ? 'CLOSE' : 'TR'}
    </button>
  )
}

export function SeoulTranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="relative mt-2 w-full max-w-full"
      style={{
        borderLeft: `2px solid ${SEOUL.accent}`,
        paddingLeft: 10,
        paddingTop: 2,
        paddingBottom: 2,
      }}
    >
      <p
        className="break-words"
        style={seoulFontStyle({ fontSize: 14, color: SEOUL.ink, lineHeight: 1.7 })}
      >
        {trimmed}
      </p>
    </div>
  )
}

export function SeoulIconBtn({
  label,
  onClick,
  children,
  color = SEOUL.ink,
  className = '',
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  color?: string
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex h-10 w-9 shrink-0 items-center justify-center bg-transparent active:opacity-55 ${className}`}
      style={{ color, border: 0, padding: 0 }}
    >
      {children}
    </button>
  )
}

export function SeoulBackArrow() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 5L8 12l7 7"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SeoulClockIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth={1} />
      <path d="M12 8v4.5l3 1.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
    </svg>
  )
}

export function SeoulHeartIcon({ alert = false }: { alert?: boolean }) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={alert ? 'wx-seoul-heart-blink' : undefined}
    >
      <path
        d="M12 20s-7-4.35-7-9.2C5 7.57 7.24 5.5 9.7 5.5c1.4 0 2.62.66 3.3 1.68.68-1.02 1.9-1.68 3.3-1.68C16.76 5.5 19 7.57 19 10.8 19 15.65 12 20 12 20Z"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 两条细横线设置钮 */
export function SeoulSettingsLines() {
  return (
    <span className="flex h-9 w-8 flex-col items-center justify-center gap-[6px]" aria-hidden>
      <span className="block h-px w-4" style={{ background: SEOUL.ink }} />
      <span className="block h-px w-4" style={{ background: SEOUL.ink }} />
    </span>
  )
}

export function SeoulPlusIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
    </svg>
  )
}

export function SeoulCameraIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.5 8.5h2.2l1.3-2h8l1.3 2H19.5A1.5 1.5 0 0 1 21 10v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18v-8a1.5 1.5 0 0 1 1.5-1.5Z"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <circle cx="12" cy="14" r="3.2" stroke="currentColor" strokeWidth={1} />
    </svg>
  )
}

export function SeoulSmileIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth={1} />
      <path d="M8.5 14.2c1.1 1.2 2.5 1.8 3.5 1.8s2.4-.6 3.5-1.8" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
      <circle cx="9.2" cy="10.2" r="0.7" fill="currentColor" />
      <circle cx="14.8" cy="10.2" r="0.7" fill="currentColor" />
    </svg>
  )
}

export function SeoulMicIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="9" y="3.5" width="6" height="11" rx="3" stroke="currentColor" strokeWidth={1} />
      <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
      <path d="M12 17v3.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" />
    </svg>
  )
}

export function SeoulWaveform() {
  return (
    <svg className="h-5 w-full" viewBox="0 0 120 20" preserveAspectRatio="none" aria-hidden>
      <path
        d="M0 10 Q8 4 16 10 T32 10 T48 10 T64 10 T80 10 T96 10 T112 10 T120 10"
        fill="none"
        stroke={SEOUL.accent}
        strokeWidth="1"
      />
    </svg>
  )
}

/** 细线滑杆开关；激活焦糖棕 */
export function SeoulOnOffToggle({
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
      className="relative shrink-0 disabled:opacity-40"
      style={{
        width: 36,
        height: 20,
        borderRadius: 10,
        border: `1px solid ${on ? SEOUL.accent : SEOUL.rule}`,
        background: on ? SEOUL.accent : SEOUL.bg,
        padding: 0,
        transition: `background ${SEOUL.hoverMs}ms ease-out, border-color ${SEOUL.hoverMs}ms ease-out`,
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          top: 2,
          left: on ? 18 : 2,
          width: 14,
          height: 14,
          borderRadius: 7,
          background: SEOUL.bg,
          border: `1px solid ${on ? SEOUL.accent : SEOUL.fog}`,
          transition: `left ${SEOUL.hoverMs}ms ease-out`,
          boxShadow: 'none',
        }}
      />
    </button>
  )
}

/** 细线描边按钮；primary 为焦糖棕文字 */
export function SeoulActionButton({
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
      className={`w-full active:opacity-60 disabled:opacity-40 ${className}`}
      style={{
        ...seoulFontStyle({
          fontSize: 14,
          color: primary ? SEOUL.accent : SEOUL.ink,
          textAlign: 'center',
          fontWeight: primary ? 500 : 400,
        }),
        background: SEOUL.bg,
        border: `1px solid ${primary ? SEOUL.accent : SEOUL.rule}`,
        borderRadius: SEOUL.radius,
        padding: '10px 12px',
        boxShadow: 'none',
        transition: `opacity ${SEOUL.hoverMs}ms ease-out`,
      }}
    >
      {children}
    </button>
  )
}

/** 10px 加宽字距文字按钮（生成状态等） */
export function SeoulTextButton({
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
      className={`border-0 bg-transparent active:opacity-55 disabled:opacity-40 ${className}`}
      style={seoulLabelStyle({ color: SEOUL.accent, padding: '4px 2px' })}
    >
      {children}
    </button>
  )
}

export function SeoulChevron() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
      <path
        d="M9 5l7 7-7 7"
        stroke={SEOUL.muted}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SeoulSectionTitle({ title, en }: { title: string; en?: string }) {
  return (
    <div className="mx-4 mt-5 mb-1">
      {en ? <p style={seoulLabelStyle()}>{en}</p> : null}
      <p style={seoulMetaStyle({ color: SEOUL.muted, fontSize: 12, marginTop: en ? 2 : 0 })}>{title}</p>
    </div>
  )
}

/** 功能菜单行：英文小标 + 中文 */
export function SeoulMenuEntryRow({
  labelZh,
  labelEn,
  onClick,
  disabled = false,
}: {
  labelZh: string
  labelEn: string
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full flex-col items-start gap-0.5 border-0 bg-transparent py-3 text-left active:opacity-55 disabled:opacity-35"
      style={{ boxShadow: 'none' }}
    >
      <span style={seoulLabelStyle({ color: SEOUL.muted })}>{labelEn}</span>
      <span style={seoulFontStyle({ fontSize: 14, color: SEOUL.ink })}>{labelZh}</span>
    </button>
  )
}

/** 分段：选中焦糖棕细描边 + 焦糖字，不填充 */
export function SeoulSegmented({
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
            className="border-0 bg-transparent px-2.5 py-1.5 active:opacity-60"
            style={seoulFontStyle({
              fontSize: 13,
              fontWeight: 400,
              color: on ? SEOUL.accent : SEOUL.muted,
              border: on ? `1px solid ${SEOUL.accent}` : `1px solid transparent`,
              borderRadius: SEOUL.radius,
              background: 'transparent',
            })}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

/** 1px 细轨 + 焦糖填充视觉轨 */
export function SeoulRangeTrack({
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
        className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2"
        style={{ background: SEOUL.rule }}
      />
      <div
        className="absolute left-0 top-1/2 h-px -translate-y-1/2"
        style={{ width: `${pct}%`, background: SEOUL.accent }}
      />
    </div>
  )
}
