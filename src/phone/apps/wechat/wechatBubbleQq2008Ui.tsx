import type { CSSProperties, ReactNode } from 'react'
import type { WeChatTheme } from '../../types'
import { buildDecorativeSpecialSkinOverrides } from './decorativeSpecialSkin'

/** 千禧年 QQ（约 2008）浅蓝窗体 + QQ 秀侧栏意象 */
export const QQ_2008 = {
  chromeTop: '#4A9FE0',
  chromeMid: '#7EC0EE',
  chromeBot: '#C5E3F8',
  face: '#EAF5FC',
  faceLite: '#F7FBFE',
  faceDark: '#9DBDD6',
  faceDk: '#6A8FA8',
  chatBg: '#FFFFFF',
  ink: '#000000',
  muted: '#808080',
  nameOther: '#0066CC',
  nameSelf: '#008000',
  link: '#0066CC',
  accent: '#1E90FF',
  pink: '#FF8FB8',
  pinkSoft: '#FFE4F0',
  yellow: '#FFE66D',
  btnFace: '#F3F3F3',
  btnHi: '#FFFFFF',
  white: '#FFFFFF',
  inputBg: '#FFFFFF',
  track: '#D6E8F5',
  radius: 2,
  headerH: 36,
  tabH: 26,
  toolH: 52,
  sidebarW: 118,
  showStripH: 88,
  inputH: 96,
  bodySize: 13,
  metaSize: 12,
  titleSize: 13,
  titleText: '#FFFFFF',
  enterMs: 160,
  hoverMs: 120,
  panelMs: 200,
  shutterMs: 180,
  sendMs: 200,
  plusMenuExtraPx: 56,
  font: 'Tahoma, SimSun, "Songti SC", "Microsoft YaHei", "PingFang SC", sans-serif',
} as const

export const QQ_2008_PRESET_MARK = '--wx-qq-2008-preset'

export function isQq2008PresetActive(theme: WeChatTheme | null | undefined): boolean {
  if (!theme) return false
  const bubble = theme.bubbleGlobal
  if (bubble?.bubbleTailStyle === 'qq-2008' || bubble?.messengerBubbleStyle === 'qq-2008') {
    return true
  }
  return (theme.chatSkinOverrides?.[QQ_2008_PRESET_MARK] ?? '').trim() === '1'
}

export const QQ_2008_ENTER_TRANSITION = {
  duration: QQ_2008.enterMs / 1000,
  ease: 'easeOut' as const,
}

export const QQ_2008_ENTER_INITIAL = {
  opacity: 0,
  y: 6,
}

export const QQ_2008_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

export function qq2008FontStyle(extra?: CSSProperties): CSSProperties {
  return {
    fontFamily: QQ_2008.font,
    fontSize: QQ_2008.bodySize,
    lineHeight: 1.55,
    letterSpacing: 0,
    color: QQ_2008.ink,
    ...extra,
  }
}

export function qq2008MetaStyle(extra?: CSSProperties): CSSProperties {
  return qq2008FontStyle({
    fontSize: QQ_2008.metaSize,
    color: QQ_2008.muted,
    lineHeight: 1.35,
    ...extra,
  })
}

export function qq2008RaisedBorder(extra?: CSSProperties): CSSProperties {
  return {
    borderStyle: 'solid',
    borderWidth: 1,
    borderTopColor: QQ_2008.btnHi,
    borderLeftColor: QQ_2008.btnHi,
    borderRightColor: QQ_2008.faceDk,
    borderBottomColor: QQ_2008.faceDk,
    boxShadow: `inset -1px -1px 0 ${QQ_2008.faceDark}, inset 1px 1px 0 ${QQ_2008.faceLite}`,
    ...extra,
  }
}

export function qq2008InsetBorder(extra?: CSSProperties): CSSProperties {
  return {
    borderStyle: 'solid',
    borderWidth: 1,
    borderTopColor: QQ_2008.faceDk,
    borderLeftColor: QQ_2008.faceDk,
    borderRightColor: QQ_2008.btnHi,
    borderBottomColor: QQ_2008.btnHi,
    boxShadow: `inset 1px 1px 0 ${QQ_2008.faceDark}`,
    ...extra,
  }
}

export function qq2008ChromeGradient(): string {
  return `linear-gradient(180deg, ${QQ_2008.chromeTop} 0%, ${QQ_2008.chromeMid} 48%, ${QQ_2008.chromeBot} 100%)`
}

export function qq2008FaceGradient(): string {
  return `linear-gradient(180deg, ${QQ_2008.faceLite} 0%, ${QQ_2008.face} 100%)`
}

export function formatQq2008TimeLabel(ms?: number): string {
  const d = ms != null && Number.isFinite(ms) ? new Date(ms) : new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()] ?? ''
  return `${d.getMonth() + 1}/${d.getDate()} 星期${week} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export function qq2008SpecialSkinOverrides(): Record<string, string> {
  return {
    ...buildDecorativeSpecialSkinOverrides({
      accent: QQ_2008.accent,
      rpBg: QQ_2008.pink,
      rpBorder: QQ_2008.accent,
      rpText: QQ_2008.white,
      rpTag: 'rgba(255,255,255,0.85)',
      surface: QQ_2008.faceLite,
      ink: QQ_2008.ink,
      muted: QQ_2008.muted,
      tfPending: QQ_2008.nameSelf,
      voiceSelfBg: QQ_2008.faceLite,
      voiceOtherBg: QQ_2008.faceLite,
      voiceWaveActive: QQ_2008.accent,
      voiceWaveIdle: QQ_2008.faceDark,
    }),
    '--wx-special-voice-text-self': QQ_2008.ink,
    '--wx-special-voice-text-other': QQ_2008.ink,
    '--wx-special-voice-border-self': QQ_2008.faceDk,
    '--wx-special-voice-border-other': QQ_2008.faceDk,
    '--wx-special-voice-play-bg': QQ_2008.btnFace,
    '--wx-special-voice-duration': QQ_2008.muted,
    '--wx-special-voice-toggle-bg': QQ_2008.btnFace,
    '--wx-special-voice-toggle-text': QQ_2008.link,
    '--wx-special-voice-panel-border-self': QQ_2008.faceDark,
    '--wx-special-voice-panel-border-other': QQ_2008.faceDark,
    '--wx-special-voice-panel-divider': QQ_2008.faceDark,
  }
}

export function qq2008CssVars(): Record<string, string> {
  return {
    [QQ_2008_PRESET_MARK]: '1',
    '--wx-chat-room-bg': QQ_2008.chatBg,
    '--wx-qq-2008-face': QQ_2008.face,
    '--wx-qq-2008-ink': QQ_2008.ink,
    '--wx-qq-2008-name': QQ_2008.nameOther,
    '--wx-qq-2008-font': QQ_2008.font,
    '--wx-text': QQ_2008.ink,
    '--wx-text-muted': QQ_2008.muted,
    '--wx-self-bubble-bg': 'transparent',
    '--wx-other-bubble-bg': 'transparent',
    '--wx-self-bubble-text': QQ_2008.ink,
    '--wx-other-bubble-text': QQ_2008.ink,
    '--wx-chat-input-bar-bg': QQ_2008.face,
    '--wx-chat-input-bar-border': QQ_2008.faceDark,
    '--wx-input-bg': QQ_2008.inputBg,
    '--wx-plus-tile-bg': QQ_2008.faceLite,
    '--wx-plus-icon-color': QQ_2008.accent,
    '--wx-plus-label-color': QQ_2008.ink,
    '--wx-chat-font': QQ_2008.font,
    ...qq2008SpecialSkinOverrides(),
  }
}

export function Qq2008FontFaces() {
  return (
    <style>{`
      [data-wx-qq-2008-scope],
      [data-wx-qq-2008-scope] button,
      [data-wx-qq-2008-scope] input,
      [data-wx-qq-2008-scope] textarea,
      [data-wx-qq-2008-settings],
      [data-wx-qq-2008-settings] button,
      [data-wx-qq-2008-psyche],
      [data-wx-qq-2008-emoji],
      [data-wx-qq-2008-time] {
        font-family: ${QQ_2008.font};
      }
      [data-wx-qq-2008-scope] .text-black,
      [data-wx-qq-2008-settings] .text-black {
        color: ${QQ_2008.ink} !important;
      }
      [data-wx-qq-2008-composer] textarea::placeholder,
      [data-wx-qq-2008-composer] [data-placeholder]::before {
        color: ${QQ_2008.muted};
        opacity: 0.8;
      }
    `}</style>
  )
}

export type Qq2008ToolbarAction =
  | 'photo'
  | 'emoji'
  | 'sticker'
  | 'music'
  | 'offline'
  | 'profile'
  | 'send-only'

export const QQ_2008_TOOLBAR_EVENT = 'wx-qq-2008-toolbar'

export function dispatchQq2008Toolbar(action: Qq2008ToolbarAction) {
  window.dispatchEvent(new CustomEvent(QQ_2008_TOOLBAR_EVENT, { detail: { action } }))
}

/** 2008 窗体标题栏按钮（最小化 / 最大化 / 关闭） */
export function Qq2008WindowControls({
  onMinimize,
  onClose,
}: {
  onMinimize?: () => void
  onClose?: () => void
}) {
  const btn = (label: string, onClick?: () => void, danger = false) => (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-[18px] w-[22px] items-center justify-center active:opacity-80"
      style={{
        ...qq2008FontStyle({
          fontSize: 11,
          fontWeight: 700,
          color: QQ_2008.white,
          lineHeight: 1,
        }),
        background: danger
          ? 'linear-gradient(180deg, #F58A8A 0%, #E04A4A 100%)'
          : 'linear-gradient(180deg, #8EC8F0 0%, #4A9FE0 100%)',
        border: '1px solid rgba(255,255,255,0.55)',
        borderRadius: 2,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
      }}
    >
      {label === '最小化' ? '—' : label === '最大化' ? '□' : '×'}
    </button>
  )
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {btn('最小化', onMinimize)}
      {btn('最大化')}
      {btn('关闭', onClose, true)}
    </div>
  )
}

function Qq2008ToolIcon({
  emoji,
  label,
  tone,
  onClick,
}: {
  emoji: string
  label: string
  tone: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-[44px] shrink-0 flex-col items-center gap-0.5 border-0 bg-transparent p-0 active:opacity-70"
    >
      <span
        className="flex h-7 w-7 items-center justify-center text-[14px] leading-none"
        style={{
          background: `linear-gradient(180deg, #FFFFFF 0%, ${tone} 100%)`,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
          borderRadius: 3,
        }}
        aria-hidden
      >
        {emoji}
      </span>
      <span
        className="w-full truncate text-center"
        style={qq2008MetaStyle({ fontSize: 9, color: QQ_2008.ink, lineHeight: 1.1 })}
      >
        {label}
      </span>
    </button>
  )
}

/** 标题栏下方彩色工具图标行 */
export function Qq2008IconToolbar({
  onAction,
}: {
  onAction?: (action: Qq2008ToolbarAction) => void
}) {
  const fire = (action: Qq2008ToolbarAction) => {
    onAction?.(action)
    dispatchQq2008Toolbar(action)
  }
  return (
    <div
      className="flex w-full items-end gap-0.5 overflow-x-auto px-1.5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{
        minHeight: QQ_2008.toolH,
        background: qq2008FaceGradient(),
        borderBottom: `1px solid ${QQ_2008.faceDark}`,
      }}
      data-wx-qq-2008-toolbar=""
    >
      <Qq2008ToolIcon emoji="🖼" label="图片/文件" tone="#B8D8F5" onClick={() => fire('photo')} />
      <Qq2008ToolIcon emoji="☺" label="表情" tone="#FFE08A" onClick={() => fire('emoji')} />
      <Qq2008ToolIcon emoji="📎" label="贴纸" tone="#C5E8A8" onClick={() => fire('sticker')} />
      <Qq2008ToolIcon emoji="♪" label="音乐" tone="#E0C8F5" onClick={() => fire('music')} />
      <Qq2008ToolIcon emoji="☎" label="线下" tone="#F5C8D8" onClick={() => fire('offline')} />
      <Qq2008ToolIcon emoji="📄" label="资料" tone="#C8E8F5" onClick={() => fire('profile')} />
      <Qq2008ToolIcon emoji="✉" label="仅发送" tone="#F5E0B8" onClick={() => fire('send-only')} />
    </div>
  )
}

/** 右侧栏：对方形象 / QQ空间 / 我的QQ秀 */
export function Qq2008RightSidebar({
  peerName,
  peerAvatarUrl,
  selfAvatarUrl,
  onOpenPeer,
  onOpenSelf,
}: {
  peerName?: string
  peerAvatarUrl?: string
  selfAvatarUrl?: string
  onOpenPeer?: () => void
  onOpenSelf?: () => void
}) {
  const name = peerName?.trim() || '对方'
  return (
    <aside
      className="flex h-full min-h-0 w-[118px] shrink-0 flex-col gap-1 overflow-hidden p-1"
      style={{
        width: QQ_2008.sidebarW,
        background: qq2008FaceGradient(),
        borderLeft: `1px solid ${QQ_2008.faceDark}`,
        fontFamily: QQ_2008.font,
      }}
      data-wx-qq-2008-sidebar=""
      aria-label="QQ秀侧栏"
    >
      <div
        className="overflow-hidden"
        style={{
          background: QQ_2008.white,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      >
        <p
          className="px-1 py-0.5"
          style={{
            ...qq2008MetaStyle({ fontSize: 10, fontWeight: 700, color: QQ_2008.ink }),
            background: 'linear-gradient(180deg, #D6ECFA 0%, #B8D8F0 100%)',
            borderBottom: `1px solid ${QQ_2008.faceDark}`,
          }}
        >
          对方形象
        </p>
        <button
          type="button"
          onClick={onOpenPeer}
          className="relative block w-full border-0 p-0"
          style={{
            height: 112,
            background: `radial-gradient(circle at 50% 30%, ${QQ_2008.pinkSoft} 0%, #FFD0E8 55%, #FFB8D8 100%)`,
          }}
        >
          {peerAvatarUrl ? (
            <img
              src={peerAvatarUrl}
              alt=""
              className="mx-auto h-[96px] w-[72px] object-cover"
              style={{ marginTop: 8, border: `1px solid ${QQ_2008.faceDark}` }}
              aria-hidden
            />
          ) : (
            <span
              className="absolute inset-0 flex items-center justify-center"
              style={qq2008MetaStyle({ fontSize: 11, color: QQ_2008.pink })}
            >
              QQ秀
            </span>
          )}
          <span
            className="pointer-events-none absolute bottom-0 left-0 right-0 truncate px-0.5 text-center"
            style={{
              ...qq2008MetaStyle({ fontSize: 9, color: QQ_2008.white }),
              background: 'rgba(0,0,0,0.35)',
            }}
          >
            {name.slice(0, 6)}
          </span>
        </button>
      </div>

      <div
        className="flex flex-col gap-1 px-1 py-1"
        style={{
          background: QQ_2008.white,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      >
        <p style={qq2008FontStyle({ fontSize: 11, fontWeight: 700, color: QQ_2008.nameOther })}>
          QQ空间
        </p>
        <button
          type="button"
          onClick={onOpenPeer}
          className="border-0 bg-transparent p-0 text-left underline"
          style={qq2008MetaStyle({ fontSize: 10, color: QQ_2008.link })}
        >
          进入好友空间
        </button>
        <button
          type="button"
          onClick={onOpenSelf}
          className="border-0 bg-transparent p-0 text-left underline"
          style={qq2008MetaStyle({ fontSize: 10, color: QQ_2008.link })}
        >
          QQ空间主页
        </button>
        <p style={qq2008MetaStyle({ fontSize: 9, lineHeight: 1.35 })}>
          欢迎回家。
          <br />
          你的 TA 还在这里。
        </p>
      </div>

      <div
        className="mt-auto overflow-hidden"
        style={{
          background: QQ_2008.white,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      >
        <p
          className="px-1 py-0.5"
          style={{
            ...qq2008MetaStyle({ fontSize: 10, fontWeight: 700 }),
            background: 'linear-gradient(180deg, #FFD0E8 0%, #FFB0D0 100%)',
            borderBottom: `1px solid ${QQ_2008.faceDark}`,
          }}
        >
          我的QQ秀
        </p>
        <button
          type="button"
          onClick={onOpenSelf}
          className="relative block w-full border-0 p-0"
          style={{
            height: 96,
            background: `linear-gradient(180deg, ${QQ_2008.pinkSoft} 0%, ${QQ_2008.yellow} 100%)`,
          }}
        >
          {selfAvatarUrl ? (
            <img
              src={selfAvatarUrl}
              alt=""
              className="mx-auto h-[80px] w-[64px] object-cover"
              style={{ marginTop: 6, border: `1px solid ${QQ_2008.faceDark}` }}
              aria-hidden
            />
          ) : (
            <span
              className="absolute inset-0 flex flex-col items-center justify-center gap-0.5"
              style={qq2008MetaStyle({ fontSize: 10, color: QQ_2008.pink })}
            >
              <span style={{ fontWeight: 700, color: QQ_2008.nameOther }}>爱的季节</span>
              <span>2008</span>
            </span>
          )}
        </button>
      </div>
    </aside>
  )
}

/** @deprecated 保留兼容：改为右侧栏 */
export function Qq2008ShowStrip(props: {
  peerName?: string
  peerAvatarUrl?: string
  selfAvatarUrl?: string
  onOpenPeer?: () => void
  onOpenSelf?: () => void
}) {
  return <Qq2008RightSidebar {...props} />
}

export function Qq2008MsgMeta({
  senderName,
  timeLabel,
  isSelf,
  trailing,
}: {
  senderName: string
  timeLabel: string
  isSelf: boolean
  /** 昵称行末尾弱操作（如翻译） */
  trailing?: ReactNode
}) {
  return (
    <div className="mb-0.5 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0">
      <span
        className="truncate"
        style={qq2008FontStyle({
          fontSize: 12,
          fontWeight: 700,
          color: isSelf ? QQ_2008.nameSelf : QQ_2008.nameOther,
        })}
      >
        {senderName}
      </span>
      <span style={qq2008MetaStyle({ fontSize: 11, fontVariantNumeric: 'tabular-nums' })}>
        {timeLabel}
      </span>
      {trailing ? <span className="inline-flex shrink-0 items-center">{trailing}</span> : null}
    </div>
  )
}

export function Qq2008CloseBtn({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 px-3 py-1 active:translate-x-px active:translate-y-px"
      style={{
        ...qq2008FontStyle({ fontSize: 12 }),
        background: QQ_2008.btnFace,
        ...qq2008RaisedBorder({ borderWidth: 1 }),
        minHeight: 28,
        minWidth: 72,
      }}
    >
      关闭(C)
    </button>
  )
}

export function Qq2008TranslateToggle({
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
      className="inline-block px-0.5 py-0 leading-none transition-opacity active:opacity-70"
      style={{
        ...qq2008MetaStyle({
          color: open ? QQ_2008.accent : QQ_2008.muted,
          fontSize: 10,
          opacity: open ? 1 : 0.55,
          textDecoration: open ? 'underline' : 'none',
        }),
        background: 'transparent',
        border: 'none',
        boxShadow: 'none',
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}

export function Qq2008TranslationPanel({ text }: { text: string }) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return (
    <div
      className="mt-1 w-full break-words px-2 py-1"
      style={{
        ...qq2008FontStyle({ fontSize: QQ_2008.metaSize, color: QQ_2008.muted }),
        background: QQ_2008.faceLite,
        borderLeft: `3px solid ${QQ_2008.accent}`,
        ...qq2008InsetBorder({ borderWidth: 1, borderLeftWidth: 3, borderLeftColor: QQ_2008.accent }),
      }}
    >
      {trimmed}
    </div>
  )
}

export function Qq2008TextBtn({
  label,
  onClick,
  active = false,
  disabled = false,
}: {
  label: string
  onClick?: () => void
  active?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="shrink-0 px-2 py-1 active:translate-x-px active:translate-y-px disabled:opacity-50"
      style={{
        ...qq2008FontStyle({ fontSize: 11 }),
        background: active ? QQ_2008.track : QQ_2008.btnFace,
        color: QQ_2008.ink,
        ...qq2008RaisedBorder({ borderWidth: 1 }),
        minHeight: 26,
      }}
    >
      {label}
    </button>
  )
}

export function Qq2008SendBtn({
  onClick,
  disabled = false,
}: {
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="shrink-0 px-3 py-1 active:translate-x-px active:translate-y-px disabled:opacity-50"
      style={{
        ...qq2008FontStyle({ fontSize: 12, fontWeight: 700 }),
        background: QQ_2008.btnFace,
        ...qq2008RaisedBorder({ borderWidth: 1 }),
        minHeight: 28,
        minWidth: 72,
      }}
    >
      发送(S)
    </button>
  )
}

export function Qq2008MenuEntryRow({
  index,
  label,
  onClick,
}: {
  index: number
  label: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-2 py-1.5 text-left"
      style={{
        ...qq2008FontStyle({ fontSize: 12 }),
        background: QQ_2008.faceLite,
        borderBottom: `1px solid ${QQ_2008.faceDark}`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = QQ_2008.track
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = QQ_2008.faceLite
      }}
    >
      <span style={{ width: 18, color: QQ_2008.accent }}>{index}.</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  )
}

export function Qq2008OnOffToggle({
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
      className="relative inline-flex h-5 w-10 items-center disabled:opacity-50"
      style={{
        background: on ? QQ_2008.accent : QQ_2008.track,
        ...qq2008InsetBorder({ borderWidth: 1 }),
        borderRadius: 2,
      }}
    >
      <span
        className="absolute h-4 w-4"
        style={{
          left: on ? 22 : 2,
          background: QQ_2008.btnFace,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
          borderRadius: 1,
          transition: `left ${QQ_2008.hoverMs}ms linear`,
        }}
      />
    </button>
  )
}

export function Qq2008SectionTitle({ title }: { title: string }) {
  return (
    <div
      className="px-3 py-1.5"
      style={{
        ...qq2008FontStyle({ fontSize: 11, fontWeight: 700, color: QQ_2008.white }),
        background: qq2008ChromeGradient(),
      }}
    >
      {title}
    </div>
  )
}

export function Qq2008Chevron() {
  return (
    <span aria-hidden style={{ ...qq2008MetaStyle({ fontSize: 12 }) }}>
      ›
    </span>
  )
}

export function Qq2008RangeTrack({
  value,
  min = 0,
  max = 100,
}: {
  value: number
  min?: number
  max?: number
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))
  return (
    <div
      className="relative h-4 w-full"
      style={{ background: QQ_2008.track, ...qq2008InsetBorder({ borderWidth: 1 }) }}
    >
      <div
        className="absolute inset-y-0 left-0"
        style={{ width: `${pct * 100}%`, background: QQ_2008.accent }}
      />
      <div
        className="absolute top-1/2 h-4 w-3 -translate-y-1/2"
        style={{
          left: `calc(${pct * 100}% - 6px)`,
          background: QQ_2008.btnFace,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      />
    </div>
  )
}

export function Qq2008SolidButton({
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
      className={`px-3 py-1.5 active:translate-x-px active:translate-y-px disabled:opacity-50 ${className}`}
      style={{
        ...qq2008FontStyle({
          fontSize: 12,
          fontWeight: 700,
          color: primary ? QQ_2008.white : QQ_2008.ink,
        }),
        background: primary ? QQ_2008.accent : QQ_2008.btnFace,
        ...(primary
          ? { border: `1px solid ${QQ_2008.faceDk}`, borderRadius: QQ_2008.radius }
          : qq2008RaisedBorder()),
      }}
    >
      {children}
    </button>
  )
}
