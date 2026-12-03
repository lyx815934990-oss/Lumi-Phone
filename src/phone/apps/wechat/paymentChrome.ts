/**
 * 红包 / 转账页面与特殊气泡共用的支付皮变量。
 * 主题通过 chatSkinOverrides / *CssVars 写入；页面用 CSS var 读取，禁止写死 Lumi 铂金色。
 */

import type { CSSProperties } from 'react'

/** 与 DecorativeSpecialPalette 对齐的最小支付色板（避免循环依赖） */
export type PayDecorativePalette = {
  accent: string
  rpBg: string
  rpBorder: string
  rpText: string
  rpTag: string
  surface: string
  ink: string
  muted: string
}

export const WECHAT_PAY_VAR = {
  pageBg: '--wx-pay-page-bg',
  headerBg: '--wx-pay-header-bg',
  headerBorder: '--wx-pay-header-border',
  headerText: '--wx-pay-header-text',
  cardBg: '--wx-pay-card-bg',
  cardBorder: '--wx-pay-card-border',
  ink: '--wx-pay-ink',
  muted: '--wx-pay-muted',
  accent: '--wx-pay-accent',
  amount: '--wx-pay-amount',
  ctaBg: '--wx-pay-cta-bg',
  ctaText: '--wx-pay-cta-text',
  keyboardBg: '--wx-pay-keyboard-bg',
  keyBg: '--wx-pay-key-bg',
  keyText: '--wx-pay-key-text',
  locale: '--wx-pay-locale',
} as const

/** 从装饰色板推导支付页变量（与特殊气泡同系） */
export function buildPaySkinFromDecorativePalette(
  p: PayDecorativePalette,
): Record<string, string> {
  const ctaText =
    p.rpText?.trim() && /^#|rgb|hsl|var\(/i.test(p.rpText.trim())
      ? contrastTextForAccent(p.accent, p.rpText)
      : '#FFFFFF'
  return {
    [WECHAT_PAY_VAR.pageBg]: softPageBg(p.surface, p.accent),
    [WECHAT_PAY_VAR.headerBg]: p.surface,
    [WECHAT_PAY_VAR.headerBorder]: p.rpBorder,
    [WECHAT_PAY_VAR.headerText]: p.ink,
    [WECHAT_PAY_VAR.cardBg]: p.surface,
    [WECHAT_PAY_VAR.cardBorder]: p.rpBorder,
    [WECHAT_PAY_VAR.ink]: p.ink,
    [WECHAT_PAY_VAR.muted]: p.muted,
    [WECHAT_PAY_VAR.accent]: p.accent,
    [WECHAT_PAY_VAR.amount]: p.ink,
    [WECHAT_PAY_VAR.ctaBg]: p.accent,
    [WECHAT_PAY_VAR.ctaText]: ctaText,
    [WECHAT_PAY_VAR.keyboardBg]: p.surface,
    [WECHAT_PAY_VAR.keyBg]: p.surface,
    [WECHAT_PAY_VAR.keyText]: p.ink,
    [WECHAT_PAY_VAR.locale]: 'zh',
  }
}

/** 微信经典等 Messenger 主题的支付页变量 */
export function buildPaySkinOverrides(input: {
  pageBg: string
  headerBg?: string
  headerBorder?: string
  headerText: string
  cardBg?: string
  cardBorder?: string
  ink: string
  muted: string
  accent: string
  amount?: string
  ctaBg: string
  ctaText?: string
  locale?: 'zh' | 'en'
}): Record<string, string> {
  return {
    [WECHAT_PAY_VAR.pageBg]: input.pageBg,
    [WECHAT_PAY_VAR.headerBg]: input.headerBg ?? input.cardBg ?? '#ffffff',
    [WECHAT_PAY_VAR.headerBorder]: input.headerBorder ?? 'rgba(0,0,0,0.08)',
    [WECHAT_PAY_VAR.headerText]: input.headerText,
    [WECHAT_PAY_VAR.cardBg]: input.cardBg ?? '#ffffff',
    [WECHAT_PAY_VAR.cardBorder]: input.cardBorder ?? 'rgba(0,0,0,0.08)',
    [WECHAT_PAY_VAR.ink]: input.ink,
    [WECHAT_PAY_VAR.muted]: input.muted,
    [WECHAT_PAY_VAR.accent]: input.accent,
    [WECHAT_PAY_VAR.amount]: input.amount ?? input.ink,
    [WECHAT_PAY_VAR.ctaBg]: input.ctaBg,
    [WECHAT_PAY_VAR.ctaText]: input.ctaText ?? '#FFFFFF',
    [WECHAT_PAY_VAR.keyboardBg]: input.headerBg ?? input.cardBg ?? '#ffffff',
    [WECHAT_PAY_VAR.keyBg]: input.cardBg ?? '#ffffff',
    [WECHAT_PAY_VAR.keyText]: input.ink,
    [WECHAT_PAY_VAR.locale]: input.locale ?? 'zh',
  }
}

function softPageBg(surface: string, accent: string): string {
  // 浅色主题：表面色略洗；深色主题直接用 surface
  if (/^#0|^#1|^#2|rgb\(\s*([0-2]?\d)/i.test(surface.trim())) return surface
  return `color-mix(in srgb, ${surface} 88%, ${accent} 12%)`
}

function contrastTextForAccent(accent: string, preferred: string): string {
  if (preferred && preferred !== accent) return preferred
  return '#FFFFFF'
}

/** 页面容器 style：全部走 CSS 变量，带 Lumi 回退 */
export function paymentPageShellStyle(extra?: CSSProperties): CSSProperties {
  return {
    background: `var(${WECHAT_PAY_VAR.pageBg}, var(--wx-special-tf-bg, #f7f7f7))`,
    color: `var(${WECHAT_PAY_VAR.ink}, var(--wx-text, #1a1a1a))`,
    ...extra,
  }
}

export function paymentHeaderStyle(extra?: CSSProperties): CSSProperties {
  return {
    background: `var(${WECHAT_PAY_VAR.headerBg}, var(--wx-chat-header-bg, #ffffff))`,
    borderBottomColor: `var(${WECHAT_PAY_VAR.headerBorder}, var(--wx-chat-header-border, #ececec))`,
    color: `var(${WECHAT_PAY_VAR.headerText}, var(--wx-chat-header-text, #222))`,
    ...extra,
  }
}

export function paymentCardStyle(extra?: CSSProperties): CSSProperties {
  return {
    background: `var(${WECHAT_PAY_VAR.cardBg}, #ffffff)`,
    borderColor: `var(${WECHAT_PAY_VAR.cardBorder}, rgba(0,0,0,0.08))`,
    color: `var(${WECHAT_PAY_VAR.ink}, #222)`,
    ...extra,
  }
}

export function paymentMutedStyle(extra?: CSSProperties): CSSProperties {
  return {
    color: `var(${WECHAT_PAY_VAR.muted}, var(--wx-special-tf-muted, #9a9a9a))`,
    ...extra,
  }
}

export function paymentAccentStyle(extra?: CSSProperties): CSSProperties {
  return {
    color: `var(${WECHAT_PAY_VAR.accent}, var(--wx-special-claim-accent, #c9a76a))`,
    ...extra,
  }
}

export function paymentAmountStyle(extra?: CSSProperties): CSSProperties {
  return {
    color: `var(${WECHAT_PAY_VAR.amount}, var(--wx-special-tf-amount, #111))`,
    ...extra,
  }
}

export function paymentCtaStyle(extra?: CSSProperties): CSSProperties {
  return {
    background: `var(${WECHAT_PAY_VAR.ctaBg}, var(--wx-special-claim-accent, #111111))`,
    color: `var(${WECHAT_PAY_VAR.ctaText}, #ffffff)`,
    ...extra,
  }
}

export function paymentFooterBarStyle(extra?: CSSProperties): CSSProperties {
  return {
    background: `var(${WECHAT_PAY_VAR.keyboardBg}, var(${WECHAT_PAY_VAR.headerBg}, #ffffff))`,
    borderTopColor: `var(${WECHAT_PAY_VAR.headerBorder}, #ececec)`,
    ...extra,
  }
}

/** 从已写入的 overrides 判断支付页是否用中文标签 */
export function isPayLocaleZh(overrides?: Record<string, string> | null): boolean {
  const locale = (overrides?.[WECHAT_PAY_VAR.locale] ?? overrides?.['--wx-special-locale'] ?? '')
    .trim()
    .toLowerCase()
  if (locale === 'en') return false
  if (locale === 'zh') return true
  // 未标记时：中文产品默认中文标签（告别 AMOUNT / REMARK 英文化默认页）
  return true
}
