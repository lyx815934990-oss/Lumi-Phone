/**
 * 装饰性聊天主题（果冻 / 甜点 / 波普 / 泳池）共用的 --wx-special-* 变量包。
 * 让红包 / 转账 / 语音 / 通话 / 位置 / 收藏 等特殊气泡落入同一视觉家族，避免铂金绿/默认模板。
 */
import { buildPaySkinFromDecorativePalette } from './paymentChrome'

export type DecorativeSpecialPalette = {
  /** 主强调色（按钮、波形点亮、星标等） */
  accent: string
  /** 红包卡片底色 */
  rpBg: string
  /** 红包描边 */
  rpBorder: string
  /** 红包正文 */
  rpText: string
  /** 红包标签 / 「红包」小字 */
  rpTag: string
  /** 卡片/面板表面 */
  surface: string
  /** 正文 */
  ink: string
  /** 次要文字 */
  muted: string
  /** 转账待收款强调 */
  tfPending?: string
  /** 己方语音气泡底 */
  voiceSelfBg?: string
  /** 对方语音气泡底 */
  voiceOtherBg?: string
  /** 语音波形点亮色 */
  voiceWaveActive?: string
  /** 语音波形未播放 */
  voiceWaveIdle?: string
  /** 游戏卡片强调（可选） */
  gameAccent?: string
}

export function buildDecorativeSpecialSkinOverrides(
  p: DecorativeSpecialPalette,
): Record<string, string> {
  const tfPending = p.tfPending ?? p.accent
  const voiceSelf = p.voiceSelfBg ?? p.accent
  const voiceOther = p.voiceOtherBg ?? p.surface
  const waveActive = p.voiceWaveActive ?? p.accent
  const waveIdle = p.voiceWaveIdle ?? p.muted
  const game = p.gameAccent ?? p.accent
  return {
    /** 装饰主题用中文特殊气泡文案 */
    '--wx-special-locale': 'zh',
    '--wx-special-call-accent': p.accent,
    '--wx-special-claim-accent': p.accent,
    '--wx-special-rp-bg': p.rpBg,
    '--wx-special-rp-border': p.rpBorder,
    '--wx-special-rp-accent': p.accent,
    '--wx-special-rp-text': p.rpText,
    '--wx-special-rp-tag': p.rpTag,
    '--wx-special-tf-bg': p.surface,
    '--wx-special-tf-accent-pending': tfPending,
    '--wx-special-tf-accent-accepted': tfPending,
    '--wx-special-tf-accent-returned': p.muted,
    '--wx-special-tf-amount': p.ink,
    '--wx-special-tf-muted': p.muted,
    '--wx-special-voice-bg-self': voiceSelf,
    '--wx-special-voice-bg-other': voiceOther,
    '--wx-special-voice-border-self': 'transparent',
    '--wx-special-voice-border-other': p.rpBorder,
    '--wx-special-voice-play-bg': 'rgba(255,255,255,0.55)',
    '--wx-special-voice-text-self': '#FFFFFF',
    '--wx-special-voice-text-other': p.ink,
    '--wx-special-voice-wave-active-self': '#FFFFFF',
    '--wx-special-voice-wave-active-other': waveActive,
    '--wx-special-voice-wave-idle': waveIdle,
    '--wx-special-voice-duration': p.muted,
    '--wx-special-voice-toggle-bg': p.surface,
    '--wx-special-voice-toggle-text': p.muted,
    '--wx-special-voice-panel-border-self': p.accent,
    '--wx-special-voice-panel-border-other': p.rpBorder,
    '--wx-special-voice-panel-divider': p.muted,
    '--wx-special-loc-pin': p.accent,
    '--wx-special-loc-title': p.ink,
    '--wx-special-loc-muted': p.muted,
    '--wx-special-loc-distance': p.muted,
    '--wx-special-loc-bg': p.surface,
    '--wx-special-loc-border': p.rpBorder,
    '--wx-special-call-bg': p.surface,
    '--wx-special-call-text': p.ink,
    '--wx-special-call-muted': p.muted,
    '--wx-special-call-border': p.rpBorder,
    '--wx-special-fav-bg': p.surface,
    '--wx-special-fav-border': p.rpBorder,
    '--wx-special-fav-title': p.ink,
    '--wx-special-fav-muted': p.muted,
    '--wx-special-game-bg': p.surface,
    '--wx-special-game-border': p.rpBorder,
    '--wx-special-game-title': p.ink,
    '--wx-special-game-muted': p.muted,
    '--wx-special-game-accent': game,
    '--wx-special-listen-bg': p.surface,
    '--wx-special-listen-border': p.rpBorder,
    '--wx-special-listen-title': p.ink,
    '--wx-special-listen-muted': p.muted,
    '--wx-special-listen-accent': p.accent,
    /** 发红包 / 转账 / 详情页同系 */
    ...buildPaySkinFromDecorativePalette(p),
  }
}

/** FontFaces 内可复用的特殊气泡结构强化（材质/圆角/按压 + 红包/转账去铂金默认皮） */
export function decorativeSpecialBubbleCss(scopeAttr: string, opts: {
  radius: number
  pressMs?: number
  cardShadow?: string
  jellyHighlight?: boolean
  hardBorder?: boolean
  hardBorderColor?: string
  hardShadow?: string
}): string {
  const press = opts.pressMs ?? 120
  const shadow = opts.cardShadow ?? 'none'
  const hard = opts.hardBorder
    ? `border-width: 3px !important; border-color: ${opts.hardBorderColor ?? '#111'} !important; box-shadow: ${opts.hardShadow ?? '4px 4px 0 #111'} !important;`
    : `box-shadow: ${shadow} !important;`
  const jelly = opts.jellyHighlight
    ? `background-image: linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 55%) !important; background-blend-mode: normal;`
    : ''
  return `
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-card],
    [${scopeAttr}] [data-wx-msg-kind="transfer"] [data-wx-special-card],
    [${scopeAttr}] [data-wx-msg-kind="voice"] [data-wx-special-card],
    [${scopeAttr}] [data-wx-msg-kind="voice-call"] [data-wx-special-card],
    [${scopeAttr}] [data-wx-msg-kind="location"] [data-wx-special-card],
    [${scopeAttr}] [data-wx-msg-kind="favorite"] [data-wx-special-card],
    [${scopeAttr}] [data-wx-msg-kind="mini-game"] [data-wx-special-card] {
      border-radius: ${opts.radius}px !important;
      ${hard}
      ${jelly}
    }
    /* 红包：整卡吃主题色，干掉白底铂金信封感 */
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-card] {
      background: var(--wx-special-rp-bg) !important;
      border-color: var(--wx-special-rp-border) !important;
      color: var(--wx-special-rp-text) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-part="label"],
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-part="claimed"] {
      color: var(--wx-special-rp-text) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-part="status"] {
      color: var(--wx-special-rp-tag) !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      letter-spacing: 0.04em !important;
      text-transform: none !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-part="icon"] {
      color: var(--wx-special-rp-accent) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-part="icon"] svg [data-wx-rp-stroke] {
      stroke: var(--wx-special-rp-accent) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"] [data-wx-special-part="icon"] svg [data-wx-rp-fill] {
      fill: var(--wx-special-rp-accent) !important;
    }
    /* 转账：左锚线 + 金额跟主题，去掉铂金默认 */
    [${scopeAttr}] [data-wx-msg-kind="transfer"] [data-wx-special-card] {
      background: var(--wx-special-tf-bg) !important;
      border-left-color: var(--wx-special-tf-accent-pending) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="transfer"][data-wx-special-status="accepted"] [data-wx-special-card] {
      border-left-color: var(--wx-special-tf-accent-accepted) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="transfer"][data-wx-special-status="returned"] [data-wx-special-card] {
      border-left-color: var(--wx-special-tf-accent-returned) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="transfer"] [data-wx-special-part="amount"] {
      color: var(--wx-special-tf-amount) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="transfer"] [data-wx-special-part="label"],
    [${scopeAttr}] [data-wx-msg-kind="transfer"] [data-wx-special-part="status"] {
      color: var(--wx-special-tf-muted) !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="transfer"] [data-wx-special-part="icon"] {
      background: var(--wx-special-tf-accent-pending) !important;
      color: #fff !important;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"],
    [${scopeAttr}] [data-wx-msg-kind="transfer"] {
      transition: transform ${press}ms ease-out, opacity 150ms ease-out;
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"]:active,
    [${scopeAttr}] [data-wx-msg-kind="transfer"]:active {
      transform: scale(0.97);
    }
    [${scopeAttr}] [data-wx-msg-kind="red-packet"][data-wx-special-status="claimed"],
    [${scopeAttr}] [data-wx-msg-kind="transfer"][data-wx-special-status="accepted"] {
      opacity: 0.6;
    }
  `
}
