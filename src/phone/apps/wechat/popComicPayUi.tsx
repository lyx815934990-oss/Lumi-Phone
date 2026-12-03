import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable } from '../../components/Pressable'
import {
  POP_COMIC as T,
  PopComicFontFaces,
  popComicBgLayers,
  popComicHardSurface,
} from './wechatBubblePopComicUi'

const ACCENT = T.primary
function formatYuan(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** POW 爆炸星红包 */
export function PopComicRedPacketBubbleFace({
  remark, kind, perspective = 'incoming',
}: { remark: string; kind: 'unclaimed' | 'claimed' | 'expired'; perspective?: 'outgoing' | 'incoming' }) {
  const claimed = kind === 'claimed'
  const expired = kind === 'expired'
  const pending = !claimed && !expired
  const outgoing = perspective === 'outgoing'
  const label = (remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'
  return (
    <div data-wx-msg-kind="red-packet" data-wx-special-status={kind} data-wx-pop-pay="pow-star" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: claimed || expired ? 0.6 : 1, fontFamily: T.font }}>
      <style>{`@keyframes wxPowShake {0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}`}</style>
      <div data-wx-special-card className="relative overflow-hidden px-3 py-3" style={{ ...popComicHardSurface(claimed || expired ? T.white : T.primary, { radius: 4 }), minHeight: 84, color: claimed || expired ? T.ink : T.white, backgroundImage: pending ? `radial-gradient(circle, ${T.halftone} 1.1px, transparent 1.2px)` : undefined, backgroundSize: '8px 8px', animation: pending && !outgoing ? 'wxPowShake 0.45s steps(2) infinite' : undefined }}>
        <span className="pointer-events-none absolute -right-1 -top-2 rotate-12 px-1 text-[10px] font-black" style={{ background: T.yellow, color: T.ink, border: '2px solid ' + T.ink, boxShadow: '2px 2px 0 #111' }} aria-hidden>POW!</span>
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center text-[18px]" style={{ ...popComicHardSurface(T.yellow, { radius: 4 }), color: T.ink }} aria-hidden>{claimed ? '💥' : '⭐'}</span>
          <div className="min-w-0 flex-1">
            <p data-wx-special-part="label" className={`truncate text-[15px] font-black ${expired ? 'line-through' : ''}`}>{label}</p>
            {claimed ? <p className="mt-0.5 text-[12px] font-bold" style={{ color: claimed ? T.muted : undefined }}>已领取</p> : null}
            {pending && !outgoing ? <p className="mt-0.5 text-[11px] font-black" style={{ color: T.yellow }}>TAP TO BOOM!</p> : null}
            <p data-wx-special-part="status" className="mt-1 text-[12px] font-bold" style={{ color: claimed || expired ? T.muted : 'rgba(255,255,255,0.85)' }}>{expired ? '已过期' : '红包'}</p>
          </div>
        </div>
      </div>
      {pending && outgoing ? (
        <div className="mt-1.5 flex items-center justify-end gap-3 px-1" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
          <span className="text-[11px]" style={{ color: T.muted }}>撤回</span>
          <span className="text-[11px] font-semibold" style={{ color: ACCENT }}>催促</span>
        </div>
      ) : null}
    </div>
  )
}

/** 对白框转账 CASH! */
export function PopComicTransferBubbleFace({
  status, amountYuan, remark, perspective = 'incoming',
}: { status: 'pending' | 'accepted' | 'returned'; amountYuan: number | null; remark?: string; perspective?: 'outgoing' | 'incoming' }) {
  const pending = status === 'pending'
  const accepted = status === 'accepted'
  const returned = status === 'returned'
  const outgoing = perspective === 'outgoing'
  const r = (remark ?? '').trim()
  let statusText = pending ? (outgoing ? '待对方收款' : '连击收款!') : accepted ? (outgoing ? '对方已收款' : '已收款') : (outgoing ? '对方已退还' : '已退还')
  return (
    <div data-wx-msg-kind="transfer" data-wx-special-status={status} data-wx-pop-pay="speech" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: accepted || returned ? 0.6 : 1, fontFamily: T.font }}>
      <div data-wx-special-card className="relative overflow-visible px-3.5 py-3" style={{ ...popComicHardSurface(T.cyan, { radius: 6 }), minHeight: 84, color: T.ink }}>
        <span className="pointer-events-none absolute -bottom-2 left-6 h-0 w-0 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent" style={{ borderTopColor: T.ink }} aria-hidden />
        <span className="pointer-events-none absolute -bottom-[5px] left-[26px] h-0 w-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent" style={{ borderTopColor: T.cyan }} aria-hidden />
        <p data-wx-special-part="amount" className="text-[20px] font-black tabular-nums">
          <span style={{ color: ACCENT, fontSize: '0.6em' }}>¥</span>{formatYuan(amountYuan)} <span className="text-[12px]">CASH!</span>
        </p>
        {r ? <p className="mt-0.5 truncate text-[12px] font-bold" style={{ color: T.muted }}>{r}</p> : null}
        <p data-wx-special-part="status" className="mt-2 text-[11px] font-black" style={{ color: T.muted }}>{statusText}</p>
      </div>
      {pending && outgoing ? (
        <div className="mt-1.5 flex items-center justify-end gap-3 px-1" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
          <span className="text-[11px]" style={{ color: T.muted }}>撤回</span>
          <span className="text-[11px] font-semibold" style={{ color: ACCENT }}>催促</span>
        </div>
      ) : null}
    </div>
  )
}

export function PopComicRedPacketOpenModal({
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
    await new Promise((r) => window.setTimeout(r, 450))
    setPhase('reveal')
    const target = Number.isFinite(amountYuan) ? amountYuan : 0
    const start = performance.now()
    const dur = 800
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      setDisplayAmt(Math.round(target * (1 - Math.pow(1 - p, 3)) * 100) / 100)
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    await new Promise((r) => window.setTimeout(r, 900))
    setPhase('done')
    await new Promise((r) => window.setTimeout(r, 500))
    await Promise.resolve(flowRef.current())
  }, [amountYuan])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1500] flex items-center justify-center px-5"
          style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && phase === 'done') onClose()
          }}
        >
          <PopComicFontFaces />
          <motion.div
            initial={{ scale: 0.9, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="relative w-full max-w-[320px] overflow-hidden"
            style={{ ...popComicHardSurface(T.white, { radius: 6 }), fontFamily: T.font }}
            data-wx-pop-comic-scope="1"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Pressable
              type="button"
              aria-label="关闭"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full"
              style={{ color: T.muted }}
            >
              <X className="size-4" strokeWidth={2} />
            </Pressable>
            <div className="px-6 pb-8 pt-8 text-center">
              <div className="flex flex-col items-center gap-2">
                {senderAvatarUrl?.trim() ? (
                  <img src={senderAvatarUrl.trim()} alt="" className="h-11 w-11 rounded-2xl object-cover" />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl text-[18px]">🎁</div>
                )}
                <p className="text-[15px] font-semibold" style={{ color: T.ink }}>
                  {senderName}
                  <span className="ml-1 text-[12px] font-medium" style={{ color: T.muted }}>
                    给你发了一个红包
                  </span>
                </p>
              </div>
              <p className="mt-4 text-[20px] font-semibold" style={{ color: T.ink }}>
                {remark.trim() || '恭喜发财，大吉大利'}
              </p>
              {phase === 'idle' || phase === 'opening' ? (
                <div className="mx-auto mt-7">
                  <p className="text-[13px] font-black" style={{ color: T.muted }}>{phase === 'opening' ? 'BOOM 分格切入…' : '点拆触发 POW!'}</p>
                  <span className="mt-2 block text-[40px]" aria-hidden>💥</span>
                  {phase === 'idle' ? (
                    <Pressable
                      type="button"
                      onClick={() => void finish()}
                      className="mx-auto mt-5 flex h-[72px] w-[72px] items-center justify-center rounded-full text-[28px] font-semibold text-white"
                      style={{ background: ACCENT, border: '3px solid ' + T.ink, boxShadow: T.shadow, borderRadius: 4 }}
                      aria-label="拆开红包"
                    >
                      拆
                    </Pressable>
                  ) : null}
                </div>
              ) : null}
              {phase === 'reveal' || phase === 'done' ? (
                <div className="mt-6">
                  <span className="block text-[28px] font-black" aria-hidden>BAM!</span>
                  <p className="mt-2 text-[40px] font-bold tabular-nums" style={{ color: T.ink }}>
                    <span style={{ color: ACCENT, fontSize: '0.55em' }}>¥</span>
                    {formatYuan(displayAmt)}
                  </p>
                  {phase === 'done' ? (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
                      <span className="inline-block rounded-full px-3 py-1 text-[12px] font-bold text-white" style={{ background: ACCENT }}>
                        DONE · 已存入零钱
                      </span>
                      <p className="mt-3 text-[12px]" style={{ color: T.muted }}>查看领取详情</p>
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


export function PopComicTransferClaimActions({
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
      window.setTimeout(() => onAccept(), 480)
    }, 700)
  }
  return (
    <div className="mx-auto mt-10 flex w-full max-w-[320px] flex-col items-center gap-3">
      <style>{``}</style>
      <Pressable
        type="button"
        onClick={onTap}
        disabled={phase !== 'idle'}
        className="relative flex h-11 w-full max-w-[200px] items-center justify-center overflow-hidden rounded-full text-[16px] font-bold text-white"
        style={{ background: ACCENT, minWidth: 200, fontFamily: T.font }}
      >
        {phase === 'idle' ? '收款 · 连击×3' : phase === 'working' ? 'CHA-CHING!' : (
          <span className="flex items-center gap-1.5"><Check className="size-4" strokeWidth={2.6} /> OK!</span>
        )}
      </Pressable>
      <Pressable type="button" onClick={onReturn} disabled={phase !== 'idle'} className="py-2 text-[14px] font-semibold" style={{ color: T.muted }}>
        退还
      </Pressable>
    </div>
  )
}


export function PopComicNumericKeyboard({
  variant,
  shape,
  onKey,
}: {
  variant: 'amount' | 'pin'
  shape: 'boom' | 'square'
  onKey: (key: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back') => void
}) {
  const keys: (null | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back')[][] =
    variant === 'pin'
      ? [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], [null, '0', 'back']]
      : [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'back']]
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
                style={shape === 'boom'
                    ? { borderRadius: 999, background: T.yellow, color: T.ink, border: '3px solid ' + T.ink, boxShadow: T.shadow, fontFamily: T.font }
                    : { borderRadius: 4, background: T.white, color: T.ink, border: '3px solid ' + T.ink, boxShadow: T.shadow, fontFamily: T.font }}
              >
                {k === 'back' ? <span className="text-[14px] font-semibold">删除</span> : k}
              </Pressable>
            ),
          )}
        </div>
      ))}
    </div>
  )
}


export function PopComicPinDots({ filled, error }: { filled: number; error?: boolean }) {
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
                  ? { scale: [0.5, 1.3, 1] }
                  : { scale: 1, y: 0 }
            }
            transition={{ duration: error ? 0.3 : 0.18 }}
            className="h-4 w-4 border-[1.5px]"
            style={{ borderRadius: 2, clipPath: 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)', borderColor: 'transparent', background: error ? '#E5484D' : on ? ACCENT : T.muted }}
          />
        )
      })}
    </div>
  )
}


export function PopComicPayPageShell({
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
      data-wx-pop-comic-scope="1"
      data-wx-pay-page="pop-comic"
      style={{ backgroundImage: popComicBgLayers(), backgroundSize: '8px 8px, auto', fontFamily: T.font, color: T.ink }}
    >
      <PopComicFontFaces />
      <header
        className="relative z-[1] flex shrink-0 items-center gap-1 px-1 py-1"
        style={{ background: T.white, borderBottom: '3px solid ' + T.ink, color: T.ink, boxShadow: T.shadow, paddingTop: 'max(6px, env(safe-area-inset-top, 0px))' }}
      >
        <Pressable type="button" aria-label="返回" onClick={onBack} className="flex h-11 w-11 items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M15 5 L8 12 L15 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Pressable>
        <div className="min-w-0 flex-1 text-center">
          {enLabel ? (
            <p className="text-[10px] font-medium uppercase tracking-[0.28em]" style={{ color: T.muted }}>{enLabel}</p>
          ) : null}
          <div className="truncate text-[16px] font-semibold" style={{ color: T.ink }}>{title}</div>
        </div>
        <div className="flex w-11 shrink-0 justify-center">{right ?? null}</div>
      </header>
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}

