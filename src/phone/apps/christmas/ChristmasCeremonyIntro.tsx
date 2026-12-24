/**
 * 圣诞开篇：窗框构图 · 落雪 · 壁炉暖光（独立于七夕居中叠字）
 */

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'

const BEATS = [
  { kicker: '雪', text: '落得很轻，像不愿惊动整座夜。', delay: 0.4 },
  { kicker: '灯', text: '窗内留着一盏未熄的暖，桌角有尚未拆开的沉默。', delay: 2.35 },
  { kicker: '信', text: '十二月的尽头，有人把冬天写给你。', delay: 4.3 },
]

export function ChristmasCeremonyIntro(props: {
  open: boolean
  onFinished: () => void
  onSkip: () => void
}) {
  const { open, onFinished, onSkip } = props

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => onFinished(), 7600)
    return () => window.clearTimeout(t)
  }, [open, onFinished])

  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        className="absolute inset-0 z-20 overflow-hidden"
        style={{
          background: '#06110c',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.65 }}
      >
        {/* 落雪层 */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 42 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                width: 1.5 + (i % 5),
                height: 1.5 + (i % 5),
                left: `${(i * 23 + 7) % 100}%`,
                top: -10,
                background: i % 3 === 0 ? '#f7f3ea' : '#d8e4dc',
                opacity: 0.2 + (i % 6) * 0.08,
              }}
              animate={{ y: ['0vh', '115vh'], x: [0, ((i % 7) - 3) * 14] }}
              transition={{
                duration: 6.5 + (i % 7) * 0.9,
                repeat: Infinity,
                delay: (i % 11) * 0.28,
                ease: 'linear',
              }}
            />
          ))}
        </div>

        {/* 窗框：上缘与两侧内凹 */}
        <div
          className="pointer-events-none absolute inset-x-5 top-[max(18px,env(safe-area-inset-top))] bottom-[38%] rounded-t-[6px]"
          style={{
            border: '2px solid rgba(180, 150, 70, 0.35)',
            borderBottom: 'none',
            boxShadow: 'inset 0 0 60px rgba(201, 162, 39, 0.08)',
            background:
              'linear-gradient(180deg, rgba(18, 48, 34, 0.55) 0%, rgba(8, 22, 16, 0.15) 100%)',
          }}
        >
          {/* 窗棂十字 */}
          <div
            className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2"
            style={{ background: 'rgba(180, 150, 70, 0.28)' }}
          />
          <div
            className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2"
            style={{ background: 'rgba(180, 150, 70, 0.28)' }}
          />
          {/* 窗内暖光 */}
          <motion.div
            className="absolute inset-[12%]"
            style={{
              background:
                'radial-gradient(ellipse at 50% 70%, rgba(232, 196, 120, 0.28) 0%, transparent 65%)',
            }}
            animate={{ opacity: [0.45, 0.9, 0.5] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* 窗台木纹条 */}
        <div
          className="pointer-events-none absolute left-4 right-4"
          style={{
            top: '62%',
            height: 10,
            background: 'linear-gradient(90deg, #1a3326, #2a4a38 40%, #1a3326)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          }}
        />

        {/* 右侧松枝剪影（非居中） */}
        <svg
          className="pointer-events-none absolute -right-6 bottom-[28%] h-[42%] w-[48%] opacity-50"
          viewBox="0 0 200 260"
          fill="none"
          aria-hidden
        >
          <path
            d="M100 8 L168 78 H140 L185 130 H150 L198 190 H120 V252 H80 V190 H2 L50 130 H15 L60 78 H32 Z"
            fill="#0c2418"
            stroke="#1e4a35"
            strokeWidth="2"
          />
          <circle cx="118" cy="92" r="4" fill="#c9a227" opacity="0.7" />
          <circle cx="78" cy="128" r="3.5" fill="#b83a3a" opacity="0.65" />
          <circle cx="132" cy="168" r="4" fill="#c9a227" opacity="0.55" />
        </svg>

        {/* 文案：贴左下，逐条滑入（非居中叠字） */}
        <div className="absolute bottom-[max(72px,env(safe-area-inset-bottom))] left-0 right-0 px-7">
          <motion.p
            className="mb-6 text-[10px] tracking-[0.42em] text-[#c9a227]/55"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12, duration: 0.85 }}
          >
            十二月 · 未拆的夜
          </motion.p>
          <div className="flex flex-col gap-6">
            {BEATS.map((beat) => (
              <motion.div
                key={beat.kicker}
                className="max-w-[90%]"
                initial={{ opacity: 0, x: -22 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: beat.delay, duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mb-1.5 text-[10px] tracking-[0.48em] text-[#8aab90]/55">{beat.kicker}</p>
                <p
                  className="text-[15px] leading-[1.85] tracking-[0.04em] text-[#e8eee8]"
                  style={{
                    fontFamily: '"Songti SC", "STSong", "SimSun", "Noto Serif SC", serif',
                  }}
                >
                  {beat.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onSkip}
          className="absolute bottom-[max(18px,env(safe-area-inset-bottom))] right-6 text-[11px] tracking-[0.36em] text-[#9aaa90]/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.6 }}
        >
          略过
        </motion.button>
      </motion.div>
    </AnimatePresence>
  )
}
