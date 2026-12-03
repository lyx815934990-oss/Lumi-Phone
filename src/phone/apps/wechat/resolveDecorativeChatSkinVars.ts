/**
 * 当前气泡主题对应的装饰 CssVars（含 --wx-special-* / --wx-pay-*）。
 * ChatRoom 与红包/转账独立页共用，避免支付页落在皮肤作用域外仍显示 Lumi 默认皮。
 */
import type { WeChatBubbleTheme, WeChatTheme } from '../../types'
import { isDessertMenuPresetActive, dessertMenuCssVars } from './wechatBubbleDessertMenuUi'
import { isMagazinePresetActive, magazineCssVars } from './wechatBubbleMagazineUi'
import { isMorandiFogPresetActive, morandiFogCssVars } from './wechatBubbleMorandiFogUi'
import { isNokiaLcdPresetActive, nokiaLcdCssVars } from './wechatBubbleNokiaLcdUi'
import { isOtomePresetActive, otomeCssVars } from './wechatBubbleOtomeUi'
import {
  isPixelPresetActive,
  pixelCssVars,
  PIXEL_PERIOD_MARK,
  type PixelPeriod,
} from './wechatBubblePixelUi'
import { isPopComicPresetActive, popComicCssVars } from './wechatBubblePopComicUi'
import { isQq2008PresetActive, qq2008CssVars } from './wechatBubbleQq2008Ui'
import { isReceiptPresetActive, receiptCssVars } from './wechatBubbleReceiptUi'
import { isSakuraStoryPresetActive, sakuraStoryCssVars } from './wechatBubbleSakuraStoryUi'
import { isPureBlackPresetActive, pureBlackCssVars } from './wechatBubblePureBlackUi'
import { isDiscordNightMode, isDiscordPresetActive, discordCssVars } from './wechatBubbleDiscordUi'
import { isSeoulPresetActive, seoulCssVars } from './wechatBubbleSeoulUi'
import { isSummerPoolPresetActive, summerPoolCssVars } from './wechatBubbleSummerPoolUi'
import { isVaporPresetActive, vaporCssVars } from './wechatBubbleVaporUi'
import { isWinXpPresetActive, winXpCssVars } from './wechatBubbleWinXpUi'
import { isY2kJellyPresetActive, y2kJellyCssVars } from './wechatBubbleY2kJellyUi'
import {
  isTwitterXNightMode,
  isTwitterXPresetActive,
  isWechatClassicNightMode,
  isWechatClassicPresetActive,
} from './wechatBubblePresets'
import { wechatClassicSpecialSkinOverrides } from './wechatBubbleWechatUi'
import { twitterXSpecialSkinOverrides } from './wechatBubbleTwitterUi'
import { LINE_BRAND_GREEN, LINE_CHAT_BG, LINE_CHROME_BG } from './wechatBubbleLineUi'
import { buildPaySkinOverrides } from './paymentChrome'

function pixelPeriodFromTheme(theme: WeChatTheme): PixelPeriod {
  const raw = (theme.chatSkinOverrides?.[PIXEL_PERIOD_MARK] ?? '').trim()
  if (raw === 'day' || raw === 'dusk' || raw === 'night') return raw
  return 'night'
}

/** Messenger 预设：红包/转账页色板（气泡本身已有专用 Face） */
export function messengerPaySkinOverrides(
  bubble: WeChatBubbleTheme | null | undefined,
): Record<string, string> | null {
  const style = bubble?.messengerBubbleStyle || bubble?.bubbleTailStyle
  if (style === 'wechat') {
    return {
      ...wechatClassicSpecialSkinOverrides(false),
      ...buildPaySkinOverrides({
        pageBg: '#EDEDED',
        headerBg: '#EDEDED',
        headerBorder: '#D9D9D9',
        headerText: '#111111',
        cardBg: '#FFFFFF',
        cardBorder: '#E5E5E5',
        ink: '#111111',
        muted: '#888888',
        accent: '#FA9D3B',
        ctaBg: '#07C160',
        ctaText: '#FFFFFF',
        locale: 'zh',
      }),
    }
  }
  if (style === 'imessage') {
    return buildPaySkinOverrides({
      pageBg: '#F2F2F6',
      headerBg: 'rgba(255,255,255,0.85)',
      headerBorder: 'rgba(0,0,0,0.08)',
      headerText: '#000000',
      cardBg: '#FFFFFF',
      cardBorder: '#D1D1D6',
      ink: '#000000',
      muted: '#8E8E93',
      accent: '#0B93F6',
      ctaBg: '#0B93F6',
      ctaText: '#FFFFFF',
      locale: 'en',
    })
  }
  if (style === 'line') {
    return buildPaySkinOverrides({
      pageBg: LINE_CHAT_BG,
      headerBg: LINE_CHAT_BG,
      headerBorder: 'rgba(0,0,0,0.08)',
      headerText: '#1A1A1A',
      cardBg: LINE_CHROME_BG,
      cardBorder: 'rgba(0,0,0,0.06)',
      ink: '#1A1A1A',
      muted: '#6B7280',
      accent: LINE_BRAND_GREEN,
      ctaBg: LINE_BRAND_GREEN,
      ctaText: '#FFFFFF',
      locale: 'zh',
    })
  }
  if (style === 'telegram') {
    return buildPaySkinOverrides({
      pageBg: '#8CAABF',
      headerBg: '#517591',
      headerBorder: 'rgba(0,0,0,0.12)',
      headerText: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: 'rgba(0,0,0,0.06)',
      ink: '#1C2733',
      muted: '#6D7F8F',
      accent: '#3390EC',
      ctaBg: '#3390EC',
      ctaText: '#FFFFFF',
      locale: 'en',
    })
  }
  if (style === 'talkmaker') {
    return buildPaySkinOverrides({
      pageBg: '#BACEE0',
      headerBg: '#FFFFFF',
      headerBorder: 'rgba(0,0,0,0.08)',
      headerText: '#191919',
      cardBg: '#FFFFFF',
      cardBorder: 'rgba(0,0,0,0.06)',
      ink: '#191919',
      muted: '#8E8E8E',
      accent: '#FEE500',
      ctaBg: '#FEE500',
      ctaText: '#191919',
      locale: 'zh',
    })
  }
  return null
}

/**
 * 合并当前主题的装饰 / Messenger 支付皮变量。
 * 返回值可直接铺到支付页根节点 style，或并入 ChatRoom skin scope。
 */
export function resolveDecorativeChatSkinVars(
  wechatTheme: WeChatTheme,
  bubble?: WeChatBubbleTheme | null,
): Record<string, string> {
  const out: Record<string, string> = {}
  const activeBubble = bubble ?? wechatTheme.bubbleGlobal

  if (isMagazinePresetActive(wechatTheme)) Object.assign(out, magazineCssVars())
  if (isPixelPresetActive(wechatTheme)) Object.assign(out, pixelCssVars(pixelPeriodFromTheme(wechatTheme)))
  if (isReceiptPresetActive(wechatTheme)) Object.assign(out, receiptCssVars())
  if (isSeoulPresetActive(wechatTheme)) Object.assign(out, seoulCssVars())
  if (isOtomePresetActive(wechatTheme)) Object.assign(out, otomeCssVars())
  if (isY2kJellyPresetActive(wechatTheme)) Object.assign(out, y2kJellyCssVars())
  if (isPopComicPresetActive(wechatTheme)) Object.assign(out, popComicCssVars())
  if (isDessertMenuPresetActive(wechatTheme)) Object.assign(out, dessertMenuCssVars())
  if (isSummerPoolPresetActive(wechatTheme)) Object.assign(out, summerPoolCssVars())
  if (isMorandiFogPresetActive(wechatTheme)) Object.assign(out, morandiFogCssVars())
  if (isSakuraStoryPresetActive(wechatTheme)) Object.assign(out, sakuraStoryCssVars())
  if (isPureBlackPresetActive(wechatTheme)) Object.assign(out, pureBlackCssVars())
  if (isDiscordPresetActive(wechatTheme)) {
    Object.assign(out, discordCssVars(isDiscordNightMode(wechatTheme)))
  }
  if (isVaporPresetActive(wechatTheme)) Object.assign(out, vaporCssVars())
  if (isNokiaLcdPresetActive(wechatTheme)) Object.assign(out, nokiaLcdCssVars())
  if (isWinXpPresetActive(wechatTheme)) Object.assign(out, winXpCssVars())
  if (isQq2008PresetActive(wechatTheme)) Object.assign(out, qq2008CssVars())

  if (isWechatClassicPresetActive(wechatTheme)) {
    Object.assign(out, wechatClassicSpecialSkinOverrides(isWechatClassicNightMode(wechatTheme)))
    Object.assign(
      out,
      buildPaySkinOverrides({
        pageBg: isWechatClassicNightMode(wechatTheme) ? '#111111' : '#EDEDED',
        headerBg: isWechatClassicNightMode(wechatTheme) ? '#1E1E1E' : '#EDEDED',
        headerBorder: isWechatClassicNightMode(wechatTheme) ? 'rgba(255,255,255,0.08)' : '#D9D9D9',
        headerText: isWechatClassicNightMode(wechatTheme) ? '#FFFFFF' : '#111111',
        cardBg: isWechatClassicNightMode(wechatTheme) ? '#2C2C2C' : '#FFFFFF',
        cardBorder: isWechatClassicNightMode(wechatTheme) ? 'rgba(255,255,255,0.08)' : '#E5E5E5',
        ink: isWechatClassicNightMode(wechatTheme) ? '#FFFFFF' : '#111111',
        muted: isWechatClassicNightMode(wechatTheme) ? 'rgba(255,255,255,0.55)' : '#888888',
        accent: '#FA9D3B',
        ctaBg: '#07C160',
        ctaText: '#FFFFFF',
        locale: 'zh',
      }),
    )
  }

  if (isTwitterXPresetActive(wechatTheme)) {
    Object.assign(out, twitterXSpecialSkinOverrides(isTwitterXNightMode(wechatTheme)))
    const night = isTwitterXNightMode(wechatTheme)
    Object.assign(
      out,
      buildPaySkinOverrides({
        pageBg: night ? '#000000' : '#FFFFFF',
        headerBg: night ? '#000000' : '#FFFFFF',
        headerBorder: night ? '#2F3336' : '#EFF3F4',
        headerText: night ? '#E7E9EA' : '#0F1419',
        cardBg: night ? '#16181C' : '#FFFFFF',
        cardBorder: night ? '#2F3336' : '#EFF3F4',
        ink: night ? '#E7E9EA' : '#0F1419',
        muted: night ? '#71767B' : '#536471',
        accent: '#1D9BF0',
        ctaBg: '#1D9BF0',
        ctaText: '#FFFFFF',
        locale: 'en',
      }),
    )
  }

  const messengerPay = messengerPaySkinOverrides(activeBubble)
  if (messengerPay && !isWechatClassicPresetActive(wechatTheme)) {
    Object.assign(out, messengerPay)
  }

  return out
}
