/**
 * 甜点店菜单 · 红包/转账专属形态
 * 红包 = 糖果礼盒（蝴蝶结 + 蕾丝）；转账 = 菜单价目小票（点线 + THANK YOU 邮戳）。
 * 形态与交互必须不同，禁止只换色。
 */
import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { Pressable } from '../../components/Pressable'
import {
  DESSERT_MENU,
  DessertMenuFontFaces,
  dessertMenuSurface,
} from './wechatBubbleDessertMenuUi'

const SPRING = DESSERT_MENU.springEase
const STRAW = DESSERT_MENU.primary
const CHOCO = DESSERT_MENU.chocolate
const MATCHA = DESSERT_MENU.matcha
const INK = DESSERT_MENU.ink
const MUTED = DESSERT_MENU.muted
const WHITE = DESSERT_MENU.white
const CREAM = DESSERT_MENU.bg
const HEADER = DESSERT_MENU.headerBg

function formatYuan(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function LaceWave({ color = HEADER }: { color?: string }) {
  return (
    <svg viewBox="0 0 220 10" className="pointer-events-none absolute inset-x-0 bottom-0 h-[10px] w-full" aria-hidden>
      <path
        d="M0 2 Q5.5 10 11 2 Q16.5 10 22 2 Q27.5 10 33 2 Q38.5 10 44 2 Q49.5 10 55 2 Q60.5 10 66 2 Q71.5 10 77 2 Q82.5 10 88 2 Q93.5 10 99 2 Q104.5 10 110 2 Q115.5 10 121 2 Q126.5 10 132 2 Q137.5 10 143 2 Q148.5 10 154 2 Q159.5 10 165 2 Q170.5 10 176 2 Q181.5 10 187 2 Q192.5 10 198 2 Q203.5 10 209 2 Q214.5 10 220 2 L220 10 L0 10 Z"
        fill={color}
        opacity="0.95"
      />
    </svg>
  )
}

function GiftBow({ shake }: { shake?: boolean }) {
  return (
    <span
      className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 text-[18px]"
      style={{
        filter: 'drop-shadow(0 1px 2px rgba(90,58,46,0.25))',
        animation: shake ? 'wxDessertBowShake 1.4s ease-in-out infinite' : undefined,
      }}
      aria-hidden
    >
      🎀
    </span>
  )
}

/** 红包气泡：糖果礼盒 + 蝴蝶结 + 奶油蕾丝 */
export function DessertMenuRedPacketBubbleFace({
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
      data-wx-dessert-pay="gift-box"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{
        opacity: claimed || expired ? 0.6 : 1,
        transition: 'opacity 150ms ease-out, transform 120ms ease-out',
        fontFamily: DESSERT_MENU.font,
      }}
    >
      <style>{`
        @keyframes wxDessertBowShake {
          0%, 100% { transform: translate(-50%, -50%) rotate(-6deg); }
          50% { transform: translate(-50%, -50%) rotate(8deg); }
        }
        @keyframes wxDessertPayBreath {
          0%, 100% { box-shadow: 0 2px 0 rgba(90,58,46,0.1); }
          50% { box-shadow: 0 2px 0 rgba(90,58,46,0.1), 0 0 0 6px rgba(232,85,109,0.12); }
        }
      `}</style>
      <div
        data-wx-special-card
        className="relative overflow-hidden px-3.5 py-3"
        style={{
          ...dessertMenuSurface(
            claimed || expired
              ? HEADER
              : `linear-gradient(160deg, #FFD4DC 0%, ${DESSERT_MENU.selfBubble} 45%, #F08A9A 100%)`,
            { radius: 14 },
          ),
          minHeight: 84,
          animation: pending ? 'wxDessertPayBreath 2.2s ease-in-out infinite' : undefined,
        }}
      >
        {pending ? <GiftBow shake={!outgoing} /> : null}
        <LaceWave color={CREAM} />
        <div className="relative z-[1] flex min-w-0 items-center gap-2.5">
          <span
            data-wx-special-part="icon"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-[20px]"
            style={{
              background: claimed ? 'rgba(255,255,255,0.7)' : WHITE,
              border: `1px solid ${DESSERT_MENU.border}`,
              boxShadow: DESSERT_MENU.shadow,
              color: INK,
            }}
            aria-hidden
          >
            {claimed ? '🎁' : expired ? '⌛' : '🧁'}
          </span>
          <div className="min-w-0 flex-1 pb-1">
            <p
              data-wx-special-part="label"
              className={`truncate text-[15px] font-semibold leading-snug ${expired ? 'line-through' : ''}`}
              style={{ color: INK }}
            >
              {label}
            </p>
            {claimed ? (
              <p data-wx-special-part="claimed" className="mt-0.5 text-[12px]" style={{ color: MUTED }}>
                已领取
              </p>
            ) : pending && !outgoing ? (
              <p className="mt-0.5 text-[11px] font-semibold" style={{ color: STRAW }}>
                轻触拆开礼盒
              </p>
            ) : null}
            <p data-wx-special-part="status" className="mt-1 text-[12px]" style={{ color: MUTED }}>
              {expired ? '已过期' : '红包'}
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
          <span className="text-[11px]" style={{ color: MUTED }}>
            撤回
          </span>
          <span className="text-[11px] font-semibold" style={{ color: STRAW }}>
            催促
          </span>
        </div>
      ) : null}
    </div>
  )
}

/** 转账气泡：菜单价目小票 + 点线引导 + THANK YOU 邮戳 */
export function DessertMenuTransferBubbleFace({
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
  if (pending) statusText = outgoing ? '待对方收款' : '待收款 · 点击结账'
  else if (accepted) statusText = outgoing ? '对方已收款' : '已收款'
  else statusText = outgoing ? '对方已退还' : '已退还'

  return (
    <div
      data-wx-msg-kind="transfer"
      data-wx-special-status={status}
      data-wx-dessert-pay="menu-ticket"
      className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none"
      style={{
        opacity: accepted || returned ? 0.6 : 1,
        fontFamily: DESSERT_MENU.font,
      }}
    >
      <style>{`
        @keyframes wxDessertPayBreath {
          0%, 100% { box-shadow: 0 2px 0 rgba(90,58,46,0.1); }
          50% { box-shadow: 0 2px 0 rgba(90,58,46,0.1), 0 0 0 6px rgba(232,85,109,0.12); }
        }
      `}</style>
      <div
        data-wx-special-card
        className="relative overflow-hidden px-3.5 py-3"
        style={{
          ...dessertMenuSurface(CREAM, { radius: 14 }),
          minHeight: 84,
          backgroundImage:
            `linear-gradient(rgba(90,58,46,0.04) 1px, transparent 1px),` +
            `linear-gradient(90deg, rgba(90,58,46,0.04) 1px, transparent 1px),` +
            CREAM,
          backgroundSize: '12px 12px, 12px 12px, auto',
          animation: pending ? 'wxDessertPayBreath 2.2s ease-in-out infinite' : undefined,
        }}
      >
        {accepted ? (
          <span
            className="pointer-events-none absolute -right-1 top-2 rotate-12 rounded-sm border px-1.5 py-0.5 text-[9px] font-bold tracking-[0.12em]"
            style={{
              borderColor: MATCHA,
              color: MATCHA,
              background: 'rgba(157,191,139,0.15)',
              fontFamily: DESSERT_MENU.serif,
            }}
            aria-hidden
          >
            PAID
          </span>
        ) : returned ? (
          <span
            className="pointer-events-none absolute -right-1 top-2 rotate-12 rounded-sm border px-1.5 py-0.5 text-[9px] font-bold"
            style={{ borderColor: MUTED, color: MUTED }}
            aria-hidden
          >
            VOID
          </span>
        ) : (
          <span
            className="pointer-events-none absolute -right-1 top-2 rotate-12 rounded-sm border px-1.5 py-0.5 text-[9px] font-bold tracking-[0.08em]"
            style={{ borderColor: STRAW, color: STRAW, background: 'rgba(232,85,109,0.08)' }}
            aria-hidden
          >
            ORDER
          </span>
        )}

        <div className="flex min-w-0 items-center gap-3">
          <span
            data-wx-special-part="icon"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{
              background: returned ? MUTED : accepted ? MATCHA : STRAW,
              boxShadow: DESSERT_MENU.shadow,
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
              style={{ color: returned ? MUTED : INK, fontFamily: DESSERT_MENU.serif }}
            >
              <span style={{ color: STRAW, fontSize: '0.6em', marginRight: 2 }}>¥</span>
              {formatYuan(amountYuan)}
            </p>
            {r ? (
              <p data-wx-special-part="label" className="mt-0.5 truncate text-[12px]" style={{ color: MUTED }}>
                {r}
              </p>
            ) : null}
          </div>
        </div>
        <div
          data-wx-special-part="status"
          className="mt-2 flex items-center justify-between pt-1.5 text-[11px]"
          style={{
            borderTop: `1px dashed ${DESSERT_MENU.border}`,
            color: MUTED,
          }}
        >
          <span>{statusText}</span>
          <span className="tracking-[0.14em]" style={{ fontFamily: DESSERT_MENU.serif }}>
            {accepted ? 'THANK YOU' : '转账'}
          </span>
        </div>
      </div>
      {pending && outgoing ? (
        <div
          className="mt-1.5 flex items-center justify-end gap-3 px-1"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="text-[11px]" style={{ color: MUTED }}>
            撤回
          </span>
          <span className="text-[11px] font-semibold" style={{ color: STRAW }}>
            催促
          </span>
        </div>
      ) : null}
    </div>
  )
}

/** 拆红包：解开蝴蝶结 → 掀盖 → 小蛋糕金额 */
export function DessertMenuRedPacketOpenModal({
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
  const [phase, setPhase] = useState<'idle' | 'untying' | 'cake' | 'done'>('idle')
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
    setPhase('untying')
    await new Promise((r) => window.setTimeout(r, 420))
    setPhase('cake')
    const target = Number.isFinite(amountYuan) ? amountYuan : 0
    const start = performance.now()
    const dur = 800
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplayAmt(Math.round(target * eased * 100) / 100)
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
          style={{ background: 'rgba(74,51,42,0.4)', backdropFilter: 'blur(8px)' }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && phase === 'done') onClose()
          }}
        >
          <DessertMenuFontFaces />
          <motion.div
            initial={{ scale: 0.88, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.32, ease: SPRING }}
            className="relative w-full max-w-[320px] overflow-hidden"
            style={{
              ...dessertMenuSurface(CREAM, { radius: 20 }),
              fontFamily: DESSERT_MENU.font,
            }}
            data-wx-dessert-menu-scope="1"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <LaceWave color={HEADER} />
            <Pressable
              type="button"
              aria-label="关闭"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full"
              style={{ background: 'rgba(232,85,109,0.12)', color: MUTED }}
            >
              <X className="size-4" strokeWidth={2.2} />
            </Pressable>

            <div className="px-6 pb-8 pt-8 text-center">
              <div className="flex flex-col items-center gap-2">
                {senderAvatarUrl?.trim() ? (
                  <img
                    src={senderAvatarUrl.trim()}
                    alt=""
                    className="h-11 w-11 rounded-2xl object-cover"
                    style={{ border: `1px solid ${DESSERT_MENU.border}`, boxShadow: DESSERT_MENU.shadow }}
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-[18px]"
                    style={{ background: HEADER, color: STRAW }}
                  >
                    🍰
                  </div>
                )}
                <p className="text-[15px] font-semibold" style={{ color: INK }}>
                  {senderName}
                  <span className="ml-1 text-[12px] font-medium" style={{ color: MUTED }}>
                    给你发了一个红包
                  </span>
                </p>
              </div>

              <p className="mt-4 text-[20px] font-semibold leading-snug" style={{ color: INK, fontFamily: DESSERT_MENU.serif }}>
                {remark.trim() || '恭喜发财，大吉大利'}
              </p>

              {phase === 'idle' || phase === 'untying' ? (
                <div className="relative mx-auto mt-7 w-[200px]">
                  <GiftBow shake={phase === 'idle'} />
                  <div
                    className="relative overflow-hidden rounded-[14px] px-4 pb-5 pt-8"
                    style={{
                      ...dessertMenuSurface(
                        `linear-gradient(160deg, #FFD4DC 0%, ${DESSERT_MENU.selfBubble} 100%)`,
                        { radius: 14 },
                      ),
                      minHeight: 120,
                    }}
                  >
                    <LaceWave color={CREAM} />
                    <p className="text-[13px]" style={{ color: MUTED }}>
                      {phase === 'untying' ? '正在解开蝴蝶结…' : '点下面拆开礼盒'}
                    </p>
                    <span className="mt-2 block text-[36px]" aria-hidden>
                      🧁
                    </span>
                  </div>
                  {phase === 'idle' ? (
                    <Pressable
                      type="button"
                      onClick={() => void finish()}
                      className="wx-dessert-menu-press mx-auto mt-5 flex h-[72px] w-[72px] items-center justify-center rounded-full text-[28px] font-semibold text-white"
                      style={{
                        background: STRAW,
                        boxShadow: `0 8px 24px rgba(232,85,109,0.35), inset 0 1px 0 rgba(255,255,255,0.35)`,
                      }}
                      aria-label="拆开红包"
                    >
                      拆
                    </Pressable>
                  ) : null}
                </div>
              ) : null}

              {phase === 'cake' || phase === 'done' ? (
                <div className="relative mx-auto mt-6">
                  <motion.div
                    initial={{ y: 24, opacity: 0, scale: 0.85 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ duration: 0.55, ease: SPRING }}
                  >
                    <span className="block text-[42px]" aria-hidden>
                      🎂
                    </span>
                    <p
                      className="mt-2 text-[40px] font-bold tabular-nums"
                      style={{ color: INK, fontFamily: DESSERT_MENU.serif }}
                    >
                      <span style={{ color: STRAW, fontSize: '0.55em' }}>¥</span>
                      {formatYuan(displayAmt)}
                    </p>
                  </motion.div>
                  {phase === 'done' ? (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
                      <span
                        className="inline-block rounded-full px-3 py-1 text-[12px] font-bold tracking-wide text-white"
                        style={{ background: STRAW, boxShadow: DESSERT_MENU.shadowSoft }}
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

/** 转账收款：结账叮声感 + 小票打印 + PAID 章 */
export function DessertMenuTransferClaimActions({
  onAccept,
  onReturn,
}: {
  onAccept: () => void
  onReturn: () => void
}) {
  const [phase, setPhase] = useState<'idle' | 'printing' | 'paid'>('idle')

  const onTap = () => {
    if (phase !== 'idle') return
    setPhase('printing')
    window.setTimeout(() => {
      setPhase('paid')
      window.setTimeout(() => onAccept(), 500)
    }, 700)
  }

  return (
    <div className="mx-auto mt-10 flex w-full max-w-[320px] flex-col items-center gap-3">
      <style>{`
        @keyframes wxDessertTicketPrint {
          0% { transform: translateY(18px); opacity: 0.2; }
          100% { transform: translateY(0); opacity: 1; }
        }
      `}</style>
      <Pressable
        type="button"
        onClick={onTap}
        disabled={phase !== 'idle'}
        className="relative flex h-11 w-full max-w-[200px] items-center justify-center overflow-hidden rounded-full text-[16px] font-bold text-white"
        style={{
          background: STRAW,
          boxShadow: DESSERT_MENU.shadowSoft,
          fontFamily: DESSERT_MENU.font,
          minWidth: 200,
        }}
      >
        {phase === 'idle' ? (
          '收款 · 结账'
        ) : phase === 'printing' ? (
          <span style={{ animation: 'wxDessertTicketPrint 0.7s ease-out both' }}>打印小票中…</span>
        ) : (
          <span className="flex items-center gap-1.5">
            <Check className="size-4" strokeWidth={2.6} /> PAID
          </span>
        )}
      </Pressable>
      <Pressable
        type="button"
        onClick={onReturn}
        disabled={phase !== 'idle'}
        className="py-2 text-[14px] font-semibold"
        style={{ color: MUTED, fontFamily: DESSERT_MENU.font }}
      >
        退还
      </Pressable>
    </div>
  )
}

/** 红包：圆角菜单键；转账：略方角收银键 */
export function DessertMenuNumericKeyboard({
  variant,
  shape,
  onKey,
}: {
  variant: 'amount' | 'pin'
  shape: 'menu' | 'register'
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

  const round = shape === 'menu' ? 20 : 12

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
                  borderRadius: round,
                  background: WHITE,
                  color: INK,
                  fontFamily: shape === 'register' ? DESSERT_MENU.serif : DESSERT_MENU.font,
                  border: `1px solid ${DESSERT_MENU.border}`,
                  boxShadow: DESSERT_MENU.shadow,
                }}
              >
                {k === 'back' ? (
                  <span className="text-[14px] font-semibold" style={{ color: STRAW }}>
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

/** 6 颗糖珠密码点（落入玻璃罐感） */
export function DessertMenuPinDots({ filled, error }: { filled: number; error?: boolean }) {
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
                  ? { scale: [0.6, 1.12, 1], y: [8, 0] }
                  : { scale: 1, y: 0 }
            }
            transition={{ duration: error ? 0.3 : 0.18, ease: SPRING }}
            className="h-4 w-4 rounded-full border-[1.5px]"
            style={{
              borderColor: error ? '#E5484D' : on ? STRAW : MUTED,
              background: on && !error ? STRAW : 'transparent',
              boxShadow: on && !error ? `0 2px 6px rgba(232,85,109,0.35)` : undefined,
            }}
          />
        )
      })}
    </div>
  )
}

export function DessertMenuPayPageShell({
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
      data-wx-dessert-menu-scope="1"
      data-wx-pay-page="dessert"
      style={{
        backgroundImage:
          `linear-gradient(rgba(90,58,46,0.05) 1px, transparent 1px),` +
          `linear-gradient(90deg, rgba(90,58,46,0.05) 1px, transparent 1px),` +
          CREAM,
        backgroundSize: '14px 14px, 14px 14px, auto',
        fontFamily: DESSERT_MENU.font,
        color: INK,
      }}
    >
      <DessertMenuFontFaces />
      <header
        className="relative z-[1] flex shrink-0 items-center gap-1 px-1 py-1"
        style={{
          background: HEADER,
          paddingTop: 'max(6px, env(safe-area-inset-top, 0px))',
          borderBottom: `1px solid ${DESSERT_MENU.border}`,
          boxShadow: DESSERT_MENU.shadow,
        }}
      >
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="wx-dessert-menu-press flex h-11 w-11 items-center justify-center"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M15 5 L8 12 L15 19"
              stroke={CHOCO}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Pressable>
        <div className="min-w-0 flex-1 text-center">
          {enLabel ? (
            <p
              className="text-[10px] font-medium uppercase tracking-[0.28em]"
              style={{ color: MUTED }}
            >
              {enLabel}
            </p>
          ) : null}
          <div className="truncate text-[16px] font-semibold" style={{ color: INK, fontFamily: DESSERT_MENU.serif }}>
            {title}
          </div>
        </div>
        <div className="flex w-11 shrink-0 justify-center">{right ?? null}</div>
      </header>
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
