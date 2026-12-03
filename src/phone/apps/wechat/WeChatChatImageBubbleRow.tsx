import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'

import type { WeChatBubbleTheme } from '../../types'
import { resolveBubbleAvatarRadiusPx, resolveBubbleAvatarSizePx } from '../../types'
import {
  ChatGroupSenderNicknameWithRank,
  ChatGroupSpeakerRankOnAvatar,
} from './group/ChatGroupSpeakerAvatarWrap'
import { useWeChatLongPress } from './hooks/useWeChatLongPress'
import { composeMultiSelectLeading } from './chatHistory/MultiSelectAvatarSlot'
import { ChatImageLightbox } from './ChatImageLightbox'
import {
  CHAT_BUBBLE_ENTER_ANIMATE,
  CHAT_BUBBLE_ENTER_INITIAL,
  CHAT_BUBBLE_ENTER_TRANSITION,
  chatBubbleEnterDelayMs,
} from './chatBubbleEnterMotion'
import {
  DiscordMsgMeta,
  DISCORD_ENTER_ANIMATE,
  DISCORD_ENTER_INITIAL,
  DISCORD_ENTER_TRANSITION,
  formatDiscordTimeLabel,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from './wechatBubbleDiscordUi'
import { useCustomization } from '../../CustomizationContext'

type Props = {
  id: string
  isSelf: boolean
  src?: string
  /** 生图占位：正在生成 */
  generating?: boolean
  /** 已有描述、等待用户确认后再生成 */
  awaitingConfirm?: boolean
  /** 画面描述（确认前展示在占位中央） */
  description?: string
  /** 生图占位：生成失败 */
  genFailed?: boolean
  /** 生图失败时点击重试 / 确认生成 */
  onRetry?: () => void
  /** 用户确认开始生成 */
  onConfirmGenerate?: () => void
  /** 放大预览时重新生成（AI 配图） */
  canRegenerate?: boolean
  regenPrompt?: string
  regenerating?: boolean
  onRegenerate?: (prompt: string) => void | Promise<void>
  onSaveRegenPrompt?: (prompt: string) => void | Promise<void>
  isSticker?: boolean
  bubble: WeChatBubbleTheme
  showAvatar: boolean
  showAvatarColumn: boolean
  chatSelfAvatarUrl?: string
  chatOtherAvatarUrl?: string
  chatOtherSenderNickname?: string
  chatSelfSenderNickname?: string
  /** 消息时间戳；Discord 流式顶栏用 */
  messageTimestampMs?: number
  chatOtherAvatarRankBadge?: 'owner' | 'admin' | null
  chatSelfAvatarRankBadge?: 'owner' | 'admin' | null
  /** 头像旁头衔是否与昵称并排；关昵称显示时为 false，头衔叠头像 */
  groupRankShowBesideNickname?: boolean
  onOtherAvatarClick?: () => void
  selected?: boolean
  onLongPress?: (anchorRect: DOMRect) => void
  multiSelectAvatar?: ReactNode
  /** 多选消息时禁止点开大图（只勾选，对齐微信） */
  disableImagePreview?: boolean
  /** 新消息入场：头像先、图片气泡后 */
  enterAnimated?: boolean
  enterBaseDelayMs?: number
}

export function WeChatChatImageBubbleRow({
  id: _id,
  isSelf,
  src = '',
  generating = false,
  awaitingConfirm = false,
  description = '',
  genFailed = false,
  isSticker = false,
  bubble,
  showAvatar,
  showAvatarColumn,
  chatSelfAvatarUrl,
  chatOtherAvatarUrl,
  chatOtherSenderNickname,
  chatSelfSenderNickname,
  messageTimestampMs,
  chatOtherAvatarRankBadge = null,
  chatSelfAvatarRankBadge = null,
  groupRankShowBesideNickname = true,
  onOtherAvatarClick,
  selected = false,
  onLongPress,
  onRetry,
  onConfirmGenerate,
  canRegenerate = false,
  regenPrompt = '',
  regenerating = false,
  onRegenerate,
  onSaveRegenPrompt,
  multiSelectAvatar,
  disableImagePreview = false,
  enterAnimated = false,
  enterBaseDelayMs = 0,
}: Props) {
  const { state: customizationState } = useCustomization()
  const discordActive =
    bubble.bubbleTailStyle === 'discord' || isDiscordPresetActive(customizationState.wechatTheme)
  const discordNight = discordActive ? isDiscordNightMode(customizationState.wechatTheme) : true
  const discordPal = resolveDiscordPalette(discordNight)
  const anchorRef = useRef<HTMLDivElement>(null)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const avatarSide = isSelf ? 'self' : 'other'
  const avatarPx = resolveBubbleAvatarSizePx(bubble, avatarSide)
  const avatarRadiusPx = resolveBubbleAvatarRadiusPx(bubble, avatarSide)
  const bubbleRadius = isSelf ? `${bubble.selfBubbleRadiusPx}px` : `${bubble.otherBubbleRadiusPx}px`
  const showAvatarVisualEarly = showAvatar && showAvatarColumn
  const runEnter = enterAnimated
  const avatarEnterDelayS = runEnter ? Math.max(0, enterBaseDelayMs) / 1000 : 0
  const bubbleEnterDelayS = runEnter
    ? chatBubbleEnterDelayMs(enterBaseDelayMs, showAvatarVisualEarly) / 1000
    : 0
  const wrapAvatarEnter = (node: ReactNode) => {
    if (!runEnter || !showAvatarVisualEarly) return node
    return (
      <motion.div
        className="shrink-0"
        initial={discordActive ? DISCORD_ENTER_INITIAL : CHAT_BUBBLE_ENTER_INITIAL}
        animate={discordActive ? DISCORD_ENTER_ANIMATE : CHAT_BUBBLE_ENTER_ANIMATE}
        transition={{
          ...(discordActive ? DISCORD_ENTER_TRANSITION : CHAT_BUBBLE_ENTER_TRANSITION),
          delay: avatarEnterDelayS,
        }}
      >
        {node}
      </motion.div>
    )
  }
  const wrapBubbleEnter = (node: ReactNode) => {
    if (!runEnter) return node
    return (
      <motion.div
        className="min-w-0"
        initial={discordActive ? DISCORD_ENTER_INITIAL : CHAT_BUBBLE_ENTER_INITIAL}
        animate={discordActive ? DISCORD_ENTER_ANIMATE : CHAT_BUBBLE_ENTER_ANIMATE}
        transition={{
          ...(discordActive ? DISCORD_ENTER_TRANSITION : CHAT_BUBBLE_ENTER_TRANSITION),
          delay: bubbleEnterDelayS,
        }}
      >
        {node}
      </motion.div>
    )
  }
  const showAwaiting = awaitingConfirm && !generating && !genFailed
  const showGenerating = generating && !genFailed
  const showFailed = genFailed && !showGenerating && !showAwaiting
  /** 大图重新生成：仍有旧图，但需显示生成中（关大图后也保持） */
  const showRegenBusy = regenerating && !!src.trim() && !showGenerating && !showFailed && !showAwaiting
  const descText = description.trim()

  useEffect(() => {
    if (disableImagePreview) setLightboxOpen(false)
  }, [disableImagePreview])

  const bg = isSticker ? 'transparent' : 'transparent'
  const border = isSticker
    ? 'none'
    : '1px solid rgba(0,0,0,0.06)'

  const handleLongPress = useCallback(() => {
    if (!onLongPress) return
    const el = anchorRef.current
    if (!el) return
    onLongPress(el.getBoundingClientRect())
  }, [onLongPress])

  const { bind, pressing } = useWeChatLongPress({
    enabled: !!onLongPress && !showGenerating,
    ms: 500,
    moveThresholdPx: 10,
    onLongPress: () => handleLongPress(),
    onTap: () => {
      if (showGenerating) return
      if (showAwaiting) {
        onConfirmGenerate?.()
        return
      }
      if (showFailed) {
        onRetry?.()
        return
      }
      if (disableImagePreview) return
      setLightboxOpen(true)
    },
  })

  const failedBind = useWeChatLongPress({
    enabled: showFailed && !!onRetry,
    ms: 500,
    moveThresholdPx: 10,
    onLongPress: () => handleLongPress(),
    onTap: () => onRetry?.(),
  }).bind

  const awaitingBind = useWeChatLongPress({
    enabled: showAwaiting && !!onConfirmGenerate,
    ms: 500,
    moveThresholdPx: 10,
    onLongPress: () => handleLongPress(),
    onTap: () => onConfirmGenerate?.(),
  }).bind

  const imageBlock = useMemo(() => {
    if (showAwaiting || showGenerating || showFailed) {
      return (
        <div
          ref={anchorRef}
          className="relative inline-flex select-none items-center justify-center"
          style={{
            width: isSticker ? 160 : 180,
            maxWidth: isSticker ? '46vw' : '56vw',
            minHeight: isSticker ? 120 : 160,
            borderRadius: bubbleRadius,
            border: showAwaiting ? '1px dashed rgba(0,0,0,0.18)' : border,
            background: '#f3f3f3',
            userSelect: 'none',
            WebkitUserSelect: 'none' as any,
            WebkitTouchCallout: 'none' as any,
          }}
          {...(showAwaiting && onConfirmGenerate
            ? awaitingBind
            : showFailed && onRetry
              ? failedBind
              : onLongPress
                ? bind
                : {})}
        >
          <div className="flex w-full flex-col items-center gap-2 px-3 py-5 text-center">
            {showGenerating ? (
              <>
                <span
                  className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-black/10 border-t-black/45"
                  aria-hidden
                />
                <span className="text-[12px] leading-snug text-black/55">正在生成中…</span>
              </>
            ) : showAwaiting ? (
              <>
                {descText ? (
                  <p className="max-h-[88px] overflow-y-auto px-1 text-left text-[11px] leading-relaxed text-black/55">
                    {descText}
                  </p>
                ) : (
                  <span className="text-[12px] leading-snug text-black/45">配图描述</span>
                )}
                <span className="text-[12px] font-medium leading-snug text-[#576B95]">点按生成</span>
              </>
            ) : (
              <>
                <span className="text-[12px] leading-snug text-black/45">图片生成失败</span>
                {onRetry ? (
                  <span className="text-[12px] font-medium leading-snug text-[#576B95]">点击重试</span>
                ) : null}
              </>
            )}
          </div>
          {selected ? (
            <span
              className="pointer-events-none absolute inset-0"
              style={{
                borderRadius: bubbleRadius,
                background: 'rgba(0,0,0,0.08)',
              }}
              aria-hidden
            />
          ) : null}
        </div>
      )
    }
    return (
      <div
        ref={anchorRef}
        className="relative inline-block cursor-zoom-in select-none transition-[transform,opacity] duration-150 ease-out"
        style={{
          borderRadius: bubbleRadius,
          border,
          background: bg,
          userSelect: 'none',
          WebkitUserSelect: 'none' as any,
          WebkitTouchCallout: 'none' as any,
          transform: pressing && !selected ? 'scale(0.98)' : 'scale(1)',
          opacity: pressing && !selected ? 0.9 : 1,
          transformOrigin: discordActive || !isSelf ? 'left bottom' : 'right bottom',
        }}
        {...bind}
      >
        <img
          src={src}
          alt=""
          className={
            isSticker
              ? 'block h-auto max-h-[min(200px,36vh)] w-[160px] max-w-[46vw] select-none object-contain'
              : 'block h-auto max-h-[min(360px,50vh)] w-[180px] max-w-[56vw] select-none object-contain'
          }
          style={{
            borderRadius: bubbleRadius,
            opacity: showRegenBusy ? 0.55 : 1,
          }}
          draggable={false}
        />
        {showRegenBusy ? (
          <span
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/25"
            style={{ borderRadius: bubbleRadius }}
            aria-live="polite"
          >
            <span
              className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/25 border-t-white/90"
              aria-hidden
            />
            <span className="text-[11px] font-medium text-white/95">重新生成中…</span>
          </span>
        ) : null}
        {selected ? (
          <span
            className="pointer-events-none absolute inset-0"
            style={{
              borderRadius: bubbleRadius,
              background: 'rgba(0,0,0,0.08)',
            }}
            aria-hidden
          />
        ) : null}
      </div>
    )
  }, [
    awaitingBind,
    bg,
    bind,
    border,
    bubbleRadius,
    descText,
    discordActive,
    failedBind,
    isSelf,
    isSticker,
    onConfirmGenerate,
    onLongPress,
    onRetry,
    pressing,
    selected,
    showAwaiting,
    showFailed,
    showGenerating,
    showRegenBusy,
    src,
  ])

  const showAvatarVisual = showAvatar && showAvatarColumn
  const reserveAvatarGutter = showAvatar
  const selfChatAvatarSrc = isSelf ? (chatSelfAvatarUrl?.trim() ?? '') : ''
  const otherChatAvatarSrc = !isSelf ? (chatOtherAvatarUrl?.trim() ?? '') : ''
  const rankBeside = groupRankShowBesideNickname !== false
  /** LINE / iMessage / Telegram / Talkmaker：文字气泡有 ml-3/mr-3 给尾巴，表情包对齐气泡本体 */
  const altMessengerInset =
    bubble.bubbleTailStyle === 'line' ||
    bubble.bubbleTailStyle === 'imessage' ||
    bubble.bubbleTailStyle === 'telegram' ||
    bubble.bubbleTailStyle === 'talkmaker'
  const imageInsetClass = altMessengerInset ? (isSelf ? 'mr-3' : 'ml-3') : ''
  /** 微信 App 头像无描边（与文字气泡一致）；其它主题保留细边框 */
  const avatarBorder =
    bubble.bubbleTailStyle === 'wechat' || discordActive
      ? 'none'
      : '1px solid color-mix(in oklab, var(--wx-border) 70%, transparent)'
  const avatarImgStyle = {
    width: discordActive ? discordPal.avatar : avatarPx,
    height: discordActive ? discordPal.avatar : avatarPx,
    borderRadius: discordActive ? 999 : `${avatarRadiusPx}px`,
    border: avatarBorder,
    boxSizing: 'border-box' as const,
    background: discordActive ? discordPal.surface : undefined,
  }

  const imageWithInset = wrapBubbleEnter(
    imageInsetClass ? <div className={imageInsetClass}>{imageBlock}</div> : imageBlock,
  )

  const lightbox =
    src.trim() && !showFailed && !showAwaiting ? (
      <ChatImageLightbox
        open={lightboxOpen}
        src={src}
        onClose={() => setLightboxOpen(false)}
        regenPrompt={canRegenerate ? regenPrompt : undefined}
        regenerating={regenerating || showRegenBusy}
        onRegenerate={
          canRegenerate && onRegenerate
            ? (prompt) => {
                void Promise.resolve(onRegenerate(prompt))
              }
            : undefined
        }
        onSavePrompt={
          canRegenerate && onSaveRegenPrompt
            ? async (prompt) => {
                await onSaveRegenPrompt(prompt)
              }
            : undefined
        }
      />
    ) : null

  if (discordActive) {
    const isGroupHead = showAvatarColumn
    const avatarSrc = isSelf ? selfChatAvatarSrc : otherChatAvatarSrc
    const discordName = isSelf
      ? chatSelfSenderNickname?.trim() || '我'
      : chatOtherSenderNickname?.trim() || '对方'
    const discordTime =
      typeof messageTimestampMs === 'number'
        ? formatDiscordTimeLabel(messageTimestampMs)
        : formatDiscordTimeLabel()
    const discordAvatarPx = discordPal.avatar
    return (
      <>
        <motion.div
          className="group/discord-msg w-full max-w-full shrink-0 overflow-visible"
          data-wx-msg-id={_id}
          style={{
            paddingTop: isGroupHead ? 16 : 2,
            paddingBottom: 2,
            paddingLeft: 16,
            paddingRight: 16,
            fontFamily: discordPal.font,
            background: selected ? discordPal.rowHover : 'transparent',
          }}
          initial={runEnter ? DISCORD_ENTER_INITIAL : undefined}
          animate={runEnter ? DISCORD_ENTER_ANIMATE : undefined}
          transition={
            runEnter ? { ...DISCORD_ENTER_TRANSITION, delay: bubbleEnterDelayS } : undefined
          }
        >
          <div className="flex w-full min-w-0 items-start gap-3">
            <div
              className="relative flex shrink-0 justify-center"
              style={{ width: discordAvatarPx, minHeight: isGroupHead ? discordAvatarPx : 0 }}
            >
              {isGroupHead
                ? composeMultiSelectLeading(
                    multiSelectAvatar,
                    wrapAvatarEnter(
                      avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt=""
                          width={discordAvatarPx}
                          height={discordAvatarPx}
                          className="object-cover"
                          style={avatarImgStyle}
                          onClick={!isSelf ? onOtherAvatarClick : undefined}
                          aria-hidden
                        />
                      ) : (
                        <div
                          className="shrink-0"
                          style={avatarImgStyle}
                          onClick={!isSelf ? onOtherAvatarClick : undefined}
                          aria-hidden
                        />
                      ),
                    ),
                    showAvatarColumn,
                    discordAvatarPx,
                  )
                : null}
            </div>
            <div className="relative min-w-0 flex-1 text-left">
              {isGroupHead ? (
                <DiscordMsgMeta
                  senderName={discordName}
                  timeLabel={discordTime}
                  isSelf={isSelf}
                  night={discordNight}
                />
              ) : null}
              <div className="relative min-w-0 max-w-full">{imageWithInset}</div>
            </div>
          </div>
        </motion.div>
        {lightbox}
      </>
    )
  }

  if (!isSelf) {
    return (
      <>
        <div className="w-full max-w-full shrink-0 overflow-x-visible" data-wx-msg-id={_id}>
        {!showAvatar && !multiSelectAvatar ? (
          <div className="ml-[24px] mr-auto min-w-0">{imageWithInset}</div>
        ) : showAvatarVisual || multiSelectAvatar ? (
          <div className="ml-[24px] mr-auto flex max-w-full flex-row items-start gap-[12px]">
            {composeMultiSelectLeading(
              multiSelectAvatar,
              wrapAvatarEnter(
              <ChatGroupSpeakerRankOnAvatar
                chromeSide="other"
                sizePx={avatarPx}
                rankBadge={rankBeside ? null : chatOtherAvatarRankBadge}
              >
                {otherChatAvatarSrc ? (
                <img
                  src={otherChatAvatarSrc}
                  alt=""
                  width={avatarPx}
                  height={avatarPx}
                  className="shrink-0 object-cover"
                  style={avatarImgStyle}
                  onClick={onOtherAvatarClick}
                  aria-hidden
                />
              ) : (
                <div
                  className="shrink-0"
                  style={{
                    ...avatarImgStyle,
                    background: 'rgba(0,0,0,0.06)',
                  }}
                  onClick={onOtherAvatarClick}
                  aria-hidden
                />
              )}
              </ChatGroupSpeakerRankOnAvatar>,
              ),
              showAvatarColumn,
              avatarPx,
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
              {imageWithInset}
            </div>
          </div>
        ) : reserveAvatarGutter ? (
          <div className="ml-[24px] mr-auto flex max-w-full flex-row items-start gap-[12px]">
            {composeMultiSelectLeading(
              multiSelectAvatar,
              <ChatGroupSpeakerRankOnAvatar
                chromeSide="other"
                sizePx={avatarPx}
                rankBadge={rankBeside ? null : chatOtherAvatarRankBadge}
              >
                <div className="shrink-0" style={{ width: avatarPx, height: avatarPx }} aria-hidden />
              </ChatGroupSpeakerRankOnAvatar>,
              showAvatarColumn,
              avatarPx,
            )}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-[3px]">
              {!multiSelectAvatar && rankBeside ? (
                <ChatGroupSenderNicknameWithRank nickname={chatOtherSenderNickname} rankBadge={chatOtherAvatarRankBadge ?? null} />
              ) : null}
              {imageWithInset}
            </div>
          </div>
        ) : (
          <div className="ml-[24px] mr-auto min-w-0">{imageWithInset}</div>
        )}
      </div>
      {lightbox}
      </>
    )
  }

  return (
    <>
      <div className="flex w-full max-w-full shrink-0 items-end justify-end gap-[4px] overflow-x-visible" data-wx-msg-id={_id}>
      {!showAvatar && !multiSelectAvatar ? (
        <div className="mr-[24px] ml-auto min-w-0">{imageWithInset}</div>
      ) : showAvatarVisual || multiSelectAvatar ? (
        <div className="mr-[24px] ml-auto flex max-w-full flex-row items-start gap-[12px]">
          {imageWithInset}
          {composeMultiSelectLeading(
            multiSelectAvatar,
            wrapAvatarEnter(
            <ChatGroupSpeakerRankOnAvatar
              chromeSide="self"
              sizePx={avatarPx}
              rankBadge={rankBeside ? null : chatSelfAvatarRankBadge}
            >
                {selfChatAvatarSrc ? (
              <img
                src={selfChatAvatarSrc}
                alt=""
                width={avatarPx}
                height={avatarPx}
                className="shrink-0 object-cover"
                style={avatarImgStyle}
                aria-hidden
              />
            ) : (
              <div
                className="shrink-0"
                style={{
                  ...avatarImgStyle,
                  background: 'rgba(0,0,0,0.04)',
                }}
                aria-hidden
              />
            )}
              </ChatGroupSpeakerRankOnAvatar>,
            ),
          showAvatarColumn,
          avatarPx,
          )}
        </div>
      ) : reserveAvatarGutter ? (
        <div className="mr-[24px] ml-auto flex max-w-full flex-row items-start gap-[12px]">
          {imageWithInset}
          {composeMultiSelectLeading(
            multiSelectAvatar,
            <ChatGroupSpeakerRankOnAvatar
              chromeSide="self"
              sizePx={avatarPx}
              rankBadge={rankBeside ? null : chatSelfAvatarRankBadge}
            >
              <div className="shrink-0" style={{ width: avatarPx, height: avatarPx }} aria-hidden />
            </ChatGroupSpeakerRankOnAvatar>,
            showAvatarColumn,
            avatarPx,
          )}
        </div>
      ) : (
        <div className="mr-[24px] ml-auto min-w-0">{imageWithInset}</div>
      )}
      </div>
      {lightbox}
    </>
  )
}
