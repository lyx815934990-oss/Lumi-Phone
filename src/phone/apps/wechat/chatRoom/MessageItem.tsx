import { memo, type ReactNode } from 'react'

import { probeChatRender } from './chatRenderProbe'

/** 消息行 memo 比较：仅 id / status 及行级 UI 态变化时重绘 */
export type MessageItemShellProps = {
  messageId: string
  status?: string
  gap: string
  isHighlighted: boolean
  isRecallAnimating: boolean
  isSelected: boolean
  /** 长按功能面板打开时：抬升 z-index + 1.04 缩放，压在模糊背景之上 */
  isActionFocused?: boolean
  showAvatarColumnSelf: boolean
  showAvatarColumnOther: boolean
  otherAnimated?: boolean
  selfAnimated?: boolean
  isRecalled?: boolean
  textFingerprint?: string
  /** 气泡模版切换时变化，避免 memo 挡住 Telegram / 微信等外观更新 */
  bubbleSkinKey?: string
  /** 连续气泡簇位置，供皮肤分化圆角 */
  bubbleCluster?: 'single' | 'first' | 'middle' | 'last'
  children: ReactNode
  onToggleSelect?: () => void
  isMultiSelectMode?: boolean
}

function MessageItemShellInner({
  messageId,
  gap,
  isHighlighted,
  isRecallAnimating,
  isSelected,
  isActionFocused = false,
  bubbleCluster,
  children,
  onToggleSelect,
  isMultiSelectMode = false,
}: MessageItemShellProps) {
  probeChatRender(`MessageItem:${messageId}`)

  const hiCls = isHighlighted ? 'rounded-[8px] bg-black/5 transition-colors duration-300' : ''
  const recallAnimCls = isRecallAnimating ? 'animate-[wxRecallShake_420ms_ease-in-out]' : ''
  const focusStyle = isActionFocused
    ? ({
        position: 'relative',
        zIndex: 1185,
        transform: 'scale(1.04)',
        transformOrigin: 'center center',
        transition: 'transform 280ms cubic-bezier(0.34, 1.4, 0.64, 1)',
      } as const)
    : ({
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      } as const)

  if (!isMultiSelectMode) {
    return (
      <div
        className={`wx-chat-msg-row ${gap} ${hiCls} ${recallAnimCls}`}
        data-wx-msg-id={messageId}
        data-wx-bubble-cluster={bubbleCluster}
        data-wx-action-focus={isActionFocused ? '1' : undefined}
        style={focusStyle}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      className={`wx-chat-msg-row ${gap} ${hiCls} ${recallAnimCls}`}
      data-wx-msg-id={messageId}
      data-wx-bubble-cluster={bubbleCluster}
      data-wx-selected={isSelected ? 'true' : undefined}
      data-wx-action-focus={isActionFocused ? '1' : undefined}
      style={focusStyle}
      onClickCapture={(e) => {
        e.stopPropagation()
        onToggleSelect?.()
      }}
    >
      {children}
    </div>
  )
}

function messageItemShellEqual(a: MessageItemShellProps, b: MessageItemShellProps): boolean {
  return (
    a.messageId === b.messageId &&
    a.status === b.status &&
    a.gap === b.gap &&
    a.isHighlighted === b.isHighlighted &&
    a.isRecallAnimating === b.isRecallAnimating &&
    a.isSelected === b.isSelected &&
    a.isActionFocused === b.isActionFocused &&
    a.showAvatarColumnSelf === b.showAvatarColumnSelf &&
    a.showAvatarColumnOther === b.showAvatarColumnOther &&
    a.otherAnimated === b.otherAnimated &&
    a.selfAnimated === b.selfAnimated &&
    a.isRecalled === b.isRecalled &&
    a.textFingerprint === b.textFingerprint &&
    a.bubbleCluster === b.bubbleCluster &&
    a.bubbleSkinKey === b.bubbleSkinKey &&
    a.isMultiSelectMode === b.isMultiSelectMode
  )
}

export const MemoizedMessageItem = memo(MessageItemShellInner, messageItemShellEqual)

/** 正文内容指纹：同长度改字（如「逗」→「都」）也必须变，否则 memo 挡住编辑后重绘 */
function fingerprintTextContent(text: string): string {
  const t = String(text ?? '')
  let h = 5381
  for (let i = 0; i < t.length; i += 1) {
    h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0
  }
  return `${t.length}:${h.toString(36)}`
}

/** 非 memo 消息行的 props 指纹，供父级决定是否跳过重建 children */
export function chatMsgRenderFingerprint(m: {
  id: string
  status?: string
  text?: string
  isRecalled?: boolean
  otherAnimated?: boolean
  selfAnimated?: boolean
  imageGenPending?: boolean
  imageGenAwaitingConfirm?: boolean
  imageGenFailed?: boolean
  images?: Array<{ base64?: string; type?: string }>
  translatedText?: string
  translationExpanded?: boolean
  miniGameInvite?: {
    kind?: string
    inviteId?: string
    charResponded?: string
    userResponded?: string
    replyText?: string
    matchResult?: string
  }
  coupleSpaceInvite?: {
    kind?: string
    inviteId?: string
    charResponded?: string
    userResponded?: string
    outcome?: string
    title?: string
    replyText?: string
  }
}): string {
  const img0 = m.images?.[0]
  const mediaKey = [
    m.imageGenPending ? '1' : '0',
    m.imageGenAwaitingConfirm ? '1' : '0',
    m.imageGenFailed ? '1' : '0',
    img0?.base64?.length ?? 0,
    img0?.type ?? '',
  ].join(':')
  const trRaw = m.translatedText ?? ''
  const tr = `${fingerprintTextContent(trRaw)}:${m.translationExpanded ? 1 : 0}`
  const base = `${m.id}|${m.status ?? ''}|${m.isRecalled ? 1 : 0}|${m.otherAnimated ? 1 : 0}|${m.selfAnimated ? 1 : 0}|${fingerprintTextContent(m.text ?? '')}|${mediaKey}|tr:${tr}`
  const cs = m.coupleSpaceInvite
  const withCs = cs
    ? `${base}|cs:${cs.kind ?? ''}:${cs.inviteId ?? ''}:${cs.charResponded ?? ''}:${cs.userResponded ?? ''}:${cs.outcome ?? ''}:${fingerprintTextContent(cs.title ?? '')}:${fingerprintTextContent(cs.replyText ?? '')}`
    : base
  const mg = m.miniGameInvite
  if (!mg) return withCs
  return `${withCs}|mg:${mg.kind ?? ''}:${mg.inviteId ?? ''}:${mg.charResponded ?? ''}:${mg.userResponded ?? ''}:${mg.matchResult ?? ''}:${fingerprintTextContent(mg.replyText ?? '')}`
}
