/**
 * 圣诞手写信 · 英语（拉丁文）手写体
 * 源文件「英文字体/Love-is-free-2.ttf」。构建时修 vhea → 压成 woff2。
 */

import christmasEnLetterWoff2 from './christmas-en-letter.woff2?url'
import { createChristmasHandFontLoader } from './createChristmasHandFontLoader'

const loader = createChristmasHandFontLoader({
  family: 'ChristmasEnLetterHand',
  woff2Url: christmasEnLetterWoff2,
  idbName: 'lumi-christmas-en-font-v1',
  domIdPrefix: 'christmas-en-letter-font',
  sampleText: 'Merry Christmas',
})

export const CHRISTMAS_EN_LETTER_FONT_FAMILY = loader.family
export const CHRISTMAS_EN_LETTER_FONT_STACK = loader.stack
export const christmasEnLetterFontUrl = loader.fontUrl
export const isChristmasEnLetterFontReady = loader.isReady
export const warmChristmasEnLetterFont = loader.warm
export const ensureChristmasEnLetterFontLoaded = loader.ensureLoaded
