import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { WeChatTheme } from '../../types'
import {
  buildDecorativeSpecialSkinOverrides,
  decorativeSpecialBubbleCss,
} from './decorativeSpecialSkin'
import {
  DISCORD_QUICK_REACT_EMOJIS,
  type MessageReaction,
  normalizeMessageReactions,
} from './messageReactions'
import { MURMUR_REACT_EMOJIS } from './messagesPulse/murmurStorage'

const DISCORD_LAYOUT = {
  headerH: 52,
  inputH: 64,
  composerH: 44,
  avatar: 40,
  indent: 56,
  radius: 8,
  radiusSm: 4,
  bodySize: 15,
  bodyLh: 1.375,
  nameSize: 15,
  metaSize: 11,
  enterMs: 150,
  panelMs: 180,
  hoverMs: 150,
  ease: [0.2, 0, 0, 1] as [number, number, number, number],
  plusMenuExtraPx: 48,
  font: '"gg sans", "Noto Sans", "Helvetica Neue", Helvetica, Arial, -apple-system, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
} as const

/** Discord 经典夜间（Ash / Onyx + Blurple） */
export const DISCORD_DARK = {
  chatBg: '#313338',
  surface: '#2B2D31',
  deep: '#1E1F22',
  hover: '#35373C',
  rowHover: '#2E3035',
  blurple: '#5865F2',
  blurplePress: '#4752C4',
  online: '#23A55A',
  warn: '#F0B232',
  danger: '#DA373C',
  link: '#00A8FC',
  ink: '#DBDEE1',
  muted: '#949BA4',
  soft: '#B5BAC1',
  title: '#F2F3F5',
  selfName: '#99AAB5',
  line: '#3F4147',
  headerLine: '#1F2023',
  slot: '#383A40',
  disabled: '#4E5058',
  placeholder: '#6D6F78',
  popout: '#111214',
  white: '#FFFFFF',
  reactLitBg: 'rgba(88,101,242,0.15)',
  ...DISCORD_LAYOUT,
} as const

/** Discord 经典日间（Snow / Light + Blurple） */
export const DISCORD_LIGHT = {
  chatBg: '#FFFFFF',
  surface: '#F2F3F5',
  deep: '#E3E5E8',
  hover: '#EBEDEF',
  rowHover: '#F2F3F5',
  blurple: '#5865F2',
  blurplePress: '#4752C4',
  online: '#23A55A',
  warn: '#F0B232',
  danger: '#DA373C',
  link: '#006BE0',
  ink: '#2E3338',
  muted: '#5C5E66',
  soft: '#4E5058',
  title: '#060607',
  selfName: '#5C5E66',
  line: '#E3E5E8',
  headerLine: '#E3E5E8',
  slot: '#EBEDEF',
  disabled: '#C4C9CE',
  placeholder: '#747F8D',
  popout: '#FFFFFF',
  white: '#FFFFFF',
  reactLitBg: 'rgba(88,101,242,0.15)',
  ...DISCORD_LAYOUT,
} as const

export type DiscordPalette = typeof DISCORD_DARK | typeof DISCORD_LIGHT

/** 兼容旧引用：默认指向夜间色板 */
export const DISCORD = DISCORD_DARK

export const DISCORD_PRESET_MARK = '--wx-discord-preset'
export const DISCORD_NIGHT_MARK = '--wx-discord-night'

export function isDiscordPresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'discord' || bubble?.messengerBubbleStyle === 'discord') {
    return true
  }
  return (theme.chatSkinOverrides?.[DISCORD_PRESET_MARK] ?? '').trim() === '1'
}

/** 仅显式勾选夜间才生效；未写标记 / 未勾选 = 日间（与微信/推特一致） */
export function isDiscordNightMode(theme?: WeChatTheme | null): boolean {
  return (theme?.chatSkinOverrides?.[DISCORD_NIGHT_MARK] ?? '').trim() === '1'
}

export function resolveDiscordPalette(night: boolean): DiscordPalette {
  return night ? DISCORD_DARK : DISCORD_LIGHT
}

export const DISCORD_ENTER_TRANSITION = {
  duration: DISCORD.enterMs / 1000,
  ease: [0.2, 0, 0, 1] as [number, number, number, number],
}

export const DISCORD_ENTER_INITIAL = {
  opacity: 0,
  y: 4,
}

export const DISCORD_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function discordFontStyle(extra?: CSSProperties, night = true): CSSProperties {
  const D = resolveDiscordPalette(night)
  return {
    fontFamily: D.font,
    fontSize: D.bodySize,
    fontWeight: 400,
    lineHeight: D.bodyLh,
    letterSpacing: 0,
    color: D.ink,
    ...extra,
  }
}

export function discordMetaStyle(extra?: CSSProperties, night = true): CSSProperties {
  const D = resolveDiscordPalette(night)
  return discordFontStyle(
    {
      fontSize: D.metaSize,
      fontWeight: 500,
      color: D.muted,
      lineHeight: 1.3,
      ...extra,
    },
    night,
  )
}

export function discordSurface(
  bg?: string,
  opts?: { radius?: number | string; border?: string; night?: boolean },
): CSSProperties {
  const D = resolveDiscordPalette(opts?.night ?? true)
  return {
    background: bg ?? D.surface,
    border: `1px solid ${opts?.border ?? D.line}`,
    borderRadius: opts?.radius ?? D.radius,
    boxShadow: 'none',
  }
}

/**
 * Discord 气泡旁/分割线时间：
 * - 今天 / 昨天：`今天 HH:mm` / `昨天 HH:mm`
 * - 间隔超过 1 个自然日：`YYYY年M月D日 HH:mm`
 */
export function formatDiscordTimeLabel(ms?: number, currentTimeMs?: number): string {
  const messageMs =
    typeof ms === 'number' && Number.isFinite(ms) ? Math.round(ms) : Date.now()
  const nowMs =
    typeof currentTimeMs === 'number' && Number.isFinite(currentTimeMs) && currentTimeMs > 0
      ? Math.round(currentTimeMs)
      : Date.now()
  const d = new Date(messageMs)
  const p = (n: number) => String(n).padStart(2, '0')
  const startOf = (ts: number) => {
    const x = new Date(ts)
    return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  }
  const dayDiff = Math.round((startOf(nowMs) - startOf(messageMs)) / 86400000)
  const hm = `${p(d.getHours())}:${p(d.getMinutes())}`
  if (dayDiff === 0) return `今天 ${hm}`
  if (dayDiff === 1) return `昨天 ${hm}`
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${hm}`
}

export function formatDiscordHoverTime(ms?: number): string {
  const d = typeof ms === 'number' && Number.isFinite(ms) ? new Date(ms) : new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

export function discordSpecialSkinOverrides(night = true): Record<string, string> {
  const D = resolveDiscordPalette(night)
  return {
    ...buildDecorativeSpecialSkinOverrides({
      accent: D.blurple,
      rpBg: D.surface,
      rpBorder: D.deep,
      rpText: D.title,
      rpTag: D.muted,
      surface: D.surface,
      ink: D.ink,
      muted: D.muted,
      tfPending: D.online,
      voiceSelfBg: D.surface,
      voiceOtherBg: D.surface,
      voiceWaveActive: D.white,
      voiceWaveIdle: D.placeholder,
      gameAccent: D.blurple,
    }),
    '--wx-special-voice-text-self': D.ink,
    '--wx-special-voice-text-other': D.ink,
    '--wx-special-voice-wave-active-self': D.white,
    '--wx-special-voice-play-bg': D.blurple,
    '--wx-special-voice-border-self': D.line,
    '--wx-special-voice-border-other': D.line,
    '--wx-special-rp-accent': D.blurple,
    '--wx-special-tf-accent-pending': D.online,
  }
}

export function discordCssVars(night = true): Record<string, string> {
  const D = resolveDiscordPalette(night)
  return {
    [DISCORD_PRESET_MARK]: '1',
    [DISCORD_NIGHT_MARK]: night ? '1' : '0',
    '--wx-chat-room-bg': D.chatBg,
    '--wx-discord-chat-bg': D.chatBg,
    '--wx-discord-surface': D.surface,
    '--wx-discord-deep': D.deep,
    '--wx-discord-hover': D.hover,
    '--wx-discord-row-hover': D.rowHover,
    '--wx-discord-blurple': D.blurple,
    '--wx-discord-ink': D.ink,
    '--wx-discord-muted': D.muted,
    '--wx-discord-soft': D.soft,
    '--wx-discord-title': D.title,
    '--wx-discord-line': D.line,
    '--wx-discord-header-line': D.headerLine,
    '--wx-discord-slot': D.slot,
    '--wx-discord-disabled': D.disabled,
    '--wx-discord-placeholder': D.placeholder,
    '--wx-discord-popout': D.popout,
    '--wx-discord-react-lit': D.reactLitBg,
    '--wx-discord-font': D.font,
    '--wx-text': D.ink,
    '--wx-text-muted': D.muted,
    '--wx-border': D.line,
    '--wx-self-bubble-bg': 'transparent',
    '--wx-other-bubble-bg': 'transparent',
    '--wx-self-bubble-text': D.ink,
    '--wx-other-bubble-text': D.ink,
    '--wx-chat-input-bar-bg': D.chatBg,
    '--wx-chat-input-bar-border': 'transparent',
    '--wx-input-bg': D.slot,
    '--wx-plus-tile-bg': D.surface,
    '--wx-plus-icon-color': D.soft,
    '--wx-plus-label-color': D.ink,
    '--wx-chat-font': D.font,
    ...discordSpecialSkinOverrides(night),
  }
}

export function DiscordFontFaces({ night = true }: { night?: boolean } = {}) {
  const D = resolveDiscordPalette(night)
  return (
    <style>{`
      @keyframes wxDiscordFadeIn {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes wxDiscordPulse {
        0%, 100% { opacity: 0.45; }
        50% { opacity: 1; }
      }
      [data-wx-discord-scope],
      [data-wx-discord-scope] button,
      [data-wx-discord-scope] input,
      [data-wx-discord-scope] textarea,
      [data-wx-discord-settings],
      [data-wx-discord-settings] button,
      [data-wx-discord-psyche],
      [data-wx-discord-emoji],
      [data-wx-discord-time],
      [data-wx-discord-react] {
        font-family: ${D.font};
        -webkit-font-smoothing: antialiased;
      }
      [data-wx-discord-scope] .text-black,
      [data-wx-discord-settings] .text-black,
      [data-wx-discord-settings] [class*="text-black"],
      [data-wx-discord-settings] [class*="text-[#111827]"] {
        color: ${D.ink} !important;
      }
      [data-wx-discord-settings] .text-\\[\\#576b95\\],
      [data-wx-discord-settings] .text-\\[\\#8e8e8e\\],
      [data-wx-discord-settings] .text-\\[\\#b0b0b0\\],
      [data-wx-discord-settings] [class*="text-[#576b95]"],
      [data-wx-discord-settings] [class*="text-[#8e8e8e]"],
      [data-wx-discord-settings] [class*="text-gray-"] {
        color: ${D.muted} !important;
      }
      [data-wx-discord-settings] .bg-white,
      [data-wx-discord-settings] .bg-\\[\\#f7f7f7\\],
      [data-wx-discord-settings] [class*="bg-white"],
      [data-wx-discord-settings] [class*="bg-[#f7f7f7]"],
      [data-wx-discord-settings] [class*="bg-[#ededed]"] {
        background-color: ${D.surface} !important;
      }
      [data-wx-discord-settings] .border-\\[\\#e5e5e5\\],
      [data-wx-discord-settings] [class*="border-[#e5e5e5]"] {
        border-color: ${D.line} !important;
      }
      [data-wx-discord-settings] input,
      [data-wx-discord-settings] textarea,
      [data-wx-discord-settings] select {
        color: ${D.ink} !important;
        background-color: ${D.deep} !important;
        border-color: ${D.line} !important;
        caret-color: ${night ? D.white : D.ink};
        -webkit-text-fill-color: ${D.ink} !important;
      }
      [data-wx-discord-settings] input::placeholder,
      [data-wx-discord-settings] textarea::placeholder {
        color: ${D.placeholder} !important;
        -webkit-text-fill-color: ${D.placeholder} !important;
      }
      [data-wx-discord-composer] textarea::placeholder,
      [data-wx-discord-composer] [data-placeholder]::before {
        color: ${D.placeholder};
        opacity: 0.95;
      }
      ${decorativeSpecialBubbleCss('[data-wx-discord-scope]', {
        radius: D.radius,
        pressMs: D.hoverMs,
        cardShadow: 'none',
        hardBorder: true,
        hardBorderColor: D.deep,
      })}
      [data-wx-discord-scope] [data-wx-special-card] {
        background: ${D.surface} !important;
        border-color: ${D.deep} !important;
      }
    `}</style>
  )
}

export function DiscordMsgMeta({
  senderName,
  timeLabel,
  isSelf,
  badge,
  trailing,
  night = true,
}: {
  senderName: string
  timeLabel: string
  isSelf: boolean
  badge?: string
  trailing?: ReactNode
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  return (
    <div className="mb-0.5 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0">
      <span
        className="truncate"
        style={discordFontStyle(
          {
            fontSize: D.nameSize,
            fontWeight: 600,
            color: isSelf ? D.blurple : D.title,
            lineHeight: 1.25,
          },
          night,
        )}
      >
        {senderName}
      </span>
      {badge ? (
        <span
          className="inline-flex items-center rounded px-1"
          style={{
            ...discordMetaStyle(
              {
                fontSize: 9,
                fontWeight: 700,
                color: D.white,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              },
              night,
            ),
            background: D.blurple,
            height: 15,
          }}
        >
          {badge}
        </span>
      ) : null}
      <span
        style={discordMetaStyle(
          {
            fontVariantNumeric: 'tabular-nums',
            fontFamily: D.mono,
          },
          night,
        )}
      >
        {timeLabel}
      </span>
      {trailing ? <span className="inline-flex shrink-0 items-center">{trailing}</span> : null}
    </div>
  )
}

export function DiscordTranslateToggle({
  open,
  onToggle,
  night = true,
}: {
  open: boolean
  onToggle: () => void
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="inline-flex shrink-0 items-baseline border-0 bg-transparent px-0 py-0 leading-none transition-opacity active:opacity-70"
      style={{
        ...discordMetaStyle(
          {
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: D.muted,
            opacity: open ? 0.72 : 0.38,
          },
          night,
        ),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '0.9'
        e.currentTarget.style.color = D.soft
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = open ? '0.72' : '0.38'
        e.currentTarget.style.color = D.muted
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? 'Close' : 'TR'}
    </button>
  )
}

export function DiscordTranslationPanel({
  text,
  langLabel,
  night = true,
}: {
  text: string
  langLabel?: string
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="mt-1 w-full break-words"
      style={{
        ...discordFontStyle({ fontSize: 13.5, color: D.soft, lineHeight: 1.45 }, night),
        background: 'transparent',
        borderRadius: 0,
        borderLeft: `2px solid ${D.line}`,
        padding: '2px 0 2px 10px',
      }}
    >
      {langLabel ? (
        <div className="mb-0.5" style={discordMetaStyle({ fontSize: 10, letterSpacing: '0.06em' }, night)}>
          {langLabel}
        </div>
      ) : null}
      {trimmed}
    </div>
  )
}

/** Discord 流：L 形引线 + 小头像 + @名 + 单行省略（置于本条头像/昵称之上） */
export function DiscordQuoteBlock({
  senderName,
  content,
  senderAvatarUrl,
  onClick,
  night = true,
}: {
  senderName: string
  content: string
  senderAvatarUrl?: string
  onClick?: () => void
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  const name = senderName.trim() || '未知'
  const body = content.trim() || '…'
  const av = senderAvatarUrl?.trim()
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-1.5 flex w-full max-w-full items-stretch gap-0 border-0 bg-transparent p-0 text-left"
      style={{ fontFamily: D.font }}
    >
      {/* ⌜ 形引线：L 顺时针 90° —— 顶横折指向引用，竖线向下 */}
      <span className="relative mr-2 w-4 shrink-0 self-stretch" aria-hidden>
        <span
          className="absolute left-2 top-[50%] bottom-0 w-px"
          style={{ background: D.muted, opacity: 0.7 }}
        />
        <span
          className="absolute left-2 top-[50%] h-px w-2.5"
          style={{ background: D.muted, opacity: 0.7 }}
        />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 py-0.5">
        {av ? (
          <img
            src={av}
            alt=""
            width={16}
            height={16}
            className="shrink-0 object-cover"
            style={{ width: 16, height: 16, borderRadius: 999, background: D.surface }}
            aria-hidden
          />
        ) : (
          <span
            className="inline-block shrink-0"
            style={{ width: 16, height: 16, borderRadius: 999, background: D.slot }}
            aria-hidden
          />
        )}
        <span
          className="min-w-0 flex-1 truncate"
          style={discordFontStyle({ fontSize: 13, color: D.muted, lineHeight: 1.3 }, night)}
        >
          <span style={{ fontWeight: 600, color: D.soft }}>@{name}</span>
          <span> {body}</span>
        </span>
      </span>
    </button>
  )
}

export function DiscordReactionPills({
  reactions,
  selfId,
  onToggle,
  night = true,
}: {
  reactions: MessageReaction[] | undefined
  selfId?: string
  onToggle?: (emoji: string) => void
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  const list = useMemo(() => normalizeMessageReactions(reactions), [reactions])
  if (!list.length) return null
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {list.map((r) => {
        const lit = selfId ? r.reactors.some((x) => x.id === selfId) : false
        return (
          <button
            key={r.emoji}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggle?.(r.emoji)
            }}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 transition-colors"
            style={{
              ...discordMetaStyle(
                {
                  fontSize: 12,
                  color: lit ? D.title : D.ink,
                  lineHeight: 1.2,
                },
                night,
              ),
              background: lit ? D.reactLitBg : D.surface,
              border: `1px solid ${lit ? D.blurple : D.line}`,
              borderRadius: 6,
              minHeight: 22,
            }}
          >
            <span aria-hidden>{r.emoji}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{r.reactors.length}</span>
          </button>
        )
      })}
    </div>
  )
}

export function DiscordReactionPickerSheet({
  open,
  onClose,
  onPick,
  anchorRect,
  night = true,
}: {
  open: boolean
  onClose: () => void
  onPick: (emoji: string) => void
  anchorRect?: DOMRect | null
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  const [q, setQ] = useState('')
  if (!open) return null
  const query = q.trim()
  const emojis = query
    ? MURMUR_REACT_EMOJIS.filter((e) => e.includes(query)).slice(0, 120)
    : (MURMUR_REACT_EMOJIS as readonly string[])
  const top =
    anchorRect != null
      ? Math.min(window.innerHeight - 320, Math.max(48, anchorRect.bottom + 8))
      : undefined
  const left =
    anchorRect != null
      ? Math.min(window.innerWidth - 288, Math.max(12, anchorRect.left))
      : undefined

  return createPortal(
    <div className="fixed inset-0 z-[240]" data-wx-discord-react="" style={discordCssVars(night)}>
      <button
        type="button"
        aria-label="关闭"
        className="absolute inset-0 border-0"
        style={{ background: night ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.35)' }}
        onClick={onClose}
      />
      <div
        className="absolute flex w-[276px] flex-col overflow-hidden"
        style={{
          ...discordSurface(D.surface, { border: D.deep, night }),
          top: top ?? 'auto',
          left: left ?? '50%',
          bottom: top == null ? 96 : 'auto',
          transform: top == null ? 'translateX(-50%)' : undefined,
          maxHeight: 300,
          animation: `wxDiscordFadeIn ${D.panelMs}ms ${D.ease}`,
        }}
      >
        <div
          className="flex items-center gap-2 border-b px-2 py-2"
          style={{ borderColor: D.line, background: D.deep }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索表情"
            className="min-w-0 flex-1 border-0 bg-transparent outline-none"
            style={discordFontStyle({ fontSize: 13, color: D.ink }, night)}
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 border-0 bg-transparent px-1"
            style={discordMetaStyle({ color: D.soft }, night)}
          >
            关闭
          </button>
        </div>
        <div className="flex flex-wrap gap-1 border-b px-2 py-2" style={{ borderColor: D.line }}>
          {DISCORD_QUICK_REACT_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded text-[18px] leading-none"
              style={{ background: D.hover }}
              onClick={() => {
                onPick(emoji)
                onClose()
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-8 gap-1 overflow-y-auto p-2">
          {emojis.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded text-[18px] leading-none"
              style={{ background: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = D.hover
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent'
              }}
              onClick={() => {
                onPick(emoji)
                onClose()
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function DiscordSolidButton({
  children,
  onClick,
  primary = false,
  danger = false,
  disabled = false,
  className = '',
  night = true,
}: {
  children: ReactNode
  onClick?: () => void
  primary?: boolean
  danger?: boolean
  disabled?: boolean
  className?: string
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  const bg = danger ? D.danger : primary ? D.blurple : D.disabled
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`px-3 py-2 disabled:opacity-40 ${className}`}
      style={{
        ...discordFontStyle(
          {
            fontSize: 14,
            fontWeight: 600,
            color: D.white,
            lineHeight: 1.2,
          },
          night,
        ),
        background: bg,
        borderRadius: D.radiusSm,
        border: 'none',
        minHeight: 36,
        transition: `transform ${D.hoverMs}ms ${D.ease}, background ${D.hoverMs}ms ${D.ease}`,
      }}
    >
      {children}
    </button>
  )
}

export function DiscordOnOffToggle({
  on,
  onToggle,
  disabled = false,
  night = true,
  'aria-label': ariaLabel,
}: {
  on: boolean
  onToggle: () => void
  disabled?: boolean
  night?: boolean
  'aria-label'?: string
}) {
  const D = resolveDiscordPalette(night)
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
      className="relative inline-flex h-6 w-11 items-center disabled:opacity-50"
      style={{
        background: on ? D.online : D.placeholder,
        borderRadius: 999,
        transition: `background ${D.hoverMs}ms ${D.ease}`,
      }}
    >
      <span
        className="absolute flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold"
        style={{
          left: on ? 22 : 4,
          background: D.white,
          color: on ? D.online : D.placeholder,
          transition: `left ${D.hoverMs}ms ${D.ease}`,
        }}
      >
        {on ? '✓' : '×'}
      </span>
    </button>
  )
}

export function DiscordRangeTrack({
  value,
  min = 0,
  max = 100,
  night = true,
}: {
  value: number
  min?: number
  max?: number
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))
  return (
    <div className="relative h-[6px] w-full rounded-full" style={{ background: D.disabled }}>
      <div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ width: `${pct * 100}%`, background: D.blurple }}
      />
      <div
        className="absolute top-1/2 -translate-y-1/2 rounded-sm"
        style={{
          left: `calc(${pct * 100}% - 5px)`,
          width: 10,
          height: 20,
          background: D.white,
          boxShadow: night ? '0 1px 3px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.18)',
        }}
      />
    </div>
  )
}

export function DiscordSegmented({
  options,
  value,
  onChange,
  night = true,
}: {
  options: Array<{ id: string; label: string }>
  value: string
  onChange: (id: string) => void
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  return (
    <div
      className="relative flex p-0.5"
      style={{
        ...discordSurface(D.slot, { radius: D.radius, night }),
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
              ...discordMetaStyle(
                {
                  fontSize: 12,
                  color: on ? D.white : D.muted,
                  fontWeight: on ? 600 : 500,
                },
                night,
              ),
              background: on ? D.blurple : 'transparent',
              borderRadius: D.radiusSm,
              border: 'none',
              transition: `background ${D.hoverMs}ms ${D.ease}, color ${D.hoverMs}ms ${D.ease}`,
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function DiscordRoomBackdrop({ night = true }: { night?: boolean } = {}) {
  const D = resolveDiscordPalette(night)
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden
      style={{ backgroundColor: D.chatBg }}
    />
  )
}

export function DiscordSectionTitle({
  title,
  en,
  night = true,
}: {
  title: string
  en?: string
  night?: boolean
}) {
  const D = resolveDiscordPalette(night)
  return (
    <div className="px-4 py-2">
      {en ? (
        <p
          style={discordMetaStyle(
            {
              fontSize: 11,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: D.blurple,
            },
            night,
          )}
        >
          {en}
        </p>
      ) : null}
      <p
        style={discordFontStyle(
          {
            fontSize: 14,
            color: D.title,
            fontWeight: 600,
            marginTop: en ? 2 : 0,
          },
          night,
        )}
      >
        {title}
      </p>
    </div>
  )
}

export function DiscordChevron({ night = true }: { night?: boolean } = {}) {
  const D = resolveDiscordPalette(night)
  return (
    <span aria-hidden style={{ ...discordMetaStyle({ fontSize: 16, color: D.muted }, night) }}>
      ›
    </span>
  )
}
