import { Check, Hourglass } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import {
  ImessageApplePayCashCard,
  LinePayCard,
  TalkmakerPayCard,
  TelegramInvoiceCard,
  type MessengerBubbleStyle,
} from '../wechatMessengerSpecialBubbles'
import { WechatRedPacketBubbleFace } from '../wechatBubbleWechatUi'
import { CssRedPacketShell } from '../cssSkinShells'
import { DessertMenuRedPacketBubbleFace } from '../dessertMenuPayUi'
import { MorandiFogRedPacketBubbleFace } from '../morandiFogPayUi'
import { PopComicRedPacketBubbleFace } from '../popComicPayUi'
import { SakuraStoryRedPacketBubbleFace } from '../sakuraStoryPayUi'
import { PureBlackRedPacketBubbleFace } from '../pureBlackPayUi'
import { DiscordRedPacketBubbleFace } from '../discordPayUi'
import { SummerPoolRedPacketBubbleFace } from '../summerPoolPayUi'
import { Y2kJellyRedPacketBubbleFace } from '../y2kJellyPayUi'
import {
  isLumiRedPacketOpenedUi,
  LUMI_REDPACKET_OPENED_CHANGED_EVENT,
} from './lumiRedPacketOpenedStore'

export type RedPacketBubbleData = {
  remark: string
  opened: boolean
  amountYuan: number
  /** 过期未领；为 true 时优先展示过期态（祝福语可带删除线） */
  expired?: boolean
}

type VisualKind = 'unclaimed' | 'claimed' | 'expired'

function resolveVisual(data: RedPacketBubbleData): VisualKind {
  if (data.expired && !data.opened) return 'expired'
  if (data.opened) return 'claimed'
  return 'unclaimed'
}

function resolveLiveOpened(messageId: string | undefined, propOpened: boolean): boolean {
  if (propOpened) return true
  const id = messageId?.trim()
  if (!id) return false
  return isLumiRedPacketOpenedUi(id)
}

/** 闭合信封：描边跟 --wx-special-rp-accent，主题可整卡染色 */
function IconClosedEnvelope() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden>
      <defs>
        <linearGradient id="rp-env-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        data-wx-rp-stroke
        x="5"
        y="11"
        width="30"
        height="23"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth="1"
      />
      <path
        data-wx-rp-stroke
        d="M5 14 L20 24 L35 14"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.85}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle
        data-wx-rp-stroke
        cx="20"
        cy="22"
        r="5.5"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.85}
        strokeWidth="1"
      />
      <circle
        data-wx-rp-fill
        cx="20"
        cy="22"
        r="2.2"
        fill="currentColor"
        fillOpacity={0.35}
        stroke="none"
      />
      <rect x="5" y="11" width="30" height="23" rx="2.5" fill="url(#rp-env-shine)" stroke="none" />
    </svg>
  )
}

/** 已拆：勾选跟主题强调色 */
function IconOpenedMark() {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
      style={{
        borderColor: 'color-mix(in srgb, var(--wx-special-rp-accent, #D4AF37) 35%, transparent)',
        background: 'color-mix(in srgb, var(--wx-special-rp-accent, #D4AF37) 12%, transparent)',
        color: 'var(--wx-special-rp-accent, #9ca3af)',
      }}
    >
      <Check className="size-[18px]" strokeWidth={1.65} aria-hidden />
    </div>
  )
}

/** 过期：沙漏 */
function IconExpired() {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
      style={{
        borderColor: 'rgba(156,163,175,0.45)',
        background: 'rgba(156,163,175,0.12)',
        color: '#9ca3af',
      }}
    >
      <Hourglass className="size-[17px]" strokeWidth={1.5} aria-hidden />
    </div>
  )
}

/**
 * 柔和浅色铂金风红包气泡：高定邀请函式卡片，摒弃高饱和金红。
 * 已领取态与转账气泡同构：优先读独立 UI store + 事件，不绑死 ChatRoom items。
 */
export function RedPacketBubble({
  messageId,
  data,
  isSelf,
  messengerStyle = 'lumi',
  decorativeVariant,
  onAction,
  replyPreview,
  replyIsSelf = false,
}: {
  /** 聊天消息 id：用于订阅本地已拆状态（与 transferId 同角色） */
  messageId?: string
  data: RedPacketBubbleData
  isSelf: boolean
  messengerStyle?: MessengerBubbleStyle
  /** 装饰主题专属形态（优先于 lumi 默认壳） */
  decorativeVariant?:
    | 'y2k-jelly'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'discord'
    | 'pop-comic'
    | null
  onAction?: () => void
  replyPreview?: { senderName: string; content: string; onClick?: () => void }
  replyIsSelf?: boolean
}) {
  const [liveOpened, setLiveOpened] = useState(() => resolveLiveOpened(messageId, data.opened))
  // hooks 必须在所有 early return 之前：装饰主题 ↔ 微信切换时否则会触发
  // "Rendered fewer hooks than expected"
  const cardRef = useRef<HTMLDivElement>(null)
  const [zhLocale, setZhLocale] = useState(false)

  useEffect(() => {
    setLiveOpened(resolveLiveOpened(messageId, data.opened))
  }, [messageId, data.opened])

  useEffect(() => {
    const sync = () => setLiveOpened(resolveLiveOpened(messageId, data.opened))
    window.addEventListener(LUMI_REDPACKET_OPENED_CHANGED_EVENT, sync)
    return () => window.removeEventListener(LUMI_REDPACKET_OPENED_CHANGED_EVENT, sync)
  }, [messageId, data.opened])

  useLayoutEffect(() => {
    const el = cardRef.current
    if (!el) return
    setZhLocale(getComputedStyle(el).getPropertyValue('--wx-special-locale').trim() === 'zh')
  }, [])

  const liveData: RedPacketBubbleData = { ...data, opened: liveOpened || data.opened }
  const kind = resolveVisual(liveData)
  if (messengerStyle === 'imessage') {
    return <ImessageApplePayCashCard amountYuan={liveData.amountYuan} remark={liveData.remark} />
  }
  if (messengerStyle === 'telegram') {
    const title = kind === 'unclaimed' ? 'Gift' : kind === 'claimed' ? 'Gift Opened' : 'Gift Expired'
    const btn =
      kind === 'unclaimed' ? `Open ¥${Number(liveData.amountYuan || 0).toFixed(2)}` : kind === 'claimed' ? 'View Gift' : 'Expired'
    return (
      <TelegramInvoiceCard
        title={title}
        description={liveData.remark?.trim() || '恭喜发财，大吉大利'}
        amountYuan={liveData.amountYuan}
        buttonLabel={btn}
        emoji="🎁"
        onAction={onAction}
        replyPreview={replyPreview}
        replyIsSelf={replyIsSelf}
      />
    )
  }
  if (messengerStyle === 'line') {
    return (
      <LinePayCard
        amountYuan={liveData.amountYuan}
        remark={liveData.remark}
        status={kind === 'unclaimed' ? 'pending' : kind === 'claimed' ? 'accepted' : 'returned'}
        onAction={onAction}
      />
    )
  }
  if (messengerStyle === 'talkmaker') {
    return (
      <TalkmakerPayCard
        amountYuan={liveData.amountYuan}
        remark={liveData.remark}
        status={kind === 'unclaimed' ? 'pending' : kind === 'claimed' ? 'accepted' : 'returned'}
        onAction={onAction}
      />
    )
  }

  const remark = (liveData.remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'

  if (messengerStyle === 'wechat') {
    return <WechatRedPacketBubbleFace remark={remark} kind={kind} isSelf={isSelf} />
  }

  if (messengerStyle === 'css') {
    return <CssRedPacketShell remark={remark} kind={kind} isSelf={isSelf} />
  }

  if (decorativeVariant === 'y2k-jelly') {
    return <Y2kJellyRedPacketBubbleFace remark={remark} kind={kind} />
  }

  if (decorativeVariant === 'dessert-menu') {
    return (
      <DessertMenuRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'summer-pool') {
    return (
      <SummerPoolRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'morandi-fog') {
    return (
      <MorandiFogRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'sakura-story') {
    return (
      <SakuraStoryRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'pure-black') {
    return (
      <PureBlackRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'discord') {
    return (
      <DiscordRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'pop-comic') {
    return (
      <PopComicRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  const remarkLegacy = zhLocale
    ? (liveData.remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'
    : (liveData.remark || 'Best Wishes').trim() || 'Best Wishes'
  const tag = zhLocale
    ? kind === 'expired'
      ? '已过期'
      : '红包'
    : kind === 'unclaimed'
      ? 'RED PACKET'
      : kind === 'claimed'
        ? 'OPENED'
        : 'EXPIRED'

  const isClaimed = kind === 'claimed'
  const isExpired = kind === 'expired'
  const shadowCls = isClaimed
    ? 'shadow-none'
    : isExpired
      ? 'shadow-[0_2px_10px_rgba(15,23,42,0.04)]'
      : 'shadow-[0_4px_15px_rgba(212,175,55,0.08)]'

  return (
    <div
      ref={cardRef}
      data-wx-msg-kind="red-packet"
      data-wx-special-status={kind}
      className={`w-[min(220px,72vw)] max-w-full shrink-0 select-none text-left transition-opacity duration-150 ease-out ${
        isClaimed ? 'opacity-60' : 'opacity-100'
      }`}
      style={{ borderRadius: 14 }}
    >
      <div
        data-wx-special-card
        className={`overflow-hidden rounded-[14px] px-3.5 py-3 transition-[box-shadow,background,border-color] duration-150 ease-out ${shadowCls}`}
        style={{
          background: isExpired ? '#f9fafb' : 'var(--wx-special-rp-bg, #ffffff)',
          borderWidth: 1,
          borderStyle: 'solid',
          borderColor: isClaimed
            ? 'rgba(229, 231, 235, 0.9)'
            : isExpired
              ? 'rgba(229, 231, 235, 0.7)'
              : 'var(--wx-special-rp-border, rgba(212, 175, 55, 0.3))',
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            data-wx-special-part="icon"
            style={{ color: 'var(--wx-special-rp-accent, #D4AF37)' }}
          >
            {kind === 'unclaimed' ? <IconClosedEnvelope /> : null}
            {kind === 'claimed' ? <IconOpenedMark /> : null}
            {kind === 'expired' ? <IconExpired /> : null}
          </span>
          <div className="min-w-0 flex-1">
            <p
              data-wx-special-part="label"
              className={`truncate text-[15px] font-medium leading-snug ${
                zhLocale ? 'tracking-normal' : 'tracking-wide'
              } ${isExpired ? 'text-gray-400 line-through decoration-gray-300' : ''}`}
              style={isExpired ? undefined : { color: 'var(--wx-special-rp-text, #1f2937)' }}
            >
              {remarkLegacy}
            </p>
            {isClaimed && zhLocale ? (
              <p data-wx-special-part="claimed" className="mt-0.5 text-[12px] text-gray-400">
                已领取
              </p>
            ) : null}
            <p
              data-wx-special-part="status"
              className={`mt-1 text-[12px] transition-colors duration-300 ${
                zhLocale ? 'font-medium tracking-normal' : 'text-[9px] font-semibold tracking-[0.28em]'
              } ${isExpired ? 'text-gray-400' : isClaimed ? 'text-gray-400' : ''}`}
              style={
                isExpired || isClaimed ? undefined : { color: 'var(--wx-special-rp-tag, rgba(212, 175, 55, 0.55))' }
              }
            >
              {tag}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Story / 验收：四种红包气泡状态纵向陈列 */
export function RedPacketBubbleVisualMocks() {
  const samples: { label: string; data: RedPacketBubbleData }[] = [
    { label: 'A · 未领取', data: { remark: 'Best Wishes', opened: false, amountYuan: 88, expired: false } },
    { label: 'B · 已领取', data: { remark: '生日快乐', opened: true, amountYuan: 88, expired: false } },
    { label: 'C · 过期未领', data: { remark: '生日快乐', opened: false, amountYuan: 88, expired: true } },
    { label: 'D · 长文案截断', data: { remark: 'May your days be gentle and bright forever', opened: false, amountYuan: 1, expired: false } },
  ]
  return (
    <div className="space-y-3 rounded-2xl bg-[#ececec] p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-500">Red packet · mock</p>
      {samples.map((s) => (
        <div key={s.label} className="space-y-1">
          <p className="text-[10px] text-neutral-500">{s.label}</p>
          <RedPacketBubble data={s.data} isSelf={false} />
        </div>
      ))}
    </div>
  )
}
