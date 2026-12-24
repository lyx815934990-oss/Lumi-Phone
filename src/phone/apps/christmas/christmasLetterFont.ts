/**
 * 圣诞手写信字体选择：
 * 日/韩/英（及拉丁系）用对应手写体；中文（含译本）用七夕手写体。
 */

import { normalizeWeChatChatLanguageCode } from '../wechat/wechatChatLanguage'
import { ensureQixiLetterFontLoaded, QIXI_LETTER_FONT_STACK } from '../qixi/qixiFont'
import {
  CHRISTMAS_EN_LETTER_FONT_STACK,
  ensureChristmasEnLetterFontLoaded,
  warmChristmasEnLetterFont,
} from './christmasEnFont'
import {
  CHRISTMAS_JA_LETTER_FONT_STACK,
  ensureChristmasJaLetterFontLoaded,
  warmChristmasJaLetterFont,
} from './christmasJaFont'
import {
  CHRISTMAS_KO_LETTER_FONT_STACK,
  ensureChristmasKoLetterFontLoaded,
  warmChristmasKoLetterFont,
} from './christmasKoFont'
import type { ChristmasLetterResult, ChristmasLetterViewMode } from './christmasLetterAi'

export {
  QIXI_LETTER_FONT_STACK,
  CHRISTMAS_JA_LETTER_FONT_STACK,
  CHRISTMAS_KO_LETTER_FONT_STACK,
  CHRISTMAS_EN_LETTER_FONT_STACK,
}

export type ChristmasHandFontKind = 'zh' | 'ja' | 'ko' | 'en'

export function resolveChristmasLetterHandFontKind(
  letter: Pick<ChristmasLetterResult, 'languageCode'> | null | undefined,
  view: ChristmasLetterViewMode = 'original',
): ChristmasHandFontKind {
  if (view === 'zh') return 'zh'
  const code = normalizeWeChatChatLanguageCode(letter?.languageCode)
  if (code === 'ja') return 'ja'
  if (code === 'ko') return 'ko'
  // 英语及常见拉丁文语言共用英文字体
  if (code === 'en' || code === 'fr' || code === 'de' || code === 'es') return 'en'
  return 'zh'
}

export function resolveChristmasLetterHandFontStack(
  letter: Pick<ChristmasLetterResult, 'languageCode'> | null | undefined,
  view: ChristmasLetterViewMode = 'original',
): string {
  switch (resolveChristmasLetterHandFontKind(letter, view)) {
    case 'ja':
      return CHRISTMAS_JA_LETTER_FONT_STACK
    case 'ko':
      return CHRISTMAS_KO_LETTER_FONT_STACK
    case 'en':
      return CHRISTMAS_EN_LETTER_FONT_STACK
    default:
      return QIXI_LETTER_FONT_STACK
  }
}

/** 预热中文 + 日/韩/英手写体 */
export function warmChristmasLetterFonts(): void {
  void ensureQixiLetterFontLoaded()
  warmChristmasJaLetterFont()
  warmChristmasKoLetterFont()
  warmChristmasEnLetterFont()
}

export async function ensureChristmasLetterFontsLoaded(
  letter?: Pick<ChristmasLetterResult, 'languageCode'> | null,
  view: ChristmasLetterViewMode = 'original',
): Promise<boolean> {
  // 未指定 letter 时（开屏 / 弹窗初开）一并预热外语体
  const kind = letter == null ? null : resolveChristmasLetterHandFontKind(letter, view)
  const needJa = kind == null || kind === 'ja'
  const needKo = kind == null || kind === 'ko'
  const needEn = kind == null || kind === 'en'

  const [zhOk, jaOk, koOk, enOk] = await Promise.all([
    ensureQixiLetterFontLoaded(),
    needJa ? ensureChristmasJaLetterFontLoaded() : Promise.resolve(true),
    needKo ? ensureChristmasKoLetterFontLoaded() : Promise.resolve(true),
    needEn ? ensureChristmasEnLetterFontLoaded() : Promise.resolve(true),
  ])
  return Boolean(zhOk && jaOk && koOk && enOk)
}
