import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent as ReactDragEvent, type ReactNode, type RefObject, type SyntheticEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import type { WeChatBubbleTheme } from '../../types'
import {
  resolveBubbleAvatarRadiusPx,
  resolveBubbleAvatarSizePx,
  resolveBubbleFontSizePx,
  resolveBubbleMaxHeightPx,
  resolveBubbleMaxWidthPct,
  resolveBubblePadScale,
} from '../../types'
import { useCustomization } from '../../CustomizationContext'
import { BubbleEdgeStickers } from './bubbleEdgeStickers'
import {
  DessertMenuAvatarDecor,
  MorandiFogAvatarDecor,
  PopComicAvatarDecor,
  PureBlackAvatarDecor,
  SakuraStoryAvatarDecor,
  SummerPoolAvatarDecor,
  Y2kJellyAvatarDecor,
} from './decorativeThemeAvatars'
import {
  DecorativeThemeStickers,
  decorativeThemeStickerKindFromTail,
} from './decorativeThemeStickers'
import { BubbleFaceLayer, BubbleFrameLayer } from './bubbleFrame'
import {
  formatTelegramBubbleTime,
  TelegramBubbleMeta,
  TelegramBubbleTail,
  telegramBubbleCornerRadius,
} from './wechatBubbleTelegramUi'
import { ImessageBubbleTail, imessageBubbleCornerRadius } from './wechatBubbleImessageUi'
import { twitterBubbleCornerRadius } from './wechatBubbleTwitterUi'
import { WechatBubbleTail, WECHAT_CLASSIC_AVATAR_SIZE_PX } from './wechatBubbleWechatUi'
import {
  LineInlineReplyBlock,
  TalkmakerInlineReplyBlock,
  TelegramInlineReplyBlock,
} from './wechatMessengerSpecialBubbles'
import {
  formatTalkmakerExternalTime,
  TalkmakerExternalTimestamp,
} from './wechatBubbleTalkmakerUi'
import {
  formatLineExternalTime,
  LineBubbleTail,
  LineExternalMeta,
  lineBubbleCornerRadius,
} from './wechatBubbleLineUi'
import { WeChatChatMixedText } from './WeChatChatMixedText'
import {
  bubbleSideFontFamilyCss,
  bubbleSideHasCustomFont,
} from './wechatBubbleSideFonts'
import {
  ChatGroupSenderNicknameWithRank,
  ChatGroupSpeakerRankOnAvatar,
} from './group/ChatGroupSpeakerAvatarWrap'
import { WeChatAvatarChromeWrap, WeChatAvatarSizeGutter } from './WeChatAvatarChromeWrap'
import { useWeChatLongPress } from './hooks/useWeChatLongPress'
import { useChatSkinEngine } from './WeChatChatSkinEngineContext'
import { composeMultiSelectLeading } from './chatHistory/MultiSelectAvatarSlot'
import {
  CHAT_BUBBLE_ENTER_ANIMATE,
  CHAT_BUBBLE_ENTER_INITIAL,
  CHAT_BUBBLE_ENTER_TRANSITION,
  LIQUID_GLASS_BUBBLE_ENTER_ANIMATE,
  LIQUID_GLASS_BUBBLE_ENTER_INITIAL,
  LIQUID_GLASS_BUBBLE_ENTER_TRANSITION,
  chatBubbleEnterDelayMs,
  chatBubbleTransformOrigin,
} from './chatBubbleEnterMotion'
import { isLiquidGlassMinimalPackActive } from './bubblePack/liquidGlassMinimalPack'
import { normalizeBubbleBadge } from './bubbleBadge'
import {
  MAGAZINE,
  MAGAZINE_ENTER_ANIMATE,
  MAGAZINE_ENTER_INITIAL,
  MAGAZINE_ENTER_TRANSITION,
  MagazineMsgMeta,
  MagazineQuoteBlock,
  MagazineTranslateToggle,
  MagazineTranslationPanel,
  magazineBodyStyle,
} from './wechatBubbleMagazineUi'
import {
  PIXEL,
  PIXEL_ENTER_ANIMATE,
  PIXEL_ENTER_INITIAL,
  PIXEL_ENTER_TRANSITION,
  PixelMsgMeta,
  PixelTranslateToggle,
  PixelTranslationPanel,
  pixelFontStyle,
} from './wechatBubblePixelUi'
import {
  RECEIPT,
  RECEIPT_ENTER_ANIMATE,
  RECEIPT_ENTER_INITIAL,
  RECEIPT_ENTER_TRANSITION,
  ReceiptLedgerRow,
  ReceiptTranslateToggle,
  ReceiptTranslationPanel,
  receiptFontStyle,
} from './wechatBubbleReceiptUi'
import {
  SEOUL,
  SEOUL_ENTER_ANIMATE,
  SEOUL_ENTER_INITIAL,
  SEOUL_ENTER_TRANSITION,
  SeoulAccentRail,
  SeoulMsgMeta,
  SeoulQuoteBlock,
  SeoulTranslateToggle,
  SeoulTranslationPanel,
  formatSeoulTimeLabel,
  seoulFontStyle,
} from './wechatBubbleSeoulUi'
import {
  OTOME,
  OTOME_ENTER_ANIMATE,
  OTOME_ENTER_INITIAL,
  OTOME_ENTER_TRANSITION,
  OtomeHeartPetals,
  OtomeMsgMeta,
  OtomeQuoteBlock,
  OtomeTranslateToggle,
  OtomeTranslationPanel,
  formatOtomeTimeLabel,
  otomeFontStyle,
  otomeSelfBubbleBg,
} from './wechatBubbleOtomeUi'
import {
  VAPOR,
  VAPOR_ENTER_ANIMATE,
  VAPOR_ENTER_INITIAL,
  VAPOR_ENTER_TRANSITION,
  VaporMsgMeta,
  VaporQuoteBlock,
  VaporTranslateToggle,
  VaporTranslationPanel,
  formatVaporTimeLabel,
  vaporFontStyle,
  vaporRgbTextShadow,
} from './wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NOKIA_LCD_ENTER_ANIMATE,
  NOKIA_LCD_ENTER_INITIAL,
  NOKIA_LCD_ENTER_TRANSITION,
  NokiaLcdTranslateToggle,
  NokiaLcdTranslationPanel,
  nokiaLcdFontStyle,
} from './wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WIN_XP_ENTER_ANIMATE,
  WIN_XP_ENTER_INITIAL,
  WIN_XP_ENTER_TRANSITION,
  WinXpTranslateToggle,
  WinXpTranslationPanel,
  winXpFontStyle,
  winXpRaisedBorder,
} from './wechatBubbleWinXpUi'
import {
  QQ_2008,
  QQ_2008_ENTER_ANIMATE,
  QQ_2008_ENTER_INITIAL,
  QQ_2008_ENTER_TRANSITION,
  Qq2008MsgMeta,
  Qq2008TranslateToggle,
  Qq2008TranslationPanel,
  formatQq2008TimeLabel,
  qq2008FontStyle,
} from './wechatBubbleQq2008Ui'
import {
  DISCORD,
  DISCORD_ENTER_ANIMATE,
  DISCORD_ENTER_INITIAL,
  DISCORD_ENTER_TRANSITION,
  DiscordMsgMeta,
  DiscordQuoteBlock,
  DiscordReactionPills,
  DiscordTranslateToggle,
  DiscordTranslationPanel,
  formatDiscordHoverTime,
  formatDiscordTimeLabel,
  discordFontStyle,
  isDiscordNightMode,
  resolveDiscordPalette,
} from './wechatBubbleDiscordUi'
import type { MessageReaction } from './messageReactions'
import {
  Y2K_JELLY,
  Y2K_JELLY_ENTER_ANIMATE,
  Y2K_JELLY_ENTER_INITIAL,
  Y2K_JELLY_ENTER_TRANSITION,
  Y2kJellyMsgMeta,
  Y2kJellyQuoteBlock,
  Y2kJellyTranslateToggle,
  Y2kJellyTranslationPanel,
  formatY2kJellyTimeLabel,
  y2kJellyFontStyle,
  y2kJellySelfBubbleBg,
  y2kJellySurface,
} from './wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  POP_COMIC_ENTER_ANIMATE,
  POP_COMIC_ENTER_INITIAL,
  POP_COMIC_ENTER_TRANSITION,
  PopComicMsgMeta,
  PopComicPowBurst,
  PopComicQuoteBlock,
  PopComicTranslateToggle,
  PopComicTranslationPanel,
  formatPopComicTimeLabel,
  popComicFontStyle,
  popComicHardSurface,
} from './wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DESSERT_MENU_ENTER_ANIMATE,
  DESSERT_MENU_ENTER_INITIAL,
  DESSERT_MENU_ENTER_TRANSITION,
  DessertMenuFrostingWave,
  DessertMenuMsgMeta,
  DessertMenuQuoteBlock,
  DessertMenuTranslationPanel,
  dessertMenuFontStyle,
  dessertMenuSurface,
  formatDessertMenuTimeLabel,
} from './wechatBubbleDessertMenuUi'
import {
  SAKURA_STORY,
  SAKURA_STORY_ENTER_ANIMATE,
  SAKURA_STORY_ENTER_INITIAL,
  SAKURA_STORY_ENTER_TRANSITION,
  SakuraStoryMsgMeta,
  SakuraStoryQuoteBlock,
  SakuraStoryTranslateToggle,
  SakuraStoryTranslationPanel,
  formatSakuraStoryTimeLabel,
  sakuraStoryFontStyle,
  sakuraStorySurface,
} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PURE_BLACK_ENTER_ANIMATE,
  PURE_BLACK_ENTER_INITIAL,
  PURE_BLACK_ENTER_TRANSITION,
  PureBlackMsgMeta,
  PureBlackQuoteBlock,
  PureBlackTranslateToggle,
  PureBlackTranslationPanel,
  formatPureBlackTimeLabel,
  pureBlackFontStyle,
  pureBlackSurface,
} from './wechatBubblePureBlackUi'
import {
  SUMMER_POOL,
  SUMMER_POOL_ENTER_ANIMATE,
  SUMMER_POOL_ENTER_INITIAL,
  SUMMER_POOL_ENTER_TRANSITION,
  SummerPoolMsgMeta,
  SummerPoolQuoteBlock,
  SummerPoolTranslateToggle,
  SummerPoolTranslationPanel,
  formatSummerPoolTimeLabel,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolSelfBubbleBg,
} from './wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MORANDI_FOG_ENTER_ANIMATE,
  MORANDI_FOG_ENTER_INITIAL,
  MORANDI_FOG_ENTER_TRANSITION,
  MorandiFogMsgMeta,
  MorandiFogQuoteBlock,
  MorandiFogTranslateToggle,
  MorandiFogTranslationPanel,
  formatMorandiFogTimeLabel,
  morandiFogFontStyle,
} from './wechatBubbleMorandiFogUi'

/** 气泡内嵌引用预览（与微信一致：宽度随气泡，不超出） */
export type WeChatBubbleReplyPreview = {
  senderName: string
  content: string
  /** LINE 等：被引用消息发送者头像 */
  senderAvatarUrl?: string
  onClick?: () => void
}

function ChatBubbleReplyPreview({
  preview,
  isSelf,
  insetStyle,
  tailStyle = 'wechat',
}: {
  preview: WeChatBubbleReplyPreview
  isSelf: boolean
  insetStyle?: CSSProperties
  tailStyle?:
    | 'wechat'
    | 'imessage'
    | 'telegram'
    | 'talkmaker'
    | 'line'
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
}) {
  if (tailStyle === 'discord') {
    return (
      <DiscordQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        senderAvatarUrl={preview.senderAvatarUrl}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'magazine') {
    return (
      <MagazineQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'y2k-jelly') {
    return (
      <Y2kJellyQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'pop-comic') {
    return (
      <PopComicQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'summer-pool') {
    return (
      <SummerPoolQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'morandi-fog') {
    return (
      <MorandiFogQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'dessert-menu') {
    return (
      <DessertMenuQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'pure-black') {
    return (
      <PureBlackQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        onClick={preview.onClick}
      />
    )
  }

  if (tailStyle === 'sakura-story') {
    return (
      <SakuraStoryQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'otome') {
    return (
      <OtomeQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'seoul') {
    return (
      <SeoulQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'vapor') {
    return (
      <VaporQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'pixel') {
    return (
      <button
        type="button"
        onClick={preview.onClick}
        className="mb-2 w-full max-w-full border-0 p-0 text-left"
        style={{
          ...pixelFontStyle({ fontSize: 12, color: PIXEL.muted }),
          borderLeft: `2px solid ${PIXEL.mint}`,
          paddingLeft: 8,
          background: 'transparent',
        }}
      >
        <span className="block truncate" style={{ color: PIXEL.mint }}>
          {preview.senderName}
        </span>
        <span className="line-clamp-3 block break-words">{preview.content}</span>
      </button>
    )
  }
  if (tailStyle === 'receipt') {
    return (
      <button
        type="button"
        onClick={preview.onClick}
        className="mb-1 w-full max-w-full border-0 bg-transparent p-0 text-left"
        style={receiptFontStyle({ fontSize: 12, color: RECEIPT.muted })}
      >
        <span className="block truncate">{`> ${preview.senderName}`}</span>
        <span className="line-clamp-3 block break-words">{preview.content}</span>
      </button>
    )
  }
  if (tailStyle === 'nokia-lcd') {
    return (
      <button
        type="button"
        onClick={preview.onClick}
        className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
        style={{
          ...nokiaLcdFontStyle({ fontSize: 11, lineHeight: 1.35 }),
          background: 'transparent',
          border: 'none',
          borderLeft: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          borderRadius: 0,
          boxShadow: 'none',
          padding: '0 0 6px 8px',
          marginBottom: 6,
          borderBottom: `1px dashed ${NOKIA_LCD.ink}`,
          opacity: 0.85,
        }}
      >
        <span className="block truncate" style={{ fontWeight: 700 }}>
          {`> ${preview.senderName}`}
        </span>
        <span className="mt-0.5 line-clamp-2 block break-words">{preview.content}</span>
      </button>
    )
  }
  if (tailStyle === 'qq-2008') {
    return (
      <button
        type="button"
        onClick={preview.onClick}
        className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
        style={{
          ...qq2008FontStyle({ fontSize: 11, lineHeight: 1.35, color: QQ_2008.muted }),
          background: QQ_2008.faceLite,
          borderLeft: `3px solid ${QQ_2008.accent}`,
          padding: '4px 8px',
        }}
      >
        <span className="block truncate" style={{ fontWeight: 700, color: QQ_2008.nameOther }}>
          {preview.senderName}
        </span>
        <span className="mt-0.5 line-clamp-2 block break-words">{preview.content}</span>
      </button>
    )
  }
  if (tailStyle === 'win-xp') {
    return (
      <button
        type="button"
        onClick={preview.onClick}
        className="mb-1.5 w-full max-w-full border-0 p-0 text-left"
        style={{
          ...winXpFontStyle({ fontSize: 11, lineHeight: 1.35, color: WIN_XP.muted }),
          background: WIN_XP.balloon,
          borderLeft: `3px solid ${WIN_XP.select}`,
          borderRadius: WIN_XP.radius,
          padding: '4px 8px',
          boxShadow: `inset 0 0 0 1px ${WIN_XP.faceDark}`,
        }}
      >
        <span className="block truncate" style={{ fontWeight: 700, color: WIN_XP.select }}>
          {preview.senderName}
        </span>
        <span className="mt-0.5 line-clamp-2 block break-words">{preview.content}</span>
      </button>
    )
  }
  if (tailStyle === 'telegram') {
    return (
      <TelegramInlineReplyBlock
        senderName={preview.senderName}
        content={preview.content}
        isSelf={isSelf}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'talkmaker') {
    return (
      <TalkmakerInlineReplyBlock
        senderName={preview.senderName}
        content={preview.content}
        onClick={preview.onClick}
      />
    )
  }
  if (tailStyle === 'line') {
    return (
      <LineInlineReplyBlock
        senderName={preview.senderName}
        content={preview.content}
        senderAvatarUrl={preview.senderAvatarUrl}
        onClick={preview.onClick}
      />
    )
  }

  const muted = isSelf ? 'rgba(0,0,0,0.45)' : '#8e8e8e'
  const inner = (
    <span className="flex min-w-0 items-start gap-1.5">
      <span className="mt-[2px] h-[calc(100%-4px)] min-h-[1.25rem] w-px shrink-0 bg-[#d4d4d4]" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12px] leading-snug" style={{ color: muted }}>
          {preview.senderName}：
        </span>
        <span className="line-clamp-2 block text-[13px] leading-[1.35]" style={{ color: muted }}>
          <WeChatChatMixedText text={preview.content || '…'} />
        </span>
      </span>
    </span>
  )
  const shellCls =
    'mb-1.5 block w-full max-w-full rounded-[999px] px-3 py-1.5 text-left'
  const shellStyle: CSSProperties = insetStyle ?? {
    background: isSelf ? 'rgba(0,0,0,0.08)' : 'rgba(0,0,0,0.06)',
  }
  if (preview.onClick) {
    return (
      <button
        type="button"
        data-wx-bubble-reply
        onClick={preview.onClick}
        className={shellCls}
        style={shellStyle}
      >
        {inner}
      </button>
    )
  }
  return (
    <div data-wx-bubble-reply className={shellCls} style={shellStyle}>
      {inner}
    </div>
  )
}

export type WeChatMessageBubbleRowProps = {
  messageText: string
  messagePrefixIcon?: ReactNode
  /** 气泡顶部引用条（宽度与气泡一致） */
  replyPreview?: WeChatBubbleReplyPreview
  /** 引用条内嵌区域样式（遇见浅金气泡等） */
  replyPreviewInsetStyle?: CSSProperties
  /** 群助手：黑底白字极简高冷 */
  luxuryDarkAdminBubble?: boolean
  isSelf: boolean
  bubble: WeChatBubbleTheme
  showAvatar: boolean
  showBubbleTail: boolean
  /** 聊天页用 CSS 变量上色；预览用实色 */
  variant: 'chat' | 'preview'
  /** 附加在根行上的 class（如聊天动效） */
  rowClassName?: string
  /** 气泡内容块附加 class */
  bubbleContentClassName?: string
  /** 合并进气泡内容块 style（如遇见水滴渐变/阴影；有 `background` 时不使用 theme 纯色底） */
  chatBubbleSurfaceStyle?: CSSProperties
  /** 聊天页头像点击缩放反馈 */
  avatarTapMotion?: boolean
  /**
   * 是否在本行绘制头像（与 `showAvatar` 同时为真才显示图）。
   * 双方连续合并时均仅**首条**为 true；后续行保留同宽占位，气泡与首条对齐。
   */
  showAvatarColumn?: boolean
  /** 聊天页己方行：气泡左侧附加控件（如发送失败重试），不改变基准线 */
  chatAccessory?: ReactNode
  /** 聊天页：叠在己方气泡右下角（如发送中呼吸点） */
  chatBubbleOverlay?: ReactNode
  /** 聊天页：主题驱动的细边框（如 IndexedDB chatTheme） */
  chatBubbleShowBorder?: boolean
  chatBubbleBorderColor?: string
  /** 聊天页：若提供则气泡与三角尖角使用该实色（支持 rgba），避免仅依赖外层 `--wx-*` 被父级样式覆盖导致改色不生效。 */
  chatSolidBubbleBg?: string
  /** iMessage 切角尾巴遮罩色（须与聊天室背景一致，默认 `--wx-chat-room-bg`） */
  bubbleTailMaskColor?: string
  /** 聊天页己方头像（与资料一致）；无则保留灰色占位 */
  chatSelfAvatarUrl?: string
  /** 聊天页对方头像（角色微信头像或 Lumi 助手图）；无则灰色占位，勿与己方混淆 */
  chatOtherAvatarUrl?: string
  /** 群聊等：头像右侧展示的发送者昵称 */
  chatOtherSenderNickname?: string
  /** 千禧年 QQ / 私聊：对方备注名（群聊优先用 chatOtherSenderNickname） */
  chatPeerDisplayName?: string
  /** 千禧年 QQ：己方展示名 */
  chatSelfSenderNickname?: string
  /** 群聊：对方头像左上角头衔（群主/管理员） */
  chatOtherAvatarRankBadge?: 'owner' | 'admin' | null
  /** 群聊：己方头像左上角头衔 */
  chatSelfAvatarRankBadge?: 'owner' | 'admin' | null
  /** 群聊：头衔是否与昵称并排；关闭显示成员昵称时为 false，头衔叠头像角 */
  groupRankShowBesideNickname?: boolean
  /** 聊天页：点击对方头像 */
  onOtherAvatarClick?: () => void
  /** 长按气泡触发操作面板（微信一致） */
  onBubbleLongPress?: (anchorRect: DOMRect) => void
  /** 短按气泡（如 X 风格揭晓时间）；与长按共存时由 long-press hook 区分 */
  onBubbleTap?: () => void
  /** 面板打开时，气泡显示选中态 */
  bubbleSelected?: boolean
  /** 多选模式：替换头像槽位为复选框 */
  multiSelectAvatar?: ReactNode
  /** Telegram：气泡内嵌时间戳（毫秒） */
  messageTimestampMs?: number
  /** Telegram：己方双勾已读 */
  telegramShowReadChecks?: boolean
  /**
   * 气泡译文（与语音「转文字」同交互）：有值时旁侧显示灰底「翻译」按钮，
   * 展开后面板贴在文字气泡下方并衔接圆角。
   * `translationFetchable`：尚无译文时也显示按钮（点击后由上层拉取）。
   */
  translationText?: string
  translationExpanded?: boolean
  translationFetchable?: boolean
  /** 像素风译文条右上角：来源语言标签 */
  translationSourceLabel?: string
  onTranslationToggle?: () => void
  /** X / 聚拢簇：影响非对称圆角 */
  bubbleCluster?: 'single' | 'first' | 'middle' | 'last'
  /** 头像边长；缺省 48；X 风格对方 28 */
  avatarSizePx?: number
  /** X 风格文字气泡排版 */
  twitterStyle?: boolean
  /** 新消息入场：头像先、气泡后（仅 chat 变体） */
  enterAnimated?: boolean
  /** 连续多条 stagger 基准延迟（毫秒）；头像用此值，气泡再 +50ms */
  enterBaseDelayMs?: number
  /** 首尔极简：心动剧情左侧焦糖棕竖线 */
  seoulAccentRail?: boolean
  /** 奶油玫瑰金：心动剧情气泡四角花瓣 */
  otomeHeartPetals?: boolean
  /** Discord 主题：消息贴纸反应 */
  messageReactions?: MessageReaction[]
  /** Discord：当前操作者 id（用于点亮 pill） */
  reactionSelfId?: string
  /** Discord：点击 pill 切换反应 */
  onToggleReaction?: (emoji: string) => void
}

function BubbleMessageTail({
  isSelf,
  show,
  color,
  tailMode,
  avatarMidlinePx,
}: {
  isSelf: boolean
  show: boolean
  color?: string
  tailMode: 'avatarMidline' | 'bubbleCenter'
  avatarMidlinePx: number
}) {
  if (!show) return null
  const fill = color ?? (isSelf ? 'var(--wx-self-bubble-bg)' : 'var(--wx-other-bubble-bg)')
  const positionStyle: CSSProperties =
    tailMode === 'bubbleCenter'
      ? { top: '50%', transform: 'translateY(-50%)' }
      : { top: avatarMidlinePx, transform: 'translateY(-50%)' }
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute z-0"
      style={{
        ...positionStyle,
        width: 0,
        height: 0,
        ...(isSelf
          ? {
              right: -5,
              borderTop: '6px solid transparent',
              borderBottom: '6px solid transparent',
              borderLeft: '8px solid',
              borderLeftColor: fill,
            }
          : {
              left: -5,
              borderTop: '6px solid transparent',
              borderBottom: '6px solid transparent',
              borderRight: '8px solid',
              borderRightColor: fill,
            }),
      }}
    />
  )
}

function measureBubbleSingleLine(el: HTMLElement): boolean {
  const cs = getComputedStyle(el)
  const pt = parseFloat(cs.paddingTop) || 0
  const pb = parseFloat(cs.paddingBottom) || 0
  let lh = parseFloat(cs.lineHeight)
  if (!Number.isFinite(lh) || lh <= 0) {
    const fs = parseFloat(cs.fontSize) || 15
    lh = fs * 1.5
  }
  const textBlockHeight = el.scrollHeight - pt - pb
  return textBlockHeight <= lh * 1.35 + 0.5
}

function useMessageBubbleSingleLine(contentRef: RefObject<HTMLDivElement | null>, text: string) {
  const [singleLine, setSingleLine] = useState(false)
  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return
    let raf = 0
    let roBusy = false
    const measureNow = () => {
      const node = contentRef.current
      if (!node) return
      const next = measureBubbleSingleLine(node)
      setSingleLine((prev) => (prev === next ? prev : next))
    }
    const scheduleMeasure = () => {
      if (roBusy) return
      roBusy = true
      if (raf) cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        raf = 0
        roBusy = false
        measureNow()
      })
    }
    measureNow()
    const ro = new ResizeObserver(scheduleMeasure)
    ro.observe(el)
    return () => {
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
      roBusy = false
    }
  }, [text])
  return singleLine
}

export function WeChatMessageBubbleRow({
  messageText,
  messagePrefixIcon,
  luxuryDarkAdminBubble = false,
  isSelf,
  bubble,
  showAvatar,
  showBubbleTail,
  variant,
  rowClassName = '',
  bubbleContentClassName = '',
  chatBubbleSurfaceStyle,
  avatarTapMotion = false,
  showAvatarColumn = true,
  chatAccessory,
  chatBubbleOverlay,
  chatBubbleShowBorder = false,
  chatBubbleBorderColor = '#e5e5e5',
  chatSolidBubbleBg,
  bubbleTailMaskColor: _bubbleTailMaskColor = 'var(--wx-chat-room-bg, #EDEDED)',
  chatSelfAvatarUrl,
  chatOtherAvatarUrl,
  chatOtherSenderNickname,
  chatPeerDisplayName,
  chatSelfSenderNickname,
  chatOtherAvatarRankBadge = null,
  chatSelfAvatarRankBadge = null,
  groupRankShowBesideNickname = true,
  onOtherAvatarClick,
  onBubbleLongPress,
  onBubbleTap,
  bubbleSelected = false,
  multiSelectAvatar,
  replyPreview,
  replyPreviewInsetStyle,
  messageTimestampMs,
  telegramShowReadChecks = true,
  translationText,
  translationExpanded = false,
  translationFetchable = false,
  translationSourceLabel: _translationSourceLabel,
  onTranslationToggle,
  bubbleCluster = 'single',
  avatarSizePx,
  twitterStyle = false,
  enterAnimated = false,
  enterBaseDelayMs = 0,
  seoulAccentRail = false,
  otomeHeartPetals = false,
  messageReactions,
  reactionSelfId,
  onToggleReaction,
}: WeChatMessageBubbleRowProps) {
  const { state: customizationState } = useCustomization()
  const liquidGlassEnter = isLiquidGlassMinimalPackActive(customizationState.wechatTheme)
  const runEnter = enterAnimated && variant === 'chat'
  const edgeStickers =
    customizationState.wechatTheme.bubbleEdgeStickers?.[isSelf ? 'self' : 'other'] ?? []
  const bubbleFrame =
    customizationState.wechatTheme.bubbleFrames?.[isSelf ? 'self' : 'other'] ?? null
  const bubbleBadge = normalizeBubbleBadge(
    customizationState.wechatTheme.bubbleBadges?.[isSelf ? 'self' : 'other'],
  )
  const showBubbleBadge = Boolean(bubbleBadge?.enabled && bubbleBadge.text.trim())
  const contentRef = useRef<HTMLDivElement>(null)
  useMessageBubbleSingleLine(contentRef, messageText)
  const metricSide = isSelf ? 'self' : 'other'
  const explicitAvatarSize = isSelf ? bubble.selfAvatarSizePx : bubble.otherAvatarSizePx
  /** 聊天默认 48px。外壳与占位必须同宽，否则连续气泡左边会错开 */
  const avatarPx =
    typeof explicitAvatarSize === 'number' && Number.isFinite(explicitAvatarSize)
      ? resolveBubbleAvatarSizePx(bubble, metricSide)
      : (avatarSizePx ??
        (bubble.bubbleTailStyle === 'wechat' ? WECHAT_CLASSIC_AVATAR_SIZE_PX : resolveBubbleAvatarSizePx(bubble, metricSide)))
  const avatarRadiusPx = resolveBubbleAvatarRadiusPx(bubble, metricSide)
  const bubbleMaxPct = resolveBubbleMaxWidthPct(bubble, metricSide)
  /** 预览与聊天室共用：行最大宽度始终按该侧百分比（默认 75） */
  const bubbleWidthCap: CSSProperties = { maxWidth: `${bubbleMaxPct}%` }
  const padScale = resolveBubblePadScale(bubble, metricSide)
  const bubbleMaxHeightPx = resolveBubbleMaxHeightPx(bubble, metricSide)
  /** css 引擎：清空微信/iMessage/Telegram/Talkmaker 主题尾巴与排版差异，只留原始壳给 scopedCss */
  const cssSkin = useChatSkinEngine() === 'css'
  const liquidGlassCssTail = cssSkin && Boolean(showBubbleTail)
  const tailStyle = cssSkin ? undefined : bubble.bubbleTailStyle
  /** Messenger 主题尾巴：用原机系统字体；分侧自定义字体同样强制套变量 */
  const templateFont = Boolean(tailStyle)
  const sideHasCustomFont = bubbleSideHasCustomFont(bubble, isSelf ? 'self' : 'other')
  const useFullStackFont = templateFont || sideHasCustomFont
  const sideFontFamilyCss = sideHasCustomFont ? bubbleSideFontFamilyCss(isSelf ? 'self' : 'other') : undefined
  const isImessageTail = !cssSkin && tailStyle === 'imessage'
  const isTelegramTail = !cssSkin && tailStyle === 'telegram'
  const isTalkmakerTail = !cssSkin && tailStyle === 'talkmaker'
  const isLineTail = !cssSkin && tailStyle === 'line'
  const isMagazineTail = !cssSkin && tailStyle === 'magazine'
  const isPixelTail = !cssSkin && tailStyle === 'pixel'
  const isReceiptTail = !cssSkin && tailStyle === 'receipt'
  const isSeoulTail = !cssSkin && tailStyle === 'seoul'
  const isOtomeTail = !cssSkin && tailStyle === 'otome'
  const isY2kJellyTail = !cssSkin && tailStyle === 'y2k-jelly'
  const isPopComicTail = !cssSkin && tailStyle === 'pop-comic'
  const isDessertMenuTail = !cssSkin && tailStyle === 'dessert-menu'
  const isSummerPoolTail = !cssSkin && tailStyle === 'summer-pool'
  const isMorandiFogTail = !cssSkin && tailStyle === 'morandi-fog'
  const isSakuraStoryTail = !cssSkin && tailStyle === 'sakura-story'
  const isPureBlackTail = !cssSkin && tailStyle === 'pure-black'
  const isVaporTail = !cssSkin && tailStyle === 'vapor'
  const isNokiaLcdTail = !cssSkin && tailStyle === 'nokia-lcd'
  const isWinXpTail = !cssSkin && tailStyle === 'win-xp'
  const isQq2008Tail = !cssSkin && tailStyle === 'qq-2008'
  const isDiscordTail = !cssSkin && tailStyle === 'discord'
  const discordNight = isDiscordNightMode(customizationState.wechatTheme)
  const discordPal = resolveDiscordPalette(discordNight)
  const decoThemeStickerKind = decorativeThemeStickerKindFromTail(tailStyle)
  const decoThemeStickerSeed = `${messageText}|${messageTimestampMs ?? ''}|${isSelf ? '1' : '0'}`
  const decoThemeStickersNode = decoThemeStickerKind ? (
    <DecorativeThemeStickers
      kind={decoThemeStickerKind}
      isSelf={isSelf}
      bubbleCluster={bubbleCluster}
      seed={decoThemeStickerSeed}
    />
  ) : null
  const bubbleEnterInitial = isDiscordTail
    ? DISCORD_ENTER_INITIAL
    : isQq2008Tail
      ? QQ_2008_ENTER_INITIAL
      : isWinXpTail
        ? WIN_XP_ENTER_INITIAL
        : isNokiaLcdTail
          ? NOKIA_LCD_ENTER_INITIAL
          : isVaporTail
            ? VAPOR_ENTER_INITIAL
            : isPopComicTail
              ? POP_COMIC_ENTER_INITIAL
              : isDessertMenuTail
                ? DESSERT_MENU_ENTER_INITIAL
                : isSummerPoolTail
                  ? SUMMER_POOL_ENTER_INITIAL
                  : isMorandiFogTail
                    ? MORANDI_FOG_ENTER_INITIAL
                    : isSakuraStoryTail
                      ? SAKURA_STORY_ENTER_INITIAL
                      : isPureBlackTail
                        ? PURE_BLACK_ENTER_INITIAL
                        : isY2kJellyTail
                          ? Y2K_JELLY_ENTER_INITIAL
                          : isOtomeTail
                            ? OTOME_ENTER_INITIAL
                            : isSeoulTail
                              ? SEOUL_ENTER_INITIAL
                              : isReceiptTail
                                ? RECEIPT_ENTER_INITIAL
                                : isPixelTail
                                  ? PIXEL_ENTER_INITIAL
                                  : isMagazineTail
                                    ? MAGAZINE_ENTER_INITIAL
                                    : liquidGlassEnter
                                      ? LIQUID_GLASS_BUBBLE_ENTER_INITIAL
                                      : CHAT_BUBBLE_ENTER_INITIAL
  const bubbleEnterAnimate = isDiscordTail
    ? DISCORD_ENTER_ANIMATE
    : isQq2008Tail
      ? QQ_2008_ENTER_ANIMATE
      : isWinXpTail
        ? WIN_XP_ENTER_ANIMATE
        : isNokiaLcdTail
          ? NOKIA_LCD_ENTER_ANIMATE
          : isVaporTail
            ? VAPOR_ENTER_ANIMATE
            : isPopComicTail
              ? POP_COMIC_ENTER_ANIMATE
              : isDessertMenuTail
                ? DESSERT_MENU_ENTER_ANIMATE
                : isSummerPoolTail
                  ? SUMMER_POOL_ENTER_ANIMATE
                  : isMorandiFogTail
                    ? MORANDI_FOG_ENTER_ANIMATE
                    : isSakuraStoryTail
                      ? SAKURA_STORY_ENTER_ANIMATE
                      : isPureBlackTail
                        ? PURE_BLACK_ENTER_ANIMATE
                        : isY2kJellyTail
                          ? Y2K_JELLY_ENTER_ANIMATE
                          : isOtomeTail
                            ? OTOME_ENTER_ANIMATE
                            : isSeoulTail
                              ? SEOUL_ENTER_ANIMATE
                              : isReceiptTail
                                ? RECEIPT_ENTER_ANIMATE
                                : isPixelTail
                                  ? PIXEL_ENTER_ANIMATE
                                  : isMagazineTail
                                    ? MAGAZINE_ENTER_ANIMATE
                                    : liquidGlassEnter
                                      ? LIQUID_GLASS_BUBBLE_ENTER_ANIMATE
                                      : CHAT_BUBBLE_ENTER_ANIMATE
  const bubbleEnterTransition = isDiscordTail
    ? DISCORD_ENTER_TRANSITION
    : isQq2008Tail
      ? QQ_2008_ENTER_TRANSITION
      : isWinXpTail
        ? WIN_XP_ENTER_TRANSITION
        : isNokiaLcdTail
          ? NOKIA_LCD_ENTER_TRANSITION
          : isVaporTail
            ? VAPOR_ENTER_TRANSITION
            : isPopComicTail
              ? POP_COMIC_ENTER_TRANSITION
              : isDessertMenuTail
                ? DESSERT_MENU_ENTER_TRANSITION
                : isSummerPoolTail
                  ? SUMMER_POOL_ENTER_TRANSITION
                  : isMorandiFogTail
                    ? MORANDI_FOG_ENTER_TRANSITION
                    : isSakuraStoryTail
                      ? SAKURA_STORY_ENTER_TRANSITION
                      : isPureBlackTail
                        ? PURE_BLACK_ENTER_TRANSITION
                        : isY2kJellyTail
                          ? Y2K_JELLY_ENTER_TRANSITION
                          : isOtomeTail
                            ? OTOME_ENTER_TRANSITION
                            : isSeoulTail
                              ? SEOUL_ENTER_TRANSITION
                              : isReceiptTail
                                ? RECEIPT_ENTER_TRANSITION
                                : isPixelTail
                                  ? PIXEL_ENTER_TRANSITION
                                  : isMagazineTail
                                    ? MAGAZINE_ENTER_TRANSITION
                                    : liquidGlassEnter
                                      ? LIQUID_GLASS_BUBBLE_ENTER_TRANSITION
                                      : CHAT_BUBBLE_ENTER_TRANSITION
  /** Talkmaker / LINE：外置时间戳布局 */
  const isExternalMetaTail = isTalkmakerTail || isLineTail
  /** 微信 App 预设，或气泡包显式 showBubbleTail 且未选其它 Messenger 尾巴（外观工坊）；液态玻璃几何尖角 */
  const isWechatTail =
    liquidGlassCssTail ||
    (!cssSkin &&
      !isImessageTail &&
      !isTelegramTail &&
      !isTalkmakerTail &&
      !isLineTail &&
      !isMagazineTail &&
      !isPixelTail &&
      !isReceiptTail &&
      !isSeoulTail &&
      !isOtomeTail &&
      !isY2kJellyTail &&
      !isPopComicTail &&
      !isDessertMenuTail &&
      !isSummerPoolTail &&
      !isMorandiFogTail &&
      !isSakuraStoryTail &&
      !isPureBlackTail &&
      !isVaporTail &&
      !isNokiaLcdTail &&
      !isWinXpTail &&
      !isQq2008Tail &&
      !isDiscordTail &&
      (tailStyle === 'wechat' || (Boolean(showBubbleTail) && !tailStyle)))
  const showAvatarVisual = showAvatar && showAvatarColumn
  const avatarEnterDelayS =
    runEnter &&
    !isMagazineTail &&
    !isPixelTail &&
    !isReceiptTail &&
    !isSeoulTail &&
    !isOtomeTail &&
    !isY2kJellyTail &&
    !isPopComicTail &&
    !isDessertMenuTail &&
    !isSakuraStoryTail &&
    !isPureBlackTail &&
    !isVaporTail &&
    !isNokiaLcdTail &&
    !isWinXpTail &&
    !isQq2008Tail &&
    !isDiscordTail
      ? Math.max(0, enterBaseDelayMs) / 1000
      : 0
  const bubbleEnterDelayS = runEnter
    ? (isMagazineTail ||
      isPixelTail ||
      isReceiptTail ||
      isSeoulTail ||
      isOtomeTail ||
      isY2kJellyTail ||
      isPopComicTail ||
      isDessertMenuTail ||
      isSakuraStoryTail ||
      isPureBlackTail ||
      isVaporTail ||
      isNokiaLcdTail ||
      isWinXpTail ||
      isQq2008Tail ||
      isDiscordTail
        ? Math.max(0, enterBaseDelayMs)
        : chatBubbleEnterDelayMs(enterBaseDelayMs, showAvatarVisual)) / 1000
    : 0
  const wrapAvatarEnter = (node: ReactNode) => {
    if (
      !runEnter ||
      !showAvatarVisual ||
      isMagazineTail ||
      isPixelTail ||
      isReceiptTail ||
      isSeoulTail ||
      isOtomeTail ||
      isY2kJellyTail ||
      isPopComicTail ||
      isDessertMenuTail ||
      isSakuraStoryTail ||
      isPureBlackTail ||
      isVaporTail ||
      isNokiaLcdTail ||
      isWinXpTail ||
      isQq2008Tail ||
      isDiscordTail
    )
      return node
    return (
      <motion.div
        className="shrink-0"
        initial={CHAT_BUBBLE_ENTER_INITIAL}
        animate={CHAT_BUBBLE_ENTER_ANIMATE}
        transition={{ ...CHAT_BUBBLE_ENTER_TRANSITION, delay: avatarEnterDelayS }}
      >
        {node}
      </motion.div>
    )
  }
  /** 合并组内无头像行仍占头像+间距宽，与首条气泡对齐 */
  const reserveAvatarGutter = showAvatar
  /** 装饰主题专用：无头像时仍占位，避免与表情包/图片行错位 */
  const decorativeAvatarGutter = (sizePx: number) => (
    <WeChatAvatarSizeGutter side={isSelf ? 'self' : 'other'} sizePx={sizePx} />
  )
  /** 仅对方侧显示「翻译」；己方气泡不加，避免鸡肋按钮 */
  const hasTranslation =
    !isSelf &&
    typeof onTranslationToggle === 'function' &&
    (Boolean(translationText?.trim()) || translationFetchable === true)
  const translationOpen =
    hasTranslation && translationExpanded === true && Boolean(translationText?.trim())
  /**
   * 头像始终对齐气泡首行（顶对齐），避免译文/多行时三角指向空气。
   * 仅「无头像列」的极窄场景才退回居中。
   */
  /** 头像顶对齐气泡首行；三角对准头像中心，禁止跟整块（含译文）垂直居中 */
  const alignWithAvatarMid = false
  const isAltMessengerTail = isImessageTail || isTelegramTail || isTalkmakerTail || isLineTail
  /** 微信 App 头像无描边（官方一致）；其它主题保留细边框 */
  const avatarBorder =
    tailStyle === 'wechat' ? 'none' : '1px solid color-mix(in oklab, var(--wx-border) 70%, transparent)'
  /**
   * 微信主题双方都占头像列：气泡最长不得超过「对侧头像框内侧」。
   * 对侧预留 = 头像边长 + 与气泡间距 12；外边距仍为 24。
   */
  const wechatDualAvatarLayout = Boolean(tailStyle === 'wechat' && showAvatar && !twitterStyle)
  const wechatOppositeGutterPx = wechatDualAvatarLayout ? avatarPx + 12 : 0
  const showTail =
    showBubbleTail &&
    !multiSelectAvatar &&
    (isAltMessengerTail || isWechatTail ? true : showAvatarVisual)
  const tailMode: 'avatarMidline' | 'bubbleCenter' = 'avatarMidline'
  const avatarTailMidlinePx = avatarPx / 2

  const bubbleBgChat = isSelf ? 'var(--wx-self-bubble-bg)' : 'var(--wx-other-bubble-bg)'
  const bubbleTextChat = isSelf ? 'var(--wx-self-bubble-text)' : 'var(--wx-other-bubble-text)'
  const bubbleBgPreview = isSelf ? bubble.selfBubbleBg : bubble.otherBubbleBg
  const bubbleTextPreview = isSelf ? 'var(--wx-self-bubble-text)' : 'var(--wx-other-bubble-text)'
  const bubbleRadiusPx = isSelf ? bubble.selfBubbleRadiusPx : bubble.otherBubbleRadiusPx
  const bubbleRadius = cssSkin
    ? `${bubbleRadiusPx}px`
    : twitterStyle
      ? twitterBubbleCornerRadius(isSelf, bubbleCluster, bubbleRadiusPx, 4)
      : isLineTail
        ? lineBubbleCornerRadius(isSelf, bubbleRadiusPx, showTail)
        : isTelegramTail || isTalkmakerTail
          ? telegramBubbleCornerRadius(isSelf, bubbleRadiusPx, showTail)
          : isImessageTail
            ? imessageBubbleCornerRadius(isSelf, bubbleRadiusPx, showTail)
            : `${bubbleRadiusPx}px`
  const solidChatBg = variant === 'chat' ? chatSolidBubbleBg?.trim() : ''
  let bubbleBgChatResolved = solidChatBg ? solidChatBg : bubbleBgChat
  let bubbleTextResolved = variant === 'chat' ? bubbleTextChat : bubbleTextPreview
  const luxuryDark = variant === 'chat' && !isSelf && luxuryDarkAdminBubble
  if (luxuryDark) {
    bubbleBgChatResolved = '#0a0a0a'
    bubbleTextResolved = '#f5f5f5'
  }

  const textCls = cssSkin
    ? 'text-[15px]'
    : twitterStyle
      ? 'text-[15px]'
      : isWechatTail
        ? 'text-[16px]'
        : isAltMessengerTail || variant === 'chat'
          ? isExternalMetaTail
            ? 'text-[15px]'
            : 'text-[16px]'
          : 'text-[14px]'
  /** 微信主题略紧但仍需可读（日文等多行尤甚；过紧会像「挤成一块」） */
  const leadingCls = isWechatTail ? 'leading-[1.45]' : 'leading-[1.5]'
  const bubblePadCls = cssSkin
    ? 'p-0'
    : twitterStyle
      ? 'px-[14px] py-[10px]'
      : isTelegramTail
        ? 'px-3 py-2'
        : isExternalMetaTail
          ? 'px-3 py-2'
          : isImessageTail
            ? 'px-4 py-2.5'
            : isWechatTail
              ? 'px-3 py-2.5'
              : 'px-3 py-2'
  const talkmakerTimeLabel =
    isTalkmakerTail && typeof messageTimestampMs === 'number'
      ? formatTalkmakerExternalTime(messageTimestampMs)
      : isTalkmakerTail && variant === 'preview'
        ? '19:40'
        : null
  const lineTimeLabel =
    isLineTail && typeof messageTimestampMs === 'number'
      ? formatLineExternalTime(messageTimestampMs)
      : isLineTail && variant === 'preview'
        ? '19:40'
        : null
  const telegramTimeLabel =
    isTelegramTail && typeof messageTimestampMs === 'number'
      ? formatTelegramBubbleTime(messageTimestampMs)
      : isTelegramTail && variant === 'preview'
        ? '14:32'
        : null
  const messageBodyVisible = messageText.replace(/\u200b/g, '').trim().length > 0
  const messageBody = messageBodyVisible ? (
    <span className="whitespace-pre-wrap break-words">
      <WeChatChatMixedText
        text={messageText}
        templateFont={useFullStackFont}
        style={sideFontFamilyCss ? { fontFamily: sideFontFamilyCss } : undefined}
      />
      {telegramTimeLabel ? (
        <TelegramBubbleMeta
          isSelf={isSelf}
          timeLabel={telegramTimeLabel}
          showReadChecks={isSelf && telegramShowReadChecks}
        />
      ) : null}
    </span>
  ) : null

  const avatarMotionCls =
    avatarTapMotion && variant === 'chat'
      ? 'cursor-pointer transition-transform duration-150 ease-out active:scale-95'
      : ''

  // 聊天与预览同一套：外层吃满列宽，正文 inline-block 贴内容，换行上限跟列宽走。
  const bubbleMax = 'w-full max-w-full'
  const rowAlign = alignWithAvatarMid ? 'items-center' : 'items-start'
  const selfChatAvatarSrc = variant === 'chat' && isSelf ? chatSelfAvatarUrl?.trim() : ''
  const otherChatAvatarSrc = variant === 'chat' && !isSelf ? chatOtherAvatarUrl?.trim() : ''
  const rankBeside = groupRankShowBesideNickname !== false

  const onLongPress = useCallback(
    () => {
      if (!onBubbleLongPress) return
      const el = contentRef.current
      if (!el) return
      onBubbleLongPress(el.getBoundingClientRect())
    },
    [onBubbleLongPress],
  )

  const { bind } = useWeChatLongPress({
    enabled: variant === 'chat' && (!!onBubbleLongPress || !!onBubbleTap),
    ms: 500,
    moveThresholdPx: 10,
    onLongPress: () => onLongPress(),
    onTap: onBubbleTap,
  })
  // framer-motion 占用 onDragStart / onAnimationStart 等；只传指针事件，原生防护用 DOM 监听
  const { onDragStart: preventNativeDragStart, onSelectStart, ...pressBind } = bind

  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el || variant !== 'chat') return
    const onSel = (e: Event) => onSelectStart(e as unknown as SyntheticEvent)
    const onDrag = (e: Event) => preventNativeDragStart(e as unknown as ReactDragEvent<Element>)
    el.addEventListener('selectstart', onSel)
    el.addEventListener('dragstart', onDrag)
    return () => {
      el.removeEventListener('selectstart', onSel)
      el.removeEventListener('dragstart', onDrag)
    }
  }, [variant, onSelectStart, preventNativeDragStart])

  const translationTrimmed = translationText?.trim() || ''
  const translationFirstChar = translationTrimmed.charAt(0)
  const translationRest = translationTrimmed.slice(1)

  const explicitFont = isSelf ? bubble.selfFontSizePx : bubble.otherFontSizePx
  const contentFontPx =
    typeof explicitFont === 'number' && Number.isFinite(explicitFont)
      ? resolveBubbleFontSizePx(bubble, metricSide)
      : undefined
  const [padX, padY] = cssSkin
    ? [0, 0]
    : twitterStyle
      ? [14, 10]
      : isTelegramTail || isExternalMetaTail
        ? [12, 8]
        : isImessageTail
          ? [16, 10]
          : isWechatTail
            ? [12, 10]
            : [12, 8]
  const scaledPadStyle: CSSProperties =
    cssSkin || padScale === 1
      ? {}
      : {
          paddingTop: Math.round(padY * padScale),
          paddingBottom: Math.round(padY * padScale),
          paddingLeft: Math.round(padX * padScale),
          paddingRight: Math.round(padX * padScale),
        }

  const bubbleSurfaceStyle: CSSProperties = {
    ...(cssSkin || chatBubbleSurfaceStyle?.background
      ? cssSkin
        ? { backgroundColor: 'transparent' }
        : {}
      : bubbleFrame
        ? { backgroundColor: 'transparent' }
        : {
            backgroundColor: variant === 'chat' ? bubbleBgChatResolved : bubbleBgPreview,
          }),
    color: variant === 'chat' ? bubbleTextResolved : bubbleTextPreview,
    borderRadius: translationOpen
      ? isLineTail && showTail
        ? isSelf
          ? `${bubbleRadiusPx}px 0 0 0`
          : `0 ${bubbleRadiusPx}px 0 0`
        : `${bubbleRadiusPx}px ${bubbleRadiusPx}px 0 0`
      : bubbleRadius,
    ...(cssSkin
      ? {}
      : isTelegramTail
        ? { boxShadow: '0 1px 2px rgba(0, 0, 0, 0.15)' }
        : isWechatTail
          ? { boxShadow: '0 1px 2px rgba(0, 0, 0, 0.06)' }
          : {}),
    ...(sideFontFamilyCss ? { fontFamily: sideFontFamilyCss } : {}),
    ...(contentFontPx != null ? { fontSize: contentFontPx } : {}),
    ...scaledPadStyle,
    ...(bubbleMaxHeightPx > 0
      ? { maxHeight: bubbleMaxHeightPx, overflowY: 'auto' as const }
      : {}),
    userSelect: variant === 'chat' ? 'none' : undefined,
    WebkitUserSelect: variant === 'chat' ? ('none' as any) : undefined,
    WebkitTouchCallout: variant === 'chat' ? ('none' as any) : undefined,
    ...(cssSkin
      ? {}
      : variant === 'chat' && luxuryDark
        ? { border: '1px solid rgba(255,255,255,0.12)' }
        : variant === 'chat' && chatBubbleShowBorder && !chatBubbleSurfaceStyle
          ? { border: `1px solid ${chatBubbleBorderColor}` }
          : {}),
    ...chatBubbleSurfaceStyle,
    // 有边框时底色交给 face 层，防止盖住边框
    ...(bubbleFrame ? { backgroundColor: 'transparent', backgroundImage: 'none' } : null),
    ...(isMagazineTail
      ? {
          ...magazineBodyStyle(),
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          border: 'none',
          padding: 0,
        }
      : null),
    ...(isPixelTail
      ? {
          ...pixelFontStyle({ color: PIXEL.white }),
          backgroundColor: isSelf ? PIXEL.selfBubble : PIXEL.otherBubble,
          backgroundImage: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          border: `2px solid ${isSelf ? PIXEL.yellow : PIXEL.mint}`,
          padding: '8px 10px',
        }
      : null),
    ...(isReceiptTail
      ? {
          ...receiptFontStyle(),
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          border: 'none',
          padding: 0,
        }
      : null),
    ...(isSeoulTail
      ? {
          ...seoulFontStyle(),
          backgroundColor: isSelf ? SEOUL.selfBubble : SEOUL.otherBubble,
          backgroundImage: 'none',
          borderRadius: SEOUL.radius,
          boxShadow: 'none',
          border: 'none',
          padding: '10px 12px',
        }
      : null),
    ...(isOtomeTail
      ? {
          ...otomeFontStyle({
            color: isSelf ? OTOME.white : OTOME.ink,
            fontSize: OTOME.bodySize,
            lineHeight: OTOME.bodyLh,
          }),
          backgroundColor: isSelf ? OTOME.selfTo : OTOME.white,
          backgroundImage: isSelf ? otomeSelfBubbleBg() : 'none',
          borderRadius: OTOME.radius,
          boxShadow: OTOME.shadow,
          border: isSelf ? 'none' : `1px solid ${OTOME.softPink}`,
          padding: '10px 14px',
        }
      : null),
    ...(isY2kJellyTail
      ? {
          ...y2kJellyFontStyle({
            color: isSelf ? Y2K_JELLY.white : Y2K_JELLY.ink,
            fontSize: Y2K_JELLY.bodySize,
            lineHeight: Y2K_JELLY.bodyLh,
          }),
          ...(isSelf
            ? {
                backgroundColor: Y2K_JELLY.selfFrom,
                backgroundImage: `${Y2K_JELLY.jellyHighlight}, ${y2kJellySelfBubbleBg()}`,
                border: 'none',
                boxShadow: `inset 0 -3px 6px rgba(199,125,255,0.22), ${Y2K_JELLY.shadowPink}`,
              }
            : {
                ...y2kJellySurface(Y2K_JELLY.white, {
                  border: Y2K_JELLY.pink,
                  radius: Y2K_JELLY.radius,
                }),
              }),
          borderRadius: Y2K_JELLY.radius,
          padding: '7px 12px',
        }
      : null),
    ...(isSummerPoolTail
      ? {
          ...summerPoolFontStyle({
            color: isSelf ? SUMMER_POOL.white : SUMMER_POOL.ink,
            fontSize: SUMMER_POOL.bodySize,
            lineHeight: SUMMER_POOL.bodyLh,
          }),
          ...(isSelf
            ? {
                backgroundColor: SUMMER_POOL.primary,
                backgroundImage: summerPoolSelfBubbleBg(),
                border: 'none',
                boxShadow: SUMMER_POOL.shadowSoft,
              }
            : {
                ...summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
                  border: 'rgba(255,255,255,0.7)',
                  radius: SUMMER_POOL.radius,
                  extraShadow: 'inset 0 0 0 1px rgba(255,255,255,0.55)',
                }),
              }),
          borderRadius: SUMMER_POOL.radius,
          padding: '7px 12px',
        }
      : null),
    ...(isMorandiFogTail
      ? {
          ...morandiFogFontStyle({
            color: isSelf ? MORANDI_FOG.selfText : MORANDI_FOG.ink,
            fontSize: MORANDI_FOG.bodySize,
            lineHeight: MORANDI_FOG.bodyLh,
          }),
          background: isSelf ? MORANDI_FOG.selfBubble : MORANDI_FOG.otherBubble,
          border: 'none',
          boxShadow: MORANDI_FOG.shadowSoft,
          borderRadius: MORANDI_FOG.radius,
          padding: '7px 12px',
        }
      : null),
    ...(isPopComicTail
      ? {
          ...popComicFontStyle({
            color: POP_COMIC.ink,
            fontSize: POP_COMIC.bodySize,
            lineHeight: POP_COMIC.bodyLh,
          }),
          ...popComicHardSurface(isSelf ? POP_COMIC.cyan : POP_COMIC.white, {
            radius: POP_COMIC.radius,
          }),
          padding: '7px 10px',
          position: 'relative' as const,
        }
      : null),
    ...(isDessertMenuTail
      ? {
          ...dessertMenuFontStyle({
            color: DESSERT_MENU.ink,
            fontSize: DESSERT_MENU.bodySize,
            lineHeight: DESSERT_MENU.bodyLh,
          }),
          ...dessertMenuSurface(isSelf ? DESSERT_MENU.selfBubble : DESSERT_MENU.white, {
            radius: DESSERT_MENU.radius,
          }),
          padding: '7px 12px',
          paddingBottom: isSelf ? 7 : 11,
          position: 'relative' as const,
          overflow: 'visible' as const,
        }
      : null),
    ...(isPureBlackTail
      ? {
          ...pureBlackFontStyle({
            color: isSelf ? PURE_BLACK.selfText : PURE_BLACK.ink,
            fontSize: PURE_BLACK.bodySize,
            lineHeight: PURE_BLACK.bodyLh,
          }),
          ...pureBlackSurface(isSelf ? PURE_BLACK.selfBubble : PURE_BLACK.otherBubble, {
            radius: PURE_BLACK.radius,
            border: isSelf ? 'transparent' : PURE_BLACK.line,
          }),
          padding: '7px 12px',
          position: 'relative' as const,
        }
      : null),

    ...(isSakuraStoryTail
      ? {
          ...sakuraStoryFontStyle({
            color: isSelf ? SAKURA_STORY.white : SAKURA_STORY.ink,
            fontSize: SAKURA_STORY.bodySize,
            lineHeight: SAKURA_STORY.bodyLh,
          }),
          ...(isSelf
            ? {
                background: `linear-gradient(160deg, ${SAKURA_STORY.selfBubbleTop} 0%, ${SAKURA_STORY.selfBubbleBottom} 100%)`,
                border: 'none',
                borderRadius: SAKURA_STORY.radius,
                boxShadow: SAKURA_STORY.shadowSoft,
              }
            : sakuraStorySurface(SAKURA_STORY.otherBubble, {
                radius: SAKURA_STORY.radius,
                border: SAKURA_STORY.glassBorder,
              })),
          padding: '7px 12px',
          position: 'relative' as const,
        }
      : null),
    ...(isVaporTail
      ? {
          ...vaporFontStyle({
            color: VAPOR.ink,
            fontSize: VAPOR.bodySize,
            lineHeight: VAPOR.bodyLh,
            textShadow: vaporRgbTextShadow(VAPOR.ink),
          }),
          backgroundColor: isSelf ? VAPOR.bubbleSelf : VAPOR.bubbleOther,
          backgroundImage: 'none',
          borderRadius: VAPOR.radius,
          boxShadow: isSelf ? VAPOR.glowPinkSoft : VAPOR.glowCyanSoft,
          border: `1px solid ${isSelf ? VAPOR.pink : VAPOR.cyan}`,
          padding: '10px 12px',
        }
      : null),
    ...(isNokiaLcdTail
      ? {
          ...nokiaLcdFontStyle(),
          backgroundColor: NOKIA_LCD.lite,
          backgroundImage: 'none',
          borderRadius: translationOpen
            ? `${NOKIA_LCD.radius}px ${NOKIA_LCD.radius}px 0 0`
            : NOKIA_LCD.radius,
          boxShadow: 'none',
          border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          borderBottomWidth: translationOpen ? 0 : NOKIA_LCD.border,
          padding: '8px 10px',
        }
      : null),
    ...(isWinXpTail
      ? {
          ...winXpFontStyle(),
          backgroundColor: isSelf ? WIN_XP.bubbleSelf : WIN_XP.bubbleOther,
          backgroundImage: 'none',
          borderRadius: translationOpen
            ? `${WIN_XP.radius}px ${WIN_XP.radius}px 0 0`
            : WIN_XP.radius,
          ...winXpRaisedBorder({
            borderWidth: 1,
            borderBottomWidth: translationOpen ? 0 : 1,
          }),
          padding: '8px 10px',
        }
      : null),
    ...(isQq2008Tail
      ? {
          ...qq2008FontStyle(),
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          border: 'none',
          padding: '0 0 2px',
        }
      : null),
    ...(isDiscordTail
      ? {
          ...discordFontStyle(undefined, discordNight),
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          borderRadius: 0,
          boxShadow: 'none',
          border: 'none',
          padding: '0 0 2px',
        }
      : null),
  }

  const magazineTimeLabel =
    isMagazineTail && typeof messageTimestampMs === 'number'
      ? formatLineExternalTime(messageTimestampMs)
      : isMagazineTail && variant === 'preview'
        ? '23:47'
        : null
  const magazineMeta =
    isMagazineTail && magazineTimeLabel ? (
      <MagazineMsgMeta timeLabel={magazineTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const seoulTimeLabel =
    isSeoulTail && typeof messageTimestampMs === 'number'
      ? formatSeoulTimeLabel(messageTimestampMs)
      : isSeoulTail && variant === 'preview'
        ? 'PM 9:42'
        : null
  const seoulMeta =
    isSeoulTail && seoulTimeLabel ? (
      <SeoulMsgMeta timeLabel={seoulTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const otomeTimeLabel =
    isOtomeTail && typeof messageTimestampMs === 'number'
      ? formatOtomeTimeLabel(messageTimestampMs)
      : isOtomeTail && variant === 'preview'
        ? '21:42'
        : null
  const otomeMeta =
    isOtomeTail && otomeTimeLabel ? (
      <OtomeMsgMeta timeLabel={otomeTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const y2kJellyTimeLabel =
    isY2kJellyTail && typeof messageTimestampMs === 'number'
      ? formatY2kJellyTimeLabel(messageTimestampMs)
      : isY2kJellyTail && variant === 'preview'
        ? '21:42'
        : null
  const y2kJellyMeta =
    isY2kJellyTail && y2kJellyTimeLabel ? (
      <Y2kJellyMsgMeta timeLabel={y2kJellyTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const summerPoolTimeLabel =
    isSummerPoolTail && typeof messageTimestampMs === 'number'
      ? formatSummerPoolTimeLabel(messageTimestampMs)
      : isSummerPoolTail && variant === 'preview'
        ? '16:20'
        : null
  const summerPoolMeta =
    isSummerPoolTail && summerPoolTimeLabel ? (
      <SummerPoolMsgMeta timeLabel={summerPoolTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const morandiFogTimeLabel =
    isMorandiFogTail && typeof messageTimestampMs === 'number'
      ? formatMorandiFogTimeLabel(messageTimestampMs)
      : isMorandiFogTail && variant === 'preview'
        ? '14:28'
        : null
  const morandiFogMeta =
    isMorandiFogTail && morandiFogTimeLabel ? (
      <MorandiFogMsgMeta timeLabel={morandiFogTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const popComicTimeLabel =
    isPopComicTail && typeof messageTimestampMs === 'number'
      ? formatPopComicTimeLabel(messageTimestampMs)
      : isPopComicTail && variant === 'preview'
        ? '18:02'
        : null
  const popComicMeta =
    isPopComicTail && popComicTimeLabel ? (
      <PopComicMsgMeta timeLabel={popComicTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const dessertMenuTimeLabel =
    isDessertMenuTail && typeof messageTimestampMs === 'number'
      ? formatDessertMenuTimeLabel(messageTimestampMs)
      : isDessertMenuTail && variant === 'preview'
        ? '23:47'
        : null
  const dessertMenuMeta =
    isDessertMenuTail && dessertMenuTimeLabel ? (
      <DessertMenuMsgMeta timeLabel={dessertMenuTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const pureBlackTimeLabel =
    isPureBlackTail && typeof messageTimestampMs === 'number'
      ? formatPureBlackTimeLabel(messageTimestampMs)
      : isPureBlackTail && variant === 'preview'
        ? '21:08'
        : null
  const pureBlackMeta =
    isPureBlackTail && pureBlackTimeLabel ? (
      <PureBlackMsgMeta timeLabel={pureBlackTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null

  const sakuraStoryTimeLabel =
    isSakuraStoryTail && typeof messageTimestampMs === 'number'
      ? formatSakuraStoryTimeLabel(messageTimestampMs)
      : isSakuraStoryTail && variant === 'preview'
        ? '09:15'
        : null
  const sakuraStoryMeta =
    isSakuraStoryTail && sakuraStoryTimeLabel ? (
      <SakuraStoryMsgMeta timeLabel={sakuraStoryTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const vaporTimeLabel =
    isVaporTail && typeof messageTimestampMs === 'number'
      ? formatVaporTimeLabel(messageTimestampMs)
      : isVaporTail && variant === 'preview'
        ? '21:42:00'
        : null
  const vaporMeta =
    isVaporTail && vaporTimeLabel ? (
      <VaporMsgMeta timeLabel={vaporTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null
  const pixelTimeLabel =
    isPixelTail && typeof messageTimestampMs === 'number'
      ? formatLineExternalTime(messageTimestampMs)
      : isPixelTail && variant === 'preview'
        ? '23:47'
        : null
  const pixelMeta =
    isPixelTail && pixelTimeLabel ? (
      <PixelMsgMeta timeLabel={pixelTimeLabel} align={isSelf ? 'right' : 'left'} />
    ) : null

  /** 已读贴气泡尾行外侧，不占气泡上方 */
  const wrapBubbleWithReadFoot = (node: ReactNode, label: string, footStyle?: CSSProperties) => {
    if (!isSelf || telegramShowReadChecks === false || !label.trim()) return node
    return (
      <div className="flex max-w-full items-end justify-end gap-1">
        <span
          className="mb-0.5 shrink-0 select-none whitespace-nowrap text-[10px] leading-none"
          style={footStyle}
          aria-hidden
        >
          {label}
        </span>
        <div className="min-w-0 max-w-full">{node}</div>
      </div>
    )
  }

  const bubbleFaceStyle: CSSProperties | null = bubbleFrame
    ? {
        borderRadius: translationOpen
          ? `${bubbleRadiusPx}px ${bubbleRadiusPx}px 0 0`
          : bubbleRadius,
        backgroundColor:
          cssSkin || chatBubbleSurfaceStyle?.background
            ? undefined
            : variant === 'chat'
              ? bubbleBgChatResolved
              : bubbleBgPreview,
        ...(chatBubbleSurfaceStyle?.background
          ? {
              background: chatBubbleSurfaceStyle.background as string,
              backgroundImage: chatBubbleSurfaceStyle.backgroundImage as string | undefined,
              backgroundSize: chatBubbleSurfaceStyle.backgroundSize as string | undefined,
              backgroundPosition: chatBubbleSurfaceStyle.backgroundPosition as
                | string
                | undefined,
            }
          : null),
      }
    : null

  const bubbleInner = (
    <>
      {replyPreview && !isDiscordTail ? (
        <ChatBubbleReplyPreview
          preview={replyPreview}
          isSelf={isSelf}
          insetStyle={replyPreviewInsetStyle}
          tailStyle={tailStyle}
        />
      ) : null}
      {messageBodyVisible ? (
        messagePrefixIcon ? (
          <span className="inline-flex items-center gap-1.5 align-middle">
            <span className="inline-flex shrink-0">{messagePrefixIcon}</span>
            {messageBody}
          </span>
        ) : (
          messageBody
        )
      ) : null}
    </>
  )

  const bubbleTailColor =
    variant === 'preview' ? bubbleBgPreview : solidChatBg ? solidChatBg : isSelf ? bubble.selfBubbleBg : bubble.otherBubbleBg

  const translationPanelClassName = isSelf
    ? 'border-[color:var(--wx-special-voice-panel-border-self,#7ed957)] bg-[var(--wx-self-bubble-bg,#95EC69)] text-[color:var(--wx-self-bubble-text,#191919)]'
    : 'border-[color:var(--wx-special-voice-panel-border-other,#ececec)] bg-[var(--wx-other-bubble-bg,#ffffff)] text-[color:var(--wx-other-bubble-text,#191919)]'
  const translationFontFamily = bubbleSideFontFamilyCss(isSelf ? 'self' : 'other')

  const translationPanel = hasTranslation ? (
    <AnimatePresence initial={false}>
      {translationOpen ? (
        isMagazineTail ? (
          <motion.div
            key="wx-magazine-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }}
            className="w-full max-w-full overflow-hidden"
          >
            <MagazineTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isPixelTail ? (
          <motion.div
            key="wx-pixel-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={PIXEL_ENTER_TRANSITION}
            className="w-full max-w-full overflow-hidden"
          >
            <PixelTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isReceiptTail ? (
          <motion.div
            key="wx-receipt-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: RECEIPT.hoverMs / 1000, ease: 'easeOut' }}
            className="w-full max-w-full overflow-hidden"
          >
            <ReceiptTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isSeoulTail ? (
          <motion.div
            key="wx-seoul-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: SEOUL.panelMs / 1000, ease: 'easeOut' }}
            className="w-full max-w-full overflow-hidden"
          >
            <SeoulTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isOtomeTail ? (
          <motion.div
            key="wx-otome-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-full overflow-hidden"
          >
            <OtomeTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isY2kJellyTail ? (
          <motion.div
            key="wx-y2k-jelly-translation-panel"
            initial={{ height: 0, opacity: 0, scale: 0.92 }}
            animate={{ height: 'auto', opacity: 1, scale: 1 }}
            exit={{ height: 0, opacity: 0, scale: 0.92 }}
            transition={{ duration: Y2K_JELLY.translateMs / 1000, ease: Y2K_JELLY.springEase }}
            className="w-full max-w-full overflow-hidden"
          >
            <Y2kJellyTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isSummerPoolTail ? (
          <motion.div
            key="wx-summer-pool-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: SUMMER_POOL.translateMs / 1000, ease: SUMMER_POOL.springEase }}
            className="w-full max-w-full overflow-hidden"
          >
            <SummerPoolTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isMorandiFogTail ? (
          <motion.div
            key="wx-morandi-fog-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: MORANDI_FOG.translateMs / 1000, ease: 'easeInOut' }}
            className="w-full max-w-full overflow-hidden"
          >
            <MorandiFogTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isPopComicTail ? (
          <motion.div
            key="wx-pop-comic-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: POP_COMIC.translateMs / 1000, ease: 'linear' }}
            className="w-full max-w-full overflow-hidden"
          >
            <PopComicTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isDessertMenuTail ? (
          <motion.div
            key="wx-dessert-menu-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DESSERT_MENU.translateMs / 1000, ease: DESSERT_MENU.springEase }}
            className="w-full max-w-full overflow-hidden"
          >
            <DessertMenuTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isPureBlackTail ? (
          <motion.div
            key="wx-pure-black-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: PURE_BLACK.translateMs / 1000, ease: 'linear' }}
            className="w-full max-w-full overflow-hidden"
          >
            <PureBlackTranslationPanel text={translationTrimmed} />
          </motion.div>

        ) : isSakuraStoryTail ? (
          <motion.div
            key="wx-sakura-story-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: SAKURA_STORY.translateMs / 1000, ease: SAKURA_STORY.ease }}
            className="w-full max-w-full overflow-hidden"
          >
            <SakuraStoryTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isVaporTail ? (
          <motion.div
            key="wx-vapor-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: VAPOR.panelMs / 1000, ease: 'linear' }}
            className="w-full max-w-full overflow-hidden"
          >
            <VaporTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isNokiaLcdTail ? (
          <motion.div
            key="wx-nokia-lcd-translation-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' }}
            className="w-full max-w-full overflow-hidden"
          >
            <NokiaLcdTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isWinXpTail ? (
          <motion.div
            key="wx-win-xp-translation-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: WIN_XP.panelMs / 1000, ease: 'easeOut' }}
            className="w-full max-w-full overflow-hidden"
          >
            <WinXpTranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isQq2008Tail ? (
          <motion.div
            key="wx-qq-2008-translation-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: QQ_2008.panelMs / 1000, ease: 'easeOut' }}
            className="w-full max-w-full overflow-hidden"
          >
            <Qq2008TranslationPanel text={translationTrimmed} />
          </motion.div>
        ) : isDiscordTail ? (
          <motion.div
            key="wx-discord-translation-panel"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: DISCORD.panelMs / 1000, ease: [0.2, 0, 0, 1] }}
            className="w-full max-w-full overflow-hidden"
          >
            <DiscordTranslationPanel text={translationTrimmed} night={discordNight} />
          </motion.div>
        ) : (
          <motion.div
            key="wx-text-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className={`w-full max-w-full overflow-hidden border border-t-0 ${translationPanelClassName}`}
            style={{
              borderWidth: 0.5,
              borderBottomLeftRadius: bubbleRadiusPx,
              borderBottomRightRadius: bubbleRadiusPx,
              fontFamily: translationFontFamily,
              color: bubbleTextResolved,
            }}
          >
            <div className="border-t border-dashed border-[color:var(--wx-special-voice-panel-divider,rgba(0,0,0,0.1))] px-3 py-2.5 text-[13px] leading-[1.7] break-words [overflow-wrap:anywhere]">
              {translationFirstChar ? (
                <span className="mr-[1px] text-[17px] leading-none">{translationFirstChar}</span>
              ) : null}
              <span>{translationRest}</span>
            </div>
          </motion.div>
        )
      ) : null}
    </AnimatePresence>
  ) : null

  const translationToggleBtn = hasTranslation ? (
    isMagazineTail && onTranslationToggle ? (
      <MagazineTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isPixelTail && onTranslationToggle ? (
      <PixelTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isReceiptTail && onTranslationToggle ? (
      <ReceiptTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isSeoulTail && onTranslationToggle ? (
      <SeoulTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isOtomeTail && onTranslationToggle ? (
      <OtomeTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isY2kJellyTail && onTranslationToggle ? (
      <Y2kJellyTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isSummerPoolTail && onTranslationToggle ? (
      <SummerPoolTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isMorandiFogTail && onTranslationToggle ? (
      <MorandiFogTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isPopComicTail && onTranslationToggle ? (
      <PopComicTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isPureBlackTail && onTranslationToggle ? (
      <PureBlackTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />

    ) : isSakuraStoryTail && onTranslationToggle ? (
      <SakuraStoryTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isVaporTail && onTranslationToggle ? (
      <VaporTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isNokiaLcdTail && onTranslationToggle ? (
      <NokiaLcdTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isWinXpTail && onTranslationToggle ? (
      <WinXpTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isQq2008Tail && onTranslationToggle ? (
      <Qq2008TranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
    ) : isDiscordTail && onTranslationToggle ? (
      <DiscordTranslateToggle
        open={translationOpen}
        onToggle={onTranslationToggle}
        night={discordNight}
      />
    ) : (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onTranslationToggle?.()
        }}
        className="inline-block w-max shrink-0 self-center whitespace-nowrap border-0 bg-transparent px-0.5 py-0 text-[11px] leading-none active:opacity-70"
        style={{
          color: translationOpen
            ? 'var(--wx-special-voice-toggle-text, #6B7280)'
            : 'var(--wx-special-voice-toggle-text, #9CA3AF)',
          opacity: translationOpen ? 1 : 0.55,
          textDecoration: translationOpen ? 'underline' : 'none',
          writingMode: 'horizontal-tb',
        }}
        aria-label={translationOpen ? '收起译文' : '展开译文'}
      >
        {translationOpen ? '收起' : '译'}
      </button>
    )
  ) : null

  const bubbleBlock = (
    <div
      data-wx-bubble-side={isSelf ? 'self' : 'other'}
      data-wx-msg-kind="text"
      className={`relative ${bubbleMax} ${
        isAltMessengerTail ? (isSelf ? 'mr-3' : 'ml-3') : ''
      }`}
    >
      {isImessageTail && showTail ? null : isLineTail && showTail ? null : (isTelegramTail || isTalkmakerTail) && showTail ? (
        <TelegramBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
      ) : isWechatTail && showTail ? null : !isAltMessengerTail ? (
        <BubbleMessageTail
          isSelf={isSelf}
          show={showTail}
          tailMode={tailMode}
          avatarMidlinePx={avatarTailMidlinePx}
          color={variant === 'preview' ? bubbleBgPreview : solidChatBg ? solidChatBg : undefined}
        />
      ) : null}
      {/*
        外层 w-full + justify-end/start：右侧消息靠右、左侧靠左。
        「翻译」按钮绝对定位到气泡旁侧（占用微信主题对侧头像槽空隙），
        禁止再从气泡 max-width 里扣 2.75rem，否则 char 侧会比自己侧明显更窄。
      */}
      <div
        className={`relative flex w-full max-w-full overflow-visible ${
          isSelf && !isQq2008Tail && !isDiscordTail ? 'justify-end' : 'justify-start'
        }`}
      >
        <div
          className={`relative min-w-0 max-w-full ${
            hasTranslation ? (isSelf ? 'mr-0' : 'ml-0') : ''
          }`}
        >
          <div
            className={`flex max-w-full flex-col ${
              translationOpen
                ? 'w-full items-stretch'
                : isSelf && !isQq2008Tail && !isDiscordTail
                  ? 'items-end'
                  : 'items-start'
            }`}
          >
            {variant === 'chat' ? (
              <div
                className={`relative max-w-full overflow-visible ${
                  translationOpen ? 'w-full' : 'inline-block'
                }`}
              >
                {isWechatTail && showTail ? (
                  <WechatBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
                ) : null}
                {isImessageTail && showTail ? (
                  <ImessageBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
                ) : null}
                <motion.div
                  ref={contentRef}
                  data-wx-bubble-content
                  className={`relative z-[1] max-w-full overflow-visible ${
                    translationOpen ? 'block w-full' : 'inline-block'
                  } ${bubblePadCls} ${leadingCls} select-none ${textCls} ${bubbleContentClassName}`}
                  style={{
                    ...bubbleSurfaceStyle,
                    ...chatBubbleTransformOrigin(isSelf, tailStyle),
                  }}
                  initial={runEnter ? bubbleEnterInitial : false}
                  animate={bubbleEnterAnimate}
                  transition={{
                    ...bubbleEnterTransition,
                    delay: bubbleEnterDelayS,
                  }}
                  whileTap={onBubbleLongPress ? { scale: 0.97, opacity: 0.92 } : undefined}
                  {...pressBind}
                >
                  {isLineTail && showTail ? (
                    <LineBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
                  ) : null}
                  {/* 图层：气泡底(face) < 边框 < 贴纸 < 文字 */}
                  {bubbleFaceStyle ? <BubbleFaceLayer style={bubbleFaceStyle} /> : null}
                  <BubbleFrameLayer frame={bubbleFrame} />
                  <BubbleEdgeStickers stickers={edgeStickers} />
                  {decoThemeStickersNode}
                  {isOtomeTail && otomeHeartPetals ? <OtomeHeartPetals /> : null}
                  <span data-wx-bubble-text="" className="relative z-[3]">
                    {bubbleInner}
                  </span>
                </motion.div>
                {showBubbleBadge ? (
                  <span data-wx-bubble-badge={isSelf ? 'self' : 'other'} aria-hidden>
                    {bubbleBadge!.text}
                  </span>
                ) : null}
              </div>
            ) : (
              <div
                className={`relative max-w-full overflow-visible ${
                  translationOpen ? 'w-full' : 'inline-block'
                }`}
              >
                {isWechatTail && showTail ? (
                  <WechatBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
                ) : null}
                {isImessageTail && showTail ? (
                  <ImessageBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
                ) : null}
                <div
                  ref={contentRef}
                  data-wx-bubble-content
                  className={`relative z-[1] max-w-full overflow-visible ${
                    translationOpen ? 'block w-full' : 'inline-block'
                  } ${bubblePadCls} ${leadingCls} select-none transition-[transform,opacity,background-color] duration-150 ease-out ${textCls} ${bubbleContentClassName}`}
                  style={bubbleSurfaceStyle}
                >
                  {isLineTail && showTail ? (
                    <LineBubbleTail isSelf={isSelf} bubbleColor={bubbleTailColor} />
                  ) : null}
                  {bubbleFaceStyle ? <BubbleFaceLayer style={bubbleFaceStyle} /> : null}
                  <BubbleFrameLayer frame={bubbleFrame} />
                  <BubbleEdgeStickers stickers={edgeStickers} />
                  {decoThemeStickersNode}
                  {isOtomeTail && otomeHeartPetals ? <OtomeHeartPetals /> : null}
                  <span data-wx-bubble-text="" className="relative z-[3]">
                    {bubbleInner}
                  </span>
                </div>
                {showBubbleBadge ? (
                  <span data-wx-bubble-badge={isSelf ? 'self' : 'other'} aria-hidden>
                    {bubbleBadge!.text}
                  </span>
                ) : null}
              </div>
            )}
            {translationPanel}
          </div>
          {translationToggleBtn && !isQq2008Tail && !isDiscordTail ? (
            <div
              className={`absolute z-[2] ${
                isMagazineTail ||
                isReceiptTail ||
                isSeoulTail ||
                isNokiaLcdTail ||
                isWinXpTail
                  ? isSelf
                    ? 'right-0 top-full mt-1'
                    : 'left-0 top-full mt-1'
                  : isOtomeTail ||
                      isY2kJellyTail ||
                      isPopComicTail ||
                      isDessertMenuTail ||
                      isSakuraStoryTail ||
      isPureBlackTail ||
                      isVaporTail ||
                      isPixelTail
                    ? isSelf
                      ? 'right-full top-0'
                      : 'left-full top-0'
                    : isSelf
                      ? 'right-full top-0 mr-1.5'
                      : 'left-full top-0 ml-1.5'
              }`}
              style={
                isOtomeTail || isVaporTail || isPixelTail
                  ? { [isSelf ? 'marginRight' : 'marginLeft']: 6 }
                  : undefined
              }
            >
              {translationToggleBtn}
            </div>
          ) : null}
        </div>
      </div>
      {variant === 'chat' && isSelf ? chatBubbleOverlay : null}
    </div>
  )

  const renderedBubble =
    variant === 'chat' && isTalkmakerTail && talkmakerTimeLabel ? (
      <div className={`flex max-w-full items-end gap-1 ${isSelf ? 'justify-end' : ''}`}>
        {isSelf ? <TalkmakerExternalTimestamp timeLabel={talkmakerTimeLabel} /> : null}
        {bubbleBlock}
        {!isSelf ? <TalkmakerExternalTimestamp timeLabel={talkmakerTimeLabel} /> : null}
      </div>
    ) : variant === 'chat' && isLineTail && lineTimeLabel ? (
      <div className={`flex max-w-full items-end gap-1 ${isSelf ? 'justify-end' : ''}`}>
        {isSelf ? (
          <LineExternalMeta
            timeLabel={lineTimeLabel}
            isSelf
            showReadReceipt={telegramShowReadChecks !== false}
          />
        ) : null}
        {bubbleBlock}
        {!isSelf ? <LineExternalMeta timeLabel={lineTimeLabel} isSelf={false} /> : null}
      </div>
    ) : (
      bubbleBlock
    )

  if (variant === 'chat' && isReceiptTail) {
    const timeLabel =
      typeof messageTimestampMs === 'number'
        ? formatLineExternalTime(messageTimestampMs)
        : '----'
    const leftName = isSelf
      ? 'YOU'
      : chatOtherSenderNickname?.trim() || 'ITEM'
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-3 ${rowClassName}`}
        style={{ paddingTop: 6, paddingBottom: 6 + (hasTranslation ? 18 : 0) }}
      >
        <div
          className={isSelf ? 'ml-auto' : 'mr-auto'}
          style={{ width: '100%', maxWidth: '100%', textAlign: isSelf ? 'right' : 'left' }}
        >
          <ReceiptLedgerRow left={leftName} right={timeLabel} align={isSelf ? 'right' : 'left'} />
          <div className={isSelf ? 'flex justify-end' : 'flex justify-start'}>
            <div className="relative min-w-0 max-w-full w-full">{renderedBubble}</div>
            {chatAccessory ? <div className="ml-2 shrink-0 self-end">{chatAccessory}</div> : null}
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isNokiaLcdTail) {
    return (
      <motion.div
        className={`w-full max-w-full shrink-0 overflow-visible px-2 ${rowClassName}`}
        style={{ paddingTop: 4, paddingBottom: 4 + (hasTranslation ? 18 : 0) }}
        initial={runEnter ? bubbleEnterInitial : undefined}
        animate={runEnter ? bubbleEnterAnimate : undefined}
        transition={
          runEnter
            ? { ...bubbleEnterTransition, delay: bubbleEnterDelayS }
            : undefined
        }
      >
        <div className={`flex max-w-full ${isSelf ? 'justify-end' : 'justify-start'}`}>
          <div className="relative min-w-0 max-w-[88%]">
            {renderedBubble}
            {chatAccessory ? (
              <div className={`mt-1 ${isSelf ? 'text-right' : 'text-left'}`}>{chatAccessory}</div>
            ) : null}
          </div>
        </div>
      </motion.div>
    )
  }

  if (variant === 'chat' && isWinXpTail) {
    const xpAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const xpAvatarPx = 46
    const xpAvatar =
      showAvatarVisual && !isSelf
        ? wrapAvatarEnter(
            xpAvatarSrc ? (
              <img
                src={xpAvatarSrc}
                alt=""
                width={xpAvatarPx}
                height={xpAvatarPx}
                className="shrink-0 object-cover"
                style={{
                  width: xpAvatarPx,
                  height: xpAvatarPx,
                  borderRadius: WIN_XP.radius,
                  ...winXpRaisedBorder({ borderWidth: 1 }),
                  background: WIN_XP.face,
                  boxSizing: 'border-box',
                }}
                aria-hidden
              />
            ) : (
              <div
                className="shrink-0"
                style={{
                  width: xpAvatarPx,
                  height: xpAvatarPx,
                  borderRadius: WIN_XP.radius,
                  ...winXpRaisedBorder({ borderWidth: 1 }),
                  background: WIN_XP.face,
                  boxSizing: 'border-box',
                }}
                aria-hidden
              />
            ),
          )
        : null
    return (
      <motion.div
        className={`flex w-full max-w-full shrink-0 items-end overflow-visible px-3 ${
          isSelf ? 'justify-end' : 'justify-start'
        } ${rowClassName}`}
        style={{
          paddingTop: 6,
          paddingBottom: 6 + (hasTranslation ? 20 : 0),
          fontFamily: WIN_XP.font,
          gap: 8,
        }}
        initial={runEnter ? bubbleEnterInitial : undefined}
        animate={runEnter ? bubbleEnterAnimate : undefined}
        transition={
          runEnter
            ? { ...bubbleEnterTransition, delay: bubbleEnterDelayS }
            : undefined
        }
      >
        {!isSelf
          ? xpAvatar ?? (reserveAvatarGutter ? <WeChatAvatarSizeGutter side="other" sizePx={xpAvatarPx} /> : null)
          : null}
        <div className="relative min-w-0 max-w-[78%]">
          {renderedBubble}
          {chatAccessory ? (
            <div className={`mt-1 ${isSelf ? 'text-right' : 'text-left'}`}>{chatAccessory}</div>
          ) : null}
        </div>
      </motion.div>
    )
  }

  if (variant === 'chat' && isDiscordTail) {
    const discordName = isSelf
      ? chatSelfSenderNickname?.trim() || '我'
      : chatOtherSenderNickname?.trim() || chatPeerDisplayName?.trim() || '对方'
    const discordTime =
      typeof messageTimestampMs === 'number'
        ? formatDiscordTimeLabel(messageTimestampMs)
        : formatDiscordTimeLabel()
    const isGroupHead = showAvatarColumn
    const avatarSrc = isSelf ? chatSelfAvatarUrl?.trim() : chatOtherAvatarUrl?.trim()
    const hoverTime =
      typeof messageTimestampMs === 'number'
        ? formatDiscordHoverTime(messageTimestampMs)
        : formatDiscordHoverTime()
    const translateToggle =
      hasTranslation && onTranslationToggle ? (
        <DiscordTranslateToggle
          open={translationOpen}
          onToggle={onTranslationToggle}
          night={discordNight}
        />
      ) : null
    return (
      <motion.div
        className={`group/discord-msg w-full max-w-full shrink-0 overflow-visible ${rowClassName}`}
        style={{
          paddingTop: isGroupHead || replyPreview ? 16 : 2,
          paddingBottom: 2,
          paddingLeft: 16,
          paddingRight: 16,
          fontFamily: discordPal.font,
          background: bubbleSelected ? discordPal.rowHover : 'transparent',
        }}
        initial={runEnter ? bubbleEnterInitial : undefined}
        animate={runEnter ? bubbleEnterAnimate : undefined}
        transition={
          runEnter
            ? { ...bubbleEnterTransition, delay: bubbleEnterDelayS }
            : undefined
        }
        onMouseEnter={(e) => {
          if (!bubbleSelected) e.currentTarget.style.background = discordPal.rowHover
        }}
        onMouseLeave={(e) => {
          if (!bubbleSelected) e.currentTarget.style.background = 'transparent'
        }}
      >
        {replyPreview ? (
          <DiscordQuoteBlock
            senderName={replyPreview.senderName}
            content={replyPreview.content}
            senderAvatarUrl={replyPreview.senderAvatarUrl}
            onClick={replyPreview.onClick}
            night={discordNight}
          />
        ) : null}
        <div className="flex w-full min-w-0 items-start gap-3">
          <div className="relative flex w-10 shrink-0 justify-center" style={{ minHeight: isGroupHead ? 40 : 0 }}>
            {isGroupHead ? (
              avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt=""
                  width={discordPal.avatar}
                  height={discordPal.avatar}
                  className="object-cover"
                  style={{
                    width: discordPal.avatar,
                    height: discordPal.avatar,
                    borderRadius: 999,
                    background: discordPal.surface,
                  }}
                  aria-hidden
                />
              ) : (
                <div
                  style={{
                    width: discordPal.avatar,
                    height: discordPal.avatar,
                    borderRadius: 999,
                    background: discordPal.surface,
                  }}
                  aria-hidden
                />
              )
            ) : (
              <span
                className="hidden text-center group-hover/discord-msg:block"
                style={discordFontStyle(
                  {
                    fontSize: 10,
                    color: discordPal.muted,
                    fontFamily: discordPal.mono,
                    lineHeight: '22px',
                  },
                  discordNight,
                )}
              >
                {hoverTime}
              </span>
            )}
          </div>
          <div className="relative min-w-0 flex-1 text-left">
            {isGroupHead ? (
              <DiscordMsgMeta
                senderName={discordName}
                timeLabel={discordTime}
                isSelf={isSelf}
                trailing={translateToggle ?? undefined}
                night={discordNight}
              />
            ) : null}
            <div className="relative min-w-0 max-w-full">
              {renderedBubble}
              {!isGroupHead && translateToggle ? (
                <div className="mt-0.5 flex justify-start opacity-90">{translateToggle}</div>
              ) : null}
              <DiscordReactionPills
                reactions={messageReactions}
                selfId={reactionSelfId}
                onToggle={onToggleReaction}
                night={discordNight}
              />
              {chatAccessory ? <div className="mt-1 text-left">{chatAccessory}</div> : null}
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  if (variant === 'chat' && isQq2008Tail) {
    const qqName = isSelf
      ? chatSelfSenderNickname?.trim() || '我'
      : chatOtherSenderNickname?.trim() || chatPeerDisplayName?.trim() || '对方'
    const qqTime =
      typeof messageTimestampMs === 'number'
        ? formatQq2008TimeLabel(messageTimestampMs)
        : formatQq2008TimeLabel()
    return (
      <motion.div
        className={`w-full max-w-full shrink-0 overflow-visible px-1 ${rowClassName}`}
        style={{
          paddingTop: 10,
          paddingBottom: 4,
          fontFamily: QQ_2008.font,
        }}
        initial={runEnter ? bubbleEnterInitial : undefined}
        animate={runEnter ? bubbleEnterAnimate : undefined}
        transition={
          runEnter
            ? { ...bubbleEnterTransition, delay: bubbleEnterDelayS }
            : undefined
        }
      >
        <Qq2008MsgMeta
          senderName={qqName}
          timeLabel={qqTime}
          isSelf={isSelf}
          trailing={
            hasTranslation && onTranslationToggle ? (
              <Qq2008TranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
            ) : undefined
          }
        />
        <div className="relative min-w-0 max-w-full pl-0.5 text-left">
          {renderedBubble}
          {chatAccessory ? <div className="mt-1 text-left">{chatAccessory}</div> : null}
        </div>
      </motion.div>
    )
  }

  if (variant === 'chat' && isSeoulTail) {
    const seoulAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const seoulAvatarPx = 48
    const body = (
      <div
        className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
      >
        {showAvatarVisual && !isSelf ? (
          wrapAvatarEnter(
            seoulAvatarSrc ? (
              <img
                src={seoulAvatarSrc}
                alt=""
                width={seoulAvatarPx}
                height={seoulAvatarPx}
                className="shrink-0 object-cover"
                style={{
                  width: seoulAvatarPx,
                  height: seoulAvatarPx,
                  borderRadius: SEOUL.radius,
                  background: SEOUL.selfBubble,
                }}
                aria-hidden
              />
            ) : (
              <div
                className="shrink-0"
                style={{
                  width: seoulAvatarPx,
                  height: seoulAvatarPx,
                  borderRadius: SEOUL.radius,
                  background: SEOUL.fog,
                }}
                aria-hidden
              />
            ),
          )
        ) : !isSelf && reserveAvatarGutter ? (
          decorativeAvatarGutter(seoulAvatarPx)
        ) : null}
        <div
          className="min-w-0"
          style={{
            width: 'fit-content',
            maxWidth: isSelf ? '78%' : '82%',
            textAlign: isSelf ? 'right' : 'left',
          }}
        >
          {seoulMeta}
          {wrapBubbleWithReadFoot(renderedBubble, 'READ', { color: SEOUL.muted, letterSpacing: '0.08em' })}
        </div>
        {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
      </div>
    )
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: SEOUL.msgGap / 2,
          paddingBottom: SEOUL.msgGap / 2 + (hasTranslation ? 20 : 0),
        }}
      >
        {seoulAccentRail && !isSelf ? <SeoulAccentRail>{body}</SeoulAccentRail> : body}
      </div>
    )
  }

  if (variant === 'chat' && isOtomeTail) {
    const otomeAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const avatarPx = OTOME.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 8,
          paddingBottom: 8 + (hasTranslation ? 22 : 0),
          fontFamily: OTOME.font,
        }}
      >
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual && !isSelf ? (
            wrapAvatarEnter(
              otomeAvatarSrc ? (
                <img
                  src={otomeAvatarSrc}
                  alt=""
                  width={avatarPx}
                  height={avatarPx}
                  className="shrink-0 object-cover"
                  style={{
                    width: avatarPx,
                    height: avatarPx,
                    borderRadius: 999,
                    border: `1px solid ${OTOME.accent}`,
                    boxSizing: 'border-box',
                    background: OTOME.softPink,
                  }}
                  aria-hidden
                />
              ) : (
                <div
                  className="shrink-0"
                  style={{
                    width: avatarPx,
                    height: avatarPx,
                    borderRadius: 999,
                    border: `1px solid ${OTOME.accent}`,
                    boxSizing: 'border-box',
                    background: OTOME.softPink,
                  }}
                  aria-hidden
                />
              ),
            )
          ) : !isSelf && reserveAvatarGutter ? (
          decorativeAvatarGutter(avatarPx)
        ) : null}
          <div
            className="min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {otomeMeta}
            {wrapBubbleWithReadFoot(renderedBubble, '已读', { color: OTOME.accent })}
          </div>
          {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isY2kJellyTail) {
    const y2kAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const avatarPx = Y2K_JELLY.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: Y2K_JELLY.font,
        }}
      >
        {y2kJellyMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{y2kJellyMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual && !isSelf ? (
            wrapAvatarEnter(<Y2kJellyAvatarDecor src={y2kAvatarSrc || undefined} size={avatarPx} />)
          ) : !isSelf && reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(renderedBubble, '♥', { color: Y2K_JELLY.pink, fontSize: 12 })}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isSummerPoolTail) {
    const poolAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const avatarPx = SUMMER_POOL.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: SUMMER_POOL.font,
        }}
      >
        {summerPoolMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{summerPoolMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual && !isSelf ? (
            wrapAvatarEnter(
              <SummerPoolAvatarDecor src={poolAvatarSrc || undefined} size={avatarPx} />,
            )
          ) : !isSelf && reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(
              <div className="relative">
                {renderedBubble}
                <span
                  className="pointer-events-none absolute left-1/2 top-full -mt-1 h-5 w-5 -translate-x-1/2 rounded-full border border-white/50"
                  aria-hidden
                  style={{
                    animation: `wxSummerPoolEnterRipple ${SUMMER_POOL.enterMs}ms ${SUMMER_POOL.spring} both`,
                  }}
                />
              </div>,
              '已读',
              { color: SUMMER_POOL.primary },
            )}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isMorandiFogTail) {
    const fogAvatarSrc = isSelf ? selfChatAvatarSrc?.trim() : otherChatAvatarSrc?.trim()
    const avatarPx = MORANDI_FOG.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: MORANDI_FOG.font,
        }}
      >
        {morandiFogMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{morandiFogMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              <MorandiFogAvatarDecor src={fogAvatarSrc || undefined} size={avatarPx} />,
            )
          ) : reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(renderedBubble, '已读', { color: MORANDI_FOG.muted })}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isPopComicTail) {
    const popAvatarSrc = isSelf ? selfChatAvatarSrc?.trim() : otherChatAvatarSrc?.trim()
    const avatarPx = POP_COMIC.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: POP_COMIC.font,
        }}
      >
        {popComicMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{popComicMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              <PopComicAvatarDecor
                src={popAvatarSrc || undefined}
                size={avatarPx}
                badge={isSelf ? 'POW!' : 'BAM!'}
              />,
            )
          ) : reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(
              <>
                {renderedBubble}
                {runEnter ? <PopComicPowBurst show /> : null}
              </>,
              'OK!',
              { color: POP_COMIC.ink, fontWeight: 900, textTransform: 'uppercase' },
            )}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isDessertMenuTail) {
    const dessertAvatarSrc = isSelf ? selfChatAvatarSrc?.trim() : otherChatAvatarSrc?.trim()
    const avatarPx = DESSERT_MENU.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: DESSERT_MENU.font,
        }}
      >
        {dessertMenuMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{dessertMenuMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              <DessertMenuAvatarDecor
                src={dessertAvatarSrc || undefined}
                size={avatarPx}
                showTodayTag={bubbleCluster === 'single' || bubbleCluster === 'first'}
              />,
            )
          ) : reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(
              <div className="relative">
                {renderedBubble}
                {!isSelf ? <DessertMenuFrostingWave /> : null}
              </div>,
              '已读',
              { color: DESSERT_MENU.matcha },
            )}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isPureBlackTail) {
    const pureBlackAvatarSrc = isSelf ? selfChatAvatarSrc?.trim() : otherChatAvatarSrc?.trim()
    const avatarPx = PURE_BLACK.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: PURE_BLACK.font,
        }}
      >
        {pureBlackMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{pureBlackMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              <PureBlackAvatarDecor src={pureBlackAvatarSrc || undefined} size={avatarPx} />,
            )
          ) : reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(
              <div className="relative">{renderedBubble}</div>,
              'READ',
              { color: PURE_BLACK.muted, letterSpacing: '0.12em', textTransform: 'uppercase' },
            )}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isSakuraStoryTail) {
    const sakuraAvatarSrc = isSelf ? selfChatAvatarSrc?.trim() : otherChatAvatarSrc?.trim()
    const avatarPx = SAKURA_STORY.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 4,
          paddingBottom: 4 + (hasTranslation ? 18 : 0),
          fontFamily: SAKURA_STORY.font,
        }}
      >
        {sakuraStoryMeta ? (
          <div className={`mb-0.5 ${isSelf ? 'flex justify-end' : ''}`}>{sakuraStoryMeta}</div>
        ) : null}
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              <SakuraStoryAvatarDecor src={sakuraAvatarSrc || undefined} size={avatarPx} />,
            )
          ) : reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {wrapBubbleWithReadFoot(renderedBubble, '已读', { color: SAKURA_STORY.accent })}
          </div>
          {chatAccessory ? <div className="shrink-0 self-start">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isVaporTail) {
    const vaporAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const vaporAvatarPx = VAPOR.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-4 ${rowClassName}`}
        style={{
          paddingTop: 8,
          paddingBottom: 8 + (hasTranslation ? 22 : 0),
          fontFamily: VAPOR.font,
        }}
      >
        <div
          className={`flex max-w-full gap-2.5 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-start`}
        >
          {showAvatarVisual && !isSelf ? (
            wrapAvatarEnter(
              vaporAvatarSrc ? (
                <img
                  src={vaporAvatarSrc}
                  alt=""
                  width={vaporAvatarPx}
                  height={vaporAvatarPx}
                  className="shrink-0 object-cover"
                  style={{
                    width: vaporAvatarPx,
                    height: vaporAvatarPx,
                    borderRadius: VAPOR.radius,
                    border: `1px solid ${VAPOR.cyan}`,
                    boxSizing: 'border-box',
                    background: VAPOR.page,
                    boxShadow: VAPOR.glowCyanSoft,
                  }}
                  aria-hidden
                />
              ) : (
                <div
                  className="shrink-0"
                  style={{
                    width: vaporAvatarPx,
                    height: vaporAvatarPx,
                    borderRadius: VAPOR.radius,
                    border: `1px solid ${VAPOR.cyan}`,
                    boxSizing: 'border-box',
                    background: VAPOR.page,
                    boxShadow: VAPOR.glowCyanSoft,
                  }}
                  aria-hidden
                />
              ),
            )
          ) : !isSelf && reserveAvatarGutter ? (
          decorativeAvatarGutter(vaporAvatarPx)
        ) : null}
          <div
            className="min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {vaporMeta}
            {wrapBubbleWithReadFoot(renderedBubble, 'SEEN', { color: VAPOR.cyan, letterSpacing: '0.08em' })}
          </div>
          {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isPixelTail) {
    const pixelAvatarSrc = !isSelf ? otherChatAvatarSrc?.trim() : ''
    const pixelAvatarPx = PIXEL.avatar
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-3 ${rowClassName}`}
        style={{ paddingTop: 8, paddingBottom: 8 + (hasTranslation ? 20 : 0) }}
      >
        <div
          className={`flex max-w-full gap-2 ${isSelf ? 'flex-row-reverse' : 'flex-row'} items-end`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              pixelAvatarSrc ? (
                <img
                  src={pixelAvatarSrc}
                  alt=""
                  width={pixelAvatarPx}
                  height={pixelAvatarPx}
                  className="shrink-0 object-cover"
                  style={{
                    width: pixelAvatarPx,
                    height: pixelAvatarPx,
                    borderRadius: 0,
                    imageRendering: 'pixelated',
                    border: `2px solid ${PIXEL.mint}`,
                    background: PIXEL.chrome,
                  }}
                  aria-hidden
                />
              ) : (
                <div
                  className="shrink-0"
                  style={{
                    width: pixelAvatarPx,
                    height: pixelAvatarPx,
                    borderRadius: 0,
                    border: `2px solid ${PIXEL.mint}`,
                    background: PIXEL.chrome,
                  }}
                  aria-hidden
                />
              ),
            )
          ) : reserveAvatarGutter ? (
          decorativeAvatarGutter(pixelAvatarPx)
        ) : null}
          <div
            className="min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {pixelMeta}
            {wrapBubbleWithReadFoot(renderedBubble, 'READ', { color: PIXEL.muted, letterSpacing: '0.06em' })}
          </div>
          {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }

  if (variant === 'chat' && isMagazineTail) {
    return (
      <div
        className={`w-full max-w-full shrink-0 overflow-visible px-6 ${rowClassName}`}
        style={{
          paddingTop: MAGAZINE.msgGap / 2,
          paddingBottom: MAGAZINE.msgGap / 2 + (hasTranslation ? 22 : 0),
        }}
      >
        <div
          className={isSelf ? 'ml-auto' : 'mr-auto'}
          style={{
            width: 'fit-content',
            maxWidth: isSelf ? `${100 - MAGAZINE.selfIndentPct}%` : '100%',
            textAlign: isSelf ? 'right' : 'left',
          }}
        >
          {magazineMeta}
          <div className={isSelf ? 'flex justify-end' : 'flex justify-start'}>
            {wrapBubbleWithReadFoot(
              <div
                className="relative min-w-0 max-w-full"
                style={{ textAlign: isSelf ? 'right' : 'left' }}
              >
                {renderedBubble}
              </div>,
              'READ',
              { color: MAGAZINE.muted, letterSpacing: '0.08em' },
            )}
            {chatAccessory ? <div className="ml-2 shrink-0 self-end">{chatAccessory}</div> : null}
          </div>
        </div>
        <div
          className="mt-3 w-full"
          style={{ height: 1, background: MAGAZINE.rule }}
          aria-hidden
        />
      </div>
    )
  }

  if (variant === 'chat') {
    if (!isSelf) {
      const otherRowInsetStyle: CSSProperties = wechatDualAvatarLayout
        ? { marginLeft: 24, marginRight: 24 + wechatOppositeGutterPx }
        : { marginLeft: 24, marginRight: 24 }
      return (
        <div className={`flex w-full max-w-full shrink-0 justify-start overflow-visible ${rowClassName}`}>
          {!showAvatar && !multiSelectAvatar ? (
            <div className="w-fit" style={{ ...otherRowInsetStyle, ...bubbleWidthCap }}>
              {renderedBubble}
            </div>
          ) : showAvatarVisual || multiSelectAvatar ? (
            <div
              className={`flex min-w-0 max-w-full flex-1 flex-row gap-[12px] overflow-x-visible ${
                !multiSelectAvatar && (chatOtherSenderNickname?.trim() || (rankBeside && chatOtherAvatarRankBadge))
                  ? 'items-start'
                  : rowAlign
              }`}
              style={{ ...otherRowInsetStyle, ...bubbleWidthCap }}
            >
              {composeMultiSelectLeading(
                multiSelectAvatar,
                wrapAvatarEnter(
                  rankBeside || !chatOtherAvatarRankBadge ? (
                <WeChatAvatarChromeWrap side="other" sizePx={avatarPx}>
                {otherChatAvatarSrc ? (
                  <img
                    src={otherChatAvatarSrc}
                    alt=""
                    width={avatarPx}
                    height={avatarPx}
                    className={`shrink-0 object-cover ${avatarMotionCls}`}
                    style={{
                      width: avatarPx,
                      height: avatarPx,
                      borderRadius: `${avatarRadiusPx}px`,
                      border: avatarBorder,
                    }}
                    onClick={onOtherAvatarClick}
                    aria-hidden
                  />
                ) : (
                  <div
                    className={`shrink-0 ${avatarMotionCls}`}
                    style={{
                      width: avatarPx,
                      height: avatarPx,
                      borderRadius: `${avatarRadiusPx}px`,
                      background: 'rgba(0,0,0,0.06)',
                      border: avatarBorder,
                    }}
                    onClick={onOtherAvatarClick}
                    aria-hidden
                  />
                )}
                </WeChatAvatarChromeWrap>
              ) : (
                <ChatGroupSpeakerRankOnAvatar chromeSide="other" rankBadge={chatOtherAvatarRankBadge}>
                  {otherChatAvatarSrc ? (
                    <img
                      src={otherChatAvatarSrc}
                      alt=""
                      width={avatarPx}
                      height={avatarPx}
                      className={`shrink-0 object-cover ${avatarMotionCls}`}
                      style={{
                        width: avatarPx,
                        height: avatarPx,
                        borderRadius: `${avatarRadiusPx}px`,
                        border: avatarBorder,
                      }}
                      onClick={onOtherAvatarClick}
                      aria-hidden
                    />
                  ) : (
                    <div
                      className={`shrink-0 ${avatarMotionCls}`}
                      style={{
                        width: avatarPx,
                        height: avatarPx,
                        borderRadius: `${avatarRadiusPx}px`,
                        background: 'rgba(0,0,0,0.06)',
                        border: avatarBorder,
                      }}
                      onClick={onOtherAvatarClick}
                      aria-hidden
                    />
                  )}
                </ChatGroupSpeakerRankOnAvatar>
              ),
                ),
              showAvatarColumn,
              avatarPx,
              )}
              <div className="flex min-w-0 max-w-full flex-1 flex-col items-start gap-[3px] overflow-x-visible">
                {!multiSelectAvatar && rankBeside ? (
                  <ChatGroupSenderNicknameWithRank nickname={chatOtherSenderNickname} rankBadge={chatOtherAvatarRankBadge ?? null} />
                ) : !multiSelectAvatar && chatOtherSenderNickname?.trim() ? (
                  <span
                    className={`max-w-[min(200px,calc(100vw-24px-24px-40px-12px))] truncate leading-snug ${
                      isExternalMetaTail ? 'text-xs text-gray-700' : 'text-[11px]'
                    }`}
                    style={{ color: isExternalMetaTail ? '#555555' : 'var(--wx-text-muted, #888)' }}
                  >
                    {chatOtherSenderNickname.trim()}
                  </span>
                ) : null}
                <div className="flex max-w-full items-end gap-[4px]">
                  {renderedBubble}
                  {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
                </div>
              </div>
            </div>
          ) : reserveAvatarGutter ? (
            <div
              className={`flex min-w-0 max-w-full flex-1 flex-row ${rowAlign} gap-[12px] overflow-x-visible`}
              style={{ ...otherRowInsetStyle, ...bubbleWidthCap }}
            >
              {composeMultiSelectLeading(
                multiSelectAvatar,
                rankBeside || !chatOtherAvatarRankBadge ? (
                  <WeChatAvatarSizeGutter side="other" sizePx={avatarPx} />
                ) : (
                  <ChatGroupSpeakerRankOnAvatar chromeSide="other" rankBadge={chatOtherAvatarRankBadge}>
                    <div className="shrink-0" style={{ width: avatarPx, height: avatarPx }} aria-hidden />
                  </ChatGroupSpeakerRankOnAvatar>
                ),
              showAvatarColumn,
              avatarPx,
              )}
              <div className="flex min-w-0 max-w-full flex-1 flex-col items-start gap-[3px] overflow-x-visible">
                {!multiSelectAvatar && rankBeside ? (
                  <ChatGroupSenderNicknameWithRank nickname={chatOtherSenderNickname} rankBadge={chatOtherAvatarRankBadge ?? null} />
                ) : null}
                <div className="flex max-w-full items-end gap-[4px]">
                  {renderedBubble}
                  {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
                </div>
              </div>
            </div>
          ) : (
            <div
              className="flex w-fit items-end gap-[4px]"
              style={{ ...otherRowInsetStyle, ...bubbleWidthCap }}
            >
              {renderedBubble}
              {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
            </div>
          )}
        </div>
      )
    }

    if (isExternalMetaTail) {
      return (
        <div
          className={`flex w-full max-w-full shrink-0 items-end justify-end gap-[4px] overflow-visible px-4 ${rowClassName}`}
        >
          {chatAccessory}
          <div className="w-fit" style={bubbleWidthCap}>{renderedBubble}</div>
        </div>
      )
    }

    /**
     * 右侧与左侧完全镜像：同一套 margin + flex-1 列宽，
     * 避免旧版 w-fit 组导致左右 max-width 解析不一致。
     */
    const selfRowInsetStyle: CSSProperties = wechatDualAvatarLayout
      ? { marginLeft: 24 + wechatOppositeGutterPx, marginRight: 24 }
      : { marginLeft: 24, marginRight: 24 }

    return (
      <div
        className={`flex w-full max-w-full shrink-0 justify-end overflow-visible ${rowClassName}`}
      >
        {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
        {!showAvatar && !multiSelectAvatar ? (
          <div className="w-fit" style={{ ...selfRowInsetStyle, ...bubbleWidthCap }}>
            {bubbleBlock}
          </div>
        ) : showAvatarVisual || multiSelectAvatar ? (
          <div
            className={`flex min-w-0 max-w-full flex-1 flex-row-reverse gap-[12px] overflow-x-visible ${rowAlign}`}
            style={{ ...selfRowInsetStyle, ...bubbleWidthCap }}
          >
            {composeMultiSelectLeading(
              multiSelectAvatar,
              wrapAvatarEnter(
                rankBeside || !chatSelfAvatarRankBadge ? (
                <WeChatAvatarChromeWrap side="self" sizePx={avatarPx}>
                  {selfChatAvatarSrc ? (
                    <img
                      src={selfChatAvatarSrc}
                      alt=""
                      width={avatarPx}
                      height={avatarPx}
                      className="shrink-0 object-cover"
                      style={{
                        width: avatarPx,
                        height: avatarPx,
                        borderRadius: `${avatarRadiusPx}px`,
                        border: avatarBorder,
                      }}
                      aria-hidden
                    />
                  ) : (
                    <div
                      className="shrink-0"
                      style={{
                        width: avatarPx,
                        height: avatarPx,
                        borderRadius: `${avatarRadiusPx}px`,
                        background: 'rgba(0,0,0,0.04)',
                      }}
                      aria-hidden
                    />
                  )}
                </WeChatAvatarChromeWrap>
              ) : (
                <ChatGroupSpeakerRankOnAvatar chromeSide="self" rankBadge={chatSelfAvatarRankBadge}>
                  {selfChatAvatarSrc ? (
                    <img
                      src={selfChatAvatarSrc}
                      alt=""
                      width={avatarPx}
                      height={avatarPx}
                      className="shrink-0 object-cover"
                      style={{
                        width: avatarPx,
                        height: avatarPx,
                        borderRadius: `${avatarRadiusPx}px`,
                        border: avatarBorder,
                      }}
                      aria-hidden
                    />
                  ) : (
                    <div
                      className="shrink-0"
                      style={{
                        width: avatarPx,
                        height: avatarPx,
                        borderRadius: `${avatarRadiusPx}px`,
                        background: 'rgba(0,0,0,0.04)',
                      }}
                      aria-hidden
                    />
                  )}
                </ChatGroupSpeakerRankOnAvatar>
              ),
              ),
              showAvatarColumn,
              avatarPx,
            )}
            <div className="flex min-w-0 max-w-full flex-1 flex-col items-end gap-[3px] overflow-x-visible">
              {renderedBubble}
            </div>
          </div>
        ) : reserveAvatarGutter ? (
          <div
            className={`flex min-w-0 max-w-full flex-1 flex-row-reverse gap-[12px] overflow-x-visible ${rowAlign}`}
            style={{ ...selfRowInsetStyle, ...bubbleWidthCap }}
          >
            {composeMultiSelectLeading(
              multiSelectAvatar,
              rankBeside || !chatSelfAvatarRankBadge ? (
                <WeChatAvatarSizeGutter side="self" sizePx={avatarPx} />
              ) : (
                <ChatGroupSpeakerRankOnAvatar chromeSide="self" rankBadge={chatSelfAvatarRankBadge}>
                  <div className="shrink-0" style={{ width: avatarPx, height: avatarPx }} aria-hidden />
                </ChatGroupSpeakerRankOnAvatar>
              ),
              showAvatarColumn,
              avatarPx,
            )}
            <div className="flex min-w-0 max-w-full flex-1 flex-col items-end gap-[3px] overflow-x-visible">
              {renderedBubble}
            </div>
          </div>
        ) : (
          <div className="w-fit" style={{ ...selfRowInsetStyle, ...bubbleWidthCap }}>
            {bubbleBlock}
          </div>
        )}
      </div>
    )
  }

  /* ---------- preview：与聊天室同一套边距、对侧头像槽、百分比限宽 ---------- */
  const previewInsetStyle: CSSProperties = isSelf
    ? wechatDualAvatarLayout
      ? { marginLeft: 24 + wechatOppositeGutterPx, marginRight: 24, ...bubbleWidthCap }
      : { marginLeft: 24, marginRight: 24, ...bubbleWidthCap }
    : wechatDualAvatarLayout
      ? { marginLeft: 24, marginRight: 24 + wechatOppositeGutterPx, ...bubbleWidthCap }
      : { marginLeft: 24, marginRight: 24, ...bubbleWidthCap }
  const previewAvatarNode = showAvatarVisual ? (
    <WeChatAvatarChromeWrap side={isSelf ? 'self' : 'other'} sizePx={avatarPx}>
      <div
        className="shrink-0"
        style={{
          width: avatarPx,
          height: avatarPx,
          borderRadius: `${avatarRadiusPx}px`,
          background: isSelf ? 'rgba(0,0,0,0.04)' : 'rgba(0,0,0,0.06)',
        }}
        aria-hidden
      />
    </WeChatAvatarChromeWrap>
  ) : reserveAvatarGutter ? (
    <WeChatAvatarSizeGutter side={isSelf ? 'self' : 'other'} sizePx={avatarPx} />
  ) : null

  return (
    <div
      className={`flex w-full max-w-full shrink-0 overflow-x-hidden ${isSelf ? 'justify-end' : 'justify-start'} ${rowClassName}`}
    >
      {!showAvatar && !reserveAvatarGutter ? (
        <div className="w-fit" style={previewInsetStyle}>
          {bubbleBlock}
        </div>
      ) : (
        <div
          className={`flex min-w-0 max-w-full flex-1 gap-[12px] overflow-x-hidden ${rowAlign} ${
            isSelf ? 'flex-row-reverse' : 'flex-row'
          }`}
          style={previewInsetStyle}
        >
          {previewAvatarNode}
          <div className={`flex min-w-0 max-w-full flex-1 flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
            {bubbleBlock}
          </div>
        </div>
      )}
    </div>
  )
}
