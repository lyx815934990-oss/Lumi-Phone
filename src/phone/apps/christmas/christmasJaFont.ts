/**
 * 圣诞手写信 · 日语手写体
 * 源文件「日语字体/日语手写体.ttf」。构建时修 vhea → 压成 woff2。
 */

import christmasJaLetterWoff2 from './christmas-ja-letter.woff2?url'
import { createChristmasHandFontLoader } from './createChristmasHandFontLoader'

const loader = createChristmasHandFontLoader({
  family: 'ChristmasJaLetterHand',
  woff2Url: christmasJaLetterWoff2,
  idbName: 'lumi-christmas-ja-font-v1',
  domIdPrefix: 'christmas-ja-letter-font',
  sampleText: 'メリークリスマス',
})

export const CHRISTMAS_JA_LETTER_FONT_FAMILY = loader.family
export const CHRISTMAS_JA_LETTER_FONT_STACK = loader.stack
export const christmasJaLetterFontUrl = loader.fontUrl
export const isChristmasJaLetterFontReady = loader.isReady
export const warmChristmasJaLetterFont = loader.warm
export const ensureChristmasJaLetterFontLoaded = loader.ensureLoaded
