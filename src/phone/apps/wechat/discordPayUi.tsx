/**
 * Discord 经典暗色 · 红包/转账专属形态
 * 红包 = Nitro 礼盒（Blurple 宝石 + 丝带结）；转账 = Server Boost 单据（进度条 + 等宽金额）。
 * 形态与交互必须不同，禁止只换色。
 */
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable } from '../../components/Pressable'
import {
  DiscordFontFaces,
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  resolveDiscordPalette,
  type DiscordPalette,
} from './wechatBubbleDiscordUi'

/** 气泡内礼盒/Boost 单据沿用暗色品牌块（日间聊天室也保留） */
const T = resolveDiscordPalette(true)

function formatYuan(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** 红包气泡：Nitro 礼盒 */
export function DiscordRedPacketBubbleFace({
  remark,
  kind,
  perspective = 'incoming',
}: {
  remark: string
  kind: 'unclaimed' | 'claimed' | 'expired'
  perspective?: 'outgoing' | 'incoming'
}) {
  const claimed = kind === 'claimed'
  const expired = kind === 'expired'
  const pending = !claimed && !expired
  const outgoing = perspective === 'outgoing'
  const label = (remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'

  return (
    <div
      data-wx-msg-kind="red-packet"
      data-wx-special-status={kind}
      data-wx-discord-pay="nitro-gift"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{
        opacity: claimed || expired ? 0.55 : 1,
        fontFamily: T.font,
      }}
    >
      <style>{`
        @keyframes wxDiscordGiftSpark {
          0%, 100% { box-shadow: 0 0 0 0 rgba(88,101,242,0.35); }
          50% { box-shadow: 0 0 0 6px rgba(88,101,242,0); }
        }
      `}</style>
      <div
        data-wx-special-card
        className="relative overflow-hidden px-3.5 pb-3.5 pt-4"
        style={{
          ...discordSurface(T.surface, { radius: T.radius, border: T.deep }),
          minHeight: 92,
          background: `linear-gradient(165deg, ${T.surface} 0%, ${T.deep} 72%, #1a1b1e 100%)`,
          color: T.ink,
        }}
      >
        {/* 顶部丝带 */}
        <span
          className="pointer-events-none absolute left-0 right-0 top-0 h-[7px]"
          style={{
            background: `linear-gradient(90deg, ${T.blurplePress} 0%, ${T.blurple} 45%, #7B84F7 70%, ${T.blurple} 100%)`,
          }}
          aria-hidden
        />
        <span
          className="pointer-events-none absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-[35%] rotate-45"
          style={{
            background: T.blurple,
            border: `1px solid ${T.white}`,
            boxShadow: pending && !outgoing ? undefined : 'none',
            animation: pending && !outgoing ? 'wxDiscordGiftSpark 1.8s ease-in-out infinite' : undefined,
          }}
          aria-hidden
        />
        <div className="relative z-[1] mt-1 flex items-center gap-3">
          <span
            className="relative flex h-11 w-11 shrink-0 items-center justify-center"
            style={{
              borderRadius: 10,
              background: `linear-gradient(145deg, ${T.blurple} 0%, ${T.blurplePress} 100%)`,
              color: T.white,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.04em',
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.22)`,
            }}
            aria-hidden
          >
            {claimed ? '开' : expired ? '过' : '✦'}
            <span
              className="pointer-events-none absolute -bottom-1 left-1/2 h-2 w-8 -translate-x-1/2 rounded-full"
              style={{ background: 'rgba(88,101,242,0.35)', filter: 'blur(3px)' }}
              aria-hidden
            />
          </span>
          <div className="min-w-0 flex-1">
            <p
              data-wx-special-part="label"
              className={`truncate text-[15px] font-semibold ${expired ? 'line-through' : ''}`}
              style={{ color: T.title }}
            >
              {label}
            </p>
            {claimed ? (
              <p className="mt-0.5 text-[12px]" style={{ color: T.muted }}>
                礼物已打开
              </p>
            ) : null}
            {pending && !outgoing ? (
              <p className="mt-0.5 text-[11px]" style={{ color: T.soft, letterSpacing: '0.04em' }}>
                点击领取 Nitro 礼盒
              </p>
            ) : null}
            <p data-wx-special-part="status" className="mt-1 text-[11px]" style={{ color: T.muted }}>
              {expired ? '已过期' : 'Nitro Gift'}
            </p>
          </div>
        </div>
      </div>
      {pending && outgoing ? (
        <div
          className="mt-1.5 flex items-center justify-end gap-3 px-1"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="text-[11px]" style={{ color: T.muted }}>
            撤回
          </span>
          <span className="text-[11px] font-semibold" style={{ color: T.blurple }}>
            催促
          </span>
        </div>
      ) : null}
    </div>
  )
}

/** 转账气泡：Server Boost 单据（进度条形态，与礼盒区分） */
export function DiscordTransferBubbleFace({
  status,
  amountYuan,
  remark,
  perspective = 'incoming',
}: {
  status: 'pending' | 'accepted' | 'returned'
  amountYuan: number | null
  remark?: string
  perspective?: 'outgoing' | 'incoming'
}) {
  const pending = status === 'pending'
  const accepted = status === 'accepted'
  const returned = status === 'returned'
  const outgoing = perspective === 'outgoing'
  const r = (remark ?? '').trim()
  const statusText = pending
    ? outgoing
      ? '待对方确认 Boost'
      : '待接收 · 确认 Boost'
    : accepted
      ? outgoing
        ? '对方已接收'
        : '已接收'
      : outgoing
        ? '对方已退还'
        : '已退还'
  const fill = returned ? 0.18 : accepted ? 1 : 0.55

  return (
    <div
      data-wx-msg-kind="transfer"
      data-wx-special-status={status}
      data-wx-discord-pay="boost-ledger"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{
        opacity: accepted || returned ? 0.55 : 1,
        fontFamily: T.font,
      }}
    >
      <div
        data-wx-special-card
        className="relative overflow-hidden px-3.5 py-3"
        style={{
          ...discordSurface(T.deep, { radius: T.radius, border: T.line }),
          minHeight: 96,
          borderLeft: `3px solid ${returned ? T.danger : pending ? T.online : T.blurple}`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: T.muted }}
          >
            SERVER BOOST
          </p>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              background: returned
                ? 'rgba(218,55,60,0.18)'
                : pending
                  ? 'rgba(35,165,90,0.18)'
                  : 'rgba(88,101,242,0.2)',
              color: returned ? T.danger : pending ? T.online : T.blurple,
            }}
          >
            {accepted ? 'LV.MAX' : pending ? 'PENDING' : 'RETURN'}
          </span>
        </div>
        <p
          data-wx-special-part="amount"
          className="mt-2 text-[22px] font-semibold tabular-nums"
          style={{ color: T.title, fontFamily: T.mono, letterSpacing: '0.02em' }}
        >
          <span style={{ color: T.muted, fontSize: '0.55em', marginRight: 2 }}>¥</span>
          {formatYuan(amountYuan)}
        </p>
        {/* Boost 进度条 — 与礼盒形态硬区分 */}
        <div
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
          style={{ background: T.slot }}
          aria-hidden
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.round(fill * 100)}%`,
              background: returned
                ? T.danger
                : pending
                  ? `linear-gradient(90deg, ${T.online} 0%, #3BA55D 100%)`
                  : `linear-gradient(90deg, ${T.blurple} 0%, #7B84F7 100%)`,
              transition: `width ${T.panelMs}ms ${T.ease}`,
            }}
          />
        </div>
        {r ? (
          <p className="mt-1.5 truncate text-[12px]" style={{ color: T.muted }}>
            {r}
          </p>
        ) : null}
        <div className="mt-1.5 flex items-center justify-between text-[11px]" style={{ color: T.muted }}>
          <span data-wx-special-part="status">{statusText}</span>
          <span aria-hidden style={{ fontFamily: T.mono, letterSpacing: '0.06em' }}>
            {accepted ? 'OK' : pending ? '…' : 'RTN'}
          </span>
        </div>
      </div>
      {pending && outgoing ? (
        <div
          className="mt-1.5 flex items-center justify-end gap-3 px-1"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="text-[11px]" style={{ color: T.muted }}>
            撤回
          </span>
          <span className="text-[11px] font-semibold" style={{ color: T.blurple }}>
            催促
          </span>
        </div>
      ) : null}
    </div>
  )
}

export function DiscordRedPacketOpenModal({
  open,
  amountYuan,
  remark,
  senderName,
  senderAvatarUrl,
  onClose,
  onClaimIntent,
  onFlowComplete,
}: {
  open: boolean
  amountYuan: number
  remark: string
  senderName: string
  senderAvatarUrl?: string
  onClose: () => void
  onClaimIntent?: () => void
  onFlowComplete: () => void | Promise<void>
}) {
  const [phase, setPhase] = useState<'idle' | 'opening' | 'reveal' | 'done'>('idle')
  const [displayAmt, setDisplayAmt] = useState(0)
  const doneRef = useRef(false)
  const claimRef = useRef(onClaimIntent)
  const flowRef = useRef(onFlowComplete)
  claimRef.current = onClaimIntent
  flowRef.current = onFlowComplete

  useEffect(() => {
    if (!open) {
      setPhase('idle')
      setDisplayAmt(0)
      doneRef.current = false
    }
  }, [open])

  const finish = useCallback(async () => {
    if (doneRef.current) return
    doneRef.current = true
    claimRef.current?.()
    setPhase('opening')
    await new Promise((r) => window.setTimeout(r, 280))
    setPhase('reveal')
    const target = Number.isFinite(amountYuan) ? amountYuan : 0
    const start = performance.now()
    const dur = 600
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      setDisplayAmt(Math.round(target * p * 100) / 100)
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    await new Promise((r) => window.setTimeout(r, 700))
    setPhase('done')
    await new Promise((r) => window.setTimeout(r, 400))
    await Promise.resolve(flowRef.current())
  }, [amountYuan])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: T.panelMs / 1000, ease: T.ease }}
          className="fixed inset-0 z-[1500] flex items-center justify-center px-5"
          style={{ background: 'rgba(0,0,0,0.72)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && phase === 'done') onClose()
          }}
        >
          <DiscordFontFaces />
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: T.enterMs / 1000, ease: T.ease }}
            className="relative w-full max-w-[320px] overflow-hidden"
            style={{
              ...discordSurface(T.surface, { radius: 12, border: T.deep }),
              background: `linear-gradient(180deg, ${T.surface} 0%, ${T.deep} 100%)`,
              fontFamily: T.font,
            }}
            data-wx-discord-scope="1"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div
              className="h-2 w-full"
              style={{
                background: `linear-gradient(90deg, ${T.blurplePress}, ${T.blurple}, #7B84F7)`,
              }}
              aria-hidden
            />
            <Pressable
              type="button"
              aria-label="关闭"
              onClick={onClose}
              className="absolute right-3 top-4 z-20 flex h-9 w-9 items-center justify-center"
              style={{ color: T.muted }}
            >
              <X className="size-4" strokeWidth={1.6} />
            </Pressable>
            <div className="px-6 pb-8 pt-6 text-center">
              <div className="flex flex-col items-center gap-2">
                {senderAvatarUrl?.trim() ? (
                  <img
                    src={senderAvatarUrl.trim()}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover"
                    style={{ border: `2px solid ${T.blurple}` }}
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 items-center justify-center text-[14px] font-bold"
                    style={{
                      borderRadius: 10,
                      background: T.blurple,
                      color: T.white,
                    }}
                  >
                    ✦
                  </div>
                )}
                <p style={discordFontStyle({ fontSize: 15, color: T.title, fontWeight: 600 })}>
                  {senderName}
                  <span className="ml-1 text-[12px] font-medium" style={{ color: T.muted }}>
                    送来一份 Nitro 礼盒
                  </span>
                </p>
              </div>
              <p className="mt-4 text-[18px] font-semibold" style={{ color: T.title }}>
                {remark.trim() || '恭喜发财，大吉大利'}
              </p>
              {phase === 'idle' || phase === 'opening' ? (
                <div className="mx-auto mt-7">
                  <p style={discordMetaStyle({ fontSize: 13 })}>
                    {phase === 'opening' ? '正在拆开…' : '点按打开礼物'}
                  </p>
                  <div
                    className="relative mx-auto mt-4 flex h-16 w-16 items-center justify-center"
                    style={{
                      borderRadius: 12,
                      background: `linear-gradient(145deg, ${T.blurple} 0%, ${T.blurplePress} 100%)`,
                      opacity: phase === 'opening' ? 0.55 : 1,
                      transition: `opacity ${T.panelMs}ms ${T.ease}`,
                    }}
                  >
                    <span style={{ color: T.white, fontSize: 22, fontWeight: 700 }}>✦</span>
                  </div>
                  {phase === 'idle' ? (
                    <Pressable
                      type="button"
                      onClick={() => void finish()}
                      className="mx-auto mt-5 flex h-10 w-full max-w-[180px] items-center justify-center text-[14px] font-semibold"
                      style={{
                        background: T.blurple,
                        color: T.white,
                        borderRadius: T.radiusSm,
                      }}
                      aria-label="打开礼物"
                    >
                      打开礼物
                    </Pressable>
                  ) : null}
                </div>
              ) : null}
              {phase === 'reveal' || phase === 'done' ? (
                <div className="mt-6">
                  <p
                    className="text-[40px] font-semibold tabular-nums"
                    style={{ color: T.title, fontFamily: T.mono }}
                  >
                    <span style={{ color: T.muted, fontSize: '0.55em', marginRight: 4 }}>¥</span>
                    {formatYuan(displayAmt)}
                  </p>
                  {phase === 'done' ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15, ease: T.ease }}
                      className="mt-3"
                    >
                      <span
                        className="inline-block px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]"
                        style={{
                          background: 'rgba(88,101,242,0.2)',
                          borderRadius: T.radiusSm,
                          color: T.blurple,
                        }}
                      >
                        已入账
                      </span>
                      <p className="mt-3 text-[12px]" style={{ color: T.muted }}>
                        查看领取详情
                      </p>
                    </motion.div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export function DiscordTransferClaimActions({
  onAccept,
  onReturn,
}: {
  onAccept: () => void
  onReturn: () => void
}) {
  const [phase, setPhase] = useState<'idle' | 'working' | 'done'>('idle')
  const onTap = () => {
    if (phase !== 'idle') return
    setPhase('working')
    window.setTimeout(() => {
      setPhase('done')
      window.setTimeout(() => onAccept(), 360)
    }, 480)
  }
  return (
    <div className="mx-auto mt-10 flex w-full max-w-[320px] flex-col items-center gap-3">
      <Pressable
        type="button"
        onClick={onTap}
        disabled={phase !== 'idle'}
        className="relative flex h-10 w-full max-w-[220px] items-center justify-center text-[14px] font-semibold disabled:opacity-50"
        style={{
          background: T.blurple,
          color: T.white,
          borderRadius: T.radiusSm,
          minWidth: 200,
          fontFamily: T.font,
        }}
      >
        {phase === 'idle' ? (
          '确认 Boost'
        ) : phase === 'working' ? (
          '同步中…'
        ) : (
          <span className="flex items-center gap-1.5">
            <Check className="size-4" strokeWidth={2.2} /> 完成
          </span>
        )}
      </Pressable>
      <Pressable
        type="button"
        onClick={onReturn}
        disabled={phase !== 'idle'}
        className="py-2 text-[14px] font-medium disabled:opacity-50"
        style={{ color: T.muted }}
      >
        退还
      </Pressable>
    </div>
  )
}

export function DiscordNumericKeyboard({
  variant,
  onKey,
}: {
  variant: 'amount' | 'pin'
  shape?: string
  onKey: (key: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back') => void
}) {
  const keys: (null | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back')[][] =
    variant === 'pin'
      ? [
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
          [null, '0', 'back'],
        ]
      : [
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
          ['.', '0', 'back'],
        ]
  return (
    <div className="grid gap-1.5">
      {keys.map((row, ri) => (
        <div key={ri} className="grid grid-cols-3 gap-1.5">
          {row.map((k, ki) =>
            k == null ? (
              <div key={`e-${ki}`} className="h-12" aria-hidden />
            ) : (
              <Pressable
                key={k}
                type="button"
                onClick={() => onKey(k)}
                className="flex h-12 items-center justify-center text-[20px] font-semibold transition-colors active:brightness-110"
                style={{
                  borderRadius: T.radiusSm,
                  background: k === 'back' ? T.disabled : T.slot,
                  color: T.title,
                  border: `1px solid ${T.line}`,
                  fontFamily: T.font,
                }}
              >
                {k === 'back' ? (
                  <span className="text-[12px] font-semibold" style={{ color: T.soft }}>
                    删除
                  </span>
                ) : (
                  k
                )}
              </Pressable>
            ),
          )}
        </div>
      ))}
    </div>
  )
}

export function DiscordPinDots({ filled, error }: { filled: number; error?: boolean }) {
  return (
    <div className="mt-6 flex justify-center gap-2.5" aria-label="密码位数">
      {Array.from({ length: 6 }, (_, i) => {
        const on = i < filled
        return (
          <motion.span
            key={i}
            animate={
              error
                ? { x: [0, -4, 4, -2, 2, 0], borderColor: T.danger }
                : { scale: on ? [0.85, 1] : 1 }
            }
            transition={{ duration: error ? 0.25 : 0.12, ease: T.ease }}
            className="h-3 w-3 rounded-[3px]"
            style={{
              border: `1.5px solid ${error ? T.danger : on ? T.blurple : T.disabled}`,
              background: on && !error ? T.blurple : 'transparent',
              boxShadow: on && !error ? '0 0 0 3px rgba(88,101,242,0.18)' : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

export function DiscordPayPageShell({
  children,
  title,
  onBack,
  right,
  enLabel,
  night = true,
}: {
  children: ReactNode
  title: string
  onBack: () => void
  right?: ReactNode
  enLabel?: string
  night?: boolean
}) {
  const D: DiscordPalette = resolveDiscordPalette(night)
  return (
    <div
      className="relative flex h-full min-h-0 flex-col"
      data-wx-discord-scope="1"
      data-wx-pay-page="discord"
      style={{ background: D.chatBg, fontFamily: D.font, color: D.ink }}
    >
      <DiscordFontFaces night={night} />
      <header
        className="relative z-[1] flex shrink-0 items-center gap-1 px-1 py-1"
        style={{
          background: D.surface,
          borderBottom: `1px solid ${D.headerLine}`,
          color: D.title,
          paddingTop: 'max(6px, env(safe-area-inset-top, 0px))',
          boxShadow: night ? '0 1px 0 rgba(0,0,0,0.2)' : '0 1px 0 rgba(0,0,0,0.06)',
        }}
      >
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="flex h-11 w-11 items-center justify-center"
          style={{ color: D.soft }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M15 18l-6-6 6-6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Pressable>
        <div className="min-w-0 flex-1 text-center">
          {enLabel ? (
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: D.muted }}
            >
              {enLabel}
            </p>
          ) : null}
          <div className="truncate text-[16px] font-semibold" style={{ color: D.title }}>
            {title}
          </div>
        </div>
        <div className="flex w-11 shrink-0 justify-center">{right ?? null}</div>
      </header>
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
