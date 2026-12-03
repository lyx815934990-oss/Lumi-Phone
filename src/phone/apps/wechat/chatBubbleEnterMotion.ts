/** 聊天气泡入场：轻上浮 + 淡入（无过冲，避免与滚动抢帧） */
export const CHAT_BUBBLE_ENTER_DURATION_S = 0.26

/** cubic-bezier(0.22, 1, 0.36, 1) — 顺滑 ease-out，无回弹 */
export const CHAT_BUBBLE_ENTER_EASE = [0.22, 1, 0.36, 1] as const

export const CHAT_BUBBLE_ENTER_TRANSITION = {
  duration: CHAT_BUBBLE_ENTER_DURATION_S,
  ease: CHAT_BUBBLE_ENTER_EASE,
}

export const CHAT_BUBBLE_ENTER_INITIAL = {
  opacity: 0,
  y: 8,
}

export const CHAT_BUBBLE_ENTER_ANIMATE = {
  opacity: 1,
  y: 0,
}

/** 连续多条新消息依次入场间隔（过长会「一卡一卡」） */
export const CHAT_MSG_ENTER_STAGGER_MS = 32

/** 头像与气泡同步入场，避免先后弹出造成顿挫感 */
export const CHAT_AVATAR_BUBBLE_STAGGER_MS = 0

/**
 * 液态玻璃：同为淡入上浮（不做 scale，避免磨砂层重采样闪烁）
 */
export const LIQUID_GLASS_BUBBLE_ENTER_TRANSITION = CHAT_BUBBLE_ENTER_TRANSITION
export const LIQUID_GLASS_BUBBLE_ENTER_INITIAL = CHAT_BUBBLE_ENTER_INITIAL
export const LIQUID_GLASS_BUBBLE_ENTER_ANIMATE = CHAT_BUBBLE_ENTER_ANIMATE

/** @deprecated 使用 CHAT_BUBBLE_ENTER_TRANSITION */
export const CHAT_BUBBLE_ENTER_SPRING = CHAT_BUBBLE_ENTER_TRANSITION
/** @deprecated 使用 LIQUID_GLASS_BUBBLE_ENTER_TRANSITION */
export const LIQUID_GLASS_BUBBLE_ENTER_SPRING = LIQUID_GLASS_BUBBLE_ENTER_TRANSITION

export function chatBubbleTransformOrigin(
  isSelf: boolean,
  _tailStyle:
    | 'wechat'
    | 'imessage'
    | 'telegram'
    | 'talkmaker'
    | 'line'
    | 'magazine'
    | 'pixel'
    | 'receipt'
    | 'seoul'
    | 'otome'
    | 'vapor'
    | 'nokia-lcd'
    | 'win-xp'
    | 'qq-2008'
    | 'y2k-jelly'
    | 'pop-comic'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'discord' = 'wechat',
): { originX: number; originY: number } {
  return {
    originX: isSelf ? 1 : 0,
    originY: 1,
  }
}

export function chatMsgEnterStaggerDelayMs(staggerIndex: number): number {
  return Math.max(0, staggerIndex) * CHAT_MSG_ENTER_STAGGER_MS
}

export function chatBubbleEnterDelayMs(baseDelayMs: number, hasAvatar: boolean): number {
  return Math.max(0, baseDelayMs) + (hasAvatar ? CHAT_AVATAR_BUBBLE_STAGGER_MS : 0)
}
