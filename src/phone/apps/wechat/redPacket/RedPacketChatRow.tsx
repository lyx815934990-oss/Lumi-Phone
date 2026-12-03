import { useCallback, useMemo, useRef, type ReactNode } from 'react'

import type { WeChatBubbleTheme } from '../../../types'
import { resolveBubbleAvatarRadiusPx, resolveBubbleAvatarSizePx } from '../../../types'
import {
  ChatGroupSenderNicknameWithRank,
  ChatGroupSpeakerRankOnAvatar,
} from '../group/ChatGroupSpeakerAvatarWrap'
import { useLongPress } from '../hooks/useWeChatLongPress'
import { RedPacketBubble, type RedPacketBubbleData } from './RedPacketBubble'
import { useChatSkinEngine } from '../WeChatChatSkinEngineContext'
import { resolveMessengerBubbleStyle } from '../wechatMessengerSpecialBubbles'

type Props = {
  id: string
  isSelf: boolean
  data: RedPacketBubbleData
  bubble: WeChatBubbleTheme
  showAvatar: boolean
  showAvatarColumn: boolean
  chatSelfAvatarUrl?: string
  chatOtherAvatarUrl?: string
  chatOtherSenderNickname?: string
  chatOtherAvatarRankBadge?: 'owner' | 'admin' | null
  chatSelfAvatarRankBadge?: 'owner' | 'admin' | null
  groupRankShowBesideNickname?: boolean
  selected?: boolean
  multiSelectAvatar?: ReactNode
  onOpen: () => void
  onLongPress?: (anchorRect: DOMRect) => void
  replyPreview?: { senderName: string; content: string; onClick?: () => void }
}

/**
 * 与图片气泡行一致：头像列 + 红包卡片；短按打开拆红包，长按出操作面板。
 */
export function RedPacketChatRow({
  id: _id,
  isSelf,
  data,
  bubble,
  showAvatar,
  showAvatarColumn,
  chatSelfAvatarUrl,
  chatOtherAvatarUrl,
  chatOtherSenderNickname,
  chatOtherAvatarRankBadge = null,
  chatSelfAvatarRankBadge = null,
  groupRankShowBesideNickname = true,
  selected = false,
  multiSelectAvatar,
  onOpen,
  onLongPress,
  replyPreview,
}: Props) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const bubbleRadius = isSelf ? `${bubble.selfBubbleRadiusPx}px` : `${bubble.otherBubbleRadiusPx}px`
  const avatarSide = isSelf ? 'self' : 'other'
  const avatarPx = resolveBubbleAvatarSizePx(bubble, avatarSide)
  const avatarRadiusPx = resolveBubbleAvatarRadiusPx(bubble, avatarSide)

  const handleLongPress = useCallback(() => {
    if (!onLongPress) return
    const el = anchorRef.current
    if (!el) return
    onLongPress(el.getBoundingClientRect())
  }, [onLongPress])

  const { bind, pressing } = useLongPress({
    enabled: !!onLongPress,
    ms: 500,
    moveThresholdPx: 10,
    onLongPress: () => handleLongPress(),
    // 触控短按走 pointer；比 click 更稳（避免 capture 后 click 丢失）
    onTap: onLongPress ? () => onOpen() : undefined,
  })

  const chatSkinEngine = useChatSkinEngine()
  const messengerStyle = resolveMessengerBubbleStyle(bubble, chatSkinEngine)
  const decorativeVariant =
    bubble.bubbleTailStyle === 'y2k-jelly' || bubble.messengerBubbleStyle === 'y2k-jelly'
      ? ('y2k-jelly' as const)
      : bubble.bubbleTailStyle === 'dessert-menu' || bubble.messengerBubbleStyle === 'dessert-menu'
        ? ('dessert-menu' as const)
        : bubble.bubbleTailStyle === 'summer-pool' || bubble.messengerBubbleStyle === 'summer-pool'
          ? ('summer-pool' as const)
          : bubble.bubbleTailStyle === 'morandi-fog' || bubble.messengerBubbleStyle === 'morandi-fog'
            ? ('morandi-fog' as const)
            : bubble.bubbleTailStyle === 'sakura-story' || bubble.messengerBubbleStyle === 'sakura-story'
              ? ('sakura-story' as const)
              : bubble.bubbleTailStyle === 'pure-black' || bubble.messengerBubbleStyle === 'pure-black'
                ? ('pure-black' as const)
              : bubble.bubbleTailStyle === 'discord' || bubble.messengerBubbleStyle === 'discord'
                ? ('discord' as const)
              : bubble.bubbleTailStyle === 'pop-comic' || bubble.messengerBubbleStyle === 'pop-comic'
                ? ('pop-comic' as const)
                : null

  const packetBlock = useMemo(
    () => (
      <div
        ref={anchorRef}
        className="relative inline-block select-none transition-[transform,opacity] duration-150 ease-out"
        style={{
          borderRadius: messengerStyle === 'wechat' ? bubbleRadius : undefined,
          transform: pressing && !selected ? 'scale(0.98)' : 'scale(1)',
          opacity: pressing && !selected ? 0.92 : 1,
          transformOrigin: isSelf ? 'right bottom' : 'left bottom',
          userSelect: 'none',
          WebkitUserSelect: 'none' as React.CSSProperties['WebkitUserSelect'],
          WebkitTouchCallout: 'none' as React.CSSProperties['WebkitTouchCallout'],
        }}
        {...bind}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen()
          }
        }}
        onClick={(e) => {
          e.stopPropagation()
          // 有长按时短按已由 onTap 处理，避免 click 再开一次
          if (onLongPress) return
          onOpen()
        }}
      >
        <RedPacketBubble
          messageId={_id}
          data={data}
          isSelf={isSelf}
          messengerStyle={messengerStyle}
          decorativeVariant={decorativeVariant}
          onAction={onOpen}
          replyPreview={replyPreview}
          replyIsSelf={isSelf}
        />
        {selected ? (
          <span
            className="pointer-events-none absolute inset-0 rounded-[14px]"
            style={{ background: 'rgba(0,0,0,0.08)' }}
            aria-hidden
          />
        ) : null}
      </div>
    ),
    [
      bind,
      bubbleRadius,
      data,
      decorativeVariant,
      isSelf,
      messengerStyle,
      onLongPress,
      onOpen,
      pressing,
      replyPreview,
      selected,
      _id,
    ],
  )

  const showAvatarVisual = showAvatar && showAvatarColumn
  const reserveAvatarGutter = showAvatar
  const selfChatAvatarSrc = isSelf ? (chatSelfAvatarUrl?.trim() ?? '') : ''
  const otherChatAvatarSrc = !isSelf ? (chatOtherAvatarUrl?.trim() ?? '') : ''
  const rankBeside = groupRankShowBesideNickname !== false

  if (!isSelf) {
    return (
      <div className="w-[100vw] max-w-[100vw] shrink-0 overflow-x-visible" data-wx-msg-id={_id}>
        {!showAvatar && !multiSelectAvatar ? (
          <div className="ml-[24px] mr-auto min-w-0">{packetBlock}</div>
        ) : showAvatarVisual || multiSelectAvatar ? (
          <div className="ml-[24px] mr-auto flex max-w-full flex-row items-start gap-[12px]">
            {multiSelectAvatar ?? (
              <ChatGroupSpeakerRankOnAvatar chromeSide="other" rankBadge={rankBeside ? null : chatOtherAvatarRankBadge} sizePx={avatarPx}>
                {otherChatAvatarSrc ? (
                  <img
                    src={otherChatAvatarSrc}
                    alt=""
                    width={avatarPx}
                    height={avatarPx}
                    className="shrink-0 object-cover"
                    style={{
                      width: avatarPx, height: avatarPx, borderRadius: `${avatarRadiusPx}px`,
                      border: '1px solid color-mix(in oklab, var(--wx-border) 70%, transparent)',
                    }}
                    aria-hidden
                  />
                ) : (
                  <div
                    className="shrink-0"
                    style={{
                      width: avatarPx, height: avatarPx, borderRadius: `${avatarRadiusPx}px`,
                      background: 'rgba(0,0,0,0.06)',
                      border: '1px solid color-mix(in oklab, var(--wx-border) 70%, transparent)',
                    }}
                    aria-hidden
                  />
                )}
              </ChatGroupSpeakerRankOnAvatar>
            )}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-[3px]">
              {!multiSelectAvatar && rankBeside ? (
                <ChatGroupSenderNicknameWithRank nickname={chatOtherSenderNickname} rankBadge={chatOtherAvatarRankBadge ?? null} />
              ) : !multiSelectAvatar && chatOtherSenderNickname?.trim() ? (
                <span
                  className="max-w-[min(200px,calc(100vw-24px-24px-40px-12px))] truncate text-[11px] leading-snug"
                  style={{ color: 'var(--wx-text-muted, #888)' }}
                >
                  {chatOtherSenderNickname.trim()}
                </span>
              ) : null}
              {packetBlock}
            </div>
          </div>
        ) : reserveAvatarGutter ? (
          <div className="ml-[24px] mr-auto flex max-w-full flex-row items-start gap-[12px]">
            {multiSelectAvatar ?? (
              <ChatGroupSpeakerRankOnAvatar chromeSide="other" rankBadge={rankBeside ? null : chatOtherAvatarRankBadge} sizePx={avatarPx}>
                <div className="shrink-0" style={{ width: avatarPx, height: avatarPx }} aria-hidden />
              </ChatGroupSpeakerRankOnAvatar>
            )}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-[3px]">
              {!multiSelectAvatar && rankBeside ? (
                <ChatGroupSenderNicknameWithRank nickname={chatOtherSenderNickname} rankBadge={chatOtherAvatarRankBadge ?? null} />
              ) : null}
              {packetBlock}
            </div>
          </div>
        ) : (
          <div className="ml-[24px] mr-auto min-w-0">{packetBlock}</div>
        )}
      </div>
    )
  }

  return (
    <div className="flex w-[100vw] max-w-[100vw] shrink-0 items-end justify-end gap-[4px] overflow-x-visible" data-wx-msg-id={_id}>
      {!showAvatar && !multiSelectAvatar ? (
        <div className="mr-[24px] ml-auto min-w-0">{packetBlock}</div>
      ) : showAvatarVisual || multiSelectAvatar ? (
        <div className="mr-[24px] ml-auto flex max-w-full flex-row items-start gap-[12px]">
          {packetBlock}
          {multiSelectAvatar ?? (
            <ChatGroupSpeakerRankOnAvatar chromeSide="self" rankBadge={rankBeside ? null : chatSelfAvatarRankBadge} sizePx={avatarPx}>
              {selfChatAvatarSrc ? (
                <img
                  src={selfChatAvatarSrc}
                  alt=""
                  width={avatarPx}
                  height={avatarPx}
                  className="shrink-0 object-cover"
                  style={{
                    width: avatarPx, height: avatarPx, borderRadius: `${avatarRadiusPx}px`,
                    border: '1px solid color-mix(in oklab, var(--wx-border) 70%, transparent)',
                  }}
                  aria-hidden
                />
              ) : (
                <div
                  className="shrink-0"
                  style={{
                    width: avatarPx, height: avatarPx, borderRadius: `${avatarRadiusPx}px`,
                    background: 'rgba(0,0,0,0.04)',
                  }}
                  aria-hidden
                />
              )}
            </ChatGroupSpeakerRankOnAvatar>
          )}
        </div>
      ) : reserveAvatarGutter ? (
        <div className="mr-[24px] ml-auto flex max-w-full flex-row items-start gap-[12px]">
          {packetBlock}
          {multiSelectAvatar ?? (
            <ChatGroupSpeakerRankOnAvatar chromeSide="self" rankBadge={rankBeside ? null : chatSelfAvatarRankBadge} sizePx={avatarPx}>
              <div className="shrink-0" style={{ width: avatarPx, height: avatarPx }} aria-hidden />
            </ChatGroupSpeakerRankOnAvatar>
          )}
        </div>
      ) : (
        <div className="mr-[24px] ml-auto min-w-0">{packetBlock}</div>
      )}
    </div>
  )
}
