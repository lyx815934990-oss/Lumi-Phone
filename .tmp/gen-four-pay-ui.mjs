/**
 * Generate 4 theme pay UI files from a shared skeleton with distinct morphologies.
 */
import fs from 'node:fs'
import path from 'node:path'

const dir = path.resolve('src/phone/apps/wechat')

const sharedHead = `import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable } from '../../components/Pressable'
`

function formatYuanFn() {
  return `function formatYuan(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
`
}

function keyboard(prefix, shapeA, shapeB, keyStyleFn) {
  return `export function ${prefix}NumericKeyboard({
  variant,
  shape,
  onKey,
}: {
  variant: 'amount' | 'pin'
  shape: '${shapeA}' | '${shapeB}'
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
              <div key={\`e-\${ki}\`} className="h-14" aria-hidden />
            ) : (
              <Pressable
                key={k}
                type="button"
                onClick={() => onKey(k)}
                className="flex h-14 items-center justify-center text-[24px] font-semibold transition-transform active:scale-[0.96]"
                style={${keyStyleFn}}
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
`
}

function pinDots(prefix, fillStyle, animOn) {
  return `export function ${prefix}PinDots({ filled, error }: { filled: number; error?: boolean }) {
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
                  ? ${animOn}
                  : { scale: 1, y: 0 }
            }
            transition={{ duration: error ? 0.3 : 0.18 }}
            className="h-4 w-4 border-[1.5px]"
            style={${fillStyle}}
          />
        )
      })}
    </div>
  )
}
`
}

function openModal(prefix, fontFaces, scope, cardStyle, idleBody, revealBody, btnStyle, doneLabel) {
  return `export function ${prefix}RedPacketOpenModal({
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
          <${fontFaces} />
          <motion.div
            initial={{ scale: 0.9, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="relative w-full max-w-[320px] overflow-hidden"
            style={${cardStyle}}
            data-wx-${scope}-scope="1"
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
                  ${idleBody}
                  {phase === 'idle' ? (
                    <Pressable
                      type="button"
                      onClick={() => void finish()}
                      className="mx-auto mt-5 flex h-[72px] w-[72px] items-center justify-center rounded-full text-[28px] font-semibold text-white"
                      style={${btnStyle}}
                      aria-label="拆开红包"
                    >
                      拆
                    </Pressable>
                  ) : null}
                </div>
              ) : null}
              {phase === 'reveal' || phase === 'done' ? (
                <div className="mt-6">
                  ${revealBody}
                  <p className="mt-2 text-[40px] font-bold tabular-nums" style={{ color: T.ink }}>
                    <span style={{ color: ACCENT, fontSize: '0.55em' }}>¥</span>
                    {formatYuan(displayAmt)}
                  </p>
                  {phase === 'done' ? (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
                      <span className="inline-block rounded-full px-3 py-1 text-[12px] font-bold text-white" style={{ background: ACCENT }}>
                        ${doneLabel}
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
`
}

function claimActions(prefix, idleLabel, midLabel, doneLabel, animCss) {
  return `export function ${prefix}TransferClaimActions({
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
      <style>{\`${animCss}\`}</style>
      <Pressable
        type="button"
        onClick={onTap}
        disabled={phase !== 'idle'}
        className="relative flex h-11 w-full max-w-[200px] items-center justify-center overflow-hidden rounded-full text-[16px] font-bold text-white"
        style={{ background: ACCENT, minWidth: 200, fontFamily: T.font }}
      >
        {phase === 'idle' ? '${idleLabel}' : phase === 'working' ? '${midLabel}' : (
          <span className="flex items-center gap-1.5"><Check className="size-4" strokeWidth={2.6} /> ${doneLabel}</span>
        )}
      </Pressable>
      <Pressable type="button" onClick={onReturn} disabled={phase !== 'idle'} className="py-2 text-[14px] font-semibold" style={{ color: T.muted }}>
        退还
      </Pressable>
    </div>
  )
}
`
}

function shell(prefix, fontFaces, scope, payPage, bgStyle, headerStyle) {
  return `export function ${prefix}PayPageShell({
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
      data-wx-${scope}-scope="1"
      data-wx-pay-page="${payPage}"
      style={{ ${bgStyle}, fontFamily: T.font, color: T.ink }}
    >
      <${fontFaces} />
      <header
        className="relative z-[1] flex shrink-0 items-center gap-1 px-1 py-1"
        style={{ ${headerStyle}, paddingTop: 'max(6px, env(safe-area-inset-top, 0px))' }}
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
`
}

function senderActions(accentExpr) {
  return `{pending && outgoing ? (
        <div className="mt-1.5 flex items-center justify-end gap-3 px-1" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
          <span className="text-[11px]" style={{ color: T.muted }}>撤回</span>
          <span className="text-[11px] font-semibold" style={{ color: ${accentExpr} }}>催促</span>
        </div>
      ) : null}`
}

// ---------- Summer Pool ----------
const summer = `${sharedHead}import {
  SUMMER_POOL as T,
  SummerPoolFontFaces,
  summerPoolBgGradient,
  summerPoolGlassSurface,
} from './wechatBubbleSummerPoolUi'

const ACCENT = T.primary
const SPRING = T.springEase
${formatYuanFn()}
/** 泳圈红包：中间孔洞 + 珊瑚水纹 */
export function SummerPoolRedPacketBubbleFace({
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
    <div data-wx-msg-kind="red-packet" data-wx-special-status={kind} data-wx-summer-pay="swim-ring" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: claimed || expired ? 0.6 : 1, fontFamily: T.font }}>
      <style>{\`
        @keyframes wxPoolFloat { 0%,100%{ transform: translateY(0);} 50%{ transform: translateY(-3px);} }
        @keyframes wxPoolBreath { 0%,100%{ box-shadow: 0 0 0 0 rgba(29,167,224,0.15);} 50%{ box-shadow: 0 0 0 8px rgba(29,167,224,0.08);} }
      \`}</style>
      <div data-wx-special-card className="relative overflow-hidden px-3.5 py-3" style={{ ...summerPoolGlassSurface(claimed || expired ? T.glass : \`linear-gradient(145deg, \${T.coral} 0%, #FF9A88 100%)\`, { radius: 20 }), minHeight: 84, animation: pending ? (outgoing ? 'wxPoolBreath 2.2s ease-in-out infinite' : 'wxPoolFloat 2.4s ease-in-out infinite') : undefined, color: claimed || expired ? T.ink : T.white }}>
        <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 text-[16px]" aria-hidden>🛟</span>
        <div className="relative z-[1] flex min-w-0 items-center gap-2.5">
          <span data-wx-special-part="icon" className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: claimed ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)', border: '3px solid rgba(255,225,77,0.9)' }} aria-hidden>
            <span className="absolute inset-[7px] rounded-full" style={{ background: claimed ? T.muted : 'rgba(255,255,255,0.55)' }} />
            <span className="relative text-[12px]">{claimed ? '✓' : expired ? '⌛' : '¥'}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p data-wx-special-part="label" className={\`truncate text-[15px] font-semibold \${expired ? 'line-through' : ''}\`}>{label}</p>
            {claimed ? <p data-wx-special-part="claimed" className="mt-0.5 text-[12px]" style={{ color: T.muted }}>已领取</p> : null}
            {pending && !outgoing ? <p className="mt-0.5 text-[11px] font-semibold" style={{ color: T.yellow }}>轻触跳水拆开</p> : null}
            <p data-wx-special-part="status" className="mt-1 text-[12px]" style={{ color: claimed || expired ? T.muted : 'rgba(255,255,255,0.8)' }}>{expired ? '已过期' : '红包'}</p>
          </div>
        </div>
      </div>
      ${senderActions('T.yellow')}
    </div>
  )
}

/** 水面浮标卡：晃动 + 状态色浮标 */
export function SummerPoolTransferBubbleFace({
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
  const buoy = returned ? T.muted : accepted ? '#5CB88A' : T.primary
  let statusText = pending ? (outgoing ? '待对方收款' : '待收款 · 拖网捞起') : accepted ? (outgoing ? '对方已收款' : '已收款') : (outgoing ? '对方已退还' : '已退还')
  const r = (remark ?? '').trim()
  return (
    <div data-wx-msg-kind="transfer" data-wx-special-status={status} data-wx-summer-pay="buoy" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: accepted || returned ? 0.6 : 1, fontFamily: T.font }}>
      <style>{\`@keyframes wxBuoyRock { 0%,100%{ transform: rotate(-1.5deg);} 50%{ transform: rotate(1.8deg);} }\`}</style>
      <div data-wx-special-card className="relative overflow-hidden px-3.5 py-3" style={{ ...summerPoolGlassSurface(T.glass, { radius: 20 }), minHeight: 84, animation: pending ? 'wxBuoyRock 2.6s ease-in-out infinite' : undefined }}>
        <div className="flex min-w-0 items-center gap-3">
          <span data-wx-special-part="icon" className="relative flex h-10 w-10 shrink-0 items-center justify-center">
            <span className="h-3 w-3 rounded-full" style={{ background: buoy, boxShadow: \`0 0 0 4px \${buoy}33, 0 8px 0 -2px \${buoy}\` }} />
          </span>
          <div className="min-w-0 flex-1">
            <p data-wx-special-part="amount" className="truncate text-[20px] font-bold tabular-nums" style={{ color: returned ? T.muted : T.ink }}>
              <span style={{ color: ACCENT, fontSize: '0.6em' }}>¥</span>{formatYuan(amountYuan)}
            </p>
            {r ? <p data-wx-special-part="label" className="mt-0.5 truncate text-[12px]" style={{ color: T.muted }}>{r}</p> : null}
          </div>
        </div>
        <div data-wx-special-part="status" className="mt-2 flex items-center justify-between border-t pt-1.5 text-[11px]" style={{ borderColor: 'rgba(95,149,173,0.35)', color: T.muted }}>
          <span>{statusText}</span>
          <span>{accepted ? 'BUOY OK' : '转账'}</span>
        </div>
      </div>
      ${senderActions('ACCENT')}
    </div>
  )
}

${openModal(
  'SummerPool',
  'SummerPoolFontFaces',
  'summer-pool',
  `{ ...summerPoolGlassSurface(T.glass, { radius: 24 }), fontFamily: T.font }`,
  `<p className="text-[13px]" style={{ color: T.muted }}>{phase === 'opening' ? '跳水溅起水花…' : '点下面跳入泳池'}</p>
                  <span className="mt-2 block text-[40px]" aria-hidden>🌊</span>`,
  `<span className="block text-[36px]" aria-hidden>✨</span>`,
  `{ background: ACCENT, boxShadow: T.shadowSoft }`,
  '已存入零钱 · SPLASH',
)}

${claimActions('SummerPool', '收款 · 捞网', '捞起中…', '滴水入账', '@keyframes wxNet {0%{transform:translateY(12px);opacity:.3}100%{transform:none;opacity:1}}')}

${keyboard('SummerPool', 'ring', 'droplet', `shape === 'ring'
                    ? { borderRadius: 999, background: T.white, color: T.ink, border: '3px solid ' + T.yellow, boxShadow: T.shadowYellow, fontFamily: T.font }
                    : { borderRadius: 22, background: T.glass, color: T.ink, border: '1px solid rgba(255,255,255,0.7)', backdropFilter: T.blur, fontFamily: T.font }`)}

${pinDots('SummerPool', `{ borderRadius: 999, borderColor: error ? '#E5484D' : on ? ACCENT : T.muted, background: on && !error ? ACCENT : 'transparent', boxShadow: on && !error ? '0 0 8px rgba(29,167,224,0.4)' : undefined }`, `{ scale: [0.5, 1.15, 1], y: [10, 0] }`)}

${shell('SummerPool', 'SummerPoolFontFaces', 'summer-pool', 'summer-pool', `background: summerPoolBgGradient()`, `background: T.glassHeader, backdropFilter: T.blurHeader, WebkitBackdropFilter: T.blurHeader, borderBottom: '1px solid rgba(255,255,255,0.55)', color: T.icon`)}
`

fs.writeFileSync(path.join(dir, 'summerPoolPayUi.tsx'), summer)
console.log('wrote summerPoolPayUi.tsx', summer.length)

// ---------- Morandi ----------
const morandi = `${sharedHead}import {
  MORANDI_FOG as T,
  MorandiFogFontFaces,
  morandiFogBgGradient,
  morandiFogGlassSurface,
} from './wechatBubbleMorandiFogUi'

const ACCENT = T.fogBlue
${formatYuanFn()}
/** 两层错位色块红包 */
export function MorandiFogRedPacketBubbleFace({
  remark, kind, perspective = 'incoming',
}: { remark: string; kind: 'unclaimed' | 'claimed' | 'expired'; perspective?: 'outgoing' | 'incoming' }) {
  const claimed = kind === 'claimed'
  const expired = kind === 'expired'
  const pending = !claimed && !expired
  const outgoing = perspective === 'outgoing'
  const label = (remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'
  return (
    <div data-wx-msg-kind="red-packet" data-wx-special-status={kind} data-wx-morandi-pay="stack-blocks" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: claimed || expired ? 0.6 : 1, fontFamily: T.font }}>
      <style>{\`@keyframes wxMorandiBreath {0%,100%{opacity:1}50%{opacity:.88}}\`}</style>
      <div className="relative" style={{ minHeight: 84 }}>
        <div className="absolute inset-x-2 bottom-0 top-3 rounded-[16px]" style={{ background: T.pink, boxShadow: T.shadowSoft }} />
        <div data-wx-special-card className="relative rounded-[16px] px-3.5 py-3" style={{ background: claimed || expired ? T.oat : T.softWhite, boxShadow: T.shadowSoft, marginLeft: 0, transform: 'translate(-4px,-4px)', animation: pending ? 'wxMorandiBreath 2.4s ease-in-out infinite' : undefined }}>
          <span className="absolute right-3 top-2 h-2.5 w-2.5 rounded-full" style={{ background: T.pink }} aria-hidden />
          <p data-wx-special-part="label" className={\`text-[15px] font-normal leading-snug \${expired ? 'line-through' : ''}\`} style={{ color: T.ink }}>{label}</p>
          {claimed ? <p className="mt-1 text-[12px]" style={{ color: T.muted }}>已领取</p> : null}
          {pending && !outgoing ? <p className="mt-1 text-[11px]" style={{ color: ACCENT }}>轻触滑开色块</p> : null}
          <p data-wx-special-part="status" className="mt-2 text-[12px]" style={{ color: T.muted }}>{expired ? '已过期' : '红包'}</p>
        </div>
      </div>
      ${senderActions('ACCENT')}
    </div>
  )
}

/** 极简横条转账：无图标 */
export function MorandiFogTransferBubbleFace({
  status, amountYuan, remark, perspective = 'incoming',
}: { status: 'pending' | 'accepted' | 'returned'; amountYuan: number | null; remark?: string; perspective?: 'outgoing' | 'incoming' }) {
  const pending = status === 'pending'
  const accepted = status === 'accepted'
  const returned = status === 'returned'
  const outgoing = perspective === 'outgoing'
  const r = (remark ?? '').trim()
  let statusText = pending ? (outgoing ? '待对方收款' : '待收款') : accepted ? (outgoing ? '对方已收款' : '已收款') : (outgoing ? '对方已退还' : '已退还')
  return (
    <div data-wx-msg-kind="transfer" data-wx-special-status={status} data-wx-morandi-pay="bar" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: accepted || returned ? 0.6 : 1, fontFamily: T.font }}>
      <div data-wx-special-card className="flex min-h-[84px] items-center justify-between gap-3 rounded-[16px] px-4 py-3" style={{ background: returned ? T.oat : ACCENT, boxShadow: T.shadowSoft, color: returned ? T.muted : T.selfText }}>
        <div className="min-w-0 flex-1">
          <p data-wx-special-part="amount" className="truncate text-[20px] font-normal tabular-nums">
            <span style={{ fontSize: '0.6em', opacity: 0.85 }}>¥</span>{formatYuan(amountYuan)}
          </p>
          {r ? <p className="mt-0.5 truncate text-[12px]" style={{ opacity: 0.75 }}>{r}</p> : null}
        </div>
        <p data-wx-special-part="status" className="shrink-0 text-[11px]" style={{ opacity: 0.8 }}>{statusText}</p>
      </div>
      ${senderActions('ACCENT')}
    </div>
  )
}

${openModal('MorandiFog', 'MorandiFogFontFaces', 'morandi-fog', `{ background: T.panel, borderRadius: 20, boxShadow: T.shadowSoft, fontFamily: T.font }`,
  `<div className="relative mx-auto h-[110px] w-[180px]">
                    <div className="absolute inset-0 rounded-[16px]" style={{ background: T.pink }} />
                    <motion.div animate={phase === 'opening' ? { x: 48, opacity: 0.4 } : { x: 0 }} className="absolute inset-0 rounded-[16px] px-3 py-6" style={{ background: T.softWhite, boxShadow: T.shadowSoft }}>
                      <p className="text-[13px]" style={{ color: T.muted }}>{phase === 'opening' ? '色块滑开…' : '点拆滑开上层'}</p>
                    </motion.div>
                  </div>`,
  `<span className="block text-[28px]" aria-hidden>◐</span>`,
  `{ background: ACCENT }`,
  '已存入零钱',
)}

${claimActions('MorandiFog', '收款', '加深中…', '已入账', '')}

${keyboard('MorandiFog', 'soft', 'flat', `shape === 'soft'
                    ? { borderRadius: 16, background: T.softWhite, color: T.ink, boxShadow: T.shadowSoft, fontFamily: T.font }
                    : { borderRadius: 8, background: T.oat, color: T.ink, fontFamily: T.font }`)}

${pinDots('MorandiFog', `{ borderRadius: 3, borderColor: error ? '#E5484D' : on ? ACCENT : T.muted, background: on && !error ? ACCENT : 'transparent' }`, `{ scale: [0.85, 1] }`)}

${shell('MorandiFog', 'MorandiFogFontFaces', 'morandi-fog', 'morandi-fog', `background: morandiFogBgGradient()`, `background: 'rgba(237,232,227,0.85)', backdropFilter: T.blurHeader, WebkitBackdropFilter: T.blurHeader, color: T.icon`)}
`

fs.writeFileSync(path.join(dir, 'morandiFogPayUi.tsx'), morandi)
console.log('wrote morandiFogPayUi.tsx')

// ---------- Sakura ----------
const sakura = `${sharedHead}import {
  SAKURA_STORY as T,
  SakuraStoryFontFaces,
  sakuraStoryBgGradient,
  sakuraStorySurface,
} from './wechatBubbleSakuraStoryUi'

const ACCENT = T.accent
${formatYuanFn()}
/** 五瓣樱花红包 */
export function SakuraStoryRedPacketBubbleFace({
  remark, kind, perspective = 'incoming',
}: { remark: string; kind: 'unclaimed' | 'claimed' | 'expired'; perspective?: 'outgoing' | 'incoming' }) {
  const claimed = kind === 'claimed'
  const expired = kind === 'expired'
  const pending = !claimed && !expired
  const outgoing = perspective === 'outgoing'
  const label = (remark || '恭喜发财，大吉大利').trim() || '恭喜发财，大吉大利'
  return (
    <div data-wx-msg-kind="red-packet" data-wx-special-status={kind} data-wx-sakura-pay="blossom" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: claimed || expired ? 0.6 : 1, fontFamily: T.font }}>
      <style>{\`@keyframes wxSakuraTremble {0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}\`}</style>
      <div data-wx-special-card className="relative overflow-hidden px-3.5 py-3" style={{ ...sakuraStorySurface(\`linear-gradient(145deg, \${T.selfBubbleTop}, \${T.selfBubbleBottom})\`, { radius: 20 }), minHeight: 84, color: T.white, animation: pending && !outgoing ? 'wxSakuraTremble 1.8s ease-in-out infinite' : pending ? undefined : undefined }}>
        <span className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/3 text-[18px]" aria-hidden>🌸</span>
        <div className="relative z-[1] flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-[16px]" style={{ background: 'rgba(255,255,255,0.35)' }} aria-hidden>{claimed ? '💮' : '🌺'}</span>
          <div className="min-w-0 flex-1">
            <p data-wx-special-part="label" className={\`truncate text-[15px] font-semibold \${expired ? 'line-through' : ''}\`}>{label}</p>
            {claimed ? <p className="mt-0.5 text-[12px]" style={{ color: 'rgba(255,255,255,0.85)' }}>已领取</p> : null}
            {pending && !outgoing ? <p className="mt-0.5 text-[11px] font-semibold">轻触花瓣散开</p> : null}
            <p data-wx-special-part="status" className="mt-1 text-[12px]" style={{ color: 'rgba(255,255,255,0.8)' }}>{expired ? '已过期' : '红包'}</p>
          </div>
        </div>
      </div>
      ${senderActions('ACCENT')}
    </div>
  )
}

/** 樱花短册转账 */
export function SakuraStoryTransferBubbleFace({
  status, amountYuan, remark, perspective = 'incoming',
}: { status: 'pending' | 'accepted' | 'returned'; amountYuan: number | null; remark?: string; perspective?: 'outgoing' | 'incoming' }) {
  const pending = status === 'pending'
  const accepted = status === 'accepted'
  const returned = status === 'returned'
  const outgoing = perspective === 'outgoing'
  const r = (remark ?? '').trim()
  const petals = accepted ? 5 : pending ? 3 : 1
  let statusText = pending ? (outgoing ? '待对方收款' : '待收款 · 接住花瓣') : accepted ? (outgoing ? '对方已收款' : '已收款') : (outgoing ? '对方已退还' : '已退还')
  return (
    <div data-wx-msg-kind="transfer" data-wx-special-status={status} data-wx-sakura-pay="tanzaku" className="relative w-[min(220px,72vw)] max-w-full shrink-0 select-none" style={{ opacity: accepted || returned ? 0.6 : 1, fontFamily: T.font }}>
      <div className="mx-auto mb-1 h-2 w-8 rounded-full" style={{ background: T.deep, opacity: 0.35 }} aria-hidden />
      <div data-wx-special-card className="relative overflow-hidden px-3.5 py-3" style={{ ...sakuraStorySurface(T.glass, { radius: 16 }), minHeight: 84, borderLeft: \`4px solid \${returned ? T.muted : ACCENT}\` }}>
        <p data-wx-special-part="amount" className="text-[20px] font-semibold tabular-nums" style={{ color: T.ink }}>
          <span style={{ color: ACCENT, fontSize: '0.6em' }}>¥</span>{formatYuan(amountYuan)}
        </p>
        {r ? <p className="mt-0.5 truncate text-[12px]" style={{ color: T.muted }}>{r}</p> : null}
        <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: T.muted }}>
          <span data-wx-special-part="status">{statusText}</span>
          <span aria-hidden>{'🌸'.repeat(petals)}</span>
        </div>
      </div>
      ${senderActions('ACCENT')}
    </div>
  )
}

${openModal('SakuraStory', 'SakuraStoryFontFaces', 'sakura-story', `{ ...sakuraStorySurface(T.glass, { radius: 24 }), fontFamily: T.font }`,
  `<p className="text-[13px]" style={{ color: T.muted }}>{phase === 'opening' ? '花瓣散开中…' : '点拆让花瓣飘落'}</p>
                  <span className="mt-2 block text-[36px]" aria-hidden>🌸🌸🌸</span>`,
  `<span className="block text-[36px]" aria-hidden>💮</span>`,
  `{ background: \`linear-gradient(135deg, \${T.primary}, \${T.accent})\` }`,
  '已存入零钱',
)}

${claimActions('SakuraStory', '收款 · 接住花瓣', '花瓣汇聚…', '入账', '@keyframes wxPetalCatch{0%{transform:translateY(-10px);opacity:.2}100%{transform:none;opacity:1}}')}

${keyboard('SakuraStory', 'petal', 'round', `shape === 'petal'
                    ? { borderRadius: '40% 60% 55% 45%', background: T.white, color: T.ink, border: '1px solid ' + T.glassBorder, boxShadow: T.shadow, fontFamily: T.font }
                    : { borderRadius: 999, background: T.glass, color: T.ink, border: '1px solid ' + T.glassBorder, fontFamily: T.font }`)}

${pinDots('SakuraStory', `{ borderRadius: '40% 60% 50% 50%', borderColor: error ? '#E5484D' : on ? ACCENT : T.muted, background: on && !error ? ACCENT : 'transparent' }`, `{ scale: [0.4, 1.2, 1], rotate: [0, 20, 0] }`)}

${shell('SakuraStory', 'SakuraStoryFontFaces', 'sakura-story', 'sakura-story', `background: sakuraStoryBgGradient()`, `background: T.headerBg, backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid ' + T.glassBorder, color: T.deep`)}
`

fs.writeFileSync(path.join(dir, 'sakuraStoryPayUi.tsx'), sakura)
console.log('wrote sakuraStoryPayUi.tsx')

// ---------- Pop Comic ----------
const pop = `${sharedHead}import {
  POP_COMIC as T,
  PopComicFontFaces,
  popComicBgLayers,
  popComicHardSurface,
} from './wechatBubblePopComicUi'

const ACCENT = T.primary
${formatYuanFn()}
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
      <style>{\`@keyframes wxPowShake {0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}\`}</style>
      <div data-wx-special-card className="relative overflow-hidden px-3 py-3" style={{ ...popComicHardSurface(claimed || expired ? T.white : T.primary, { radius: 4 }), minHeight: 84, color: claimed || expired ? T.ink : T.white, backgroundImage: pending ? \`radial-gradient(circle, \${T.halftone} 1.1px, transparent 1.2px)\` : undefined, backgroundSize: '8px 8px', animation: pending && !outgoing ? 'wxPowShake 0.45s steps(2) infinite' : undefined }}>
        <span className="pointer-events-none absolute -right-1 -top-2 rotate-12 px-1 text-[10px] font-black" style={{ background: T.yellow, color: T.ink, border: '2px solid ' + T.ink, boxShadow: '2px 2px 0 #111' }} aria-hidden>POW!</span>
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center text-[18px]" style={{ ...popComicHardSurface(T.yellow, { radius: 4 }), color: T.ink }} aria-hidden>{claimed ? '💥' : '⭐'}</span>
          <div className="min-w-0 flex-1">
            <p data-wx-special-part="label" className={\`truncate text-[15px] font-black \${expired ? 'line-through' : ''}\`}>{label}</p>
            {claimed ? <p className="mt-0.5 text-[12px] font-bold" style={{ color: claimed ? T.muted : undefined }}>已领取</p> : null}
            {pending && !outgoing ? <p className="mt-0.5 text-[11px] font-black" style={{ color: T.yellow }}>TAP TO BOOM!</p> : null}
            <p data-wx-special-part="status" className="mt-1 text-[12px] font-bold" style={{ color: claimed || expired ? T.muted : 'rgba(255,255,255,0.85)' }}>{expired ? '已过期' : '红包'}</p>
          </div>
        </div>
      </div>
      ${senderActions('ACCENT')}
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
      ${senderActions('ACCENT')}
    </div>
  )
}

${openModal('PopComic', 'PopComicFontFaces', 'pop-comic', `{ ...popComicHardSurface(T.white, { radius: 6 }), fontFamily: T.font }`,
  `<p className="text-[13px] font-black" style={{ color: T.muted }}>{phase === 'opening' ? 'BOOM 分格切入…' : '点拆触发 POW!'}</p>
                  <span className="mt-2 block text-[40px]" aria-hidden>💥</span>`,
  `<span className="block text-[28px] font-black" aria-hidden>BAM!</span>`,
  `{ background: ACCENT, border: '3px solid ' + T.ink, boxShadow: T.shadow, borderRadius: 4 }`,
  'DONE · 已存入零钱',
)}

${claimActions('PopComic', '收款 · 连击×3', 'CHA-CHING!', 'OK!', '')}

${keyboard('PopComic', 'boom', 'square', `shape === 'boom'
                    ? { borderRadius: 999, background: T.yellow, color: T.ink, border: '3px solid ' + T.ink, boxShadow: T.shadow, fontFamily: T.font }
                    : { borderRadius: 4, background: T.white, color: T.ink, border: '3px solid ' + T.ink, boxShadow: T.shadow, fontFamily: T.font }`)}

${pinDots('PopComic', `{ borderRadius: 2, clipPath: 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)', borderColor: 'transparent', background: error ? '#E5484D' : on ? ACCENT : T.muted }`, `{ scale: [0.5, 1.3, 1] }`)}

${shell('PopComic', 'PopComicFontFaces', 'pop-comic', 'pop-comic', `backgroundImage: popComicBgLayers(), backgroundSize: '8px 8px, auto'`, `background: T.white, borderBottom: '3px solid ' + T.ink, color: T.ink, boxShadow: T.shadow`)}
`

fs.writeFileSync(path.join(dir, 'popComicPayUi.tsx'), pop)
console.log('wrote popComicPayUi.tsx')
console.log('done')
