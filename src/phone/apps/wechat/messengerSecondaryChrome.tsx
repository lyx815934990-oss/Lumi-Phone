/**
 * LINE / iMessage / Talkmaker / Telegram — 二级页主题皮
 *（聊天设置、时间设置、心语、红包转账共用色板与控件）
 */
import type { CSSProperties, ReactNode } from 'react'
import type { WeChatBubbleTheme, WeChatTheme } from '../../types'
import { LINE_BRAND_GREEN, LINE_CHAT_BG, LINE_CHROME_BG } from './wechatBubbleLineUi'
import { TALKMAKER_CHAT_BG, TALKMAKER_SELF_BUBBLE } from './wechatBubbleTalkmakerUi'

export type MessengerChromeId = 'line' | 'imessage' | 'telegram' | 'talkmaker'

export type MessengerChromePalette = {
  id: MessengerChromeId
  pageBg: string
  headerBg: string
  headerBorder: string
  headerText: string
  cardBg: string
  cardBorder: string
  ink: string
  muted: string
  accent: string
  accentText: string
  track: string
  pillOnBg: string
  pillOnText: string
  pillOffText: string
  radius: number
  font: string
  locale: 'zh' | 'en'
}

export const MESSENGER_CHROME: Record<MessengerChromeId, MessengerChromePalette> = {
  line: {
    id: 'line',
    pageBg: LINE_CHAT_BG,
    headerBg: LINE_CHAT_BG,
    headerBorder: 'rgba(0,0,0,0.08)',
    headerText: '#1A1A1A',
    cardBg: LINE_CHROME_BG,
    cardBorder: 'rgba(0,0,0,0.06)',
    ink: '#1A1A1A',
    muted: '#5C6570',
    accent: LINE_BRAND_GREEN,
    accentText: '#FFFFFF',
    track: '#E5E7EB',
    pillOnBg: LINE_BRAND_GREEN,
    pillOnText: '#FFFFFF',
    pillOffText: '#5C6570',
    radius: 12,
    font: '"Hiragino Sans", "PingFang SC", "Noto Sans JP", "Microsoft YaHei", sans-serif',
    locale: 'zh',
  },
  imessage: {
    id: 'imessage',
    pageBg: '#F2F2F6',
    headerBg: 'rgba(255,255,255,0.88)',
    headerBorder: 'rgba(0,0,0,0.08)',
    headerText: '#000000',
    cardBg: '#FFFFFF',
    cardBorder: '#D1D1D6',
    ink: '#000000',
    muted: '#8E8E93',
    accent: '#0B93F6',
    accentText: '#FFFFFF',
    track: '#E5E5EA',
    pillOnBg: '#0B93F6',
    pillOnText: '#FFFFFF',
    pillOffText: '#8E8E93',
    radius: 12,
    font: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif',
    locale: 'en',
  },
  telegram: {
    id: 'telegram',
    pageBg: '#8CAABF',
    headerBg: '#517591',
    headerBorder: 'rgba(0,0,0,0.12)',
    headerText: '#FFFFFF',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(0,0,0,0.06)',
    ink: '#1C2733',
    muted: '#6D7F8F',
    accent: '#3390EC',
    accentText: '#FFFFFF',
    track: '#D5E0E8',
    pillOnBg: '#3390EC',
    pillOnText: '#FFFFFF',
    pillOffText: '#6D7F8F',
    radius: 12,
    font: 'Roboto, "Segoe UI", "PingFang SC", "Helvetica Neue", sans-serif',
    locale: 'en',
  },
  talkmaker: {
    id: 'talkmaker',
    pageBg: TALKMAKER_CHAT_BG,
    headerBg: '#FFFFFF',
    headerBorder: 'rgba(0,0,0,0.08)',
    headerText: '#191919',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(0,0,0,0.06)',
    ink: '#191919',
    muted: '#8E8E8E',
    accent: TALKMAKER_SELF_BUBBLE,
    accentText: '#191919',
    track: '#E8EEF4',
    pillOnBg: TALKMAKER_SELF_BUBBLE,
    pillOnText: '#191919',
    pillOffText: '#8E8E8E',
    radius: 12,
    font: '"Apple SD Gothic Neo", "Noto Sans KR", "PingFang SC", "Malgun Gothic", sans-serif',
    locale: 'zh',
  },
}

const MESSENGER_STYLES = new Set<string>(['line', 'imessage', 'telegram', 'talkmaker'])

export function messengerStyleFromBubble(
  bubble: WeChatBubbleTheme | null | undefined,
): MessengerChromeId | null {
  if (!bubble) return null
  const style = bubble.messengerBubbleStyle || bubble.bubbleTailStyle
  if (style && MESSENGER_STYLES.has(style)) return style as MessengerChromeId
  return null
}

export function resolveMessengerChromeId(
  theme: WeChatTheme | null | undefined,
): MessengerChromeId | null {
  if (!theme) return null
  return messengerStyleFromBubble(theme.bubbleGlobal)
}

export function isMessengerChromeId(id: string | null | undefined): id is MessengerChromeId {
  return id === 'line' || id === 'imessage' || id === 'telegram' || id === 'talkmaker'
}

export function messengerPalette(id: MessengerChromeId): MessengerChromePalette {
  return MESSENGER_CHROME[id]
}

export function messengerCardSurface(
  pal: MessengerChromePalette,
  extra?: CSSProperties,
): CSSProperties {
  return {
    backgroundColor: pal.cardBg,
    border: `1px solid ${pal.cardBorder}`,
    borderRadius: pal.radius,
    fontFamily: pal.font,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    ...extra,
  }
}

export function messengerPageShellStyle(pal: MessengerChromePalette): CSSProperties {
  return {
    backgroundColor: pal.pageBg,
    fontFamily: pal.font,
    color: pal.ink,
  }
}

export function messengerHeaderStyle(pal: MessengerChromePalette): CSSProperties {
  return {
    backgroundColor: pal.headerBg,
    borderBottom: `1px solid ${pal.headerBorder}`,
    color: pal.headerText,
    fontFamily: pal.font,
  }
}

export function messengerDialogChrome(pal: MessengerChromePalette) {
  return {
    overlay:
      pal.id === 'telegram'
        ? 'rgba(40,60,80,0.45)'
        : pal.id === 'line'
          ? 'rgba(50,70,110,0.4)'
          : pal.id === 'talkmaker'
            ? 'rgba(70,90,120,0.4)'
            : 'rgba(0,0,0,0.4)',
    cardBg: pal.cardBg,
    cardBorder: pal.cardBorder,
    radius: pal.radius + 4,
    title: pal.ink,
    body: pal.muted,
    ghostBg: pal.track,
    ghostBorder: pal.cardBorder,
    ghostText: pal.ink,
    primaryBg: pal.accent,
    primaryText: pal.accentText,
  }
}

export function MessengerSectionTitle({
  title,
  pal,
}: {
  title: string
  pal: MessengerChromePalette
}) {
  return (
    <p
      className="mx-5 mt-5 text-[12px] font-semibold uppercase tracking-[0.04em]"
      style={{ color: pal.muted, fontFamily: pal.font }}
    >
      {title}
    </p>
  )
}

export function MessengerChevron({ pal }: { pal: MessengerChromePalette }) {
  return (
    <span aria-hidden style={{ color: pal.muted, fontSize: 16, lineHeight: 1, fontFamily: pal.font }}>
      ›
    </span>
  )
}

export function MessengerOnOffToggle({
  pal,
  on,
  onToggle,
  disabled = false,
  'aria-label': ariaLabel,
}: {
  pal: MessengerChromePalette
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
      className="relative inline-flex h-[26px] w-[46px] shrink-0 items-center disabled:opacity-50"
      style={{
        background: on ? pal.accent : pal.track,
        borderRadius: 999,
        transition: 'background 160ms ease',
      }}
    >
      <span
        className="absolute h-[22px] w-[22px] rounded-full bg-white"
        style={{
          left: on ? 22 : 2,
          boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
          transition: 'left 160ms ease',
        }}
      />
    </button>
  )
}

export function messengerTabPillStyle(
  pal: MessengerChromePalette,
  on: boolean,
): CSSProperties {
  return {
    fontFamily: pal.font,
    fontSize: 13,
    fontWeight: on ? 600 : 500,
    color: on ? pal.pillOnText : pal.pillOffText,
    background: on ? pal.pillOnBg : 'transparent',
    borderRadius: 999,
    transition: 'background 160ms ease, color 160ms ease',
  }
}

export function MessengerSheetShell({
  pal,
  children,
  className,
}: {
  pal: MessengerChromePalette
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={className}
      style={{
        ...messengerCardSurface(pal, {
          borderRadius: `${pal.radius + 4}px ${pal.radius + 4}px 0 0`,
          borderBottom: 'none',
          boxShadow: '0 -10px 36px rgba(0,0,0,0.12)',
        }),
        color: pal.ink,
      }}
      data-wx-messenger-chrome={pal.id}
    >
      {children}
    </div>
  )
}
