import {
  IMESSAGE_BUBBLE_PRESET,
  LINE_BUBBLE_PRESET,
  MAGAZINE_BUBBLE_PRESET,
  PIXEL_BUBBLE_PRESET,
  RECEIPT_BUBBLE_PRESET,
  SEOUL_BUBBLE_PRESET,
  OTOME_BUBBLE_PRESET,
  VAPOR_BUBBLE_PRESET,
  NOKIA_LCD_BUBBLE_PRESET,
  WIN_XP_BUBBLE_PRESET,
  QQ_2008_BUBBLE_PRESET,
  Y2K_JELLY_BUBBLE_PRESET,
  TWITTER_X_BUBBLE_PRESET,
  WECHAT_APP_CLASSIC_BUBBLE_PRESET,
} from '../wechatBubblePresets'
import { LIQUID_GLASS_MINIMAL_BUBBLE_PACK } from './liquidGlassMinimalPack'
import { LUMI_BUBBLE_PACK_FORMAT, LUMI_BUBBLE_PACK_VERSION, type LumiWeChatBubblePack } from './types'

export function bubblePackFromPreset(
  preset: typeof WECHAT_APP_CLASSIC_BUBBLE_PRESET,
  author = 'Lumi',
): LumiWeChatBubblePack {
  return {
    format: LUMI_BUBBLE_PACK_FORMAT,
    version: LUMI_BUBBLE_PACK_VERSION,
    meta: {
      id: preset.id,
      name: preset.name,
      description: preset.description,
      author,
    },
    preset: {
      id: preset.id,
      name: preset.name,
      description: preset.description,
      bubble: { ...preset.bubble },
      selfBubbleText: preset.selfBubbleText,
      otherBubbleText: preset.otherBubbleText,
      chatRoomDefaultBg: preset.chatRoomDefaultBg,
      ...(preset.wechatThemePatch ? { wechatThemePatch: { ...preset.wechatThemePatch } } : {}),
      ...(preset.chatThemePatch ? { chatThemePatch: { ...preset.chatThemePatch } } : {}),
    },
  }
}

/** 官方样板：微信 App 经典绿 */
export const SAMPLE_WECHAT_CLASSIC_BUBBLE_PACK = bubblePackFromPreset(WECHAT_APP_CLASSIC_BUBBLE_PRESET)

/** 官方样板：iMessage */
export const SAMPLE_IMESSAGE_BUBBLE_PACK = bubblePackFromPreset(IMESSAGE_BUBBLE_PRESET)

/** 官方样板：Twitter / X */
export const SAMPLE_TWITTER_X_BUBBLE_PACK = bubblePackFromPreset(TWITTER_X_BUBBLE_PRESET)

/** 官方样板：LINE */
export const SAMPLE_LINE_BUBBLE_PACK = bubblePackFromPreset(LINE_BUBBLE_PRESET)

/** 官方样板：杂志风 */
export const SAMPLE_MAGAZINE_BUBBLE_PACK = bubblePackFromPreset(MAGAZINE_BUBBLE_PRESET)

/** 官方样板：复古像素 */
export const SAMPLE_PIXEL_BUBBLE_PACK = bubblePackFromPreset(PIXEL_BUBBLE_PRESET)

/** 官方样板：便利店小票 */
export const SAMPLE_RECEIPT_BUBBLE_PACK = bubblePackFromPreset(RECEIPT_BUBBLE_PRESET)

/** 官方样板：首尔极简 */
export const SAMPLE_SEOUL_BUBBLE_PACK = bubblePackFromPreset(SEOUL_BUBBLE_PRESET)

/** 官方样板：奶油玫瑰金 */
export const SAMPLE_OTOME_BUBBLE_PACK = bubblePackFromPreset(OTOME_BUBBLE_PRESET)

/** 官方样板：蒸汽波霓虹 */
export const SAMPLE_VAPOR_BUBBLE_PACK = bubblePackFromPreset(VAPOR_BUBBLE_PRESET)

/** 官方样板：诺基亚单色屏 */
export const SAMPLE_NOKIA_LCD_BUBBLE_PACK = bubblePackFromPreset(NOKIA_LCD_BUBBLE_PRESET)

/** 官方样板：Windows XP */
export const SAMPLE_WIN_XP_BUBBLE_PACK = bubblePackFromPreset(WIN_XP_BUBBLE_PRESET)

/** 官方样板：千禧年 QQ */
export const SAMPLE_QQ_2008_BUBBLE_PACK = bubblePackFromPreset(QQ_2008_BUBBLE_PRESET)

/** 官方样板：Y2K 果冻软糖 */
export const SAMPLE_Y2K_JELLY_BUBBLE_PACK = bubblePackFromPreset(Y2K_JELLY_BUBBLE_PRESET)

export const OFFICIAL_BUBBLE_PACK_SAMPLES: LumiWeChatBubblePack[] = [
  SAMPLE_WECHAT_CLASSIC_BUBBLE_PACK,
  SAMPLE_IMESSAGE_BUBBLE_PACK,
  SAMPLE_TWITTER_X_BUBBLE_PACK,
  SAMPLE_LINE_BUBBLE_PACK,
  SAMPLE_MAGAZINE_BUBBLE_PACK,
  SAMPLE_PIXEL_BUBBLE_PACK,
  SAMPLE_RECEIPT_BUBBLE_PACK,
  SAMPLE_SEOUL_BUBBLE_PACK,
  SAMPLE_OTOME_BUBBLE_PACK,
  SAMPLE_VAPOR_BUBBLE_PACK,
  SAMPLE_NOKIA_LCD_BUBBLE_PACK,
  SAMPLE_WIN_XP_BUBBLE_PACK,
  SAMPLE_QQ_2008_BUBBLE_PACK,
  SAMPLE_Y2K_JELLY_BUBBLE_PACK,
  LIQUID_GLASS_MINIMAL_BUBBLE_PACK,
]
