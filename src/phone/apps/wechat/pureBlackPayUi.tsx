/**
 * 纯黑极简 · 红包/转账专属形态
 * 红包 = 礼盒仪式（竖封条 + 「礼」印）；转账 = 账本单据（等宽金额 + 横线）。
 * 形态与交互必须不同，禁止只换色。
 */
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable } from '../../components/Pressable'
import {
  PURE_BLACK as T,
  PureBlackFontFaces,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from './wechatBubblePureBlackUi'

function formatYuan(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** 红包气泡：竖封礼盒 + 「礼」印 */
export function PureBlackRedPacketBubbleFace({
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
      data-wx-pure-black-pay="gift-seal"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{
        opacity: claimed || expired ? 0.55 : 1,
        fontFamily: T.font,
      }}
    >
      <style>{`
        @keyframes wxPureBlackSealPulse {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 1; }
        }
      `}</style>
      <div
        data-wx-special-card
        className="relative overflow-hidden px-3.5 py-3.5"
        style={{
          ...pureBlackSurface(T.bg, { radius: T.radius, border: T.white }),
          minHeight: 88,
          color: T.ink,
        }}
      >
        {/* 竖封条 */}
        <span
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2"
          style={{
            background: T.white,
            opacity: pending ? 0.9 : 0.35,
            animation: pending && !outgoing ? 'wxPureBlackSealPulse 1.6s linear infinite' : undefined,
          }}
          aria-hidden
        />
        <div className="relative z-[1] flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center"
            style={{
              borderRadius: 999,
              border: `1px solid ${T.white}`,
              color: T.white,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '0.08em',
            }}
            aria-hidden
          >
            {claimed ? '开' : expired ? '过' : '礼'}
          </span>
          <div className="min-w-0 flex-1">
            <p
              data-wx-special-part="label"
              className={`truncate text-[15px] font-semibold ${expired ? 'line-through' : ''}`}
              style={{ color: T.white }}
            >
              {label}
            </p>
            {claimed ? (
              <p className="mt-0.5 text-[12px]" style={{ color: T.muted }}>
                已拆封
              </p>
            ) : null}
            {pending && !outgoing ? (
              <p className="mt-0.5 text-[11px]" style={{ color: T.muted, letterSpacing: '0.12em' }}>
                撕开封条
              </p>
            ) : null}
            <p data-wx-special-part="status" className="mt-1 text-[11px]" style={{ color: T.muted }}>
              {expired ? '已过期' : '礼盒'}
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
          <span className="text-[11px] font-semibold" style={{ color: T.white }}>
            催促
          </span>
        </div>
      ) : null}
    </div>
  )
}

/** 转账气泡：账本单据 */
export function PureBlackTransferBubbleFace({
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
      ? '待对方入账'
      : '待收款 · 确认入账'
    : accepted
      ? outgoing
        ? '对方已入账'
        : '已入账'
      : outgoing
        ? '对方已退还'
        : '已退还'

  return (
    <div
      data-wx-msg-kind="transfer"
      data-wx-special-status={status}
      data-wx-pure-black-pay="ledger"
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
          ...pureBlackSurface(T.elevate, { radius: T.radius, border: T.line }),
          minHeight: 88,
          borderLeft: `2px solid ${returned ? T.muted : T.white}`,
        }}
      >
        <p
          className="text-[10px] uppercase tracking-[0.22em]"
          style={{ color: T.muted, fontFamily: T.mono }}
        >
          TRANSFER
        </p>
        <div className="my-2 h-px w-full" style={{ background: T.line }} aria-hidden />
        <p
          data-wx-special-part="amount"
          className="text-[22px] font-semibold tabular-nums"
          style={{ color: T.white, fontFamily: T.mono, letterSpacing: '0.02em' }}
        >
          <span style={{ color: T.muted, fontSize: '0.55em', marginRight: 2 }}>¥</span>
          {formatYuan(amountYuan)}
        </p>
        {r ? (
          <p className="mt-1 truncate text-[12px]" style={{ color: T.muted }}>
            {r}
          </p>
        ) : null}
        <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: T.muted }}>
          <span data-wx-special-part="status">{statusText}</span>
          <span aria-hidden style={{ fontFamily: T.mono, letterSpacing: '0.08em' }}>
            {accepted ? 'OK' : pending ? '…' : 'RTN'}
          </span>
        </div>
        <div className="mt-2 h-px w-full" style={{ background: T.line }} aria-hidden />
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
          <span className="text-[11px] font-semibold" style={{ color: T.white }}>
            催促
          </span>
        </div>
      ) : null}
    </div>
  )
}

export function PureBlackRedPacketOpenModal({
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
          transition={{ duration: T.panelMs / 1000, ease: 'linear' }}
          className="fixed inset-0 z-[1500] flex items-center justify-center px-5"
          style={{ background: 'rgba(0,0,0,0.72)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && phase === 'done') onClose()
          }}
        >
          <PureBlackFontFaces />
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: T.enterMs / 1000, ease: 'linear' }}
            className="relative w-full max-w-[320px] overflow-hidden"
            style={{
              ...pureBlackSurface(T.bg, { radius: T.radius, border: T.white }),
              fontFamily: T.font,
            }}
            data-wx-pure-black-scope="1"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Pressable
              type="button"
              aria-label="关闭"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center"
              style={{ color: T.muted }}
            >
              <X className="size-4" strokeWidth={1.6} />
            </Pressable>
            <div className="px-6 pb-8 pt-8 text-center">
              <div className="flex flex-col items-center gap-2">
                {senderAvatarUrl?.trim() ? (
                  <img
                    src={senderAvatarUrl.trim()}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover"
                    style={{ border: `1px solid ${T.line}` }}
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-[13px]"
                    style={{ border: `1px solid ${T.white}`, color: T.white }}
                  >
                    礼
                  </div>
                )}
                <p style={pureBlackFontStyle({ fontSize: 15, color: T.white, fontWeight: 600 })}>
                  {senderName}
                  <span className="ml-1 text-[12px] font-medium" style={{ color: T.muted }}>
                    送来一份礼盒
                  </span>
                </p>
              </div>
              <p className="mt-4 text-[18px] font-semibold" style={{ color: T.white }}>
                {remark.trim() || '恭喜发财，大吉大利'}
              </p>
              {phase === 'idle' || phase === 'opening' ? (
                <div className="mx-auto mt-7">
                  <p style={pureBlackMetaStyle({ fontSize: 13 })}>
                    {phase === 'opening' ? '封条撕开中…' : '点按拆封'}
                  </p>
                  <div
                    className="relative mx-auto mt-4 h-16 w-16"
                    style={{ border: `1px solid ${T.white}`, borderRadius: T.radius }}
                  >
                    <span
                      className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2"
                      style={{
                        background: T.white,
                        opacity: phase === 'opening' ? 0.2 : 1,
                        transition: `opacity ${T.panelMs}ms linear`,
                      }}
                      aria-hidden
                    />
                  </div>
                  {phase === 'idle' ? (
                    <Pressable
                      type="button"
                      onClick={() => void finish()}
                      className="mx-auto mt-5 flex h-12 w-full max-w-[180px] items-center justify-center text-[15px] font-semibold"
                      style={{
                        background: T.white,
                        color: T.bg,
                        borderRadius: T.radius,
                      }}
                      aria-label="拆开礼盒"
                    >
                      拆封
                    </Pressable>
                  ) : null}
                </div>
              ) : null}
              {phase === 'reveal' || phase === 'done' ? (
                <div className="mt-6">
                  <p
                    className="text-[40px] font-semibold tabular-nums"
                    style={{ color: T.white, fontFamily: T.mono }}
                  >
                    <span style={{ color: T.muted, fontSize: '0.55em', marginRight: 4 }}>¥</span>
                    {formatYuan(displayAmt)}
                  </p>
                  {phase === 'done' ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15, ease: 'linear' }}
                      className="mt-3"
                    >
                      <span
                        className="inline-block px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
                        style={{
                          border: `1px solid ${T.white}`,
                          borderRadius: T.pillRadius,
                          color: T.white,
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

export function PureBlackTransferClaimActions({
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
        className="relative flex h-11 w-full max-w-[200px] items-center justify-center text-[15px] font-semibold disabled:opacity-50"
        style={{
          background: T.white,
          color: T.bg,
          borderRadius: T.radius,
          minWidth: 200,
          fontFamily: T.font,
        }}
      >
        {phase === 'idle' ? (
          '确认入账'
        ) : phase === 'working' ? (
          '记账中…'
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

export function PureBlackNumericKeyboard({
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
    <div className="grid gap-2">
      {keys.map((row, ri) => (
        <div key={ri} className="grid grid-cols-3 gap-2">
          {row.map((k, ki) =>
            k == null ? (
              <div key={`e-${ki}`} className="h-14" aria-hidden />
            ) : (
              <Pressable
                key={k}
                type="button"
                onClick={() => onKey(k)}
                className="flex h-14 items-center justify-center text-[22px] font-semibold transition-opacity active:opacity-70"
                style={{
                  borderRadius: T.radius,
                  background: T.elevate,
                  color: T.white,
                  border: `1px solid ${T.line}`,
                  fontFamily: T.mono,
                }}
              >
                {k === 'back' ? <span className="text-[13px] font-semibold">删除</span> : k}
              </Pressable>
            ),
          )}
        </div>
      ))}
    </div>
  )
}

export function PureBlackPinDots({ filled, error }: { filled: number; error?: boolean }) {
  return (
    <div className="mt-6 flex justify-center gap-4" aria-label="密码位数">
      {Array.from({ length: 6 }, (_, i) => {
        const on = i < filled
        return (
          <motion.span
            key={i}
            animate={
              error
                ? { x: [0, -4, 4, -2, 2, 0], borderColor: T.danger }
                : { scale: on ? [0.8, 1] : 1 }
            }
            transition={{ duration: error ? 0.25 : 0.12, ease: 'linear' }}
            className="h-3.5 w-3.5 rounded-full border"
            style={{
              borderColor: error ? T.danger : on ? T.white : T.line,
              background: on && !error ? T.white : 'transparent',
            }}
          />
        )
      })}
    </div>
  )
}

export function PureBlackPayPageShell({
  children,
  title,
  onBack,
  right,
  enLabel,
}: {
  children: ReactNode
  title: string
  onBack: () => void
  right?: ReactNode
  enLabel?: string
}) {
  return (
    <div
      className="relative flex h-full min-h-0 flex-col"
      data-wx-pure-black-scope="1"
      data-wx-pay-page="pure-black"
      style={{ background: T.bg, fontFamily: T.font, color: T.ink }}
    >
      <PureBlackFontFaces />
      <header
        className="relative z-[1] flex shrink-0 items-center gap-1 px-1 py-1"
        style={{
          background: T.bg,
          borderBottom: `1px solid ${T.line}`,
          color: T.white,
          paddingTop: 'max(6px, env(safe-area-inset-top, 0px))',
        }}
      >
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="flex h-11 w-11 items-center justify-center"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M15 18l-6-6 6-6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Pressable>
        <div className="min-w-0 flex-1 text-center">
          {enLabel ? (
            <p className="text-[10px] font-medium uppercase tracking-[0.28em]" style={{ color: T.muted }}>
              {enLabel}
            </p>
          ) : null}
          <div className="truncate text-[16px] font-semibold" style={{ color: T.white }}>
            {title}
          </div>
        </div>
        <div className="flex w-11 shrink-0 justify-center">{right ?? null}</div>
      </header>
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
