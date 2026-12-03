import type { ChatThemePatch } from './ChatThemeContext'
import { DEFAULT_CHAT_THEME, type ChatTheme } from './chatTheme/types'
import type { WeChatBubbleTheme, WeChatChatRoomBg, WeChatTheme } from '../../types'
import {
  DEFAULT_CUSTOMIZATION,
  DEFAULT_WECHAT_CHAT_ROOM_BG,
  LUMI_PAPER_CHAT_SKIN_OVERRIDES,
  wechatBubbleThemesEqual,
} from '../../types'
import {
  LIQUID_GLASS_MINIMAL_BUBBLE_PRESET,
  isLiquidGlassMinimalPackActive,
} from './bubblePack/liquidGlassMinimalPack'
import { isMagazinePresetActive, MAGAZINE, MAGAZINE_PRESET_MARK } from './wechatBubbleMagazineUi'
import { isPixelPresetActive, PIXEL, PIXEL_PRESET_MARK } from './wechatBubblePixelUi'
import { isReceiptPresetActive, RECEIPT, RECEIPT_PRESET_MARK } from './wechatBubbleReceiptUi'
import { isSeoulPresetActive, SEOUL, SEOUL_PRESET_MARK } from './wechatBubbleSeoulUi'
import { isOtomePresetActive, OTOME, OTOME_PRESET_MARK, otomeBgGradient } from './wechatBubbleOtomeUi'
import { isVaporPresetActive, VAPOR, VAPOR_PRESET_MARK, vaporBgGradient } from './wechatBubbleVaporUi'
import { isNokiaLcdPresetActive, NOKIA_LCD, NOKIA_LCD_PRESET_MARK } from './wechatBubbleNokiaLcdUi'
import {
  isWinXpPresetActive,
  WIN_XP,
  WIN_XP_PRESET_MARK,
  winXpDeskGradient,
} from './wechatBubbleWinXpUi'
import {
  isQq2008PresetActive,
  QQ_2008,
  QQ_2008_PRESET_MARK,
} from './wechatBubbleQq2008Ui'
import {
  isY2kJellyPresetActive,
  Y2K_JELLY,
  Y2K_JELLY_PRESET_MARK,
  y2kJellyBgGradient,
  y2kJellyCssVars,
} from './wechatBubbleY2kJellyUi'
import {
  isPopComicPresetActive,
  POP_COMIC,
  POP_COMIC_PRESET_MARK,
  popComicCssVars,
} from './wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DESSERT_MENU_PRESET_MARK,
  dessertMenuCssVars,
  isDessertMenuPresetActive,
} from './wechatBubbleDessertMenuUi'
import {
  SUMMER_POOL,
  SUMMER_POOL_PRESET_MARK,
  isSummerPoolPresetActive,
  summerPoolBgGradient,
  summerPoolCssVars,
} from './wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MORANDI_FOG_PRESET_MARK,
  isMorandiFogPresetActive,
  morandiFogBgGradient,
  morandiFogCssVars,
} from './wechatBubbleMorandiFogUi'
import {
  SAKURA_STORY,
  SAKURA_STORY_PRESET_MARK,
  isSakuraStoryPresetActive,
  sakuraStoryBgGradient,
  sakuraStoryCssVars,
} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PURE_BLACK_PRESET_MARK,
  isPureBlackPresetActive,
  pureBlackCssVars,
} from './wechatBubblePureBlackUi'
import {
  DISCORD,
  DISCORD_NIGHT_MARK,
  DISCORD_PRESET_MARK,
  discordSpecialSkinOverrides,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from './wechatBubbleDiscordUi'

export type WeChatBubblePreset = {
  id: string
  name: string
  description: string
  bubble: WeChatBubbleTheme
  selfBubbleText: string
  otherBubbleText: string
  /** 套用后写入聊天室默认背景（不影响 Tab 页底图） */
  chatRoomDefaultBg: WeChatChatRoomBg
  /** 全局套用预设时一并写入 wechatTheme（仅聊天相关；不含 Tab 壳色） */
  wechatThemePatch?: Partial<
    Pick<
      WeChatTheme,
      | 'chatRoomDefaultBg'
      | 'chatInputBg'
      | 'chatInputBorder'
      | 'timestampText'
      | 'chatSkinOverrides'
    >
  >
  /** 全局套用预设时一并写入 IndexedDB 聊天输入栏主题 */
  chatThemePatch?: ChatThemePatch
}

/**
 * 套用气泡模版时的聊天室背景：写入预设纯色。
 * 仅保留用户自设的图片壁纸；默认纸感渐变 / 纯色一律可被 LINE 等模版覆盖
 * （否则顶栏已是 #99ADD1，聊天区仍停在近白默认渐变）。
 */
export function roomBgPatchFromPreset(
  presetRoomBg: WeChatChatRoomBg | undefined,
  currentRoomBg: WeChatChatRoomBg | undefined,
): Pick<WeChatTheme, 'chatRoomDefaultBg'> | Record<string, never> {
  if (!presetRoomBg || presetRoomBg.mode !== 'solid') return {}
  if (currentRoomBg?.mode === 'image') return {}
  return { chatRoomDefaultBg: presetRoomBg }
}

/** 高仿官方微信 App 聊天气泡：经典绿 + 白底 + 小圆角 + 指向三角 + 灰底聊天背景 */
export const WECHAT_APP_CLASSIC_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'wechat-app-classic',
  name: '微信 App',
  description: '经典绿己方、白底对方、指向三角；聊天室背景 #F3F3F3，顶栏 #EDEDED。可勾选夜间模式。',
  bubble: {
    selfBubbleBg: '#95EC69',
    otherBubbleBg: '#FFFFFF',
    selfBubbleRadiusPx: 4,
    otherBubbleRadiusPx: 4,
    showAvatar: true,
    showAvatarSelf: true,
    showAvatarOther: true,
    avatarRadiusPx: 8,
    showBubbleTail: true,
    bubbleTailStyle: 'wechat',
    mergeConsecutiveAvatarGroup: false,
  },
  selfBubbleText: '#191919',
  otherBubbleText: '#191919',
  chatRoomDefaultBg: { mode: 'solid', color: '#F3F3F3' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#F3F3F3' },
    chatInputBg: '#F7F7F7',
    chatInputBorder: 'rgba(0, 0, 0, 0.04)',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'wechat',
      borderRadius: 6,
      borderColor: 'transparent',
      backgroundColor: '#FFFFFF',
      buttonColor: '#191919',
      buttonSize: 22,
    },
  },
}

/** 微信 App 夜间色板（暗黑模式：黑底 + 深绿灰对方气泡） */
export const WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET: WeChatBubblePreset = {
  ...WECHAT_APP_CLASSIC_BUBBLE_PRESET,
  id: 'wechat-app-classic',
  name: '微信 App',
  description: WECHAT_APP_CLASSIC_BUBBLE_PRESET.description,
  bubble: {
    ...WECHAT_APP_CLASSIC_BUBBLE_PRESET.bubble,
    // 夜间己方绿：用户吸色定稿
    selfBubbleBg: '#27B561',
    otherBubbleBg: '#2C2C2C',
  },
  selfBubbleText: '#191919',
  otherBubbleText: '#E5E5E5',
  chatRoomDefaultBg: { mode: 'solid', color: '#111111' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#111111' },
    chatInputBg: '#1E1E1E',
    chatInputBorder: 'rgba(255,255,255,0.06)',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'wechat',
      borderRadius: 6,
      borderColor: 'transparent',
      backgroundColor: '#2C2C2C',
      buttonColor: '#FFFFFF',
      buttonSize: 22,
    },
  },
}

export const WECHAT_CLASSIC_PRESET_MARK = '--wx-wechat-classic-preset'
export const WECHAT_CLASSIC_NIGHT_MARK = '--wx-wechat-classic-night'

export function isWechatClassicPresetActive(wechatTheme?: WeChatTheme): boolean {
  return (wechatTheme?.chatSkinOverrides?.[WECHAT_CLASSIC_PRESET_MARK] ?? '').trim() === '1'
}

export function isWechatClassicNightMode(wechatTheme?: WeChatTheme): boolean {
  return (wechatTheme?.chatSkinOverrides?.[WECHAT_CLASSIC_NIGHT_MARK] ?? '').trim() === '1'
}

export function resolveWechatClassicPreset(night: boolean): WeChatBubblePreset {
  return night ? WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET : WECHAT_APP_CLASSIC_BUBBLE_PRESET
}

/**
 * 套用微信日/夜时合并主题补丁：有壁纸或渐变时不强制改成纯色底，
 * 夜间靠聊天室黑色遮罩压暗；仅纯色底才在灰/黑之间切换。
 */
export function resolveWechatClassicThemePatch(
  night: boolean,
  currentRoomBg?: WeChatChatRoomBg,
): NonNullable<WeChatBubblePreset['wechatThemePatch']> {
  const resolved = resolveWechatClassicPreset(night)
  const base = { ...(resolved.wechatThemePatch ?? {}) }
  const mode = currentRoomBg?.mode
  if (mode === 'image' || mode === 'gradient') {
    const { chatRoomDefaultBg: _keepWallpaper, ...rest } = base
    return rest
  }
  return base
}

/** 高仿 iOS iMessage：苹果蓝 + 浅灰对方 + 切角尾巴 + #f2f2f6 聊天室 */
export const IMESSAGE_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'imessage-ios',
  name: 'iMessage',
  description:
    '苹果蓝己方、#E5E5EA 对方、20px 圆角与 iOS 切角尾巴；聊天室 #f2f2f6，底部输入栏毛玻璃药丸样式。',
  bubble: {
    selfBubbleBg: '#0B93F6',
    otherBubbleBg: '#E5E5EA',
    selfBubbleRadiusPx: 20,
    otherBubbleRadiusPx: 20,
    showAvatar: false,
    avatarRadiusPx: 0,
    showBubbleTail: true,
    bubbleTailStyle: 'imessage',
    messengerBubbleStyle: 'imessage',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: '#FFFFFF',
  otherBubbleText: '#000000',
  chatRoomDefaultBg: { mode: 'solid', color: '#F2F2F6' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#F2F2F6' },
    chatInputBg: 'rgba(255, 255, 255, 0.8)',
    chatInputBorder: 'rgba(0, 0, 0, 0.08)',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'imessage',
      borderRadius: 999,
      borderColor: '#D1D1D6',
      backgroundColor: '#FFFFFF',
      buttonColor: '#8E8E93',
      buttonSize: 24,
      sendButtonColor: '#0B93F6',
    },
  },
}

/** 高仿 LINE：亮绿己方 + 白底对方 + 顶角尾巴 + 外置时间/已读 + 蓝灰聊天室/顶栏 */
export const LINE_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'line-jp',
  name: 'LINE',
  description:
    '亮绿 #92E35A / 白底黑字、顶角小尾巴（连续首条）、圆头像（仅对方）、外置时间与「已读」；聊天室与顶栏同色 #99ADD1，底栏 +/相机/相册/Aa胶囊/麦克风。',
  bubble: {
    selfBubbleBg: '#92E35A',
    otherBubbleBg: '#FFFFFF',
    selfBubbleRadiusPx: 18,
    otherBubbleRadiusPx: 18,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 999,
    showBubbleTail: true,
    bubbleTailStyle: 'line',
    messengerBubbleStyle: 'line',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: '#111111',
  otherBubbleText: '#111111',
  chatRoomDefaultBg: { mode: 'solid', color: '#99ADD1' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#99ADD1' },
    chatInputBg: '#FFFFFF',
    chatInputBorder: 'rgba(0, 0, 0, 0.06)',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'line',
      borderRadius: 999,
      borderColor: 'transparent',
      backgroundColor: '#F0F0F0',
      buttonColor: '#111111',
      buttonSize: 22,
      sendButtonColor: '#06C755',
    },
  },
}

/** 文艺杂志排版：无气泡底色，黑白灰 + 砖红强调，衬线正文，顶栏刊头 + 常驻底栏 */
export const MAGAZINE_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'magazine-literary',
  name: '杂志风',
  description:
    '纯白纸面 + 衬线正文；无气泡底色/阴影/圆角；对方左齐、我方右缩进；顶栏刊头与页边注体征；底栏「+ / 相机 / 下划线输入 / 表情 / 麦 / 寄出」全常驻。',
  bubble: {
    selfBubbleBg: 'transparent',
    otherBubbleBg: 'transparent',
    selfBubbleRadiusPx: 0,
    otherBubbleRadiusPx: 0,
    showAvatar: false,
    showAvatarSelf: false,
    showAvatarOther: false,
    avatarRadiusPx: 999,
    showBubbleTail: false,
    bubbleTailStyle: 'magazine',
    messengerBubbleStyle: 'magazine',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: MAGAZINE.ink,
  otherBubbleText: MAGAZINE.ink,
  chatRoomDefaultBg: { mode: 'solid', color: MAGAZINE.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: MAGAZINE.bg },
    chatInputBg: MAGAZINE.bg,
    chatInputBorder: MAGAZINE.underline,
    timestampText: MAGAZINE.muted,
    chatSkinOverrides: {
      [MAGAZINE_PRESET_MARK]: '1',
      '--wx-magazine-accent': MAGAZINE.accent,
      '--wx-magazine-serif': MAGAZINE.serif,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'magazine',
      borderRadius: 0,
      borderColor: 'transparent',
      backgroundColor: MAGAZINE.bg,
      buttonColor: MAGAZINE.ink,
      buttonSize: 20,
      sendButtonColor: MAGAZINE.accent,
    },
  },
}

/** 复古掌机像素风：深蓝绿网格底 + 硬边对话框 + 常驻六键底栏 */
export const PIXEL_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'pixel-handheld',
  name: '复古像素',
  description:
    '深蓝绿掌机底 + 4px 像素网格；硬边对话框气泡；顶栏游戏对话框（时钟/血条/齿轮）；底栏 MENU·相机·输入·表情·麦·A键 全常驻。',
  bubble: {
    selfBubbleBg: PIXEL.selfBubble,
    otherBubbleBg: PIXEL.otherBubble,
    selfBubbleRadiusPx: 0,
    otherBubbleRadiusPx: 0,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 0,
    showBubbleTail: false,
    bubbleTailStyle: 'pixel',
    messengerBubbleStyle: 'pixel',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: PIXEL.white,
  otherBubbleText: PIXEL.white,
  chatRoomDefaultBg: { mode: 'solid', color: PIXEL.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: PIXEL.bg },
    chatInputBg: PIXEL.black,
    chatInputBorder: PIXEL.white,
    timestampText: PIXEL.muted,
    chatSkinOverrides: {
      [PIXEL_PRESET_MARK]: '1',
      '--wx-pixel-mint': PIXEL.mint,
      '--wx-pixel-yellow': PIXEL.yellow,
      '--wx-pixel-font': PIXEL.font,
      '--wx-chat-font': PIXEL.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'pixel',
      borderRadius: 0,
      borderColor: PIXEL.white,
      backgroundColor: PIXEL.chrome,
      buttonColor: PIXEL.mint,
      buttonSize: 20,
      sendButtonColor: PIXEL.yellow,
    },
  },
}

/** 便利店小票风：米白纸面 + 等宽字 + 点线商品行 + 常驻 PRINT 底栏 */
export const RECEIPT_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'receipt-konbini',
  name: '便利店小票',
  description:
    '米白纸色小票容器 + 锯齿撕边；等宽字体零加载；消息为点线对齐条目；顶栏日期/会员状态/SET；底栏 MENU·CAM·输入·:)·REC·PRINT → 全常驻。',
  bubble: {
    selfBubbleBg: 'transparent',
    otherBubbleBg: 'transparent',
    selfBubbleRadiusPx: 0,
    otherBubbleRadiusPx: 0,
    showAvatar: false,
    showAvatarSelf: false,
    showAvatarOther: false,
    avatarRadiusPx: 0,
    showBubbleTail: false,
    bubbleTailStyle: 'receipt',
    messengerBubbleStyle: 'receipt',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: RECEIPT.ink,
  otherBubbleText: RECEIPT.ink,
  chatRoomDefaultBg: { mode: 'solid', color: RECEIPT.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: RECEIPT.bg },
    chatInputBg: RECEIPT.bg,
    chatInputBorder: RECEIPT.rule,
    timestampText: RECEIPT.muted,
    chatSkinOverrides: {
      [RECEIPT_PRESET_MARK]: '1',
      '--wx-receipt-accent': RECEIPT.accent,
      '--wx-receipt-font': RECEIPT.font,
      '--wx-chat-font': RECEIPT.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'receipt',
      borderRadius: 0,
      borderColor: 'transparent',
      backgroundColor: RECEIPT.bg,
      buttonColor: RECEIPT.ink,
      buttonSize: 18,
      sendButtonColor: RECEIPT.accent,
    },
  },
}

/** 首尔极简：韩系 ins 米白纸面 + 细线留白 + 常驻六键 SEND */
export const SEOUL_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'seoul-minimal',
  name: '首尔极简',
  description:
    '米白 #FAF8F5 纸面；对方无底 / 我方浅米圆角 8px；顶栏小头像 + 英文小标；底栏加号·相机·输入·表情·麦·SEND → 全常驻。',
  bubble: {
    selfBubbleBg: SEOUL.selfBubble,
    otherBubbleBg: SEOUL.otherBubble,
    selfBubbleRadiusPx: SEOUL.radius,
    otherBubbleRadiusPx: SEOUL.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: SEOUL.radius,
    showBubbleTail: false,
    bubbleTailStyle: 'seoul',
    messengerBubbleStyle: 'seoul',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: SEOUL.ink,
  otherBubbleText: SEOUL.ink,
  chatRoomDefaultBg: { mode: 'solid', color: SEOUL.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: SEOUL.bg },
    chatInputBg: SEOUL.bg,
    chatInputBorder: SEOUL.rule,
    timestampText: SEOUL.muted,
    chatSkinOverrides: {
      [SEOUL_PRESET_MARK]: '1',
      '--wx-seoul-accent': SEOUL.accent,
      '--wx-seoul-font': SEOUL.font,
      '--wx-chat-font': SEOUL.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'seoul',
      borderRadius: SEOUL.radius,
      borderColor: 'transparent',
      backgroundColor: SEOUL.bg,
      buttonColor: SEOUL.ink,
      buttonSize: 18,
      sendButtonColor: SEOUL.accent,
    },
  },
}

/** 奶油玫瑰金 · 乙女风：奶油渐变纸面 + 玫瑰金强调 + 六键常驻 */
export const OTOME_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'otome-cream-rose',
  name: '奶油玫瑰金',
  description:
    '奶油白→浅粉紫渐变；对方白底浅粉描边 / 我方玫瑰金渐变白字；顶栏毛玻璃；底栏加号·相机·输入·表情·麦·发送全常驻。',
  bubble: {
    selfBubbleBg: OTOME.selfTo,
    otherBubbleBg: OTOME.white,
    selfBubbleRadiusPx: OTOME.radius,
    otherBubbleRadiusPx: OTOME.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 20,
    showBubbleTail: false,
    bubbleTailStyle: 'otome',
    messengerBubbleStyle: 'otome',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: OTOME.white,
  otherBubbleText: OTOME.ink,
  chatRoomDefaultBg: { mode: 'solid', color: OTOME.bgTop },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: OTOME.bgTop },
    chatInputBg: OTOME.glass,
    chatInputBorder: OTOME.accent,
    timestampText: OTOME.muted,
    chatSkinOverrides: {
      [OTOME_PRESET_MARK]: '1',
      '--wx-otome-accent': OTOME.accent,
      '--wx-otome-font': OTOME.font,
      '--wx-chat-font': OTOME.font,
      '--wx-chat-room-bg': otomeBgGradient(),
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'otome',
      borderRadius: OTOME.pillRadius,
      borderColor: 'transparent',
      backgroundColor: OTOME.glass,
      buttonColor: OTOME.icon,
      buttonSize: 20,
      sendButtonColor: OTOME.accent,
    },
  },
}

/** 蒸汽波霓虹：深紫底 + 青粉描边发光 + 六键常驻 */
export const VAPOR_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'vapor-neon',
  name: '蒸汽波霓虹',
  description:
    '深紫渐变纸面；对方紫底青描边 / 我方深底粉描边霓虹字；顶栏玻璃霓虹；底栏加号·相机·输入·表情·麦·发送全常驻。',
  bubble: {
    selfBubbleBg: VAPOR.bubbleSelf,
    otherBubbleBg: VAPOR.bubbleOther,
    selfBubbleRadiusPx: VAPOR.radius,
    otherBubbleRadiusPx: VAPOR.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 18,
    showBubbleTail: false,
    bubbleTailStyle: 'vapor',
    messengerBubbleStyle: 'vapor',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: VAPOR.ink,
  otherBubbleText: VAPOR.ink,
  chatRoomDefaultBg: { mode: 'solid', color: VAPOR.bgBottom },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: VAPOR.bgBottom },
    chatInputBg: VAPOR.glass,
    chatInputBorder: VAPOR.cyan,
    timestampText: VAPOR.muted,
    chatSkinOverrides: {
      [VAPOR_PRESET_MARK]: '1',
      '--wx-vapor-pink': VAPOR.pink,
      '--wx-vapor-cyan': VAPOR.cyan,
      '--wx-vapor-font': VAPOR.font,
      '--wx-chat-font': VAPOR.font,
      '--wx-chat-room-bg': vaporBgGradient(),
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'vapor',
      borderRadius: VAPOR.radius,
      borderColor: VAPOR.cyan,
      backgroundColor: VAPOR.glass,
      buttonColor: VAPOR.cyan,
      buttonSize: 20,
      sendButtonColor: VAPOR.pink,
    },
  },
}

/** 老式诺基亚单色 LCD：绿灰屏 + 短信收件箱列表 + 常驻六键底栏 */
export const NOKIA_LCD_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'nokia-lcd-mono',
  name: '诺基亚单色屏',
  description:
    '经典 LCD 绿灰 #9CB23E；仅深绿黑/浅绿两阶；短信收件箱列表展开；顶栏 C·信号·待机时间·电池·菜单；底栏功能表·照相·输入·:-)·麦·发送 → 全常驻。',
  bubble: {
    selfBubbleBg: NOKIA_LCD.lite,
    otherBubbleBg: NOKIA_LCD.lite,
    selfBubbleRadiusPx: NOKIA_LCD.radius,
    otherBubbleRadiusPx: NOKIA_LCD.radius,
    showAvatar: false,
    showAvatarSelf: false,
    showAvatarOther: false,
    avatarRadiusPx: 0,
    showBubbleTail: false,
    bubbleTailStyle: 'nokia-lcd',
    messengerBubbleStyle: 'nokia-lcd',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: NOKIA_LCD.ink,
  otherBubbleText: NOKIA_LCD.ink,
  chatRoomDefaultBg: { mode: 'solid', color: NOKIA_LCD.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: NOKIA_LCD.bg },
    chatInputBg: NOKIA_LCD.inputBg,
    chatInputBorder: NOKIA_LCD.ink,
    timestampText: NOKIA_LCD.ink,
    chatSkinOverrides: {
      [NOKIA_LCD_PRESET_MARK]: '1',
      '--wx-nokia-lcd-ink': NOKIA_LCD.ink,
      '--wx-nokia-lcd-lite': NOKIA_LCD.lite,
      '--wx-nokia-lcd-font': NOKIA_LCD.font,
      '--wx-chat-font': NOKIA_LCD.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'nokia-lcd',
      borderRadius: NOKIA_LCD.radius,
      borderColor: NOKIA_LCD.ink,
      backgroundColor: NOKIA_LCD.lite,
      buttonColor: NOKIA_LCD.ink,
      buttonSize: 18,
      sendButtonColor: NOKIA_LCD.ink,
    },
  },
}

/** Windows XP Luna：标题栏蓝渐变 + 经典窗体脸 + Start 绿发送 + 常驻六键 */
export const WIN_XP_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'win-xp-luna',
  name: 'Windows XP',
  description:
    'Luna 蓝标题栏、经典 #ECE9D8 窗体脸、凸起按钮与凹陷输入框；对方白泡 / 我方淡蓝选中泡；底栏开始·相机·输入·表情·麦·发送常驻。',
  bubble: {
    selfBubbleBg: WIN_XP.bubbleSelf,
    otherBubbleBg: WIN_XP.bubbleOther,
    selfBubbleRadiusPx: WIN_XP.radius,
    otherBubbleRadiusPx: WIN_XP.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 4,
    showBubbleTail: false,
    bubbleTailStyle: 'win-xp',
    messengerBubbleStyle: 'win-xp',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: WIN_XP.ink,
  otherBubbleText: WIN_XP.ink,
  chatRoomDefaultBg: { mode: 'solid', color: WIN_XP.desk },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: WIN_XP.desk },
    chatInputBg: WIN_XP.inputBg,
    chatInputBorder: WIN_XP.faceDk,
    timestampText: WIN_XP.muted,
    chatSkinOverrides: {
      [WIN_XP_PRESET_MARK]: '1',
      '--wx-win-xp-face': WIN_XP.face,
      '--wx-win-xp-ink': WIN_XP.ink,
      '--wx-win-xp-font': WIN_XP.font,
      '--wx-chat-font': WIN_XP.font,
      '--wx-chat-room-bg': winXpDeskGradient(),
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'win-xp',
      borderRadius: WIN_XP.radius,
      borderColor: WIN_XP.faceDk,
      backgroundColor: WIN_XP.face,
      buttonColor: WIN_XP.ink,
      buttonSize: 18,
      sendButtonColor: WIN_XP.startTop,
    },
  },
}

/** Y2K 果冻软糖：粉蓝渐变 + 果冻高光 + 六键常驻 */
export const Y2K_JELLY_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'y2k-jelly-candy',
  name: 'Y2K 果冻软糖',
  description:
    '粉蓝渐变纸面 + 四角星与爱心贴纸；对方白果冻粉描边 / 我方粉紫渐变白字；顶栏与底栏果冻高光；加号·相机·输入·表情·麦·发送全常驻。',
  bubble: {
    selfBubbleBg: Y2K_JELLY.selfFrom,
    otherBubbleBg: Y2K_JELLY.otherBg,
    selfBubbleRadiusPx: Y2K_JELLY.radius,
    otherBubbleRadiusPx: Y2K_JELLY.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 21,
    showBubbleTail: false,
    bubbleTailStyle: 'y2k-jelly',
    messengerBubbleStyle: 'y2k-jelly',
    /** 单方·每条：对方每条都出头像 */
    mergeConsecutiveAvatarGroup: false,
    avatarClusterOther: 'every',
    avatarClusterSelf: 'every',
  },
  selfBubbleText: Y2K_JELLY.white,
  otherBubbleText: Y2K_JELLY.ink,
  chatRoomDefaultBg: { mode: 'solid', color: Y2K_JELLY.bgTop },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: Y2K_JELLY.bgTop },
    chatInputBg: Y2K_JELLY.glass,
    chatInputBorder: Y2K_JELLY.pink,
    timestampText: Y2K_JELLY.muted,
    chatSkinOverrides: {
      ...y2kJellyCssVars(),
      [Y2K_JELLY_PRESET_MARK]: '1',
      '--wx-chat-room-bg': y2kJellyBgGradient(),
      '--wx-chat-font': Y2K_JELLY.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'y2k-jelly',
      borderRadius: Y2K_JELLY.composerRadius,
      borderColor: 'transparent',
      backgroundColor: Y2K_JELLY.glass,
      buttonColor: Y2K_JELLY.pink,
      buttonSize: 20,
      sendButtonColor: Y2K_JELLY.pink,
    },
  },
}

/** 波普漫画风：明黄网点 + 硬描边硬阴影 + 六键常驻 */
export const POP_COMIC_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'pop-comic-pow',
  name: '波普漫画风',
  description:
    '明黄半调网点纸面；白/青气泡 3px 黑描边 + 硬阴影；顶栏爆炸时钟与ドキドキ；加号·相机·输入·表情·麦·发送全常驻；POW!/BAM!/CLICK! 漫画音效字。',
  bubble: {
    selfBubbleBg: POP_COMIC.cyan,
    otherBubbleBg: POP_COMIC.white,
    selfBubbleRadiusPx: POP_COMIC.radius,
    otherBubbleRadiusPx: POP_COMIC.radius,
    showAvatar: true,
    showAvatarSelf: true,
    showAvatarOther: true,
    avatarRadiusPx: 4,
    showBubbleTail: true,
    bubbleTailStyle: 'pop-comic',
    messengerBubbleStyle: 'pop-comic',
    /** 双方·末条：连续发言只在组末露脸（像分镜收尾） */
    mergeConsecutiveAvatarGroup: true,
    avatarClusterOther: 'last',
    avatarClusterSelf: 'last',
  },
  selfBubbleText: POP_COMIC.ink,
  otherBubbleText: POP_COMIC.ink,
  chatRoomDefaultBg: { mode: 'solid', color: POP_COMIC.yellow },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: POP_COMIC.yellow },
    chatInputBg: POP_COMIC.white,
    chatInputBorder: POP_COMIC.ink,
    timestampText: POP_COMIC.muted,
    chatSkinOverrides: {
      ...popComicCssVars(),
      [POP_COMIC_PRESET_MARK]: '1',
      '--wx-chat-room-bg': POP_COMIC.yellow,
      '--wx-chat-font': POP_COMIC.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'pop-comic',
      borderRadius: 0,
      borderColor: POP_COMIC.ink,
      backgroundColor: POP_COMIC.white,
      buttonColor: POP_COMIC.ink,
      buttonSize: 20,
      sendButtonColor: POP_COMIC.primary,
    },
  },
}

/** 甜点店菜单：奶油格纹 + 草莓粉气泡 + 六键常驻 */
export const DESSERT_MENU_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'dessert-menu-patisserie',
  name: '甜点店菜单',
  description:
    '奶油格纹纸面；白/草莓粉气泡巧克力描边 + 糖霜波浪；顶栏蕾丝与今日推荐；加号·相机·输入·表情·麦·发送全常驻；菜单簿加号列表。',
  bubble: {
    selfBubbleBg: DESSERT_MENU.selfBubble,
    otherBubbleBg: DESSERT_MENU.white,
    selfBubbleRadiusPx: DESSERT_MENU.radius,
    otherBubbleRadiusPx: DESSERT_MENU.radius,
    showAvatar: true,
    showAvatarSelf: true,
    showAvatarOther: true,
    avatarRadiusPx: 14,
    showBubbleTail: true,
    bubbleTailStyle: 'dessert-menu',
    messengerBubbleStyle: 'dessert-menu',
    /** 双方·每条 */
    mergeConsecutiveAvatarGroup: false,
    avatarClusterOther: 'every',
    avatarClusterSelf: 'every',
  },
  selfBubbleText: DESSERT_MENU.ink,
  otherBubbleText: DESSERT_MENU.ink,
  chatRoomDefaultBg: { mode: 'solid', color: DESSERT_MENU.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: DESSERT_MENU.bg },
    chatInputBg: DESSERT_MENU.white,
    chatInputBorder: DESSERT_MENU.border,
    timestampText: DESSERT_MENU.muted,
    chatSkinOverrides: {
      ...dessertMenuCssVars(),
      [DESSERT_MENU_PRESET_MARK]: '1',
      '--wx-chat-room-bg': DESSERT_MENU.bg,
      '--wx-chat-font': DESSERT_MENU.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'dessert-menu',
      borderRadius: DESSERT_MENU.radius,
      borderColor: DESSERT_MENU.border,
      backgroundColor: DESSERT_MENU.white,
      buttonColor: DESSERT_MENU.chocolate,
      buttonSize: 20,
      sendButtonColor: DESSERT_MENU.primary,
    },
  },
}

/** 夏日泳池风：泳池蓝渐变 + 焦散光纹 + 六键常驻 */
export const SUMMER_POOL_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'summer-pool-splash',
  name: '夏日泳池风',
  description:
    '泳池蓝渐变与焦散光纹；对方水感白 / 我方蓝黄渐变白字；顶栏泳圈头像与汽水体征；加号·相机·输入·表情·麦·发送全常驻。',
  bubble: {
    selfBubbleBg: SUMMER_POOL.primary,
    otherBubbleBg: SUMMER_POOL.otherBubble,
    selfBubbleRadiusPx: SUMMER_POOL.radius,
    otherBubbleRadiusPx: SUMMER_POOL.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 21,
    showBubbleTail: false,
    bubbleTailStyle: 'summer-pool',
    messengerBubbleStyle: 'summer-pool',
    /** 单方·末条：对方只在组末漂泳圈 */
    mergeConsecutiveAvatarGroup: true,
    avatarClusterOther: 'last',
    avatarClusterSelf: 'every',
  },
  selfBubbleText: SUMMER_POOL.white,
  otherBubbleText: SUMMER_POOL.ink,
  chatRoomDefaultBg: { mode: 'solid', color: SUMMER_POOL.bgTop },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: SUMMER_POOL.bgTop },
    chatInputBg: SUMMER_POOL.glass,
    chatInputBorder: 'rgba(255,255,255,0.55)',
    timestampText: SUMMER_POOL.muted,
    chatSkinOverrides: {
      ...summerPoolCssVars(),
      [SUMMER_POOL_PRESET_MARK]: '1',
      '--wx-chat-room-bg': summerPoolBgGradient(),
      '--wx-chat-font': SUMMER_POOL.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'summer-pool',
      borderRadius: SUMMER_POOL.composerRadius,
      borderColor: 'transparent',
      backgroundColor: SUMMER_POOL.glass,
      buttonColor: SUMMER_POOL.icon,
      buttonSize: 20,
      sendButtonColor: SUMMER_POOL.primary,
    },
  },
}

/** 莫兰迪雾感风：低饱和色块 + 纸纹 + 六键常驻 */
export const MORANDI_FOG_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'morandi-fog-haze',
  name: '莫兰迪雾感风',
  description:
    '燕麦雾蓝低饱和色块；无描边靠明度分层；顶栏细线图标；加号·相机·输入·表情·麦·发送全常驻。',
  bubble: {
    selfBubbleBg: MORANDI_FOG.selfBubble,
    otherBubbleBg: MORANDI_FOG.otherBubble,
    selfBubbleRadiusPx: MORANDI_FOG.radius,
    otherBubbleRadiusPx: MORANDI_FOG.radius,
    showAvatar: true,
    showAvatarSelf: true,
    showAvatarOther: true,
    avatarRadiusPx: MORANDI_FOG.avatarRadius,
    showBubbleTail: false,
    bubbleTailStyle: 'morandi-fog',
    messengerBubbleStyle: 'morandi-fog',
    /** 双方·首条 */
    mergeConsecutiveAvatarGroup: true,
    avatarClusterOther: 'first',
    avatarClusterSelf: 'first',
  },
  selfBubbleText: MORANDI_FOG.selfText,
  otherBubbleText: MORANDI_FOG.ink,
  chatRoomDefaultBg: { mode: 'solid', color: MORANDI_FOG.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: MORANDI_FOG.bg },
    chatInputBg: 'rgba(237,232,227,0.85)',
    chatInputBorder: 'transparent',
    timestampText: MORANDI_FOG.muted,
    chatSkinOverrides: {
      ...morandiFogCssVars(),
      [MORANDI_FOG_PRESET_MARK]: '1',
      '--wx-chat-room-bg': morandiFogBgGradient(),
      '--wx-chat-font': MORANDI_FOG.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'morandi-fog',
      borderRadius: MORANDI_FOG.composerRadius,
      borderColor: 'transparent',
      backgroundColor: 'rgba(237,232,227,0.85)',
      buttonColor: MORANDI_FOG.icon,
      buttonSize: 20,
      sendButtonColor: MORANDI_FOG.fogBlue,
    },
  },
}

/** 樱花物语风：粉白柔光 + 花瓣飘落 + 六键常驻 */
export const SAKURA_STORY_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'sakura-story-monogatari',
  name: '樱花物语风',
  description:
    '淡粉渐变与花瓣飘落；粉白玻璃气泡；顶栏樱枝剪影与花苞体征；加号·相机·输入·表情·麦·发送全常驻。',
  bubble: {
    selfBubbleBg: SAKURA_STORY.selfBubbleBottom,
    otherBubbleBg: SAKURA_STORY.otherBubble,
    selfBubbleRadiusPx: SAKURA_STORY.radius,
    otherBubbleRadiusPx: SAKURA_STORY.radius,
    showAvatar: true,
    showAvatarSelf: true,
    showAvatarOther: true,
    avatarRadiusPx: 21,
    showBubbleTail: true,
    bubbleTailStyle: 'sakura-story',
    messengerBubbleStyle: 'sakura-story',
    /** 双方·每条 */
    mergeConsecutiveAvatarGroup: false,
    avatarClusterOther: 'every',
    avatarClusterSelf: 'every',
  },
  selfBubbleText: SAKURA_STORY.white,
  otherBubbleText: SAKURA_STORY.ink,
  chatRoomDefaultBg: { mode: 'solid', color: SAKURA_STORY.bgTop },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: SAKURA_STORY.bgTop },
    chatInputBg: SAKURA_STORY.glass,
    chatInputBorder: SAKURA_STORY.glassBorder,
    timestampText: SAKURA_STORY.muted,
    chatSkinOverrides: {
      ...sakuraStoryCssVars(),
      [SAKURA_STORY_PRESET_MARK]: '1',
      '--wx-chat-room-bg': sakuraStoryBgGradient(),
      '--wx-chat-font': SAKURA_STORY.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'sakura-story',
      borderRadius: SAKURA_STORY.composerRadius,
      borderColor: SAKURA_STORY.glassBorder,
      backgroundColor: SAKURA_STORY.glass,
      buttonColor: SAKURA_STORY.deep,
      buttonSize: 20,
      sendButtonColor: SAKURA_STORY.accent,
    },
  },
}

/** 纯黑极简：OLED 纯黑无彩色 + 六键常驻 */
export const PURE_BLACK_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'pure-black-oled',
  name: '纯黑极简',
  description:
    '纯黑 OLED 无彩色；对方深灰 / 我方白底黑字；顶栏时间·体征·设置常驻；加号·相机·输入·表情·麦·发送六键常驻。',
  bubble: {
    selfBubbleBg: PURE_BLACK.selfBubble,
    otherBubbleBg: PURE_BLACK.otherBubble,
    selfBubbleRadiusPx: PURE_BLACK.radius,
    otherBubbleRadiusPx: PURE_BLACK.radius,
    showAvatar: true,
    showAvatarSelf: false,
    showAvatarOther: true,
    avatarRadiusPx: 999,
    selfAvatarSizePx: 44,
    otherAvatarSizePx: 44,
    showBubbleTail: false,
    bubbleTailStyle: 'pure-black',
    messengerBubbleStyle: 'pure-black',
    /** 单方·首条：仅对方组首灰度头 */
    mergeConsecutiveAvatarGroup: true,
    avatarClusterOther: 'first',
    avatarClusterSelf: 'first',
  },
  selfBubbleText: PURE_BLACK.selfText,
  otherBubbleText: PURE_BLACK.ink,
  chatRoomDefaultBg: { mode: 'solid', color: PURE_BLACK.bg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: PURE_BLACK.bg },
    chatInputBg: PURE_BLACK.bg,
    chatInputBorder: PURE_BLACK.line,
    timestampText: PURE_BLACK.muted,
    chatSkinOverrides: {
      ...pureBlackCssVars(),
      [PURE_BLACK_PRESET_MARK]: '1',
      '--wx-chat-room-bg': PURE_BLACK.bg,
      '--wx-chat-font': PURE_BLACK.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'pure-black',
      borderRadius: PURE_BLACK.composerRadius,
      borderColor: PURE_BLACK.line,
      backgroundColor: PURE_BLACK.bg,
      buttonColor: PURE_BLACK.white,
      buttonSize: 20,
      sendButtonColor: PURE_BLACK.white,
    },
  },
}

function buildDiscordClassicPreset(night: boolean): WeChatBubblePreset {
  const D = resolveDiscordPalette(night)
  return {
    id: 'discord-classic-dark',
    name: 'Discord 经典风',
    description:
      '高仿复刻 Discord 经典界面。标志性 Blurple 紫蓝、无气泡纯列表流排版、频道感顶栏；主题专属贴纸反应。可勾选夜间模式。',
    bubble: {
      selfBubbleBg: 'transparent',
      otherBubbleBg: 'transparent',
      selfBubbleRadiusPx: D.radius,
      otherBubbleRadiusPx: D.radius,
      showAvatar: true,
      showAvatarSelf: true,
      showAvatarOther: true,
      avatarRadiusPx: 999,
      showBubbleTail: false,
      bubbleTailStyle: 'discord',
      messengerBubbleStyle: 'discord',
      mergeConsecutiveAvatarGroup: true,
      avatarClusterOther: 'first',
      avatarClusterSelf: 'first',
    },
    selfBubbleText: D.ink,
    otherBubbleText: D.ink,
    chatRoomDefaultBg: { mode: 'solid', color: D.chatBg },
    wechatThemePatch: {
      chatRoomDefaultBg: { mode: 'solid', color: D.chatBg },
      chatInputBg: D.slot,
      chatInputBorder: 'transparent',
      timestampText: D.muted,
      chatSkinOverrides: {
        [DISCORD_PRESET_MARK]: '1',
        [DISCORD_NIGHT_MARK]: night ? '1' : '0',
        '--wx-discord-surface': D.surface,
        '--wx-discord-deep': D.deep,
        '--wx-discord-blurple': D.blurple,
        '--wx-discord-ink': D.ink,
        '--wx-discord-font': D.font,
        '--wx-chat-font': D.font,
        ...discordSpecialSkinOverrides(night),
      },
    },
    chatThemePatch: {
      inputBar: {
        layout: 'discord',
        borderRadius: D.radius,
        borderColor: 'transparent',
        backgroundColor: D.chatBg,
        buttonColor: D.soft,
        buttonSize: 22,
        sendButtonColor: D.blurple,
      },
    },
  }
}

/** Discord 经典日间：Snow 浅色 + Blurple，无气泡流式排版（卡片默认色板） */
export const DISCORD_CLASSIC_BUBBLE_PRESET: WeChatBubblePreset = buildDiscordClassicPreset(false)

/** Discord 经典夜间：Ash 灰阶 + Blurple */
export const DISCORD_CLASSIC_NIGHT_BUBBLE_PRESET: WeChatBubblePreset = buildDiscordClassicPreset(true)

export function resolveDiscordPreset(night: boolean): WeChatBubblePreset {
  return night ? DISCORD_CLASSIC_NIGHT_BUBBLE_PRESET : DISCORD_CLASSIC_BUBBLE_PRESET
}

/**
 * 套用 Discord 日/夜主题补丁：有壁纸或渐变时不强制改成纯色底；
 * 仅纯色底才在浅/深之间切换。
 */
export function resolveDiscordThemePatch(
  night: boolean,
  currentRoomBg?: WeChatChatRoomBg,
): NonNullable<WeChatBubblePreset['wechatThemePatch']> {
  const resolved = resolveDiscordPreset(night)
  const base = { ...(resolved.wechatThemePatch ?? {}) }
  const mode = currentRoomBg?.mode
  if (mode === 'image' || mode === 'gradient') {
    const { chatRoomDefaultBg: _keepWallpaper, ...rest } = base
    return rest
  }
  return base
}

/** 千禧年 QQ（约 2008）：浅蓝窗体 + 昵称时间戳正文 + QQ 秀条 */
export const QQ_2008_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'qq-2008-classic',
  name: '千禧年QQ',
  description:
    '2008 风格浅蓝窗体；昵称+时间戳+正文（无圆角气泡）；顶栏 QQ 秀 / QQ 空间条；底栏表情·图片·输入·发送(S) 常驻。',
  bubble: {
    selfBubbleBg: 'transparent',
    otherBubbleBg: 'transparent',
    selfBubbleRadiusPx: QQ_2008.radius,
    otherBubbleRadiusPx: QQ_2008.radius,
    showAvatar: false,
    showAvatarSelf: false,
    showAvatarOther: false,
    avatarRadiusPx: 0,
    showBubbleTail: false,
    bubbleTailStyle: 'qq-2008',
    messengerBubbleStyle: 'qq-2008',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: QQ_2008.ink,
  otherBubbleText: QQ_2008.ink,
  chatRoomDefaultBg: { mode: 'solid', color: QQ_2008.chatBg },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: QQ_2008.chatBg },
    chatInputBg: QQ_2008.inputBg,
    chatInputBorder: QQ_2008.faceDark,
    timestampText: QQ_2008.muted,
    chatSkinOverrides: {
      [QQ_2008_PRESET_MARK]: '1',
      '--wx-qq-2008-face': QQ_2008.face,
      '--wx-qq-2008-ink': QQ_2008.ink,
      '--wx-qq-2008-font': QQ_2008.font,
      '--wx-chat-font': QQ_2008.font,
    },
  },
  chatThemePatch: {
    inputBar: {
      layout: 'qq-2008',
      borderRadius: QQ_2008.radius,
      borderColor: QQ_2008.faceDark,
      backgroundColor: QQ_2008.face,
      buttonColor: QQ_2008.accent,
      buttonSize: 18,
      sendButtonColor: QQ_2008.accent,
    },
  },
}

/** 高仿 Talkmaker / KakaoTalk：暖黄己方 + 白底对方 + 底角小尾巴 + 暖蓝灰聊天室 */
export const TALKMAKER_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'talkmaker-kakao',
  name: 'Talkmaker',
  description:
    '暖黄 #FEE500 / 白底、底角小尾巴、时间戳外置；聊天室 #BACEE0，底部 Kakao 风格输入栏。',
  bubble: {
    selfBubbleBg: '#FEE500',
    otherBubbleBg: '#FFFFFF',
    selfBubbleRadiusPx: 12,
    otherBubbleRadiusPx: 12,
    showAvatar: true,
    avatarRadiusPx: 16,
    showBubbleTail: true,
    bubbleTailStyle: 'talkmaker',
    messengerBubbleStyle: 'talkmaker',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: '#000000',
  otherBubbleText: '#000000',
  chatRoomDefaultBg: { mode: 'solid', color: '#BACEE0' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#BACEE0' },
    chatInputBg: '#FFFFFF',
    chatInputBorder: '#E5E5E5',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'talkmaker',
      borderRadius: 999,
      borderColor: 'transparent',
      backgroundColor: '#F2F2F2',
      buttonColor: '#666666',
      buttonSize: 22,
      sendButtonColor: '#FEE500',
    },
  },
}

/** 高仿 Telegram 移动端：浅绿己方 + 白底对方 + 鸟喙尾巴 + 内嵌时间双勾 */
export const TELEGRAM_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'telegram-mobile',
  name: 'Telegram',
  description:
    '浅绿 #EEFFDE / 白底、12px 圆角鸟喙尾巴、微阴影与内嵌时间双勾；聊天室 #8CAABF，底部扁平输入栏。',
  bubble: {
    selfBubbleBg: '#EEFFDE',
    otherBubbleBg: '#FFFFFF',
    selfBubbleRadiusPx: 12,
    otherBubbleRadiusPx: 12,
    showAvatar: false,
    avatarRadiusPx: 0,
    showBubbleTail: true,
    bubbleTailStyle: 'telegram',
    messengerBubbleStyle: 'telegram',
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: '#000000',
  otherBubbleText: '#000000',
  chatRoomDefaultBg: { mode: 'solid', color: '#8CAABF' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#8CAABF' },
    chatInputBg: '#FFFFFF',
    chatInputBorder: 'transparent',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'telegram',
      borderRadius: 0,
      borderColor: 'transparent',
      backgroundColor: '#FFFFFF',
      buttonColor: '#8E8E93',
      buttonSize: 24,
      sendButtonColor: '#3390EC',
    },
  },
}

/**
 * Twitter / X 私信风：经典蓝己方 + 浅灰对方 + 大圆角无尾巴。
 * 双方消息区不显示头像（顶栏胶囊才带头像）；不绑定 bubbleTailStyle。
 */
export const TWITTER_X_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'twitter-x',
  name: 'X 风格',
  description:
    '还原 X DM：#1D9BF0 己方 / #EFF3F4 对方、18px 尖角簇；消息区双方无头像；5 分钟居中时间戳、末条已读、顶栏功能钮与 +→触发回复。',
  bubble: {
    selfBubbleBg: '#1D9BF0',
    otherBubbleBg: '#EFF3F4',
    selfBubbleRadiusPx: 18,
    otherBubbleRadiusPx: 18,
    showAvatar: false,
    showAvatarOther: false,
    showAvatarSelf: false,
    avatarRadiusPx: 999,
    showBubbleTail: false,
    mergeConsecutiveAvatarGroup: true,
  },
  selfBubbleText: '#FFFFFF',
  otherBubbleText: '#0F1419',
  chatRoomDefaultBg: { mode: 'solid', color: '#FFFFFF' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#FFFFFF' },
    chatInputBg: '#EFF3F4',
    chatInputBorder: 'rgba(15, 20, 25, 0.08)',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'twitter',
      borderRadius: 999,
      borderColor: '#CFD9DE',
      backgroundColor: '#EFF3F4',
      buttonColor: '#536471',
      buttonSize: 20,
      sendButtonColor: '#1D9BF0',
    },
  },
}

/** Twitter / X 夜间色板（勾选夜间模式 / Lights Out） */
export const TWITTER_X_NIGHT_BUBBLE_PRESET: WeChatBubblePreset = {
  ...TWITTER_X_BUBBLE_PRESET,
  id: 'twitter-x',
  name: 'X 风格',
  description: TWITTER_X_BUBBLE_PRESET.description,
  bubble: {
    ...TWITTER_X_BUBBLE_PRESET.bubble,
    selfBubbleBg: '#1D9BF0',
    otherBubbleBg: '#16181C',
  },
  selfBubbleText: '#FFFFFF',
  otherBubbleText: '#E7E9EA',
  chatRoomDefaultBg: { mode: 'solid', color: '#000000' },
  wechatThemePatch: {
    chatRoomDefaultBg: { mode: 'solid', color: '#000000' },
    chatInputBg: '#16181C',
    chatInputBorder: 'rgba(255,255,255,0.12)',
  },
  chatThemePatch: {
    inputBar: {
      layout: 'twitter',
      borderRadius: 999,
      borderColor: 'rgba(255,255,255,0.12)',
      backgroundColor: '#16181C',
      buttonColor: '#71767B',
      buttonSize: 20,
      sendButtonColor: '#1D9BF0',
    },
  },
}

export const TWITTER_X_PRESET_MARK = '--wx-twitter-preset'
export const TWITTER_X_NIGHT_MARK = '--wx-twitter-night'

export function isTwitterXPresetActive(wechatTheme?: WeChatTheme): boolean {
  return (wechatTheme?.chatSkinOverrides?.[TWITTER_X_PRESET_MARK] ?? '').trim() === '1'
}

export function isTwitterXNightMode(wechatTheme?: WeChatTheme): boolean {
  return (wechatTheme?.chatSkinOverrides?.[TWITTER_X_NIGHT_MARK] ?? '').trim() === '1'
}

export function resolveTwitterXPreset(night: boolean): WeChatBubblePreset {
  return night ? TWITTER_X_NIGHT_BUBBLE_PRESET : TWITTER_X_BUBBLE_PRESET
}

/**
 * 套用 X 日/夜主题补丁：有壁纸或渐变时不强制改成纯色底，
 * 夜间靠聊天室黑色遮罩压暗；仅纯色底才在白/黑之间切换。
 */
export function resolveTwitterXThemePatch(
  night: boolean,
  currentRoomBg?: WeChatChatRoomBg,
): NonNullable<WeChatBubblePreset['wechatThemePatch']> {
  const resolved = resolveTwitterXPreset(night)
  const base = { ...(resolved.wechatThemePatch ?? {}) }
  const mode = currentRoomBg?.mode
  if (mode === 'image' || mode === 'gradient') {
    const { chatRoomDefaultBg: _keepWallpaper, ...rest } = base
    return rest
  }
  return base
}

/** 本项目默认气泡样式，便于从预设切回 */
export const WECHAT_APP_DEFAULT_BUBBLE_PRESET: WeChatBubblePreset = {
  id: 'wechat-app-default',
  name: '纸墨柔光',
  description: '与微信纸墨壳同系：暖石己方 + 白底对方 + 纸感聊天底；柔和顶栏/输入；不改其它 Tab。',
  bubble: {
    ...DEFAULT_CUSTOMIZATION.wechatTheme.bubbleGlobal,
  },
  selfBubbleText: DEFAULT_CUSTOMIZATION.wechatTheme.selfBubbleText,
  otherBubbleText: DEFAULT_CUSTOMIZATION.wechatTheme.otherBubbleText,
  chatRoomDefaultBg: { ...DEFAULT_WECHAT_CHAT_ROOM_BG },
  wechatThemePatch: {
    chatRoomDefaultBg: { ...DEFAULT_WECHAT_CHAT_ROOM_BG },
    chatInputBg: DEFAULT_CUSTOMIZATION.wechatTheme.chatInputBg,
    chatInputBorder: DEFAULT_CUSTOMIZATION.wechatTheme.chatInputBorder,
    timestampText: DEFAULT_CUSTOMIZATION.wechatTheme.timestampText,
    chatSkinOverrides: { ...LUMI_PAPER_CHAT_SKIN_OVERRIDES },
  },
  chatThemePatch: {
    inputBar: {
      borderRadius: 20,
      borderColor: 'rgba(230, 228, 224, 0.85)',
      backgroundColor: 'rgba(255, 255, 255, 0.92)',
      buttonColor: '#8B8B8F',
      buttonSize: 20,
    },
  },
}

/** 与 DEFAULT_CUSTOMIZATION.wechatTheme.bubbleGlobal 形态一致（纸墨柔光） */
export function isLumiDefaultBubbleShape(bubble: WeChatBubbleTheme): boolean {
  const lumi = DEFAULT_CUSTOMIZATION.wechatTheme.bubbleGlobal
  return (
    bubble.selfBubbleBg === lumi.selfBubbleBg &&
    bubble.otherBubbleBg === lumi.otherBubbleBg &&
    bubble.selfBubbleRadiusPx === lumi.selfBubbleRadiusPx &&
    bubble.otherBubbleRadiusPx === lumi.otherBubbleRadiusPx &&
    bubble.showBubbleTail === false &&
    bubble.showAvatar === lumi.showAvatar &&
    bubble.avatarRadiusPx === lumi.avatarRadiusPx &&
    bubble.mergeConsecutiveAvatarGroup === lumi.mergeConsecutiveAvatarGroup
  )
}

/** 套用无 tail 预设或迁移：清掉残留的 Messenger bubbleTailStyle */
export function mergeWeChatBubbleGlobal(
  prev: WeChatBubbleTheme,
  patch: Partial<WeChatBubbleTheme>,
): WeChatBubbleTheme {
  const merged: WeChatBubbleTheme = { ...prev, ...patch }
  // patch 里显式 undefined = 清除该可选字段（恢复默认尺寸等）
  for (const key of Object.keys(patch) as (keyof WeChatBubbleTheme)[]) {
    if (patch[key] === undefined) {
      delete merged[key]
    }
  }
  if (patch.showBubbleTail === false && !patch.bubbleTailStyle && !('bubbleTailStyle' in patch)) {
    delete merged.bubbleTailStyle
  }
  // 切换尾巴模版时若未显式写入 messengerBubbleStyle，清掉上一主题残留
  // （否则甜品店→微信会留下 messengerBubbleStyle:'dessert-menu'，继续注入甜品色变量叠微信三角）
  if (
    ('bubbleTailStyle' in patch || 'showBubbleTail' in patch) &&
    !('messengerBubbleStyle' in patch)
  ) {
    delete merged.messengerBubbleStyle
  }
  // 预设写了 showAvatar 但未声明分侧时，清掉 Twitter 等留下的 showAvatarSelf/Other:false
  if ('showAvatar' in patch) {
    if (!('showAvatarSelf' in patch)) delete merged.showAvatarSelf
    if (!('showAvatarOther' in patch)) delete merged.showAvatarOther
  }
  // 切换主题时若未显式写 avatarCluster*，清掉上一主题的首条/末条/每条策略残留
  if (
    'bubbleTailStyle' in patch ||
    'mergeConsecutiveAvatarGroup' in patch ||
    'showAvatar' in patch
  ) {
    if (!('avatarClusterSelf' in patch)) delete merged.avatarClusterSelf
    if (!('avatarClusterOther' in patch)) delete merged.avatarClusterOther
  }
  return migrateMislabeledLumiDefaultBubble(merged)
}

/** 旧版「简约灰蓝」误带 Messenger/wechat 尾巴；或切回默认后仍残留 tail 字段 */
export function migrateMislabeledLumiDefaultBubble(bubble: WeChatBubbleTheme): WeChatBubbleTheme {
  let next = bubble
  // 尾巴模版与 messenger 标记不一致时，以 bubbleTailStyle 为准（修复主题切换残留）
  if (
    next.messengerBubbleStyle &&
    next.bubbleTailStyle &&
    next.messengerBubbleStyle !== next.bubbleTailStyle
  ) {
    const { messengerBubbleStyle: _staleMessenger, ...rest } = next
    next = rest
  }
  const lumi = DEFAULT_CUSTOMIZATION.wechatTheme.bubbleGlobal
  if (!next.bubbleTailStyle) return next
  if (isLumiDefaultBubbleShape(next)) {
    const { bubbleTailStyle: _removed, ...rest } = next
    return rest
  }
  // 颜色/圆角已是简约灰蓝，但浅合并遗留 Messenger 尾巴或 showBubbleTail
  const colorsMatchLumi =
    next.selfBubbleBg === lumi.selfBubbleBg &&
    next.otherBubbleBg === lumi.otherBubbleBg &&
    next.selfBubbleRadiusPx === lumi.selfBubbleRadiusPx &&
    next.otherBubbleRadiusPx === lumi.otherBubbleRadiusPx
  if (!colorsMatchLumi) return next
  // 保留用户已导入的单侧字体
  return {
    ...lumi,
    selfFont: next.selfFont ?? null,
    otherFont: next.otherFont ?? null,
  }
}

export function lumiDefaultChatInputBar(): ChatTheme['inputBar'] {
  const lumiDefaultInput = WECHAT_APP_DEFAULT_BUBBLE_PRESET.chatThemePatch?.inputBar
  return {
    borderRadius: lumiDefaultInput?.borderRadius ?? DEFAULT_CHAT_THEME.inputBar.borderRadius,
    borderColor: lumiDefaultInput?.borderColor ?? DEFAULT_CHAT_THEME.inputBar.borderColor,
    buttonSize: lumiDefaultInput?.buttonSize ?? DEFAULT_CHAT_THEME.inputBar.buttonSize,
    buttonColor: lumiDefaultInput?.buttonColor ?? DEFAULT_CHAT_THEME.inputBar.buttonColor,
    backgroundColor: lumiDefaultInput?.backgroundColor ?? DEFAULT_CHAT_THEME.inputBar.backgroundColor,
    layout: 'lumi',
  }
}

/** 无 bubbleTailStyle 的色板预设（如 Twitter/X）：靠气泡形态匹配，避免输入栏被打回简约灰蓝 */
function taillessColorPresetForBubble(
  bubble: WeChatBubbleTheme,
  wechatTheme?: WeChatTheme,
): WeChatBubblePreset | null {
  if (isTwitterXPresetActive(wechatTheme)) {
    return resolveTwitterXPreset(isTwitterXNightMode(wechatTheme))
  }
  const effective = migrateMislabeledLumiDefaultBubble(bubble)
  if (effective.bubbleTailStyle) return null
  for (const preset of WECHAT_BUBBLE_PRESETS) {
    if (preset.bubble.bubbleTailStyle) continue
    if (preset.id === 'wechat-app-default' || preset.id === 'lumi-liquid-glass') continue
    if (wechatBubbleThemesEqual(preset.bubble, effective)) return preset
    if (
      preset.id === 'twitter-x' &&
      wechatBubbleThemesEqual(TWITTER_X_NIGHT_BUBBLE_PRESET.bubble, effective)
    ) {
      return TWITTER_X_NIGHT_BUBBLE_PRESET
    }
  }
  return null
}

/** 顺序与外观页分组一致：基础 → 通讯软件 → 复古怀旧 → 氛围装饰 */
export const WECHAT_BUBBLE_PRESETS: WeChatBubblePreset[] = [
  // 基础
  WECHAT_APP_DEFAULT_BUBBLE_PRESET,
  LIQUID_GLASS_MINIMAL_BUBBLE_PRESET,
  // 通讯软件
  WECHAT_APP_CLASSIC_BUBBLE_PRESET,
  IMESSAGE_BUBBLE_PRESET,
  TELEGRAM_BUBBLE_PRESET,
  TALKMAKER_BUBBLE_PRESET,
  LINE_BUBBLE_PRESET,
  DISCORD_CLASSIC_BUBBLE_PRESET,
  TWITTER_X_BUBBLE_PRESET,
  QQ_2008_BUBBLE_PRESET,
  // 复古怀旧
  PIXEL_BUBBLE_PRESET,
  RECEIPT_BUBBLE_PRESET,
  NOKIA_LCD_BUBBLE_PRESET,
  WIN_XP_BUBBLE_PRESET,
  // 氛围装饰
  MAGAZINE_BUBBLE_PRESET,
  SEOUL_BUBBLE_PRESET,
  PURE_BLACK_BUBBLE_PRESET,
  OTOME_BUBBLE_PRESET,
  VAPOR_BUBBLE_PRESET,
  Y2K_JELLY_BUBBLE_PRESET,
  POP_COMIC_BUBBLE_PRESET,
  DESSERT_MENU_BUBBLE_PRESET,
  SUMMER_POOL_BUBBLE_PRESET,
  MORANDI_FOG_BUBBLE_PRESET,
  SAKURA_STORY_BUBBLE_PRESET,
]

/** 需走气泡包（CSS 皮肤）套用的内置模版 id，勿用会清空 scopedCss 的 applyBubblePreset */
export const WECHAT_BUBBLE_PRESET_CSS_PACK_IDS = ['lumi-liquid-glass'] as const

export function isWeChatBubblePresetCssPackId(id: string): boolean {
  return (WECHAT_BUBBLE_PRESET_CSS_PACK_IDS as readonly string[]).includes(id)
}

export function resolveInputBarLayoutForBubble(
  bubble: WeChatBubbleTheme,
): NonNullable<ChatTheme['inputBar']['layout']> {
  const tail = migrateMislabeledLumiDefaultBubble(bubble).bubbleTailStyle
  if (tail === 'imessage') return 'imessage'
  if (tail === 'telegram') return 'telegram'
  if (tail === 'talkmaker') return 'talkmaker'
  if (tail === 'line') return 'line'
  if (tail === 'magazine') return 'magazine'
  if (tail === 'pixel') return 'pixel'
  if (tail === 'receipt') return 'receipt'
  if (tail === 'seoul') return 'seoul'
  if (tail === 'otome') return 'otome'
  if (tail === 'vapor') return 'vapor'
  if (tail === 'nokia-lcd') return 'nokia-lcd'
  if (tail === 'win-xp') return 'win-xp'
  if (tail === 'qq-2008') return 'qq-2008'
  if (tail === 'y2k-jelly') return 'y2k-jelly'
  if (tail === 'pop-comic') return 'pop-comic'
  if (tail === 'dessert-menu') return 'dessert-menu'
  if (tail === 'summer-pool') return 'summer-pool'
  if (tail === 'morandi-fog') return 'morandi-fog'
  if (tail === 'sakura-story') return 'sakura-story'
  if (tail === 'pure-black') return 'pure-black'
  if (tail === 'discord') return 'discord'
  if (tail === 'wechat') return 'wechat'
  return 'lumi'
}

function bubblePresetByTailStyle(tail: WeChatBubbleTheme['bubbleTailStyle']): WeChatBubblePreset | null {
  if (!tail) return null
  return WECHAT_BUBBLE_PRESETS.find((preset) => preset.bubble.bubbleTailStyle === tail) ?? null
}

/** 输入栏与当前气泡模版对齐，避免 Lumi 简约灰蓝气泡仍显示 Messenger 输入栏 */
export function resolveEffectiveChatInputBarForBubble(
  inputBar: ChatTheme['inputBar'],
  bubble: WeChatBubbleTheme,
  wechatTheme?: WeChatTheme,
): ChatTheme['inputBar'] {
  // CSS 液态玻璃等：保留已写入的透明毛玻璃输入栏，不要打回简约灰蓝默认
  if (wechatTheme && isLiquidGlassMinimalPackActive(wechatTheme)) {
    const packInput = LIQUID_GLASS_MINIMAL_BUBBLE_PRESET.chatThemePatch?.inputBar
    return {
      ...inputBar,
      layout: 'lumi',
      borderRadius: packInput?.borderRadius ?? 999,
      borderColor: packInput?.borderColor ?? 'transparent',
      backgroundColor: packInput?.backgroundColor ?? 'transparent',
      buttonColor: packInput?.buttonColor ?? inputBar.buttonColor,
      buttonSize: packInput?.buttonSize ?? inputBar.buttonSize,
      sendButtonColor: undefined,
    }
  }

  if (isTwitterXPresetActive(wechatTheme)) {
    const ti = resolveTwitterXPreset(isTwitterXNightMode(wechatTheme)).chatThemePatch?.inputBar
    return {
      ...inputBar,
      layout: 'twitter',
      borderRadius: ti?.borderRadius ?? 999,
      borderColor: ti?.borderColor ?? inputBar.borderColor,
      backgroundColor: ti?.backgroundColor ?? inputBar.backgroundColor,
      buttonColor: ti?.buttonColor ?? inputBar.buttonColor,
      buttonSize: ti?.buttonSize ?? inputBar.buttonSize,
      sendButtonColor: ti?.sendButtonColor ?? inputBar.sendButtonColor,
    }
  }

  if (isWechatClassicPresetActive(wechatTheme)) {
    const wi = resolveWechatClassicPreset(isWechatClassicNightMode(wechatTheme)).chatThemePatch?.inputBar
    return {
      ...inputBar,
      layout: 'wechat',
      borderRadius: wi?.borderRadius ?? 6,
      borderColor: wi?.borderColor ?? inputBar.borderColor,
      backgroundColor: wi?.backgroundColor ?? inputBar.backgroundColor,
      buttonColor: wi?.buttonColor ?? inputBar.buttonColor,
      buttonSize: wi?.buttonSize ?? inputBar.buttonSize,
      sendButtonColor: undefined,
    }
  }

  if (isDiscordPresetActive(wechatTheme)) {
    const di = resolveDiscordPreset(isDiscordNightMode(wechatTheme)).chatThemePatch?.inputBar
    return {
      ...inputBar,
      layout: 'discord',
      borderRadius: di?.borderRadius ?? DISCORD.radius,
      borderColor: di?.borderColor ?? 'transparent',
      backgroundColor: di?.backgroundColor ?? inputBar.backgroundColor,
      buttonColor: di?.buttonColor ?? inputBar.buttonColor,
      buttonSize: di?.buttonSize ?? inputBar.buttonSize,
      sendButtonColor: di?.sendButtonColor ?? inputBar.sendButtonColor,
    }
  }

  const effectiveBubble = migrateMislabeledLumiDefaultBubble(bubble)
  const layout = resolveInputBarLayoutForBubble(effectiveBubble)
  const presetInput = bubblePresetByTailStyle(effectiveBubble.bubbleTailStyle)?.chatThemePatch?.inputBar

  if (!effectiveBubble.bubbleTailStyle) {
    const tailless = taillessColorPresetForBubble(effectiveBubble, wechatTheme)
    const ti = tailless?.chatThemePatch?.inputBar
    if (ti) {
      return {
        ...inputBar,
        layout: ti.layout ?? 'lumi',
        borderRadius: ti.borderRadius ?? inputBar.borderRadius,
        borderColor: ti.borderColor ?? inputBar.borderColor,
        buttonSize: ti.buttonSize ?? inputBar.buttonSize,
        buttonColor: ti.buttonColor ?? inputBar.buttonColor,
        backgroundColor: ti.backgroundColor ?? inputBar.backgroundColor,
        sendButtonColor: ti.sendButtonColor ?? inputBar.sendButtonColor,
      }
    }
    return lumiDefaultChatInputBar()
  }

  return {
    ...inputBar,
    layout,
    borderRadius: presetInput?.borderRadius ?? inputBar.borderRadius,
    borderColor: presetInput?.borderColor ?? inputBar.borderColor,
    buttonSize: presetInput?.buttonSize ?? inputBar.buttonSize,
    buttonColor: presetInput?.buttonColor ?? inputBar.buttonColor,
    backgroundColor: presetInput?.backgroundColor ?? inputBar.backgroundColor,
    sendButtonColor: presetInput?.sendButtonColor ?? inputBar.sendButtonColor,
  }
}

/** 美化预览顶栏/输入栏底色与当前气泡模版一致 */
export function resolvePreviewWechatThemeForBubble(
  wechatTheme: WeChatTheme,
  bubble: WeChatBubbleTheme,
): WeChatTheme {
  if (isLiquidGlassMinimalPackActive(wechatTheme)) {
    return {
      ...wechatTheme,
      ...(LIQUID_GLASS_MINIMAL_BUBBLE_PRESET.wechatThemePatch ?? {}),
    }
  }
  if (isTwitterXPresetActive(wechatTheme)) {
    return {
      ...wechatTheme,
      ...resolveTwitterXThemePatch(
        isTwitterXNightMode(wechatTheme),
        wechatTheme.chatRoomDefaultBg,
      ),
    }
  }
  if (isWechatClassicPresetActive(wechatTheme)) {
    return {
      ...wechatTheme,
      ...resolveWechatClassicThemePatch(
        isWechatClassicNightMode(wechatTheme),
        wechatTheme.chatRoomDefaultBg,
      ),
    }
  }
  if (isDiscordPresetActive(wechatTheme)) {
    return {
      ...wechatTheme,
      ...resolveDiscordThemePatch(isDiscordNightMode(wechatTheme), wechatTheme.chatRoomDefaultBg),
    }
  }
  const effectiveBubble = migrateMislabeledLumiDefaultBubble(bubble)
  if (!effectiveBubble.bubbleTailStyle) {
    const tailless = taillessColorPresetForBubble(effectiveBubble, wechatTheme)
    if (tailless?.wechatThemePatch) {
      return { ...wechatTheme, ...tailless.wechatThemePatch }
    }
    return {
      ...wechatTheme,
      chatInputBg: DEFAULT_CUSTOMIZATION.wechatTheme.chatInputBg,
      chatInputBorder: DEFAULT_CUSTOMIZATION.wechatTheme.chatInputBorder,
    }
  }
  const presetPatch = bubblePresetByTailStyle(effectiveBubble.bubbleTailStyle)?.wechatThemePatch
  return presetPatch ? { ...wechatTheme, ...presetPatch } : wechatTheme
}

export function wechatBubblePresetMatchesActive(
  preset: WeChatBubblePreset,
  activeBubble: WeChatBubbleTheme,
  selfBubbleText: string,
  otherBubbleText: string,
  wechatTheme?: WeChatTheme,
  _bubbleScope: 'global' | 'role' = 'global',
): boolean {
  // 液态玻璃等 CSS 皮肤：以 CSS 标记为准
  if (preset.id === 'lumi-liquid-glass' && wechatTheme) {
    return Boolean(wechatTheme.chatSkinScopedCss?.includes('lumi-liquid-glass'))
  }
  if (preset.id === 'twitter-x' && wechatTheme) {
    return isTwitterXPresetActive(wechatTheme)
  }
  if (preset.id === 'wechat-app-classic' && wechatTheme) {
    if (isWechatClassicPresetActive(wechatTheme)) return true
    // 兼容未写标记的旧套用：按日/夜色板形态匹配
    if (
      wechatBubbleThemesEqual(WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET.bubble, activeBubble) &&
      WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET.selfBubbleText === selfBubbleText &&
      WECHAT_APP_CLASSIC_NIGHT_BUBBLE_PRESET.otherBubbleText === otherBubbleText
    ) {
      return true
    }
  }
  if (preset.id === 'magazine-literary' && wechatTheme && isMagazinePresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'pixel-handheld' && wechatTheme && isPixelPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'receipt-konbini' && wechatTheme && isReceiptPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'seoul-minimal' && wechatTheme && isSeoulPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'otome-cream-rose' && wechatTheme && isOtomePresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'vapor-neon' && wechatTheme && isVaporPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'nokia-lcd-mono' && wechatTheme && isNokiaLcdPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'win-xp-luna' && wechatTheme && isWinXpPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'qq-2008-classic' && wechatTheme && isQq2008PresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'y2k-jelly-candy' && wechatTheme && isY2kJellyPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'pop-comic-pow' && wechatTheme && isPopComicPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'dessert-menu-patisserie' && wechatTheme && isDessertMenuPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'summer-pool-splash' && wechatTheme && isSummerPoolPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'morandi-fog-haze' && wechatTheme && isMorandiFogPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'sakura-story-monogatari' && wechatTheme && isSakuraStoryPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'pure-black-oled' && wechatTheme && isPureBlackPresetActive(wechatTheme)) {
    return true
  }
  if (preset.id === 'discord-classic-dark' && wechatTheme && isDiscordPresetActive(wechatTheme)) {
    return true
  }

  const presetTail = preset.bubble.bubbleTailStyle
  const activeTail = activeBubble.bubbleTailStyle
  /**
   * Messenger / 杂志等：套用后会保留用户字体、清空/改写部分字段，
   * 不能要求 bubble 全量 equal；以尾巴模版（+ messenger 标记）认当前选中。
   */
  if (presetTail) {
    if (activeTail !== presetTail) return false
    const presetMessenger = preset.bubble.messengerBubbleStyle
    if (presetMessenger && activeBubble.messengerBubbleStyle !== presetMessenger) return false
    return true
  }

  // 无尾巴色板：当前若已是 Messenger/杂志尾巴，不算选中该卡
  if (activeTail) return false
  if (wechatTheme) {
    if (isTwitterXPresetActive(wechatTheme) || isWechatClassicPresetActive(wechatTheme)) return false
    if (
      isMagazinePresetActive(wechatTheme) ||
      isPixelPresetActive(wechatTheme) ||
      isReceiptPresetActive(wechatTheme) ||
      isSeoulPresetActive(wechatTheme) ||
      isOtomePresetActive(wechatTheme) ||
      isVaporPresetActive(wechatTheme) ||
      isNokiaLcdPresetActive(wechatTheme)
    ) {
      return false
    }
  }

  if (preset.id === 'wechat-app-default') {
    return (
      isLumiDefaultBubbleShape(activeBubble) ||
      (wechatBubbleThemesEqual(preset.bubble, activeBubble) &&
        preset.selfBubbleText === selfBubbleText &&
        preset.otherBubbleText === otherBubbleText)
    )
  }

  if (
    !wechatBubbleThemesEqual(preset.bubble, activeBubble) ||
    preset.selfBubbleText !== selfBubbleText ||
    preset.otherBubbleText !== otherBubbleText
  ) {
    return false
  }
  // 套用模版不再改聊天室背景，匹配时也不再要求背景一致
  return true
}
