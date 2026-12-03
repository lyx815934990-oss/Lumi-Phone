/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { personaDb, pullPhoneKvWithLocalStorageLegacy } from './apps/wechat/newFriendsPersona/idb'
import { wechatChatRoomBgFallbackColor } from './apps/wechat/wechatChatRoomBg'
import {
  isLumiDefaultBubbleShape,
  mergeWeChatBubbleGlobal,
  migrateMislabeledLumiDefaultBubble,
  TWITTER_X_BUBBLE_PRESET,
  TWITTER_X_NIGHT_BUBBLE_PRESET,
  TWITTER_X_PRESET_MARK,
  TWITTER_X_NIGHT_MARK,
  WECHAT_APP_CLASSIC_BUBBLE_PRESET,
  WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET,
  WECHAT_CLASSIC_PRESET_MARK,
  WECHAT_CLASSIC_NIGHT_MARK,
} from './apps/wechat/wechatBubblePresets'
import { twitterXSpecialSkinOverrides, TWITTER_X_FONT_STACK } from './apps/wechat/wechatBubbleTwitterUi'
import { wechatClassicSpecialSkinOverrides } from './apps/wechat/wechatBubbleWechatUi'
import { normalizeWeChatBubbleSideFont } from './apps/wechat/wechatBubbleSideFonts'
import { isLegacyWeChatLockedFontStack } from './apps/wechat/wechatBubbleTemplateFonts'
import {
  emptyWeChatAvatarChrome,
  normalizeWeChatAvatarChrome,
} from './apps/wechat/wechatAvatarChrome'
import {
  emptyBubbleEdgeStickers,
  normalizeBubbleEdgeStickers,
} from './apps/wechat/bubbleEdgeStickers'
import {
  emptyBubbleFrames,
  normalizeBubbleFrames,
} from './apps/wechat/bubbleFrame'
import {
  emptyAvatarStickers,
  normalizeAvatarStickers,
} from './apps/wechat/avatarStickers'
import {
  emptyBubbleBadges,
  normalizeBubbleBadges,
} from './apps/wechat/bubbleBadge'
import { bumpWeChatPersonaContactsUserMutation } from './apps/wechat/wechatPersonaContactsUserMutation'
import {
  readEnableSplashScreenSync,
  writeEnableSplashScreenSync,
} from './boot/splashPref'
import {
  DEFAULT_CUSTOMIZATION,
  DEFAULT_PERSONAL_CARD_BG_PATH,
  DEFAULT_PERSONAL_CARD_PROFILE,
  DEFAULT_WECHAT_CHAT_WALLPAPER_PATH,
  DEFAULT_WECHAT_UI_FONT_FAMILY,
  LUMI_PAPER_CHAT_SKIN_OVERRIDES,
  PHONE_NUM_FONT_FAMILY,
  DEFAULT_PUBLIC_AVATAR_PATH,
  DEFAULT_WECHAT_MIRROR_PROFILE,
  DEFAULT_APP_PAGE_STYLE,
  normalizePersonalCardStyle,
  type CustomizationState,
  type PhoneTheme,
  type Profile,
  type PersonalCardStyle,
  type MusicInfo,
  type MusicPlayMode,
  type AppSlot,
  type UiPreferences,
  type FloatingShortcutBall,
  type FloatingShortcutItem,
  type WeChatShortcutPageId,
  type AppPageStyle,
  type DockStyle,
  type DockFillMode,
  type WeChatTheme,
  type WeChatChatRoomBg,
  type WeChatBubbleTheme,
  wechatBubbleThemesEqual,
  type WxFillStyle,
  type WeChatTabBarItem,
  type WeChatTabId,
  type WeChatPersonaContact,
  type GestureEffectsSettings,
  normalizeGestureEffects,
  DESKTOP_LAYOUT_SLOT_COUNT,
  DESKTOP_PAGE2_APP_IDS,
  DESKTOP_PAGE2_SLOT_COUNT,
} from './types'
import { isWeChatShortcutPageId } from './apps/wechat/wechatShortcutPageNavigation'
import { migrateLegacyRootPublicUrl } from '../publicAssetUrl'
import { LUMI_ARCHIVE_IMPORTED_EVENT } from './apps/dataArchive/constants'
import {
  ensurePhoneGlobalFontLoaded,
  normalizePhoneCustomGlobalFont,
} from './phoneGlobalFont'

const STORAGE_KEY = 'lumi-phone-custom-v4'
const LEGACY_STORAGE_KEY_V3 = 'lumi-phone-custom-v3'
const LEGACY_STORAGE_KEY_V2 = 'lumi-phone-custom-v2'
const LEGACY_STORAGE_KEY = 'lumi-phone-custom-v1'
const LEGACY_STORY_FONT =
  '"Noto Serif SC", "Noto Sans SC", "PingFang SC", "PingFang TC", "Hiragino Sans GB", "STSong", "STKaiti", "FangSong", "KaiTi", "Georgia", "Garamond", "Times New Roman", serif'
const LEGACY_WECHAT_FONT_INTER =
  '"Inter", "PingFang SC", "Microsoft YaHei", system-ui, -apple-system, "Segoe UI", sans-serif'
/** 旧默认：Inter 抢在系统 UI 之前，安卓/鸿蒙也吃不到系统字体 */
const LEGACY_WECHAT_FONT_INTER_UNQUOTED =
  'Inter, "PingFang SC", "PingFang TC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, -apple-system, "Segoe UI", sans-serif'
/** 上一版默认把苹方放最前，英文会被吃进苹方拉丁字形；迁到系统优先栈 */
const LEGACY_WECHAT_FONT_PINGFANG_FIRST =
  '"PingFang SC", "PingFang TC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, -apple-system, "SF Pro Text", "Segoe UI", "Noto Sans SC", sans-serif'
const LEGACY_WECHAT_FONT_SYSTEM_FIRST =
  'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "PingFang SC", "PingFang TC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans SC", Arial, sans-serif'
const LEGACY_WECHAT_TABBAR_BG = 'rgba(255, 255, 255, 0.88)'

function normalizeMusicPlayMode(v: unknown): MusicPlayMode {
  return v === 'shuffle' || v === 'list-loop' || v === 'single-loop' || v === 'heartbeat'
    ? v
    : DEFAULT_CUSTOMIZATION.music.playMode
}

function normalizePlayingSource(v: unknown): 'search' | 'library' {
  return v === 'search' || v === 'library' ? v : DEFAULT_CUSTOMIZATION.music.playingSource
}

function normalizeWeChatPersonaContacts(v: unknown): WeChatPersonaContact[] {
  if (!Array.isArray(v)) return []
  const out: WeChatPersonaContact[] = []
  for (const it of v) {
    if (!it || typeof it !== 'object') continue
    const o = it as Record<string, unknown>
    const characterId = typeof o.characterId === 'string' ? o.characterId : ''
    const remarkName = typeof o.remarkName === 'string' ? o.remarkName.trim() : ''
    const id =
      typeof o.id === 'string' && o.id.trim()
        ? o.id.trim()
        : characterId
          ? `persona-${characterId}`
          : ''
    const avatarUrl = typeof o.avatarUrl === 'string' ? o.avatarUrl.trim() : ''
    if (!characterId || !remarkName) continue
    out.push({
      id,
      characterId,
      remarkName: remarkName.slice(0, 64),
      avatarUrl: avatarUrl.length > 400_000 ? '' : avatarUrl || undefined,
      isStarred: typeof o.isStarred === 'boolean' ? o.isStarred : false,
    })
  }
  return out
}

/** 全局气泡变更时：角色里「仍与旧全局一致」的字段跟随新全局，否则视为角色独立定制并保留 */
function syncBubbleByRoleWithNewGlobal(
  prevGlobal: WeChatBubbleTheme,
  nextGlobal: WeChatBubbleTheme,
  bubbleByRole: Record<string, WeChatBubbleTheme>,
): Record<string, WeChatBubbleTheme> {
  const out: Record<string, WeChatBubbleTheme> = { ...bubbleByRole }
  for (const [k, role] of Object.entries(bubbleByRole)) {
    const synced: WeChatBubbleTheme = {
      ...role,
      selfBubbleBg: role.selfBubbleBg === prevGlobal.selfBubbleBg ? nextGlobal.selfBubbleBg : role.selfBubbleBg,
      otherBubbleBg: role.otherBubbleBg === prevGlobal.otherBubbleBg ? nextGlobal.otherBubbleBg : role.otherBubbleBg,
      selfBubbleRadiusPx:
        role.selfBubbleRadiusPx === prevGlobal.selfBubbleRadiusPx
          ? nextGlobal.selfBubbleRadiusPx
          : role.selfBubbleRadiusPx,
      otherBubbleRadiusPx:
        role.otherBubbleRadiusPx === prevGlobal.otherBubbleRadiusPx
          ? nextGlobal.otherBubbleRadiusPx
          : role.otherBubbleRadiusPx,
      showAvatar: role.showAvatar === prevGlobal.showAvatar ? nextGlobal.showAvatar : role.showAvatar,
      avatarRadiusPx:
        role.avatarRadiusPx === prevGlobal.avatarRadiusPx ? nextGlobal.avatarRadiusPx : role.avatarRadiusPx,
      selfAvatarRadiusPx:
        role.selfAvatarRadiusPx === prevGlobal.selfAvatarRadiusPx
          ? nextGlobal.selfAvatarRadiusPx
          : role.selfAvatarRadiusPx,
      otherAvatarRadiusPx:
        role.otherAvatarRadiusPx === prevGlobal.otherAvatarRadiusPx
          ? nextGlobal.otherAvatarRadiusPx
          : role.otherAvatarRadiusPx,
      selfAvatarSizePx:
        role.selfAvatarSizePx === prevGlobal.selfAvatarSizePx
          ? nextGlobal.selfAvatarSizePx
          : role.selfAvatarSizePx,
      otherAvatarSizePx:
        role.otherAvatarSizePx === prevGlobal.otherAvatarSizePx
          ? nextGlobal.otherAvatarSizePx
          : role.otherAvatarSizePx,
      selfFontSizePx:
        role.selfFontSizePx === prevGlobal.selfFontSizePx ? nextGlobal.selfFontSizePx : role.selfFontSizePx,
      otherFontSizePx:
        role.otherFontSizePx === prevGlobal.otherFontSizePx
          ? nextGlobal.otherFontSizePx
          : role.otherFontSizePx,
      selfBubbleScalePct:
        role.selfBubbleScalePct === prevGlobal.selfBubbleScalePct
          ? nextGlobal.selfBubbleScalePct
          : role.selfBubbleScalePct,
      otherBubbleScalePct:
        role.otherBubbleScalePct === prevGlobal.otherBubbleScalePct
          ? nextGlobal.otherBubbleScalePct
          : role.otherBubbleScalePct,
      selfBubbleMaxWidthPct:
        role.selfBubbleMaxWidthPct === prevGlobal.selfBubbleMaxWidthPct
          ? nextGlobal.selfBubbleMaxWidthPct
          : role.selfBubbleMaxWidthPct,
      otherBubbleMaxWidthPct:
        role.otherBubbleMaxWidthPct === prevGlobal.otherBubbleMaxWidthPct
          ? nextGlobal.otherBubbleMaxWidthPct
          : role.otherBubbleMaxWidthPct,
      selfBubbleMaxHeightPx:
        role.selfBubbleMaxHeightPx === prevGlobal.selfBubbleMaxHeightPx
          ? nextGlobal.selfBubbleMaxHeightPx
          : role.selfBubbleMaxHeightPx,
      otherBubbleMaxHeightPx:
        role.otherBubbleMaxHeightPx === prevGlobal.otherBubbleMaxHeightPx
          ? nextGlobal.otherBubbleMaxHeightPx
          : role.otherBubbleMaxHeightPx,
      showBubbleTail:
        role.showBubbleTail === prevGlobal.showBubbleTail ? nextGlobal.showBubbleTail : role.showBubbleTail,
      showBubbleTailSelf:
        role.showBubbleTailSelf === prevGlobal.showBubbleTailSelf
          ? nextGlobal.showBubbleTailSelf
          : role.showBubbleTailSelf,
      showBubbleTailOther:
        role.showBubbleTailOther === prevGlobal.showBubbleTailOther
          ? nextGlobal.showBubbleTailOther
          : role.showBubbleTailOther,
      glassBubbleStyleSelf:
        role.glassBubbleStyleSelf === prevGlobal.glassBubbleStyleSelf
          ? nextGlobal.glassBubbleStyleSelf
          : role.glassBubbleStyleSelf,
      glassBubbleStyleOther:
        role.glassBubbleStyleOther === prevGlobal.glassBubbleStyleOther
          ? nextGlobal.glassBubbleStyleOther
          : role.glassBubbleStyleOther,
      mergeConsecutiveAvatarGroup:
        role.mergeConsecutiveAvatarGroup === prevGlobal.mergeConsecutiveAvatarGroup
          ? nextGlobal.mergeConsecutiveAvatarGroup
          : role.mergeConsecutiveAvatarGroup,
      bubbleTailStyle:
        role.bubbleTailStyle === prevGlobal.bubbleTailStyle
          ? nextGlobal.bubbleTailStyle
          : role.bubbleTailStyle,
      messengerBubbleStyle:
        role.messengerBubbleStyle === prevGlobal.messengerBubbleStyle
          ? nextGlobal.messengerBubbleStyle
          : role.messengerBubbleStyle,
    }
    // 分侧头像：跟随全局；若全局已清除分侧字段，角色也清掉残留的 false
    if (role.showAvatarSelf === prevGlobal.showAvatarSelf) {
      if ('showAvatarSelf' in nextGlobal && nextGlobal.showAvatarSelf !== undefined) {
        synced.showAvatarSelf = nextGlobal.showAvatarSelf
      } else {
        delete synced.showAvatarSelf
      }
    }
    if (role.showAvatarOther === prevGlobal.showAvatarOther) {
      if ('showAvatarOther' in nextGlobal && nextGlobal.showAvatarOther !== undefined) {
        synced.showAvatarOther = nextGlobal.showAvatarOther
      } else {
        delete synced.showAvatarOther
      }
    }
    out[k] = synced
  }
  return out
}

function normalizeProfileSlice(raw: Partial<Profile> | undefined, fallback: Profile): Profile {
  const profile = { ...fallback, ...raw }
  profile.avatarImageUrl = migrateLegacyRootPublicUrl(profile.avatarImageUrl)
  if (!profile.avatarImageUrl.trim()) {
    profile.avatarImageUrl = DEFAULT_PUBLIC_AVATAR_PATH
  }
  return profile
}

/** v3 及更早仅存单一 profile：拆出桌面个人名片，避免被微信资料覆盖 */
function resolvePersonalCardProfileFromRaw(raw: Partial<CustomizationState>): Profile {
  if (raw.personalCardProfile && typeof raw.personalCardProfile === 'object') {
    return normalizeProfileSlice(raw.personalCardProfile, DEFAULT_PERSONAL_CARD_PROFILE)
  }
  const legacy = raw.profile
  const defaultSig = DEFAULT_PERSONAL_CARD_PROFILE.signature
  if (legacy && typeof legacy === 'object' && legacy.signature?.trim() === defaultSig) {
    return normalizeProfileSlice(legacy, DEFAULT_PERSONAL_CARD_PROFILE)
  }
  return { ...DEFAULT_PERSONAL_CARD_PROFILE }
}

const FLOATING_SHORTCUT_APP_IDS: ReadonlyArray<AppSlot['id']> = [
  'wechat',
  'takeout',
  'weibo',
  'lumiMeet',
  'api',
  'voiceprint',
  'dataArchive',
  'loreArchive',
  'recycleBin',
  'backgroundNotify',
  'sandbox',
  'appearance',
  'evolution',
  'coupleSpace',
  'thinkingChain',
  'langStudy',
]

const FLOATING_SHORTCUT_MAX = 12

function isFloatingShortcutAppId(id: unknown): id is AppSlot['id'] {
  return typeof id === 'string' && (FLOATING_SHORTCUT_APP_IDS as readonly string[]).includes(id)
}

function normalizeFloatingShortcutBall(raw: unknown): FloatingShortcutBall {
  const d = DEFAULT_CUSTOMIZATION.ui.floatingShortcutBall
  if (!raw || typeof raw !== 'object') {
    return { enabled: d.enabled, shortcuts: d.shortcuts.map((s) => ({ ...s })) }
  }
  const o = raw as Partial<FloatingShortcutBall>
  const list = Array.isArray(o.shortcuts) ? o.shortcuts : d.shortcuts
  const shortcuts: FloatingShortcutItem[] = []
  const seenApp = new Set<AppSlot['id']>()
  const seenWxPage = new Set<WeChatShortcutPageId>()
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const rawId = (item as FloatingShortcutItem).id
    const wechatPage = (item as FloatingShortcutItem).wechatPage
    if (isWeChatShortcutPageId(wechatPage)) {
      if (seenWxPage.has(wechatPage)) continue
      seenWxPage.add(wechatPage)
      const id =
        typeof rawId === 'string' && rawId.trim()
          ? rawId.trim().slice(0, 64)
          : `fs-wx-${wechatPage}-${shortcuts.length}`
      shortcuts.push({ id, wechatPage })
      if (shortcuts.length >= FLOATING_SHORTCUT_MAX) break
      continue
    }
    const appId = (item as FloatingShortcutItem).appId
    if (!isFloatingShortcutAppId(appId) || seenApp.has(appId)) continue
    seenApp.add(appId)
    const id =
      typeof rawId === 'string' && rawId.trim()
        ? rawId.trim().slice(0, 64)
        : `fs-${appId}-${shortcuts.length}`
    shortcuts.push({ id, appId })
    if (shortcuts.length >= FLOATING_SHORTCUT_MAX) break
  }
  return {
    enabled: typeof o.enabled === 'boolean' ? o.enabled : d.enabled,
    shortcuts,
  }
}

function normalizeState(raw: Partial<CustomizationState>): CustomizationState {
  const theme = { ...DEFAULT_CUSTOMIZATION.theme, ...raw.theme }
  theme.wallpaperUrl = migrateLegacyRootPublicUrl(theme.wallpaperUrl)
  theme.customFont = normalizePhoneCustomGlobalFont(
    (raw.theme as { customFont?: unknown } | undefined)?.customFont,
    DEFAULT_CUSTOMIZATION.theme.customFont ?? null,
  )
  // 迁移：旧默认正文字体自动升级到更明显的乙女风默认字体
  if (theme.fontFamily === LEGACY_STORY_FONT) {
    theme.fontFamily = DEFAULT_CUSTOMIZATION.theme.fontFamily
  }
  // 迁移：乙女柔美旧栈把 PingFang 提前，外链未加载时中文变黑体
  if (
    theme.fontFamily ===
    '"Cormorant Garamond", "ZCOOL XiaoWei", "Noto Serif SC", "LXGW WenKai", "PingFang SC", "STKaiti", "KaiTi", "Georgia", "Garamond", "Times New Roman", serif'
  ) {
    theme.fontFamily =
      '"Cormorant Garamond", "ZCOOL XiaoWei", "Noto Serif SC", "LXGW WenKai", "STKaiti", "KaiTi", "Songti SC", "STSong", "PingFang SC", "Georgia", "Garamond", "Times New Roman", serif'
  }
  // Lumi 旧栈：Noto Sans / PingFang 排在宋楷之前
  if (
    theme.fontFamily ===
    '"Noto Serif SC", "Noto Sans SC", "PingFang SC", "PingFang TC", "Hiragino Sans GB", "STSong", "STKaiti", "FangSong", "KaiTi", "Georgia", "Garamond", "Times New Roman", serif'
  ) {
    theme.fontFamily =
      '"Noto Serif SC", "STSong", "STKaiti", "FangSong", "KaiTi", "Songti SC", "Noto Sans SC", "PingFang SC", "PingFang TC", "Hiragino Sans GB", "Georgia", "Garamond", "Times New Roman", serif'
  }
  const wechatTheme = normalizeWeChatTheme(raw.wechatTheme)
  const musicMerged = { ...DEFAULT_CUSTOMIZATION.music, ...raw.music }
  const profile = normalizeProfileSlice(raw.profile, DEFAULT_WECHAT_MIRROR_PROFILE)
  const personalCardProfile = resolvePersonalCardProfileFromRaw(raw)
  let personalCardBackgroundUrl = migrateLegacyRootPublicUrl(
    typeof raw.personalCardBackgroundUrl === 'string'
      ? raw.personalCardBackgroundUrl
      : DEFAULT_PERSONAL_CARD_BG_PATH,
  )
  if (!personalCardBackgroundUrl.trim()) {
    personalCardBackgroundUrl = DEFAULT_PERSONAL_CARD_BG_PATH
  }
  const personalCardStyle = normalizePersonalCardStyle(
    (raw as { personalCardStyle?: unknown }).personalCardStyle,
    (raw as { personalCardBottomFade?: unknown }).personalCardBottomFade,
  )
  const apps = normalizeApps(raw.apps)
  return {
    theme,
    profile,
    personalCardProfile,
    personalCardBackgroundUrl,
    personalCardStyle,
    music: {
      ...musicMerged,
      playMode: normalizeMusicPlayMode(musicMerged.playMode),
      playingSource: normalizePlayingSource(musicMerged.playingSource),
      playingTrackId:
        typeof musicMerged.playingTrackId === 'string' ? musicMerged.playingTrackId : '',
      playingAudioUrl:
        typeof musicMerged.playingAudioUrl === 'string' ? musicMerged.playingAudioUrl : '',
    },
    apps,
    desktopLayout: (() => {
      const rawPage2 = (raw as { desktopLayoutPage2?: unknown }).desktopLayoutPage2
      const page2Orphans = Array.isArray(rawPage2)
        ? rawPage2.filter(
            (id): id is AppSlot['id'] =>
              typeof id === 'string' &&
              !!id.trim() &&
              apps.some((a) => a.id === id.trim()),
          )
        : []
      return normalizeDesktopLayout(raw.desktopLayout, apps, page2Orphans)
    })(),
    // 工具页已取消：槽位清空，图标已并入 desktopLayout
    desktopLayoutPage2: Array.from({ length: DESKTOP_PAGE2_SLOT_COUNT }, () => null),
    ui: {
      ...DEFAULT_CUSTOMIZATION.ui,
      ...raw.ui,
      enableSplashScreen:
        typeof raw.ui?.enableSplashScreen === 'boolean'
          ? raw.ui.enableSplashScreen
          : DEFAULT_CUSTOMIZATION.ui.enableSplashScreen,
      keyboardDebugEnabled:
        typeof raw.ui?.keyboardDebugEnabled === 'boolean'
          ? raw.ui.keyboardDebugEnabled
          : DEFAULT_CUSTOMIZATION.ui.keyboardDebugEnabled,
      keyboardDebugSimulateOpen:
        typeof raw.ui?.keyboardDebugSimulateOpen === 'boolean'
          ? raw.ui.keyboardDebugSimulateOpen
          : DEFAULT_CUSTOMIZATION.ui.keyboardDebugSimulateOpen,
      keyboardDebugInsetPx:
        typeof raw.ui?.keyboardDebugInsetPx === 'number' && Number.isFinite(raw.ui.keyboardDebugInsetPx)
          ? Math.max(-220, Math.min(220, Math.round(raw.ui.keyboardDebugInsetPx)))
          : DEFAULT_CUSTOMIZATION.ui.keyboardDebugInsetPx,
      floatingShortcutBall: normalizeFloatingShortcutBall(
        (raw.ui as { floatingShortcutBall?: unknown } | undefined)?.floatingShortcutBall,
      ),
    },
    appPageStyles: normalizeAppPageStyles(raw.appPageStyles),
    dockStyle: normalizeDockStyle(raw.dockStyle),
    wechatTheme,
    wechatPersonaContacts: normalizeWeChatPersonaContacts(raw.wechatPersonaContacts),
    customCss: typeof raw.customCss === 'string' ? raw.customCss : '',
    gestureEffects: normalizeGestureEffects(raw.gestureEffects),
  }
}

/**
 * 旧版 normalize 只保留 --wx-chat- / --wx-special-，会丢掉推特/微信模版标记。
 * 若气泡色板仍匹配对应模版，启动时回填标记，避免刷新后顶栏/无头像等布局退回默认。
 */
function healPresetMarksInChatSkinOverrides(
  overrides: Record<string, string>,
  bubbleGlobal: WeChatBubbleTheme,
): Record<string, string> {
  let next = overrides

  const hasTwitterMark = (next[TWITTER_X_PRESET_MARK] ?? '').trim() === '1'
  if (!hasTwitterMark) {
    const night = wechatBubbleThemesEqual(bubbleGlobal, TWITTER_X_NIGHT_BUBBLE_PRESET.bubble)
    const day = wechatBubbleThemesEqual(bubbleGlobal, TWITTER_X_BUBBLE_PRESET.bubble)
    if (night || day) {
      next = {
        ...next,
        [TWITTER_X_PRESET_MARK]: '1',
        [TWITTER_X_NIGHT_MARK]: night ? '1' : '0',
        ...twitterXSpecialSkinOverrides(night),
      }
    }
  }

  const hasWechatMark = (next[WECHAT_CLASSIC_PRESET_MARK] ?? '').trim() === '1'
  if (!hasWechatMark) {
    const night = wechatBubbleThemesEqual(bubbleGlobal, WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET.bubble)
    const day = wechatBubbleThemesEqual(bubbleGlobal, WECHAT_APP_CLASSIC_BUBBLE_PRESET.bubble)
    if (night || day) {
      // 微信色板优先：去掉可能误回填的 Twitter 标记，避免藏头像
      const {
        [TWITTER_X_PRESET_MARK]: _twPreset,
        [TWITTER_X_NIGHT_MARK]: _twNight,
        ...rest
      } = next
      next = {
        ...rest,
        [WECHAT_CLASSIC_PRESET_MARK]: '1',
        [WECHAT_CLASSIC_NIGHT_MARK]: night ? '1' : '0',
        ...wechatClassicSpecialSkinOverrides(night),
      }
    }
  } else {
    // 已挂微信预设：按夜间标记刷新特殊气泡变量（语音条/转文字等），避免旧档缺新 key
    const night = (next[WECHAT_CLASSIC_NIGHT_MARK] ?? '').trim() === '1'
    next = {
      ...next,
      ...wechatClassicSpecialSkinOverrides(night),
    }
    if ((next[TWITTER_X_PRESET_MARK] ?? '').trim() === '1') {
      // 两标记并存时以微信为准
      const {
        [TWITTER_X_PRESET_MARK]: _twPreset,
        [TWITTER_X_NIGHT_MARK]: _twNight,
        ...rest
      } = next
      next = rest
    }
  }

  return next
}

function normalizeWeChatTheme(parsed: unknown): WeChatTheme {
  const base = DEFAULT_CUSTOMIZATION.wechatTheme
  if (!parsed || typeof parsed !== 'object') return base
  const raw = parsed as Partial<WeChatTheme>

  const clamp = (n: unknown, min: number, max: number, fallback: number) =>
    typeof n === 'number' && Number.isFinite(n)
      ? Math.max(min, Math.min(max, Math.round(n)))
      : fallback
  const pick = (s: unknown, fallback: string) => (typeof s === 'string' ? s : fallback)
  const bool = (b: unknown, fallback: boolean) => (typeof b === 'boolean' ? b : fallback)

  const ts =
    raw.timestampStyle === 'hidden' ||
    raw.timestampStyle === 'subtle' ||
    raw.timestampStyle === 'detailed'
      ? raw.timestampStyle
      : base.timestampStyle

  // 迁移：历史 Inter / 苹方 / 系统 UI / 气泡模版 / Twitter 锁字 → 空字符串（跟随手机全局 --phone-font）
  const rawFont = typeof raw.fontFamily === 'string' ? raw.fontFamily : base.fontFamily
  const normalizedFont =
    !rawFont.trim() ||
    rawFont === DEFAULT_WECHAT_UI_FONT_FAMILY ||
    rawFont === LEGACY_WECHAT_FONT_INTER ||
    rawFont === LEGACY_WECHAT_FONT_INTER_UNQUOTED ||
    rawFont === LEGACY_WECHAT_FONT_PINGFANG_FIRST ||
    rawFont === LEGACY_WECHAT_FONT_SYSTEM_FIRST ||
    rawFont === TWITTER_X_FONT_STACK ||
    isLegacyWeChatLockedFontStack(rawFont)
      ? ''
      : rawFont

  const normalizeFill = (f: unknown, fallback: WxFillStyle): WxFillStyle => {
    if (!f || typeof f !== 'object') return fallback
    const r = f as Partial<WxFillStyle>
    const mode =
      r.mode === 'solid' || r.mode === 'gradient' || r.mode === 'image' ? r.mode : fallback.mode
    return {
      mode,
      solidColor: pick(r.solidColor, fallback.solidColor),
      gradientFrom: pick(r.gradientFrom, fallback.gradientFrom),
      gradientTo: pick(r.gradientTo, fallback.gradientTo),
      gradientAngle: clamp(r.gradientAngle, 0, 360, fallback.gradientAngle),
      gradientNaturalness: clamp(r.gradientNaturalness, 0, 100, fallback.gradientNaturalness),
      imageUrl: migrateLegacyRootPublicUrl(pick(r.imageUrl, fallback.imageUrl)),
      layerOpacity: clamp(r.layerOpacity, 0, 100, fallback.layerOpacity),
      glassEnabled: bool(r.glassEnabled, fallback.glassEnabled),
      glassOpacity: clamp(r.glassOpacity, 0, 100, fallback.glassOpacity),
      blurPx: clamp(r.blurPx, 0, 40, fallback.blurPx),
    }
  }

  const isLegacyDefaultChatWallpaper = (url: string) =>
    !url ||
    url === DEFAULT_WECHAT_CHAT_WALLPAPER_PATH ||
    url.includes('聊天壁纸默认')

  const normalizeChatRoomBg = (b: unknown, fallback: WeChatChatRoomBg): WeChatChatRoomBg => {
    if (!b || typeof b !== 'object') return fallback
    const r = b as Record<string, unknown>
    if (r.mode === 'image') {
      const imageUrl = migrateLegacyRootPublicUrl(
        pick(r.imageUrl, fallback.mode === 'image' ? fallback.imageUrl : ''),
      )
      // 迁移：去掉仓库自带的默认聊天壁纸 → 纸墨柔光（用户自定义图保留）
      if (isLegacyDefaultChatWallpaper(imageUrl.trim())) {
        return { ...fallback }
      }
      return {
        mode: 'image',
        imageUrl,
        fallbackColor: pick(
          r.fallbackColor,
          fallback.mode === 'image'
            ? fallback.fallbackColor
            : fallback.mode === 'solid'
              ? fallback.color
              : '#F7F6F4',
        ),
      }
    }
    if (r.mode === 'gradient') {
      const stopsRaw = Array.isArray(r.stops)
        ? r.stops.map((s) => String(s ?? '').trim()).filter(Boolean)
        : undefined
      const colorStart = pick(r.colorStart, '')
      const colorEnd = pick(r.colorEnd, '')
      const css = pick(r.css, '')
      const angle =
        typeof r.angle === 'number' && Number.isFinite(r.angle) ? Math.round(r.angle) : undefined
      const gradientType = r.gradientType === 'radial' ? 'radial' : 'linear'
      // 旧默认渐变（雪落/焦糖/复古）→ 纸墨柔光
      const isLegacyDefaultGradient =
        (colorStart === '#E4EAF0' && colorEnd === '#D3DBE2') ||
        ((colorStart === '#fff9e6' || colorStart === '#FFF9E6') &&
          (colorEnd === '#ece1c6' || colorEnd === '#ECE1C6')) ||
        (colorStart === '#FFFBFF' && (colorEnd === '#F1DABF' || colorEnd === '#f1dabf'))
      if (isLegacyDefaultGradient && !css) {
        return { ...fallback }
      }
      const fallbackColor = pick(
        r.fallbackColor,
        colorStart || (fallback.mode === 'solid' ? fallback.color : '#F7F6F4'),
      )
      const out: WeChatChatRoomBg = {
        mode: 'gradient',
        gradientType,
        fallbackColor,
      }
      if (angle != null) out.angle = angle
      if (stopsRaw && stopsRaw.length) out.stops = stopsRaw
      if (colorStart) out.colorStart = colorStart
      if (colorEnd) out.colorEnd = colorEnd
      if (css) out.css = css
      return out
    }
    if (r.mode === 'solid') {
      const color = pick(r.color, fallback.mode === 'solid' ? fallback.color : '#F7F6F4')
      // 旧默认纯色底 → 纸墨柔光渐变
      if (
        color === '#EDEDED' ||
        color === '#ededed' ||
        color === '#D3DBE2' ||
        color === '#d3dbe2' ||
        color === '#ece1c6' ||
        color === '#ECE1C6' ||
        color === '#F1DABF' ||
        color === '#f1dabf'
      ) {
        return { ...fallback }
      }
      return { mode: 'solid', color }
    }
    return fallback
  }

  const normalizeBubble = (b: unknown, fallback: WeChatBubbleTheme): WeChatBubbleTheme => {
    if (!b || typeof b !== 'object') return fallback
    const r = b as Partial<WeChatBubbleTheme>
    let selfRadius = clamp(r.selfBubbleRadiusPx, 0, 28, fallback.selfBubbleRadiusPx)
    let otherRadius = clamp(r.otherBubbleRadiusPx, 0, 28, fallback.otherBubbleRadiusPx)
    const tailStyle =
      r.bubbleTailStyle === 'imessage' ||
      r.bubbleTailStyle === 'telegram' ||
      r.bubbleTailStyle === 'wechat' ||
      r.bubbleTailStyle === 'talkmaker' ||
      r.bubbleTailStyle === 'line' ||
      r.bubbleTailStyle === 'magazine' ||
      r.bubbleTailStyle === 'pixel' ||
      r.bubbleTailStyle === 'receipt' ||
      r.bubbleTailStyle === 'seoul' ||
      r.bubbleTailStyle === 'otome' ||
      r.bubbleTailStyle === 'vapor' ||
      r.bubbleTailStyle === 'nokia-lcd' ||
      r.bubbleTailStyle === 'win-xp' ||
      r.bubbleTailStyle === 'qq-2008' ||
      r.bubbleTailStyle === 'y2k-jelly' ||
      r.bubbleTailStyle === 'pop-comic' ||
      r.bubbleTailStyle === 'dessert-menu' ||
      r.bubbleTailStyle === 'summer-pool' ||
      r.bubbleTailStyle === 'morandi-fog' ||
      r.bubbleTailStyle === 'sakura-story' ||
      r.bubbleTailStyle === 'pure-black' ||
      r.bubbleTailStyle === 'discord'
        ? r.bubbleTailStyle
        : fallback.bubbleTailStyle
    // 微信 App 经典圆角 8 → 4（更矩形）；仅迁移旧默认
    if (tailStyle === 'wechat' && selfRadius === 8 && otherRadius === 8) {
      selfRadius = 4
      otherRadius = 4
    }
    return {
      selfBubbleBg: pick(r.selfBubbleBg, fallback.selfBubbleBg),
      otherBubbleBg: pick(r.otherBubbleBg, fallback.otherBubbleBg),
      selfBubbleRadiusPx: selfRadius,
      otherBubbleRadiusPx: otherRadius,
      showAvatar: bool(r.showAvatar, fallback.showAvatar),
      ...(typeof r.showAvatarSelf === 'boolean' ? { showAvatarSelf: r.showAvatarSelf } : {}),
      ...(typeof r.showAvatarOther === 'boolean' ? { showAvatarOther: r.showAvatarOther } : {}),
      avatarRadiusPx: clamp(r.avatarRadiusPx, 0, 32, fallback.avatarRadiusPx),
      ...(typeof r.selfAvatarRadiusPx === 'number' && Number.isFinite(r.selfAvatarRadiusPx)
        ? { selfAvatarRadiusPx: clamp(r.selfAvatarRadiusPx, 0, 32, fallback.selfAvatarRadiusPx ?? fallback.avatarRadiusPx) }
        : fallback.selfAvatarRadiusPx !== undefined
          ? { selfAvatarRadiusPx: fallback.selfAvatarRadiusPx }
          : {}),
      ...(typeof r.otherAvatarRadiusPx === 'number' && Number.isFinite(r.otherAvatarRadiusPx)
        ? {
            otherAvatarRadiusPx: clamp(
              r.otherAvatarRadiusPx,
              0,
              32,
              fallback.otherAvatarRadiusPx ?? fallback.avatarRadiusPx,
            ),
          }
        : fallback.otherAvatarRadiusPx !== undefined
          ? { otherAvatarRadiusPx: fallback.otherAvatarRadiusPx }
          : {}),
      ...(typeof r.selfAvatarSizePx === 'number' && Number.isFinite(r.selfAvatarSizePx)
        ? { selfAvatarSizePx: clamp(r.selfAvatarSizePx, 28, 64, fallback.selfAvatarSizePx ?? 48) }
        : fallback.selfAvatarSizePx !== undefined
          ? { selfAvatarSizePx: fallback.selfAvatarSizePx }
          : {}),
      ...(typeof r.otherAvatarSizePx === 'number' && Number.isFinite(r.otherAvatarSizePx)
        ? { otherAvatarSizePx: clamp(r.otherAvatarSizePx, 28, 64, fallback.otherAvatarSizePx ?? 48) }
        : fallback.otherAvatarSizePx !== undefined
          ? { otherAvatarSizePx: fallback.otherAvatarSizePx }
          : {}),
      ...(typeof r.selfFontSizePx === 'number' && Number.isFinite(r.selfFontSizePx)
        ? { selfFontSizePx: clamp(r.selfFontSizePx, 12, 22, fallback.selfFontSizePx ?? 15) }
        : fallback.selfFontSizePx !== undefined
          ? { selfFontSizePx: fallback.selfFontSizePx }
          : {}),
      ...(typeof r.otherFontSizePx === 'number' && Number.isFinite(r.otherFontSizePx)
        ? { otherFontSizePx: clamp(r.otherFontSizePx, 12, 22, fallback.otherFontSizePx ?? 15) }
        : fallback.otherFontSizePx !== undefined
          ? { otherFontSizePx: fallback.otherFontSizePx }
          : {}),
      ...(typeof r.selfBubbleScalePct === 'number' && Number.isFinite(r.selfBubbleScalePct)
        ? { selfBubbleScalePct: clamp(r.selfBubbleScalePct, 70, 150, fallback.selfBubbleScalePct ?? 100) }
        : fallback.selfBubbleScalePct !== undefined
          ? { selfBubbleScalePct: fallback.selfBubbleScalePct }
          : {}),
      ...(typeof r.otherBubbleScalePct === 'number' && Number.isFinite(r.otherBubbleScalePct)
        ? { otherBubbleScalePct: clamp(r.otherBubbleScalePct, 70, 150, fallback.otherBubbleScalePct ?? 100) }
        : fallback.otherBubbleScalePct !== undefined
          ? { otherBubbleScalePct: fallback.otherBubbleScalePct }
          : {}),
      ...(typeof r.selfBubbleMaxHeightPx === 'number' && Number.isFinite(r.selfBubbleMaxHeightPx)
        ? { selfBubbleMaxHeightPx: clamp(r.selfBubbleMaxHeightPx, 0, 520, fallback.selfBubbleMaxHeightPx ?? 0) }
        : fallback.selfBubbleMaxHeightPx !== undefined
          ? { selfBubbleMaxHeightPx: fallback.selfBubbleMaxHeightPx }
          : {}),
      ...(typeof r.otherBubbleMaxHeightPx === 'number' && Number.isFinite(r.otherBubbleMaxHeightPx)
        ? { otherBubbleMaxHeightPx: clamp(r.otherBubbleMaxHeightPx, 0, 520, fallback.otherBubbleMaxHeightPx ?? 0) }
        : fallback.otherBubbleMaxHeightPx !== undefined
          ? { otherBubbleMaxHeightPx: fallback.otherBubbleMaxHeightPx }
          : {}),
      ...(typeof r.selfBubbleMaxWidthPct === 'number' && Number.isFinite(r.selfBubbleMaxWidthPct)
        ? {
            selfBubbleMaxWidthPct: clamp(
              r.selfBubbleMaxWidthPct,
              50,
              92,
              fallback.selfBubbleMaxWidthPct ?? 75,
            ),
          }
        : fallback.selfBubbleMaxWidthPct !== undefined
          ? { selfBubbleMaxWidthPct: fallback.selfBubbleMaxWidthPct }
          : {}),
      ...(typeof r.otherBubbleMaxWidthPct === 'number' && Number.isFinite(r.otherBubbleMaxWidthPct)
        ? {
            otherBubbleMaxWidthPct: clamp(
              r.otherBubbleMaxWidthPct,
              50,
              92,
              fallback.otherBubbleMaxWidthPct ?? 75,
            ),
          }
        : fallback.otherBubbleMaxWidthPct !== undefined
          ? { otherBubbleMaxWidthPct: fallback.otherBubbleMaxWidthPct }
          : {}),
      showBubbleTail: bool(r.showBubbleTail, fallback.showBubbleTail),
      ...(typeof r.showBubbleTailSelf === 'boolean' ? { showBubbleTailSelf: r.showBubbleTailSelf } : {}),
      ...(typeof r.showBubbleTailOther === 'boolean' ? { showBubbleTailOther: r.showBubbleTailOther } : {}),
      ...(typeof r.glassBubbleStyleSelf === 'boolean' ? { glassBubbleStyleSelf: r.glassBubbleStyleSelf } : {}),
      ...(typeof r.glassBubbleStyleOther === 'boolean' ? { glassBubbleStyleOther: r.glassBubbleStyleOther } : {}),
      bubbleTailStyle: tailStyle,
      ...(r.messengerBubbleStyle === 'lumi' ||
      r.messengerBubbleStyle === 'wechat' ||
      r.messengerBubbleStyle === 'imessage' ||
      r.messengerBubbleStyle === 'telegram' ||
      r.messengerBubbleStyle === 'talkmaker' ||
      r.messengerBubbleStyle === 'line' ||
      r.messengerBubbleStyle === 'magazine' ||
      r.messengerBubbleStyle === 'pixel' ||
      r.messengerBubbleStyle === 'receipt' ||
      r.messengerBubbleStyle === 'seoul' ||
      r.messengerBubbleStyle === 'otome' ||
      r.messengerBubbleStyle === 'vapor' ||
      r.messengerBubbleStyle === 'nokia-lcd' ||
      r.messengerBubbleStyle === 'win-xp' ||
      r.messengerBubbleStyle === 'qq-2008' ||
      r.messengerBubbleStyle === 'y2k-jelly' ||
      r.messengerBubbleStyle === 'pop-comic' ||
      r.messengerBubbleStyle === 'dessert-menu' ||
      r.messengerBubbleStyle === 'summer-pool' ||
      r.messengerBubbleStyle === 'morandi-fog' ||
      r.messengerBubbleStyle === 'sakura-story' ||
      r.messengerBubbleStyle === 'pure-black' ||
      r.messengerBubbleStyle === 'discord'
        ? { messengerBubbleStyle: r.messengerBubbleStyle }
        : fallback.messengerBubbleStyle
          ? { messengerBubbleStyle: fallback.messengerBubbleStyle }
          : {}),
      mergeConsecutiveAvatarGroup: bool(r.mergeConsecutiveAvatarGroup, fallback.mergeConsecutiveAvatarGroup),
      ...(r.avatarClusterSelf === 'every' ||
      r.avatarClusterSelf === 'first' ||
      r.avatarClusterSelf === 'last'
        ? { avatarClusterSelf: r.avatarClusterSelf }
        : {}),
      ...(r.avatarClusterOther === 'every' ||
      r.avatarClusterOther === 'first' ||
      r.avatarClusterOther === 'last'
        ? { avatarClusterOther: r.avatarClusterOther }
        : {}),
      selfFont: normalizeWeChatBubbleSideFont(r.selfFont, fallback.selfFont ?? null),
      otherFont: normalizeWeChatBubbleSideFont(r.otherFont, fallback.otherFont ?? null),
    }
  }

  const normalizeChatSkinOverrides = (v: unknown): Record<string, string> => {
    if (!v || typeof v !== 'object') return {}
    const out: Record<string, string> = {}
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      const key = String(k ?? '').trim()
      // 聊天皮变量 + 特殊消息 + 模版标记（推特/微信夜间/各气泡皮 preset 等）+ 时间戳色
      if (
        !key.startsWith('--wx-chat-') &&
        !key.startsWith('--wx-special-') &&
        !key.startsWith('--wx-twitter-') &&
        !key.startsWith('--wx-wechat-classic-') &&
        !key.endsWith('-preset') &&
        key !== '--wx-timestamp-text'
      ) {
        continue
      }
      if (typeof val !== 'string' || !val.trim()) continue
      out[key] = val.trim()
    }
    return out
  }

  const LEGACY_OTHER_BUBBLE_SEMI = 'rgba(0, 0, 0, 0.04)'
  /** 历代默认气泡 → 纸墨柔光 */
  const LEGACY_DEFAULT_SELF_BUBBLE = 'rgba(123, 138, 166, 0.22)'
  const LEGACY_DEFAULT_OTHER_BUBBLE = '#EEEFF2'
  const LEGACY_SOFT_SELF_BUBBLE = '#E2E8F2'
  const LEGACY_SOFT_OTHER_BUBBLE = '#F5F5F7'
  const LEGACY_SNOW_SELF = '#C5CCD3'
  const LEGACY_SNOW_OTHER = '#F0F3F6'
  const LEGACY_CARAMEL_SELF = '#fbe19e'
  const LEGACY_CARAMEL_OTHER = '#fdf6c9'
  const LEGACY_RETRO_SELF = '#F1DABF'
  const LEGACY_RETRO_OTHER = '#FFFBFF'
  const OTHER_BUBBLE_SOLID_DEFAULT = base.bubbleGlobal.otherBubbleBg

  let bubbleGlobal = migrateMislabeledLumiDefaultBubble(normalizeBubble(raw.bubbleGlobal, base.bubbleGlobal))
  if (bubbleGlobal.otherBubbleBg === LEGACY_OTHER_BUBBLE_SEMI) {
    bubbleGlobal = { ...bubbleGlobal, otherBubbleBg: OTHER_BUBBLE_SOLID_DEFAULT }
  }
  const isLegacyDefaultBubbleColors = (b: WeChatBubbleTheme) => {
    const classicGreyBlue =
      b.selfBubbleBg === LEGACY_DEFAULT_SELF_BUBBLE &&
      (b.otherBubbleBg === LEGACY_DEFAULT_OTHER_BUBBLE ||
        b.otherBubbleBg === OTHER_BUBBLE_SOLID_DEFAULT) &&
      b.selfBubbleRadiusPx === 18 &&
      b.otherBubbleRadiusPx === 18
    const softMist =
      b.selfBubbleBg === LEGACY_SOFT_SELF_BUBBLE &&
      b.otherBubbleBg === LEGACY_SOFT_OTHER_BUBBLE &&
      b.selfBubbleRadiusPx === 20 &&
      b.otherBubbleRadiusPx === 20
    const snowShengjing =
      b.selfBubbleBg === LEGACY_SNOW_SELF &&
      b.otherBubbleBg === LEGACY_SNOW_OTHER &&
      b.selfBubbleRadiusPx === 22 &&
      b.otherBubbleRadiusPx === 22
    const caramelPuff =
      (b.selfBubbleBg === LEGACY_CARAMEL_SELF || b.selfBubbleBg === '#FBE19E') &&
      (b.otherBubbleBg === LEGACY_CARAMEL_OTHER || b.otherBubbleBg === '#FDF6C9') &&
      b.selfBubbleRadiusPx === 22 &&
      b.otherBubbleRadiusPx === 22
    const retroGradient =
      (b.selfBubbleBg === LEGACY_RETRO_SELF || b.selfBubbleBg === '#f1dabf') &&
      (b.otherBubbleBg === LEGACY_RETRO_OTHER || b.otherBubbleBg === '#fffbff') &&
      b.selfBubbleRadiusPx === 22 &&
      b.otherBubbleRadiusPx === 22
    return classicGreyBlue || softMist || snowShengjing || caramelPuff || retroGradient
  }

  if (isLegacyDefaultBubbleColors(bubbleGlobal)) {
    bubbleGlobal = {
      ...bubbleGlobal,
      ...base.bubbleGlobal,
      selfFont: bubbleGlobal.selfFont ?? null,
      otherFont: bubbleGlobal.otherFont ?? null,
    }
  }

  const bubbleByRole: Record<string, WeChatBubbleTheme> = {}
  if (raw.bubbleByRole && typeof raw.bubbleByRole === 'object') {
    for (const [k, v] of Object.entries(raw.bubbleByRole as Record<string, unknown>)) {
      if (!k) continue
      let roleBubble = migrateMislabeledLumiDefaultBubble(normalizeBubble(v, bubbleGlobal))
      if (roleBubble.otherBubbleBg === LEGACY_OTHER_BUBBLE_SEMI) {
        roleBubble = { ...roleBubble, otherBubbleBg: OTHER_BUBBLE_SOLID_DEFAULT }
      }
      if (isLegacyDefaultBubbleColors(roleBubble)) {
        roleBubble = {
          ...roleBubble,
          ...base.bubbleGlobal,
          selfFont: roleBubble.selfFont ?? null,
          otherFont: roleBubble.otherFont ?? null,
        }
      }
      bubbleByRole[k] = roleBubble
    }
  }
  // 迁移：去掉与全局完全一致的角色快照（否则聊天页一直用 bubbleByRole 旧色）
  for (const k of Object.keys(bubbleByRole)) {
    if (wechatBubbleThemesEqual(bubbleByRole[k]!, bubbleGlobal)) delete bubbleByRole[k]
  }

  let pageBgGlobal = normalizeFill(raw.pageBgGlobal, base.pageBgGlobal)
  const pageBgByTab: WeChatTheme['pageBgByTab'] = { ...(base.pageBgByTab ?? {}) }
  if (raw.pageBgByTab && typeof raw.pageBgByTab === 'object') {
    for (const [k, v] of Object.entries(raw.pageBgByTab as Record<string, unknown>)) {
      if (!k) continue
      ;(pageBgByTab as Record<string, WxFillStyle>)[k] = normalizeFill(v, pageBgGlobal)
    }
  }

  /** 迁移：旧默认把 Tab 页底图设成聊天壁纸；改为纯色纸感，自定义底图保留 */
  const isLegacyDefaultWallpaper = (url: string) =>
    !url ||
    url === DEFAULT_WECHAT_CHAT_WALLPAPER_PATH ||
    url.includes('聊天壁纸默认')
  const repairPageBgImage = (f: WxFillStyle): WxFillStyle => {
    if (f.mode !== 'image') return f
    if (!isLegacyDefaultWallpaper(f.imageUrl?.trim() ?? '')) return f
    return { ...base.pageBgGlobal }
  }
  pageBgGlobal = repairPageBgImage(pageBgGlobal)
  for (const k of Object.keys(pageBgByTab)) {
    const cur = pageBgByTab[k as keyof typeof pageBgByTab]
    if (cur) (pageBgByTab as Record<string, WxFillStyle>)[k] = repairPageBgImage(cur)
  }
  // 迁移：误把雪落盛京铺到 Tab 页底 → 改回纸感（聊天室渐变不受影响）
  if (
    pageBgGlobal.mode === 'solid' &&
    (pageBgGlobal.solidColor === '#D3DBE2' || pageBgGlobal.solidColor === '#d3dbe2')
  ) {
    pageBgGlobal = { ...base.pageBgGlobal }
  }

  const headerByTab: WeChatTheme['headerByTab'] = {}
  if (raw.headerByTab && typeof raw.headerByTab === 'object') {
    for (const [k, v] of Object.entries(raw.headerByTab as Record<string, unknown>)) {
      ;(headerByTab as Record<string, WxFillStyle>)[k] = normalizeFill(v, base.pageBgGlobal)
    }
  }

  const normalizeTabItems = (items: unknown): WeChatTabBarItem[] => {
    const fallback = base.tabBarItems
    if (!Array.isArray(items)) return fallback
    const safe: WeChatTabBarItem[] = []
    const allowed: WeChatTabId[] = ['messages', 'contacts', 'dates', 'discover', 'profile']
    for (const it of items) {
      if (!it || typeof it !== 'object') continue
      const r = it as Partial<WeChatTabBarItem>
      if (!r.id || !allowed.includes(r.id as WeChatTabId)) continue
      safe.push({
        id: r.id as WeChatTabId,
        label: pick(r.label, fallback.find((x) => x.id === r.id)?.label ?? String(r.id)),
        en: pick(r.en, fallback.find((x) => x.id === r.id)?.en ?? ''),
        iconUrl: migrateLegacyRootPublicUrl(pick(r.iconUrl, '')),
        labelActiveColor: pick(r.labelActiveColor, ''),
        labelInactiveColor: pick(r.labelInactiveColor, ''),
      })
    }
    // 确保 5 个 tab 都存在（缺的补上，顺序跟随 fallback）
    const existing = new Set(safe.map((s) => s.id))
    for (const f of fallback) {
      if (!existing.has(f.id)) safe.push(f)
    }
    // 去重（按第一个出现）
    const seen = new Set<WeChatTabId>()
    return safe.filter((s) => {
      if (seen.has(s.id)) return false
      seen.add(s.id)
      return true
    })
  }

  // 迁移：旧默认半透明 TabBar 背景升级为不透明
  const rawTabBarBg =
    typeof raw.tabBarBg === 'string' && raw.tabBarBg.trim() ? raw.tabBarBg.trim() : ''
  const normalizedTabBarBg = rawTabBarBg === LEGACY_WECHAT_TABBAR_BG ? '#FFFFFF' : rawTabBarBg
  const tabBarStyle = normalizeFill(
    raw.tabBarStyle,
    rawTabBarBg
      ? { ...base.tabBarStyle, mode: 'solid', solidColor: normalizedTabBarBg || rawTabBarBg }
      : base.tabBarStyle,
  )

  // 回滚：雪落盛京曾误写进 Tab/壳色，改回纸感（气泡主题本身保留）
  const revertMistakenShell = (rawVal: string, mistaken: string | string[], paper: string) => {
    const list = Array.isArray(mistaken) ? mistaken : [mistaken]
    return list.includes(rawVal) ? paper : rawVal
  }

  const primaryRaw = pick(raw.primary, base.primary)
  const backgroundRaw = pick(raw.background, base.background)
  const surfaceRaw = pick(raw.surface, base.surface)
  const textRaw = pick(raw.text, base.text)
  const textMutedRaw = pick(raw.textMuted, base.textMuted)
  const borderRaw = pick(raw.border, base.border)
  const shadowRaw = pick(raw.shadow, base.shadow)
  const tabBarActiveRaw = pick(raw.tabBarActive, base.tabBarActive)
  const tabBarInactiveRaw = pick(raw.tabBarInactive, base.tabBarInactive)
  const tabBarLabelActiveRaw = pick(raw.tabBarLabelActive, base.tabBarLabelActive)
  const tabBarLabelInactiveRaw = pick(raw.tabBarLabelInactive, base.tabBarLabelInactive)
  const tabBarBgCandidate = normalizedTabBarBg ? normalizedTabBarBg : base.tabBarBg

  return {
    primary: revertMistakenShell(primaryRaw, '#5A626B', base.primary),
    background: revertMistakenShell(backgroundRaw, ['#D3DBE2', '#d3dbe2'], base.background),
    surface: revertMistakenShell(surfaceRaw, ['#F0F3F6', '#f0f3f6'], base.surface),
    text: revertMistakenShell(textRaw, '#5A626B', base.text),
    textMuted: revertMistakenShell(textMutedRaw, '#828A93', base.textMuted),
    border: revertMistakenShell(borderRaw, ['#C5CCD3', '#c5ccd3'], base.border),
    shadow: revertMistakenShell(
      shadowRaw,
      '0 10px 28px rgba(130, 138, 147, 0.14)',
      base.shadow,
    ),
    fontFamily: typeof normalizedFont === 'string' ? normalizedFont : base.fontFamily,
    numberFontFamily: pick(raw.numberFontFamily, base.numberFontFamily),
    fontSizeBasePx: clamp(raw.fontSizeBasePx, 12, 18, base.fontSizeBasePx),
    radiusPx: clamp(raw.radiusPx, 10, 24, base.radiusPx),

    tabBarBg: revertMistakenShell(
      tabBarBgCandidate,
      'rgba(211, 219, 226, 0.72)',
      base.tabBarBg,
    ),
    tabBarStyle:
      tabBarStyle.mode === 'solid' &&
      (tabBarStyle.solidColor === 'rgba(211, 219, 226, 0.72)' ||
        tabBarStyle.solidColor === '#D3DBE2')
        ? { ...base.tabBarStyle }
        : tabBarStyle,
    tabBarActive: revertMistakenShell(tabBarActiveRaw, '#5A626B', base.tabBarActive),
    tabBarInactive: revertMistakenShell(tabBarInactiveRaw, '#828A93', base.tabBarInactive),
    tabBarLabelActive: revertMistakenShell(tabBarLabelActiveRaw, '#5A626B', base.tabBarLabelActive),
    tabBarLabelInactive: revertMistakenShell(
      tabBarLabelInactiveRaw,
      '#828A93',
      base.tabBarLabelInactive,
    ),
    tabBarItems: normalizeTabItems(raw.tabBarItems),

    chatInputBg: (() => {
      const v = pick(raw.chatInputBg, base.chatInputBg)
      if (
        isLumiDefaultBubbleShape(bubbleGlobal) &&
        (v === 'rgba(240, 243, 246, 0.94)' ||
          v === 'rgba(228, 234, 240, 0.42)' ||
          v === 'rgba(236, 225, 198, 0.42)' ||
          v === 'rgba(241, 218, 191, 0.38)' ||
          v === '#F0F3F6' ||
          v === '#f0f3f6' ||
          v === 'rgba(255, 255, 255, 0.92)')
      ) {
        return base.chatInputBg
      }
      return v
    })(),
    chatInputBorder: (() => {
      const v = pick(raw.chatInputBorder, base.chatInputBorder)
      if (
        isLumiDefaultBubbleShape(bubbleGlobal) &&
        (v === '#C5CCD3' ||
          v === '#c5ccd3' ||
          v === 'rgba(0, 0, 0, 0.06)' ||
          v === '#e8e8ea')
      ) {
        return base.chatInputBorder
      }
      return v
    })(),
    chatRoomDefaultBg: normalizeChatRoomBg(raw.chatRoomDefaultBg, base.chatRoomDefaultBg),
    ...((): {
      bubbleGlobal: WeChatBubbleTheme
      bubbleByRole: Record<string, WeChatBubbleTheme>
      chatSkinOverrides: Record<string, string>
    } => {
      let overrides = healPresetMarksInChatSkinOverrides(
        normalizeChatSkinOverrides(raw.chatSkinOverrides),
        bubbleGlobal,
      )
      let nextGlobal = bubbleGlobal
      const nextByRole = { ...bubbleByRole }
      const wechatClassicOn = (overrides[WECHAT_CLASSIC_PRESET_MARK] ?? '').trim() === '1'
      const wechatNightOn = (overrides[WECHAT_CLASSIC_NIGHT_MARK] ?? '').trim() === '1'
      const looksLikeWechatClassic =
        wechatClassicOn ||
        (nextGlobal.bubbleTailStyle === 'wechat' &&
          (overrides[TWITTER_X_PRESET_MARK] ?? '').trim() !== '1')

      // 微信 App：清掉冲突的 Twitter 标记与残留的 showAvatarSelf/Other:false，并刷新时间戳色
      if (looksLikeWechatClassic) {
        const {
          [TWITTER_X_PRESET_MARK]: _twPreset,
          [TWITTER_X_NIGHT_MARK]: _twNight,
          ...withoutTwitter
        } = overrides
        overrides = withoutTwitter

        const fixAvatar = (b: WeChatBubbleTheme): WeChatBubbleTheme => ({
          ...b,
          showAvatar: true,
          showAvatarSelf: true,
          showAvatarOther: true,
        })
        nextGlobal = fixAvatar(nextGlobal)
        for (const k of Object.keys(nextByRole)) {
          const b = nextByRole[k]
          if (b) nextByRole[k] = fixAvatar(b)
        }
        overrides = {
          ...overrides,
          [WECHAT_CLASSIC_PRESET_MARK]: '1',
          [WECHAT_CLASSIC_NIGHT_MARK]: wechatNightOn ? '1' : '0',
          ...wechatClassicSpecialSkinOverrides(wechatNightOn),
        }
      }

      // 夜间己方绿：历史偏色 → 用户定稿 #27B561
      if (wechatNightOn) {
        const legacyNightSelfGreens = new Set(
          [
            '#95EC69',
            '#28C445',
            '#57B169',
            '#3EBF5C',
            '#5AB16A',
            '#58B26A',
            '#66BA66',
          ].map((c) => c.toLowerCase()),
        )
        let touched = false
        if (legacyNightSelfGreens.has(nextGlobal.selfBubbleBg.toLowerCase())) {
          nextGlobal = { ...nextGlobal, selfBubbleBg: '#27B561' }
          touched = true
        }
        for (const k of Object.keys(nextByRole)) {
          const b = nextByRole[k]
          if (b && legacyNightSelfGreens.has(b.selfBubbleBg.toLowerCase())) {
            nextByRole[k] = { ...b, selfBubbleBg: '#27B561' }
            touched = true
          }
        }
        if (touched) {
          overrides = { ...overrides, ...wechatClassicSpecialSkinOverrides(true) }
        }
      }

      // 纸墨柔光默认气泡：补/刷新顶栏输入覆写（不覆盖微信/X 等已有皮肤标记）
      const hasForeignPresetMark =
        (overrides[WECHAT_CLASSIC_PRESET_MARK] ?? '').trim() === '1' ||
        (overrides[TWITTER_X_PRESET_MARK] ?? '').trim() === '1'
      if (isLumiDefaultBubbleShape(nextGlobal) && !hasForeignPresetMark) {
        const headerBg = (overrides['--wx-chat-header-bg'] ?? '').trim()
        const isLegacySoftHeader =
          !headerBg ||
          headerBg.includes('244, 247, 250') ||
          headerBg.includes('253, 246, 201') ||
          headerBg.includes('228, 234, 240') ||
          headerBg.includes('241, 218, 191') ||
          headerBg.includes('236, 225, 198')
        if (isLegacySoftHeader) {
          overrides = { ...overrides, ...LUMI_PAPER_CHAT_SKIN_OVERRIDES }
        }
      }

      return {
        bubbleGlobal: nextGlobal,
        bubbleByRole: nextByRole,
        chatSkinOverrides: overrides,
      }
    })(),
    selfBubbleText: (() => {
      const t = pick(raw.selfBubbleText, base.selfBubbleText)
      // 旧默认字色 → 纸墨 Ink
      if (
        (t === '#1B1B1F' ||
          t === '#2C2C30' ||
          t === '#5A626B' ||
          t === '#9e5129' ||
          t === '#9E5129' ||
          t === '#362417') &&
        isLumiDefaultBubbleShape(bubbleGlobal)
      ) {
        return base.selfBubbleText
      }
      return t
    })(),
    otherBubbleText: (() => {
      const t = pick(raw.otherBubbleText, base.otherBubbleText)
      if (
        (t === '#1B1B1F' ||
          t === '#2C2C30' ||
          t === '#5A626B' ||
          t === '#9e5129' ||
          t === '#9E5129' ||
          t === '#362417') &&
        isLumiDefaultBubbleShape(bubbleGlobal)
      ) {
        return base.otherBubbleText
      }
      return t
    })(),
    timestampStyle: ts,
    timestampText: (() => {
      const t = pick(raw.timestampText, base.timestampText)
      if (
        (t === 'rgba(27, 27, 31, 0.38)' ||
          t === 'rgba(44, 44, 48, 0.36)' ||
          t === 'rgba(130, 138, 147, 0.7)' ||
          t === 'rgba(158, 81, 41, 0.55)' ||
          t === 'rgba(146, 129, 122, 0.65)') &&
        isLumiDefaultBubbleShape(bubbleGlobal)
      ) {
        return base.timestampText
      }
      return t
    })(),

    pageBgGlobal,
    pageBgByTab,
    headerByTab,
    conversationCard: (() => {
      const card = normalizeFill(raw.conversationCard, base.conversationCard)
      // 误把会话卡铺成雪片灰 → 白卡
      if (
        card.mode === 'solid' &&
        (card.solidColor === '#F0F3F6' || card.solidColor === '#f0f3f6')
      ) {
        return { ...base.conversationCard }
      }
      return card
    })(),
    chatSkinScopedCss:
      typeof raw.chatSkinScopedCss === 'string' ? raw.chatSkinScopedCss : '',
    // 刷新后必须保留；若历史脏数据丢了 engine，用液态玻璃 CSS 标记回填
    chatSkinEngine: (() => {
      if (raw.chatSkinEngine === 'css' || raw.chatSkinEngine === 'structured') {
        return raw.chatSkinEngine
      }
      const css = typeof raw.chatSkinScopedCss === 'string' ? raw.chatSkinScopedCss : ''
      if (css.includes('lumi-liquid-glass')) return 'css' as const
      return base.chatSkinEngine ?? 'structured'
    })(),
    avatarChrome: normalizeWeChatAvatarChrome(
      raw.avatarChrome,
      base.avatarChrome ?? emptyWeChatAvatarChrome(),
    ),
    bubbleEdgeStickers: raw.bubbleEdgeStickers
      ? normalizeBubbleEdgeStickers(raw.bubbleEdgeStickers)
      : emptyBubbleEdgeStickers(),
    bubbleFrames: raw.bubbleFrames
      ? normalizeBubbleFrames(raw.bubbleFrames)
      : emptyBubbleFrames(),
    avatarStickers: raw.avatarStickers
      ? normalizeAvatarStickers(raw.avatarStickers)
      : emptyAvatarStickers(),
    bubbleBadges: raw.bubbleBadges
      ? normalizeBubbleBadges(raw.bubbleBadges)
      : emptyBubbleBadges(),
  }
}

function normalizeAppPageStyles(parsed: unknown): CustomizationState['appPageStyles'] {
  const def = DEFAULT_CUSTOMIZATION.appPageStyles
  if (!parsed || typeof parsed !== 'object') return def
  const record = parsed as Record<string, Partial<AppPageStyle>>
  const wechatMerged = { ...def.wechat, ...record.wechat }
  // 旧默认把微信页背景强制回填聊天壁纸；现改为可空纯色纸感
  if (
    typeof wechatMerged.pageBgImageUrl === 'string' &&
    (wechatMerged.pageBgImageUrl === DEFAULT_WECHAT_CHAT_WALLPAPER_PATH ||
      wechatMerged.pageBgImageUrl.includes('聊天壁纸默认'))
  ) {
    wechatMerged.pageBgImageUrl = ''
  }
  // 旧默认把微信页字锁成系统 UI；改为空 = 跟随全局
  if (
    typeof wechatMerged.fontFamily === 'string' &&
    (wechatMerged.fontFamily === DEFAULT_WECHAT_UI_FONT_FAMILY ||
      wechatMerged.fontFamily === LEGACY_WECHAT_FONT_INTER ||
      wechatMerged.fontFamily === LEGACY_WECHAT_FONT_INTER_UNQUOTED ||
      wechatMerged.fontFamily === LEGACY_WECHAT_FONT_PINGFANG_FIRST ||
      wechatMerged.fontFamily === LEGACY_WECHAT_FONT_SYSTEM_FIRST)
  ) {
    wechatMerged.fontFamily = ''
  }
  const appearanceMerged = { ...def.appearance, ...record.appearance }
  if (
    typeof appearanceMerged.pageBgImageUrl === 'string' &&
    !appearanceMerged.pageBgImageUrl.trim() &&
    def.appearance.pageBgImageUrl?.trim()
  ) {
    appearanceMerged.pageBgImageUrl = def.appearance.pageBgImageUrl
  }
  const migrateAppPage = (s: AppPageStyle): AppPageStyle => ({
    ...s,
    headerBgImageUrl: migrateLegacyRootPublicUrl(
      typeof s.headerBgImageUrl === 'string' ? s.headerBgImageUrl : '',
    ),
    pageBgImageUrl: migrateLegacyRootPublicUrl(typeof s.pageBgImageUrl === 'string' ? s.pageBgImageUrl : ''),
    cardBgImageUrl: migrateLegacyRootPublicUrl(typeof s.cardBgImageUrl === 'string' ? s.cardBgImageUrl : ''),
  })
  return {
    wechat: migrateAppPage(wechatMerged),
    takeout: migrateAppPage({ ...DEFAULT_APP_PAGE_STYLE, ...record.takeout }),
    weibo: migrateAppPage({ ...DEFAULT_APP_PAGE_STYLE, ...record.weibo }),
    api: migrateAppPage({ ...DEFAULT_APP_PAGE_STYLE, ...record.api }),
    voiceprint: migrateAppPage({ ...DEFAULT_APP_PAGE_STYLE, ...record.voiceprint }),
    dataArchive: migrateAppPage({ ...def.dataArchive, ...record.dataArchive }),
    loreArchive: migrateAppPage({ ...def.loreArchive, ...record.loreArchive }),
    recycleBin: migrateAppPage({ ...DEFAULT_APP_PAGE_STYLE, ...def.recycleBin, ...record.recycleBin }),
    backgroundNotify: migrateAppPage({ ...def.backgroundNotify, ...record.backgroundNotify }),
    sandbox: migrateAppPage({ ...def.sandbox, ...record.sandbox }),
    appearance: migrateAppPage(appearanceMerged),
    lumiMeet: migrateAppPage({ ...def.lumiMeet, ...record.lumiMeet }),
    evolution: migrateAppPage({ ...def.evolution, ...record.evolution }),
    coupleSpace: migrateAppPage({ ...def.coupleSpace, ...record.coupleSpace }),
    thinkingChain: migrateAppPage({ ...def.thinkingChain, ...record.thinkingChain }),
    langStudy: migrateAppPage({ ...def.langStudy, ...record.langStudy }),
  }
}

const DOCK_FILL: DockFillMode[] = ['theme', 'solid', 'gradient', 'image']

function normalizeDockStyle(parsed: unknown): DockStyle {
  const base = DEFAULT_CUSTOMIZATION.dockStyle
  if (!parsed || typeof parsed !== 'object') return base
  const raw = parsed as Partial<DockStyle>
  let fillMode: DockFillMode =
    typeof raw.fillMode === 'string' && DOCK_FILL.includes(raw.fillMode as DockFillMode)
      ? (raw.fillMode as DockFillMode)
      : base.fillMode
  const legacyImg = typeof raw.bgImageUrl === 'string' && raw.bgImageUrl.trim()
  if (!raw.fillMode && legacyImg) fillMode = 'image'
  return {
    fillMode,
    dockSolidColor:
      typeof raw.dockSolidColor === 'string' ? raw.dockSolidColor : base.dockSolidColor,
    gradientFrom: typeof raw.gradientFrom === 'string' ? raw.gradientFrom : base.gradientFrom,
    gradientTo: typeof raw.gradientTo === 'string' ? raw.gradientTo : base.gradientTo,
    gradientFromStop:
      typeof raw.gradientFromStop === 'number' && Number.isFinite(raw.gradientFromStop)
        ? Math.max(0, Math.min(100, Math.round(raw.gradientFromStop)))
        : base.gradientFromStop,
    gradientToStop:
      typeof raw.gradientToStop === 'number' && Number.isFinite(raw.gradientToStop)
        ? Math.max(0, Math.min(100, Math.round(raw.gradientToStop)))
        : base.gradientToStop,
    gradientNaturalness:
      typeof raw.gradientNaturalness === 'number' && Number.isFinite(raw.gradientNaturalness)
        ? Math.max(0, Math.min(100, Math.round(raw.gradientNaturalness)))
        : base.gradientNaturalness,
    gradientAngle:
      typeof raw.gradientAngle === 'number' && Number.isFinite(raw.gradientAngle)
        ? Math.max(0, Math.min(360, raw.gradientAngle))
        : base.gradientAngle,
    bgImageUrl: migrateLegacyRootPublicUrl(
      typeof raw.bgImageUrl === 'string' ? raw.bgImageUrl : base.bgImageUrl,
    ),
    glass: typeof raw.glass === 'boolean' ? raw.glass : base.glass,
    blur:
      typeof raw.blur === 'number' && Number.isFinite(raw.blur)
        ? Math.max(0, Math.min(30, raw.blur))
        : base.blur,
  }
}

function normalizeApps(parsedApps: unknown): AppSlot[] {
  const base = DEFAULT_CUSTOMIZATION.apps
  if (!Array.isArray(parsedApps)) return base
  return base.map((slot) => {
    const found = parsedApps.find(
      (a: AppSlot) => a && typeof a === 'object' && a.id === slot.id,
    ) as AppSlot | undefined
    let label =
      found && typeof found.label === 'string' ? found.label : slot.label
    // 桌面名迁移：旧「思维链 / 提示词与思维链」→「文心」（用户手动改过的其它名字保留）
    if (
      slot.id === 'thinkingChain' &&
      (label === '思维链' || label === '提示词与思维链')
    ) {
      label = slot.label
    }
    let iconImageUrl =
      found && typeof found.iconImageUrl === 'string'
        ? found.iconImageUrl
        : slot.iconImageUrl
    // 防止历史超大 dataURL 造成渲染与存储问题
    if (iconImageUrl.length > 350_000) {
      iconImageUrl = ''
    } else {
      iconImageUrl = migrateLegacyRootPublicUrl(iconImageUrl)
    }
    const iconRadius =
      found && typeof found.iconRadius === 'number' && Number.isFinite(found.iconRadius)
        ? found.iconRadius
        : slot.iconRadius
    const safeRadius = Math.max(0, Math.min(28, Math.round(iconRadius)))
    return { id: slot.id, label, iconImageUrl, iconRadius: safeRadius }
  })
}

const PAGE2_ID_SET = new Set<string>(DESKTOP_PAGE2_APP_IDS)

/** 工具页取消后须优先出现在主屏的应用 */
const MIGRATE_TO_MAIN_APP_IDS: ReadonlyArray<AppSlot['id']> = [
  'thinkingChain',
  'coupleSpace',
  'langStudy',
]

function normalizeDesktopLayout(
  parsedLayout: unknown,
  apps: AppSlot[],
  page2Orphans: ReadonlyArray<AppSlot['id']> = [],
): Array<AppSlot['id'] | null> {
  const desktopIds = apps.slice(4).map((app) => app.id).filter((id) => !PAGE2_ID_SET.has(id))
  const desktopSet = new Set(desktopIds)
  const fallback = Array.from({ length: DESKTOP_LAYOUT_SLOT_COUNT }, (_, index) => desktopIds[index] ?? null)
  if (!Array.isArray(parsedLayout) && page2Orphans.length === 0) return fallback

  const used = new Set<AppSlot['id']>()
  // 保留显式 null：空槽表示图标在下一页溢出区，禁止自动回填
  const layout = Array.from({ length: DESKTOP_LAYOUT_SLOT_COUNT }, (_, index) => {
    const raw = Array.isArray(parsedLayout) ? parsedLayout[index] : null
    if (typeof raw !== 'string') return null
    const id = raw.trim() as AppSlot['id']
    if (!desktopSet.has(id) || used.has(id) || PAGE2_ID_SET.has(id)) return null
    used.add(id)
    return id
  })
  // 旧工具页图标并入主屏空位
  for (const id of page2Orphans) {
    if (!desktopSet.has(id) || used.has(id)) continue
    const empty = layout.findIndex((slot) => slot == null)
    if (empty < 0) break
    layout[empty] = id
    used.add(id)
  }
  // 钉住应用：无空位时挤走非钉住槽
  for (const id of MIGRATE_TO_MAIN_APP_IDS) {
    if (!desktopSet.has(id) || used.has(id)) continue
    const empty = layout.findIndex((slot) => slot == null)
    if (empty >= 0) {
      layout[empty] = id
      used.add(id)
      continue
    }
    for (let i = layout.length - 1; i >= 0; i -= 1) {
      const cur = layout[i]
      if (!cur || (MIGRATE_TO_MAIN_APP_IDS as readonly string[]).includes(cur)) continue
      used.delete(cur)
      layout[i] = id
      used.add(id)
      break
    }
  }
  // 新桌面应用：若尚未入局且仍有空槽，填入空槽，避免旧布局永久看不到新图标
  for (const id of desktopIds) {
    if (used.has(id)) continue
    const empty = layout.findIndex((slot) => slot == null)
    if (empty < 0) break
    layout[empty] = id
    used.add(id)
  }
  return layout
}

function normalizeDesktopLayoutPage2(
  parsedLayout: unknown,
  apps: AppSlot[],
): Array<AppSlot['id'] | null> {
  const page2Ids = apps.map((app) => app.id).filter((id) => PAGE2_ID_SET.has(id))
  const page2Set = new Set(page2Ids)
  const fallback = Array.from(
    { length: DESKTOP_PAGE2_SLOT_COUNT },
    (_, index) => page2Ids[index] ?? null,
  )
  if (!Array.isArray(parsedLayout)) return fallback

  const used = new Set<AppSlot['id']>()
  const next = Array.from({ length: DESKTOP_PAGE2_SLOT_COUNT }, (_, index) => {
    const raw = parsedLayout[index]
    if (typeof raw !== 'string') return null
    const id = raw.trim() as AppSlot['id']
    if (!page2Set.has(id) || used.has(id)) return null
    used.add(id)
    return id
  })

  for (const id of page2Ids) {
    if (used.has(id)) continue
    const emptyIndex = next.findIndex((slot) => slot === null)
    if (emptyIndex < 0) break
    next[emptyIndex] = id
    used.add(id)
  }

  return next
}

type Ctx = {
  state: CustomizationState
  setTheme: (patch: Partial<PhoneTheme>) => void
  /** 仅更新微信资料镜像（由微信内编辑或账号同步写入） */
  setProfile: (patch: Partial<Profile>) => void
  /** 主屏桌面个人名片 */
  setPersonalCardProfile: (patch: Partial<Profile>) => void
  setPersonalCardBackgroundUrl: (url: string) => void
  setPersonalCardStyle: (patch: Partial<PersonalCardStyle>) => void
  setMusic: (patch: Partial<MusicInfo>) => void
  setUi: (patch: Partial<UiPreferences>) => void
  reorderApps: (orderedIds: AppSlot['id'][]) => void
  setDesktopLayout: (layout: Array<AppSlot['id'] | null>) => void
  setDesktopLayoutPage2: (layout: Array<AppSlot['id'] | null>) => void
  setAppLabel: (id: AppSlot['id'], label: string) => void
  setAppIconImageUrl: (id: AppSlot['id'], iconImageUrl: string) => void
  setAppIconRadius: (id: AppSlot['id'], iconRadius: number) => void
  setAllAppIconRadius: (iconRadius: number) => void
  setAppPageStyle: (id: AppSlot['id'], patch: Partial<AppPageStyle>) => void
  setDockStyle: (patch: Partial<DockStyle>) => void
  setWeChatTheme: (patch: Partial<WeChatTheme>) => void
  setCustomCss: (css: string) => void
  setGestureEffects: (patch: Partial<GestureEffectsSettings>) => void
  /** 先移除指定 characterId 的旧条目，再追加（用于某主角及其 NPC 整批同步通讯录） */
  replaceWeChatPersonaContacts: (removeCharacterIds: string[], add: WeChatPersonaContact[]) => void
  removeWeChatPersonaContactsByCharacterIds: (characterIds: string[]) => void
  /** 深度注销微信账号：清空通讯录缓存（不重置手机主题等） */
  clearWeChatPersonaContacts: () => void
  /** 切换微信账号：整表替换通讯录快照 */
  setWeChatPersonaContacts: (contacts: WeChatPersonaContact[]) => void
  resetDefaults: () => void
  themeStyle: React.CSSProperties
  wechatThemeStyle: React.CSSProperties
}

const CustomizationContext = createContext<Ctx | null>(null)

function themeToStyle(theme: PhoneTheme): React.CSSProperties {
  return {
    '--phone-bg': theme.background,
    '--phone-surface': theme.surface,
    '--phone-surface-muted': theme.surfaceMuted,
    '--phone-text': theme.text,
    '--phone-text-muted': theme.textMuted,
    '--phone-app-label': theme.appLabelColor,
    '--phone-accent': theme.accent,
    '--phone-border': theme.border,
    '--phone-shadow': theme.shadow,
    '--phone-radius-lg': theme.radiusLg,
    '--phone-radius-md': theme.radiusMd,
    '--phone-radius-sm': theme.radiusSm,
    '--phone-font': theme.fontFamily,
    '--phone-num-font': PHONE_NUM_FONT_FAMILY,
  } as React.CSSProperties
}

function wechatThemeToStyle(theme: WeChatTheme, _globalFontFamily: string): React.CSSProperties {
  // 空覆盖：用 var(--phone-font) 跟随全局（含上传字体）；勿拷贝字面量以免与 CSS 变量脱节
  const resolvedFont = theme.fontFamily?.trim() ? theme.fontFamily : 'var(--phone-font)'
  const resolvedNumFont = theme.numberFontFamily?.trim()
    ? theme.numberFontFamily
    : 'var(--phone-num-font)'
  return {
    '--wx-primary': theme.primary,
    '--wx-bg': theme.background,
    '--wx-surface': theme.surface,
    '--wx-text': theme.text,
    '--wx-text-muted': theme.textMuted,
    '--wx-border': theme.border,
    '--wx-shadow': theme.shadow,
    '--wx-font': resolvedFont,
    '--wx-chat-font': 'var(--wx-font)',
    '--wx-num-font': resolvedNumFont,
    '--wx-font-size': `${theme.fontSizeBasePx}px`,
    '--wx-radius': `${theme.radiusPx}px`,

    '--wx-tabbar-bg': theme.tabBarBg,
    '--wx-tabbar-active': theme.tabBarActive,
    '--wx-tabbar-inactive': theme.tabBarInactive,

    '--wx-input-bg': theme.chatInputBg,
    '--wx-input-border': theme.chatInputBorder,
    '--wx-self-bubble-bg': theme.bubbleGlobal.selfBubbleBg,
    '--wx-self-bubble-text': theme.selfBubbleText,
    '--wx-self-bubble-radius': `${theme.bubbleGlobal.selfBubbleRadiusPx}px`,
    '--wx-other-bubble-bg': theme.bubbleGlobal.otherBubbleBg,
    '--wx-other-bubble-text': theme.otherBubbleText,
    '--wx-other-bubble-radius': `${theme.bubbleGlobal.otherBubbleRadiusPx}px`,
    '--wx-avatar-radius': `${theme.bubbleGlobal.avatarRadiusPx}px`,
    '--wx-timestamp-text': theme.timestampText,
    '--wx-chat-room-bg': wechatChatRoomBgFallbackColor(theme.chatRoomDefaultBg),
  } as React.CSSProperties
}

export function CustomizationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CustomizationState>(() => {
    const withSplashPref = (base: CustomizationState): CustomizationState => ({
      ...base,
      ui: {
        ...base.ui,
        enableSplashScreen: readEnableSplashScreenSync(),
      },
    })
    if (typeof window === 'undefined') return DEFAULT_CUSTOMIZATION
    try {
      const ua = window.navigator.userAgent.toLowerCase()
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
      const narrow = window.matchMedia?.('(max-width: 900px)').matches ?? false
      const isMobileUa = /android|iphone|ipad|ipod|harmonyos|mobile/.test(ua)
      if (isMobileUa || (coarse && narrow)) {
        return withSplashPref({
          ...DEFAULT_CUSTOMIZATION,
          ui: {
            ...DEFAULT_CUSTOMIZATION.ui,
            fullScreen: true,
            showDeviceFrame: false,
          },
        })
      }
    } catch {
      // ignore
    }
    return withSplashPref(DEFAULT_CUSTOMIZATION)
  })
  const [customizationHydrated, setCustomizationHydrated] = useState(false)
  const [isStandaloneRuntime, setIsStandaloneRuntime] = useState(false)

  useEffect(() => {
    let cancelled = false
    const hydrateFromStorage = async () => {
      try {
        const raw = await pullPhoneKvWithLocalStorageLegacy(STORAGE_KEY, [
          STORAGE_KEY,
          LEGACY_STORAGE_KEY_V3,
          LEGACY_STORAGE_KEY_V2,
          LEGACY_STORAGE_KEY,
        ])
        if (cancelled) return
        if (raw != null && typeof raw === 'object') {
          flushSync(() => {
            const next = normalizeState(raw as Partial<CustomizationState>)
            writeEnableSplashScreenSync(next.ui.enableSplashScreen !== false)
            setState(next)
          })
        } else {
          writeEnableSplashScreenSync(DEFAULT_CUSTOMIZATION.ui.enableSplashScreen)
        }
      } catch (err) {
        if (!cancelled) console.warn('Load customization failed:', err)
      } finally {
        // 在 flushSync 之后再允许持久化，避免「已水合 + 仍是初始 state」时用默认值覆盖 IndexedDB
        if (!cancelled) setCustomizationHydrated(true)
      }
    }
    void hydrateFromStorage()
    const onArchiveImported = () => {
      void hydrateFromStorage()
    }
    window.addEventListener(LUMI_ARCHIVE_IMPORTED_EVENT, onArchiveImported)
    return () => {
      cancelled = true
      window.removeEventListener(LUMI_ARCHIVE_IMPORTED_EVENT, onArchiveImported)
    }
  }, [])

  useEffect(() => {
    if (!customizationHydrated) return
    void (async () => {
      try {
        await personaDb.setPhoneKv(STORAGE_KEY, state)
      } catch (err) {
        console.warn('外观设置写入 IndexedDB 失败:', err)
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        // 壁纸/音乐等可能很大，超出 localStorage 配额时仅依赖 IndexedDB
      }
    })()
  }, [state, customizationHydrated])

  /**
   * 移动端（安卓/手机浏览器）默认应使用全屏无外壳，避免桌面预览壳在窄屏下产生“被截断”观感。
   * 仅做一次性迁移，不反复覆盖用户后续手动设置。
   */
  useEffect(() => {
    if (!customizationHydrated) return
    const migrateKey = 'lumi-mobile-layout-migrated-v1'
    if (typeof window === 'undefined') return
    if (window.localStorage.getItem(migrateKey) === '1') return
    const ua = window.navigator.userAgent.toLowerCase()
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
    const narrow = window.matchMedia?.('(max-width: 900px)').matches ?? false
    const isMobileUa =
      /android|iphone|ipad|ipod|harmonyos|mobile/.test(ua)
    if (!(isMobileUa || (coarse && narrow))) return
    setState((prev) => {
      if (prev.ui.fullScreen && !prev.ui.showDeviceFrame) return prev
      return {
        ...prev,
        ui: {
          ...prev.ui,
          fullScreen: true,
          showDeviceFrame: false,
        },
      }
    })
    try {
      window.localStorage.setItem(migrateKey, '1')
    } catch {
      // ignore
    }
  }, [customizationHydrated])

  useEffect(() => {
    document.documentElement.style.setProperty('--phone-bg', state.theme.background)
    document.documentElement.style.setProperty('--phone-font', state.theme.fontFamily)
    document.documentElement.style.setProperty('--phone-num-font', PHONE_NUM_FONT_FAMILY)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', state.theme.background)
  }, [state.theme.background, state.theme.fontFamily])

  useEffect(() => {
    void ensurePhoneGlobalFontLoaded(state.theme.customFont)
  }, [state.theme.customFont?.id, state.theme.customFont?.family])

  useEffect(() => {
    const id = 'lumi-user-custom-css'
    let styleEl = document.getElementById(id) as HTMLStyleElement | null
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = id
      document.head.appendChild(styleEl)
    }
    styleEl.textContent = state.customCss || ''
  }, [state.customCss])

  useEffect(() => {
    const id = 'lumi-gesture-effects-user-css'
    let styleEl = document.getElementById(id) as HTMLStyleElement | null
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = id
      document.head.appendChild(styleEl)
    }
    styleEl.textContent = state.gestureEffects.customCss || ''
  }, [state.gestureEffects.customCss])

  /**
   * 锁定文档层滚动，仅允许应用内可滚动区域滑动。
   * - 全屏：防止整页上下拖动
   * - 非全屏：防止“预览壳”整体跟随页面滚动（你期望固定容器，只缩放手机内容）
   */
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-phone-layout', state.ui.fullScreen ? 'fullscreen' : 'locked')
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.matchMedia?.('(display-mode: fullscreen)').matches ||
      !!((navigator as Navigator & { standalone?: boolean }).standalone)
    setIsStandaloneRuntime(isStandalone)
    root.setAttribute('data-phone-runtime', isStandalone ? 'pwa' : 'browser')
    return () => {
      root.removeAttribute('data-phone-layout')
      root.removeAttribute('data-phone-runtime')
    }
  }, [state.ui.fullScreen])

  /**
   * 键盘弹出时不挤压页面：输入聚焦期间锁定高度；失焦/回到前台时重算并恢复。
   * 解决「切后台回来后底部残留内边距」问题。
   */
  useEffect(() => {
    let lockedVh = 0
    let keyboardOpen = false

    const isEditable = (el: EventTarget | null) => {
      const node = el as HTMLElement | null
      if (!node) return false
      if (node instanceof HTMLTextAreaElement) return true
      if (node instanceof HTMLInputElement) {
        const t = node.type
        return !['button', 'checkbox', 'color', 'file', 'hidden', 'radio', 'range', 'reset', 'submit'].includes(t)
      }
      return node.isContentEditable
    }

    const readVh = () => {
      const vh = window.visualViewport?.height ?? window.innerHeight
      return Math.round(vh)
    }

    const applyVh = (vh: number) => {
      const prevRaw = document.documentElement.style.getPropertyValue('--app-vh')
      const prev = Number.parseFloat(prevRaw)
      if (Number.isFinite(prev) && Math.abs(prev - vh) < 2) return
      document.documentElement.style.setProperty('--app-vh', `${vh}px`)
    }

    const refresh = () => {
      const vh = readVh()
      if (!keyboardOpen) {
        lockedVh = vh
        applyVh(vh)
      } else if (lockedVh > 0) {
        applyVh(lockedVh)
      } else {
        lockedVh = vh
        applyVh(vh)
      }
    }

    const onFocusIn = (e: FocusEvent) => {
      if (!isEditable(e.target)) return
      keyboardOpen = true
      // 锁定「较高」的一档，避免焦点落在键盘动画中途时把 --app-vh 锁成矮视口
      const innerH = Math.round(window.innerHeight || 0)
      const now = Math.max(readVh(), innerH)
      lockedVh = Math.max(lockedVh || 0, now)
      applyVh(lockedVh)
    }

    const onFocusOut = () => {
      keyboardOpen = false
      setTimeout(refresh, 180)
    }

    const onPageShow = () => {
      keyboardOpen = isEditable(document.activeElement)
      if (!keyboardOpen) lockedVh = 0
      setTimeout(refresh, 0)
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') onPageShow()
    }
    const forceTop = () => {
      // 软键盘弹出时 visualViewport 会 scroll；与 scrollIntoView / 聚焦抢滚动会形成抖动死循环
      if (keyboardOpen) return
      if (isEditable(document.activeElement)) return
      const vv = window.visualViewport
      if (vv && (vv.offsetTop > 0 || vv.height < window.innerHeight * 0.85)) return
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }

    const onViewportChange = () => {
      // 键盘展开动画期间 visualViewport 连续 resize；此时保持 focusin 锁定的 --app-vh，避免与页面抢高
      if (keyboardOpen) return
      refresh()
    }

    refresh()
    forceTop()
    window.addEventListener('resize', onViewportChange)
    window.visualViewport?.addEventListener('resize', onViewportChange)
    window.addEventListener('pageshow', onPageShow)
    window.addEventListener('pageshow', forceTop)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('focusin', onFocusIn, true)
    document.addEventListener('focusout', onFocusOut, true)
    // 不在 visualViewport scroll 上强制 window 归零：iOS 18 聚焦密码框时会与键盘动画互相抢滚动

    return () => {
      window.removeEventListener('resize', onViewportChange)
      window.visualViewport?.removeEventListener('resize', onViewportChange)
      window.removeEventListener('pageshow', onPageShow)
      window.removeEventListener('pageshow', forceTop)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('focusin', onFocusIn, true)
      document.removeEventListener('focusout', onFocusOut, true)
    }
  }, [])

  const setTheme = useCallback((patch: Partial<PhoneTheme>) => {
    setState((s) => ({ ...s, theme: { ...s.theme, ...patch } }))
  }, [])

  const setProfile = useCallback((patch: Partial<Profile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }))
  }, [])

  const setPersonalCardProfile = useCallback((patch: Partial<Profile>) => {
    setState((s) => ({
      ...s,
      personalCardProfile: { ...s.personalCardProfile, ...patch },
    }))
  }, [])

  const setPersonalCardBackgroundUrl = useCallback((url: string) => {
    const next = migrateLegacyRootPublicUrl(url.trim()) || DEFAULT_PERSONAL_CARD_BG_PATH
    setState((s) => ({ ...s, personalCardBackgroundUrl: next }))
  }, [])

  const setPersonalCardStyle = useCallback((patch: Partial<PersonalCardStyle>) => {
    setState((s) => ({
      ...s,
      personalCardStyle: normalizePersonalCardStyle({
        ...s.personalCardStyle,
        ...patch,
      }),
    }))
  }, [])

  const setMusic = useCallback((patch: Partial<MusicInfo>) => {
    setState((s) => ({ ...s, music: { ...s.music, ...patch } }))
  }, [])

  const setAppLabel = useCallback((id: AppSlot['id'], label: string) => {
    setState((s) => ({
      ...s,
      apps: s.apps.map((a) => (a.id === id ? { ...a, label } : a)),
    }))
  }, [])

  const setAppIconImageUrl = useCallback(
    (id: AppSlot['id'], iconImageUrl: string) => {
      setState((s) => ({
        ...s,
        apps: s.apps.map((a) => (a.id === id ? { ...a, iconImageUrl } : a)),
      }))
    },
    [],
  )

  const setAppIconRadius = useCallback((id: AppSlot['id'], iconRadius: number) => {
    setState((s) => ({
      ...s,
      apps: s.apps.map((a) => (a.id === id ? { ...a, iconRadius } : a)),
    }))
  }, [])

  const setAllAppIconRadius = useCallback((iconRadius: number) => {
    setState((s) => ({
      ...s,
      apps: s.apps.map((a) => ({ ...a, iconRadius })),
    }))
  }, [])

  const setUi = useCallback((patch: Partial<UiPreferences>) => {
    if (typeof patch.enableSplashScreen === 'boolean') {
      writeEnableSplashScreenSync(patch.enableSplashScreen)
    }
    setState((s) => ({ ...s, ui: { ...s.ui, ...patch } }))
  }, [])

  const reorderApps = useCallback((orderedIds: AppSlot['id'][]) => {
    const incoming = orderedIds.map((id) => String(id || '').trim()).filter(Boolean) as AppSlot['id'][]
    setState((s) => {
      const byId = new Map(s.apps.map((app) => [app.id, app] as const))
      const next: AppSlot[] = []
      for (const id of incoming) {
        const app = byId.get(id)
        if (!app) continue
        next.push(app)
        byId.delete(id)
      }
      for (const app of s.apps) {
        if (byId.has(app.id)) next.push(app)
      }
      return next.length === s.apps.length ? { ...s, apps: next } : s
    })
  }, [])

  const setDesktopLayout = useCallback((layout: Array<AppSlot['id'] | null>) => {
    setState((s) => {
      const next = normalizeDesktopLayout(layout, s.apps)
      const prev = s.desktopLayout
      if (
        prev.length === next.length &&
        prev.every((id, i) => id === next[i])
      ) {
        return s
      }
      return { ...s, desktopLayout: next }
    })
  }, [])

  const setDesktopLayoutPage2 = useCallback((layout: Array<AppSlot['id'] | null>) => {
    setState((s) => ({
      ...s,
      desktopLayoutPage2: normalizeDesktopLayoutPage2(layout, s.apps),
    }))
  }, [])

  const setAppPageStyle = useCallback((id: AppSlot['id'], patch: Partial<AppPageStyle>) => {
    setState((s) => ({
      ...s,
      appPageStyles: {
        ...s.appPageStyles,
        [id]: { ...s.appPageStyles[id], ...patch },
      },
    }))
  }, [])

  const setDockStyle = useCallback((patch: Partial<DockStyle>) => {
    setState((s) => ({ ...s, dockStyle: { ...s.dockStyle, ...patch } }))
  }, [])

  const setWeChatTheme = useCallback((patch: Partial<WeChatTheme>) => {
    setState((s) => {
      const prev = s.wechatTheme
      if (!patch.bubbleGlobal) {
        return { ...s, wechatTheme: { ...prev, ...patch } }
      }
      const prevGlobal = prev.bubbleGlobal
      const mergedGlobal = mergeWeChatBubbleGlobal(prevGlobal, patch.bubbleGlobal)
      const bubbleByRole = syncBubbleByRoleWithNewGlobal(
        prevGlobal,
        mergedGlobal,
        patch.bubbleByRole ?? prev.bubbleByRole,
      )
      return {
        ...s,
        wechatTheme: {
          ...prev,
          ...patch,
          bubbleGlobal: mergedGlobal,
          bubbleByRole,
        },
      }
    })
  }, [])

  const setCustomCss = useCallback((css: string) => {
    setState((s) => ({ ...s, customCss: css }))
  }, [])

  const setGestureEffects = useCallback((patch: Partial<GestureEffectsSettings>) => {
    setState((s) => ({ ...s, gestureEffects: { ...s.gestureEffects, ...patch } }))
  }, [])

  const replaceWeChatPersonaContacts = useCallback(
    (removeCharacterIds: string[], add: WeChatPersonaContact[]) => {
      bumpWeChatPersonaContactsUserMutation()
      const rm = new Set(removeCharacterIds)
      setState((s) => ({
        ...s,
        wechatPersonaContacts: [...s.wechatPersonaContacts.filter((c) => !rm.has(c.characterId)), ...add],
      }))
    },
    [],
  )

  const removeWeChatPersonaContactsByCharacterIds = useCallback((characterIds: string[]) => {
    bumpWeChatPersonaContactsUserMutation()
    const rm = new Set(characterIds)
    setState((s) => ({
      ...s,
      wechatPersonaContacts: s.wechatPersonaContacts.filter((c) => !rm.has(c.characterId)),
    }))
  }, [])

  const clearWeChatPersonaContacts = useCallback(() => {
    bumpWeChatPersonaContactsUserMutation()
    setState((s) => ({ ...s, wechatPersonaContacts: [] }))
  }, [])

  const setWeChatPersonaContacts = useCallback((contacts: WeChatPersonaContact[]) => {
    bumpWeChatPersonaContactsUserMutation()
    setState((s) => ({ ...s, wechatPersonaContacts: contacts.map((c) => ({ ...c })) }))
  }, [])

  const resetDefaults = useCallback(() => {
    writeEnableSplashScreenSync(DEFAULT_CUSTOMIZATION.ui.enableSplashScreen)
    setState(DEFAULT_CUSTOMIZATION)
    void personaDb.deletePhoneKv(STORAGE_KEY)
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(LEGACY_STORAGE_KEY_V3)
      localStorage.removeItem(LEGACY_STORAGE_KEY_V2)
      localStorage.removeItem(LEGACY_STORAGE_KEY)
    }
  }, [])

  const themeStyle = useMemo(() => themeToStyle(state.theme), [state.theme])
  const wechatThemeStyle = useMemo(
    () => wechatThemeToStyle(state.wechatTheme, state.theme.fontFamily),
    [state.wechatTheme, state.theme.fontFamily],
  )

  const value = useMemo(
    () => ({
      state,
      setTheme,
      setProfile,
      setPersonalCardProfile,
      setPersonalCardBackgroundUrl,
      setPersonalCardStyle,
      setMusic,
      setUi,
      reorderApps,
      setDesktopLayout,
      setDesktopLayoutPage2,
      setAppLabel,
      setAppIconImageUrl,
      setAppIconRadius,
      setAllAppIconRadius,
      setAppPageStyle,
      setDockStyle,
      setWeChatTheme,
      setCustomCss,
      setGestureEffects,
      replaceWeChatPersonaContacts,
      removeWeChatPersonaContactsByCharacterIds,
      clearWeChatPersonaContacts,
      setWeChatPersonaContacts,
      resetDefaults,
      themeStyle,
      wechatThemeStyle,
    }),
    [
      state,
      setTheme,
      setProfile,
      setPersonalCardProfile,
      setPersonalCardBackgroundUrl,
      setPersonalCardStyle,
      setMusic,
      setUi,
      reorderApps,
      setDesktopLayoutPage2,
      setDesktopLayout,
      setAppLabel,
      setAppIconImageUrl,
      setAppIconRadius,
      setAllAppIconRadius,
      setAppPageStyle,
      setDockStyle,
      setWeChatTheme,
      setCustomCss,
      setGestureEffects,
      replaceWeChatPersonaContacts,
      removeWeChatPersonaContactsByCharacterIds,
      clearWeChatPersonaContacts,
      setWeChatPersonaContacts,
      resetDefaults,
      themeStyle,
      wechatThemeStyle,
    ],
  )

  const rootShellClass =
    state.ui.fullScreen
      ? 'fixed inset-0 z-0 flex h-full min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden bg-[var(--phone-bg)]'
      : 'flex min-h-[100dvh] min-w-0 flex-1 flex-col bg-[var(--phone-bg)]'

  return (
    <CustomizationContext.Provider value={value}>
      <div
        className={rootShellClass}
        style={{
          ...themeStyle,
          fontFamily: 'var(--phone-font)',
          backgroundColor: 'var(--phone-bg)',
          minHeight:
            state.ui.fullScreen && isStandaloneRuntime
              ? '100vh'
              : state.ui.fullScreen
                ? 'var(--app-vh, 100dvh)'
                : 'var(--app-vh, 100dvh)',
          height:
            state.ui.fullScreen && isStandaloneRuntime
              ? '100vh'
              : state.ui.fullScreen
                ? 'var(--app-vh, 100dvh)'
                : 'var(--app-vh, 100dvh)',
        }}
      >
        {children}
      </div>
    </CustomizationContext.Provider>
  )
}

export function useCustomization() {
  const ctx = useContext(CustomizationContext)
  if (!ctx) throw new Error('useCustomization must be used within provider')
  return ctx
}
