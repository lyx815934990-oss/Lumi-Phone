/**
 * Y2K 果冻软糖 · 红包/转账专属形态
 * 红包 = 两端拧紧的糖纸；转账 = 泡泡字贴纸卡。形态与交互必须不同，禁止只换色。
 */
import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { Pressable } from '../../components/Pressable'
import { Y2K_JELLY, Y2kJellyFontFaces, y2kJellySurface } from './wechatBubbleY2kJellyUi'

const SPRING = Y2K_JELLY.springEase
const PINK = Y2K_JELLY.pink
const BLUE = Y2K_JELLY.blue
const YELLOW = Y2K_JELLY.yellow
const INK = Y2K_JELLY.ink
const MUTED = Y2K_JELLY.muted
const WHITE = Y2K_JELLY.white

function formatYuan(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** 糖纸两端拧结装饰 */
function CandyTwist({ side }: { side: 'left' | 'right' }) {
  const mirror = side === 'right'
  return (
    <svg
      viewBox="0 0 18 56"
      className="h-[56px] w-[14px] shrink-0"
      style={{ transform: mirror ? 'scaleX(-1)' : undefined }}
      aria-hidden
    >
      <defs>
        <linearGradient id={`candy-twist-${side}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE0F2" />
          <stop offset="55%" stopColor="#FFB8DC" />
          <stop offset="100%" stopColor="#FF9AD0" />
        </linearGradient>
      </defs>
      <path
        d="M16 4 C10 8 4 14 2 28 C4 42 10 48 16 52 L16 44 C12 40 8 34 8 28 C8 22 12 16 16 12 Z"
        fill={`url(#candy-twist-${side})`}
        stroke={PINK}
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <circle cx="5" cy="28" r="2.2" fill={YELLOW} opacity="0.9" />
    </svg>
  )
}

function TwinkleStar({ className, delay = '0s' }: { className?: string; delay?: string }) {
  return (
    <span
      className={`pointer-events-none absolute text-[11px] font-bold ${className ?? ''}`}
      style={{
        color: YELLOW,
        animation: `wxY2kJellyTwinkle 1.8s ease-in-out infinite`,
        animationDelay: delay,
        textShadow: '0 0 6px rgba(255,228,92,0.8)',
      }}
      aria-hidden
    >
      ✦
    </span>
  )
}

/** 红包气泡：糖纸拧结 + 金色星星封口 */
export function Y2kJellyRedPacketBubbleFace({
  remark,
  kind,
}: {
  remark: string
  kind: 'unclaimed' | 'claimed' | 'expired'
}) {
  const claimed = kind === 'claimed'
  const expired = kind === 'expired'
  const label = (remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'

  return (
    <div
      data-wx-msg-kind="red-packet"
      data-wx-special-status={kind}
      data-wx-y2k-pay="candy-wrapper"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{
        opacity: claimed || expired ? 0.6 : 1,
        transition: 'opacity 150ms ease-out, transform 120ms ease-out',
      }}
    >
      <div className="flex items-center">
        <CandyTwist side="left" />
        <div
          data-wx-special-card
          className="relative min-w-0 flex-1 overflow-hidden px-3 py-2.5"
          style={{
            ...y2kJellySurface(
              'linear-gradient(145deg, #FFE0F2 0%, #FFB8DC 55%, #FF9AD0 100%)',
              { border: `1.5px solid color-mix(in srgb, ${PINK} 55%, ${BLUE})`, radius: 16 },
            ),
            minHeight: 84,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <TwinkleStar className="right-2 top-1.5" delay="0.2s" />
          <TwinkleStar className="bottom-2 left-2" delay="0.9s" />
          <div className="relative z-[1] flex min-w-0 items-center gap-2.5">
            <span
              data-wx-special-part="icon"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[20px]"
              style={{
                background: claimed
                  ? 'rgba(255,255,255,0.55)'
                  : `linear-gradient(160deg, ${YELLOW} 0%, #FFD18A 100%)`,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7), 0 2px 8px rgba(255,126,200,0.25)',
                color: INK,
              }}
              aria-hidden
            >
              {claimed ? '✧' : expired ? '⌛' : '🍬'}
            </span>
            <div className="min-w-0 flex-1">
              <p
                data-wx-special-part="label"
                className={`truncate text-[15px] font-semibold leading-snug ${expired ? 'line-through' : ''}`}
                style={{ color: INK, fontFamily: Y2K_JELLY.font }}
              >
                {label}
              </p>
              {claimed ? (
                <p data-wx-special-part="claimed" className="mt-0.5 text-[12px]" style={{ color: MUTED }}>
                  已领取
                </p>
              ) : null}
              <p
                data-wx-special-part="status"
                className="mt-1 text-[12px] font-semibold"
                style={{ color: MUTED, fontFamily: Y2K_JELLY.font }}
              >
                {expired ? '已过期' : '红包'}
              </p>
            </div>
          </div>
          {/* 封口金色星星 */}
          {!claimed && !expired ? (
            <span
              className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 text-[14px]"
              style={{ color: YELLOW, filter: 'drop-shadow(0 1px 2px rgba(255,126,200,0.45))' }}
              aria-hidden
            >
              ★
            </span>
          ) : null}
        </div>
        <CandyTwist side="right" />
      </div>
    </div>
  )
}

/** 转账气泡：贴纸卡 + 泡泡字金额 + PAID 角标 */
export function Y2kJellyTransferBubbleFace({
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

  let statusText = '待收款'
  if (pending) statusText = outgoing ? '待对方收款' : '待收款'
  else if (accepted) statusText = outgoing ? '对方已收款' : '已收款'
  else statusText = outgoing ? '对方已退还' : '已退还'

  const cardBg = returned
    ? 'linear-gradient(145deg, #F0EAF5 0%, #E4DCEC 100%)'
    : accepted
      ? 'linear-gradient(145deg, #FFF0FA 0%, #F5E6FF 100%)'
      : `linear-gradient(145deg, #FFF5FB 0%, #FFE0F5 40%, #E8F2FF 100%)`

  return (
    <div
      data-wx-msg-kind="transfer"
      data-wx-special-status={status}
      data-wx-y2k-pay="sticker-card"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{ opacity: accepted || returned ? 0.6 : 1 }}
    >
      <div
        data-wx-special-card
        className="relative overflow-hidden px-3.5 py-3"
        style={{
          ...y2kJellySurface(cardBg, {
            border: `2px solid color-mix(in srgb, ${PINK} 40%, ${BLUE})`,
            radius: 18,
            extraShadow: pending
              ? `0 0 0 0 rgba(255,126,200,0.35)`
              : Y2K_JELLY.shadowSoft,
          }),
          minHeight: 84,
          animation: pending ? 'wxY2kJellyPayBreath 2s ease-in-out infinite' : undefined,
        }}
      >
        {/* 角落贴纸 */}
        <span
          className="pointer-events-none absolute -right-1 -top-1 rotate-12 rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wide"
          style={{
            background: accepted ? PINK : returned ? MUTED : YELLOW,
            color: accepted || returned ? WHITE : INK,
            boxShadow: '0 2px 6px rgba(75,58,94,0.15)',
            fontFamily: Y2K_JELLY.font,
          }}
          aria-hidden
        >
          {accepted ? 'PAID ✦' : returned ? 'BACK' : 'PAY ✦'}
        </span>

        <div className="flex min-w-0 items-center gap-3">
          <span
            data-wx-special-part="icon"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{
              background: returned
                ? MUTED
                : accepted
                  ? `linear-gradient(135deg, ${BLUE} 0%, ${PINK} 100%)`
                  : `linear-gradient(135deg, ${PINK} 0%, ${BLUE} 100%)`,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.55), 0 3px 10px rgba(255,126,200,0.3)',
            }}
          >
            {pending ? (
              <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16l-4-4 4-4M17 8l4 4-4 4M3 12h18" />
              </svg>
            ) : accepted ? (
              <Check className="size-5" strokeWidth={2.6} aria-hidden />
            ) : (
              <RotateCcw className="size-4.5" strokeWidth={2.2} aria-hidden />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p
              data-wx-special-part="amount"
              className="truncate text-[20px] font-bold tabular-nums tracking-tight"
              style={{
                color: returned ? MUTED : INK,
                fontFamily: Y2K_JELLY.font,
                textShadow: pending ? '0 1px 0 rgba(255,255,255,0.8)' : undefined,
              }}
            >
              <span style={{ color: PINK, fontSize: '0.6em', marginRight: 2 }}>¥</span>
              {formatYuan(amountYuan)}
            </p>
            {r ? (
              <p
                data-wx-special-part="label"
                className="mt-0.5 truncate text-[12px]"
                style={{ color: MUTED, fontFamily: Y2K_JELLY.font }}
              >
                {r}
              </p>
            ) : null}
          </div>
        </div>
        <div
          data-wx-special-part="status"
          className="mt-2 flex items-center justify-between border-t pt-1.5 text-[11px] font-semibold"
          style={{
            borderColor: 'rgba(160,139,181,0.35)',
            color: MUTED,
            fontFamily: Y2K_JELLY.font,
          }}
        >
          <span>{statusText}</span>
          <span>转账</span>
        </div>
      </div>
    </div>
  )
}

/** 拆红包：沿虚线下滑撕开糖纸 → 纸屑 + 气球金额 */
export function Y2kJellyRedPacketOpenModal({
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
  const [phase, setPhase] = useState<'idle' | 'tearing' | 'pop' | 'done'>('idle')
  const [tearY, setTearY] = useState(0)
  const dragRef = useRef<{ startY: number; dragging: boolean }>({ startY: 0, dragging: false })
  const doneRef = useRef(false)
  const claimRef = useRef(onClaimIntent)
  const flowRef = useRef(onFlowComplete)
  claimRef.current = onClaimIntent
  flowRef.current = onFlowComplete

  useEffect(() => {
    if (!open) {
      setPhase('idle')
      setTearY(0)
      doneRef.current = false
    }
  }, [open])

  const finish = useCallback(async () => {
    if (doneRef.current) return
    doneRef.current = true
    claimRef.current?.()
    setPhase('pop')
    await new Promise((r) => window.setTimeout(r, 700))
    setPhase('done')
    await new Promise((r) => window.setTimeout(r, 500))
    await Promise.resolve(flowRef.current())
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    if (phase !== 'idle') return
    dragRef.current = { startY: e.clientY, dragging: true }
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging || phase !== 'idle') return
    const dy = Math.max(0, Math.min(120, e.clientY - dragRef.current.startY))
    setTearY(dy)
  }
  const onPointerUp = () => {
    if (!dragRef.current.dragging) return
    dragRef.current.dragging = false
    if (tearY >= 72) {
      setPhase('tearing')
      void finish()
    } else {
      setTearY(0)
    }
  }

  const confetti = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    x: (i % 7) * 14 - 42,
    color: [PINK, BLUE, YELLOW, '#C77DFF', '#FF9AD0'][i % 5]!,
    delay: (i % 5) * 0.04,
  }))

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1500] flex items-center justify-center px-5"
          style={{ background: 'rgba(75,58,94,0.45)', backdropFilter: 'blur(8px)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && phase === 'done') onClose()
          }}
        >
          <style>{`
            @keyframes wxY2kJellyPayBreath {
              0%, 100% { box-shadow: 0 0 0 0 rgba(255,126,200,0.35), inset 0 1px 0 rgba(255,255,255,0.65); }
              50% { box-shadow: 0 0 0 8px rgba(255,126,200,0.12), inset 0 1px 0 rgba(255,255,255,0.65); }
            }
            @keyframes wxY2kConfetti {
              0% { opacity: 1; transform: translate(0,0) scale(0.6) rotate(0deg); }
              100% { opacity: 0; transform: translate(var(--cx), var(--cy)) scale(1.1) rotate(220deg); }
            }
          `}</style>
          <motion.div
            initial={{ scale: 0.85, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.35, ease: SPRING }}
            className="relative w-full max-w-[320px] overflow-hidden"
            style={{
              ...y2kJellySurface(WHITE, {
                border: `2px solid color-mix(in srgb, ${PINK} 45%, ${BLUE})`,
                radius: 28,
              }),
              fontFamily: Y2K_JELLY.font,
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Pressable
              type="button"
              aria-label="关闭"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full"
              style={{ background: 'rgba(255,126,200,0.12)', color: MUTED }}
            >
              <X className="size-4" strokeWidth={2.2} />
            </Pressable>

            <div className="px-6 pb-7 pt-8 text-center">
              <div className="flex flex-col items-center gap-2">
                {senderAvatarUrl?.trim() ? (
                  <img
                    src={senderAvatarUrl.trim()}
                    alt=""
                    className="h-11 w-11 rounded-2xl object-cover"
                    style={{
                      boxShadow: `0 0 0 2px ${PINK}, 0 0 0 4px ${BLUE}`,
                    }}
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-[16px]"
                    style={{ background: 'rgba(255,126,200,0.15)', color: PINK }}
                  >
                    ♡
                  </div>
                )}
                <p className="text-[15px] font-semibold" style={{ color: INK }}>
                  {senderName}
                  <span className="ml-1 text-[12px] font-medium" style={{ color: MUTED }}>
                    给你发了一个红包
                  </span>
                </p>
              </div>

              <p className="mt-4 text-[20px] font-semibold leading-snug" style={{ color: INK }}>
                {remark.trim() || '恭喜发财，大吉大利'}
              </p>

              {phase === 'idle' || phase === 'tearing' ? (
                <div className="relative mx-auto mt-6 w-[220px]">
                  <div
                    className="relative overflow-hidden rounded-[18px]"
                    style={{
                      ...y2kJellySurface(
                        'linear-gradient(145deg, #FFE0F2 0%, #FFB8DC 55%, #FF9AD0 100%)',
                        { border: `1.5px solid ${PINK}`, radius: 18 },
                      ),
                      height: 140,
                    }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                  >
                    <div
                      className="absolute inset-x-0 top-0 z-10 flex flex-col items-center justify-center"
                      style={{
                        height: 70,
                        transform: `translateY(${tearY * 0.35}px)`,
                        transition: dragRef.current.dragging ? 'none' : 'transform 200ms ease-out',
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,184,220,0.9) 100%)',
                        borderBottom: `2px dashed ${YELLOW}`,
                      }}
                    >
                      <span className="text-[12px] font-semibold" style={{ color: MUTED }}>
                        沿虚线向下滑动撕开糖纸
                      </span>
                      <span className="mt-1 text-[18px]" style={{ color: YELLOW }}>
                        ★
                      </span>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center pt-8">
                      <span className="text-[40px]" aria-hidden>
                        🍬
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              {phase === 'pop' || phase === 'done' ? (
                <div className="relative mx-auto mt-6">
                  {phase === 'pop'
                    ? confetti.map((c) => (
                        <span
                          key={c.id}
                          className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 rounded-sm"
                          style={
                            {
                              background: c.color,
                              ['--cx' as string]: `${c.x}px`,
                              ['--cy' as string]: `${-40 - (c.id % 4) * 18}px`,
                              animation: `wxY2kConfetti 0.75s ${c.delay}s ease-out both`,
                            } as CSSProperties
                          }
                        />
                      ))
                    : null}
                  <motion.p
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [0.4, 1.15, 1], opacity: 1 }}
                    transition={{ duration: 0.55, ease: SPRING }}
                    className="text-[40px] font-bold tabular-nums"
                    style={{ color: INK, fontFamily: Y2K_JELLY.font }}
                  >
                    <span style={{ color: PINK, fontSize: '0.55em' }}>¥</span>
                    {formatYuan(amountYuan)}
                  </motion.p>
                  {phase === 'done' ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3"
                    >
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[12px] font-bold tracking-wide"
                        style={{
                          background: `linear-gradient(135deg, ${PINK}, ${BLUE})`,
                          color: WHITE,
                          boxShadow: '0 2px 10px rgba(255,126,200,0.35)',
                        }}
                      >
                        ✦ 已存入零钱 ✦
                      </span>
                      <p className="mt-3 text-[12px]" style={{ color: MUTED }}>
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

/** 转账收款：连点果冻按钮 3 次爆星 */
export function Y2kJellyTransferClaimActions({
  onAccept,
  onReturn,
}: {
  onAccept: () => void
  onReturn: () => void
}) {
  const [taps, setTaps] = useState(0)
  const [burst, setBurst] = useState(false)
  const [loading, setLoading] = useState(false)

  const onTap = () => {
    if (loading || burst) return
    const next = taps + 1
    setTaps(next)
    if (next >= 3) {
      setBurst(true)
      setLoading(true)
      window.setTimeout(() => {
        onAccept()
        setLoading(false)
      }, 600)
    }
  }

  return (
    <div className="mx-auto mt-10 flex w-full max-w-[320px] flex-col items-center gap-3">
      <style>{`
        @keyframes wxY2kClaimSquish {
          0% { transform: scale(1, 1); }
          40% { transform: scale(1.14, 0.82); }
          100% { transform: scale(1, 1); }
        }
      `}</style>
      <Pressable
        type="button"
        onClick={onTap}
        disabled={loading}
        className="relative flex h-14 w-full max-w-[200px] items-center justify-center rounded-full text-[16px] font-bold text-white"
        style={{
          background: `linear-gradient(135deg, ${PINK} 0%, #C77DFF 100%)`,
          boxShadow: `inset 0 2px 0 rgba(255,255,255,0.55), 0 6px 20px rgba(255,126,200,0.35)`,
          fontFamily: Y2K_JELLY.font,
          animation: taps > 0 && taps < 3 ? 'wxY2kClaimSquish 280ms cubic-bezier(0.34,1.56,0.64,1)' : undefined,
          minWidth: 200,
          height: 44,
        }}
      >
        {burst ? '✦' : loading ? '…' : taps === 0 ? '收款 · 连点 3 次' : taps === 1 ? '再点一下 ✦' : taps === 2 ? '最后一下！' : '完成'}
        {burst
          ? [0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="pointer-events-none absolute text-[14px]"
                style={{
                  color: YELLOW,
                  left: `${20 + i * 15}%`,
                  top: '30%',
                  animation: `wxY2kJellyStarFly 0.55s ${i * 0.05}s ease-out both`,
                }}
              >
                ★
              </span>
            ))
          : null}
      </Pressable>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full"
            style={{
              background: i < taps ? PINK : 'rgba(160,139,181,0.35)',
              boxShadow: i < taps ? `0 0 6px ${PINK}` : undefined,
            }}
          />
        ))}
      </div>
      <Pressable
        type="button"
        onClick={onReturn}
        className="py-2 text-[14px] font-semibold"
        style={{ color: MUTED, fontFamily: Y2K_JELLY.font }}
      >
        退还
      </Pressable>
    </div>
  )
}

/** Y2K 键盘：红包用圆球键，转账用方块键 */
export function Y2kJellyNumericKeyboard({
  variant,
  shape,
  onKey,
}: {
  variant: 'amount' | 'pin'
  /** candy = 圆球（红包）；jelly = 圆角方块（转账） */
  shape: 'candy' | 'jelly'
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

  const round = shape === 'candy'

  return (
    <div className="grid gap-2.5">
      {keys.map((row, ri) => (
        <div key={ri} className="grid grid-cols-3 gap-2.5">
          {row.map((k, ki) =>
            k == null ? (
              <div key={`e-${ki}`} className="h-14" aria-hidden />
            ) : (
              <Pressable
                key={k}
                type="button"
                onClick={() => onKey(k)}
                className="flex h-14 items-center justify-center text-[24px] font-semibold transition-transform active:scale-[0.96]"
                style={{
                  borderRadius: round ? 999 : 16,
                  background: WHITE,
                  color: INK,
                  fontFamily: Y2K_JELLY.font,
                  border: `1.5px solid color-mix(in srgb, ${PINK} 35%, ${BLUE})`,
                  boxShadow: `
                    inset 0 2px 0 rgba(255,255,255,0.75),
                    inset 0 -3px 6px rgba(255,126,200,0.12),
                    0 3px 10px rgba(108,184,255,0.12)
                  `,
                }}
              >
                {k === 'back' ? (
                  <span className="text-[14px] font-semibold" style={{ color: PINK }}>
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

/** 6 颗糖豆密码点 */
export function Y2kJellyPinDots({ filled, error }: { filled: number; error?: boolean }) {
  return (
    <div className="mt-6 flex justify-center gap-5" aria-label="密码位数">
      {Array.from({ length: 6 }, (_, i) => {
        const on = i < filled
        return (
          <motion.span
            key={i}
            animate={
              error
                ? { x: [0, -6, 6, -4, 4, 0], backgroundColor: '#E5484D' }
                : on
                  ? { scale: [0.6, 1.15, 1] }
                  : { scale: 1 }
            }
            transition={{ duration: error ? 0.3 : 0.15, ease: SPRING }}
            className="h-4 w-4 rounded-full border-[1.5px]"
            style={{
              borderColor: error ? '#E5484D' : on ? PINK : MUTED,
              background: on && !error ? PINK : 'transparent',
              boxShadow: on && !error ? `0 0 8px ${PINK}` : undefined,
            }}
          />
        )
      })}
    </div>
  )
}

export function Y2kJellyPayPageShell({
  children,
  title,
  onBack,
  right,
}: {
  children: ReactNode
  title: string
  onBack: () => void
  right?: ReactNode
}) {
  return (
    <div
      className="relative flex h-full min-h-0 flex-col"
      data-wx-y2k-jelly-scope="1"
      data-wx-pay-page="y2k"
      style={{
        background: `linear-gradient(180deg, ${Y2K_JELLY.bgTop} 0%, ${Y2K_JELLY.bgBottom} 100%)`,
        fontFamily: Y2K_JELLY.font,
        color: INK,
      }}
    >
      <Y2kJellyFontFaces />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {[
          { t: '✦', top: '6%', left: '5%', c: PINK },
          { t: '♡', top: '12%', right: '8%', c: BLUE },
          { t: '★', bottom: '20%', left: '8%', c: YELLOW },
          { t: '✦', bottom: '16%', right: '10%', c: PINK },
        ].map((s, i) => (
          <span
            key={i}
            className="absolute text-[16px] font-bold opacity-50"
            style={{
              top: 'top' in s ? s.top : undefined,
              bottom: 'bottom' in s ? s.bottom : undefined,
              left: 'left' in s ? s.left : undefined,
              right: 'right' in s ? s.right : undefined,
              color: s.c,
              animation: `wxY2kJellyTwinkle ${2.4 + i * 0.3}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
            }}
          >
            {s.t}
          </span>
        ))}
      </div>
      <header
        className="relative z-[1] flex shrink-0 items-center gap-1 px-1 py-1"
        style={{
          ...y2kJellySurface(`linear-gradient(180deg, #FFF5FB 0%, ${Y2K_JELLY.bgTop} 100%)`, {
            border: 'none',
            radius: 0,
          }),
          paddingTop: 'max(6px, env(safe-area-inset-top, 0px))',
          borderBottom: `1px solid color-mix(in srgb, ${PINK} 30%, transparent)`,
        }}
      >
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="wx-y2k-jelly-press flex h-11 w-11 items-center justify-center"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M15 5 L8 12 L15 19"
              stroke={PINK}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Pressable>
        <div className="min-w-0 flex-1 text-center text-[16px] font-bold" style={{ color: INK }}>
          {title}
        </div>
        <div className="flex w-11 shrink-0 justify-center">{right ?? null}</div>
      </header>
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
