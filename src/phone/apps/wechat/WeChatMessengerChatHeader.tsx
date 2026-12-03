import { useState, type ReactNode } from 'react'

import { Pressable } from '../../components/Pressable'
import { ChatHeader, ChatHeaderStatusLine, ChatHeaderStatusOnly } from './chatRoom/ChatHeader'
import { ChatHeaderMoreDots, ChatHeaderOverflowMenu } from './chatHeaderOverflowMenu'
import { ChatPeerPresenceDot } from './chatRoom/ChatPeerPresenceDot'
import { LINE_CHAT_BG } from './wechatBubbleLineUi'
import {
  MAGAZINE,
  magazineCaptionStyle,
} from './wechatBubbleMagazineUi'
import {
  PIXEL,
  PixelDialogFrame,
  PixelFontFaces,
  PixelIconButton,
  PixelRpgSubtitle,
  pixelFontStyle,
} from './wechatBubblePixelUi'
import {
  RECEIPT,
  ReceiptDashedRule,
  ReceiptTextBtn,
  receiptFontStyle,
  receiptMetaStyle,
} from './wechatBubbleReceiptUi'
import {
  SEOUL,
  SeoulBackArrow,
  SeoulIconBtn,
  SeoulSettingsLines,
  seoulFontStyle,
  seoulLabelStyle,
} from './wechatBubbleSeoulUi'
import {
  OTOME,
  OtomeBackArrow,
  OtomeIconBtn,
  OtomeMoreDots,
  otomeFontStyle,
  otomeMetaStyle,
} from './wechatBubbleOtomeUi'
import {
  Y2K_JELLY,
  Y2kJellyBackArrow,
  Y2kJellyCandyDots,
  Y2kJellyCandyWave,
  Y2kJellyIconBtn,
  y2kJellyFontStyle,
  y2kJellyHeaderBg,
  y2kJellyMetaStyle,
} from './wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  PopComicBackArrow,
  PopComicIconBtn,
  PopComicMoreDots,
  popComicFontStyle,
  popComicHardSurface,
  popComicMetaStyle,
} from './wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DessertMenuBackArrow,
  DessertMenuCandyDots,
  DessertMenuIconBtn,
  DessertMenuLaceEdge,
  dessertMenuMetaStyle,
  dessertMenuTitleStyle,
} from './wechatBubbleDessertMenuUi'
import {
  SAKURA_STORY,
  SakuraStoryAvatarRing,
  SakuraStoryBackArrow,
  SakuraStoryHeaderBranchSilhouette,
  SakuraStoryIconBtn,
  SakuraStoryPetalDots,
  sakuraStoryMetaStyle,
  sakuraStoryTitleStyle,
} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackBackArrow,
  PureBlackIconBtn,
  PureBlackSettingsLines,
  formatPureBlackTimeLabel,
  pureBlackFontStyle,
  pureBlackMetaStyle,
} from './wechatBubblePureBlackUi'
import {
  discordFontStyle,
  discordMetaStyle,
  resolveDiscordPalette,
  formatDiscordTimeLabel,
} from './wechatBubbleDiscordUi'
import {
  SUMMER_POOL,
  SummerPoolBackArrow,
  SummerPoolBubbleDots,
  SummerPoolIconBtn,
  SummerPoolWaveLine,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolHeaderBg,
  summerPoolMetaStyle,
} from './wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MorandiFogBackArrow,
  MorandiFogBubbleDots,
  MorandiFogIconBtn,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogHeaderBg,
  morandiFogMetaStyle,
} from './wechatBubbleMorandiFogUi'
import {
  VAPOR,
  VaporBackArrow,
  VaporIconBtn,
  VaporMenuLines,
  vaporDecoEnStyle,
  vaporFontStyle,
} from './wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdFontFaces,
  NokiaLcdSignalBars,
  nokiaLcdFontStyle,
  nokiaLcdPixelBoldStyle,
} from './wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpFontFaces,
  WinXpWindowControls,
  winXpFontStyle,
  winXpTitleBarGradient,
} from './wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008FontFaces,
  Qq2008IconToolbar,
  Qq2008WindowControls,
  qq2008ChromeGradient,
  qq2008FaceGradient,
  qq2008FontStyle,
} from './wechatBubbleQq2008Ui'

const IOS_BLUE = '#0B93F6'
const TG_MUTED = '#707579'

function ImessageInfoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function TelegramMoreIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
    </svg>
  )
}

function HeaderAvatar({
  url,
  name,
  sizePx,
  pixel = false,
  radiusPx,
  border,
  placeholderBg,
}: {
  url?: string
  name: string
  sizePx: number
  pixel?: boolean
  /** 缺省：像素 0 / 其余全圆 */
  radiusPx?: number
  /** 可选描边，如奶油玫瑰金 1px 玫瑰金 */
  border?: string
  placeholderBg?: string
}) {
  const src = url?.trim()
  const radius = typeof radiusPx === 'number' ? radiusPx : pixel ? 0 : 999
  const resolvedBorder = border ?? (pixel ? `2px solid ${PIXEL.mint}` : undefined)
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="shrink-0 object-cover"
        style={{
          width: sizePx,
          height: sizePx,
          borderRadius: radius,
          imageRendering: pixel ? 'pixelated' : undefined,
          border: resolvedBorder,
          boxSizing: 'border-box',
        }}
        aria-hidden
      />
    )
  }
  const initial = name.trim().charAt(0) || '?'
  return (
    <span
      className="flex shrink-0 items-center justify-center font-semibold text-white"
      style={{
        width: sizePx,
        height: sizePx,
        borderRadius: radius,
        fontSize: Math.max(11, Math.round(sizePx * 0.36)),
        background: placeholderBg ?? (pixel ? PIXEL.chrome : '#d1d5db'),
        border: resolvedBorder,
        boxSizing: 'border-box',
        ...pixelFontStyle(pixel ? { fontSize: 12 } : undefined),
      }}
      aria-hidden
    >
      {initial}
    </span>
  )
}

export type WeChatMessengerChatHeaderProps = {
  variant:
    | 'wechat'
    | 'imessage'
    | 'telegram'
    | 'talkmaker'
    | 'line'
    | 'twitter'
    | 'magazine'
    | 'pixel'
    | 'receipt'
    | 'seoul'
    | 'otome'
    | 'vapor'
    | 'nokia-lcd'
    | 'win-xp'
    | 'qq-2008'
    | 'y2k-jelly'
    | 'pop-comic'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'discord'
  title: string
  avatarUrl?: string
  onBack: () => void
  onOpenSettings: () => void
  /** 三点溢出菜单：剧情时间设置 */
  onOpenTimeSettings?: () => void
  /** 三点溢出菜单：音视频通话 */
  onOpenVoiceCall?: () => void
  /** iMessage 返回键旁未读数 */
  backBadgeCount?: number
  showTyping?: boolean
  /** 逐条露出队列长度；>0 且非 forceTyping 时在标题与 typing 间切换 */
  pendingCount?: number
  typingText?: string
  customRight?: ReactNode
  onCenterClick?: () => void
  /** 诺基亚：长按联系人区切换九宫格 T9 装饰 */
  onTitleLongPress?: () => void
  /** Messenger 模版聊天气泡字体栈；不传则继承全局 --wx-font */
  fontFamily?: string
  /** 备注名后方：在线状态圆点等 */
  titleAfterName?: ReactNode
  /** Twitter / X：夜间顶栏色 */
  twitterNight?: boolean
  /** 微信 App：夜间顶栏色 */
  wechatNight?: boolean
  /** Discord：夜间顶栏色 */
  discordNight?: boolean
  /** Discord：三点菜单内切换日/夜 */
  onDiscordNightChange?: (night: boolean) => void
  /** Twitter / X：三点菜单内切换日/夜 */
  onTwitterNightChange?: (night: boolean) => void
  /** 微信 App：三点菜单内切换日/夜 */
  onWechatNightChange?: (night: boolean) => void
  /** X 风格：在线状态绿点是否开启（仅展示，开关在聊天信息页） */
  twitterPresenceOn?: boolean
  /** X 风格：开启在线状态时，点击头像打开悬浮面板所需角色信息 */
  twitterPresencePeer?: { characterId: string; name: string; avatarUrl?: string } | null
  /** 杂志风：PULSE（时间）/ MOOD（体征）页边注 */
  magazinePulse?: string | number | null
  magazineMood?: string | null
  magazinePulseAbnormal?: boolean
  /** 杂志风刊头是否显示小头像（默认 true） */
  magazineShowAvatar?: boolean
  /** 像素风：心情/体力条（0–100） */
  pixelMoodPct?: number
  pixelStaminaPct?: number
  pixelLevel?: number | string
  pixelAffectionStars?: number
  /** 小票风：日期行 / 营业副标题 */
  receiptDateLine?: string
  receiptSubLine?: string
  /** 首尔极简：英文小标（如 WITH YOU · EP.12） */
  seoulSubLabel?: string
  /** 奶油玫瑰金：剧情状态副标题（如「在线·天台」） */
  otomeSubLabel?: string
  /** Y2K 果冻软糖：心情副标题（如「♡ 心情：开心」） */
  y2kJellySubLabel?: string
  /** 波普漫画风：副标题（如 THE NEXT DAY…） */
  popComicSubLabel?: string
  /** 甜点店菜单：副标题（如 今日推荐：草莓蛋糕） */
  dessertMenuSubLabel?: string
  /** 樱花物语风：副标题（如 春日 · 樱花树下） */
  sakuraStorySubLabel?: string
  /** 纯黑极简：状态副标题（如 ONLINE） */
  pureBlackSubLabel?: string
  /** 夏日泳池风：副标题（如 夏天 · 泳池边） */
  summerPoolSubLabel?: string
  morandiFogSubLabel?: string
  /** 蒸汽波霓虹：英文状态副标题（如 ONLINE · VAPOR） */
  vaporSubLabel?: string
  /** 诺基亚待机时间，如 21:36 */
  nokiaLcdTimeLabel?: string
}

function TalkmakerSettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

/** 微信 8.x 顶栏「更多」：三颗等距实心点 */
function WechatMoreIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="6.5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="17.5" cy="12" r="2" />
    </svg>
  )
}

function TwitterSettingsGearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

export function WeChatMessengerChatHeader({
  variant,
  title,
  avatarUrl,
  onBack,
  onOpenSettings,
  onOpenTimeSettings,
  onOpenVoiceCall,
  backBadgeCount,
  showTyping = false,
  pendingCount = 0,
  typingText,
  customRight,
  onCenterClick,
  fontFamily,
  titleAfterName,
  twitterNight = false,
  wechatNight = false,
  discordNight = true,
  onDiscordNightChange,
  onTwitterNightChange,
  onWechatNightChange,
  twitterPresenceOn = false,
  twitterPresencePeer = null,
  magazinePulse: _magazinePulse,
  magazineMood: _magazineMood,
  magazinePulseAbnormal: _magazinePulseAbnormal = false,
  magazineShowAvatar = true,
  pixelMoodPct: _pixelMoodPct = 72,
  pixelStaminaPct: _pixelStaminaPct = 58,
  pixelLevel = 12,
  pixelAffectionStars = 3,
  receiptDateLine = '---- -- -- --:--',
  receiptSubLine = '营业中 · 剧情第 — 天',
  seoulSubLabel = 'WITH YOU · EP.—',
  otomeSubLabel = '在线·剧情中',
  y2kJellySubLabel = '♡ 心情：开心',
  popComicSubLabel = 'THE NEXT DAY…',
  dessertMenuSubLabel = '今日推荐：草莓蛋糕',
  sakuraStorySubLabel = '春日 · 樱花树下',
  pureBlackSubLabel = 'ONLINE',
  summerPoolSubLabel = '夏天 · 泳池边',
  morandiFogSubLabel = '雾感 · 在线',
  vaporSubLabel = 'ONLINE · VAPOR',
  nokiaLcdTimeLabel = '21:36',
  onTitleLongPress,
}: WeChatMessengerChatHeaderProps) {
  const [pixelBackFlash, setPixelBackFlash] = useState(false)
  const [summerPoolBackRipple, setSummerPoolBackRipple] = useState(false)

  if (variant === 'dessert-menu') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : dessertMenuSubLabel
    return (
      <header
        className="relative z-50 shrink-0 overflow-visible"
        data-wx-chat-header
        data-wx-dessert-menu-header=""
        style={{
          backgroundColor: DESSERT_MENU.headerBg,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || DESSERT_MENU.font,
          marginBottom: DESSERT_MENU.laceH,
        }}
      >
        <div className="relative flex items-center gap-1 px-2" style={{ minHeight: DESSERT_MENU.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="wx-dessert-menu-press flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <DessertMenuBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span className="relative shrink-0" style={{ width: DESSERT_MENU.avatar, height: DESSERT_MENU.avatar }}>
              <span
                className="absolute inset-[-3px] rounded-full"
                aria-hidden
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${DESSERT_MENU.headerBg}, ${DESSERT_MENU.white} 55%, ${DESSERT_MENU.border} 100%)`,
                }}
              />
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={DESSERT_MENU.avatar}
                radiusPx={999}
                border={`1px solid ${DESSERT_MENU.border}`}
                placeholderBg={DESSERT_MENU.bg}
              />
              <span className="absolute -right-0.5 -top-0.5 text-[12px] leading-none" aria-hidden>
                🍒
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate" style={dessertMenuTitleStyle({ fontSize: 16, lineHeight: 1.25 })}>
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={dessertMenuMetaStyle({ fontSize: 12 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: DESSERT_MENU.ink,
                  muted: DESSERT_MENU.muted,
                  soft: DESSERT_MENU.chocolate,
                  surface: DESSERT_MENU.white,
                  line: DESSERT_MENU.border,
                  popout: DESSERT_MENU.white,
                  font: DESSERT_MENU.font,
                  radius: DESSERT_MENU.radius,
                  shadow: DESSERT_MENU.shadowSoft,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <DessertMenuIconBtn aria-label="更多" onClick={toggle}>
                    <DessertMenuCandyDots />
                  </DessertMenuIconBtn>
                )}
              />
            )}
          </div>
        </div>
        <DessertMenuLaceEdge color={DESSERT_MENU.headerBg} />
      </header>
    )
  }

  if (variant === 'discord') {
    const D = resolveDiscordPalette(discordNight)
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : '● 在线'
    const clockLabel = formatDiscordTimeLabel()
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-discord-header=""
        style={{
          backgroundColor: D.chatBg,
          borderBottom: `1px solid ${D.headerLine}`,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || D.font,
          boxShadow: 'none',
        }}
      >
        <div className="relative z-[1] flex items-center gap-1 px-2" style={{ minHeight: D.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M15 18l-6-6 6-6"
                stroke={D.soft}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Pressable>
          <span
            className="mr-1 shrink-0"
            style={discordMetaStyle(
              { fontSize: 18, color: D.placeholder, fontWeight: 700 },
              discordNight,
            )}
            aria-hidden
          >
            @
          </span>
          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-0.5 text-left active:opacity-90"
          >
            <span className="relative shrink-0" style={{ width: 36, height: 36 }}>
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={36}
                radiusPx={999}
                border="none"
                placeholderBg={D.surface}
              />
              <span
                className="absolute bottom-0 right-0 rounded-full"
                style={{
                  width: 10,
                  height: 10,
                  background: D.online,
                  boxShadow: `0 0 0 3px ${D.chatBg}`,
                }}
                aria-hidden
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={discordFontStyle(
                    {
                      fontSize: 16,
                      fontWeight: 700,
                      color: D.title,
                      lineHeight: 1.25,
                    },
                    discordNight,
                  )}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p
                className="mt-0.5 truncate"
                style={discordMetaStyle({ fontSize: 12 }, discordNight)}
              >
                {statusCaption}
              </p>
            </div>
          </Pressable>
          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: D.ink,
                  muted: D.muted,
                  soft: D.soft,
                  surface: D.surface,
                  line: D.line,
                  popout: D.popout,
                  font: D.font,
                  radius: D.radius,
                  shadow: discordNight
                    ? '0 8px 24px rgba(0,0,0,0.45)'
                    : '0 8px 24px rgba(0,0,0,0.12)',
                  toggleOn: D.online,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                nightMode={
                  onDiscordNightChange
                    ? { on: discordNight, onChange: onDiscordNightChange }
                    : undefined
                }
                timeLabel={clockLabel.replace(/^今天\s*/, '')}
                renderTrigger={({ toggle, triggerRef }) => (
                  <Pressable
                    ref={triggerRef as never}
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className="flex h-10 w-10 items-center justify-center"
                  >
                    <ChatHeaderMoreDots color={D.soft} />
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'pure-black') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : pureBlackSubLabel || 'ONLINE'
    const clockLabel = formatPureBlackTimeLabel()
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-pure-black-header=""
        style={{
          backgroundColor: PURE_BLACK.bg,
          borderBottom: `1px solid ${PURE_BLACK.line}`,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || PURE_BLACK.font,
          boxShadow: 'none',
        }}
      >
        <div className="relative z-[1] flex items-center gap-1 px-2" style={{ minHeight: PURE_BLACK.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <PureBlackBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span
              className="relative shrink-0"
              style={{ width: PURE_BLACK.avatar, height: PURE_BLACK.avatar, filter: 'grayscale(1)' }}
            >
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={PURE_BLACK.avatar}
                radiusPx={999}
                border={`1px solid ${PURE_BLACK.line}`}
                placeholderBg={PURE_BLACK.elevate}
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate" style={pureBlackFontStyle({ fontSize: 16, color: PURE_BLACK.white, fontWeight: 600, lineHeight: 1.25 })}>
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={pureBlackMetaStyle({ fontSize: 11 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center gap-0.5">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: PURE_BLACK.white,
                  muted: PURE_BLACK.muted,
                  soft: PURE_BLACK.muted,
                  surface: PURE_BLACK.bg,
                  line: PURE_BLACK.line,
                  popout: PURE_BLACK.surface,
                  font: PURE_BLACK.font,
                  radius: 8,
                  shadow: '0 8px 24px rgba(0,0,0,0.55)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                timeLabel={clockLabel}
                renderTrigger={({ toggle }) => (
                  <PureBlackIconBtn aria-label="更多" onClick={toggle}>
                    <PureBlackSettingsLines />
                  </PureBlackIconBtn>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'sakura-story') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : sakuraStorySubLabel
    return (
      <header
        className="relative z-50 shrink-0 overflow-hidden"
        data-wx-chat-header
        data-wx-sakura-story-header=""
        style={{
          backgroundColor: SAKURA_STORY.headerBg,
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || SAKURA_STORY.font,
        }}
      >
        <span className="pointer-events-none absolute right-1 top-1 z-0" aria-hidden>
          <SakuraStoryHeaderBranchSilhouette />
        </span>
        <div className="relative z-[1] flex items-center gap-1 px-2" style={{ minHeight: SAKURA_STORY.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="wx-sakura-story-press relative flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <SakuraStoryBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span className="relative shrink-0" style={{ width: SAKURA_STORY.avatar, height: SAKURA_STORY.avatar }}>
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={SAKURA_STORY.avatar}
                radiusPx={999}
                border={`1px solid ${SAKURA_STORY.glassBorder}`}
                placeholderBg={SAKURA_STORY.bgTop}
              />
              <SakuraStoryAvatarRing />
              <span
                className="absolute left-1/2 -top-1.5 -translate-x-1/2 text-[11px] leading-none"
                aria-hidden
              >
                🌸
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate" style={sakuraStoryTitleStyle({ fontSize: 16, lineHeight: 1.25 })}>
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={sakuraStoryMetaStyle({ fontSize: 12 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: SAKURA_STORY.deep,
                  muted: SAKURA_STORY.muted,
                  soft: SAKURA_STORY.accent,
                  surface: SAKURA_STORY.bgTop,
                  line: SAKURA_STORY.glassBorder,
                  popout: SAKURA_STORY.white,
                  font: SAKURA_STORY.font,
                  radius: 12,
                  shadow: '0 8px 24px rgba(120,60,90,0.16)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <SakuraStoryIconBtn aria-label="更多" onClick={toggle}>
                    <SakuraStoryPetalDots />
                  </SakuraStoryIconBtn>
                )}
              />
            )}
          </div>
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${SAKURA_STORY.primary}, transparent)`,
          }}
          aria-hidden
        />
      </header>
    )
  }

  if (variant === 'summer-pool') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : summerPoolSubLabel
    return (
      <header
        className="relative z-50 shrink-0 overflow-hidden"
        data-wx-chat-header
        data-wx-summer-pool-header=""
        style={{
          ...summerPoolGlassSurface(summerPoolHeaderBg(), {
            border: 'rgba(255,255,255,0.55)',
            radius: 0,
            blur: SUMMER_POOL.blurHeader,
            extraShadow: 'none',
          }),
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none',
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || SUMMER_POOL.font,
        }}
      >
        <div className="relative flex items-center gap-1 px-2" style={{ minHeight: SUMMER_POOL.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={() => {
              setSummerPoolBackRipple(true)
              window.setTimeout(() => setSummerPoolBackRipple(false), SUMMER_POOL.hoverMs)
              onBack()
            }}
            className="wx-summer-pool-press relative flex h-10 w-10 shrink-0 items-center justify-center"
            style={{ color: SUMMER_POOL.icon }}
          >
            <SummerPoolBackArrow />
            {summerPoolBackRipple ? (
              <span
                className="pointer-events-none absolute inset-0 rounded-full border border-white/80"
                aria-hidden
                style={{ animation: `wxSummerPoolRipple ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring}` }}
              />
            ) : null}
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span
              className="relative flex shrink-0 items-center justify-center rounded-full"
              style={{
                width: SUMMER_POOL.avatar,
                height: SUMMER_POOL.avatar,
                background: `radial-gradient(circle at 35% 35%, ${SUMMER_POOL.yellow}, ${SUMMER_POOL.primary})`,
                boxShadow: '0 0 0 2px rgba(255,255,255,0.65)',
                animation: 'wxPoolAvatarFloat 2.4s ease-in-out infinite',
              }}
            >
              <style>{`
                @keyframes wxPoolAvatarFloat {
                  0%, 100% { transform: translateY(0); }
                  50% { transform: translateY(-3px); }
                }
              `}</style>
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={SUMMER_POOL.avatar - 8}
                radiusPx={999}
                border="2px solid rgba(255,255,255,0.7)"
                placeholderBg="#9FE0F5"
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={summerPoolFontStyle({ fontSize: 16, fontWeight: 600, lineHeight: 1.3 })}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={summerPoolMetaStyle({ fontSize: 12 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: SUMMER_POOL.ink,
                  muted: SUMMER_POOL.muted,
                  soft: SUMMER_POOL.icon,
                  surface: SUMMER_POOL.white,
                  line: 'rgba(40,120,160,0.18)',
                  popout: SUMMER_POOL.white,
                  font: SUMMER_POOL.font,
                  radius: 14,
                  shadow: '0 8px 24px rgba(40,140,180,0.18)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <SummerPoolIconBtn aria-label="更多" onClick={toggle}>
                    <SummerPoolBubbleDots />
                  </SummerPoolIconBtn>
                )}
              />
            )}
          </div>
          <SummerPoolWaveLine />
        </div>
      </header>
    )
  }

  if (variant === 'morandi-fog') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : morandiFogSubLabel
    return (
      <header
        className="relative z-50 shrink-0 overflow-hidden"
        data-wx-chat-header
        data-wx-morandi-fog-header=""
        style={{
          ...morandiFogGlassSurface(morandiFogHeaderBg(), {
            radius: 0,
            blur: MORANDI_FOG.blurHeader,
            extraShadow: 'none',
          }),
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none',
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || MORANDI_FOG.font,
        }}
      >
        <div className="relative flex items-center gap-1 px-2" style={{ minHeight: MORANDI_FOG.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="wx-morandi-fog-press relative flex h-10 w-10 shrink-0 items-center justify-center"
            style={{ color: MORANDI_FOG.icon }}
          >
            <MorandiFogBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span className="relative shrink-0" style={{ width: MORANDI_FOG.avatar, height: MORANDI_FOG.avatar + 3 }}>
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={MORANDI_FOG.avatar}
                radiusPx={MORANDI_FOG.avatarRadius}
                border="none"
                placeholderBg={MORANDI_FOG.oat}
              />
              <span
                className="absolute inset-x-1 bottom-0"
                aria-hidden
                style={{
                  height: 1.5,
                  background: MORANDI_FOG.fogBlue,
                  opacity: 0.55,
                  borderRadius: 1,
                }}
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={morandiFogFontStyle({ fontSize: 16, fontWeight: 400, lineHeight: 1.3 })}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={morandiFogMetaStyle({ fontSize: 12 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: MORANDI_FOG.ink,
                  muted: MORANDI_FOG.muted,
                  soft: MORANDI_FOG.icon,
                  surface: MORANDI_FOG.oat,
                  line: 'rgba(90,90,100,0.16)',
                  popout: MORANDI_FOG.softWhite,
                  font: MORANDI_FOG.font,
                  radius: 12,
                  shadow: '0 8px 24px rgba(80,80,90,0.14)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <MorandiFogIconBtn aria-label="更多" onClick={toggle}>
                    <MorandiFogBubbleDots />
                  </MorandiFogIconBtn>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'pop-comic') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : popComicSubLabel
    return (
      <header
        className="relative z-50 shrink-0 overflow-hidden"
        data-wx-chat-header
        data-wx-pop-comic-header=""
        style={{
          backgroundColor: POP_COMIC.yellow,
          backgroundImage: `radial-gradient(circle, ${POP_COMIC.halftone} 1.2px, transparent 1.4px)`,
          backgroundSize: '10px 10px',
          borderBottom: `${POP_COMIC.border}px solid ${POP_COMIC.ink}`,
          boxShadow: POP_COMIC.shadow,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || POP_COMIC.font,
        }}
      >
        <div className="relative flex items-center gap-1 px-2" style={{ minHeight: POP_COMIC.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="wx-pop-comic-press flex h-10 w-10 shrink-0 items-center justify-center"
            style={popComicHardSurface(POP_COMIC.white, { radius: 0 })}
          >
            <PopComicBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span
              className="relative shrink-0"
              style={popComicHardSurface(POP_COMIC.white, { radius: 0 })}
            >
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={POP_COMIC.avatar}
                radiusPx={0}
                border={`2px solid ${POP_COMIC.ink}`}
                placeholderBg={POP_COMIC.cyan}
              />
              <span
                className="absolute -right-1 -top-1 px-0.5 text-[8px] font-black leading-none"
                aria-hidden
                style={{
                  background: POP_COMIC.primary,
                  color: POP_COMIC.white,
                  border: `2px solid ${POP_COMIC.ink}`,
                }}
              >
                POW
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={popComicFontStyle({
                    fontSize: 16,
                    fontWeight: 900,
                    lineHeight: 1.2,
                    textTransform: 'uppercase',
                  })}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p
                className="mt-0.5 truncate"
                style={popComicMetaStyle({
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                })}
              >
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center gap-1">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: POP_COMIC.ink,
                  muted: POP_COMIC.muted,
                  soft: POP_COMIC.ink,
                  surface: POP_COMIC.white,
                  line: POP_COMIC.ink,
                  popout: POP_COMIC.white,
                  font: POP_COMIC.font,
                  radius: 0,
                  shadow: POP_COMIC.shadow,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <PopComicIconBtn aria-label="更多" onClick={toggle}>
                    <PopComicMoreDots />
                  </PopComicIconBtn>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'y2k-jelly') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : y2kJellySubLabel
    return (
      <header
        className="relative z-50 shrink-0 overflow-hidden"
        data-wx-chat-header
        data-wx-y2k-jelly-header=""
        style={{
          backgroundImage: y2kJellyHeaderBg(),
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || Y2K_JELLY.font,
        }}
      >
        <div className="relative flex items-center gap-1 px-2" style={{ minHeight: Y2K_JELLY.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="wx-y2k-jelly-press flex h-10 w-10 shrink-0 items-center justify-center"
            style={{ color: Y2K_JELLY.pink }}
          >
            <Y2kJellyBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span className="relative shrink-0">
              <span
                className="flex items-center justify-center rounded-full"
                style={{
                  width: Y2K_JELLY.avatar,
                  height: Y2K_JELLY.avatar,
                  background: `linear-gradient(135deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue})`,
                  padding: 2,
                }}
              >
                <HeaderAvatar
                  url={avatarUrl}
                  name={title}
                  sizePx={Y2K_JELLY.avatar - 4}
                  radiusPx={999}
                  border="none"
                  placeholderBg="#FFE8F6"
                />
              </span>
              <span
                className="absolute -right-0.5 -top-0.5 text-[11px] leading-none"
                aria-hidden
                style={{ color: Y2K_JELLY.yellow, textShadow: '0 1px 0 rgba(255,255,255,0.8)' }}
              >
                ★
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={y2kJellyFontStyle({ fontSize: 16, fontWeight: 700, lineHeight: 1.3 })}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={y2kJellyMetaStyle({ fontSize: 12 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: Y2K_JELLY.ink,
                  muted: Y2K_JELLY.muted,
                  soft: Y2K_JELLY.pink,
                  surface: Y2K_JELLY.white,
                  line: 'rgba(255,126,200,0.28)',
                  popout: Y2K_JELLY.white,
                  font: Y2K_JELLY.font,
                  radius: 14,
                  shadow: '0 8px 24px rgba(255,126,200,0.22)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <Y2kJellyIconBtn aria-label="更多" onClick={toggle}>
                    <Y2kJellyCandyDots />
                  </Y2kJellyIconBtn>
                )}
              />
            )}
          </div>
          <Y2kJellyCandyWave />
        </div>
      </header>
    )
  }

  if (variant === 'qq-2008') {
    const statusHint =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : null
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-qq-2008-header=""
        style={{
          background: qq2008FaceGradient(),
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || QQ_2008.font,
          borderBottom: `1px solid ${QQ_2008.faceDark}`,
          boxShadow: `inset 0 0 0 1px ${QQ_2008.chromeMid}`,
        }}
      >
        <Qq2008FontFaces />
        {/* 标题栏：浅蓝渐变 + 昵称 + 窗控 */}
        <div
          className="flex items-center gap-1.5 px-1.5"
          style={{
            minHeight: QQ_2008.headerH,
            background: qq2008ChromeGradient(),
            borderBottom: `1px solid ${QQ_2008.chromeTop}`,
          }}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-5 w-5 shrink-0 object-cover"
              style={{ borderRadius: 2, border: '1px solid rgba(255,255,255,0.55)' }}
              aria-hidden
            />
          ) : (
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center"
              style={{
                ...qq2008FontStyle({ fontSize: 10, fontWeight: 700, color: QQ_2008.white }),
                background: 'rgba(255,255,255,0.2)',
                borderRadius: 2,
              }}
              aria-hidden
            >
              Q
            </span>
          )}
          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="min-w-0 flex-1 truncate text-left active:opacity-85"
            data-wx-chat-header-title-wrap
          >
            <span
              data-wx-chat-header-title
              style={qq2008FontStyle({
                fontWeight: 700,
                fontSize: 13,
                color: QQ_2008.titleText,
                textShadow: '0 1px 0 rgba(0,60,120,0.25)',
              })}
            >
              {title}
              {statusHint ? (
                <span style={{ fontWeight: 400, fontSize: 11, opacity: 0.9 }}> · {statusHint}</span>
              ) : null}
            </span>
          </Pressable>
          {customRight ?? (
            <Qq2008WindowControls onMinimize={onBack} onClose={onOpenSettings} />
          )}
        </div>
        {/* 聊天 / 娱乐 / 互动 页签 */}
        <div
          className="flex items-end gap-0 px-1.5 pt-1"
          style={{
            minHeight: QQ_2008.tabH,
            background: 'linear-gradient(180deg, #6BB0E8 0%, #A8D4F5 100%)',
          }}
        >
          {(['聊天', '娱乐', '互动'] as const).map((tab, i) => {
            const on = i === 0
            return (
              <span
                key={tab}
                className="relative px-3 py-1"
                style={{
                  ...qq2008FontStyle({
                    fontSize: 12,
                    fontWeight: on ? 700 : 400,
                    color: on ? QQ_2008.ink : QQ_2008.white,
                  }),
                  background: on
                    ? 'linear-gradient(180deg, #FFFFFF 0%, #EAF5FC 100%)'
                    : 'transparent',
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  ...(on
                    ? {
                        borderTop: `1px solid ${QQ_2008.btnHi}`,
                        borderLeft: `1px solid ${QQ_2008.btnHi}`,
                        borderRight: `1px solid ${QQ_2008.faceDk}`,
                        marginBottom: -1,
                        zIndex: 1,
                      }
                    : { opacity: 0.92 }),
                }}
              >
                {tab}
              </span>
            )
          })}
          <div className="ml-auto flex items-center gap-1 self-center pb-0.5 pr-0.5">
            <ChatHeaderOverflowMenu
              tokens={{
                ink: QQ_2008.ink,
                muted: 'rgba(0,40,80,0.55)',
                soft: QQ_2008.ink,
                surface: QQ_2008.face,
                line: QQ_2008.faceDark,
                popout: '#FFFFFF',
                font: QQ_2008.font,
                radius: 2,
                shadow: '2px 2px 0 rgba(0,0,0,0.25)',
                toggleOn: '#3A8FD4',
              }}
              onOpenSettings={onOpenSettings}
              onOpenTimeSettings={onOpenTimeSettings}
              onOpenVoiceCall={onOpenVoiceCall}
              renderTrigger={({ toggle }) => (
                <Pressable
                  type="button"
                  aria-label="更多"
                  onClick={toggle}
                  data-wx-chat-header-btn="more"
                  className="px-1.5 py-0.5 active:opacity-80"
                  style={qq2008FontStyle({ fontSize: 10, color: QQ_2008.white, fontWeight: 700 })}
                >
                  菜单
                </Pressable>
              )}
            />
          </div>
        </div>
        <Qq2008IconToolbar
          onAction={(action) => {
            if (action === 'profile') onOpenSettings()
            if (action === 'offline' && onOpenVoiceCall) onOpenVoiceCall()
          }}
        />
      </header>
    )
  }

  if (variant === 'win-xp') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : 'Windows Messenger'
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-win-xp-header=""
        style={{
          background: winXpTitleBarGradient(),
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || WIN_XP.font,
          borderBottom: `1px solid ${WIN_XP.titleTop}`,
        }}
      >
        <WinXpFontFaces />
        <div
          className="flex items-center gap-1.5 px-2"
          style={{ minHeight: WIN_XP.headerH }}
        >
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            data-wx-chat-header-btn="back"
            className="flex h-8 w-8 shrink-0 items-center justify-center active:opacity-80"
            style={winXpFontStyle({ color: WIN_XP.titleText, fontWeight: 700, fontSize: 16 })}
          >
            ←
          </Pressable>
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-7 w-7 shrink-0 object-cover"
              style={{ borderRadius: 2, border: '1px solid rgba(255,255,255,0.5)' }}
              aria-hidden
            />
          ) : null}
          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 flex-col items-start px-1 text-left active:opacity-85"
            data-wx-chat-header-title-wrap
          >
            <p
              className="min-w-0 w-full truncate"
              data-wx-chat-header-title
              style={winXpFontStyle({
                color: WIN_XP.titleText,
                fontWeight: 700,
                fontSize: 13,
                textShadow: '1px 1px 0 rgba(0,0,0,0.35)',
              })}
            >
              {title}
            </p>
            <p
              className="truncate"
              style={winXpFontStyle({
                color: 'rgba(255,255,255,0.85)',
                fontSize: 10,
                lineHeight: 1.2,
              })}
            >
              {statusCaption}
            </p>
          </Pressable>
          <div className="flex shrink-0 items-center gap-1">
            {customRight ?? (
              <>
                <ChatHeaderOverflowMenu
                  tokens={{
                    ink: WIN_XP.ink,
                    muted: WIN_XP.muted,
                    soft: WIN_XP.titleText,
                    surface: WIN_XP.face,
                    line: WIN_XP.faceDark,
                    popout: WIN_XP.face,
                    font: WIN_XP.font,
                    radius: 2,
                    shadow: '2px 2px 0 rgba(0,0,0,0.25)',
                  }}
                  onOpenSettings={onOpenSettings}
                  onOpenTimeSettings={onOpenTimeSettings}
                  onOpenVoiceCall={onOpenVoiceCall}
                  renderTrigger={({ toggle }) => (
                    <Pressable
                      type="button"
                      aria-label="更多"
                      onClick={toggle}
                      data-wx-chat-header-btn="more"
                      className="px-1.5 py-1 active:opacity-80"
                      style={winXpFontStyle({ color: WIN_XP.titleText, fontSize: 11, fontWeight: 700 })}
                    >
                      菜单
                    </Pressable>
                  )}
                />
                <WinXpWindowControls onClose={onOpenSettings} onMinimize={onBack} />
              </>
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'nokia-lcd') {
    const timeCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '输入中'
          : `队列 ${pendingCount}`
        : nokiaLcdTimeLabel
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-nokia-lcd-header=""
        style={{
          backgroundColor: NOKIA_LCD.lite,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || NOKIA_LCD.font,
          borderBottom: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          boxShadow: 'none',
        }}
      >
        <NokiaLcdFontFaces />
        <div
          className="flex items-center gap-1 px-1.5"
          style={{ minHeight: NOKIA_LCD.headerH }}
        >
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            data-wx-chat-header-btn="back"
            className="flex h-10 w-9 shrink-0 items-center justify-center active:opacity-70"
            style={nokiaLcdPixelBoldStyle({ fontSize: 18 })}
          >
            C
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            onContextMenu={(e) => {
              if (!onTitleLongPress) return
              e.preventDefault()
              onTitleLongPress()
            }}
            onPointerDown={(e) => {
              if (!onTitleLongPress || e.pointerType === 'mouse') return
              const timer = window.setTimeout(() => onTitleLongPress(), 480)
              const clear = () => {
                window.clearTimeout(timer)
                e.currentTarget.removeEventListener('pointerup', clear)
                e.currentTarget.removeEventListener('pointercancel', clear)
              }
              e.currentTarget.addEventListener('pointerup', clear)
              e.currentTarget.addEventListener('pointercancel', clear)
            }}
            className="flex min-w-0 flex-1 items-center gap-1.5 px-1 text-left active:opacity-70"
            data-wx-chat-header-title-wrap
          >
            <p
              className="min-w-0 flex-1 truncate"
              data-wx-chat-header-title
              style={nokiaLcdFontStyle({ fontWeight: 700, fontSize: 14 })}
            >
              {title}
            </p>
            <NokiaLcdSignalBars level={4} />
          </Pressable>

          <div className="flex shrink-0 items-center gap-0.5">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: NOKIA_LCD.ink,
                  muted: NOKIA_LCD.ink,
                  soft: NOKIA_LCD.ink,
                  surface: NOKIA_LCD.lite,
                  line: NOKIA_LCD.ink,
                  popout: NOKIA_LCD.lite,
                  font: NOKIA_LCD.font,
                  radius: 0,
                  shadow: 'none',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                timeLabel={timeCaption}
                renderTrigger={({ toggle }) => (
                  <Pressable
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    data-wx-chat-header-btn="more"
                    className="px-1.5 py-2 active:opacity-70"
                    style={nokiaLcdFontStyle({ fontWeight: 700, fontSize: 13 })}
                  >
                    菜单
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'vapor') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || 'TYPING…'
          : `QUEUE ${pendingCount}`
        : vaporSubLabel
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-vapor-header=""
        style={{
          backgroundColor: VAPOR.glass,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${VAPOR.cyan}`,
          boxShadow: VAPOR.glowCyanSoft,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || VAPOR.font,
        }}
      >
        <div className="flex items-center gap-1 px-2" style={{ minHeight: VAPOR.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center active:opacity-70"
            style={{ color: VAPOR.cyan }}
          >
            <VaporBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-70"
          >
            <HeaderAvatar
              url={avatarUrl}
              name={title}
              sizePx={VAPOR.avatar}
              radiusPx={VAPOR.radius}
              border={`1px solid ${VAPOR.cyan}`}
              placeholderBg={VAPOR.page}
            />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={vaporFontStyle({
                    fontSize: 16,
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: VAPOR.pink,
                    textShadow: VAPOR.glowPink,
                  })}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={vaporDecoEnStyle({ fontSize: 10 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: VAPOR.ink,
                  muted: VAPOR.muted,
                  soft: VAPOR.cyan,
                  surface: VAPOR.glass,
                  line: VAPOR.cyan,
                  popout: VAPOR.bgBottom,
                  font: VAPOR.font,
                  radius: 8,
                  shadow: VAPOR.glowCyanSoft,
                  toggleOn: VAPOR.pink,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <VaporIconBtn label="更多" onClick={toggle} color={VAPOR.pink}>
                    <VaporMenuLines />
                  </VaporIconBtn>
                )}
              />
            )}
          </div>
        </div>
        <style>{`
          @keyframes wxVaporAlertFlash {
            0%, 100% { opacity: 1; filter: brightness(1); }
            50% { opacity: 0.55; filter: brightness(1.35); }
          }
          .wx-vapor-alert {
            animation: wxVaporAlertFlash 1.2s steps(2, end) infinite;
          }
        `}</style>
      </header>
    )
  }

  if (variant === 'otome') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : `队列 ${pendingCount}`
        : otomeSubLabel
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-otome-header=""
        style={{
          backgroundColor: OTOME.glass,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${OTOME.accent}`,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || OTOME.font,
        }}
      >
        <div className="flex items-center gap-1 px-2" style={{ minHeight: OTOME.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center active:-translate-x-[3px]"
            style={{
              color: OTOME.icon,
              transition: `transform ${OTOME.hoverMs}ms ${OTOME.spring}`,
            }}
          >
            <OtomeBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-70"
          >
            <HeaderAvatar
              url={avatarUrl}
              name={title}
              sizePx={OTOME.avatar}
              radiusPx={999}
              border={`1px solid ${OTOME.accent}`}
              placeholderBg={OTOME.softPink}
            />
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p
                  className="truncate"
                  style={otomeFontStyle({ fontSize: 16, fontWeight: 600, lineHeight: 1.3 })}
                >
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={otomeMetaStyle({ fontSize: 12 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: OTOME.ink,
                  muted: OTOME.muted,
                  soft: OTOME.icon,
                  surface: OTOME.glass,
                  line: OTOME.accent,
                  popout: OTOME.page,
                  font: OTOME.font,
                  radius: 12,
                  shadow: '0 8px 24px rgba(180,120,140,0.18)',
                  toggleOn: OTOME.berry,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <OtomeIconBtn label="更多" onClick={toggle}>
                    <OtomeMoreDots />
                  </OtomeIconBtn>
                )}
              />
            )}
          </div>
        </div>
        <style>{`
          @keyframes wxOtomePulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.55; }
          }
          .wx-otome-pulse {
            animation: wxOtomePulse 1.4s ease-in-out infinite;
          }
        `}</style>
      </header>
    )
  }

  if (variant === 'seoul') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || 'typing…'
          : `queue ${pendingCount}`
        : seoulSubLabel
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        style={{
          backgroundColor: SEOUL.bg,
          borderBottom: `1px solid ${SEOUL.rule}`,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || SEOUL.font,
        }}
      >
        <div className="flex items-center gap-1 px-2" style={{ minHeight: SEOUL.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex h-10 w-9 shrink-0 items-center justify-center active:opacity-55"
            style={{ color: SEOUL.ink }}
          >
            <SeoulBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-70"
          >
            <HeaderAvatar url={avatarUrl} name={title} sizePx={32} radiusPx={SEOUL.radius} />
            <div className="min-w-0 flex-1">
              <p
                className="truncate"
                style={seoulFontStyle({ fontSize: 15, fontWeight: 500, lineHeight: 1.3 })}
              >
                {title}
              </p>
              <p className="mt-0.5 truncate" style={seoulLabelStyle()}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: SEOUL.ink,
                  muted: SEOUL.muted,
                  soft: SEOUL.ink,
                  surface: SEOUL.bg,
                  line: SEOUL.rule,
                  popout: SEOUL.bg,
                  font: SEOUL.font,
                  radius: SEOUL.radius,
                  shadow: '0 8px 20px rgba(0,0,0,0.08)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <SeoulIconBtn label="更多" onClick={toggle}>
                    <SeoulSettingsLines />
                  </SeoulIconBtn>
                )}
              />
            )}
          </div>
        </div>
        <style>{`
          @keyframes wxSeoulHeartBlink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.35; }
          }
          .wx-seoul-heart-blink {
            animation: wxSeoulHeartBlink 1.6s ease-out infinite;
            color: ${SEOUL.alert};
          }
        `}</style>
      </header>
    )
  }

  if (variant === 'receipt') {
    const sub =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || 'PRINTING...'
          : `QUEUE ${pendingCount}`
        : receiptSubLine
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        style={{
          backgroundColor: '#E8E4DC',
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || RECEIPT.font,
        }}
      >
        <div
          className="mx-auto flex w-full items-center gap-1 px-2"
          style={{ minHeight: RECEIPT.headerH, maxWidth: RECEIPT.ticketMax, backgroundColor: RECEIPT.bg }}
        >
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex h-10 w-8 shrink-0 items-center justify-center active:opacity-60"
            style={receiptFontStyle({ fontSize: 18, color: RECEIPT.ink })}
          >
            ←
          </Pressable>

          <div className="min-w-0 flex-1 px-1">
            <Pressable
              type="button"
              onClick={onCenterClick ?? onOpenSettings}
              className="block w-full truncate text-left active:opacity-70"
              style={receiptFontStyle({
                fontSize: RECEIPT.titleSize,
                fontWeight: 700,
                letterSpacing: '0.12em',
              })}
            >
              {title}
            </Pressable>
            <p className="mt-0.5 truncate" style={receiptMetaStyle({ fontSize: RECEIPT.captionSize })}>
              {sub}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: RECEIPT.ink,
                  muted: RECEIPT.muted,
                  soft: RECEIPT.ink,
                  surface: RECEIPT.bg,
                  line: RECEIPT.rule,
                  popout: RECEIPT.bg,
                  font: RECEIPT.font,
                  radius: 0,
                  shadow: '0 4px 12px rgba(0,0,0,0.12)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                timeLabel={receiptDateLine}
                renderTrigger={({ toggle }) => (
                  <ReceiptTextBtn label="MENU" onClick={toggle} />
                )}
              />
            )}
          </div>
        </div>
        <div className="mx-auto w-full" style={{ maxWidth: RECEIPT.ticketMax, backgroundColor: RECEIPT.bg }}>
          <ReceiptDashedRule />
        </div>
      </header>
    )
  }

  if (variant === 'pixel') {
    const handlePixelBack = () => {
      setPixelBackFlash(true)
      window.setTimeout(() => setPixelBackFlash(false), PIXEL.backFlashMs)
      onBack()
    }
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        style={{
          backgroundColor: PIXEL.bg,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || PIXEL.font,
        }}
      >
        <PixelFontFaces />
        <div className="px-2 pb-2 pt-1">
          <PixelDialogFrame className="wx-pixel-hard">
            <div
              className="flex items-center gap-2 px-2"
              style={{ minHeight: PIXEL.headerH }}
            >
              <button
                type="button"
                aria-label="返回"
                onClick={handlePixelBack}
                className="shrink-0 active:opacity-70"
                style={{
                  ...pixelFontStyle({
                    fontSize: 22,
                    color: pixelBackFlash ? PIXEL.yellow : PIXEL.white,
                    animation: pixelBackFlash
                      ? `wxPixelBackFlash ${PIXEL.backFlashMs}ms steps(2)`
                      : undefined,
                    width: PIXEL.iconBtn,
                    height: PIXEL.iconBtn,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: PIXEL.black,
                    border: `2px solid ${pixelBackFlash ? PIXEL.yellow : PIXEL.white}`,
                    borderRadius: 0,
                    padding: 0,
                  }),
                }}
              >
                ◀
              </button>

              <div className="flex min-w-0 flex-1 items-center gap-2">
                <HeaderAvatar url={avatarUrl} name={title} sizePx={PIXEL.avatar} pixel />
                <div className="min-w-0 flex-1">
                  <Pressable
                    type="button"
                    onClick={onCenterClick ?? onOpenSettings}
                    className="block max-w-full truncate text-left"
                    style={pixelFontStyle({ color: PIXEL.white, fontSize: 14 })}
                  >
                    {title}
                  </Pressable>
                  <PixelRpgSubtitle level={pixelLevel} affectionStars={pixelAffectionStars} />
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {customRight ?? (
                  <ChatHeaderOverflowMenu
                    tokens={{
                      ink: PIXEL.white,
                      muted: PIXEL.chrome,
                      soft: PIXEL.mint,
                      surface: PIXEL.black,
                      line: PIXEL.white,
                      popout: PIXEL.black,
                      font: PIXEL.font,
                      radius: 0,
                      shadow: '4px 4px 0 rgba(0,0,0,0.5)',
                      toggleOn: PIXEL.mint,
                    }}
                    onOpenSettings={onOpenSettings}
                    onOpenTimeSettings={onOpenTimeSettings}
                    onOpenVoiceCall={onOpenVoiceCall}
                    renderTrigger={({ toggle }) => (
                      <PixelIconButton label="更多" onClick={toggle} color={PIXEL.mint}>
                        ⚙
                      </PixelIconButton>
                    )}
                  />
                )}
              </div>
            </div>
          </PixelDialogFrame>
        </div>
      </header>
    )
  }

  if (variant === 'magazine') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '…'
          : `QUEUE ${pendingCount}`
        : null
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        style={{
          backgroundColor: MAGAZINE.chrome,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          borderBottom: `1px solid ${MAGAZINE.rule}`,
          fontFamily: fontFamily || MAGAZINE.serif,
        }}
      >
        <div className="flex h-16 items-center gap-2 px-3">
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="group flex h-10 w-8 shrink-0 items-center justify-center text-[#1A1A1A]"
          >
            <span
              className="inline-block text-[22px] font-light leading-none transition-transform duration-200 group-hover:-translate-x-0.5 group-active:-translate-x-0.5"
              style={{ fontFamily: MAGAZINE.sans }}
              aria-hidden
            >
              ←
            </span>
          </Pressable>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {magazineShowAvatar ? (
              <HeaderAvatar url={avatarUrl} name={title} sizePx={28} />
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-baseline gap-1.5">
                <Pressable
                  type="button"
                  onClick={onCenterClick ?? onOpenSettings}
                  className="min-w-0 truncate text-left text-[20px] font-semibold leading-tight text-[#1A1A1A] active:opacity-70"
                  style={{ fontFamily: MAGAZINE.serif, fontWeight: 600 }}
                >
                  {title}
                </Pressable>
                {titleAfterName}
              </div>
              {statusCaption ? (
                <p className="mt-0.5 truncate" style={magazineCaptionStyle()}>
                  {statusCaption}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: MAGAZINE.ink,
                  muted: MAGAZINE.muted,
                  soft: MAGAZINE.ink,
                  surface: MAGAZINE.chrome,
                  line: MAGAZINE.rule,
                  popout: MAGAZINE.page,
                  font: MAGAZINE.serif,
                  radius: 2,
                  shadow: '0 8px 20px rgba(0,0,0,0.12)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <Pressable
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className="flex h-9 w-8 flex-col items-center justify-center gap-[5px] active:opacity-60"
                  >
                    <span className="block h-px w-4 bg-[#1A1A1A]" aria-hidden />
                    <span className="block h-px w-4 bg-[#1A1A1A]" aria-hidden />
                    <span className="block h-px w-4 bg-[#1A1A1A]" aria-hidden />
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
        <style>{`
          @keyframes wxMagazinePulseBlink {
            0%, 100% { opacity: 1; }
            40% { opacity: 0.35; }
            70% { opacity: 1; }
          }
          .wx-magazine-pulse-blink {
            animation: wxMagazinePulseBlink 0.7s ease-out 1;
          }
        `}</style>
      </header>
    )
  }

  if (variant === 'twitter') {
    const night = twitterNight
    const fg = night ? '#E7E9EA' : '#0F1419'
    const muted = night ? '#71767B' : '#536471'
    const barBg = night ? '#000000' : '#FFFFFF'
    const barBorder = night ? 'rgba(255,255,255,0.12)' : 'rgba(15,20,25,0.08)'
    const statusLine =
      showTyping || pendingCount > 0 ? (typingText ?? '对方正在输入…') : null
    const iconBtn =
      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full active:opacity-60'
    const peer = twitterPresenceOn ? twitterPresencePeer : null
    const centerInner = (
      <>
        <span className="relative shrink-0">
          <HeaderAvatar url={avatarUrl} name={title} sizePx={36} />
          {twitterPresenceOn ? (
            <span
              className="absolute bottom-0 right-0 h-2 w-2 rounded-full ring-2"
              style={{ background: '#00BA7C', boxShadow: `0 0 0 2px ${barBg}` }}
              aria-hidden
            />
          ) : null}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className="flex max-w-full items-center gap-1 truncate text-[17px] font-semibold leading-tight"
            style={{ color: fg }}
          >
            <span className="truncate">{title}</span>
            {!twitterPresenceOn ? titleAfterName : null}
          </span>
          {statusLine ? (
            <span className="mt-0.5 block truncate text-[12px] leading-none" style={{ color: muted }}>
              {statusLine}
            </span>
          ) : null}
        </span>
      </>
    )
    return (
      <header
        className="relative z-50 shrink-0 border-b"
        style={{
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          background: barBg,
          borderColor: barBorder,
          ...(fontFamily ? { fontFamily } : null),
        }}
      >
        <div className="flex h-12 items-center gap-1 px-1.5">
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className={iconBtn}
            style={{ color: fg, minWidth: 32, minHeight: 32 }}
          >
            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Pressable>

          {peer?.characterId?.trim() ? (
            <ChatPeerPresenceDot
              characterId={peer.characterId}
              name={peer.name || title}
              avatarUrl={peer.avatarUrl ?? avatarUrl}
              renderTrigger={({ toggle, triggerRef }) => (
                <Pressable
                  ref={triggerRef as never}
                  type="button"
                  aria-label={`查看 ${title} 的在线状态`}
                  onClick={(e) => {
                    e.stopPropagation()
                    toggle()
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="flex min-w-0 flex-1 items-center gap-2.5 py-1 text-left active:opacity-80"
                >
                  {centerInner}
                </Pressable>
              )}
            />
          ) : (
            <div className="flex min-w-0 flex-1 items-center gap-2.5 py-1 text-left">{centerInner}</div>
          )}

          <div className="flex shrink-0 items-center gap-2" style={{ color: fg }}>
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: fg,
                  muted,
                  soft: muted,
                  surface: barBg,
                  line: barBorder,
                  popout: barBg,
                  radius: 12,
                  shadow: night
                    ? '0 8px 24px rgba(0,0,0,0.55)'
                    : '0 8px 24px rgba(15,20,25,0.12)',
                  toggleOn: '#1D9BF0',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                nightMode={
                  onTwitterNightChange
                    ? { on: twitterNight, onChange: onTwitterNightChange }
                    : undefined
                }
                renderTrigger={({ toggle }) => (
                  <Pressable
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className={iconBtn}
                    style={{ minWidth: 32, minHeight: 32 }}
                  >
                    <TwitterSettingsGearIcon className="h-[18px] w-[18px]" />
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'wechat') {
    const night = wechatNight
    const fg = night ? '#E5E5E5' : '#191919'
    const muted = night ? 'rgba(255,255,255,0.45)' : undefined
    const barBg = night ? '#111111' : '#EDEDED'
    const barBorder = night ? 'rgba(255,255,255,0.08)' : undefined
    return (
      <header
        className={`relative z-50 shrink-0 border-b ${night ? '' : 'border-gray-200'}`}
        style={{
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          background: barBg,
          borderColor: barBorder,
          color: fg,
          // ChatHeader 内部读 --wx-text / --wx-text-muted
          ['--wx-text' as string]: fg,
          ...(muted ? { ['--wx-text-muted' as string]: muted } : null),
          ...(fontFamily ? { fontFamily } : null),
        }}
      >
        <div className="relative flex h-11 items-center px-2">
          <div className="flex w-[88px] shrink-0 items-center justify-start gap-0.5">
            <Pressable
              type="button"
              aria-label="返回"
              onClick={onBack}
              className="flex shrink-0 items-center active:opacity-60"
              style={{ color: fg }}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              {typeof backBadgeCount === 'number' && backBadgeCount > 0 ? (
                <span className="text-[17px]">{backBadgeCount}</span>
              ) : null}
            </Pressable>
          </div>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="pointer-events-auto absolute inset-x-[88px] truncate px-2 text-center text-[17px] font-semibold active:opacity-80"
            style={{ color: fg }}
          >
            <ChatHeader
              contactName={title}
              pendingCount={pendingCount}
              forceTyping={showTyping}
              typingText={typingText}
              titleAfterName={titleAfterName}
            />
          </Pressable>

          <div className="ml-auto flex w-[88px] shrink-0 items-center justify-end" style={{ color: fg }}>
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: fg,
                  muted: muted ?? 'rgba(0,0,0,0.45)',
                  soft: fg,
                  surface: barBg,
                  line: barBorder ?? 'rgba(0,0,0,0.08)',
                  popout: night ? '#1E1E1E' : '#FFFFFF',
                  radius: 8,
                  shadow: night
                    ? '0 8px 24px rgba(0,0,0,0.5)'
                    : '0 8px 20px rgba(0,0,0,0.12)',
                  toggleOn: '#07C160',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                nightMode={
                  onWechatNightChange
                    ? { on: wechatNight, onChange: onWechatNightChange }
                    : undefined
                }
                renderTrigger={({ toggle }) => (
                  <Pressable
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className="active:opacity-60"
                    style={{ color: fg }}
                  >
                    <WechatMoreIcon className="h-6 w-6" />
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'talkmaker') {
    return (
      <header
        className="relative z-50 shrink-0 bg-[#BACEE0] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
        style={{
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          ...(fontFamily ? { fontFamily } : null),
        }}
      >
        <div className="flex h-11 items-center px-2">
          <div className="flex w-[88px] shrink-0 items-center justify-start gap-0.5">
            <Pressable
              type="button"
              aria-label="返回"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center text-black active:opacity-60"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </Pressable>
          </div>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 flex-col items-center justify-center px-1 text-center active:opacity-80"
          >
            <ChatHeaderStatusLine
              contactName={title}
              pendingCount={pendingCount}
              forceTyping={showTyping}
              typingText={typingText}
              idleText="在线"
              titleAfterName={titleAfterName}
            />
          </Pressable>

          <div className="flex w-[88px] shrink-0 items-center justify-end text-gray-700">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: '#1A1A1A',
                  muted: 'rgba(0,0,0,0.45)',
                  soft: '#374151',
                  surface: '#BACEE0',
                  line: 'rgba(0,0,0,0.1)',
                  popout: '#FFFFFF',
                  radius: 10,
                  shadow: '0 8px 20px rgba(0,0,0,0.12)',
                  toggleOn: '#4A90C8',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <Pressable
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className="active:opacity-60"
                  >
                    <TalkmakerSettingsIcon className="h-6 w-6" />
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'line') {
    const lineIconBtn =
      'relative flex h-10 w-9 shrink-0 items-center justify-center text-[#111111] active:opacity-60'
    return (
      <header
        className="relative z-50 shrink-0"
        style={{
          backgroundColor: LINE_CHAT_BG,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          ...(fontFamily ? { fontFamily } : null),
        }}
      >
        <div className="flex h-11 items-center gap-0.5 px-1">
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex h-10 w-9 shrink-0 items-center justify-center text-[#111111] active:opacity-60"
          >
            <svg className="h-[22px] w-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.25} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-1.5 px-0.5 text-left active:opacity-80"
          >
            <span className="min-w-0 truncate text-[16px] font-semibold leading-tight text-[#111111]">
              {title}
            </span>
            {titleAfterName}
            {showTyping || (pendingCount != null && pendingCount > 0) ? (
              <span className="shrink-0 text-[11px] text-[#4B5563]">
                {showTyping ? typingText || '输入中…' : `待发 ${pendingCount}`}
              </span>
            ) : null}
          </Pressable>

          <div className="flex shrink-0 items-center pr-0.5">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: '#111111',
                  muted: 'rgba(0,0,0,0.45)',
                  soft: '#4B5563',
                  surface: LINE_CHAT_BG,
                  line: 'rgba(0,0,0,0.08)',
                  popout: '#FFFFFF',
                  radius: 12,
                  shadow: '0 8px 24px rgba(0,0,0,0.12)',
                  toggleOn: '#06C755',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <Pressable
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className={lineIconBtn}
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.9} aria-hidden>
                      <path strokeLinecap="round" d="M5 7h14M5 12h14M5 17h14" />
                    </svg>
                  </Pressable>
                )}
              />
            )}
          </div>
        </div>
      </header>
    )
  }

  if (variant === 'telegram') {
    return (
      <header
        className="relative z-50 flex shrink-0 items-center justify-between bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
        style={{
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          ...(fontFamily ? { fontFamily } : null),
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex shrink-0 items-center justify-center rounded-full p-2 text-gray-600 transition-colors active:bg-gray-100"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Pressable>

          <Pressable
            type="button"
            aria-label={`查看 ${title} 资料`}
            onClick={onCenterClick ?? onOpenSettings}
            className="-ml-1 flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-80"
          >
            <HeaderAvatar url={avatarUrl} name={title} sizePx={40} />
            <div className="min-w-0 flex-1">
              <span className="flex max-w-full items-center gap-0.5 truncate text-[17px] font-medium leading-tight text-black">
                <span className="truncate">{title}</span>
                {titleAfterName}
              </span>
              <ChatHeaderStatusOnly
                pendingCount={pendingCount}
                forceTyping={showTyping}
                typingText={typingText}
                idleText="online"
                className="text-[#707579]"
                typingClassName="text-[#3390EC]"
              />
            </div>
          </Pressable>
        </div>

        <div className="mr-1 flex shrink-0 items-center gap-1 text-gray-500">
          {customRight ?? (
            <ChatHeaderOverflowMenu
              tokens={{
                ink: '#000000',
                muted: TG_MUTED,
                soft: TG_MUTED,
                surface: '#FFFFFF',
                line: 'rgba(0,0,0,0.08)',
                popout: '#FFFFFF',
                radius: 12,
                shadow: '0 8px 24px rgba(0,0,0,0.14)',
                toggleOn: '#3390EC',
              }}
              onOpenSettings={onOpenSettings}
              onOpenTimeSettings={onOpenTimeSettings}
              onOpenVoiceCall={onOpenVoiceCall}
              renderTrigger={({ toggle }) => (
                <Pressable
                  type="button"
                  aria-label="更多"
                  onClick={toggle}
                  className="rounded-full p-2.5 transition-colors active:bg-gray-100"
                  style={{ color: TG_MUTED }}
                >
                  <TelegramMoreIcon className="h-[22px] w-[22px]" />
                </Pressable>
              )}
            />
          )}
        </div>
      </header>
    )
  }

  const showImessageChevron = !showTyping && pendingCount <= 0

  return (
    <header
      className="relative z-50 shrink-0"
      style={{
        paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
        ...(fontFamily ? { fontFamily } : null),
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 border-b border-white/55 bg-gradient-to-b from-white/82 via-white/62 to-white/48 backdrop-blur-[20px] backdrop-saturate-150"
        style={{ WebkitBackdropFilter: 'blur(20px) saturate(1.5)' }}
        aria-hidden
      />
      <div className="relative flex min-h-[58px] items-center px-2">
        <div className="flex w-[88px] shrink-0 items-center justify-start gap-0.5">
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex items-center active:opacity-60"
            style={{ color: IOS_BLUE }}
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            {typeof backBadgeCount === 'number' && backBadgeCount > 0 ? (
              <span className="-ml-1 text-[17px]">{backBadgeCount}</span>
            ) : null}
          </Pressable>
        </div>

        <Pressable
          type="button"
          aria-label={`${title} 详情与设置`}
          onClick={onCenterClick ?? onOpenSettings}
          className="flex min-w-0 flex-1 flex-col items-center justify-center px-1 pt-0.5 text-center active:opacity-80"
        >
          <HeaderAvatar url={avatarUrl} name={title} sizePx={42} />
          <span className="mt-[2px] flex max-w-[min(148px,calc(100vw-176px))] items-center justify-center gap-px truncate text-[10px] font-semibold leading-none tracking-tight text-black">
            <ChatHeaderStatusOnly
              pendingCount={pendingCount}
              forceTyping={showTyping}
              typingText={typingText}
              idleText={title}
              className="truncate text-[10px] font-semibold leading-none tracking-tight text-black"
              typingClassName="truncate text-[10px] font-semibold leading-none tracking-tight text-[#8e8e93]"
            />
            {titleAfterName}
            {showImessageChevron ? (
              <svg className="h-[7px] w-[7px] shrink-0 text-[#8e8e93]" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            ) : null}
          </span>
        </Pressable>

        <div className="flex w-[88px] shrink-0 items-center justify-end" style={{ color: IOS_BLUE }}>
          {customRight ?? (
            <ChatHeaderOverflowMenu
              tokens={{
                ink: '#000000',
                muted: '#8e8e93',
                soft: IOS_BLUE,
                surface: 'rgba(255,255,255,0.92)',
                line: 'rgba(0,0,0,0.08)',
                popout: '#FFFFFF',
                radius: 12,
                shadow: '0 8px 24px rgba(0,0,0,0.12)',
                toggleOn: IOS_BLUE,
              }}
              onOpenSettings={onOpenSettings}
              onOpenTimeSettings={onOpenTimeSettings}
              onOpenVoiceCall={onOpenVoiceCall}
              renderTrigger={({ toggle }) => (
                <Pressable
                  type="button"
                  aria-label="更多"
                  onClick={toggle}
                  className="active:opacity-60"
                >
                  <ImessageInfoIcon className="h-6 w-6" />
                </Pressable>
              )}
            />
          )}
        </div>
      </div>
    </header>
  )
}
