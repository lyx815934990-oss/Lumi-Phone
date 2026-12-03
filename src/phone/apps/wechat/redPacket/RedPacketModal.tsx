import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

const PLATINUM = '#D4AF37'
const PLATINUM_SOFT = 'rgba(212, 175, 55, 0.28)'

function formatYuan(n: number): string {
  if (!Number.isFinite(n)) return '—'
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function ClaimSealButton({
  disabled,
  onActivate,
  zh,
}: {
  disabled: boolean
  onActivate: () => void
  zh: boolean
}) {
  if (zh) {
    return (
      <motion.button
        type="button"
        disabled={disabled}
        onClick={onActivate}
        className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full text-[28px] font-semibold text-white outline-none active:scale-[0.97] disabled:pointer-events-none"
        style={{
          background: 'var(--wx-special-claim-accent, #FF7EC8)',
          boxShadow: `
            0 8px 28px color-mix(in srgb, var(--wx-special-claim-accent, #FF7EC8) 35%, transparent),
            inset 0 1px 0 rgba(255,255,255,0.35)
          `,
        }}
        aria-label="拆开红包"
      >
        拆
      </motion.button>
    )
  }

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onActivate}
      className="relative flex h-[68px] w-[68px] items-center justify-center rounded-full outline-none active:scale-[0.97] disabled:pointer-events-none"
      style={{
        background: 'radial-gradient(circle at 32% 28%, #4a4234 0%, #2a2620 42%, #1a1814 100%)',
        boxShadow: `
          0 0 0 1px ${PLATINUM_SOFT},
          0 8px 28px rgba(15, 23, 42, 0.18),
          inset 0 1px 0 rgba(255,255,255,0.12)
        `,
      }}
      aria-label="拆开红包"
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-full animate-pulse opacity-90"
        style={{
          boxShadow: `0 0 22px 4px rgba(212, 175, 55, 0.22)`,
        }}
        aria-hidden
      />
      <svg viewBox="0 0 40 40" className="relative h-8 w-8" aria-hidden>
        <circle cx="20" cy="20" r="16" fill="none" stroke={PLATINUM} strokeOpacity={0.45} strokeWidth="1" />
        <circle cx="20" cy="20" r="10" fill="none" stroke={PLATINUM} strokeOpacity={0.35} strokeWidth="0.85" />
        <path d="M20 10 L26 26 L14 26 Z" fill="none" stroke={PLATINUM} strokeOpacity={0.5} strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </motion.button>
  )
}

type CeremonyPhase = 'idle' | 'seal_spin' | 'reveal' | 'fade_out'

/**
 * 拆红包仪式页：默认铂金；装饰主题（--wx-special-locale=zh）走主题色「拆」按钮 + 中文文案。
 */
export function RedPacketModal({
  open,
  amountYuan,
  remark,
  senderName,
  senderAvatarUrl,
  subcaption,
  onClose,
  onClaimIntent,
  onFlowComplete,
}: {
  open: boolean
  amountYuan: number
  remark: string
  senderAvatarUrl?: string
  senderName: string
  subcaption?: string
  onClose: () => void
  /** 用户点拆封瞬间回调（可先把气泡标成已领取，不必等仪式结束） */
  onClaimIntent?: () => void
  onFlowComplete: () => void | Promise<void>
}) {
  const [phase, setPhase] = useState<CeremonyPhase>('idle')
  const [zhLocale, setZhLocale] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const finishedRef = useRef(false)
  const flowRef = useRef(onFlowComplete)
  flowRef.current = onFlowComplete
  const claimIntentRef = useRef(onClaimIntent)
  claimIntentRef.current = onClaimIntent

  useLayoutEffect(() => {
    if (!open) return
    const el = rootRef.current
    if (!el) return
    setZhLocale(getComputedStyle(el).getPropertyValue('--wx-special-locale').trim() === 'zh')
  }, [open])

  useEffect(() => {
    if (!open) {
      setPhase('idle')
      finishedRef.current = false
    }
  }, [open])

  const runComplete = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    void Promise.resolve(flowRef.current()).catch(() => {})
  }, [])

  const startCeremony = useCallback(() => {
    if (phase !== 'idle' || finishedRef.current) return
    try {
      claimIntentRef.current?.()
    } catch {
      /* ignore */
    }
    setPhase('seal_spin')
  }, [phase])

  useEffect(() => {
    if (phase !== 'seal_spin') return
    const t = window.setTimeout(() => setPhase('reveal'), zhLocale ? 600 : 800)
    return () => window.clearTimeout(t)
  }, [phase, zhLocale])

  useEffect(() => {
    if (phase !== 'reveal') return
    const t = window.setTimeout(() => setPhase('fade_out'), zhLocale ? 800 : 720)
    return () => window.clearTimeout(t)
  }, [phase, zhLocale])

  useEffect(() => {
    if (phase !== 'fade_out') return
    const t = window.setTimeout(() => runComplete(), 420)
    return () => window.clearTimeout(t)
  }, [phase, runComplete])

  useEffect(() => {
    if (!open || phase === 'idle') return
    const t = window.setTimeout(() => runComplete(), 3200)
    return () => window.clearTimeout(t)
  }, [open, phase, runComplete])

  const amtLine = `¥ ${formatYuan(amountYuan)}`
  const wish = (remark.trim() || (zhLocale ? '恭喜发财，大吉大利' : 'Best Wishes'))
  const accentBorder = zhLocale
    ? 'color-mix(in srgb, var(--wx-special-claim-accent, #FF7EC8) 35%, transparent)'
    : 'rgba(212, 175, 55, 0.28)'

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={rootRef}
          key="rp-overlay"
          role="presentation"
          className="fixed inset-0 z-[210] flex items-center justify-center px-5 py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'fade_out' ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: phase === 'fade_out' ? 0.38 : 0.28 }}
          style={{
            background: zhLocale
              ? 'color-mix(in srgb, var(--wx-chat-room-bg, #f4f4f6) 88%, #fff)'
              : '#f4f4f6',
            paddingTop: 'max(16px, env(safe-area-inset-top, 0px))',
            paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && phase === 'idle') onClose()
          }}
        >
          <button
            type="button"
            aria-label="关闭"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-[18px] text-[#94a3b8] active:opacity-70"
            style={{ top: 'max(12px, env(safe-area-inset-top, 0px))' }}
            onClick={() => {
              if (phase === 'idle') onClose()
            }}
          >
            ×
          </button>

          <motion.div
            layout
            className="relative w-full max-w-[300px]"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{
              opacity: phase === 'fade_out' ? 0 : 1,
              y: phase === 'fade_out' ? -8 : 0,
              scale: phase === 'fade_out' ? 0.96 : 1,
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mb-5 text-center">
              <p
                className={
                  zhLocale
                    ? 'text-[12px] font-medium text-[color:var(--wx-text-muted,#64748B)]'
                    : 'text-[10px] font-semibold tracking-[0.26em] text-[#64748B]'
                }
              >
                {zhLocale ? '红包' : 'RED PACKET'}
              </p>
              <div className="mt-4 flex flex-col items-center gap-2">
                {senderAvatarUrl?.trim() ? (
                  <img
                    src={senderAvatarUrl.trim()}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                    style={{
                      border: `1px solid ${accentBorder}`,
                      boxShadow: '0 4px 14px rgba(15,23,42,0.06)',
                    }}
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-[15px] text-gray-400">
                    ?
                  </div>
                )}
                <p className="max-w-[260px] truncate text-[15px] font-medium text-[#1e293b]">
                  {zhLocale ? `${senderName} 给你发了一个红包` : senderName}
                </p>
              </div>
              <p
                className={`mx-auto mt-4 max-w-[260px] leading-relaxed ${
                  zhLocale ? 'text-[20px] font-semibold text-[#1e293b]' : 'text-[13px] text-[#64748B]'
                }`}
              >
                {wish}
              </p>
              {subcaption?.trim() ? (
                <p className="mx-auto mt-2 max-w-[260px] text-center text-[11px] leading-relaxed text-[#94a3b8]">
                  {subcaption.trim()}
                </p>
              ) : null}
            </div>

            <div
              className="relative mx-auto mt-2 w-[min(200px,52vw)] overflow-visible rounded-[18px] bg-gradient-to-b from-white via-white to-[#f8fafc]"
              style={{
                minHeight: 260,
                perspective: 1100,
                border: `1px solid ${accentBorder}`,
                boxShadow: zhLocale
                  ? '0 10px 40px color-mix(in srgb, var(--wx-special-claim-accent, #FF7EC8) 18%, transparent)'
                  : '0 10px 40px rgba(212,175,55,0.1)',
              }}
            >
              <div
                className="pointer-events-none absolute inset-x-3 top-2 h-px rounded-full opacity-70"
                style={{
                  background: zhLocale
                    ? 'linear-gradient(90deg, transparent, var(--wx-special-claim-accent, #FF7EC8), transparent)'
                    : `linear-gradient(90deg, transparent, ${PLATINUM}55, transparent)`,
                }}
              />

              <motion.div
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-10"
                initial={false}
                animate={{
                  opacity: phase === 'reveal' || phase === 'fade_out' ? 1 : 0,
                  y: phase === 'reveal' || phase === 'fade_out' ? 0 : 8,
                  scale: phase === 'reveal' || phase === 'fade_out' ? 1 : 0.96,
                }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#94a3b8]">
                  {zhLocale ? '金额' : 'AMOUNT'}
                </p>
                <p className="mt-2 text-[40px] font-bold tabular-nums tracking-tight text-[#1e293b]">
                  {amtLine}
                </p>
                {zhLocale ? (
                  <p className="mt-3 text-[13px] text-[color:var(--wx-text-muted,#94a3b8)]">已存入零钱</p>
                ) : null}
              </motion.div>

              <motion.div
                className="absolute inset-x-0 top-0 z-[1] rounded-t-[18px] bg-gradient-to-b from-white to-[#f1f5f9]"
                style={{
                  height: '52%',
                  transformOrigin: '50% 0%',
                  transformStyle: 'preserve-3d',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9)',
                  borderBottom: `1px solid ${accentBorder}`,
                }}
                initial={false}
                animate={{
                  rotateX: phase === 'reveal' || phase === 'fade_out' ? -118 : 0,
                }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              />

              <motion.div
                className="absolute inset-0 z-[2] flex items-center justify-center"
                style={{ perspective: 900 }}
                initial={false}
                animate={{
                  opacity: phase === 'idle' || phase === 'seal_spin' ? 1 : 0,
                  pointerEvents: phase === 'idle' || phase === 'seal_spin' ? 'auto' : 'none',
                }}
                transition={{ duration: 0.25 }}
              >
                <motion.div
                  animate={{ rotateY: phase === 'idle' ? 0 : 360 }}
                  transition={
                    phase === 'idle'
                      ? { duration: 0 }
                      : { duration: zhLocale ? 0.6 : 0.8, ease: [0.33, 0.9, 0.32, 1] }
                  }
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <ClaimSealButton disabled={phase !== 'idle'} onActivate={startCeremony} zh={zhLocale} />
                </motion.div>
              </motion.div>

              <p className="pointer-events-none absolute bottom-3 inset-x-0 text-center text-[10px] tracking-[0.18em] text-[#94a3b8]">
                {zhLocale ? '轻触拆开' : 'PLATINUM SEAL'}
              </p>
            </div>

            <p className="mt-4 text-center text-[10px] tracking-[0.16em] text-[#94a3b8]">
              {zhLocale ? '查看领取详情' : '轻触圆扣以启封'}
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
