/**
 * 活动期内开屏祝福弹窗（小红书风文案）+ 彩蛋开启/结束倒计时
 * 窗口：12/24 0:00 ～ 12/26 0:00；每次进桌面都会弹（对齐开屏动画）
 */

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { ChristmasSnowfall } from './ChristmasSnowfall'
import {
  formatChristmasCountdown,
  getChristmasGiftCountdown,
  markChristmasBlessingOfferedTodayForUser,
  type ChristmasGiftCountdown,
} from './christmasStorage'

const BLESSINGS_EVE = [
  '平安夜里，愿你被一盏暖灯轻轻接住。',
  '壁炉旁的橙子香，是冬天写给你的回信。',
  '雪落得很轻，像有人怕吵醒你的美梦。',
  '把这一年的碎碎念，都折进一条红丝带里。',
  '窗外有雪，窗内有你——便是今晚全部的浪漫。',
]

const BLESSINGS_DAY = [
  '圣诞快乐。愿你口袋里，总装着一点被偏爱的证据。',
  '礼物可以很小，心意可以很亮。',
  '愿你被拥抱、被记住，也被允许慢慢长大。',
  '今天的温柔，请你原封收下。',
  '铃响的时候，记得也对自己说一句：辛苦啦。',
]

function pickBlessing(d = new Date()): { kicker: string; line: string } {
  const day = d.getDate()
  const pool = day === 24 ? BLESSINGS_EVE : BLESSINGS_DAY
  const kicker = day === 24 ? '平安夜快乐' : '圣诞快乐'
  const idx = (d.getFullYear() * 37 + d.getMonth() * 13 + day) % pool.length
  return { kicker, line: pool[idx]! }
}

function CountdownRow(props: {
  label: string
  value: string
  doneLabel: string
  done: boolean
}) {
  const { label, value, doneLabel, done } = props
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-[14px] border px-3.5 py-2.5"
      style={{
        borderColor: 'rgba(201, 162, 39, 0.28)',
        background: 'rgba(255, 252, 246, 0.72)',
      }}
    >
      <span className="shrink-0 text-[11px] tracking-[0.14em] text-[#8a6a3a]/85">{label}</span>
      <span
        className="tabular-nums text-[13px] font-medium tracking-wide"
        style={{ color: done ? '#7a8f78' : '#1a2e24' }}
      >
        {done ? doneLabel : value}
      </span>
    </div>
  )
}

export function ChristmasBlessingModal(props: {
  open: boolean
  onClose: () => void
}) {
  const { open, onClose } = props
  const blessing = useMemo(() => pickBlessing(), [])
  const [clock, setClock] = useState<ChristmasGiftCountdown>(() => getChristmasGiftCountdown())

  useEffect(() => {
    if (!open) return
    markChristmasBlessingOfferedTodayForUser()
    setClock(getChristmasGiftCountdown())
    const t = window.setInterval(() => setClock(getChristmasGiftCountdown()), 1000)
    return () => window.clearInterval(t)
  }, [open])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[92] flex items-center justify-center px-5"
          style={{ background: 'rgba(6, 14, 10, 0.62)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <ChristmasSnowfall muted />
          <motion.div
            className="relative w-full max-w-[340px] overflow-hidden rounded-[22px]"
            style={{
              background:
                'linear-gradient(165deg, #fffaf1 0%, #f3e8d4 48%, #efe0c8 100%)',
              boxShadow:
                '0 24px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.7)',
              border: '1px solid rgba(201, 162, 39, 0.35)',
            }}
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            {/* 顶饰 */}
            <div
              className="relative px-5 pb-3 pt-5 text-center"
              style={{
                background:
                  'linear-gradient(180deg, rgba(30, 74, 53, 0.92) 0%, rgba(14, 42, 30, 0.88) 100%)',
              }}
            >
              <p className="text-[10px] tracking-[0.42em] text-[#e8d5a3]/75">WINTER LETTER</p>
              <h2
                className="mt-2 text-[22px] font-medium tracking-[0.12em] text-[#f8f1e4]"
                style={{
                  fontFamily: '"Songti SC", "STSong", "SimSun", "Noto Serif SC", serif',
                }}
              >
                {blessing.kicker}
              </h2>
              <div className="mx-auto mt-3 h-px w-16 bg-[#c9a227]/55" />
            </div>

            <div className="relative px-5 pb-5 pt-4">
              <p
                className="text-center text-[15px] leading-[1.9] tracking-[0.04em] text-[#2a342c]"
                style={{
                  fontFamily: '"Songti SC", "STSong", "SimSun", "Noto Serif SC", serif',
                }}
              >
                {blessing.line}
              </p>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-[#8a7a5e]/85">
                愿你今晚被温柔记得，也被认真偏爱。
              </p>

              <div className="mt-4 space-y-2">
                <p className="text-[10px] tracking-[0.28em] text-[#9a8060]/70">圣诞彩蛋计时</p>
                <CountdownRow
                  label="距离开启"
                  value={formatChristmasCountdown(clock.toStartMs)}
                  doneLabel="已开启"
                  done={clock.started}
                />
                <CountdownRow
                  label="距离结束"
                  value={formatChristmasCountdown(clock.toEndMs)}
                  doneLabel="已结束"
                  done={clock.ended}
                />
                <p className="pt-0.5 text-[10px] leading-relaxed text-[#9a8060]/70">
                  生效：12/24 18:00 — 12/25 24:00（本地时间）
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-5 w-full rounded-full py-3 text-[13px] font-medium tracking-[0.18em] text-[#0c1a14]"
                style={{
                  background: 'linear-gradient(180deg, #d4b44a, #c9a227)',
                  boxShadow: '0 8px 20px rgba(201, 162, 39, 0.35)',
                }}
              >
                收下这份祝福
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
