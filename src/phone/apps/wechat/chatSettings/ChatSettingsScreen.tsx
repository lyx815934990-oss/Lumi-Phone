import { ArrowLeft, ChevronDown, ChevronRight, Phone, Plus } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { ImageCropperModal } from '../../../components/ImageCropperModal'
import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import { phoneNumStyle } from '../../../types'
import type {
  ChatConversationSettingsRow,
  CharacterBusySettingsRow,
  CharacterNotificationSettingsRow,
  WeChatGlobalSettingsRow,
} from '../newFriendsPersona/types'
import {
  displayRoundTriggerPercent,
  isCharacterImageSendSupported,
  isRoundTriggerCustomized,
  VOICE_PROTOCOL_DEFAULT_ROUND_TRIGGER_PERCENT,
} from '../wechatMediaSendFrequency'
import { CommitOnReleaseRangeInput } from './CommitOnReleaseRangeInput'
import {
  ONLINE_ACTION_NARRATION_COUNT_LIMIT_MAX,
  ONLINE_ACTION_NARRATION_COUNT_LIMIT_MIN,
  ONLINE_ACTION_NARRATION_DEFAULT_COUNT_MAX,
  ONLINE_ACTION_NARRATION_DEFAULT_COUNT_MIN,
  clampOnlineActionNarrationCount,
  formatOnlineActionNarrationCountRangeLabel,
  isOnlineActionNarrationCountRangeCustomized,
  parseStoredOnlineActionNarrationCountRange,
} from '../onlineActionNarration'
import {
  REPLY_BUBBLE_DEFAULT_COUNT_MAX,
  REPLY_BUBBLE_DEFAULT_COUNT_MIN,
  clampReplyBubbleCount,
  formatReplyBubbleCountRangeLabel,
  isReplyBubbleCountEnabled,
  parseStoredReplyBubbleCountRange,
} from '../replyBubbleCount'
import { resolveProactiveMessageIntervalSeconds, hasProactiveMessageScheduleSaved } from '../proactivePrivateMessageTypes'
import {
  MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS,
  MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS_MAX,
  resolveRecentPrivateInjectAiRounds,
  resolveRecentPrivateInjectMaxContextTokens,
  resolveRecentPrivateInjectMode,
  privateInjectCharCapFromMaxContextTokens,
} from '../wechatMemoryPromptBlocks'
import {
  clampDatingMaxContextTokens,
  DATING_AI_DEFAULT_CONTEXT_TOKENS,
  DATING_AI_MAX_CONTEXT_TOKENS,
  DATING_AI_MIN_CONTEXT_TOKENS,
} from '../dating/types'
import {
  drawProactiveVariableIntervalSeconds,
  formatProactiveVariableIntervalRangeLabel,
  formatProactiveVariableIdleRangeLabel,
  isProactiveVariableIntervalEnabled,
  resolveCharacterExplicitBusyForProactive,
  resolveProactiveVariableIdleBounds,
} from '../proactiveVariableInterval'
import {
  isLifeLedgerInlineSyncEnabled,
  setLifeLedgerInlineSyncEnabled,
  LIFE_LEDGER_INLINE_SYNC_CHANGED_EVENT,
} from '../lifeMutable/inlineSync'
import { ProactiveMessageIntervalControl } from './ProactiveMessageIntervalControl'
import {
  ProactiveMessageVariableIntervalControl,
  resolveSavedProactiveVariableIdleBounds,
} from './ProactiveMessageVariableIntervalControl'
import {
  ChatImageGenSettingsScreen,
  summarizeChatImageGenSettings,
  type ChatImageGenSettingsPatch,
} from './ChatImageGenSettingsScreen'
import {
  ChatReplyLanguageSettingsBlock,
  summarizeChatReplyLanguageSettingsRow,
} from './ChatReplyLanguageSettingsBlock'
import { personaDb } from '../newFriendsPersona/idb'
import {
  appendPrivateChatBlockSystemNote,
  formatWechatPeerBlockedSystemNote,
  formatWechatPeerUnblockedSystemNote,
  formatWechatUserBlockedSystemNote,
  formatWechatUserUnblockedSystemNote,
} from '../wechatBlock'
import {
  listMutualFriendPeersForCharacter,
  loadMutualFriendLinkedMode,
  saveMutualFriendLinkedMode,
} from '../mutualFriend'
import {
  loadShowChatPresenceDot,
  saveShowChatPresenceDot,
} from '../chatRoom/chatPresenceDotStorage'
import {
  loadPeerPresenceAutoUpdate,
  savePeerPresenceAutoUpdate,
} from '../chatRoom/peerPresenceThoughtStorage'
import { resolvePrivateChatNetworkRootId } from '../privateChatNetworkNpcPronoun'
import { LinkedChatModeHelpButton } from './LinkedChatModeHelp'
import { ChatFindChatHistoryScreen } from './ChatFindChatHistoryScreen'
import {
  ChatEmojiProbabilitySettingsScreen,
  summarizeEmojiProbabilitySettings,
  type ChatEmojiProbabilityPatch,
} from './ChatEmojiProbabilitySettingsScreen'
import { CreateGroupPickContactsSheet, type CreateGroupContactPick } from '../group/CreateGroupPickContactsSheet'
import { ChatBackgroundPresetGrid } from './ChatBackgroundPresetGrid'
import {
  CHAT_BACKGROUND_BLUR_MAX,
  clampChatBackgroundBlur,
} from '../wechatDefaultChatBackgrounds'
import { resolvePublicImageUrl } from '../../../../publicAssetUrl'
import {
  compressAvatarDataUrl,
  MAX_AVATAR_DATA_URL_LEN,
  MAX_CHAT_BG_DATA_URL_LEN,
} from '../avatarCompress'
import { resolveWechatAppAvatar } from '../../../../components/discoverListen/listenTogetherUserAvatarPreference'
import { WxSwitch } from '../../../components/WxSwitch'
import {
  RECEIPT,
  ReceiptChevron,
  ReceiptOnOffToggle,
  ReceiptSectionTitle,
  ReceiptSegmented,
  isReceiptPresetActive,
  receiptFontStyle,
  receiptMetaStyle,
} from '../wechatBubbleReceiptUi'
import {
  PIXEL,
  PixelChevron,
  PixelFontFaces,
  PixelOnOffToggle,
  PixelSectionTitle,
  PixelSegmented,
  isPixelPresetActive,
  pixelFontStyle,
} from '../wechatBubblePixelUi'
import {
  SEOUL,
  SeoulChevron,
  SeoulOnOffToggle,
  SeoulSectionTitle,
  SeoulSegmented,
  isSeoulPresetActive,
  seoulFontStyle,
  seoulLabelStyle,
} from '../wechatBubbleSeoulUi'
import {
  MAGAZINE,
  MagazineChevron,
  MagazineOnOffToggle,
  MagazineSectionTitle,
  MagazineSegmented,
  isMagazinePresetActive,
  magazineBodyStyle,
  magazineCaptionStyle,
} from '../wechatBubbleMagazineUi'
import {
  OTOME,
  OtomeChevron,
  OtomeFontFaces,
  OtomeOnOffToggle,
  OtomeSectionTitle,
  OtomeSegmented,
  isOtomePresetActive,
  otomeBgGradient,
  otomeFontStyle,
  otomeMetaStyle,
} from '../wechatBubbleOtomeUi'
import {
  Y2K_JELLY,
  Y2kJellyChevron,
  Y2kJellyFontFaces,
  Y2kJellyOnOffToggle,
  Y2kJellySectionTitle,
  Y2kJellySegmented,
  isY2kJellyPresetActive,
  y2kJellyBgGradient,
  y2kJellyFontStyle,
  y2kJellySurface,
} from '../wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  PopComicChevron,
  PopComicFontFaces,
  PopComicOnOffToggle,
  PopComicSectionTitle,
  PopComicSegmented,
  isPopComicPresetActive,
  popComicBgLayers,
  popComicFontStyle,
  popComicHardSurface,
  popComicMetaStyle,
} from '../wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DessertMenuChevron,
  DessertMenuFontFaces,
  DessertMenuOnOffToggle,
  DessertMenuSectionTitle,
  DessertMenuSegmented,
  isDessertMenuPresetActive,
  dessertMenuBgLayers,
  dessertMenuFontStyle,
  dessertMenuSurface,
  dessertMenuMetaStyle,
} from '../wechatBubbleDessertMenuUi'
import {
  SAKURA_STORY,
  SakuraStoryChevron,
  SakuraStoryFontFaces,
  SakuraStoryOnOffToggle,
  SakuraStoryRoomBackdrop,
  SakuraStorySectionTitle,
  SakuraStorySegmented,
  isSakuraStoryPresetActive,
  sakuraStoryBgGradient,
  sakuraStoryFontStyle,
  sakuraStorySurface,
  sakuraStoryMetaStyle,
} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackChevron,
  PureBlackFontFaces,
  PureBlackOnOffToggle,
  PureBlackRoomBackdrop,
  PureBlackSectionTitle,
  PureBlackSegmented,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  DiscordChevron,
  DiscordFontFaces,
  DiscordOnOffToggle,
  DiscordRoomBackdrop,
  DiscordSectionTitle,
  DiscordSegmented,
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import {
  SUMMER_POOL,
  SummerPoolChevron,
  SummerPoolFontFaces,
  SummerPoolOnOffToggle,
  SummerPoolRoomBackdrop,
  SummerPoolSectionTitle,
  SummerPoolSegmented,
  isSummerPoolPresetActive,
  summerPoolBgGradient,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolMetaStyle,
} from '../wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MorandiFogChevron,
  MorandiFogFontFaces,
  MorandiFogOnOffToggle,
  MorandiFogRoomBackdrop,
  MorandiFogSectionTitle,
  MorandiFogSegmented,
  isMorandiFogPresetActive,
  morandiFogBgGradient,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogMetaStyle,
} from '../wechatBubbleMorandiFogUi'
import {
  VAPOR,
  VaporChevron,
  VaporFontFaces,
  VaporOnOffToggle,
  VaporSectionTitle,
  VaporSegmented,
  isVaporPresetActive,
  vaporBgGradient,
  vaporFontStyle,
} from '../wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdChevron,
  NokiaLcdFontFaces,
  NokiaLcdOnOffToggle,
  NokiaLcdSectionTitle,
  NokiaLcdSegmented,
  isNokiaLcdPresetActive,
  nokiaLcdFontStyle,
} from '../wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpChevron,
  WinXpFontFaces,
  WinXpOnOffToggle,
  WinXpSectionTitle,
  isWinXpPresetActive,
  winXpFontStyle,
  winXpRaisedBorder,
  winXpTitleBarGradient,
} from '../wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008Chevron,
  Qq2008FontFaces,
  Qq2008OnOffToggle,
  Qq2008SectionTitle,
  isQq2008PresetActive,
  qq2008ChromeGradient,
  qq2008FontStyle,
  qq2008RaisedBorder,
} from '../wechatBubbleQq2008Ui'

import {
  isMessengerChromeId,
  messengerCardSurface,
  messengerPageShellStyle,
  messengerPalette,
  messengerTabPillStyle,
  MessengerChevron,
  MessengerOnOffToggle,
  MessengerSectionTitle,
  resolveMessengerChromeId,
  type MessengerChromeId,
} from '../messengerSecondaryChrome'

type SettingsChrome =
  | 'default'
  | 'receipt'
  | 'pixel'
  | 'seoul'
  | 'magazine'
  | 'otome'
  | 'y2k-jelly'
  | 'pop-comic'
  | 'dessert-menu'
  | 'summer-pool'
  | 'morandi-fog'
  | 'sakura-story'
  | 'pure-black'
  | 'discord'
  | 'vapor'
  | 'nokia-lcd'
  | 'win-xp'
  | 'qq-2008'
  | MessengerChromeId
const SettingsChromeCtx = createContext<SettingsChrome>('default')
function useSettingsChrome() {
  return useContext(SettingsChromeCtx)
}
const DiscordNightCtx = createContext(true)
function useDiscordNight() {
  return useContext(DiscordNightCtx)
}
function settingsRangeVariant(
  chrome: SettingsChrome,
): 'default' | 'magazine' | 'pixel' | 'receipt' | 'seoul' | 'otome' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'pure-black' | 'discord' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008' {
  if (chrome === 'pixel') return 'pixel'
  if (chrome === 'receipt') return 'receipt'
  if (chrome === 'seoul') return 'seoul'
  if (chrome === 'magazine') return 'magazine'
  if (chrome === 'otome') return 'otome'
  if (chrome === 'y2k-jelly') return 'y2k-jelly'
  if (chrome === 'pop-comic') return 'pop-comic'
  if (chrome === 'dessert-menu') return 'dessert-menu'
  if (chrome === 'summer-pool') return 'summer-pool'
  if (chrome === 'morandi-fog') return 'morandi-fog'
  if (chrome === 'sakura-story') return 'sakura-story'
  if (chrome === 'pure-black') return 'pure-black'
  if (chrome === 'discord') return 'discord'
  if (chrome === 'vapor') return 'vapor'
  if (chrome === 'nokia-lcd') return 'nokia-lcd'
  if (chrome === 'win-xp') return 'win-xp'
  if (chrome === 'qq-2008') return 'qq-2008'
  return 'default'
}
function SettingsListCard({ children }: { children: React.ReactNode }) {
  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  const discordPal = resolveDiscordPalette(discordNight)
  if (chrome === 'receipt') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: RECEIPT.bg,
          borderTop: `1px dashed ${RECEIPT.rule}`,
          borderBottom: `1px dashed ${RECEIPT.rule}`,
          fontFamily: RECEIPT.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'pixel') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: PIXEL.black,
          border: `2px solid ${PIXEL.white}`,
          borderRadius: 0,
          fontFamily: PIXEL.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'seoul') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          backgroundColor: SEOUL.bg,
          borderTop: `1px solid ${SEOUL.rule}`,
          borderBottom: `1px solid ${SEOUL.rule}`,
          fontFamily: SEOUL.font,
          boxShadow: 'none',
          borderRadius: 0,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'magazine') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          backgroundColor: MAGAZINE.page,
          borderTop: `1px solid ${MAGAZINE.rule}`,
          borderBottom: `1px solid ${MAGAZINE.rule}`,
          fontFamily: MAGAZINE.serif,
          boxShadow: 'none',
          borderRadius: 0,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'otome') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          backgroundColor: OTOME.glass,
          border: `1px solid ${OTOME.softPink}`,
          fontFamily: OTOME.font,
          boxShadow: OTOME.shadow,
          borderRadius: OTOME.panelRadius,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'y2k-jelly') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...y2kJellySurface(Y2K_JELLY.white, {
            border: 'rgba(255,126,200,0.35)',
            radius: Y2K_JELLY.panelRadius,
            extraShadow: Y2K_JELLY.shadowPink,
          }),
          fontFamily: Y2K_JELLY.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'pop-comic') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...popComicHardSurface(POP_COMIC.white, {
            radius: POP_COMIC.panelRadius,
          }),
          fontFamily: POP_COMIC.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'dessert-menu') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...dessertMenuSurface(DESSERT_MENU.white, {
            radius: DESSERT_MENU.panelRadius,
          }),
          fontFamily: DESSERT_MENU.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'sakura-story') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...sakuraStorySurface(SAKURA_STORY.white, {
            radius: SAKURA_STORY.panelRadius,
          }),
          fontFamily: SAKURA_STORY.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'pure-black') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...pureBlackSurface(PURE_BLACK.surface, {
            radius: PURE_BLACK.radius,
          }),
          fontFamily: PURE_BLACK.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'discord') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...discordSurface(discordPal.surface, {
            radius: discordPal.radius,
            border: discordPal.line,
            night: discordNight,
          }),
          fontFamily: discordPal.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'summer-pool') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...summerPoolGlassSurface(SUMMER_POOL.glass, {
            border: 'rgba(255,255,255,0.55)',
            radius: SUMMER_POOL.radius,
          }),
          fontFamily: SUMMER_POOL.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'morandi-fog') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...morandiFogGlassSurface(MORANDI_FOG.softWhite, {
            radius: MORANDI_FOG.radius,
            extraShadow: MORANDI_FOG.shadowSoft,
          }),
          fontFamily: MORANDI_FOG.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'vapor') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          backgroundColor: VAPOR.page,
          border: `1px solid ${VAPOR.softCyan}`,
          fontFamily: VAPOR.font,
          boxShadow: VAPOR.glowCyanSoft,
          borderRadius: VAPOR.panelRadius,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'nokia-lcd') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: NOKIA_LCD.lite,
          border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          fontFamily: NOKIA_LCD.font,
          boxShadow: 'none',
          borderRadius: NOKIA_LCD.radius,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'win-xp') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: WIN_XP.face,
          fontFamily: WIN_XP.font,
          borderRadius: WIN_XP.radius,
          ...winXpRaisedBorder({ borderWidth: 2 }),
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'qq-2008') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: QQ_2008.faceLite,
          fontFamily: QQ_2008.font,
          borderRadius: QQ_2008.radius,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      >
        {children}
      </div>
    )
  }
  if (isMessengerChromeId(chrome)) {
    const pal = messengerPalette(chrome)
    return (
      <div className="mx-3 mt-1 overflow-hidden" style={messengerCardSurface(pal)}>
        {children}
      </div>
    )
  }
  return (
    <div
      className="mx-4 mt-2 overflow-hidden rounded-[12px] bg-white"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
    >
      {children}
    </div>
  )
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  return (
    <section>
      {chrome === 'receipt' ? (
        <ReceiptSectionTitle title={title} />
      ) : chrome === 'pixel' ? (
        <PixelSectionTitle title={title} />
      ) : chrome === 'seoul' ? (
        <SeoulSectionTitle title={title} />
      ) : chrome === 'magazine' ? (
        <MagazineSectionTitle title={title} />
      ) : chrome === 'otome' ? (
        <OtomeSectionTitle title={title} />
      ) : chrome === 'y2k-jelly' ? (
        <Y2kJellySectionTitle title={title} />
      ) : chrome === 'pop-comic' ? (
        <PopComicSectionTitle title={title} />
      ) : chrome === 'dessert-menu' ? (
        <DessertMenuSectionTitle title={title} />
      ) : chrome === 'sakura-story' ? (
        <SakuraStorySectionTitle title={title} />
      ) : chrome === 'pure-black' ? (
        <PureBlackSectionTitle title={title} />
      ) : chrome === 'discord' ? (
        <DiscordSectionTitle title={title} night={discordNight} />
      ) : chrome === 'summer-pool' ? (
        <SummerPoolSectionTitle title={title} />
      ) : chrome === 'morandi-fog' ? (
        <MorandiFogSectionTitle title={title} />
      ) : chrome === 'vapor' ? (
        <VaporSectionTitle title={title} />
      ) : chrome === 'nokia-lcd' ? (
        <NokiaLcdSectionTitle title={title} />
      ) : chrome === 'win-xp' ? (
        <WinXpSectionTitle title={title} />
      ) : chrome === 'qq-2008' ? (
        <Qq2008SectionTitle title={title} />
      ) : isMessengerChromeId(chrome) ? (
        <MessengerSectionTitle title={title} pal={messengerPalette(chrome)} />
      ) : (
        <p className="mx-6 mt-5 text-[13px] text-[#8e8e8e]">{title}</p>
      )}
      <SettingsListCard>{children}</SettingsListCard>
    </section>
  )
}

function SettingsSwitch(props: ComponentProps<typeof WxSwitch>) {
  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  if (chrome === 'receipt') {
    return (
      <ReceiptOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'pixel') {
    return (
      <PixelOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'seoul') {
    return (
      <SeoulOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'magazine') {
    return (
      <MagazineOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'otome') {
    return (
      <OtomeOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'y2k-jelly') {
    return (
      <Y2kJellyOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'pop-comic') {
    return (
      <PopComicOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'dessert-menu') {
    return (
      <DessertMenuOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'sakura-story') {
    return (
      <SakuraStoryOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'pure-black') {
    return (
      <PureBlackOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'discord') {
    return (
      <DiscordOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
        night={discordNight}
      />
    )
  }
  if (chrome === 'summer-pool') {
    return (
      <SummerPoolOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'morandi-fog') {
    return (
      <MorandiFogOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'vapor') {
    return (
      <VaporOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'nokia-lcd') {
    return (
      <NokiaLcdOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'win-xp') {
    return (
      <WinXpOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'qq-2008') {
    return (
      <Qq2008OnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (isMessengerChromeId(chrome)) {
    return (
      <MessengerOnOffToggle
        pal={messengerPalette(chrome)}
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  return <WxSwitch {...props} />
}

function SettingsTrail() {
  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  if (chrome === 'receipt') return <ReceiptChevron />
  if (chrome === 'pixel') return <PixelChevron />
  if (chrome === 'seoul') return <SeoulChevron />
  if (chrome === 'magazine') return <MagazineChevron />
  if (chrome === 'otome') return <OtomeChevron />
  if (chrome === 'y2k-jelly') return <Y2kJellyChevron />
  if (chrome === 'pop-comic') return <PopComicChevron />
  if (chrome === 'dessert-menu') return <DessertMenuChevron />
  if (chrome === 'sakura-story') return <SakuraStoryChevron />
  if (chrome === 'pure-black') return <PureBlackChevron />
  if (chrome === 'discord') return <DiscordChevron night={discordNight} />
  if (chrome === 'summer-pool') return <SummerPoolChevron />
  if (chrome === 'morandi-fog') return <MorandiFogChevron />
  if (chrome === 'vapor') return <VaporChevron />
  if (chrome === 'nokia-lcd') return <NokiaLcdChevron />
  if (chrome === 'win-xp') return <WinXpChevron />
  if (chrome === 'qq-2008') return <Qq2008Chevron />
  if (isMessengerChromeId(chrome)) return <MessengerChevron pal={messengerPalette(chrome)} />
  return <ChevronRight className="size-4 shrink-0 text-[#c7c7cc]" aria-hidden />
}

type ChatSettingsTabId = 'look' | 'msg' | 'reply' | 'rhythm' | 'media'

const CHAT_SETTINGS_TABS: { id: ChatSettingsTabId; label: string }[] = [
  { id: 'look', label: '外观' },
  { id: 'msg', label: '消息' },
  { id: 'reply', label: '回复' },
  { id: 'rhythm', label: '节奏' },
  { id: 'media', label: '媒体' },
]

function ChatSettingsTabBar({
  active,
  onChange,
}: {
  active: ChatSettingsTabId
  onChange: (tab: ChatSettingsTabId) => void
}) {
  const chrome = useSettingsChrome()
  const receiptChrome = chrome === 'receipt'
  const pixelChrome = chrome === 'pixel'
  const seoulChrome = chrome === 'seoul'
  const magazineChrome = chrome === 'magazine'
  const otomeChrome = chrome === 'otome'
  const y2kJellyChrome = chrome === 'y2k-jelly'
  const popComicChrome = chrome === 'pop-comic'
  const dessertMenuChrome = chrome === 'dessert-menu'
  const summerPoolChrome = chrome === 'summer-pool'
  const morandiFogChrome = chrome === 'morandi-fog'
  const sakuraStoryChrome = chrome === 'sakura-story'
  const pureBlackChrome = chrome === 'pure-black'
  const discordChrome = chrome === 'discord'
  const discordNight = useDiscordNight()
  const discordPal = resolveDiscordPalette(discordNight)
  const vaporChrome = chrome === 'vapor'
  const nokiaLcdChrome = chrome === 'nokia-lcd'
  const winXpChrome = chrome === 'win-xp'
  const qq2008Chrome = chrome === 'qq-2008'
  const messengerChrome = isMessengerChromeId(chrome) ? chrome : null
  const messengerPal = messengerChrome ? messengerPalette(messengerChrome) : null
  const themedChrome =
    receiptChrome ||
    pixelChrome ||
    seoulChrome ||
    magazineChrome ||
    otomeChrome ||
    y2kJellyChrome ||
    popComicChrome ||
    dessertMenuChrome ||
    summerPoolChrome ||
    morandiFogChrome ||
    sakuraStoryChrome ||
    pureBlackChrome ||
    discordChrome ||
    vaporChrome ||
    nokiaLcdChrome ||
    winXpChrome ||
    qq2008Chrome ||
    !!messengerChrome
  const scrollerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = scrollerRef.current
    if (!root) return
    const btn = root.querySelector<HTMLElement>(`[data-settings-tab="${active}"]`)
    btn?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: pixelChrome ? 'auto' : 'smooth',
    })
  }, [active, pixelChrome])

  return (
    <div
      className={`mx-3 mt-3 shrink-0 p-1 ${themedChrome ? '' : 'mx-4 rounded-[12px] bg-white'}`}
      style={
        receiptChrome
          ? {
              backgroundColor: RECEIPT.bg,
              borderTop: `1px dashed ${RECEIPT.rule}`,
              borderBottom: `1px dashed ${RECEIPT.rule}`,
              fontFamily: RECEIPT.font,
            }
          : pixelChrome
            ? {
                backgroundColor: PIXEL.chrome,
                border: `2px solid ${PIXEL.white}`,
                fontFamily: PIXEL.font,
              }
            : seoulChrome
              ? {
                  backgroundColor: SEOUL.bg,
                  borderBottom: `1px solid ${SEOUL.rule}`,
                  fontFamily: SEOUL.font,
                  boxShadow: 'none',
                }
              : magazineChrome
                ? {
                    backgroundColor: MAGAZINE.page,
                    borderBottom: `1px solid ${MAGAZINE.rule}`,
                    fontFamily: MAGAZINE.serif,
                    boxShadow: 'none',
                  }
                : otomeChrome
                  ? {
                      backgroundColor: OTOME.glass,
                      border: `1px solid ${OTOME.softPink}`,
                      fontFamily: OTOME.font,
                      boxShadow: OTOME.shadow,
                      borderRadius: OTOME.radius,
                    }
                  : y2kJellyChrome
                    ? {
                        ...y2kJellySurface(Y2K_JELLY.white, {
                          border: 'rgba(255,126,200,0.28)',
                          radius: Y2K_JELLY.panelRadius,
                          extraShadow: Y2K_JELLY.shadowSoft,
                        }),
                        fontFamily: Y2K_JELLY.font,
                      }
                    : popComicChrome
                      ? {
                          ...popComicHardSurface(POP_COMIC.white, {
                            radius: POP_COMIC.panelRadius,
                          }),
                          fontFamily: POP_COMIC.font,
                        }
                      : dessertMenuChrome
                        ? {
                            ...dessertMenuSurface(DESSERT_MENU.white, {
                              radius: DESSERT_MENU.panelRadius,
                            }),
                            fontFamily: DESSERT_MENU.font,
                          }
                      : sakuraStoryChrome
                        ? {
                            ...sakuraStorySurface(SAKURA_STORY.white, {
                              radius: SAKURA_STORY.panelRadius,
                            }),
                            fontFamily: SAKURA_STORY.font,
                          }
                      : pureBlackChrome
                        ? {
                            ...pureBlackSurface(PURE_BLACK.elevate, {
                              radius: PURE_BLACK.radius,
                            }),
                            fontFamily: PURE_BLACK.font,
                          }
                      : discordChrome
                        ? {
                            ...discordSurface(discordPal.surface, {
                              radius: discordPal.radius,
                              border: discordPal.line,
                            }),
                            fontFamily: discordPal.font,
                          }
                      : summerPoolChrome
                        ? {
                            ...summerPoolGlassSurface(SUMMER_POOL.glass, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: SUMMER_POOL.radius,
                            }),
                            fontFamily: SUMMER_POOL.font,
                          }
                      : morandiFogChrome
                        ? {
                            ...morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: MORANDI_FOG.radius,
                            }),
                            fontFamily: MORANDI_FOG.font,
                          }
                      : vaporChrome
                        ? {
                            backgroundColor: VAPOR.bg,
                            borderBottom: `1px solid ${VAPOR.softCyan}`,
                            fontFamily: VAPOR.font,
                            boxShadow: 'none',
                          }
                        : nokiaLcdChrome
                          ? {
                              backgroundColor: NOKIA_LCD.lite,
                              border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
                              fontFamily: NOKIA_LCD.font,
                              boxShadow: 'none',
                              borderRadius: NOKIA_LCD.radius,
                            }
                          : winXpChrome
                            ? {
                                backgroundColor: WIN_XP.face,
                                fontFamily: WIN_XP.font,
                                borderRadius: WIN_XP.radius,
                                ...winXpRaisedBorder({ borderWidth: 2 }),
                              }
                            : qq2008Chrome
                              ? {
                                  backgroundColor: QQ_2008.faceLite,
                                  fontFamily: QQ_2008.font,
                                  borderRadius: QQ_2008.radius,
                                  ...qq2008RaisedBorder({ borderWidth: 1 }),
                                }
                              : messengerPal
                                ? messengerCardSurface(messengerPal)
                                : { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }
      }
    >
      <div
        ref={scrollerRef}
        className="flex gap-0.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="设置分区"
      >
        {CHAT_SETTINGS_TABS.map((tab) => {
          const on = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-settings-tab={tab.id}
              aria-selected={on}
              onClick={() => onChange(tab.id)}
              className={`relative min-w-[3.75rem] flex-1 shrink-0 px-2.5 py-2.5 text-center ${
                themedChrome ? '' : 'rounded-[10px] text-[13px] font-medium transition-colors'
              }`}
              style={
                receiptChrome
                  ? receiptFontStyle({
                      fontSize: 12,
                      fontWeight: on ? 700 : 400,
                      color: on ? RECEIPT.accent : RECEIPT.muted,
                      letterSpacing: '0.06em',
                      background: 'transparent',
                    })
                  : pixelChrome
                    ? pixelFontStyle({
                        fontSize: 12,
                        color: on ? PIXEL.black : PIXEL.mint,
                        background: on ? PIXEL.yellow : 'transparent',
                        border: on ? `2px solid ${PIXEL.yellow}` : '2px solid transparent',
                        transition: `background ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
                      })
                    : seoulChrome
                      ? seoulFontStyle({
                          fontSize: 13,
                          color: on ? SEOUL.ink : SEOUL.muted,
                          background: 'transparent',
                          fontWeight: on ? 500 : 400,
                        })
                      : magazineChrome
                        ? magazineBodyStyle({
                            fontSize: 13,
                            color: on ? MAGAZINE.ink : MAGAZINE.muted,
                            background: 'transparent',
                            fontWeight: on ? 500 : 400,
                          })
                        : otomeChrome
                          ? otomeFontStyle({
                              fontSize: 13,
                              color: on ? OTOME.accent : OTOME.muted,
                              background: on ? OTOME.white : 'transparent',
                              fontWeight: on ? 500 : 400,
                              borderRadius: 999,
                              boxShadow: on ? OTOME.shadow : 'none',
                              transition: `background ${OTOME.panelMs}ms ${OTOME.spring}, color ${OTOME.panelMs}ms ease-out`,
                            })
                          : y2kJellyChrome
                            ? y2kJellyFontStyle({
                                fontSize: 13,
                                color: on ? Y2K_JELLY.pink : Y2K_JELLY.muted,
                                background: on ? Y2K_JELLY.white : 'transparent',
                                fontWeight: on ? 700 : 600,
                                borderRadius: 999,
                                boxShadow: on ? Y2K_JELLY.shadowPink : 'none',
                                transition: `background ${Y2K_JELLY.panelMs}ms ${Y2K_JELLY.spring}, color ${Y2K_JELLY.panelMs}ms ease-out`,
                              })
                            : popComicChrome
                              ? popComicFontStyle({
                                  fontSize: 12,
                                  color: on ? POP_COMIC.white : POP_COMIC.ink,
                                  background: on ? POP_COMIC.primary : 'transparent',
                                  fontWeight: on ? 900 : 700,
                                  textTransform: 'uppercase',
                                  borderRadius: 0,
                                  boxShadow: on ? POP_COMIC.shadow : 'none',
                                  border: on
                                    ? `${POP_COMIC.border}px solid ${POP_COMIC.ink}`
                                    : `${POP_COMIC.border}px solid transparent`,
                                  transition: `background ${POP_COMIC.pressMs}ms steps(2), color ${POP_COMIC.pressMs}ms steps(2)`,
                                })
                              : dessertMenuChrome
                                ? dessertMenuFontStyle({
                                    fontSize: 13,
                                    color: on ? DESSERT_MENU.primary : DESSERT_MENU.muted,
                                    background: on ? DESSERT_MENU.bg : 'transparent',
                                    fontWeight: on ? 600 : 400,
                                    borderRadius: DESSERT_MENU.pillRadius,
                                    boxShadow: on ? DESSERT_MENU.shadowSoft : 'none',
                                    transition: `background ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}, color ${DESSERT_MENU.panelMs}ms ease-out`,
                                  })
                              : sakuraStoryChrome
                                ? sakuraStoryFontStyle({
                                    fontSize: 13,
                                    color: on ? SAKURA_STORY.accent : SAKURA_STORY.muted,
                                    background: on ? SAKURA_STORY.white : 'transparent',
                                    fontWeight: on ? 600 : 400,
                                    borderRadius: SAKURA_STORY.pillRadius,
                                    boxShadow: on ? SAKURA_STORY.shadowSoft : 'none',
                                    transition: `background ${SAKURA_STORY.panelMs}ms ${SAKURA_STORY.ease}, color ${SAKURA_STORY.panelMs}ms ease-out`,
                                  })
                              : pureBlackChrome
                                ? pureBlackFontStyle({
                                    fontSize: 13,
                                    color: on ? PURE_BLACK.bg : PURE_BLACK.muted,
                                    background: on ? PURE_BLACK.white : 'transparent',
                                    fontWeight: on ? 600 : 400,
                                    borderRadius: PURE_BLACK.pillRadius,
                                    border: on
                                      ? `1px solid ${PURE_BLACK.white}`
                                      : `1px solid transparent`,
                                    transition: `background ${PURE_BLACK.panelMs}ms linear, color ${PURE_BLACK.panelMs}ms linear`,
                                  })
                              : discordChrome
                                ? discordFontStyle({
                                    fontSize: 13,
                                    color: on ? discordPal.white : discordPal.muted,
                                    background: on ? discordPal.blurple : 'transparent',
                                    fontWeight: on ? 600 : 500,
                                    borderRadius: discordPal.radiusSm,
                                    transition: `background ${discordPal.hoverMs}ms ${discordPal.ease}, color ${discordPal.hoverMs}ms ${discordPal.ease}`,
                                  })
                              : summerPoolChrome
                                ? summerPoolFontStyle({
                                    fontSize: 13,
                                    color: on ? SUMMER_POOL.primary : SUMMER_POOL.muted,
                                    background: 'transparent',
                                    fontWeight: on ? 700 : 600,
                                    borderRadius: SUMMER_POOL.pillRadius,
                                    transition: `color ${SUMMER_POOL.panelMs}ms ${SUMMER_POOL.spring}`,
                                  })
                              : morandiFogChrome
                                ? morandiFogFontStyle({
                                    fontSize: 13,
                                    color: on ? MORANDI_FOG.fogBlue : MORANDI_FOG.muted,
                                    background: 'transparent',
                                    fontWeight: on ? 700 : 600,
                                    borderRadius: MORANDI_FOG.pillRadius,
                                    transition: `color ${MORANDI_FOG.panelMs}ms ${MORANDI_FOG.spring}`,
                                  })
                              : vaporChrome
                                ? vaporFontStyle({
                                    fontSize: 12,
                                    letterSpacing: '0.08em',
                                    color: on ? VAPOR.pink : VAPOR.muted,
                                    background: 'transparent',
                                    fontWeight: on ? 500 : 400,
                                  })
                                : nokiaLcdChrome
                                  ? nokiaLcdFontStyle({
                                      fontSize: 12,
                                      fontWeight: on ? 700 : 400,
                                      color: on ? NOKIA_LCD.lite : NOKIA_LCD.ink,
                                      background: on ? NOKIA_LCD.ink : NOKIA_LCD.lite,
                                      borderRadius: NOKIA_LCD.radius,
                                    })
                                  : winXpChrome
                                    ? winXpFontStyle({
                                        fontSize: 12,
                                        fontWeight: on ? 700 : 400,
                                        color: on ? WIN_XP.white : WIN_XP.ink,
                                        background: on ? WIN_XP.select : WIN_XP.face,
                                        ...(on
                                          ? { border: `1px solid ${WIN_XP.select}` }
                                          : winXpRaisedBorder({ borderWidth: 1 })),
                                      })
                                    : qq2008Chrome
                                      ? qq2008FontStyle({
                                          fontSize: 12,
                                          fontWeight: on ? 700 : 400,
                                          color: on ? QQ_2008.white : QQ_2008.ink,
                                          background: on ? QQ_2008.accent : QQ_2008.btnFace,
                                          ...(on
                                            ? { border: `1px solid ${QQ_2008.accent}` }
                                            : qq2008RaisedBorder({ borderWidth: 1 })),
                                        })
                                      : messengerPal
                                        ? messengerTabPillStyle(messengerPal, on)
                                        : {
                                          color: on ? '#111111' : '#8e8e8e',
                                          background: on ? '#f2f2f7' : 'transparent',
                                        }
              }
            >
              {receiptChrome ? (on ? `[${tab.label}]` : tab.label) : tab.label}
              {seoulChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-px w-6 -translate-x-1/2"
                  style={{ background: SEOUL.accent }}
                  aria-hidden
                />
              ) : null}
              {summerPoolChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: SUMMER_POOL.yellow }}
                  aria-hidden
                />
              ) : null}
              {morandiFogChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: MORANDI_FOG.fogBlue }}
                  aria-hidden
                />
              ) : null}
              {sakuraStoryChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: SAKURA_STORY.accent }}
                  aria-hidden
                />
              ) : null}
              {vaporChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-px w-7 -translate-x-1/2"
                  style={{ background: VAPOR.pink, boxShadow: VAPOR.glowPink }}
                  aria-hidden
                />
              ) : null}
              {magazineChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-px w-6 -translate-x-1/2"
                  style={{ background: MAGAZINE.accent }}
                  aria-hidden
                />
              ) : null}
              {!themedChrome && on ? (
                <span className="absolute bottom-1 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-black" aria-hidden />
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function RoundTriggerPercentControl({
  stored,
  onChange,
  onResetDefault,
}: {
  stored: number | undefined
  onChange: (percent: number) => void
  onResetDefault: () => void
}) {
  const discordNight = useDiscordNight()
  const committed = displayRoundTriggerPercent(stored, 'voice')
  const customizedStored = isRoundTriggerCustomized(stored)
  const [uiValue, setUiValue] = useState(committed)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    setUiValue(committed)
  }, [committed])

  const showCustom = dragging || customizedStored

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-medium text-black">
          {showCustom ? (
            <span style={phoneNumStyle}>{uiValue}%</span>
          ) : (
            <>
              系统默认约{' '}
              <span style={phoneNumStyle}>{VOICE_PROTOCOL_DEFAULT_ROUND_TRIGGER_PERCENT}%</span>
            </>
          )}
        </span>
        {customizedStored && !dragging ? (
          <button
            type="button"
            onClick={onResetDefault}
            className="shrink-0 text-[12px] text-[#576b95]"
          >
            恢复默认
          </button>
        ) : null}
      </div>
      <CommitOnReleaseRangeInput
        min={0}
        max={100}
        step={1}
        value={committed}
        onDraftChange={setUiValue}
        onDragStateChange={setDragging}
        onCommit={onChange}
        className="mt-2 w-full accent-black"
        variant={settingsRangeVariant(useSettingsChrome())}
        discordNight={discordNight}
        aria-label="语音消息每轮触发概率"
      />
      <div className="mt-1 flex justify-between text-[11px] text-[#8e8e8e]">
        <span>
          <span style={phoneNumStyle}>0%</span> 不发
        </span>
        <span>
          <span style={phoneNumStyle}>100%</span> 每轮必发
        </span>
      </div>
    </div>
  )
}

function ListRow({
  children,
  onClick,
  borderBottom,
  stacked,
}: {
  children: React.ReactNode
  onClick?: () => void
  borderBottom?: boolean
  /** 标题在上、控件在下（用于频率分段选择） */
  stacked?: boolean
}) {
  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  const discordPal = resolveDiscordPalette(discordNight)
  const messengerPalRow = isMessengerChromeId(chrome) ? messengerPalette(chrome) : null
  const [hover, setHover] = useState(false)
  const style: React.CSSProperties = {
    borderBottom: borderBottom
      ? chrome === 'receipt'
        ? `1px dashed ${RECEIPT.rule}`
        : chrome === 'pixel'
          ? `2px solid ${PIXEL.chrome}`
          : chrome === 'seoul'
            ? `1px solid ${SEOUL.rule}`
            : chrome === 'magazine'
              ? `1px solid ${MAGAZINE.rule}`
              : chrome === 'otome'
                ? `1px solid ${OTOME.softPink}`
                : chrome === 'y2k-jelly'
                  ? `1px solid rgba(255,126,200,0.22)`
                  : chrome === 'pop-comic'
                    ? `${POP_COMIC.border}px solid ${POP_COMIC.ink}`
                    : chrome === 'pure-black'
                      ? `1px solid ${PURE_BLACK.line}`
                    : chrome === 'discord'
                      ? `1px solid ${discordPal.line}`
                    : chrome === 'nokia-lcd'
                      ? `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`
                      : chrome === 'win-xp'
                        ? `1px solid ${WIN_XP.faceDark}`
                        : messengerPalRow
                          ? `1px solid ${messengerPalRow.cardBorder}`
                        : '1px solid #f2f2f7'
      : undefined,
    fontFamily:
      chrome === 'receipt'
        ? RECEIPT.font
        : chrome === 'pixel'
          ? PIXEL.font
          : chrome === 'seoul'
            ? SEOUL.font
            : chrome === 'magazine'
              ? MAGAZINE.serif
              : chrome === 'otome'
                ? OTOME.font
                : chrome === 'y2k-jelly'
                  ? Y2K_JELLY.font
                  : chrome === 'pop-comic'
                    ? POP_COMIC.font
                    : chrome === 'pure-black'
                      ? PURE_BLACK.font
                    : chrome === 'discord'
                      ? discordPal.font
                    : chrome === 'nokia-lcd'
                      ? NOKIA_LCD.font
                      : chrome === 'win-xp'
                        ? WIN_XP.font
                        : messengerPalRow
                          ? messengerPalRow.font
                        : undefined,
    color:
      chrome === 'receipt'
        ? RECEIPT.ink
        : chrome === 'pixel'
          ? hover
            ? PIXEL.black
            : PIXEL.white
          : chrome === 'seoul'
            ? SEOUL.ink
            : chrome === 'magazine'
              ? MAGAZINE.ink
              : chrome === 'otome'
                ? OTOME.ink
                : chrome === 'y2k-jelly'
                  ? Y2K_JELLY.ink
                  : chrome === 'pop-comic'
                    ? POP_COMIC.ink
                    : chrome === 'pure-black'
                      ? PURE_BLACK.ink
                    : chrome === 'discord'
                      ? discordPal.ink
                    : chrome === 'nokia-lcd'
                      ? hover
                        ? NOKIA_LCD.lite
                        : NOKIA_LCD.ink
                      : chrome === 'win-xp'
                        ? hover
                          ? WIN_XP.white
                          : WIN_XP.ink
                        : messengerPalRow
                          ? messengerPalRow.ink
                        : undefined,
    background:
      chrome === 'pixel' && hover
        ? PIXEL.mint
        : chrome === 'pixel'
          ? PIXEL.black
          : chrome === 'seoul'
            ? SEOUL.bg
            : chrome === 'magazine'
              ? MAGAZINE.page
              : chrome === 'otome' ||
                  chrome === 'y2k-jelly' ||
                  chrome === 'pop-comic' ||
                  chrome === 'pure-black' ||
                  chrome === 'discord'
                ? 'transparent'
                : chrome === 'nokia-lcd'
                  ? hover
                    ? NOKIA_LCD.ink
                    : NOKIA_LCD.lite
                  : chrome === 'win-xp'
                    ? hover
                      ? WIN_XP.select
                      : WIN_XP.face
                    : undefined,
    transition:
      chrome === 'pixel'
        ? `background ${PIXEL.enterMs}ms steps(${PIXEL.steps}), color ${PIXEL.enterMs}ms steps(${PIXEL.steps})`
        : chrome === 'nokia-lcd'
          ? `background ${NOKIA_LCD.hoverMs}ms linear, color ${NOKIA_LCD.hoverMs}ms linear`
          : chrome === 'win-xp'
            ? `background ${WIN_XP.hoverMs}ms linear, color ${WIN_XP.hoverMs}ms linear`
            : undefined,
    WebkitFontSmoothing: chrome === 'pixel' || chrome === 'nokia-lcd' ? 'none' : undefined,
    boxShadow: 'none',
  }
  const layoutClass = stacked
    ? 'flex w-full flex-col items-stretch px-4 py-4 text-left'
    : 'flex w-full items-center justify-between px-4 py-4 text-left'
  const hoverHandlers =
    chrome === 'pixel' || chrome === 'nokia-lcd' || chrome === 'win-xp'
      ? {
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
          onTouchStart: () => setHover(true),
          onTouchEnd: () => setHover(false),
        }
      : {}
  if (onClick) {
    return (
      <Pressable type="button" onClick={onClick} className={layoutClass} style={style} {...hoverHandlers}>
        {children}
      </Pressable>
    )
  }
  return (
    <div className={layoutClass} style={style} {...hoverHandlers}>
      {children}
    </div>
  )
}

type StubKind = 'chat-bg' | 'chat-avatar' | 'voice' | 'complaint'

const STUB_TITLES: Record<StubKind, string> = {
  'chat-bg': '设置当前聊天背景',
  'chat-avatar': '本聊天我的头像',
  voice: '主动语音电话',
  complaint: '投诉',
}

export type ChatSettingsScreenProps = {
  conversationKey: string
  peerCharacterId: string
  playerIdentityId: string
  peerDisplayName: string
  peerAvatarUrl?: string
  /** 打开「人设编辑」时使用的角色 id；Lumi 未绑人设时为 null */
  personaEditTargetId: string | null
  onClose: () => void
  /** 聊天室内清空记录后：关闭设置并刷新当前聊天室 */
  onHistoryCleared?: () => void
  onOpenPersonaEdit: (characterId: string) => void
  /** 查找聊天记录：定位到消息后关闭设置并回聊天页 */
  onJumpToChatMessage: (messageId: string) => void
  /** 点击对方头像进入联系人资料卡 */
  onOpenPeerProfile?: () => void
  /** 角色私聊：展示「主动消息」开关与频率配置 */
  showProactiveMessageSettings?: boolean
  /** 非空时展示「发起群聊」入口：与当前私聊对象一并拉群 */
  inviteGroupFromPeerCharacterId?: string | null
  personaContactsForGroup?: CreateGroupContactPick[]
  onInviteCreateGroup?: (extraCharacterIds: string[]) => void | Promise<void>
  /** 顶栏在线状态圆点显示开关变更（可选，便于聊天页即时刷新） */
  onShowPresenceDotChange?: (on: boolean) => void
  /** 打开时默认选中的设置 Tab（如从 Token 面板跳转到「回复」） */
  initialTab?: ChatSettingsTabId
}

export function ChatSettingsScreen({
  conversationKey,
  peerCharacterId,
  playerIdentityId,
  peerDisplayName,
  peerAvatarUrl,
  personaEditTargetId,
  onClose,
  onHistoryCleared,
  onOpenPersonaEdit,
  onJumpToChatMessage,
  onOpenPeerProfile,
  showProactiveMessageSettings = false,
  inviteGroupFromPeerCharacterId = null,
  personaContactsForGroup = [],
  onInviteCreateGroup,
  onShowPresenceDotChange,
  initialTab = 'look',
}: ChatSettingsScreenProps) {
  const { state } = useCustomization()
  const pixelChrome = isPixelPresetActive(state.wechatTheme)
  const receiptChrome = !pixelChrome && isReceiptPresetActive(state.wechatTheme)
  const seoulChrome = !pixelChrome && !receiptChrome && isSeoulPresetActive(state.wechatTheme)
  const magazineChrome =
    !pixelChrome && !receiptChrome && !seoulChrome && isMagazinePresetActive(state.wechatTheme)
  const otomeChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    isOtomePresetActive(state.wechatTheme)
  const y2kJellyChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    isY2kJellyPresetActive(state.wechatTheme)
  const popComicChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    isPopComicPresetActive(state.wechatTheme)
  const dessertMenuChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    isDessertMenuPresetActive(state.wechatTheme)
  const summerPoolChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    isSummerPoolPresetActive(state.wechatTheme)
  const morandiFogChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    isMorandiFogPresetActive(state.wechatTheme)
  const sakuraStoryChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlackChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    isPureBlackPresetActive(state.wechatTheme)
  const discordChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    isDiscordPresetActive(state.wechatTheme)
  const discordNight = isDiscordNightMode(state.wechatTheme)
  const discordPal = resolveDiscordPalette(discordNight)
  const vaporChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcdChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    isNokiaLcdPresetActive(state.wechatTheme)
  const winXpChrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    isWinXpPresetActive(state.wechatTheme)
  const qq2008Chrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)
  const messengerChromeId =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome
      ? resolveMessengerChromeId(state.wechatTheme)
      : null
  const messengerPal = messengerChromeId ? messengerPalette(messengerChromeId) : null
  const settingsChrome: SettingsChrome = pixelChrome
    ? 'pixel'
    : receiptChrome
      ? 'receipt'
      : seoulChrome
        ? 'seoul'
        : magazineChrome
          ? 'magazine'
          : otomeChrome
            ? 'otome'
            : y2kJellyChrome
              ? 'y2k-jelly'
              : popComicChrome
                ? 'pop-comic'
                : dessertMenuChrome
                  ? 'dessert-menu'
                  : summerPoolChrome
                    ? 'summer-pool'
                    : morandiFogChrome
                      ? 'morandi-fog'
                      : sakuraStoryChrome
                        ? 'sakura-story'
                        : pureBlackChrome
                          ? 'pure-black'
                          : discordChrome
                            ? 'discord'
                            : vaporChrome
                              ? 'vapor'
                              : nokiaLcdChrome
                                ? 'nokia-lcd'
                                : winXpChrome
                                  ? 'win-xp'
                                  : qq2008Chrome
                                    ? 'qq-2008'
                                    : messengerChromeId
                                      ? messengerChromeId
                                      : 'default'
  const themedChrome = settingsChrome !== 'default'
  const disableTransitions = state.ui.disablePageTransitions
  const [settings, setSettings] = useState<ChatConversationSettingsRow | null>(null)
  const [gs, setGs] = useState<WeChatGlobalSettingsRow | null>(null)
  const [characterNotify, setCharacterNotify] = useState<CharacterNotificationSettingsRow | null>(null)
  const [characterBusy, setCharacterBusy] = useState<CharacterBusySettingsRow | null>(null)
  const [globalModeBusyEnabled, setGlobalModeBusyEnabled] = useState(true)
  const [findHistoryOpen, setFindHistoryOpen] = useState(false)
  const [emojiProbOpen, setEmojiProbOpen] = useState(false)
  const [imageGenOpen, setImageGenOpen] = useState(false)
  const [stub, setStub] = useState<StubKind | null>(null)
  const [chatBgDraft, setChatBgDraft] = useState('')
  const [chatBgCropSrc, setChatBgCropSrc] = useState<string | null>(null)
  const [chatBgBlurDraft, setChatBgBlurDraft] = useState(0)
  const [chatAvatarCropSrc, setChatAvatarCropSrc] = useState<string | null>(null)
  const [clearOpen, setClearOpen] = useState(false)
  const [peerIsBlocked, setPeerIsBlocked] = useState(false)
  const [peerBlockedByPeer, setPeerBlockedByPeer] = useState(false)
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false)
  const [unblockConfirmOpen, setUnblockConfirmOpen] = useState(false)
  const [inviteGroupOpen, setInviteGroupOpen] = useState(false)
  const [replyLangOpen, setReplyLangOpen] = useState(false)
  const [linkedChatModeOn, setLinkedChatModeOn] = useState(false)
  const [linkedChatModeAvailable, setLinkedChatModeAvailable] = useState(false)
  const [linkedChatUnavailableHint, setLinkedChatUnavailableHint] = useState('')
  const [linkedNetworkRootId, setLinkedNetworkRootId] = useState<string | null>(null)
  const [showPresenceDot, setShowPresenceDot] = useState(false)
  const [peerPresenceAutoUpdate, setPeerPresenceAutoUpdate] = useState(false)
  const [lifeLedgerInlineSync, setLifeLedgerInlineSync] = useState(false)
  const [settingsTab, setSettingsTab] = useState<ChatSettingsTabId>(initialTab)
  const settingsScrollRef = useRef<HTMLDivElement | null>(null)
  const chatBgFileRef = useRef<HTMLInputElement | null>(null)
  const chatAvatarFileRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setSettingsTab(initialTab)
  }, [conversationKey, initialTab])

  useEffect(() => {
    settingsScrollRef.current?.scrollTo({ top: 0 })
  }, [settingsTab])

  const peerForInvite = inviteGroupFromPeerCharacterId?.trim() || ''
  const canInviteToGroup = !!peerForInvite && !!onInviteCreateGroup && personaContactsForGroup.length > 0

  const load = useCallback(async () => {
    const [row, nextGs] = await Promise.all([personaDb.getChatConversationSettings(conversationKey), personaDb.getGlobalSettings()])
    setSettings(row)
    setGs(nextGs)
    if (nextGs.notificationMode === 'character') {
      const cn = await personaDb.getCharacterNotificationSettings(peerCharacterId)
      setCharacterNotify(cn)
    } else {
      setCharacterNotify(null)
    }
    if (nextGs.busyMode === 'character') {
      const cb = await personaDb.getCharacterBusySettings(peerCharacterId)
      setCharacterBusy(cb)
    } else {
      setCharacterBusy(null)
      const kv = await personaDb.getPhoneKv(`busy-conv:${conversationKey}`)
      setGlobalModeBusyEnabled(typeof kv === 'boolean' ? kv : true)
    }

    // 联动聊天模式：人脉圈共享开关（同根下各相关角色聊天信息页状态一致）
    try {
      const peer = await personaDb.getCharacter(peerCharacterId)
      setPeerIsBlocked(peer?.isBlocked === true)
      setPeerBlockedByPeer(peer?.blockedByPeer === true)
      const rootId = await resolvePrivateChatNetworkRootId(peer)
      const peers = peer ? await listMutualFriendPeersForCharacter(peer) : []
      const available = Boolean(rootId && peers.length > 0)
      setLinkedNetworkRootId(rootId)
      setLinkedChatModeAvailable(available)
      setLinkedChatModeOn(
        available && rootId ? loadMutualFriendLinkedMode(rootId, playerIdentityId) : false,
      )
      if (available) {
        setLinkedChatUnavailableHint('')
      } else {
        setLinkedChatUnavailableHint('当前角色无人脉关系，无法开启联动。')
      }
    } catch {
      setPeerIsBlocked(false)
      setPeerBlockedByPeer(false)
      setLinkedNetworkRootId(null)
      setLinkedChatModeAvailable(false)
      setLinkedChatModeOn(false)
      setLinkedChatUnavailableHint('当前角色无人脉关系，无法开启联动。')
    }

    try {
      setShowPresenceDot(await loadShowChatPresenceDot(conversationKey))
    } catch {
      setShowPresenceDot(false)
    }
    try {
      setPeerPresenceAutoUpdate(await loadPeerPresenceAutoUpdate(conversationKey))
    } catch {
      setPeerPresenceAutoUpdate(false)
    }
    try {
      setLifeLedgerInlineSync(
        await isLifeLedgerInlineSyncEnabled(peerCharacterId, playerIdentityId),
      )
    } catch {
      setLifeLedgerInlineSync(false)
    }
  }, [conversationKey, peerCharacterId, playerIdentityId])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const onChange = () => void load()
    window.addEventListener('wechat-storage-changed', onChange)
    window.addEventListener(LIFE_LEDGER_INLINE_SYNC_CHANGED_EVENT, onChange)
    return () => {
      window.removeEventListener('wechat-storage-changed', onChange)
      window.removeEventListener(LIFE_LEDGER_INLINE_SYNC_CHANGED_EVENT, onChange)
    }
  }, [load])

  const defaults = useMemo(
    () => ({
      isPinned: false,
      isMuted: false,
      hiddenFromMessageList: false,
      notifyEnabled: true,
      showThinkingChain: false,
      forwardHistoryCardEnabled: false,
      pulseDmScreenshotEnabled: false,
      profileImageChangeEnabled: false,
      internetMemeLexiconEnabled: false,
      mimicUserSpeakingStyleEnabled: false,
      isDanmakuMode: false,
      showGroupMemberNicknameInChat: true,
      showGroupRankBadgesInChat: false,
      chatBackground: '',
      lastMessageTime: 0,
    }),
    [],
  )

  const effective = settings
    ? settings
    : ({
        conversationKey,
        peerCharacterId,
        playerIdentityId,
        ...defaults,
        updatedAt: 0,
      } satisfies ChatConversationSettingsRow)

  const effectiveNotifyEnabled =
    gs?.notificationMode === 'character' ? (characterNotify?.notificationEnabled ?? true) : effective.notifyEnabled

  const toggleNotify = useCallback(async () => {
    const next = !effectiveNotifyEnabled
    if (gs?.notificationMode === 'character') {
      await personaDb.putCharacterNotificationSettings({ characterId: peerCharacterId, notificationEnabled: next })
    } else {
      await personaDb.upsertChatConversationSettings({
        conversationKey,
        peerCharacterId,
        playerIdentityId,
        notifyEnabled: next,
      })
    }
    await load()
  }, [
    conversationKey,
    peerCharacterId,
    playerIdentityId,
    effectiveNotifyEnabled,
    gs?.notificationMode,
    load,
  ])

  const applyUserBlock = useCallback(
    async (blocked: boolean) => {
      const cid = peerCharacterId.trim()
      if (!cid) return
      const now = Date.now()
      await personaDb.updateCharacterContactSettings(
        cid,
        blocked
          ? { isBlocked: true, blockedAt: now }
          : { isBlocked: false, blockedAt: undefined },
      )
      setPeerIsBlocked(blocked)
      try {
        await appendPrivateChatBlockSystemNote({
          characterId: cid,
          appPlayerIdentityId: playerIdentityId,
          conversationKey,
          text: blocked
            ? formatWechatUserBlockedSystemNote(peerDisplayName)
            : formatWechatUserUnblockedSystemNote(peerDisplayName),
        })
      } catch {
        /* ignore */
      }
    },
    [conversationKey, peerCharacterId, playerIdentityId, peerDisplayName],
  )

  const applyPeerBlock = useCallback(
    async (blocked: boolean) => {
      const cid = peerCharacterId.trim()
      if (!cid) return
      const now = Date.now()
      await personaDb.updateCharacterContactSettings(
        cid,
        blocked
          ? { blockedByPeer: true, blockedByPeerAt: now }
          : { blockedByPeer: false, blockedByPeerAt: undefined },
      )
      setPeerBlockedByPeer(blocked)
      try {
        await appendPrivateChatBlockSystemNote({
          characterId: cid,
          appPlayerIdentityId: playerIdentityId,
          conversationKey,
          text: blocked
            ? formatWechatPeerBlockedSystemNote(peerDisplayName)
            : formatWechatPeerUnblockedSystemNote(peerDisplayName),
        })
      } catch {
        /* ignore */
      }
    },
    [conversationKey, peerCharacterId, playerIdentityId, peerDisplayName],
  )

  const effectiveBusyEnabled = gs?.busyMode === 'character' ? (characterBusy?.enabled ?? true) : globalModeBusyEnabled
  const toggleBusy = useCallback(async () => {
    const next = !effectiveBusyEnabled
    if (gs?.busyMode === 'character') {
      await personaDb.putCharacterBusySettings({
        characterId: peerCharacterId,
        enabled: next,
        ...(next ? {} : { isBusy: false, busyEndTime: 0, busyReason: '', busyMessages: [] }),
      })
    } else {
      await personaDb.setPhoneKv(`busy-conv:${conversationKey}`, next)
      window.dispatchEvent(new Event('wechat-storage-changed'))
    }
    await load()
  }, [effectiveBusyEnabled, gs?.busyMode, peerCharacterId, conversationKey, load])

  const patch = useCallback(
    async (
      partial: Partial<
        Pick<
          ChatConversationSettingsRow,
          | 'isPinned'
          | 'isDanmakuMode'
          | 'showThinkingChain'
          | 'forwardHistoryCardEnabled'
          | 'pulseDmScreenshotEnabled'
          | 'profileImageChangeEnabled'
          | 'internetMemeLexiconEnabled'
          | 'mimicUserSpeakingStyleEnabled'
          | 'chatBackground'
          | 'chatBackgroundBlur'
          | 'playerChatAvatarUrl'
          | 'stickerRoundTriggerPercent'
          | 'stickerTargetedModeEnabled'
          | 'stickerTargetedGroups'
          | 'stickerTargetedEntries'
          | 'stickerBannedRefs'
          | 'classicEmojiRoundTriggerPercent'
          | 'classicEmojiBannedNames'
          | 'voiceRoundTriggerPercent'
          | 'voiceSynthToneTokensEnabled'
          | 'voiceSynthEmotionEnabled'
          | 'replyOutputLanguage'
          | 'replyVoiceLanguage'
          | 'translationSyncEnabled'
          | 'translationLanguage'
          | 'translationAutoExpand'
          | 'heartWhisperSyncEnabled'
          | 'innerOsSyncEnabled'
          | 'onlineActionNarrationEnabled'
          | 'onlineActionNarrationCountMin'
          | 'onlineActionNarrationCountMax'
          | 'replyBubbleCountEnabled'
          | 'replyBubbleCountMin'
          | 'replyBubbleCountMax'
          | 'imageRoundTriggerPercent'
          | 'imageRoundCountMin'
          | 'imageRoundCountMax'
          | 'imageGenStyleOverrideEnabled'
          | 'imageGenStylePrefixMode'
          | 'imageGenStylePresetId'
          | 'imageGenCustomStylePrefix'
          | 'proactiveMessageEnabled'
          | 'proactiveMessageIntervalSeconds'
          | 'proactiveMessageLastFiredAtMs'
          | 'proactiveMessageVariableIntervalEnabled'
          | 'proactiveMessageVariableIntervalMinSeconds'
          | 'proactiveMessageVariableIntervalMaxSeconds'
          | 'proactiveMessageNextIntervalSeconds'
          | 'recentPrivateInjectAiRounds'
          | 'recentPrivateInjectMode'
          | 'recentPrivateInjectMaxContextTokens'
        >
      > & {
        clearStickerRoundTriggerPercent?: boolean
        clearClassicEmojiRoundTriggerPercent?: boolean
        clearClassicEmojiBannedNames?: boolean
        clearStickerTargetedConfig?: boolean
        clearVoiceRoundTriggerPercent?: boolean
        clearImageRoundTriggerPercent?: boolean
        clearImageRoundCountRange?: boolean
        clearOnlineActionNarrationCountRange?: boolean
        clearReplyBubbleCountRange?: boolean
        clearImageGenStyleOverride?: boolean
        clearProactiveMessageIntervalSeconds?: boolean
        clearProactiveMessageVariableIntervalBounds?: boolean
        clearProactiveMessageSchedule?: boolean
        clearRecentPrivateInjectMaxContextTokens?: boolean
      },
    ) => {
      await personaDb.upsertChatConversationSettings({
        conversationKey,
        peerCharacterId,
        playerIdentityId,
        ...partial,
      })
      await load()
    },
    [conversationKey, peerCharacterId, playerIdentityId, load],
  )

  const emojiProbSummary = summarizeEmojiProbabilitySettings(effective)
  const imageGenSummary = summarizeChatImageGenSettings(effective)
  const voiceStored = effective.voiceRoundTriggerPercent
  const recentInjectRoundsCommitted = resolveRecentPrivateInjectAiRounds(effective)
  const [recentInjectRoundsDraft, setRecentInjectRoundsDraft] = useState(recentInjectRoundsCommitted)
  useEffect(() => {
    setRecentInjectRoundsDraft(recentInjectRoundsCommitted)
  }, [recentInjectRoundsCommitted])
  const actionNarrationCountRange = parseStoredOnlineActionNarrationCountRange(
    effective.onlineActionNarrationCountMin,
    effective.onlineActionNarrationCountMax,
  )
  const actionNarrationCountCustomized = isOnlineActionNarrationCountRangeCustomized(
    effective.onlineActionNarrationCountMin,
    effective.onlineActionNarrationCountMax,
  )
  const [actionNarrationCountMinDraft, setActionNarrationCountMinDraft] = useState(
    actionNarrationCountRange.min,
  )
  const [actionNarrationCountMaxDraft, setActionNarrationCountMaxDraft] = useState(
    actionNarrationCountRange.max,
  )
  useEffect(() => {
    setActionNarrationCountMinDraft(actionNarrationCountRange.min)
    setActionNarrationCountMaxDraft(actionNarrationCountRange.max)
  }, [actionNarrationCountRange.min, actionNarrationCountRange.max])
  const replyBubbleCountOn = isReplyBubbleCountEnabled(effective.replyBubbleCountEnabled)
  const replyBubbleCountRange = parseStoredReplyBubbleCountRange(
    effective.replyBubbleCountMin,
    effective.replyBubbleCountMax,
  )
  const [replyBubbleCountMinDraft, setReplyBubbleCountMinDraft] = useState(
    String(replyBubbleCountRange.min),
  )
  const [replyBubbleCountMaxDraft, setReplyBubbleCountMaxDraft] = useState(
    String(replyBubbleCountRange.max),
  )
  useEffect(() => {
    setReplyBubbleCountMinDraft(String(replyBubbleCountRange.min))
    setReplyBubbleCountMaxDraft(String(replyBubbleCountRange.max))
  }, [replyBubbleCountRange.min, replyBubbleCountRange.max])
  const commitReplyBubbleCountRange = useCallback(
    (minRaw: string, maxRaw: string) => {
      const min = clampReplyBubbleCount(Number(minRaw))
      const max = Math.max(min, clampReplyBubbleCount(Number(maxRaw)))
      setReplyBubbleCountMinDraft(String(min))
      setReplyBubbleCountMaxDraft(String(max))
      void patch({
        replyBubbleCountEnabled: true,
        replyBubbleCountMin: min,
        replyBubbleCountMax: max,
      })
    },
    [patch],
  )
  const recentInjectMode = resolveRecentPrivateInjectMode(effective)
  const recentInjectTokensCommitted =
    resolveRecentPrivateInjectMaxContextTokens(effective) ?? DATING_AI_DEFAULT_CONTEXT_TOKENS
  const recentInjectTokensExplicit = resolveRecentPrivateInjectMaxContextTokens(effective) != null
  const [recentInjectTokensDraft, setRecentInjectTokensDraft] = useState(recentInjectTokensCommitted)
  useEffect(() => {
    setRecentInjectTokensDraft(recentInjectTokensCommitted)
  }, [recentInjectTokensCommitted])
  const proactiveEnabled = effective.proactiveMessageEnabled ?? false
  const proactiveVariableEnabled = isProactiveVariableIntervalEnabled(effective)
  const proactiveIntervalSeconds = resolveProactiveMessageIntervalSeconds(effective)
  const proactiveScheduleSaved = hasProactiveMessageScheduleSaved(effective)
  const proactiveVariableIdleBounds = resolveSavedProactiveVariableIdleBounds(effective)
  const [proactiveIntervalSaving, setProactiveIntervalSaving] = useState(false)
  const [proactiveVariableIntervalSaving, setProactiveVariableIntervalSaving] = useState(false)
  const [proactiveVariableBusyHint, setProactiveVariableBusyHint] = useState(false)

  useEffect(() => {
    if (!proactiveEnabled || !proactiveVariableEnabled) {
      setProactiveVariableBusyHint(false)
      return
    }
    let cancelled = false
    void (async () => {
      const busy = await resolveCharacterExplicitBusyForProactive({
        row: effective,
        now: Date.now(),
      })
      if (!cancelled) setProactiveVariableBusyHint(busy)
    })()
    return () => {
      cancelled = true
    }
  }, [
    proactiveEnabled,
    proactiveVariableEnabled,
    effective,
    conversationKey,
    effectiveBusyEnabled,
    characterBusy?.isBusy,
    characterBusy?.busyEndTime,
    characterBusy?.enabled,
  ])

  const toggleProactiveMessage = useCallback(async () => {
    const next = !proactiveEnabled
    await personaDb.upsertChatConversationSettings({
      conversationKey,
      peerCharacterId,
      playerIdentityId,
      proactiveMessageEnabled: next,
      ...(next ? { clearProactiveMessageSchedule: true } : {}),
    })
    await load()
  }, [conversationKey, peerCharacterId, playerIdentityId, proactiveEnabled, load])

  const saveProactiveInterval = useCallback(
    async (seconds: number) => {
      setProactiveIntervalSaving(true)
      try {
        await patch({
          proactiveMessageIntervalSeconds: seconds,
          proactiveMessageLastFiredAtMs: Date.now(),
        })
      } finally {
        setProactiveIntervalSaving(false)
      }
    },
    [patch],
  )

  const saveProactiveVariableBounds = useCallback(
    async (bounds: ReturnType<typeof resolveProactiveVariableIdleBounds>) => {
      setProactiveVariableIntervalSaving(true)
      try {
        // 保存区间始终按「空闲自定义范围」抽下一次；忙碌拉长只在触达后的下一轮调度里生效
        const nextSeconds = drawProactiveVariableIntervalSeconds(false, {
          proactiveMessageVariableIntervalMinSeconds: bounds.minSeconds,
          proactiveMessageVariableIntervalMaxSeconds: bounds.maxSeconds,
        })
        await patch({
          proactiveMessageVariableIntervalMinSeconds: bounds.minSeconds,
          proactiveMessageVariableIntervalMaxSeconds: bounds.maxSeconds,
          proactiveMessageNextIntervalSeconds: nextSeconds,
          proactiveMessageLastFiredAtMs: Date.now(),
        })
      } finally {
        setProactiveVariableIntervalSaving(false)
      }
    },
    [patch],
  )

  const toggleProactiveVariableInterval = useCallback(async () => {
    const next = !proactiveVariableEnabled
    if (!next) {
      await patch({ proactiveMessageVariableIntervalEnabled: false })
      return
    }
    await patch({
      proactiveMessageVariableIntervalEnabled: true,
      clearProactiveMessageSchedule: true,
    })
  }, [patch, proactiveVariableEnabled])

  const toggleMute = useCallback(async () => {
    await personaDb.updateMuteStatus({
      conversationKey,
      peerCharacterId,
      playerIdentityId,
      isMuted: !effective.isMuted,
    })
    await load()
  }, [conversationKey, peerCharacterId, playerIdentityId, effective.isMuted, load])

  const toggleShowPresenceDot = useCallback(async () => {
    const next = !showPresenceDot
    setShowPresenceDot(next)
    await saveShowChatPresenceDot(conversationKey, next)
    onShowPresenceDotChange?.(next)
  }, [conversationKey, onShowPresenceDotChange, showPresenceDot])

  const togglePeerPresenceAutoUpdate = useCallback(async () => {
    const next = !peerPresenceAutoUpdate
    setPeerPresenceAutoUpdate(next)
    await savePeerPresenceAutoUpdate(conversationKey, next)
  }, [conversationKey, peerPresenceAutoUpdate])

  const toggleLifeLedgerInlineSync = useCallback(async () => {
    const next = !lifeLedgerInlineSync
    setLifeLedgerInlineSync(next)
    await setLifeLedgerInlineSyncEnabled({
      conversationCharacterId: peerCharacterId,
      playerIdentityId,
      enabled: next,
    })
  }, [lifeLedgerInlineSync, peerCharacterId, playerIdentityId])

  const togglePin = useCallback(async () => {
    const next = !effective.isPinned
    await personaDb.updatePinnedStatus({
      conversationKey,
      peerCharacterId,
      playerIdentityId,
      isPinned: next,
    })
    await load()
  }, [conversationKey, peerCharacterId, playerIdentityId, effective.isPinned, load])

  useEffect(() => {
    if (stub !== 'chat-bg') return
    setChatBgDraft((effective.chatBackground ?? '').trim())
    setChatBgBlurDraft(clampChatBackgroundBlur(effective.chatBackgroundBlur))
  }, [stub, effective.chatBackground, effective.chatBackgroundBlur])

  const onPickChatBgFile = useCallback((file: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result ?? '')
      if (!result) return
      setChatBgCropSrc(result)
    }
    reader.readAsDataURL(file)
  }, [])

  const onPickChatAvatarFile = useCallback((file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result ?? '')
      if (!result) return
      setChatAvatarCropSrc(result)
    }
    reader.readAsDataURL(file)
  }, [])

  if (stub === 'chat-avatar') {
    const overrideUrl = (effective.playerChatAvatarUrl ?? '').trim()
    const globalAvatar =
      resolveWechatAppAvatar(state.profile.avatarImageUrl) || state.profile.avatarImageUrl?.trim() || ''
    const previewSrc = overrideUrl
      ? resolveWechatAppAvatar(overrideUrl) || resolvePublicImageUrl(overrideUrl) || overrideUrl
      : globalAvatar
    const hasOverride = !!overrideUrl
    return (
      <div className="flex h-full min-h-0 flex-col bg-[#ededed]">
        <header
          className="shrink-0 border-b border-[#e5e5e5] bg-[#ededed] px-3 pb-3"
          style={{ paddingTop: 'max(12px, env(safe-area-inset-top, 0px))' }}
        >
          <div className="flex w-full items-center">
            <Pressable
              type="button"
              aria-label="返回"
              onClick={() => setStub(null)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            >
              <ArrowLeft className="size-5 text-black" strokeWidth={2} />
            </Pressable>
            <h1 className="min-w-0 flex-1 text-center text-[18px] font-bold text-black">本聊天我的头像</h1>
            <div className="w-10 shrink-0" />
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-4">
          <div className="rounded-[12px] bg-white px-4 py-4" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <p className="text-[15px] font-medium text-black">仅本会话展示</p>
            <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
              设置后，此聊天里你的气泡头像会用这张图；角色讨论你的微信头像时也会按此图理解。未设置时跟随「我」页账号头像。
            </p>
            <div className="mt-4 flex flex-col items-center gap-3">
              <div className="h-24 w-24 overflow-hidden rounded-full border border-[#e5e5e5] bg-[#f2f2f7]">
                {previewSrc ? (
                  <img src={previewSrc} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[12px] text-[#8e8e8e]">无头像</div>
                )}
              </div>
              <p className="text-[12px] text-[#8e8e8e]">{hasOverride ? '当前：本聊天单独头像' : '当前：跟随全局账号头像'}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pressable
                type="button"
                onClick={() => chatAvatarFileRef.current?.click()}
                className="inline-flex h-10 items-center justify-center rounded-[10px] border border-black bg-black px-4 text-[13px] text-white"
              >
                {hasOverride ? '更换头像' : '上传本聊天头像'}
              </Pressable>
              <Pressable
                type="button"
                disabled={!hasOverride}
                onClick={() => {
                  void (async () => {
                    await patch({ playerChatAvatarUrl: '' })
                    setStub(null)
                  })()
                }}
                className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#d0d0d0] bg-white px-4 text-[13px] text-black disabled:opacity-45"
              >
                恢复跟随全局
              </Pressable>
            </div>
            <input
              ref={chatAvatarFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                onPickChatAvatarFile(e.target.files?.[0] ?? null)
                e.currentTarget.value = ''
              }}
            />
          </div>
        </div>
        <ImageCropperModal
          open={!!chatAvatarCropSrc}
          imageSrc={chatAvatarCropSrc ?? ''}
          title="裁剪本聊天头像"
          aspect={1}
          maxSide={1080}
          objectFit="horizontal-cover"
          onCancel={() => setChatAvatarCropSrc(null)}
          onConfirm={async (dataUrl) => {
            const next = await compressAvatarDataUrl(dataUrl, MAX_AVATAR_DATA_URL_LEN)
            if (next.length > MAX_AVATAR_DATA_URL_LEN) {
              window.alert('图片过大，请选择较小的图片。')
              return
            }
            setChatAvatarCropSrc(null)
            await patch({ playerChatAvatarUrl: next })
            setStub(null)
          }}
        />
      </div>
    )
  }

  if (stub === 'chat-bg') {
    const draftTrimmed = chatBgDraft.trim()
    const currentTrimmed = (effective.chatBackground ?? '').trim()
    const canReset = currentTrimmed.length > 0 || chatBgBlurDraft > 0
    const previewBgUrl = draftTrimmed ? resolvePublicImageUrl(draftTrimmed) : ''
    const blurPx = chatBgBlurDraft
    const commitBlur = () => {
      const next = clampChatBackgroundBlur(chatBgBlurDraft)
      if (next === clampChatBackgroundBlur(effective.chatBackgroundBlur)) return
      void patch({ chatBackgroundBlur: next })
    }
    const applyBackground = (nextBg: string) => {
      const trimmed = nextBg.trim()
      setChatBgDraft(trimmed)
      if (trimmed === currentTrimmed) return
      void patch({ chatBackground: trimmed })
    }
    return (
      <div className="flex h-full min-h-0 flex-col bg-[#ededed]">
        <header
          className="shrink-0 border-b border-[#e5e5e5] bg-[#ededed] px-3 pb-3"
          style={{ paddingTop: 'max(12px, env(safe-area-inset-top, 0px))' }}
        >
          <div className="flex w-full items-center">
            <Pressable
              type="button"
              aria-label="返回"
              onClick={() => setStub(null)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            >
              <ArrowLeft className="size-5 text-black" strokeWidth={2} />
            </Pressable>
            <h1 className="min-w-0 flex-1 text-center text-[18px] font-bold text-black">设置当前聊天背景</h1>
            <div className="w-10 shrink-0" />
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-4">
          <div className="rounded-[12px] bg-white px-4 py-4" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            <p className="text-[15px] font-medium text-black">图片地址（URL）</p>
            <input
              value={draftTrimmed.startsWith('data:') ? '' : chatBgDraft}
              onChange={(e) => setChatBgDraft(e.target.value)}
              onBlur={() => {
                const t = chatBgDraft.trim()
                if (!t || t.startsWith('data:')) return
                if (t === currentTrimmed) return
                void patch({ chatBackground: t })
              }}
              placeholder="https://... 粘贴图片链接"
              className="mt-2 h-11 w-full rounded-[10px] border border-[#e5e5e5] bg-white px-3 text-[13px] text-black outline-none"
            />
            <p className="mt-2 text-[12px] text-[#8e8e8e]">
              支持 URL、内置背景与本地上传。选图 / 裁剪 / 点选预设后会立刻应用到本聊天，无需再点应用。
            </p>
            <ChatBackgroundPresetGrid
              selectedDraft={chatBgDraft}
              onSelect={(storagePath) => applyBackground(storagePath)}
            />
            <div className="mt-3 overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-[#f7f7f7]" style={{ aspectRatio: '9 / 16' }}>
              {previewBgUrl ? (
                <img
                  src={previewBgUrl}
                  alt=""
                  className="h-full w-full object-cover"
                  style={
                    blurPx > 0
                      ? { filter: `blur(${Math.min(blurPx, 24)}px)`, transform: 'scale(1.06)' }
                      : undefined
                  }
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[12px] text-[#8e8e8e]">当前使用默认聊天背景</div>
              )}
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[15px] font-medium text-black">背景模糊</p>
                <span className="tabular-nums text-[13px] text-[#8e8e8e]">{blurPx === 0 ? '关' : `${blurPx}px`}</span>
              </div>
              <input
                type="range"
                min={0}
                max={CHAT_BACKGROUND_BLUR_MAX}
                step={1}
                value={blurPx}
                onChange={(e) => setChatBgBlurDraft(clampChatBackgroundBlur(Number(e.target.value)))}
                onPointerUp={commitBlur}
                onKeyUp={commitBlur}
                className="mt-3 w-full accent-black"
                aria-label="背景模糊强度"
              />
              <p className="mt-1.5 text-[12px] text-[#8e8e8e]">拖动即时生效；对自定义背景与默认主题背景都可用。</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pressable
                type="button"
                onClick={() => chatBgFileRef.current?.click()}
                className="inline-flex h-10 items-center justify-center rounded-[10px] border border-black bg-black px-4 text-[13px] text-white"
              >
                本地上传并裁剪
              </Pressable>
              <Pressable
                type="button"
                disabled={!canReset}
                onClick={() => {
                  void (async () => {
                    await patch({ chatBackground: '', chatBackgroundBlur: 0 })
                    setChatBgDraft('')
                    setStub(null)
                  })()
                }}
                className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#d0d0d0] bg-white px-4 text-[13px] text-black disabled:opacity-45"
              >
                恢复默认聊天背景
              </Pressable>
            </div>
            <input
              ref={chatBgFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                onPickChatBgFile(e.target.files?.[0] ?? null)
                e.currentTarget.value = ''
              }}
            />
          </div>
        </div>
        <ImageCropperModal
          open={!!chatBgCropSrc}
          imageSrc={chatBgCropSrc ?? ''}
          title="裁剪聊天背景"
          aspect={9 / 19.5}
          maxSide={1440}
          objectFit="vertical-cover"
          onCancel={() => setChatBgCropSrc(null)}
          onConfirm={(dataUrl) => {
            void (async () => {
              try {
                const next = await compressAvatarDataUrl(dataUrl, MAX_CHAT_BG_DATA_URL_LEN)
                if (next.length > MAX_CHAT_BG_DATA_URL_LEN) {
                  window.alert('图片过大，请选择较小的图片。')
                  return
                }
                setChatBgCropSrc(null)
                setChatBgDraft(next)
                await patch({ chatBackground: next })
              } catch {
                window.alert('图片处理失败，请重试。')
              }
            })()
          }}
        />
      </div>
    )
  }

  if (stub) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-[#ededed]">
        <header
          className="shrink-0 border-b border-[#e5e5e5] bg-[#ededed] px-3 pb-3"
          style={{ paddingTop: 'max(12px, env(safe-area-inset-top, 0px))' }}
        >
          <div className="flex w-full items-center">
            <Pressable
              type="button"
              aria-label="返回"
              onClick={() => setStub(null)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            >
              <ArrowLeft className="size-5 text-black" strokeWidth={2} />
            </Pressable>
            <h1 className="min-w-0 flex-1 text-center text-[18px] font-bold text-black">{STUB_TITLES[stub]}</h1>
            <div className="w-10 shrink-0" />
          </div>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-8">
          <p className="text-center text-[15px] text-[#8e8e8e]">功能开发中，敬请期待</p>
        </div>
        <div className="shrink-0 pb-5" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom, 0px))' }} />
      </div>
    )
  }

  return (
    <SettingsChromeCtx.Provider value={settingsChrome}>
    <DiscordNightCtx.Provider value={discordNight}>
    {pixelChrome ? <PixelFontFaces /> : null}
    {otomeChrome ? <OtomeFontFaces /> : null}
    {y2kJellyChrome ? <Y2kJellyFontFaces /> : null}
    {popComicChrome ? <PopComicFontFaces /> : null}
    {dessertMenuChrome ? <DessertMenuFontFaces /> : null}
    {summerPoolChrome ? <SummerPoolFontFaces /> : null}
    {morandiFogChrome ? <MorandiFogFontFaces /> : null}
    {sakuraStoryChrome ? <SakuraStoryFontFaces /> : null}
    {vaporChrome ? <VaporFontFaces /> : null}
    {nokiaLcdChrome ? <NokiaLcdFontFaces /> : null}
    {winXpChrome ? <WinXpFontFaces /> : null}
    {qq2008Chrome ? <Qq2008FontFaces /> : null}
    <div
      className="relative flex h-full min-h-0 flex-col"
      style={{
        background: otomeChrome
          ? otomeBgGradient()
          : y2kJellyChrome
            ? y2kJellyBgGradient()
            : popComicChrome
              ? popComicBgLayers()
              : dessertMenuChrome
                ? dessertMenuBgLayers()
              : summerPoolChrome
                ? summerPoolBgGradient()
                : morandiFogChrome
                  ? morandiFogBgGradient()
                  : sakuraStoryChrome
                    ? sakuraStoryBgGradient()
                  : vaporChrome
                    ? vaporBgGradient()
                    : undefined,
        backgroundColor: pixelChrome
          ? PIXEL.bg
          : receiptChrome
            ? RECEIPT.bg
            : seoulChrome
              ? SEOUL.bg
              : magazineChrome
                ? MAGAZINE.page
                : pureBlackChrome
                  ? PURE_BLACK.bg
                : discordChrome
                  ? discordPal.chatBg
                : nokiaLcdChrome
                  ? NOKIA_LCD.bg
                  : winXpChrome
                    ? WIN_XP.face
                    : qq2008Chrome
                      ? QQ_2008.face
                      : messengerPal
                        ? messengerPal.pageBg
                      : otomeChrome ||
                          y2kJellyChrome ||
                          popComicChrome ||
                          dessertMenuChrome ||
                          summerPoolChrome ||
                          morandiFogChrome ||
                          sakuraStoryChrome ||
                          vaporChrome
                        ? undefined
                        : '#ededed',
        backgroundSize: popComicChrome
          ? '8px 8px, auto'
          : dessertMenuChrome
            ? '16px 16px, 16px 16px, auto'
            : undefined,
        fontFamily: pixelChrome
          ? PIXEL.font
          : receiptChrome
            ? RECEIPT.font
            : seoulChrome
              ? SEOUL.font
              : magazineChrome
                ? MAGAZINE.serif
                : otomeChrome
                  ? OTOME.font
                  : y2kJellyChrome
                    ? Y2K_JELLY.font
                    : popComicChrome
                      ? POP_COMIC.font
                      : dessertMenuChrome
                        ? DESSERT_MENU.font
                      : summerPoolChrome
                        ? SUMMER_POOL.font
                        : morandiFogChrome
                          ? MORANDI_FOG.font
                          : sakuraStoryChrome
                            ? SAKURA_STORY.font
                          : pureBlackChrome
                            ? PURE_BLACK.font
                          : discordChrome
                            ? discordPal.font
                          : vaporChrome
                            ? VAPOR.font
                            : nokiaLcdChrome
                              ? NOKIA_LCD.font
                              : winXpChrome
                                ? WIN_XP.font
                                : qq2008Chrome
                                  ? QQ_2008.font
                                  : messengerPal
                                    ? messengerPal.font
                                  : undefined,
        color: pixelChrome
          ? PIXEL.white
          : seoulChrome
            ? SEOUL.ink
            : magazineChrome
              ? MAGAZINE.ink
              : otomeChrome
                ? OTOME.ink
                : y2kJellyChrome
                  ? Y2K_JELLY.ink
                  : popComicChrome
                    ? POP_COMIC.ink
                    : dessertMenuChrome
                      ? DESSERT_MENU.ink
                      : summerPoolChrome
                        ? SUMMER_POOL.ink
                        : morandiFogChrome
                          ? MORANDI_FOG.ink
                          : sakuraStoryChrome
                            ? SAKURA_STORY.ink
                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : discordChrome
                            ? discordPal.ink
                          : vaporChrome
                            ? VAPOR.ink
                            : nokiaLcdChrome
                              ? NOKIA_LCD.ink
                              : winXpChrome
                                ? WIN_XP.ink
                                : qq2008Chrome
                                  ? QQ_2008.ink
                                  : messengerPal
                                    ? messengerPal.ink
                                  : undefined,
        ...(messengerPal ? messengerPageShellStyle(messengerPal) : null),
      }}
      data-wx-receipt-settings={receiptChrome ? '1' : undefined}
      data-wx-pixel-settings={pixelChrome ? '1' : undefined}
      data-wx-pixel-scope={pixelChrome ? '1' : undefined}
      data-wx-seoul-settings={seoulChrome ? '1' : undefined}
      data-wx-magazine-settings={magazineChrome ? '1' : undefined}
      data-wx-otome-settings={otomeChrome ? '1' : undefined}
      data-wx-y2k-jelly-settings={y2kJellyChrome ? '1' : undefined}
      data-wx-pop-comic-settings={popComicChrome ? '1' : undefined}
      data-wx-dessert-menu-settings={dessertMenuChrome ? '1' : undefined}
      data-wx-summer-pool-settings={summerPoolChrome ? '1' : undefined}
      data-wx-morandi-fog-settings={morandiFogChrome ? '1' : undefined}
      data-wx-sakura-story-settings={sakuraStoryChrome ? '1' : undefined}
      data-wx-pure-black-settings={pureBlackChrome ? '1' : undefined}
      data-wx-discord-settings={discordChrome ? '1' : undefined}
      data-wx-vapor-settings={vaporChrome ? '1' : undefined}
      data-wx-nokia-lcd-settings={nokiaLcdChrome ? '1' : undefined}
      data-wx-win-xp-settings={winXpChrome ? '1' : undefined}
      data-wx-qq-2008-settings={qq2008Chrome ? '1' : undefined}
      data-wx-messenger-settings={messengerChromeId ?? undefined}
    >
      {summerPoolChrome ? <SummerPoolRoomBackdrop /> : null}
      {morandiFogChrome ? <MorandiFogRoomBackdrop /> : null}
      {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackRoomBackdrop /> : null}
      {discordChrome ? <DiscordRoomBackdrop night={discordNight} /> : null}
      {pureBlackChrome ? <PureBlackFontFaces /> : null}
      {discordChrome ? <DiscordFontFaces night={discordNight} /> : null}
      <header
        className="relative flex shrink-0 items-center gap-2 px-3 pb-3"
        style={{
          paddingTop: 'max(12px, env(safe-area-inset-top, 0px))',
          background:
            otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome || pureBlackChrome || discordChrome
              ? 'transparent'
              : winXpChrome
                ? winXpTitleBarGradient()
                : qq2008Chrome
                  ? qq2008ChromeGradient()
                  : undefined,
          backgroundColor: pixelChrome
            ? PIXEL.chrome
            : receiptChrome
              ? RECEIPT.bg
              : seoulChrome
                ? SEOUL.bg
                : magazineChrome
                  ? MAGAZINE.page
                  : popComicChrome
                    ? POP_COMIC.yellow
                    : dessertMenuChrome
                      ? DESSERT_MENU.headerBg
                    : sakuraStoryChrome
                      ? SAKURA_STORY.headerBg
                    : pureBlackChrome
                      ? PURE_BLACK.bg
                    : discordChrome
                      ? discordPal.deep
                    : nokiaLcdChrome
                      ? NOKIA_LCD.lite
                      : winXpChrome || qq2008Chrome
                        ? undefined
                        : messengerPal
                          ? messengerPal.headerBg
                        : otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                          ? undefined
                          : '#ededed',
          borderBottom: pixelChrome
            ? `2px solid ${PIXEL.white}`
            : receiptChrome
              ? `1px dashed ${RECEIPT.rule}`
              : seoulChrome
                ? `1px solid ${SEOUL.rule}`
                : magazineChrome
                  ? `1px solid ${MAGAZINE.rule}`
                  : otomeChrome
                    ? `1px solid ${OTOME.softPink}`
                    : popComicChrome
                      ? `${POP_COMIC.border}px solid ${POP_COMIC.ink}`
                      : dessertMenuChrome
                        ? `1px solid ${DESSERT_MENU.border}`
                      : sakuraStoryChrome
                        ? `1px solid ${SAKURA_STORY.glassBorder}`
                      : pureBlackChrome
                        ? `1px solid ${PURE_BLACK.line}`
                      : discordChrome
                        ? `1px solid ${discordPal.headerLine}`
                      : summerPoolChrome
                        ? '1px solid rgba(255,255,255,0.45)'
                      : morandiFogChrome
                        ? '1px solid rgba(255,255,255,0.45)'
                      : vaporChrome
                        ? `1px solid ${VAPOR.pink}`
                        : nokiaLcdChrome
                          ? `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`
                          : winXpChrome
                            ? `1px solid ${WIN_XP.titleTop}`
                            : qq2008Chrome
                              ? `1px solid ${QQ_2008.chromeTop}`
                              : messengerPal
                                ? `1px solid ${messengerPal.headerBorder}`
                              : '1px solid #e5e5e5',
          boxShadow: vaporChrome
            ? VAPOR.glowPinkSoft
            : popComicChrome
              ? POP_COMIC.shadow
              : dessertMenuChrome
                ? DESSERT_MENU.shadow
                : sakuraStoryChrome
                  ? SAKURA_STORY.shadow
                : summerPoolChrome
                  ? SUMMER_POOL.shadowSoft
                : morandiFogChrome
                  ? MORANDI_FOG.shadowSoft
                : undefined,
          ...(summerPoolChrome
            ? summerPoolGlassSurface(SUMMER_POOL.glassHeader, {
                border: 'rgba(255,255,255,0.45)',
                radius: 0,
                blur: SUMMER_POOL.blurHeader,
              })
            : morandiFogChrome
              ? morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                  radius: 0,
                  blur: MORANDI_FOG.blur,
                  extraShadow: MORANDI_FOG.shadowSoft,
                })
            : sakuraStoryChrome
              ? sakuraStorySurface(SAKURA_STORY.headerBg, {
                  radius: 0,
                  border: SAKURA_STORY.glassBorder,
                })
            : pureBlackChrome
              ? pureBlackSurface(PURE_BLACK.bg, {
                  radius: 0,
                  border: PURE_BLACK.line,
                })
            : discordChrome
              ? discordSurface(discordPal.deep, {
                  radius: 0,
                  border: discordPal.headerLine,
                })
            : {}),
          zIndex: 1,
        }}
      >
        <div className="flex w-full items-center">
          <Pressable
            type="button"
            aria-label="返回聊天"
            onClick={onClose}
            className={`flex h-10 w-10 shrink-0 items-center justify-center ${
              themedChrome ? '' : 'rounded-full'
            }`}
            style={
              pixelChrome
                ? pixelFontStyle({ fontSize: 16, color: PIXEL.white })
                : receiptChrome
                  ? receiptFontStyle({ fontSize: 16, fontWeight: 700 })
                  : seoulChrome
                    ? seoulFontStyle({ color: SEOUL.ink })
                    : magazineChrome
                      ? magazineBodyStyle({ fontSize: 16, color: MAGAZINE.ink })
                      : otomeChrome
                        ? otomeFontStyle({ fontSize: 16, color: OTOME.ink })
                        : popComicChrome
                          ? popComicFontStyle({ fontSize: 16, fontWeight: 900, color: POP_COMIC.ink })
                          : dessertMenuChrome
                            ? dessertMenuFontStyle({
                                fontSize: 16,
                                fontWeight: 600,
                                color: DESSERT_MENU.chocolate,
                              })
                          : sakuraStoryChrome
                            ? sakuraStoryFontStyle({
                                fontSize: 16,
                                fontWeight: 600,
                                color: SAKURA_STORY.ink,
                              })
                          : pureBlackChrome
                            ? pureBlackFontStyle({
                                fontSize: 16,
                                fontWeight: 500,
                                color: PURE_BLACK.ink,
                              })
                          : discordChrome
                            ? discordFontStyle({
                                fontSize: 16,
                                fontWeight: 500,
                                color: discordPal.ink,
                              })
                          : summerPoolChrome
                            ? summerPoolFontStyle({
                                fontSize: 16,
                                fontWeight: 700,
                                color: SUMMER_POOL.ink,
                              })
                          : morandiFogChrome
                            ? morandiFogFontStyle({
                                fontSize: 16,
                                fontWeight: 700,
                                color: MORANDI_FOG.ink,
                              })
                          : vaporChrome
                            ? vaporFontStyle({ fontSize: 16, color: VAPOR.cyan })
                            : nokiaLcdChrome
                              ? nokiaLcdFontStyle({ fontSize: 16, fontWeight: 700 })
                              : qq2008Chrome
                                ? qq2008FontStyle({
                                    fontSize: 16,
                                    fontWeight: 700,
                                    color: QQ_2008.white,
                                  })
                                : winXpChrome
                                  ? winXpFontStyle({
                                      fontSize: 16,
                                      fontWeight: 700,
                                      color: WIN_XP.titleText,
                                    })
                                  : messengerPal
                                    ? {
                                        fontFamily: messengerPal.font,
                                        fontSize: 16,
                                        fontWeight: 600,
                                        color: messengerPal.headerText,
                                      }
                                  : undefined
            }
          >
            {pixelChrome ||
            receiptChrome ||
            nokiaLcdChrome ||
            winXpChrome ||
            qq2008Chrome ||
            popComicChrome ||
            dessertMenuChrome ||
            sakuraStoryChrome ||
            pureBlackChrome ||
            discordChrome ||
            summerPoolChrome ||
            morandiFogChrome ||
            !!messengerPal ? (
              '←'
            ) : seoulChrome || magazineChrome || otomeChrome || vaporChrome ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke={
                  vaporChrome
                    ? VAPOR.cyan
                    : magazineChrome
                      ? MAGAZINE.ink
                      : otomeChrome
                        ? OTOME.ink
                        : SEOUL.ink
                }
                strokeWidth="1"
                strokeLinecap="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            ) : (
              <ArrowLeft className="size-5 text-black" strokeWidth={2} />
            )}
          </Pressable>
          <h1
            className="min-w-0 flex-1 text-center"
            style={
              pixelChrome
                ? pixelFontStyle({ fontSize: 14, color: PIXEL.yellow })
                : receiptChrome
                  ? receiptFontStyle({ fontSize: 14, fontWeight: 700, letterSpacing: '0.14em' })
                  : seoulChrome
                    ? seoulFontStyle({ fontSize: 16, fontWeight: 500, color: SEOUL.ink })
                    : magazineChrome
                      ? magazineBodyStyle({ fontSize: 17, fontWeight: 500, color: MAGAZINE.ink })
                      : otomeChrome
                        ? otomeFontStyle({ fontSize: 17, fontWeight: 500, color: OTOME.ink })
                        : popComicChrome
                          ? popComicFontStyle({
                              fontSize: 16,
                              fontWeight: 900,
                              color: POP_COMIC.ink,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                            })
                          : dessertMenuChrome
                            ? dessertMenuFontStyle({
                                fontFamily: DESSERT_MENU.serif,
                                fontSize: 17,
                                fontWeight: 600,
                                color: DESSERT_MENU.chocolate,
                                letterSpacing: '0.02em',
                              })
                          : sakuraStoryChrome
                            ? sakuraStoryFontStyle({
                                fontFamily: SAKURA_STORY.rounded,
                                fontSize: 17,
                                fontWeight: 600,
                                color: SAKURA_STORY.ink,
                                letterSpacing: '0.02em',
                              })
                          : pureBlackChrome
                            ? pureBlackFontStyle({
                                fontSize: 17,
                                fontWeight: 600,
                                color: PURE_BLACK.ink,
                                letterSpacing: '0.04em',
                              })
                          : discordChrome
                            ? discordFontStyle({
                                fontSize: 17,
                                fontWeight: 600,
                                color: discordPal.title,
                              })
                          : summerPoolChrome
                            ? summerPoolFontStyle({
                                fontSize: 17,
                                fontWeight: 700,
                                color: SUMMER_POOL.ink,
                              })
                          : morandiFogChrome
                            ? morandiFogFontStyle({
                                fontSize: 17,
                                fontWeight: 700,
                                color: MORANDI_FOG.ink,
                              })
                          : vaporChrome
                            ? vaporFontStyle({
                                fontSize: 16,
                                fontWeight: 500,
                                color: VAPOR.pink,
                                textShadow: `0 0 10px ${VAPOR.pink}`,
                              })
                            : winXpChrome
                              ? winXpFontStyle({
                                  fontSize: 15,
                                  fontWeight: 700,
                                  color: WIN_XP.titleText,
                                  textShadow: '1px 1px 0 rgba(0,0,0,0.35)',
                                })
                              : qq2008Chrome
                                ? qq2008FontStyle({
                                    fontSize: 15,
                                    fontWeight: 700,
                                    color: QQ_2008.white,
                                  })
                                : messengerPal
                                  ? {
                                      fontFamily: messengerPal.font,
                                      fontSize: 17,
                                      fontWeight: 600,
                                      color: messengerPal.headerText,
                                    }
                                : { fontSize: 18, fontWeight: 700, color: '#000' }
            }
          >
            {pixelChrome
              ? 'SYSTEM MENU'
              : receiptChrome
                ? 'CHAT RECEIPT'
                : popComicChrome
                  ? 'CHAT INFO'
                  : dessertMenuChrome
                    ? '今日特选'
                  : sakuraStoryChrome
                    ? '樱花物语'
                  : pureBlackChrome
                    ? '设置'
                  : discordChrome
                    ? '设置'
                  : summerPoolChrome
                    ? '泳池柜'
                    : morandiFogChrome
                      ? '雾感柜'
                      : vaporChrome
                        ? 'CHAT INFO'
                    : qq2008Chrome
                      ? '聊天设置'
                      : '聊天信息'}
          </h1>
          {seoulChrome ? (
            <p className="absolute right-3 top-1/2 -translate-y-1/2" style={seoulLabelStyle()}>
              INFO
            </p>
          ) : null}
          {magazineChrome ? (
            <p className="absolute right-3 top-1/2 -translate-y-1/2" style={magazineCaptionStyle()}>
              INDEX
            </p>
          ) : null}
          {otomeChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={otomeMetaStyle({
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              })}
            >
              ROMANCE
            </p>
          ) : null}
          {popComicChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={popComicMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: POP_COMIC.primary,
              })}
            >
              POW!
            </p>
          ) : null}
          {dessertMenuChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={dessertMenuMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: DESSERT_MENU.primary,
              })}
            >
              MENU
            </p>
          ) : null}
          {sakuraStoryChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={sakuraStoryMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: SAKURA_STORY.accent,
              })}
            >
              SAKURA
            </p>
          ) : null}
          {pureBlackChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={pureBlackMetaStyle({
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: PURE_BLACK.muted,
              })}
            >
              OLED
            </p>
          ) : null}
          {discordChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={discordMetaStyle({
                fontSize: 10,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: discordPal.blurple,
              })}
            >
              DISCORD
            </p>
          ) : null}
          {summerPoolChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={summerPoolMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: SUMMER_POOL.primary,
              })}
            >
              POOL
            </p>
          ) : null}
          {morandiFogChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={morandiFogMetaStyle({
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: MORANDI_FOG.fogBlue,
              })}
            >
              FOG
            </p>
          ) : null}
          <div className="w-10 shrink-0" />
        </div>
      </header>

      <div className="relative z-[1] shrink-0">
        {/* 聊天对象 */}
        <div
          className={`mx-3 mt-4 px-4 py-4 ${
            themedChrome ? '' : 'mx-4 rounded-[12px] bg-white px-5 py-5'
          }`}
          style={
            receiptChrome
              ? {
                  backgroundColor: RECEIPT.bg,
                  borderTop: `1px dashed ${RECEIPT.rule}`,
                  borderBottom: `1px dashed ${RECEIPT.rule}`,
                }
              : pixelChrome
                ? {
                    backgroundColor: PIXEL.chrome,
                    border: `2px solid ${PIXEL.white}`,
                  }
                : seoulChrome
                  ? {
                      backgroundColor: SEOUL.bg,
                      borderTop: `1px solid ${SEOUL.rule}`,
                      borderBottom: `1px solid ${SEOUL.rule}`,
                      boxShadow: 'none',
                      borderRadius: SEOUL.radius,
                    }
                  : magazineChrome
                    ? {
                        backgroundColor: MAGAZINE.page,
                        borderTop: `1px solid ${MAGAZINE.rule}`,
                        borderBottom: `1px solid ${MAGAZINE.rule}`,
                        boxShadow: 'none',
                        borderRadius: 0,
                      }
                    : otomeChrome
                      ? {
                          backgroundColor: OTOME.glass,
                          border: `1px solid ${OTOME.softPink}`,
                          boxShadow: OTOME.shadow,
                          borderRadius: OTOME.panelRadius,
                        }
                      : dessertMenuChrome
                        ? {
                            ...dessertMenuSurface(DESSERT_MENU.white, {
                              radius: DESSERT_MENU.panelRadius,
                            }),
                          }
                      : sakuraStoryChrome
                        ? {
                            ...sakuraStorySurface(SAKURA_STORY.white, {
                              radius: SAKURA_STORY.panelRadius,
                            }),
                          }
                      : pureBlackChrome
                        ? {
                            ...pureBlackSurface(PURE_BLACK.elevate, {
                              radius: PURE_BLACK.radius,
                            }),
                          }
                      : discordChrome
                        ? {
                            ...discordSurface(discordPal.surface, {
                              radius: discordPal.radius,
                              border: discordPal.line,
                            }),
                          }
                      : summerPoolChrome
                        ? {
                            ...summerPoolGlassSurface(SUMMER_POOL.glass, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: SUMMER_POOL.radius,
                            }),
                          }
                      : morandiFogChrome
                        ? {
                            ...morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: MORANDI_FOG.radius,
                            }),
                          }
                      : { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }
          }
        >
          <div className="-mx-1 flex gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-[60px] shrink-0 flex-col items-center">
              {onOpenPeerProfile ? (
                <Pressable
                  type="button"
                  onClick={onOpenPeerProfile}
                  className="flex w-[60px] flex-col items-center border-0 bg-transparent p-0 text-left"
                  aria-label="查看联系人资料"
                >
                  <div
                    className={`h-[60px] w-[60px] shrink-0 overflow-hidden border ${pixelChrome ? '' : 'rounded-full'} ${pureBlackChrome || discordChrome ? '' : 'bg-[#f2f2f7]'}`}
                    style={{
                      borderColor: pixelChrome
                        ? PIXEL.white
                        : pureBlackChrome
                          ? PURE_BLACK.line
                          : discordChrome
                            ? discordPal.line
                          : '#e5e5e5',
                      borderWidth: pixelChrome ? 2 : 1,
                      backgroundColor: pureBlackChrome
                        ? PURE_BLACK.surface
                        : discordChrome
                          ? discordPal.slot
                          : undefined,
                      imageRendering: pixelChrome ? 'pixelated' : undefined,
                    }}
                  >
                    {peerAvatarUrl?.trim() ? (
                      <img
                        src={peerAvatarUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        style={{ imageRendering: pixelChrome ? 'pixelated' : undefined }}
                      />
                    ) : null}
                  </div>
                  <p
                    className="mt-1 line-clamp-2 text-center text-[12px]"
                    style={{
                      marginTop: 4,
                      color: pixelChrome
                        ? PIXEL.mint
                        : pureBlackChrome
                          ? PURE_BLACK.ink
                          : discordChrome
                            ? discordPal.ink
                          : '#000',
                      fontFamily: pixelChrome
                        ? PIXEL.font
                        : pureBlackChrome
                          ? PURE_BLACK.font
                          : discordChrome
                            ? discordPal.font
                          : undefined,
                    }}
                  >
                    {peerDisplayName}
                  </p>
                </Pressable>
              ) : (
                <>
                  <div
                    className={`h-[60px] w-[60px] shrink-0 overflow-hidden border ${pixelChrome ? '' : 'rounded-full'} ${pureBlackChrome || discordChrome ? '' : 'bg-[#f2f2f7]'}`}
                    style={{
                      borderColor: pixelChrome
                        ? PIXEL.white
                        : pureBlackChrome
                          ? PURE_BLACK.line
                          : discordChrome
                            ? discordPal.line
                          : '#e5e5e5',
                      borderWidth: pixelChrome ? 2 : 1,
                      backgroundColor: pureBlackChrome
                        ? PURE_BLACK.surface
                        : discordChrome
                          ? discordPal.slot
                          : undefined,
                      imageRendering: pixelChrome ? 'pixelated' : undefined,
                    }}
                  >
                    {peerAvatarUrl?.trim() ? (
                      <img
                        src={peerAvatarUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        style={{ imageRendering: pixelChrome ? 'pixelated' : undefined }}
                      />
                    ) : null}
                  </div>
                  <p
                    className="mt-1 line-clamp-2 text-center text-[12px]"
                    style={{
                      marginTop: 4,
                      color: pixelChrome
                        ? PIXEL.mint
                        : pureBlackChrome
                          ? PURE_BLACK.ink
                          : discordChrome
                            ? discordPal.ink
                          : '#000',
                      fontFamily: pixelChrome
                        ? PIXEL.font
                        : pureBlackChrome
                          ? PURE_BLACK.font
                          : discordChrome
                            ? discordPal.font
                          : undefined,
                    }}
                  >
                    {peerDisplayName}
                  </p>
                </>
              )}
            </div>
            {canInviteToGroup ? (
              <div className="flex w-[60px] shrink-0 flex-col items-center">
                <Pressable
                  type="button"
                  aria-label="发起群聊"
                  onClick={() => setInviteGroupOpen(true)}
                  className={`flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] border border-dashed ${
                    pureBlackChrome || discordChrome
                      ? 'bg-transparent'
                      : 'border-[#9CA3AF] bg-white text-[#111827]'
                  }`}
                  style={
                    pureBlackChrome
                      ? {
                          borderColor: PURE_BLACK.line,
                          color: PURE_BLACK.ink,
                          backgroundColor: PURE_BLACK.elevate,
                          borderRadius: PURE_BLACK.radius,
                        }
                      : discordChrome
                        ? {
                            borderColor: discordPal.line,
                            color: discordPal.ink,
                            backgroundColor: discordPal.slot,
                            borderRadius: discordPal.radius,
                          }
                      : undefined
                  }
                >
                  <Plus className="size-6" strokeWidth={2} aria-hidden />
                </Pressable>
                <p
                  className={`mt-1 line-clamp-2 text-center text-[12px] ${pureBlackChrome || discordChrome ? '' : 'text-[#9CA3AF]'}`}
                  style={{
                    marginTop: 4,
                    color: pureBlackChrome
                      ? PURE_BLACK.muted
                      : discordChrome
                        ? discordPal.muted
                        : undefined,
                    fontFamily: pureBlackChrome
                      ? PURE_BLACK.font
                      : discordChrome
                        ? discordPal.font
                        : undefined,
                  }}
                >
                  发起群聊
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <ChatSettingsTabBar active={settingsTab} onChange={setSettingsTab} />
      </div>

      <div
        ref={settingsScrollRef}
        className="relative z-[1] min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* 外观 */}
        {settingsTab === 'look' ? (
        <SettingsSection title="聊天外观">
          <ListRow onClick={() => setStub('chat-avatar')} borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">本聊天我的头像</span>
              <p className="mt-1 text-[12px] text-[#8e8e8e]">
                {(effective.playerChatAvatarUrl ?? '').trim() ? '已单独设置' : '跟随全局账号头像'}
              </p>
            </div>
            <SettingsTrail />
          </ListRow>
          <ListRow onClick={() => setStub('chat-bg')} borderBottom>
            <span className="text-[16px] text-black">设置当前聊天背景</span>
            <SettingsTrail />
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">显示在线状态</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">备注旁显示在线圆点，点击可查看状态与想法</p>
            </div>
            <SettingsSwitch on={showPresenceDot} onToggle={() => void toggleShowPresenceDot()} />
          </ListRow>
          <ListRow>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">自行更新在线与想法</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">每轮回复结束按本轮内容判断是否更新</p>
            </div>
            <SettingsSwitch on={peerPresenceAutoUpdate} onToggle={() => void togglePeerPresenceAutoUpdate()} />
          </ListRow>
        </SettingsSection>
        ) : null}

        {/* 消息 */}
        {settingsTab === 'msg' ? (
        <>
        <SettingsSection title="消息与提醒">
          <ListRow onClick={() => setFindHistoryOpen(true)} borderBottom>
            <span className="text-[16px] text-black">查找聊天记录</span>
            <SettingsTrail />
          </ListRow>
          <ListRow borderBottom>
            <span className="text-[16px] text-black">消息免打扰</span>
            <SettingsSwitch on={effective.isMuted} onToggle={() => void toggleMute()} />
          </ListRow>
          <ListRow borderBottom>
            <span className="text-[16px] text-black">通知提醒</span>
            <SettingsSwitch on={effectiveNotifyEnabled} onToggle={() => void toggleNotify()} />
          </ListRow>
          <ListRow borderBottom>
            <span className="text-[16px] text-black">置顶聊天</span>
            <SettingsSwitch on={effective.isPinned} onToggle={() => void togglePin()} />
          </ListRow>
          <ListRow>
            <span className="text-[16px] text-black">弹幕模式</span>
            <SettingsSwitch
              on={effective.isDanmakuMode}
              onToggle={() => void patch({ isDanmakuMode: !effective.isDanmakuMode })}
            />
          </ListRow>
        </SettingsSection>

        <SettingsSection title="聊天管理">
          <ListRow
            onClick={() => {
              if (!personaEditTargetId) {
                window.alert('当前会话未关联可编辑的人设角色（Lumi 需在通讯录绑定人设后编辑）')
                return
              }
              onOpenPersonaEdit(personaEditTargetId)
            }}
            borderBottom
          >
            <span className="text-[16px] text-black">聊天设定</span>
            <SettingsTrail />
          </ListRow>
          {showProactiveMessageSettings ? (
            <>
              <ListRow borderBottom>
                <div className="min-w-0 flex-1 pr-3">
                  <span className="text-[16px] text-black">对方已将我拉黑（剧情）</span>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                    开启后你发的消息带红色感叹号；对方虚构上收不到，但你这边仍能看见。
                  </p>
                </div>
                <SettingsSwitch
                  on={peerBlockedByPeer}
                  onToggle={() => void applyPeerBlock(!peerBlockedByPeer)}
                />
              </ListRow>
              <ListRow
                onClick={() => {
                  if (peerIsBlocked) setUnblockConfirmOpen(true)
                  else setBlockConfirmOpen(true)
                }}
                borderBottom
              >
                <span className={`text-[16px] ${peerIsBlocked ? 'text-black' : 'text-[#fa5151]'}`}>
                  {peerIsBlocked ? '移出黑名单' : '加入黑名单'}
                </span>
                <SettingsTrail />
              </ListRow>
            </>
          ) : null}
          <ListRow onClick={() => setClearOpen(true)} borderBottom>
            <span className="text-[16px] text-black">清空聊天记录</span>
            <SettingsTrail />
          </ListRow>
          <ListRow onClick={() => setStub('complaint')}>
            <span className="text-[16px] text-black">投诉</span>
            <SettingsTrail />
          </ListRow>
        </SettingsSection>
        </>
        ) : null}

        {/* 语言 */}
        {settingsTab === 'reply' ? (
        <>
        <SettingsSection title="回复语言">
          <ListRow stacked>
            <button
              type="button"
              aria-expanded={replyLangOpen}
              onClick={() => setReplyLangOpen((v) => !v)}
              className="flex w-full items-start justify-between gap-3 text-left"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[16px] text-black">文字、语音与翻译</p>
                <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                  {replyLangOpen
                    ? '设定角色文字与语音消息的输出语言，以及气泡下方译文。'
                    : summarizeChatReplyLanguageSettingsRow(effective)}
                </p>
              </div>
              {replyLangOpen ? (
                <ChevronDown className="mt-1 size-4 shrink-0 text-[#c7c7cc]" aria-hidden />
              ) : (
                <SettingsTrail />
              )}
            </button>
            {replyLangOpen ? (
              <div className="mt-3 -mx-4 overflow-hidden rounded-xl border border-[#f0f0f0]">
                <ChatReplyLanguageSettingsBlock
                  settings={effective}
                  onPatch={async (partial) => {
                    await patch(partial)
                  }}
                />
              </div>
            ) : null}
          </ListRow>
        </SettingsSection>
        </>
        ) : null}

        {/* 节奏 */}
        {settingsTab === 'rhythm' ? (
        <>
        <SettingsSection title="角色节奏">
          <ListRow borderBottom>
            <span className="text-[16px] text-black">开启忙碌</span>
            <SettingsSwitch on={effectiveBusyEnabled} onToggle={() => void toggleBusy()} />
          </ListRow>
          {showProactiveMessageSettings ? (
            <ListRow stacked borderBottom>
              <div className="flex w-full items-center justify-between gap-3">
                <span className="text-[16px] text-black">主动消息</span>
                <SettingsSwitch on={proactiveEnabled} onToggle={() => void toggleProactiveMessage()} />
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-[#8e8e8e]">
                开启后须先保存下方间隔，倒计时才会开始；保存前不会触发主动消息，也不会显示「正在输入」。
              </p>
              {proactiveEnabled ? (
                <>
                  <div className="mt-4 flex w-full items-center justify-between gap-3 border-t border-[#f0f0f0] pt-3">
                    <div className="min-w-0 flex-1">
                      <span className="text-[15px] font-medium text-black">灵动间隔</span>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#8e8e8e]">
                        空闲时在自定义区间内随机触达；角色忙碌时下次等待会拉长。
                      </p>
                    </div>
                    <SettingsSwitch
                      on={proactiveVariableEnabled}
                      onToggle={() => void toggleProactiveVariableInterval()}
                    />
                  </div>
                  {proactiveVariableEnabled ? (
                    <>
                      <p className="mt-2 text-[11px] text-[#8e8e8e]">
                        当前模式：
                        {proactiveVariableBusyHint
                          ? formatProactiveVariableIntervalRangeLabel(true, effective)
                          : `约 ${formatProactiveVariableIdleRangeLabel(effective)}`}
                        {proactiveScheduleSaved ? ' · 每次触达后重新随机' : ' · 须保存灵动间隔后才开始倒计时'}
                      </p>
                      {proactiveVariableBusyHint ? (
                        <p className="mt-1 text-[11px] leading-relaxed text-[#b45309]">
                          角色正处于系统忙碌倒计时。你设的空闲区间仍然有效；忙碌结束后会回到该区间。也可关掉上方「开启忙碌」。
                        </p>
                      ) : null}
                      <ProactiveMessageVariableIntervalControl
                        savedBounds={proactiveVariableIdleBounds}
                        scheduleSaved={proactiveScheduleSaved}
                        saving={proactiveVariableIntervalSaving}
                        onSave={(bounds) => void saveProactiveVariableBounds(bounds)}
                      />
                    </>
                  ) : (
                    <ProactiveMessageIntervalControl
                      savedIntervalSeconds={proactiveIntervalSeconds}
                      scheduleSaved={proactiveScheduleSaved}
                      saving={proactiveIntervalSaving}
                      onSave={(seconds) => void saveProactiveInterval(seconds)}
                    />
                  )}
                </>
              ) : null}
            </ListRow>
          ) : null}
          {linkedChatModeAvailable ? (
            <ListRow>
              <div className="flex min-w-0 flex-1 items-center">
                <span className="text-[16px] text-black">联动聊天模式</span>
                <LinkedChatModeHelpButton />
              </div>
              <SettingsSwitch
                on={linkedChatModeOn}
                onToggle={() => {
                  const root = linkedNetworkRootId?.trim()
                  if (!root) return
                  const next = !linkedChatModeOn
                  saveMutualFriendLinkedMode({
                    networkRootId: root,
                    playerIdentityId,
                    enabled: next,
                  })
                  setLinkedChatModeOn(next)
                }}
              />
            </ListRow>
          ) : (
            <ListRow>
              <div className="min-w-0 flex-1 pr-2">
                <div className="flex items-center">
                  <span className="text-[16px] text-[#b0b0b0]">联动聊天模式</span>
                  <LinkedChatModeHelpButton />
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                  {linkedChatUnavailableHint || '当前角色无人脉关系，无法开启联动。'}
                </p>
              </div>
            </ListRow>
          )}
        </SettingsSection>

        {/* 心语 */}
        <SettingsSection title="心语与内心">
          <ListRow borderBottom>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">每轮同步心语</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                下一轮起，整段心语跟气泡写在同一次请求里
              </p>
            </div>
            <SettingsSwitch
              on={effective.heartWhisperSyncEnabled === true}
              onToggle={() =>
                void patch({ heartWhisperSyncEnabled: !(effective.heartWhisperSyncEnabled === true) })
              }
            />
          </ListRow>
          <ListRow>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">每句内心 OS</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                每条文字/语音气泡带一句潜台词，长按或单击查看
              </p>
            </div>
            <SettingsSwitch
              on={effective.innerOsSyncEnabled === true}
              onToggle={() => void patch({ innerOsSyncEnabled: !(effective.innerOsSyncEnabled === true) })}
            />
          </ListRow>
        </SettingsSection>

        <SettingsSection title="人生账本">
          <ListRow>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">同请求更新账本</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                开启后主回复顺带判断本轮新事实（与尾声同一次请求）。老角色请到人生账本点「按记忆对齐」（世界书 + 身份 + 近端 10 轮，不读长期记忆）；本开关不会自动扫完以前的聊天。
              </p>
            </div>
            <SettingsSwitch
              on={lifeLedgerInlineSync}
              onToggle={() => void toggleLifeLedgerInlineSync()}
            />
          </ListRow>
        </SettingsSection>
        </>
        ) : null}

        {/* 回复能力 */}
        {settingsTab === 'reply' ? (
        <SettingsSection title="回复能力">
          <ListRow borderBottom={replyBubbleCountOn}>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">限制每轮回复条数</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                关闭时由模型自行决定本轮气泡条数；开启后按下方最少/最多数字硬性限制（文字/语音/表情包等；不含译文、内心 OS、动描）
              </p>
            </div>
            <SettingsSwitch
              on={replyBubbleCountOn}
              onToggle={() => {
                const next = !replyBubbleCountOn
                if (next) {
                  const range = parseStoredReplyBubbleCountRange(
                    effective.replyBubbleCountMin,
                    effective.replyBubbleCountMax,
                  )
                  void patch({
                    replyBubbleCountEnabled: true,
                    replyBubbleCountMin: range.min,
                    replyBubbleCountMax: range.max,
                  })
                } else {
                  void patch({ replyBubbleCountEnabled: false })
                }
              }}
            />
          </ListRow>
          {replyBubbleCountOn ? (
            <ListRow stacked borderBottom>
              <div className="w-full">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[14px] text-[#8e8e8e]">当前范围</span>
                  <span className="text-[14px] text-[#576b95]" style={phoneNumStyle}>
                    {formatReplyBubbleCountRangeLabel({
                      min: clampReplyBubbleCount(Number(replyBubbleCountMinDraft)),
                      max: Math.max(
                        clampReplyBubbleCount(Number(replyBubbleCountMinDraft)),
                        clampReplyBubbleCount(Number(replyBubbleCountMaxDraft)),
                      ),
                    })}{' '}
                    条
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[12px] text-[#8e8e8e]">最少</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={1}
                      value={replyBubbleCountMinDraft}
                      onChange={(e) => setReplyBubbleCountMinDraft(e.target.value)}
                      onBlur={() =>
                        commitReplyBubbleCountRange(replyBubbleCountMinDraft, replyBubbleCountMaxDraft)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          ;(e.target as HTMLInputElement).blur()
                        }
                      }}
                      className="h-10 w-full rounded-[10px] border border-[#e5e5e5] bg-[#f7f7f7] px-3 text-[16px] text-black outline-none focus:border-[#07c160]"
                      style={phoneNumStyle}
                      aria-label="每轮回复最少条数"
                    />
                  </label>
                  <span className="pt-5 text-[14px] text-[#8e8e8e]">～</span>
                  <label className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[12px] text-[#8e8e8e]">最多</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={1}
                      value={replyBubbleCountMaxDraft}
                      onChange={(e) => setReplyBubbleCountMaxDraft(e.target.value)}
                      onBlur={() =>
                        commitReplyBubbleCountRange(replyBubbleCountMinDraft, replyBubbleCountMaxDraft)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          ;(e.target as HTMLInputElement).blur()
                        }
                      }}
                      className="h-10 w-full rounded-[10px] border border-[#e5e5e5] bg-[#f7f7f7] px-3 text-[16px] text-black outline-none focus:border-[#07c160]"
                      style={phoneNumStyle}
                      aria-label="每轮回复最多条数"
                    />
                  </label>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#8e8e8e]">
                  直接填写整数即可，最多条数不设上限；未填或非法时按{' '}
                  <span style={phoneNumStyle}>
                    {REPLY_BUBBLE_DEFAULT_COUNT_MIN}～{REPLY_BUBBLE_DEFAULT_COUNT_MAX}
                  </span>{' '}
                  校正
                </p>
              </div>
            </ListRow>
          ) : null}
          <ListRow borderBottom={effective.onlineActionNarrationEnabled !== true}>
            <div className="min-w-0 flex-1 pr-3">
              <span className="text-[16px] text-black">线上动描模式</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                居中旁白描写对方手机侧动作（你能看见；旁白默认简体中文）；剧情里对方不会默认你知情，除非气泡里说出来。总结记忆时会参考动描
              </p>
            </div>
            <SettingsSwitch
              on={effective.onlineActionNarrationEnabled === true}
              onToggle={() =>
                void patch({
                  onlineActionNarrationEnabled: !(effective.onlineActionNarrationEnabled === true),
                })
              }
            />
          </ListRow>
          {effective.onlineActionNarrationEnabled === true ? (
            <ListRow stacked borderBottom>
              <div className="w-full">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="text-[16px] text-black">每轮动描条数</span>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                      与气泡穿插的居中旁白条数范围；模型按此范围输出，超出上限会裁切
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
                    <span className="text-[14px] text-[#576b95]">
                      <span style={phoneNumStyle}>
                        {formatOnlineActionNarrationCountRangeLabel({
                          min: actionNarrationCountMinDraft,
                          max: actionNarrationCountMaxDraft,
                        })}
                      </span>{' '}
                      条
                    </span>
                    {actionNarrationCountCustomized ? (
                      <button
                        type="button"
                        className="text-[12px] text-[#576b95]"
                        onClick={() => void patch({ clearOnlineActionNarrationCountRange: true })}
                      >
                        恢复默认
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#8e8e8e]">
                        默认{' '}
                        <span style={phoneNumStyle}>
                          {ONLINE_ACTION_NARRATION_DEFAULT_COUNT_MIN}～
                          {ONLINE_ACTION_NARRATION_DEFAULT_COUNT_MAX}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-2">
                  <div className="flex items-center justify-between text-[12px] text-[#8e8e8e]">
                    <span>最少条数</span>
                    <span style={phoneNumStyle}>{actionNarrationCountMinDraft} 条</span>
                  </div>
                  <CommitOnReleaseRangeInput
                    min={ONLINE_ACTION_NARRATION_COUNT_LIMIT_MIN}
                    max={ONLINE_ACTION_NARRATION_COUNT_LIMIT_MAX}
                    step={1}
                    value={actionNarrationCountRange.min}
                    onDraftChange={setActionNarrationCountMinDraft}
                    onCommit={(raw) => {
                      const min = clampOnlineActionNarrationCount(raw)
                      const max = Math.max(min, actionNarrationCountMaxDraft)
                      setActionNarrationCountMinDraft(min)
                      setActionNarrationCountMaxDraft(max)
                      void patch({
                        onlineActionNarrationCountMin: min,
                        onlineActionNarrationCountMax: max,
                      })
                    }}
                    className="mt-1 w-full accent-black"
                    variant={settingsRangeVariant(settingsChrome)}
                    discordNight={discordNight}
                    aria-label="每轮动描最少条数"
                  />
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[12px] text-[#8e8e8e]">
                    <span>最多条数</span>
                    <span style={phoneNumStyle}>{actionNarrationCountMaxDraft} 条</span>
                  </div>
                  <CommitOnReleaseRangeInput
                    min={ONLINE_ACTION_NARRATION_COUNT_LIMIT_MIN}
                    max={ONLINE_ACTION_NARRATION_COUNT_LIMIT_MAX}
                    step={1}
                    value={actionNarrationCountRange.max}
                    onDraftChange={setActionNarrationCountMaxDraft}
                    onCommit={(raw) => {
                      const max = clampOnlineActionNarrationCount(raw)
                      const min = Math.min(actionNarrationCountMinDraft, max)
                      setActionNarrationCountMinDraft(min)
                      setActionNarrationCountMaxDraft(max)
                      void patch({
                        onlineActionNarrationCountMin: min,
                        onlineActionNarrationCountMax: max,
                      })
                    }}
                    className="mt-1 w-full accent-black"
                    variant={settingsRangeVariant(settingsChrome)}
                    discordNight={discordNight}
                    aria-label="每轮动描最多条数"
                  />
                </div>
              </div>
            </ListRow>
          ) : null}
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">回复思维链（CoT）</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                注入后台推演步骤，更细致但更耗 token；关闭仍保留换行分条等输出格式
              </p>
            </div>
            <SettingsSwitch
              on={effective.showThinkingChain}
              onToggle={() => void patch({ showThinkingChain: !effective.showThinkingChain })}
            />
          </ListRow>
          <ListRow stacked borderBottom>
            <div className="w-full">
              <div className="mb-2">
                <span className="text-[16px] text-black">线上近端注入</span>
                <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                  二选一：按字数上限装填「上下文原文」，或只带最近 N 轮原文。线下约会互注线上时共用本会话设置。
                </p>
              </div>
              {pixelChrome ? (
                <div className="mb-3">
                  <PixelSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : receiptChrome ? (
                <div className="mb-3">
                  <ReceiptSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : seoulChrome ? (
                <div className="mb-3">
                  <SeoulSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : magazineChrome ? (
                <div className="mb-3">
                  <MagazineSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : otomeChrome ? (
                <div className="mb-3">
                  <OtomeSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : y2kJellyChrome ? (
                <div className="mb-3">
                  <Y2kJellySegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : popComicChrome ? (
                <div className="mb-3">
                  <PopComicSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : dessertMenuChrome ? (
                <div className="mb-3">
                  <DessertMenuSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : sakuraStoryChrome ? (
                <div className="mb-3">
                  <SakuraStorySegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : pureBlackChrome ? (
                <div className="mb-3">
                  <PureBlackSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : discordChrome ? (
                <div className="mb-3">
                  <DiscordSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                    night={discordNight}
                  />
                </div>
              ) : summerPoolChrome ? (
                <div className="mb-3">
                  <SummerPoolSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : morandiFogChrome ? (
                <div className="mb-3">
                  <MorandiFogSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : vaporChrome ? (
                <div className="mb-3">
                  <VaporSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : nokiaLcdChrome ? (
                <div className="mb-3">
                  <NokiaLcdSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : (
                <div className="mb-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void patch({ recentPrivateInjectMode: 'full_text' })}
                    className={`rounded-lg border px-2.5 py-1.5 text-[13px] ${
                      recentInjectMode === 'full_text'
                        ? 'border-black bg-black text-white'
                        : 'border-[#e5e5e5] bg-white text-[#525252]'
                    }`}
                  >
                    上下文原文
                  </button>
                  <button
                    type="button"
                    onClick={() => void patch({ recentPrivateInjectMode: 'near_rounds' })}
                    className={`rounded-lg border px-2.5 py-1.5 text-[13px] ${
                      recentInjectMode === 'near_rounds'
                        ? 'border-black bg-black text-white'
                        : 'border-[#e5e5e5] bg-white text-[#525252]'
                    }`}
                  >
                    近端轮数
                  </button>
                </div>
              )}
              {recentInjectMode === 'near_rounds' ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-[14px] text-black">最近 N 轮原文</span>
                      <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                        必注最近 N 轮对方回复原文（含其间用户消息），不依赖总结游标。同一轮连发多气泡仍计 1 轮。选中轮次按原文全文注入，不设 token / 字数上限。
                        <span style={phoneNumStyle}>0</span> = 关闭。
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
                      <span className="text-[14px] text-[#576b95]">
                        <span style={phoneNumStyle}>{recentInjectRoundsDraft}</span> 轮
                      </span>
                      {typeof effective.recentPrivateInjectAiRounds === 'number' &&
                      effective.recentPrivateInjectAiRounds !== MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS ? (
                        <button
                          type="button"
                          className="text-[12px] text-[#576b95]"
                          onClick={() =>
                            void patch({
                              recentPrivateInjectAiRounds: MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS,
                            })
                          }
                        >
                          恢复默认
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <CommitOnReleaseRangeInput
                    min={0}
                    max={MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS_MAX}
                    step={1}
                    value={recentInjectRoundsCommitted}
                    onDraftChange={setRecentInjectRoundsDraft}
                    onCommit={(n) => void patch({ recentPrivateInjectAiRounds: n })}
                    className="mt-2 w-full accent-black"
                    variant={settingsRangeVariant(settingsChrome)}
                    discordNight={discordNight}
                    aria-label="近端原文轮数"
                  />
                  <div
                    className="mt-1 flex justify-between text-[11px] text-[#8e8e8e]"
                    style={
                      receiptChrome
                        ? receiptMetaStyle({ fontSize: 10, letterSpacing: '0.06em' })
                        : seoulChrome
                          ? seoulLabelStyle({ textTransform: 'none', letterSpacing: '0.12em' })
                          : otomeChrome
                            ? otomeMetaStyle({ fontSize: 11 })
                            : undefined
                    }
                  >
                    <span>
                      <span style={phoneNumStyle}>0</span> 关闭
                    </span>
                    <span>
                      默认 <span style={phoneNumStyle}>{MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS}</span>
                    </span>
                    <span>
                      <span style={phoneNumStyle}>{MEMORY_RECENT_PRIVATE_CHAT_INJECT_AI_ROUNDS_MAX}</span> 最大
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-[14px] text-black">最大上下文 Token</span>
                      <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                        自最新往历史装填线上原文，按字数预算截断。与约会页线下上下文设置互通。
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
                      <span className="text-[14px] text-[#576b95]">
                        <span style={phoneNumStyle}>{recentInjectTokensDraft.toLocaleString()}</span>
                      </span>
                      {recentInjectTokensExplicit ? (
                        <button
                          type="button"
                          className="text-[12px] text-[#576b95]"
                          onClick={() =>
                            void patch({ clearRecentPrivateInjectMaxContextTokens: true })
                          }
                        >
                          恢复默认档
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#8e8e8e]">默认档</span>
                      )}
                    </div>
                  </div>
                  <CommitOnReleaseRangeInput
                    min={DATING_AI_MIN_CONTEXT_TOKENS}
                    max={DATING_AI_MAX_CONTEXT_TOKENS}
                    step={1000}
                    value={recentInjectTokensCommitted}
                    onDraftChange={setRecentInjectTokensDraft}
                    onCommit={(n) =>
                      void patch({
                        recentPrivateInjectMaxContextTokens: clampDatingMaxContextTokens(n),
                      })
                    }
                    className="mt-2 w-full accent-black"
                    variant={settingsRangeVariant(settingsChrome)}
                    discordNight={discordNight}
                    aria-label="线上上下文最大 Token"
                  />
                  <div
                    className="mt-1 flex justify-between text-[11px] text-[#8e8e8e]"
                    style={otomeChrome ? otomeMetaStyle({ fontSize: 11 }) : undefined}
                  >
                    <span>
                      <span style={phoneNumStyle}>{DATING_AI_MIN_CONTEXT_TOKENS.toLocaleString()}</span>
                    </span>
                    <span>
                      约{' '}
                      <span style={phoneNumStyle}>
                        {privateInjectCharCapFromMaxContextTokens(recentInjectTokensDraft).toLocaleString()}
                      </span>{' '}
                      字
                    </span>
                    <span>
                      <span style={phoneNumStyle}>{DATING_AI_MAX_CONTEXT_TOKENS.toLocaleString()}</span>
                    </span>
                  </div>
                </>
              )}
            </div>
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">转发聊天记录卡片</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">剧情需要时可输出伪造私聊记录卡片</p>
            </div>
            <SettingsSwitch
              on={effective.forwardHistoryCardEnabled}
              onToggle={() => void patch({ forwardHistoryCardEnabled: !effective.forwardHistoryCardEnabled })}
            />
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">微博私信截图</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                角色可把微博私信对话合成截图发到本聊天
              </p>
            </div>
            <SettingsSwitch
              on={effective.pulseDmScreenshotEnabled}
              onToggle={() =>
                void patch({ pulseDmScreenshotEnabled: !effective.pulseDmScreenshotEnabled })
              }
            />
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">换头像 / 朋友圈背景</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                允许角色响应用户发图，输出换头像 / 换背景指令
              </p>
            </div>
            <SettingsSwitch
              on={effective.profileImageChangeEnabled}
              onToggle={() => void patch({ profileImageChangeEnabled: !effective.profileImageChangeEnabled })}
            />
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">网络玩梗词库</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                轻松轮次加点梗感；对方认真倾诉时自动收梗
              </p>
            </div>
            <SettingsSwitch
              on={effective.internetMemeLexiconEnabled}
              onToggle={() => void patch({ internetMemeLexiconEnabled: !effective.internetMemeLexiconEnabled })}
            />
          </ListRow>
          <ListRow>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">语气同化</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                线上私聊与线下约会均生效；优先对齐私藏侧写里的口头禅与语言风格，关系越近越可能下意识贴近；人设不变
              </p>
            </div>
            <SettingsSwitch
              on={effective.mimicUserSpeakingStyleEnabled}
              onToggle={() =>
                void patch({
                  mimicUserSpeakingStyleEnabled: !effective.mimicUserSpeakingStyleEnabled,
                })
              }
            />
          </ListRow>
        </SettingsSection>
        ) : null}

        {/* 媒体 */}
        {settingsTab === 'media' ? (
        <SettingsSection title="媒体发送">
          <ListRow onClick={() => setEmojiProbOpen(true)} borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">表情包发送概率</span>
              <p className="mt-1 text-[12px] text-[#8e8e8e]">{emojiProbSummary}</p>
            </div>
            <SettingsTrail />
          </ListRow>
          <ListRow stacked borderBottom>
            <div>
              <span className="text-[16px] text-black">语音消息每轮触发概率</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                该轮会不会出现语音（门槛，不是条数）。未定制时默认约{' '}
                <span style={phoneNumStyle}>{VOICE_PROTOCOL_DEFAULT_ROUND_TRIGGER_PERCENT}%</span>
              </p>
              <RoundTriggerPercentControl
                stored={voiceStored}
                onChange={(percent) => void patch({ voiceRoundTriggerPercent: percent })}
                onResetDefault={() => void patch({ clearVoiceRoundTriggerPercent: true })}
              />
            </div>
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">语音合成语气词</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                开启后脚本可插入 laughs / sighs 等英文语气词；部分音色不适配，默认关闭
              </p>
            </div>
            <SettingsSwitch
              on={effective.voiceSynthToneTokensEnabled === true}
              onToggle={() =>
                void patch({
                  voiceSynthToneTokensEnabled: !(effective.voiceSynthToneTokensEnabled === true),
                })
              }
            />
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">语音合成情绪词</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">
                开启后脚本可带 {'{happy}'} 等情绪标签并参与合成；部分音色不适配，默认关闭
              </p>
            </div>
            <SettingsSwitch
              on={effective.voiceSynthEmotionEnabled === true}
              onToggle={() =>
                void patch({
                  voiceSynthEmotionEnabled: !(effective.voiceSynthEmotionEnabled === true),
                })
              }
            />
          </ListRow>
          <ListRow borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">支持发图</span>
              <p className="mt-1 text-[12px] leading-relaxed text-[#8e8e8e]">关闭后不注入发图协议，也不展示图片占位</p>
            </div>
            <SettingsSwitch
              on={isCharacterImageSendSupported(effective.imageRoundTriggerPercent)}
              onToggle={() => {
                if (isCharacterImageSendSupported(effective.imageRoundTriggerPercent)) {
                  void patch({ clearImageRoundTriggerPercent: true })
                } else {
                  void patch({ imageRoundTriggerPercent: 100 })
                }
              }}
            />
          </ListRow>
          <ListRow onClick={() => setImageGenOpen(true)} borderBottom>
            <div className="min-w-0 flex-1">
              <span className="text-[16px] text-black">AI 配图与形象</span>
              <p className="mt-1 text-[12px] text-[#8e8e8e]">{imageGenSummary}</p>
            </div>
            <SettingsTrail />
          </ListRow>
          <ListRow onClick={() => setStub('voice')}>
            <span className="text-[16px] text-black">主动语音电话</span>
            <Phone className="size-4 shrink-0 text-[#c7c7cc]" aria-hidden />
          </ListRow>
        </SettingsSection>
        ) : null}

        <div className="h-5 shrink-0" style={{ minHeight: 'max(20px, env(safe-area-inset-bottom, 0px))' }} />
      </div>

      {clearOpen ? (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/45 px-6">
          <div className="w-full max-w-[320px] overflow-hidden rounded-[14px] bg-white">
            <div className="p-5 pb-4">
              <p className="text-[16px] font-medium text-black">清空聊天记录</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#666666]">
                可选：仅隐藏聊天界面中的历史气泡（本地记录仍在，角色仍会参考）；或彻底删除本地消息（清除模型上下文参考）。两种操作都会在手机桌面「回收站」留下快照（限期保留），如需找回聊天记录可前往尝试恢复。
              </p>
            </div>
            <div className="flex flex-col border-t border-[#e5e5e5]">
              <button
                type="button"
                className="h-11 w-full text-[16px] font-medium text-[#fa5151] transition-colors active:bg-[#fff1f1]"
                onClick={() => {
                  void (async () => {
                    await personaDb.deleteAllWeChatMessagesForConversation(conversationKey, {
                      keepInMessageList: true,
                    })
                    setClearOpen(false)
                    ;(onHistoryCleared ?? onClose)()
                  })()
                }}
              >
                彻底删除（清除上下文）
              </button>
              <div className="h-px w-full bg-[#e5e5e5]" aria-hidden />
              <button
                type="button"
                className="h-11 w-full text-[16px] text-[#576b95] transition-colors active:bg-[#f2f2f2]"
                onClick={() => {
                  void (async () => {
                    await personaDb.hideWeChatConversationHistoryFromUiKeepAiContext(conversationKey, {
                      keepInMessageList: true,
                    })
                    setClearOpen(false)
                    ;(onHistoryCleared ?? onClose)()
                  })()
                }}
              >
                仅清空界面（保留 AI 参考）
              </button>
              <div className="h-px w-full bg-[#e5e5e5]" aria-hidden />
              <button
                type="button"
                className="h-11 w-full text-[16px] text-[#666666] transition-colors active:bg-[#f2f2f2]"
                onClick={() => setClearOpen(false)}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {blockConfirmOpen ? (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/45 px-6">
          <div className="w-full max-w-[320px] overflow-hidden rounded-[14px] bg-white">
            <div className="p-5 pb-4">
              <p className="text-[16px] font-medium text-black">加入黑名单</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#666666]">
                加入后聊天页会提示「已将XX拉入黑名单」。双方都可继续发消息，但对方虚构上收不到；被拉黑方发出的消息会带红色感叹号与「消息发送失败」。备注旁会出现红色感叹号。
              </p>
            </div>
            <div className="flex border-t border-[#e5e5e5]">
              <button
                type="button"
                className="h-11 flex-1 text-[16px] text-[#666666] transition-colors active:bg-[#f2f2f2]"
                onClick={() => setBlockConfirmOpen(false)}
              >
                取消
              </button>
              <div className="w-px bg-[#e5e5e5]" aria-hidden />
              <button
                type="button"
                className="h-11 flex-1 text-[16px] font-medium text-[#fa5151] transition-colors active:bg-[#fff1f1]"
                onClick={() => {
                  void (async () => {
                    await applyUserBlock(true)
                    setBlockConfirmOpen(false)
                    onClose()
                  })()
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {unblockConfirmOpen ? (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/45 px-6">
          <div className="w-full max-w-[320px] overflow-hidden rounded-[14px] bg-white">
            <div className="p-5 pb-4">
              <p className="text-[16px] font-medium text-black">移出黑名单</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#666666]">
                移出后可再次收到对方消息。对方不知道你拉黑期间看过哪些「未送达」气泡。
              </p>
            </div>
            <div className="flex border-t border-[#e5e5e5]">
              <button
                type="button"
                className="h-11 flex-1 text-[16px] text-[#666666] transition-colors active:bg-[#f2f2f2]"
                onClick={() => setUnblockConfirmOpen(false)}
              >
                取消
              </button>
              <div className="w-px bg-[#e5e5e5]" aria-hidden />
              <button
                type="button"
                className="h-11 flex-1 text-[16px] font-medium text-black transition-colors active:bg-[#f2f2f2]"
                onClick={() => {
                  void (async () => {
                    await applyUserBlock(false)
                    setUnblockConfirmOpen(false)
                  })()
                }}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {inviteGroupOpen && canInviteToGroup ? (
        <div className="absolute inset-0 z-[120] flex min-h-0 flex-col bg-[#FFFFFF]">
          <CreateGroupPickContactsSheet
            open
            title="选择群成员"
            lockedCharacterIds={[peerForInvite]}
            contacts={personaContactsForGroup}
            minExtraSelections={1}
            onClose={() => setInviteGroupOpen(false)}
            onConfirm={(extra) => {
              void Promise.resolve(onInviteCreateGroup?.(extra)).finally(() => setInviteGroupOpen(false))
            }}
          />
        </div>
      ) : null}

      <AnimatePresence>
        {emojiProbOpen ? (
          <motion.div
            key="wx-emoji-probability-settings"
            initial={disableTransitions ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={disableTransitions ? { x: 0 } : { x: '100%' }}
            transition={disableTransitions ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-[85] flex min-h-0 flex-col overflow-hidden bg-[#ededed]"
          >
            <ChatEmojiProbabilitySettingsScreen
              peerDisplayName={peerDisplayName}
              settings={effective}
              onClose={() => setEmojiProbOpen(false)}
              onPatch={async (partial: ChatEmojiProbabilityPatch) => {
                await patch(partial)
              }}
            />
          </motion.div>
        ) : null}
        {imageGenOpen ? (
          <motion.div
            key="wx-image-gen-settings"
            initial={disableTransitions ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={disableTransitions ? { x: 0 } : { x: '100%' }}
            transition={disableTransitions ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-[86] flex min-h-0 flex-col overflow-hidden bg-[#ededed]"
          >
            <ChatImageGenSettingsScreen
              peerDisplayName={peerDisplayName}
              peerCharacterId={peerCharacterId}
              playerIdentityId={playerIdentityId}
              settings={effective}
              onClose={() => setImageGenOpen(false)}
              onPatch={async (partial: ChatImageGenSettingsPatch) => {
                await patch(partial)
              }}
            />
          </motion.div>
        ) : null}
        {findHistoryOpen ? (
          <motion.div
            key="wx-find-chat-history"
            initial={disableTransitions ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={disableTransitions ? { x: 0 } : { x: '100%' }}
            transition={disableTransitions ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-[80] flex min-h-0 flex-col overflow-hidden bg-[#f5f5f5]"
          >
            <ChatFindChatHistoryScreen
              conversationKey={conversationKey}
              peerCharacterId={peerCharacterId}
              peerDisplayName={peerDisplayName}
              peerAvatarUrl={peerAvatarUrl}
              onBack={() => setFindHistoryOpen(false)}
              onJumpToChatMessage={(id) => {
                onJumpToChatMessage(id)
                setFindHistoryOpen(false)
                onClose()
              }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
    </DiscordNightCtx.Provider>
    </SettingsChromeCtx.Provider>
  )
}
