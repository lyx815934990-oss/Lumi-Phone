/**
 * 读完主信后：过渡文案 → 逐次点礼盒弹礼物 → 点信封读礼物心思信
 */

import { AnimatePresence, motion } from 'framer-motion'
import {
  CHRISTMAS_GIFT_ENVELOPE,
  type ChristmasPhysicalGift,
} from './christmasPhysicalGifts'

export type ChristmasPhysicalGiftsStageMode = 'intro' | 'reveal'

export function ChristmasPhysicalGiftsStage(props: {
  mode: ChristmasPhysicalGiftsStageMode
  charName: string
  /** 本轮已选礼物（通常 5 件） */
  gifts: readonly ChristmasPhysicalGift[]
  revealedCount: number
  activeGift: ChristmasPhysicalGift | null
  allRevealed: boolean
  onContinueFromIntro: () => void
  onTapGiftBox: () => void
  onDismissActiveGift: () => void
  onOpenEnvelope: () => void
}) {
  const {
    mode,
    charName,
    gifts,
    revealedCount,
    activeGift,
    allRevealed,
    onContinueFromIntro,
    onTapGiftBox,
    onDismissActiveGift,
    onOpenEnvelope,
  } = props

  const total = Math.max(1, gifts.length)
  const activeGiftOrdinal =
    activeGift != null
      ? Math.max(
          1,
          gifts.findIndex((g) => g.id === activeGift.id) + 1,
        )
      : Math.min(revealedCount + 1, total)

  if (mode === 'intro') {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-2">
        <motion.div
          className="w-full max-w-[340px] rounded-[20px] border border-[#c9a227]/30 px-5 py-6 text-center"
          style={{
            background: 'rgba(15, 36, 28, 0.92)',
            boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
          }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <p className="text-[10px] tracking-[0.36em] text-[#8aab90]/80">ONE MORE THING</p>
          <h2 className="mt-3 text-[17px] font-medium tracking-[0.08em] text-[#f3ecdb]">
            TA 还为你准备了一些小礼物
          </h2>
          <p className="mt-3 text-[13px] leading-relaxed text-[#b8a878]/85">
            信先到了你手里。桌角那只小礼盒里，{charName} 又悄悄塞了几样东西——
            <br />
            一共 {total} 件，想一件一件交给你。
          </p>
          <button
            type="button"
            onClick={onContinueFromIntro}
            className="mt-5 w-full rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium tracking-[0.14em] text-[#0c1a14]"
          >
            看看是什么
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center">
      <p className="mb-5 max-w-[320px] text-center text-[13px] leading-relaxed text-[#d4c49a]/85">
        {allRevealed
          ? '小礼物都在你面前了。轻触信封，读一读这些心思。'
          : revealedCount === 0
            ? `${charName} 把小礼盒推到你手边。轻触一次，揭开一件。`
            : `已收下 ${revealedCount}/${total}。再点礼盒，继续。`}
      </p>

      {!allRevealed ? (
        <button
          type="button"
          onClick={onTapGiftBox}
          className="relative flex h-[200px] w-[200px] items-center justify-center"
          aria-label={`打开下一件礼物（${revealedCount + 1}/${total}）`}
        >
          <motion.div
            className="absolute inset-[18%] rounded-[18px]"
            style={{
              background: 'linear-gradient(160deg, #8b1e1e 0%, #5c1212 55%, #3d0e0e 100%)',
              boxShadow: '0 18px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,220,140,0.25)',
            }}
            whileTap={{ scale: 0.96 }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute left-[18%] right-[18%] top-[22%] h-[38%] rounded-t-[14px]"
            style={{
              background: 'linear-gradient(180deg, #a82828 0%, #7a1818 100%)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.25)',
            }}
          />
          <span
            className="absolute left-1/2 top-[38%] h-[44%] w-[14px] -translate-x-1/2"
            style={{ background: 'linear-gradient(180deg, #e8d5a3, #c9a227)' }}
          />
          <span
            className="absolute left-[22%] right-[22%] top-[48%] h-[12px]"
            style={{ background: 'linear-gradient(90deg, #e8d5a3, #c9a227, #e8d5a3)' }}
          />
          <span className="relative z-[1] mt-16 text-[11px] tracking-[0.28em] text-[#f3ecdb]/90">
            {revealedCount}/{total}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenEnvelope}
          className="relative flex w-[240px] flex-col items-center gap-3"
          aria-label="打开礼物心思信封"
        >
          <motion.img
            src={CHRISTMAS_GIFT_ENVELOPE.imageUrl}
            alt=""
            className="h-[180px] w-auto max-w-full object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.45)]"
            animate={{ y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            draggable={false}
          />
          <span className="text-[12px] tracking-[0.2em] text-[#e8d5a3]">
            {CHRISTMAS_GIFT_ENVELOPE.caption}
          </span>
        </button>
      )}

      {revealedCount > 0 ? (
        <ul className="mt-6 flex max-w-[320px] flex-wrap justify-center gap-2">
          {gifts.slice(0, revealedCount).map((g) => (
            <li
              key={g.id}
              className="size-12 overflow-hidden rounded-[10px] border border-[#c9a227]/35 bg-[#0c1a14]/80"
              title={g.name}
            >
              <img src={g.imageUrl} alt="" className="size-full object-cover" draggable={false} />
            </li>
          ))}
        </ul>
      ) : null}

      <AnimatePresence>
        {activeGift ? (
          <motion.div
            className="absolute inset-0 z-[24] flex items-center justify-center bg-black/60 px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onDismissActiveGift}
          >
            <motion.div
              className="w-full max-w-[320px] rounded-[20px] border border-[#c9a227]/35 px-4 pb-4 pt-5 text-center"
              style={{
                background: 'rgba(12, 28, 20, 0.97)',
                boxShadow: '0 20px 56px rgba(0,0,0,0.5)',
              }}
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-[10px] tracking-[0.32em] text-[#8aab90]/80">
                GIFT {String(activeGiftOrdinal).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </p>
              <img
                src={activeGift.imageUrl}
                alt=""
                className="mx-auto mt-3 max-h-[210px] w-auto max-w-full object-contain"
                draggable={false}
              />
              <h3 className="mt-3 text-[16px] tracking-[0.1em] text-[#f3ecdb]">{activeGift.name}</h3>
              <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/85">{activeGift.caption}</p>
              <button
                type="button"
                onClick={onDismissActiveGift}
                className="mt-4 w-full rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14]"
              >
                {activeGiftOrdinal >= total ? '好，收下了' : '收下，继续'}
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
