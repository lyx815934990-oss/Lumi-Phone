/**
 * 圣诞手写信 · 韩语手写体
 * 源文件「韩文字体/Griun_Oksooni-Rg.ttf」。构建时修 vhea → 压成 woff2。
 */

import christmasKoLetterWoff2 from './christmas-ko-letter.woff2?url'
import { createChristmasHandFontLoader } from './createChristmasHandFontLoader'

const loader = createChristmasHandFontLoader({
  family: 'ChristmasKoLetterHand',
  woff2Url: christmasKoLetterWoff2,
  idbName: 'lumi-christmas-ko-font-v1',
  domIdPrefix: 'christmas-ko-letter-font',
  sampleText: '메리 크리스마스',
})

export const CHRISTMAS_KO_LETTER_FONT_FAMILY = loader.family
export const CHRISTMAS_KO_LETTER_FONT_STACK = loader.stack
export const christmasKoLetterFontUrl = loader.fontUrl
export const isChristmasKoLetterFontReady = loader.isReady
export const warmChristmasKoLetterFont = loader.warm
export const ensureChristmasKoLetterFontLoaded = loader.ensureLoaded
