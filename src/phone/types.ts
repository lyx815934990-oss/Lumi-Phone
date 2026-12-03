import { publicAssetUrl } from '../publicAssetUrl'
import type { BubbleEdgeSticker } from './apps/wechat/bubbleEdgeStickers'
import type { BubbleFrame } from './apps/wechat/bubbleFrame'
import type { AvatarSticker } from './apps/wechat/avatarStickers'
import type { BubbleBadge } from './apps/wechat/bubbleBadge'
import type { WeChatAvatarChrome } from './apps/wechat/wechatAvatarChrome'

/** 全局数字字体栈（与朋友圈相册日期戳一致：宋体衬线数字） */
export const PHONE_NUM_FONT_FAMILY =
  '"Songti SC", "STSong", "Noto Serif SC", "Georgia", "Times New Roman", serif'

/** 全局数字样式（内联使用，覆盖父级无衬线 fontFamily） */
export const phoneNumStyle = {
  fontFamily: PHONE_NUM_FONT_FAMILY,
  fontVariantNumeric: 'tabular-nums',
  fontFeatureSettings: '"tnum" 1, "lnum" 1',
} as const

/** 全局拉丁字母字体栈（仅用于显式混排组件，如模型 id、聊天英文片段） */
export const PHONE_LATIN_FONT_FAMILY = '"DejaVu Math TeX Gyre", "DejaVu Sans", sans-serif'

/**
 * 微信主题默认正文字体栈（仅作历史迁移对照 / 显式系统 UI 回退）。
 * 产品默认改为空字符串：跟随手机全局 `--phone-font`。
 */
export const DEFAULT_WECHAT_UI_FONT_FAMILY =
  'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "PingFang TC", "HarmonyOS Sans SC", "HarmonyOS Sans", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", sans-serif'

export type PhoneTheme = {
  background: string
  /** 桌面壁纸（URL 或 dataURL） */
  wallpaperUrl: string
  /** 壁纸显示方式 */
  wallpaperFit: 'cover' | 'contain'
  surface: string
  surfaceMuted: string
  text: string
  textMuted: string
  /** 桌面图标名称颜色（仅图标下方文字） */
  appLabelColor: string
  accent: string
  border: string
  shadow: string
  radiusLg: string
  radiusMd: string
  radiusSm: string
  /** 全局字体栈（会映射到 CSS 变量 --phone-font） */
  fontFamily: string
  /**
   * 自定义上传全局字体元数据；文件 dataUrl 侧存 IndexedDB，不进 customization JSON 大字段。
   * null/缺省 = 未使用上传字体（仅用 fontFamily 预设或手写栈）
   */
  customFont?: PhoneCustomGlobalFont | null
}

/** 小手机外观 · 全局自定义字体（文件本体另存） */
export type PhoneCustomGlobalFont = {
  id: string
  family: string
  fileName: string
}

export type Profile = {
  displayName: string
  signature: string
  /** 头像可用 emoji / 单字；若填写 imageUrl 则优先显示图片 */
  avatarEmoji: string
  avatarImageUrl: string
}

/** 音乐播放器循环 / 推荐模式（持久化到本地） */
export type MusicPlayMode = 'shuffle' | 'list-loop' | 'single-loop' | 'heartbeat'

export type MusicInfo = {
  trackTitle: string
  artistName: string
  /** 封面占位主色 */
  coverTint: string
  /** 当前播放封面（搜索或我的音乐） */
  currentArtworkUrl: string
  /** 上次正在播放的曲目 id（刷新后用于恢复 audio 与播放键） */
  playingTrackId: string
  /** 与 playingTrackId 对应的音频地址（曲库内曲目以曲库中最新 audioUrl 为准） */
  playingAudioUrl: string
  /** 与 playingTrackId 对应的来源 */
  playingSource: 'search' | 'library'
  /** 播放模式：随机 / 列表循环 / 单曲循环 / 心动 */
  playMode: MusicPlayMode
  /** 我的音乐（喜欢收藏 + 自定义导入） */
  library: Array<{
    id: string
    title: string
    artist: string
    audioUrl: string
    artworkUrl: string
    liked: boolean
    source: 'search' | 'custom'
  }>
}

export type AppPageStyle = {
  headerBg: string
  headerBgImageUrl: string
  headerText: string
  pageBg: string
  pageBgImageUrl: string
  cardBg: string
  cardBgImageUrl: string
  fontFamily: string
}

/** Dock 胶囊底色：主题默认 / 纯色 / 渐变 / 图片 */
export type DockFillMode = 'theme' | 'solid' | 'gradient' | 'image'

export type DockStyle = {
  fillMode: DockFillMode
  /** fillMode === 'solid' */
  dockSolidColor: string
  /** fillMode === 'gradient' */
  gradientFrom: string
  gradientTo: string
  /** 起点色在渐变轴上的位置（0–100，单位 %） */
  gradientFromStop: number
  /** 终点色在渐变轴上的位置（0–100，单位 %） */
  gradientToStop: number
  /**
   * 过渡自然度（0–100）。50 为均衡；偏低时终点色占比更大，偏高时起点色占比更大（常见色标 0%→100% 时）。
   * 实现为 CSS 线性渐变的插值中点（color hint）。
   */
  gradientNaturalness: number
  /** 渐变角度（deg） */
  gradientAngle: number
  bgImageUrl: string
  glass: boolean
  blur: number
}

export type AppSlot = {
  id:
    | 'wechat'
    | 'takeout'
    | 'weibo'
    | 'lumiMeet'
    | 'api'
    | 'voiceprint'
    | 'dataArchive'
    | 'loreArchive'
    | 'recycleBin'
    | 'backgroundNotify'
    | 'sandbox'
    | 'appearance'
    | 'evolution'
    | 'coupleSpace'
    | 'thinkingChain'
    | 'langStudy'
  label: string
  /** 可选：自定义图标图片 URL（优先于线框 SVG） */
  iconImageUrl: string
  /** 图标底的圆角（px），影响桌面与 Dock */
  iconRadius: number
}

export type WeChatTimestampStyle = 'hidden' | 'subtle' | 'detailed'

export type WeChatTabId = 'messages' | 'contacts' | 'dates' | 'discover' | 'profile'

export type WxFillMode = 'solid' | 'gradient' | 'image'

export type WxFillStyle = {
  mode: WxFillMode
  /** solid */
  solidColor: string
  /** gradient */
  gradientFrom: string
  gradientTo: string
  gradientAngle: number
  /** 过渡自然度（0–100，50 为均衡；越接近 0 越偏向终点色，越接近 100 越偏向起点色） */
  gradientNaturalness: number
  /** image */
  imageUrl: string
  /**
   * 背景层透明度（0–100）
   * - 只影响“背景层”（纯色/渐变/图片），不影响内容与文字
   */
  layerOpacity: number
  /**
   * 毛玻璃（玻璃层）
   * - glassOpacity：玻璃层自身不透明度（0–100）
   * - blurPx：模糊强度（px）
   */
  glassEnabled: boolean
  glassOpacity: number
  blurPx: number
}

/** 聊天室背景：纯色 / 图片 / 渐变（仅作用于聊天页消息区，不含 Tab 底图） */
export type WeChatChatRoomGradientType = 'linear' | 'radial'

export type WeChatChatRoomBg =
  | { mode: 'solid'; color: string }
  | { mode: 'image'; imageUrl: string; fallbackColor: string }
  | {
      mode: 'gradient'
      /** linear（默认）| radial */
      gradientType?: WeChatChatRoomGradientType
      /** 线性角度，单位 deg，默认 180 */
      angle?: number
      /** 色标（≥2）；也可用 colorStart/colorEnd */
      stops?: string[]
      colorStart?: string
      colorEnd?: string
      /**
       * 完全自定义 CSS background 值（如 `linear-gradient(...)` / `radial-gradient(...)`）。
       * 有值时优先于 stops / angle。
       */
      css?: string
      /** 气泡尾巴遮罩等用的实底回退色 */
      fallbackColor?: string
    }

/** 旧版默认聊天壁纸路径（仅用于迁移识别 / 外观页可选底图，不再注入聊天室） */
export const DEFAULT_WECHAT_CHAT_WALLPAPER_PATH = '/image/聊天壁纸默认1.jpg'

/**
 * Lumi 纸墨柔光（仅聊天室气泡主题）
 * 与微信壳 Paper #F7F6F4 / Ink #101012 / Muted #8B8B8F 同系，避免跳色。
 */
export const LUMI_PAPER_CHAT_PALETTE = {
  paper: '#F7F6F4',
  paperDeep: '#EFEDEA',
  stone: '#DDD9D3',
  sheet: '#FFFFFF',
  ink: '#101012',
  muted: '#8B8B8F',
  border: '#E6E4E0',
  roomMist: '#FAF9F7',
} as const

/** @deprecated 旧默认色卡 */
export const RETRO_GRADIENT_PALETTE = {
  porcelain: '#FFFBFF',
  sand: '#F1DABF',
  taupe: '#92817A',
  coffee: '#362417',
  ink: '#000500',
  roomMist: '#FFFBFF',
  softSheet: '#FFFBFF',
} as const

/** @deprecated 旧默认 */
export const CARAMEL_PUFF_PALETTE = {
  cream: '#ece1c6',
  butter: '#fdf6c9',
  sand: '#fbe19e',
  caramel: '#9e5129',
  roomMist: '#fff9e6',
  softSheet: '#fdf6c9',
} as const

/** @deprecated 旧默认色卡名 */
export const SHENGJING_SNOW_PALETTE = {
  inkCloud: '#828A93',
  coldGrey: '#B5BDC6',
  snowShadow: '#D3DBE2',
  coldSmoke: '#C5CCD3',
  inkReadable: '#5A626B',
  roomMist: '#E4EAF0',
  softSheet: '#F0F3F6',
} as const

/** 聊天室默认背景：与壳同系的纸感薄雾 */
export const DEFAULT_WECHAT_CHAT_ROOM_BG: WeChatChatRoomBg = {
  mode: 'gradient',
  gradientType: 'linear',
  angle: 180,
  colorStart: LUMI_PAPER_CHAT_PALETTE.roomMist,
  colorEnd: LUMI_PAPER_CHAT_PALETTE.paperDeep,
  fallbackColor: LUMI_PAPER_CHAT_PALETTE.paper,
}

export type WeChatBubbleTheme = {
  /** 仅这两项先做：后续可扩展文字色/边框等 */
  selfBubbleBg: string
  otherBubbleBg: string
  selfBubbleRadiusPx: number
  otherBubbleRadiusPx: number
  showAvatar: boolean
  /** 头像圆角总控（分侧未设时回退）；0–32 */
  avatarRadiusPx: number
  /** 自己头像圆角；缺省跟 avatarRadiusPx */
  selfAvatarRadiusPx?: number
  /** 对方头像圆角；缺省跟 avatarRadiusPx */
  otherAvatarRadiusPx?: number
  /** 自己头像边长 px；缺省按主题（微信经典 42 / 其它 40） */
  selfAvatarSizePx?: number
  /** 对方头像边长 px */
  otherAvatarSizePx?: number
  /** 自己气泡正文字号 px；缺省 15 */
  selfFontSizePx?: number
  /** 对方气泡正文字号 px */
  otherFontSizePx?: number
  /**
   * 自己气泡最大宽度占比（%）；缺省 75，不单独写入时不额外收窄微信双头像行。
   */
  selfBubbleMaxWidthPct?: number
  /** 对方气泡最大宽度占比（%） */
  otherBubbleMaxWidthPct?: number
  /** 自己气泡内边距缩放（%）；缺省 100 */
  selfBubbleScalePct?: number
  /** 对方气泡内边距缩放（%） */
  otherBubbleScalePct?: number
  /** 自己气泡最大高度 px；0 或缺省表示不限制 */
  selfBubbleMaxHeightPx?: number
  /** 对方气泡最大高度 px；0 或缺省表示不限制 */
  otherBubbleMaxHeightPx?: number
  /** 在头像一侧显示指向三角，三角竖直方向与头像水平中线对齐（需开启头像） */
  showBubbleTail: boolean
  /** 分侧：对方（角色）是否显示尾巴；缺省跟 showBubbleTail */
  showBubbleTailOther?: boolean
  /** 分侧：自己（用户）是否显示尾巴；缺省跟 showBubbleTail */
  showBubbleTailSelf?: boolean
  /**
   * 液态玻璃等 CSS 皮肤：对方是否套用玻璃气泡表面；缺省 true。
   * false 时该侧退回实心浅底（仍可用颜色/圆角控件）。
   */
  glassBubbleStyleOther?: boolean
  /** 液态玻璃等 CSS 皮肤：自己是否套用玻璃气泡表面；缺省 true */
  glassBubbleStyleSelf?: boolean
  /** 尾巴样式：wechat 三角；imessage 切角；telegram 鸟喙；talkmaker 底角；line LINE 底角；magazine 杂志无尾巴 */
  bubbleTailStyle?: 'wechat' | 'imessage' | 'telegram' | 'talkmaker' | 'line' | 'magazine' | 'pixel' | 'receipt' | 'seoul' | 'otome' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'pure-black' | 'discord'
  /**
   * 特殊消息（转账/红包/语音等）渲染风格。
   * 缺省时从 `bubbleTailStyle` 推导（兼容历史预设）。
   * 外观工坊导出应显式写 `lumi`，避免文字尖角的 wechat 尾巴连带换成微信橙卡特殊消息。
   */
  messengerBubbleStyle?: 'lumi' | 'wechat' | 'imessage' | 'telegram' | 'talkmaker' | 'line' | 'magazine' | 'pixel' | 'receipt' | 'seoul' | 'otome' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'pure-black' | 'discord'
  /**
   * 连续同侧消息仅首条显示头像列（与常见 IM 一致）；关闭则每条都占头像位。
   * 需 `showAvatar` 为 true 时才有视觉效果。
   * 若设置了 avatarClusterSelf/Other，则以分侧为准。
   */
  mergeConsecutiveAvatarGroup: boolean
  /** 分侧：对方是否显示头像；缺省跟 showAvatar */
  showAvatarOther?: boolean
  /** 分侧：自己是否显示头像；缺省跟 showAvatar */
  showAvatarSelf?: boolean
  /** 分侧连续发送头像策略；缺省由 mergeConsecutiveAvatarGroup 推导 */
  avatarClusterOther?: 'every' | 'first' | 'last'
  avatarClusterSelf?: 'every' | 'first' | 'last'
  /**
   * 用户侧（自己）气泡自定义字体元数据；文件 dataUrl 侧存 IndexedDB，不进 customization JSON。
   * null/缺省 = 跟随 --wx-chat-font / --wx-font
   */
  selfFont?: WeChatBubbleSideFont | null
  /**
   * 角色侧（对方）气泡自定义字体元数据
   */
  otherFont?: WeChatBubbleSideFont | null
}

/** 聊天气泡单侧自定义字体（文件本体另存） */
export type WeChatBubbleSideFont = {
  id: string
  family: string
  fileName: string
}

export function resolveBubbleShowAvatar(
  bubble: WeChatBubbleTheme,
  side: 'self' | 'other',
): boolean {
  // X 预设曾把两侧钉成 false；旧版「显示头像·开」只改总开关，会留下「总开关开、两侧关」
  if (
    bubble.showAvatar === true &&
    bubble.showAvatarSelf === false &&
    bubble.showAvatarOther === false
  ) {
    return true
  }
  if (side === 'self') return bubble.showAvatarSelf ?? bubble.showAvatar
  return bubble.showAvatarOther ?? bubble.showAvatar
}

export function resolveBubbleShowTail(
  bubble: WeChatBubbleTheme,
  side: 'self' | 'other',
): boolean {
  if (!bubble.showBubbleTail) return false
  if (side === 'self') return bubble.showBubbleTailSelf ?? true
  return bubble.showBubbleTailOther ?? true
}

/** 液态玻璃等：该侧是否使用玻璃气泡表面（缺省开启） */
export function resolveGlassBubbleStyle(
  bubble: WeChatBubbleTheme,
  side: 'self' | 'other',
): boolean {
  if (side === 'self') return bubble.glassBubbleStyleSelf !== false
  return bubble.glassBubbleStyleOther !== false
}

export function resolveBubbleAvatarCluster(
  bubble: WeChatBubbleTheme,
  side: 'self' | 'other',
): 'every' | 'first' | 'last' {
  const explicit = side === 'self' ? bubble.avatarClusterSelf : bubble.avatarClusterOther
  if (explicit === 'every' || explicit === 'first' || explicit === 'last') return explicit
  return bubble.mergeConsecutiveAvatarGroup ? 'first' : 'every'
}

export const WECHAT_BUBBLE_DEFAULT_FONT_SIZE_PX = 15
export const WECHAT_BUBBLE_DEFAULT_MAX_WIDTH_PCT = 75
/** 气泡视觉大小：100 为模版原始内边距 */
export const WECHAT_BUBBLE_DEFAULT_SCALE_PCT = 100
/** 非微信经典主题的默认头像边长 */
export const WECHAT_BUBBLE_DEFAULT_AVATAR_SIZE_PX = 48

function clampBubbleMetric(n: unknown, min: number, max: number, fallback: number): number {
  const v = typeof n === 'number' ? n : Number(n)
  if (!Number.isFinite(v)) return fallback
  return Math.min(max, Math.max(min, Math.round(v)))
}

export function resolveBubbleFontSizePx(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  const raw = side === 'self' ? bubble.selfFontSizePx : bubble.otherFontSizePx
  return clampBubbleMetric(raw, 12, 22, WECHAT_BUBBLE_DEFAULT_FONT_SIZE_PX)
}

export function resolveBubbleMaxWidthPct(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  const raw = side === 'self' ? bubble.selfBubbleMaxWidthPct : bubble.otherBubbleMaxWidthPct
  return clampBubbleMetric(raw, 50, 92, WECHAT_BUBBLE_DEFAULT_MAX_WIDTH_PCT)
}

export function resolveBubbleScalePct(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  const raw = side === 'self' ? bubble.selfBubbleScalePct : bubble.otherBubbleScalePct
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return WECHAT_BUBBLE_DEFAULT_SCALE_PCT
  return clampBubbleMetric(raw, 70, 150, WECHAT_BUBBLE_DEFAULT_SCALE_PCT)
}

/** 文字气泡内边距倍率；未设置缩放时为 1 */
export function resolveBubblePadScale(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  return resolveBubbleScalePct(bubble, side) / WECHAT_BUBBLE_DEFAULT_SCALE_PCT
}

/** 气泡最大高度；0 表示不限制 */
export function resolveBubbleMaxHeightPx(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  const raw = side === 'self' ? bubble.selfBubbleMaxHeightPx : bubble.otherBubbleMaxHeightPx
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return 0
  return clampBubbleMetric(raw, 80, 520, 0)
}

export function resolveBubbleAvatarSizePx(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  const raw = side === 'self' ? bubble.selfAvatarSizePx : bubble.otherAvatarSizePx
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return clampBubbleMetric(raw, 28, 64, WECHAT_BUBBLE_DEFAULT_AVATAR_SIZE_PX)
  }
  return WECHAT_BUBBLE_DEFAULT_AVATAR_SIZE_PX
}

export function resolveBubbleAvatarRadiusPx(bubble: WeChatBubbleTheme, side: 'self' | 'other'): number {
  const raw = side === 'self' ? bubble.selfAvatarRadiusPx : bubble.otherAvatarRadiusPx
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return clampBubbleMetric(raw, 0, 32, bubble.avatarRadiusPx)
  }
  return clampBubbleMetric(bubble.avatarRadiusPx, 0, 32, 12)
}

/** 连续簇内是否显示头像本体（非占位） */
export function shouldShowAvatarInCluster(
  cluster: 'every' | 'first' | 'last',
  withPrev: boolean,
  withNext: boolean,
): boolean {
  if (cluster === 'every') return true
  if (cluster === 'first') return !withPrev
  return !withNext
}

export function wechatBubbleSideFontsEqual(
  a: WeChatBubbleSideFont | null | undefined,
  b: WeChatBubbleSideFont | null | undefined,
): boolean {
  const aa = a?.id?.trim() || ''
  const bb = b?.id?.trim() || ''
  if (!aa && !bb) return true
  if (!aa || !bb) return false
  return (
    aa === bb &&
    (a?.family ?? '') === (b?.family ?? '') &&
    (a?.fileName ?? '') === (b?.fileName ?? '')
  )
}

export function wechatBubbleThemesEqual(a: WeChatBubbleTheme, b: WeChatBubbleTheme): boolean {
  return (
    a.selfBubbleBg === b.selfBubbleBg &&
    a.otherBubbleBg === b.otherBubbleBg &&
    a.selfBubbleRadiusPx === b.selfBubbleRadiusPx &&
    a.otherBubbleRadiusPx === b.otherBubbleRadiusPx &&
    a.showAvatar === b.showAvatar &&
    a.showAvatarSelf === b.showAvatarSelf &&
    a.showAvatarOther === b.showAvatarOther &&
    a.avatarRadiusPx === b.avatarRadiusPx &&
    a.selfAvatarRadiusPx === b.selfAvatarRadiusPx &&
    a.otherAvatarRadiusPx === b.otherAvatarRadiusPx &&
    a.selfAvatarSizePx === b.selfAvatarSizePx &&
    a.otherAvatarSizePx === b.otherAvatarSizePx &&
    a.selfFontSizePx === b.selfFontSizePx &&
    a.otherFontSizePx === b.otherFontSizePx &&
    a.selfBubbleScalePct === b.selfBubbleScalePct &&
    a.otherBubbleScalePct === b.otherBubbleScalePct &&
    a.selfBubbleMaxWidthPct === b.selfBubbleMaxWidthPct &&
    a.otherBubbleMaxWidthPct === b.otherBubbleMaxWidthPct &&
    a.selfBubbleMaxHeightPx === b.selfBubbleMaxHeightPx &&
    a.otherBubbleMaxHeightPx === b.otherBubbleMaxHeightPx &&
    a.showBubbleTail === b.showBubbleTail &&
    a.showBubbleTailSelf === b.showBubbleTailSelf &&
    a.showBubbleTailOther === b.showBubbleTailOther &&
    a.glassBubbleStyleSelf === b.glassBubbleStyleSelf &&
    a.glassBubbleStyleOther === b.glassBubbleStyleOther &&
    a.bubbleTailStyle === b.bubbleTailStyle &&
    a.messengerBubbleStyle === b.messengerBubbleStyle &&
    a.mergeConsecutiveAvatarGroup === b.mergeConsecutiveAvatarGroup &&
    a.avatarClusterSelf === b.avatarClusterSelf &&
    a.avatarClusterOther === b.avatarClusterOther &&
    wechatBubbleSideFontsEqual(a.selfFont, b.selfFont) &&
    wechatBubbleSideFontsEqual(a.otherFont, b.otherFont)
  )
}

/** 气泡外观模版指纹：切换 wechat / telegram / imessage 等时用于强制消息行重绘 */
export function wechatBubbleSkinKey(bubble: WeChatBubbleTheme): string {
  return [
    bubble.messengerBubbleStyle ?? bubble.bubbleTailStyle ?? 'lumi',
    bubble.bubbleTailStyle ?? '',
    bubble.showAvatar ? 1 : 0,
    bubble.showAvatarSelf === false ? 0 : bubble.showAvatarSelf === true ? 1 : 'd',
    bubble.showAvatarOther === false ? 0 : bubble.showAvatarOther === true ? 1 : 'd',
    bubble.showBubbleTail ? 1 : 0,
    bubble.showBubbleTailSelf === false ? 0 : bubble.showBubbleTailSelf === true ? 1 : 'd',
    bubble.showBubbleTailOther === false ? 0 : bubble.showBubbleTailOther === true ? 1 : 'd',
    bubble.glassBubbleStyleSelf === false ? 0 : bubble.glassBubbleStyleSelf === true ? 1 : 'd',
    bubble.glassBubbleStyleOther === false ? 0 : bubble.glassBubbleStyleOther === true ? 1 : 'd',
    bubble.mergeConsecutiveAvatarGroup ? 1 : 0,
    bubble.avatarClusterSelf ?? '',
    bubble.avatarClusterOther ?? '',
    bubble.selfBubbleRadiusPx,
    bubble.otherBubbleRadiusPx,
    bubble.avatarRadiusPx,
    bubble.selfAvatarRadiusPx ?? '',
    bubble.otherAvatarRadiusPx ?? '',
    bubble.selfAvatarSizePx ?? '',
    bubble.otherAvatarSizePx ?? '',
    bubble.selfFontSizePx ?? '',
    bubble.otherFontSizePx ?? '',
    bubble.selfBubbleScalePct ?? '',
    bubble.otherBubbleScalePct ?? '',
    bubble.selfBubbleMaxWidthPct ?? '',
    bubble.otherBubbleMaxWidthPct ?? '',
    bubble.selfBubbleMaxHeightPx ?? '',
    bubble.otherBubbleMaxHeightPx ?? '',
    bubble.selfBubbleBg,
    bubble.otherBubbleBg,
    bubble.selfFont?.id ?? '',
    bubble.otherFont?.id ?? '',
  ].join('|')
}

export type WeChatTabBarItem = {
  id: WeChatTabId
  label: string
  en: string
  /**
   * 自定义图标（URL 或 dataURL）。为空则使用内置线性图标
   * - 推荐裁剪为 1:1
   */
  iconUrl: string
  /** 单按钮字样颜色覆盖（空字符串代表使用全局设置） */
  labelActiveColor: string
  labelInactiveColor: string
}

/**
 * 微信应用主题（核心：全部映射为 --wx-* CSS 变量）
 * - 仅影响 wechat 应用内部，不影响桌面/其它应用
 */
export type WeChatTheme = {
  /** 全局（wechat app 内） */
  primary: string
  background: string
  surface: string
  text: string
  textMuted: string
  border: string
  shadow: string
  /**
   * 微信字体覆盖（空字符串代表“跟随全局字体”）
   * - 最终会映射到 CSS 变量 --wx-font
   * - 产品默认空字符串；历史系统 UI 栈见 DEFAULT_WECHAT_UI_FONT_FAMILY
   */
  fontFamily: string
  /**
   * 数字/时间字体覆盖（空字符串代表“跟随微信字体/全局字体”）
   * - 最终会映射到 CSS 变量 --wx-num-font
   */
  numberFontFamily: string
  fontSizeBasePx: number
  radiusPx: number

  /** 导航栏（Tab Bar） */
  tabBarBg: string
  /** 导航栏整体背景（支持纯色/渐变/图片） */
  tabBarStyle: WxFillStyle
  tabBarActive: string
  tabBarInactive: string
  /** 导航栏字样颜色（全局，优先级低于单按钮覆盖） */
  tabBarLabelActive: string
  tabBarLabelInactive: string
  /** 导航栏按钮（可排序 + 可自定义图标） */
  tabBarItems: WeChatTabBarItem[]

  /** 聊天页 */
  chatInputBg: string
  chatInputBorder: string
  /** 聊天室默认背景（无单会话自定义壁纸时使用；不影响 Tab 页与底部导航底图） */
  chatRoomDefaultBg: WeChatChatRoomBg
  /** 聊天气泡：全局 + 按角色覆盖（角色先做示例，后续可扩展真实会话） */
  bubbleGlobal: WeChatBubbleTheme
  bubbleByRole: Record<string, WeChatBubbleTheme>
  selfBubbleText: string
  otherBubbleText: string
  timestampStyle: WeChatTimestampStyle
  timestampText: string

  /** 非聊天页背景（全局 + 单页覆盖；单页优先） */
  pageBgGlobal: WxFillStyle
  pageBgByTab: Partial<Record<WeChatTabId, WxFillStyle>>

  /** 标题栏（各页面独立） */
  headerByTab: Partial<Record<WeChatTabId, WxFillStyle>>

  /** 会话卡片样式（信息页列表项背景） */
  conversationCard: WxFillStyle

  /**
   * 气泡包 / 高级美化：聊天页皮肤 CSS 变量覆盖
   * 键为 `--wx-chat-*` / `--wx-special-*`
   */
  chatSkinOverrides?: Record<string, string>
  /** 气泡包可选：仅作用于 `[data-wx-chat-skin-scope]` 的 CSS */
  chatSkinScopedCss?: string
  /**
   * 皮肤引擎：structured=内置特殊消息皮；css=纯 CSS（结构壳 + scopedCss）
   */
  chatSkinEngine?: 'structured' | 'css'
  /**
   * 头像框 / 角标（assetId 指向 phoneKv 侧存，不把 dataUrl 写入 customization JSON）
   */
  avatarChrome?: WeChatAvatarChrome
  /**
   * 文字气泡四边贴纸（外观工坊导出；按侧存储，含 imageDataUrl）
   */
  bubbleEdgeStickers?: {
    self: BubbleEdgeSticker[]
    other: BubbleEdgeSticker[]
  }
  /**
   * 文字气泡九宫格拉伸框（外观工坊；null = 该侧未启用）
   */
  bubbleFrames?: {
    self: BubbleFrame | null
    other: BubbleFrame | null
  }
  /**
   * 头像装饰贴纸（外观工坊；盖在头像上，可含 GIF）
   */
  avatarStickers?: {
    self: AvatarSticker[]
    other: AvatarSticker[]
  }
  /**
   * 气泡外侧角标（外观工坊；自定义装饰文案）
   */
  bubbleBadges?: {
    self: BubbleBadge | null
    other: BubbleBadge | null
  }
}

/** 悬浮球可直达的微信内页面 */
export type WeChatShortcutPageId =
  | 'tab-messages'
  | 'tab-contacts'
  | 'tab-dates'
  | 'tab-discover'
  | 'tab-profile'
  | 'new-friends-persona'
  | 'memory-manage'
  | 'favorites'
  | 'album'
  | 'sticker-center'
  | 'add-friend'
  | 'contacts-group-chats'
  | 'wallet-cards'
  | 'player-identities'
  | 'switch-account'

/** 桌面悬浮球：一条可跳转快捷项（桌面应用或微信内页面） */
export type FloatingShortcutItem = {
  /** 稳定键，用于列表增删排序 */
  id: string
  /** 打开桌面应用；与 wechatPage 二选一 */
  appId?: AppSlot['id']
  /** 打开微信内具体页面（如聊天 Tab、人设生成） */
  wechatPage?: WeChatShortcutPageId
}

/** 桌面悬浮球（外观里开关；可自定义跳转应用） */
export type FloatingShortcutBall = {
  enabled: boolean
  /** 展开后展示的快捷项，顺序即菜单顺序 */
  shortcuts: FloatingShortcutItem[]
}

/** 布局与系统 UI（持久化到 IndexedDB `phoneKv`，玩家可切换） */
export type UiPreferences = {
  /** 应用内顶部状态栏（时间、信号、电量），与系统状态栏无关 */
  showStatusBar: boolean
  /** 全屏：内容占满视口；关闭则为居中「小窗」预览 */
  fullScreen: boolean
  /** 显示圆角手机外壳与投影；关闭为无框贴边布局 */
  showDeviceFrame: boolean
  /** 关闭页面切换动画（PPT 式切换，减少 iOS Safari 闪屏概率） */
  disablePageTransitions: boolean
  /** 启动时播放开屏动画（LUMI Splash） */
  enableSplashScreen: boolean
  /** 键盘抬升调试面板（桌面与聊天页） */
  keyboardDebugEnabled: boolean
  /** 仅保留兼容字段，不再用于抬升逻辑 */
  keyboardDebugSimulateOpen: boolean
  /** 聊天输入栏抬升补偿（px，允许负值微调贴边） */
  keyboardDebugInsetPx: number
  /** 桌面悬浮球：开关与自定义跳转应用 */
  floatingShortcutBall: FloatingShortcutBall
}

/** 由「人设生成联系人」写入，展示在微信通讯录（与内置示例联系人合并） */
export type WeChatPersonaContact = {
  /** 稳定键，一般为 persona-${characterId} */
  id: string
  characterId: string
  /** 通讯录展示名：优先微信昵称 */
  remarkName: string
  avatarUrl?: string
  isStarred?: boolean
}

/** 全局点击爆炸 / 滑动拖尾（`GlobalGestureEffects`） */
export type GestureEffectsSettings = {
  clickEnabled: boolean
  trailEnabled: boolean
  /** 点击粒子三色（深 / 中 / 浅灰） */
  burstColorDark: string
  burstColorMid: string
  burstColorLight: string
  trailColor: string
  /** 附加 CSS，作用于 `[data-global-gesture-effects]` 内 */
  customCss: string
}

export const DEFAULT_GESTURE_EFFECTS: GestureEffectsSettings = {
  clickEnabled: true,
  trailEnabled: true,
  burstColorDark: '#333333',
  burstColorMid: '#666666',
  burstColorLight: '#999999',
  trailColor: '#666666',
  customCss: '',
}

export function normalizeGestureEffects(raw: unknown): GestureEffectsSettings {
  const d = DEFAULT_GESTURE_EFFECTS
  if (!raw || typeof raw !== 'object') return { ...d }
  const o = raw as Record<string, unknown>
  const pickHex = (v: unknown, fallback: string) => {
    if (typeof v !== 'string') return fallback
    const s = v.trim()
    if (/^#[0-9A-Fa-f]{6}$/i.test(s)) return s
    if (/^#[0-9A-Fa-f]{3}$/i.test(s)) {
      const r = s[1]
      const g = s[2]
      const b = s[3]
      return `#${r}${r}${g}${g}${b}${b}`
    }
    return fallback
  }
  return {
    clickEnabled: typeof o.clickEnabled === 'boolean' ? o.clickEnabled : d.clickEnabled,
    trailEnabled: typeof o.trailEnabled === 'boolean' ? o.trailEnabled : d.trailEnabled,
    burstColorDark: pickHex(o.burstColorDark, d.burstColorDark),
    burstColorMid: pickHex(o.burstColorMid, d.burstColorMid),
    burstColorLight: pickHex(o.burstColorLight, d.burstColorLight),
    trailColor: pickHex(o.trailColor, d.trailColor),
    customCss: typeof o.customCss === 'string' ? o.customCss : d.customCss,
  }
}

export type CustomizationState = {
  theme: PhoneTheme
  /** 微信资料镜像（进入微信时由当前账号同步；聊天/「我」页用，勿与桌面个人名片混用） */
  profile: Profile
  /** 主屏桌面个人名片（独立编辑与展示，不受微信账号切换影响） */
  personalCardProfile: Profile
  /** 个人名片上半区背景图（规范路径或 data URL） */
  personalCardBackgroundUrl: string
  /** 个人名片下半样式：渐隐 / 白底色 / 文字色 / 自定义字体 */
  personalCardStyle: PersonalCardStyle
  music: MusicInfo
  apps: AppSlot[]
  desktopLayout: Array<AppSlot['id'] | null>
  /** 主屏第二页桌面图标（与第一页分离，避免挤占 widget 区） */
  desktopLayoutPage2: Array<AppSlot['id'] | null>
  ui: UiPreferences
  appPageStyles: Record<AppSlot['id'], AppPageStyle>
  dockStyle: DockStyle
  wechatTheme: WeChatTheme
  /** 人设同步到通讯录的条目 */
  wechatPersonaContacts: WeChatPersonaContact[]
  customCss: string
  gestureEffects: GestureEffectsSettings
}

/** 存库用规范路径；展示时用 {@link resolvePublicImageUrl} */
export const DEFAULT_WALLPAPER_PATH = '/image/手机壁纸1.png'
export const DEFAULT_WALLPAPER_URL = publicAssetUrl(DEFAULT_WALLPAPER_PATH)
/** 主屏桌面图标格数量（4×4 桌面区内的 4×2 图标带） */
export const DESKTOP_LAYOUT_SLOT_COUNT = 8
/** 主屏第二页图标格数量 */
export const DESKTOP_PAGE2_SLOT_COUNT = 8
/** 不参与第一页桌面自动填槽的应用（固定落在第二页） */
export const DESKTOP_PAGE2_APP_IDS = [] as const satisfies ReadonlyArray<AppSlot['id']>

/** 微信「信息」列表与聊天会话页默认背景图（放在 `image/`，经 {@link resolvePublicImageUrl} 解析） */
export const DEFAULT_WECHAT_CHAT_WALLPAPER_URL = publicAssetUrl(DEFAULT_WECHAT_CHAT_WALLPAPER_PATH)

/** 个人名片默认头像规范路径（写入 localStorage / 人设包用，展示时请 {@link resolvePublicImageUrl}） */
export const DEFAULT_PUBLIC_AVATAR_PATH = '/image/个人名片默认头像1.png'
/** @deprecated 优先存 {@link DEFAULT_PUBLIC_AVATAR_PATH}；展示用 resolvePublicImageUrl */
export const DEFAULT_PUBLIC_AVATAR_URL = publicAssetUrl(DEFAULT_PUBLIC_AVATAR_PATH)

/** 个人名片页上半身背景图（存库用规范路径） */
export const DEFAULT_PERSONAL_CARD_BG_PATH = '/image/个人名片背景图1.png'
export const DEFAULT_PERSONAL_CARD_BG_URL = publicAssetUrl(DEFAULT_PERSONAL_CARD_BG_PATH)

/** 个人名片下半与文字样式 */
export type PersonalCardStyle = {
  /** 是否启用底部渐隐毛玻璃 */
  fadeEnabled: boolean
  /** 渐隐范围 0–100：只控制渐变带高度（越大渐变区越高） */
  fadeAmount: number
  /** 渐隐程度 0–100：只控制渐变带内过渡颗粒度（越大落差越陡） */
  fadeIntensity: number
  /** 下半白底色；空字符串表示跟随主题 surface */
  bottomColor: string
  /** 昵称颜色；空 = 主题 text */
  titleColor: string
  /** 签名颜色；空 = 主题 textMuted */
  signatureColor: string
  /** 日期颜色；空 = 主题 textMuted */
  dateColor: string
  /** 自定义字体 data URL */
  customFontDataUrl: string
  /** 自定义字体文件名（展示用） */
  customFontFileName: string
  /** FontFace 族名（有自定义字体时生成） */
  customFontFamily: string
}

/** @deprecated 兼容旧字段名，等同 PersonalCardStyle 的渐隐子集 */
export type PersonalCardBottomFade = Pick<
  PersonalCardStyle,
  'fadeEnabled' | 'fadeAmount' | 'fadeIntensity'
> & {
  enabled?: boolean
  amount?: number
  intensity?: number
}

export const DEFAULT_PERSONAL_CARD_STYLE: PersonalCardStyle = {
  fadeEnabled: true,
  fadeAmount: 55,
  fadeIntensity: 75,
  bottomColor: '',
  titleColor: '',
  signatureColor: '',
  dateColor: '',
  customFontDataUrl: '',
  customFontFileName: '',
  customFontFamily: '',
}

/** @deprecated 使用 DEFAULT_PERSONAL_CARD_STYLE */
export const DEFAULT_PERSONAL_CARD_BOTTOM_FADE = {
  enabled: true,
  amount: 55,
  intensity: 75,
} as const

function clampFadePct(n: unknown, fallback: number): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(100, Math.round(n)))
}

function optionalHexColor(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback
  const s = raw.trim()
  if (!s) return ''
  if (/^#[0-9A-Fa-f]{6}$/i.test(s)) return s
  if (/^#[0-9A-Fa-f]{3}$/i.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`
  }
  return fallback
}

export function newPersonalCardFontFamily(): string {
  return `PersonalCardFont-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function normalizePersonalCardStyle(raw: unknown, legacyFade?: unknown): PersonalCardStyle {
  const d = DEFAULT_PERSONAL_CARD_STYLE
  const primary =
    raw && typeof raw === 'object'
      ? (raw as Record<string, unknown>)
      : legacyFade && typeof legacyFade === 'object'
        ? (legacyFade as Record<string, unknown>)
        : null
  if (!primary) return { ...d }

  // 兼容旧 personalCardBottomFade: enabled/amount/intensity
  const fadeEnabled =
    typeof primary.fadeEnabled === 'boolean'
      ? primary.fadeEnabled
      : typeof primary.enabled === 'boolean'
        ? primary.enabled
        : d.fadeEnabled
  const fadeAmount = clampFadePct(
    primary.fadeAmount ?? primary.amount,
    d.fadeAmount,
  )
  const fadeIntensity = clampFadePct(
    primary.fadeIntensity ?? primary.intensity,
    d.fadeIntensity,
  )
  const customFontDataUrl =
    typeof primary.customFontDataUrl === 'string' ? primary.customFontDataUrl.trim() : ''
  const customFontFileName =
    typeof primary.customFontFileName === 'string' ? primary.customFontFileName.trim() : ''
  let customFontFamily =
    typeof primary.customFontFamily === 'string' ? primary.customFontFamily.trim() : ''
  if (customFontDataUrl && !customFontFamily) {
    customFontFamily = newPersonalCardFontFamily()
  }

  return {
    fadeEnabled,
    fadeAmount,
    fadeIntensity,
    bottomColor: optionalHexColor(primary.bottomColor, d.bottomColor),
    titleColor: optionalHexColor(primary.titleColor, d.titleColor),
    signatureColor: optionalHexColor(primary.signatureColor, d.signatureColor),
    dateColor: optionalHexColor(primary.dateColor, d.dateColor),
    customFontDataUrl,
    customFontFileName: customFontDataUrl ? customFontFileName || '自定义字体' : '',
    customFontFamily: customFontDataUrl ? customFontFamily : '',
  }
}

/** @deprecated */
export function normalizePersonalCardBottomFade(raw: unknown): PersonalCardStyle {
  return normalizePersonalCardStyle(raw)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function mixSurface(color: string, alpha01: number): string {
  const pct = Math.max(0, Math.min(100, Math.round(alpha01 * 100)))
  if (pct >= 100) return color
  if (pct <= 0) return 'transparent'
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`
}

/**
 * 底部渐隐样式：
 * - 范围 fadeAmount：只决定渐变带高度（越大渐变区越高）
 * - 程度 fadeIntensity：只决定该带内透明度曲线陡峭程度（颗粒度）
 * - 底边恒定为完全透明，禁止硬底边
 */
export function personalCardBottomFadeCss(
  surface: string,
  border: string,
  style: PersonalCardStyle,
): {
  fill: { background: string; backdropFilter?: string; WebkitBackdropFilter?: string; maskImage?: string; WebkitMaskImage?: string }
  edge: { borderLeft: string; borderRight: string; borderBottom?: string; maskImage?: string; WebkitMaskImage?: string }
} {
  const fillColor = style.bottomColor.trim() || surface
  if (!style.fadeEnabled) {
    return {
      fill: { background: fillColor },
      edge: {
        borderLeft: `1px solid ${border}`,
        borderRight: `1px solid ${border}`,
        borderBottom: `1px solid ${border}`,
      },
    }
  }

  const rangeT = style.fadeAmount / 100
  const grainT = style.fadeIntensity / 100

  // 范围：仅改渐变带高度；终点永远在 100% 且透明
  const fadeZone = 14 + rangeT * 58
  const solidEnd = Math.max(8, Math.round(100 - fadeZone))
  const p1 = Math.round(solidEnd + fadeZone * 0.28)
  const p2 = Math.round(solidEnd + fadeZone * 0.55)
  const p3 = Math.round(solidEnd + fadeZone * 0.78)

  // 程度：带内曲线颗粒度（低=细腻缓降，高=带内陡降）；底端永远 0
  const a1 = lerp(0.92, 0.42, grainT)
  const a2 = lerp(0.72, 0.16, grainT)
  const a3 = lerp(0.38, 0.04, grainT)

  const bg = [
    `${fillColor} 0%`,
    `${fillColor} ${solidEnd}%`,
    `${mixSurface(fillColor, a1)} ${p1}%`,
    `${mixSurface(fillColor, a2)} ${p2}%`,
    `${mixSurface(fillColor, a3)} ${p3}%`,
    `transparent 100%`,
  ].join(', ')

  const mask = [
    `#000 0%`,
    `#000 ${solidEnd}%`,
    `rgba(0,0,0,${a1.toFixed(3)}) ${p1}%`,
    `rgba(0,0,0,${a2.toFixed(3)}) ${p2}%`,
    `rgba(0,0,0,${Math.max(0.02, a3).toFixed(3)}) ${p3}%`,
    `transparent 100%`,
  ].join(', ')

  const edgeMask = [
    `#000 0%`,
    `#000 ${Math.max(0, solidEnd - 2)}%`,
    `rgba(0,0,0,${Math.min(1, a1 + 0.08).toFixed(3)}) ${p1}%`,
    `rgba(0,0,0,${a2.toFixed(3)}) ${p2}%`,
    `transparent 100%`,
  ].join(', ')

  const blurPx = Math.round(10 + grainT * 10)

  return {
    fill: {
      background: `linear-gradient(to bottom, ${bg})`,
      backdropFilter: `blur(${blurPx}px) saturate(1.15)`,
      WebkitBackdropFilter: `blur(${blurPx}px) saturate(1.15)`,
      maskImage: `linear-gradient(to bottom, ${mask})`,
      WebkitMaskImage: `linear-gradient(to bottom, ${mask})`,
    },
    edge: {
      borderLeft: `1px solid ${border}`,
      borderRight: `1px solid ${border}`,
      maskImage: `linear-gradient(to bottom, ${edgeMask})`,
      WebkitMaskImage: `linear-gradient(to bottom, ${edgeMask})`,
    },
  }
}

/** 微信各 Tab 未单独覆盖时使用的默认页背景（Lumi 机 Paper） */
export const DEFAULT_WECHAT_TAB_PAGE_BG: WxFillStyle = {
  mode: 'solid',
  solidColor: '#F7F6F4',
  gradientFrom: '#F7F6F4',
  gradientTo: '#FFFFFF',
  gradientAngle: 180,
  gradientNaturalness: 50,
  imageUrl: '',
  layerOpacity: 100,
  glassEnabled: false,
  glassOpacity: 0,
  blurPx: 0,
}

/**
 * 纸墨柔光 · 仅聊天页顶栏/输入栏 CSS 覆写（不进 Tab 壳色）
 * 与壳 Paper / Ink / Border 同系，进出聊天不跳色。
 */
export const LUMI_PAPER_CHAT_SKIN_OVERRIDES: Record<string, string> = {
  '--wx-chat-header-bg': 'rgba(247, 246, 244, 0.88)',
  '--wx-chat-header-text': '#101012',
  '--wx-chat-header-muted': 'rgba(139, 139, 143, 0.9)',
  '--wx-chat-header-border': 'rgba(230, 228, 224, 0.7)',
  '--wx-chat-header-btn': '#8B8B8F',
  '--wx-chat-input-bar-bg': 'rgba(247, 246, 244, 0.55)',
  '--wx-chat-input-bar-border': 'transparent',
  '--wx-chat-input-shell-bg': 'rgba(255, 255, 255, 0.92)',
  '--wx-chat-input-shell-border': 'rgba(230, 228, 224, 0.85)',
  '--wx-chat-input-shell-radius': '20px',
  '--wx-chat-input-btn-color': '#8B8B8F',
  '--wx-chat-input-text-color': '#101012',
  '--wx-chat-input-placeholder': 'rgba(139, 139, 143, 0.55)',
}

/** @deprecated 请用 LUMI_PAPER_CHAT_SKIN_OVERRIDES */
export const RETRO_GRADIENT_CHAT_SKIN_OVERRIDES = LUMI_PAPER_CHAT_SKIN_OVERRIDES

/** @deprecated 请用 LUMI_PAPER_CHAT_SKIN_OVERRIDES */
export const CARAMEL_PUFF_CHAT_SKIN_OVERRIDES = LUMI_PAPER_CHAT_SKIN_OVERRIDES

/** @deprecated 请用 LUMI_PAPER_CHAT_SKIN_OVERRIDES */
export const SHENGJING_SNOW_CHAT_SKIN_OVERRIDES = LUMI_PAPER_CHAT_SKIN_OVERRIDES

export const DEFAULT_APP_PAGE_STYLE: AppPageStyle = {
  headerBg: '#ffffff',
  headerBgImageUrl: '',
  headerText: '#1c1c1e',
  pageBg: '#f2f2f4',
  pageBgImageUrl: '',
  cardBg: '#ffffff',
  cardBgImageUrl: '',
  fontFamily:
    '"Cormorant Garamond", "Noto Serif SC", "STKaiti", "KaiTi", "Songti SC", "STSong", "Times New Roman", serif',
}

/** 主屏桌面个人名片默认资料 */
export const DEFAULT_PERSONAL_CARD_PROFILE: Profile = {
  displayName: '未命名',
  signature: '心臟跳動的頻率是多少...₊⁺☆ *',
  avatarEmoji: '✦',
  avatarImageUrl: DEFAULT_PUBLIC_AVATAR_PATH,
}

/** 微信资料镜像默认值（实际展示以微信账号 bundle 为准） */
export const DEFAULT_WECHAT_MIRROR_PROFILE: Profile = {
  displayName: '未命名',
  signature: '',
  avatarEmoji: '微',
  avatarImageUrl: DEFAULT_PUBLIC_AVATAR_PATH,
}

export const DEFAULT_CUSTOMIZATION: CustomizationState = {
  theme: {
    background: '#f2f2f4',
    wallpaperUrl: DEFAULT_WALLPAPER_PATH,
    wallpaperFit: 'cover',
    surface: '#ffffff',
    surfaceMuted: '#fafafa',
    text: '#1c1c1e',
    textMuted: '#8e8e93',
    appLabelColor: '#1c1c1e',
    accent: '#d4380d',
    border: 'rgba(0, 0, 0, 0.06)',
    shadow: '0 10px 40px rgba(0, 0, 0, 0.06)',
    radiusLg: '28px',
    radiusMd: '18px',
    radiusSm: '14px',
    // 默认：艺术衬线（中文优先宋楷系统字体，避免外链未就绪时掉进黑体）
    fontFamily:
      '"Cormorant Garamond", "Noto Serif SC", "STKaiti", "KaiTi", "Songti SC", "STSong", "Times New Roman", serif',
  },
  profile: { ...DEFAULT_WECHAT_MIRROR_PROFILE },
  personalCardProfile: { ...DEFAULT_PERSONAL_CARD_PROFILE },
  personalCardBackgroundUrl: DEFAULT_PERSONAL_CARD_BG_PATH,
  personalCardStyle: { ...DEFAULT_PERSONAL_CARD_STYLE },
  music: {
    trackTitle: '静候播放',
    artistName: '本地音乐',
    coverTint: '#dfe3ea',
    currentArtworkUrl: '',
    playingTrackId: '',
    playingAudioUrl: '',
    playingSource: 'library',
    playMode: 'list-loop',
    library: [],
  },
  apps: [
    { id: 'wechat', label: '微信', iconImageUrl: '', iconRadius: 18 },
    { id: 'takeout', label: '外卖', iconImageUrl: '', iconRadius: 18 },
    { id: 'api', label: 'API设置', iconImageUrl: '', iconRadius: 18 },
    { id: 'lumiMeet', label: '遇见', iconImageUrl: '', iconRadius: 18 },
    { id: 'voiceprint', label: '声纹档案', iconImageUrl: '', iconRadius: 18 },
    { id: 'dataArchive', label: '数据中心', iconImageUrl: '', iconRadius: 18 },
    { id: 'loreArchive', label: '档案室', iconImageUrl: '', iconRadius: 18 },
    { id: 'recycleBin', label: '回收站', iconImageUrl: '', iconRadius: 18 },
    { id: 'backgroundNotify', label: '后台通知', iconImageUrl: '', iconRadius: 18 },
    { id: 'sandbox', label: '幻境引擎', iconImageUrl: '', iconRadius: 18 },
    { id: 'appearance', label: '外观', iconImageUrl: '', iconRadius: 18 },
    { id: 'evolution', label: '系统演进录', iconImageUrl: '', iconRadius: 18 },
    { id: 'coupleSpace', label: '情侣空间', iconImageUrl: '', iconRadius: 18 },
    { id: 'thinkingChain', label: '文心', iconImageUrl: '', iconRadius: 18 },
    { id: 'langStudy', label: '外语', iconImageUrl: '', iconRadius: 18 },
  ],
  desktopLayout: [
    'voiceprint',
    'dataArchive',
    'appearance',
    'langStudy',
    'sandbox',
    'evolution',
    'coupleSpace',
  ],
  /** 旧工具页图标槽位（已取消独立工具页，保留字段兼容存档） */
  desktopLayoutPage2: [null, null, null, null, null, null, null, null],
  ui: {
    showStatusBar: true,
    fullScreen: false,
    showDeviceFrame: true,
    disablePageTransitions: false,
    enableSplashScreen: true,
    keyboardDebugEnabled: false,
    keyboardDebugSimulateOpen: false,
    keyboardDebugInsetPx: 0,
    floatingShortcutBall: {
      enabled: false,
      shortcuts: [
        { id: 'fs-wechat', appId: 'wechat' },
        { id: 'fs-appearance', appId: 'appearance' },
        { id: 'fs-api', appId: 'api' },
        { id: 'fs-loreArchive', appId: 'loreArchive' },
      ],
    },
  },
  appPageStyles: {
    wechat: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#F7F6F4',
      /** 不再默认挂聊天壁纸作 Tab 页底图 */
      pageBgImageUrl: '',
      /** 空 = 跟随全局 / 微信主题字 */
      fontFamily: '',
    },
    takeout: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#FFFFFF',
      headerBg: '#FFFFFF',
      cardBg: '#F9FAFB',
      fontFamily: '"Inter", "Noto Serif SC", system-ui, -apple-system, sans-serif',
    },
    weibo: { ...DEFAULT_APP_PAGE_STYLE },
    lumiMeet: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#f7f6f3',
      headerBg: 'rgba(255,255,255,0.92)',
      cardBg: '#ffffff',
      fontFamily:
        '"Inter", "Noto Sans SC", system-ui, -apple-system, "PingFang SC", sans-serif',
    },
    api: { ...DEFAULT_APP_PAGE_STYLE },
    voiceprint: { ...DEFAULT_APP_PAGE_STYLE, pageBg: '#ffffff' },
    dataArchive: { ...DEFAULT_APP_PAGE_STYLE, pageBg: '#f3efea' },
    loreArchive: { ...DEFAULT_APP_PAGE_STYLE, pageBg: '#fafafa' },
    recycleBin: { ...DEFAULT_APP_PAGE_STYLE, pageBg: '#f4f4f5' },
    backgroundNotify: { ...DEFAULT_APP_PAGE_STYLE, pageBg: '#f2f2f4' },
    sandbox: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#fafafa',
      headerBg: 'rgba(255,255,255,0.94)',
      cardBg: '#ffffff',
      fontFamily:
        '"Cormorant Garamond", "Noto Serif SC", "STSong", "Songti SC", serif',
    },
    /** 「外观与文案」页本身底图：与微信默认聊天壁纸一致，避免与微信 Tab 纯色底冲突观感 */
    appearance: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#F5F6F8',
      pageBgImageUrl: DEFAULT_WECHAT_CHAT_WALLPAPER_PATH,
    },
    evolution: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#F9FAFB',
      headerBg: 'rgba(249,250,251,0.92)',
      cardBg: '#ffffff',
      fontFamily:
        '"Inter", "Noto Sans SC", system-ui, -apple-system, "PingFang SC", sans-serif',
    },
    coupleSpace: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#f7f1ea',
      headerBg: 'rgba(250,246,241,0.94)',
      cardBg: 'rgba(255,252,248,0.92)',
      fontFamily:
        '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", system-ui, sans-serif',
    },
    thinkingChain: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#FAF6EF',
      headerBg: 'rgba(250,246,239,0.94)',
      cardBg: '#ffffff',
      fontFamily:
        '"Cormorant Garamond", "Noto Serif SC", "STSong", "Songti SC", serif',
    },
    langStudy: {
      ...DEFAULT_APP_PAGE_STYLE,
      pageBg: '#F4F7F5',
      headerBg: 'rgba(244,247,245,0.94)',
      cardBg: '#ffffff',
      fontFamily:
        '"Inter", "Noto Sans SC", system-ui, -apple-system, "PingFang SC", sans-serif',
    },
  },
  dockStyle: {
    fillMode: 'theme',
    dockSolidColor: '#ffffff',
    gradientFrom: '#f8f6ff',
    gradientTo: '#e8e4f0',
    gradientFromStop: 0,
    gradientToStop: 100,
    gradientNaturalness: 50,
    gradientAngle: 135,
    bgImageUrl: '',
    glass: true,
    blur: 12,
  },
  wechatTheme: {
    // Lumi 机 Paper / Ink：Tab 壳色；聊天室气泡用同系「纸墨柔光」
    primary: '#101012',
    background: '#F7F6F4',
    surface: '#FFFFFF',
    text: '#101012',
    textMuted: '#8B8B8F',
    border: '#E6E4E0',
    shadow: '0 10px 30px rgba(16, 16, 18, 0.06)',
    // 默认：空 = 跟随手机全局字体
    fontFamily: '',
    // 默认：跟随微信字体 / 全局字体
    numberFontFamily: '',
    fontSizeBasePx: 15,
    radiusPx: 16,

    tabBarBg: 'rgba(247, 246, 244, 0.55)',
    tabBarStyle: {
      mode: 'solid',
      solidColor: 'rgba(247, 246, 244, 0.55)',
      gradientFrom: '#F7F6F4',
      gradientTo: '#FFFFFF',
      gradientAngle: 180,
      gradientNaturalness: 50,
      imageUrl: '',
      layerOpacity: 100,
      glassEnabled: true,
      glassOpacity: 55,
      blurPx: 24,
    },
    tabBarActive: '#101012',
    tabBarInactive: '#8B8B8F',
    tabBarLabelActive: '#101012',
    tabBarLabelInactive: '#8B8B8F',
    tabBarItems: [
      { id: 'messages', label: '聊天', en: 'Chats', iconUrl: '', labelActiveColor: '', labelInactiveColor: '' },
      { id: 'contacts', label: '通讯录', en: 'Contacts', iconUrl: '', labelActiveColor: '', labelInactiveColor: '' },
      { id: 'dates', label: '约会', en: 'Dates', iconUrl: '', labelActiveColor: '', labelInactiveColor: '' },
      { id: 'discover', label: '发现', en: 'Discover', iconUrl: '', labelActiveColor: '', labelInactiveColor: '' },
      { id: 'profile', label: '我', en: 'Me', iconUrl: '', labelActiveColor: '', labelInactiveColor: '' },
    ],

    /** 聊天输入栏底（仅聊天页） */
    chatInputBg: 'rgba(247, 246, 244, 0.55)',
    chatInputBorder: 'transparent',
    chatRoomDefaultBg: { ...DEFAULT_WECHAT_CHAT_ROOM_BG },
    selfBubbleText: LUMI_PAPER_CHAT_PALETTE.ink,
    otherBubbleText: LUMI_PAPER_CHAT_PALETTE.ink,
    bubbleGlobal: {
      /** 暖石灰：己方，贴合纸感 */
      selfBubbleBg: LUMI_PAPER_CHAT_PALETTE.stone,
      /** 纯白：对方 */
      otherBubbleBg: LUMI_PAPER_CHAT_PALETTE.sheet,
      selfBubbleRadiusPx: 20,
      otherBubbleRadiusPx: 20,
      showAvatar: true,
      avatarRadiusPx: 12,
      showBubbleTail: false,
      mergeConsecutiveAvatarGroup: true,
    },
    /** 与 bubbleGlobal 相同的角色不要写死在此，否则聊天页会优先读快照导致改全局颜色不生效 */
    bubbleByRole: {},
    timestampStyle: 'subtle',
    timestampText: 'rgba(139, 139, 143, 0.55)',

    /** 全局页背景：各 Tab 无单页覆盖时均用此（通讯录 / 约会 / 发现 / 我等与信息一致） */
    pageBgGlobal: { ...DEFAULT_WECHAT_TAB_PAGE_BG },
    pageBgByTab: {},
    headerByTab: {},
    conversationCard: {
      mode: 'solid',
      solidColor: '#FFFFFF',
      gradientFrom: '#FFFFFF',
      gradientTo: '#F3F4F6',
      gradientAngle: 135,
      gradientNaturalness: 50,
      imageUrl: '',
      layerOpacity: 100,
      glassEnabled: false,
      glassOpacity: 0,
      blurPx: 0,
    },
    chatSkinOverrides: { ...LUMI_PAPER_CHAT_SKIN_OVERRIDES },
    chatSkinScopedCss: '',
    chatSkinEngine: 'structured',
    avatarChrome: {
      selfFrameAssetId: null,
      otherFrameAssetId: null,
      selfBadge: null,
      otherBadge: null,
    },
    bubbleEdgeStickers: {
      self: [],
      other: [],
    },
    bubbleFrames: {
      self: null,
      other: null,
    },
    avatarStickers: {
      self: [],
      other: [],
    },
    bubbleBadges: {
      self: null,
      other: null,
    },
  },
  wechatPersonaContacts: [],
  customCss: '',
  gestureEffects: { ...DEFAULT_GESTURE_EFFECTS },
}
