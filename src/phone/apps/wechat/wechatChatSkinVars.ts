import type { CSSProperties } from 'react'

import type { ChatTheme } from './chatTheme/types'
import type { WeChatTheme } from '../../types'

/** 聊天页美化 CSS 变量默认值（Lumi 默认灰蓝 + 铂金特殊消息） */
export const WECHAT_CHAT_SKIN_DEFAULTS = {
  chatHeaderBg: 'var(--wx-surface)',
  chatHeaderText: 'var(--wx-text)',
  chatHeaderMuted: 'var(--wx-text-muted)',
  chatHeaderBorder: 'var(--wx-border)',
  chatInputBarBg: 'var(--wx-input-bg)',
  chatInputBarBorder: '#e5e5e5',
  chatInputShellBg: '#ffffff',
  chatInputShellBorder: '#e5e5e5',
  chatInputShellRadius: '6px',
  chatInputBtnColor: '#191919',
  chatInputTextColor: 'var(--wx-text)',
  chatInputPlaceholder: '#8E8E93',
  specialRpBg: '#ffffff',
  specialRpBorder: 'rgba(212, 175, 55, 0.3)',
  specialRpAccent: '#D4AF37',
  specialRpText: '#1f2937',
  specialRpTag: 'rgba(212, 175, 55, 0.55)',
  specialTfBg: '#ffffff',
  specialTfAccentPending: '#D4AF37',
  specialTfAccentAccepted: '#B8D4C8',
  specialTfAccentReturned: '#9CA3AF',
  specialTfAmount: '#0f172a',
  specialTfMuted: '#64748B',
  specialVoiceBgSelf: '#FAF8F5',
  specialVoiceBgOther: '#ffffff',
  specialVoiceBorderSelf: '#e7e2d9',
  specialVoiceBorderOther: '#ececec',
  specialVoicePlayBg: '#ffffff',
  specialVoiceWaveActiveSelf: '#D4AF37',
  specialVoiceWaveActiveOther: '#8d8d8d',
  specialVoiceWaveIdle: '#b6b6b6',
  specialVoiceDuration: '#555555',
  specialLocPin: '#D4AF37',
  specialLocTitle: '#0a0a0a',
  specialLocMuted: '#9ca3af',
  specialLocDistance: '#8B7355',
  specialLocBg: '#ffffff',
  specialLocBorder: 'rgba(0,0,0,0.08)',
  specialCallBg: '#ffffff',
  specialCallText: '#191919',
  specialCallMuted: '#8e8e8e',
  specialCallBorder: 'rgba(0,0,0,0.08)',
  specialFavBg: '#ffffff',
  specialFavBorder: 'rgba(0,0,0,0.08)',
  specialFavTitle: '#191919',
  specialFavMuted: '#8e8e8e',
  specialListenBg: 'rgba(255,255,255,0.75)',
  specialListenBorder: 'rgba(0,0,0,0.08)',
  specialListenTitle: '#2D2422',
  specialListenMuted: '#78716c',
  specialListenAccent: '#57534e',
  specialGameBg: '#ffffff',
  specialGameBorder: 'rgba(0,0,0,0.08)',
  specialGameTitle: '#191919',
  specialGameMuted: '#8e8e8e',
  specialGameAccent: '#D4AF37',
  specialCallAccent: '#34C759',
  specialClaimAccent: '#D4AF37',
} as const

const SKIN_VAR_MAP: Record<keyof typeof WECHAT_CHAT_SKIN_DEFAULTS, string> = {
  chatHeaderBg: '--wx-chat-header-bg',
  chatHeaderText: '--wx-chat-header-text',
  chatHeaderMuted: '--wx-chat-header-muted',
  chatHeaderBorder: '--wx-chat-header-border',
  chatInputBarBg: '--wx-chat-input-bar-bg',
  chatInputBarBorder: '--wx-chat-input-bar-border',
  chatInputShellBg: '--wx-chat-input-shell-bg',
  chatInputShellBorder: '--wx-chat-input-shell-border',
  chatInputShellRadius: '--wx-chat-input-shell-radius',
  chatInputBtnColor: '--wx-chat-input-btn-color',
  chatInputTextColor: '--wx-chat-input-text-color',
  chatInputPlaceholder: '--wx-chat-input-placeholder',
  specialRpBg: '--wx-special-rp-bg',
  specialRpBorder: '--wx-special-rp-border',
  specialRpAccent: '--wx-special-rp-accent',
  specialRpText: '--wx-special-rp-text',
  specialRpTag: '--wx-special-rp-tag',
  specialTfBg: '--wx-special-tf-bg',
  specialTfAccentPending: '--wx-special-tf-accent-pending',
  specialTfAccentAccepted: '--wx-special-tf-accent-accepted',
  specialTfAccentReturned: '--wx-special-tf-accent-returned',
  specialTfAmount: '--wx-special-tf-amount',
  specialTfMuted: '--wx-special-tf-muted',
  specialVoiceBgSelf: '--wx-special-voice-bg-self',
  specialVoiceBgOther: '--wx-special-voice-bg-other',
  specialVoiceBorderSelf: '--wx-special-voice-border-self',
  specialVoiceBorderOther: '--wx-special-voice-border-other',
  specialVoicePlayBg: '--wx-special-voice-play-bg',
  specialVoiceWaveActiveSelf: '--wx-special-voice-wave-active-self',
  specialVoiceWaveActiveOther: '--wx-special-voice-wave-active-other',
  specialVoiceWaveIdle: '--wx-special-voice-wave-idle',
  specialVoiceDuration: '--wx-special-voice-duration',
  specialLocPin: '--wx-special-loc-pin',
  specialLocTitle: '--wx-special-loc-title',
  specialLocMuted: '--wx-special-loc-muted',
  specialLocDistance: '--wx-special-loc-distance',
  specialLocBg: '--wx-special-loc-bg',
  specialLocBorder: '--wx-special-loc-border',
  specialCallBg: '--wx-special-call-bg',
  specialCallText: '--wx-special-call-text',
  specialCallMuted: '--wx-special-call-muted',
  specialCallBorder: '--wx-special-call-border',
  specialFavBg: '--wx-special-fav-bg',
  specialFavBorder: '--wx-special-fav-border',
  specialFavTitle: '--wx-special-fav-title',
  specialFavMuted: '--wx-special-fav-muted',
  specialListenBg: '--wx-special-listen-bg',
  specialListenBorder: '--wx-special-listen-border',
  specialListenTitle: '--wx-special-listen-title',
  specialListenMuted: '--wx-special-listen-muted',
  specialListenAccent: '--wx-special-listen-accent',
  specialGameBg: '--wx-special-game-bg',
  specialGameBorder: '--wx-special-game-border',
  specialGameTitle: '--wx-special-game-title',
  specialGameMuted: '--wx-special-game-muted',
  specialGameAccent: '--wx-special-game-accent',
  specialCallAccent: '--wx-special-call-accent',
  specialClaimAccent: '--wx-special-claim-accent',
}

export type WeChatChatSkinResolved = {
  [K in keyof typeof WECHAT_CHAT_SKIN_DEFAULTS]: string
}

export function resolveWeChatChatSkinValues(
  wechatTheme: WeChatTheme,
  chatTheme: ChatTheme,
): WeChatChatSkinResolved {
  const ib = chatTheme.inputBar
  return {
    ...WECHAT_CHAT_SKIN_DEFAULTS,
    chatHeaderBg: wechatTheme.surface,
    chatHeaderText: wechatTheme.text,
    chatHeaderMuted: wechatTheme.textMuted,
    chatHeaderBorder: wechatTheme.border,
    chatInputBarBg: wechatTheme.chatInputBg,
    chatInputBarBorder: ib.borderColor || WECHAT_CHAT_SKIN_DEFAULTS.chatInputBarBorder,
    chatInputShellBg: ib.backgroundColor || WECHAT_CHAT_SKIN_DEFAULTS.chatInputShellBg,
    chatInputShellBorder: ib.borderColor || WECHAT_CHAT_SKIN_DEFAULTS.chatInputShellBorder,
    chatInputShellRadius: `${ib.borderRadius ?? 6}px`,
    chatInputBtnColor: ib.buttonColor || WECHAT_CHAT_SKIN_DEFAULTS.chatInputBtnColor,
    // 夜间等深色输入栏：输入字色跟按钮色（浅色），避免落到全局深色 --wx-text
    chatInputTextColor: ib.buttonColor || WECHAT_CHAT_SKIN_DEFAULTS.chatInputTextColor,
  }
}

export function weChatChatSkinCssProperties(
  wechatTheme: WeChatTheme,
  chatTheme: ChatTheme,
): CSSProperties {
  const values = resolveWeChatChatSkinValues(wechatTheme, chatTheme)
  const out: Record<string, string> = {}
  for (const [key, cssVar] of Object.entries(SKIN_VAR_MAP)) {
    out[cssVar] = values[key as keyof WeChatChatSkinResolved]
  }
  const overrides = wechatTheme.chatSkinOverrides
  if (overrides) {
    for (const [cssVar, val] of Object.entries(overrides)) {
      if (
        !cssVar.startsWith('--wx-chat-') &&
        !cssVar.startsWith('--wx-special-') &&
        !cssVar.startsWith('--wx-pay-') &&
        cssVar !== '--wx-timestamp-text'
      ) {
        continue
      }
      if (!val?.trim()) continue
      out[cssVar] = val.trim()
    }
  }
  return out as CSSProperties
}

/** 写入皮肤默认 CSS 变量（主题制作机预览与微信聊天共用） */
export function writeWeChatChatSkinDefaultCssVars(out: Record<string, string>): void {
  for (const [key, cssVar] of Object.entries(SKIN_VAR_MAP)) {
    out[cssVar] = WECHAT_CHAT_SKIN_DEFAULTS[key as keyof WeChatChatSkinResolved]
  }
}

/** 合并气泡包 / 主题里的 --wx-chat-* / --wx-special-* / 时间戳覆写（不含模版标记） */
export function mergeWeChatChatSkinOverrides(
  out: Record<string, string>,
  overrides: Record<string, string> | undefined | null,
): void {
  if (!overrides) return
  for (const [cssVar, val] of Object.entries(overrides)) {
    if (
      !cssVar.startsWith('--wx-chat-') &&
      !cssVar.startsWith('--wx-special-') &&
      !cssVar.startsWith('--wx-pay-') &&
      cssVar !== '--wx-timestamp-text'
    ) {
      continue
    }
    if (!val?.trim()) continue
    out[cssVar] = val.trim()
  }
}

export function weChatChatSkinCssVarLines(values: WeChatChatSkinResolved): string[] {
  return Object.entries(SKIN_VAR_MAP).map(([key, cssVar]) => {
    const val = values[key as keyof WeChatChatSkinResolved]
    return `  ${cssVar}: ${val};`
  })
}

/** 供导出模版注释：按消息类型可用的 data 属性 */
export const WECHAT_CHAT_SKIN_SELECTOR_DOC = [
  '[data-wx-chat-skin-scope] — 聊天室根（文字/语音/红包/转账/位置等）',
  '[data-wx-chat-header] — Lumi 默认顶栏（非 Messenger 预设）',
  '--wx-chat-header-bg / --wx-chat-header-bg-image — 顶栏底色 / 背景图（url(...) 或 none）',
  '--wx-chat-header-bg-image-blur / --wx-chat-header-bg-overlay / --wx-chat-header-bg-overlay-opacity — 背景图模糊与颜色遮罩',
  '[data-wx-chat-header-btn="back"|"time"|"psyche"|"more"] — 顶栏按钮',
  '[data-wx-chat-header-avatar] — 标题区角色头像（默认隐藏，皮肤可显示）',
  '[data-wx-chat-header-title] — 联系人昵称',
  '[data-wx-chat-header-title-wrap] — 标题区容器（头像+昵称）',
  '[data-wx-chat-header-sub] — 顶栏副标题/输入中',
  '[data-wx-chat-input-bar] — 底部输入栏外框',
  '--wx-chat-input-bar-bg / --wx-chat-input-bar-bg-image — 输入栏底色 / 背景图',
  '--wx-chat-input-bar-bg-image-blur / --wx-chat-input-bar-bg-overlay / --wx-chat-input-bar-bg-overlay-opacity — 背景图模糊与颜色遮罩',
  '[data-wx-chat-input-shell] — 输入框 / 「按住说话」内壳',
  '[data-wx-bubble-side="self"|"other"] — 文字气泡侧（外层）',
  '[data-wx-bubble-content] — 文字气泡表面（填色/圆角所在节点；磨砂 blur 写这里）',
  '[data-wx-msg-kind="text"|"voice"|"red-packet"|"transfer"|"location"|"voice-call"|"favorite"|"listen-together"] — 消息类型',
  '[data-wx-special-card] — 特殊消息卡片根（红包/转账/位置/通话/收藏/听一听等）',
  '[data-wx-special-status] — 状态（pending|accepted|unclaimed|claimed|invite|accepted|…）',
  '[data-wx-special-part="icon"|"amount"|"label"|"status"|"footer"|"map"|"play"|"wave"|"cover"|"action"] — 卡内零件',
  '[data-wx-bubble-cluster="single"|"first"|"middle"|"last"] — 连续气泡位置（分化圆角）',
  '[data-wx-chat-input-btn="voice"|"emoji"|"plus"|"send"] — 输入栏按钮',
  '[data-wx-chat-input-icon="mic"|"keyboard"|"emoji"] — 输入栏按钮当前图标态（用于换肤）',
  '[data-wx-timestamp] — 时间戳/日期分割线',
] as const
