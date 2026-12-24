/**
 * 圣诞小礼物展馆：玻璃柜陈列，点击放大预览；可保存单件展品图到相册流程
 */

import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import {
  CHRISTMAS_GIFT_ENVELOPE,
  type ChristmasPhysicalGift,
} from './christmasPhysicalGifts'

export type ChristmasMuseumExhibit =
  | { kind: 'gift'; gift: ChristmasPhysicalGift }
  | { kind: 'envelope' }

function exhibitKey(ex: ChristmasMuseumExhibit): string {
  return ex.kind === 'gift' ? ex.gift.id : 'envelope'
}

function exhibitTitle(ex: ChristmasMuseumExhibit): string {
  return ex.kind === 'gift' ? ex.gift.name : CHRISTMAS_GIFT_ENVELOPE.name
}

function exhibitCaption(ex: ChristmasMuseumExhibit): string {
  return ex.kind === 'gift' ? ex.gift.caption : CHRISTMAS_GIFT_ENVELOPE.caption
}

function exhibitImage(ex: ChristmasMuseumExhibit): string {
  return ex.kind === 'gift' ? ex.gift.imageUrl : CHRISTMAS_GIFT_ENVELOPE.imageUrl
}

export function ChristmasGiftMuseum(props: {
  charName: string
  /** 本轮已选/已收下的礼物（通常 5 件） */
  gifts: readonly ChristmasPhysicalGift[]
  onOpenGiftLetter?: () => void
  onSaveExhibitImage?: (imageUrl: string, title: string) => void
  savingExhibit?: boolean
}) {
  const { charName, gifts, onOpenGiftLetter, onSaveExhibitImage, savingExhibit } = props
  const [focus, setFocus] = useState<ChristmasMuseumExhibit | null>(null)

  const exhibits: ChristmasMuseumExhibit[] = [
    ...gifts.map((gift) => ({ kind: 'gift' as const, gift })),
    { kind: 'envelope' },
  ]

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="mb-3 shrink-0 text-center">
        <p className="text-[10px] tracking-[0.36em] text-[#8aab90]/80">WINTER GALLERY</p>
        <h2 className="mt-1.5 text-[16px] font-medium tracking-[0.1em] text-[#eef3ec]">
          {charName} 的圣诞展柜
        </h2>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#a8c0b0]/75">
          已收下的小心意都安置在这里。点开展品细看，可保存单件图片。
        </p>
      </div>

      <ul className="grid min-h-0 flex-1 grid-cols-2 content-start gap-3 overflow-y-auto overscroll-contain pb-4">
        {exhibits.map((ex, idx) => {
          const title = exhibitTitle(ex)
          const img = exhibitImage(ex)
          const no = String(idx + 1).padStart(2, '0')
          return (
            <li key={exhibitKey(ex)}>
              <button
                type="button"
                onClick={() => setFocus(ex)}
                className="group relative flex w-full flex-col overflow-hidden rounded-[14px] border text-center"
                style={{
                  borderColor: 'rgba(201, 162, 39, 0.32)',
                  background:
                    'linear-gradient(165deg, rgba(24, 52, 38, 0.95) 0%, rgba(8, 20, 14, 0.92) 100%)',
                  boxShadow:
                    '0 12px 28px rgba(0,0,0,0.35), inset 0 1px 0 rgba(232, 213, 163, 0.12)',
                }}
              >
                {/* 柜灯 */}
                <span
                  className="pointer-events-none absolute inset-x-3 top-0 h-8 opacity-70"
                  style={{
                    background:
                      'radial-gradient(ellipse 80% 100% at 50% 0%, rgba(232,213,163,0.35), transparent 70%)',
                  }}
                  aria-hidden
                />
                <div className="relative z-[1] flex items-center justify-between px-2.5 pt-2">
                  <span className="text-[9px] tracking-[0.22em] text-[#c9a227]/80">No.{no}</span>
                  <span className="text-[9px] tracking-wide text-[#8aab90]/70">展品</span>
                </div>
                <div className="relative z-[1] mx-2.5 mt-1 flex h-[112px] items-center justify-center rounded-[10px] border border-white/10 bg-[#06110c]/55">
                  <img
                    src={img}
                    alt=""
                    className="max-h-[100px] max-w-[92%] object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)] transition duration-300 group-active:scale-[0.97]"
                    draggable={false}
                  />
                  {/* 玻璃高光 */}
                  <span
                    className="pointer-events-none absolute inset-0 rounded-[10px]"
                    style={{
                      background:
                        'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, transparent 38%, transparent 62%, rgba(255,255,255,0.05) 100%)',
                    }}
                    aria-hidden
                  />
                </div>
                <div className="relative z-[1] px-2.5 pb-3 pt-2 text-center">
                  <p className="truncate text-[13px] text-[#f3ecdb]">{title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-[#b8a878]/75">
                    {exhibitCaption(ex)}
                  </p>
                </div>
              </button>
            </li>
          )
        })}
      </ul>

      <AnimatePresence>
        {focus ? (
          <motion.div
            className="absolute inset-0 z-[24] flex items-center justify-center bg-black/65 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFocus(null)}
          >
            <motion.div
              className="w-full max-w-[340px] overflow-hidden rounded-[20px] border border-[#c9a227]/35"
              style={{
                background: 'rgba(10, 24, 18, 0.97)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
              }}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="relative flex h-[240px] items-center justify-center"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 60% at 50% 30%, rgba(201,162,39,0.18), transparent 65%), #071410',
                }}
              >
                <img
                  src={exhibitImage(focus)}
                  alt=""
                  className="max-h-[220px] max-w-[92%] object-contain"
                  draggable={false}
                />
                <span
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, transparent 40%)',
                  }}
                  aria-hidden
                />
              </div>
              <div className="px-4 pb-4 pt-3 text-center">
                <p className="text-[10px] tracking-[0.28em] text-[#8aab90]/80">EXHIBIT</p>
                <h3 className="mt-1 text-[17px] tracking-[0.08em] text-[#f3ecdb]">
                  {exhibitTitle(focus)}
                </h3>
                <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/85">
                  {exhibitCaption(focus)}
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {focus.kind === 'envelope' && onOpenGiftLetter ? (
                    <button
                      type="button"
                      onClick={onOpenGiftLetter}
                      className="w-full rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14]"
                    >
                      阅读礼物心思信
                    </button>
                  ) : null}
                  {onSaveExhibitImage ? (
                    <button
                      type="button"
                      disabled={savingExhibit}
                      onClick={() =>
                        onSaveExhibitImage(exhibitImage(focus), exhibitTitle(focus))
                      }
                      className="w-full rounded-full border border-[#c9a227]/40 bg-[#c9a227]/12 py-2.5 text-[13px] text-[#e8d5a3] disabled:opacity-45"
                    >
                      {savingExhibit ? '准备中…' : '保存展品图到相册'}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setFocus(null)}
                    className="w-full rounded-full border border-white/15 py-2.5 text-[13px] text-[#d4c49a]/70"
                  >
                    关闭
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export function ChristmasGiftArchiveNav(props: {
  tab: 'main' | 'museum' | 'giftThoughts' | 'theater'
  hasGiftLetter: boolean
  /** 是否已有小剧场正文（未生成时导航仍显示「圣诞小剧场」） */
  hasTheater: boolean
  onChange: (tab: 'main' | 'museum' | 'giftThoughts' | 'theater') => void
  /** 「先不了」后高亮「圣诞小剧场」入口 */
  highlightTheater?: boolean
  onDismissTheaterHighlight?: () => void
}) {
  const {
    tab,
    hasGiftLetter,
    hasTheater,
    onChange,
    highlightTheater = false,
    onDismissTheaterHighlight,
  } = props
  const items: Array<{
    id: 'main' | 'museum' | 'giftThoughts' | 'theater'
    label: string
    hidden?: boolean
  }> = [
    { id: 'main', label: '节日手信' },
    { id: 'museum', label: '礼物展馆' },
    { id: 'giftThoughts', label: '礼物心思', hidden: !hasGiftLetter },
    { id: 'theater', label: '圣诞小剧场' },
  ]
  return (
    <div className="relative mb-3 shrink-0">
      <nav
        className="flex gap-0.5 rounded-full border border-[#c9a227]/28 p-1"
        style={{ background: 'rgba(12, 28, 20, 0.88)' }}
        aria-label="圣诞纪念馆导航"
      >
        {items
          .filter((it) => !it.hidden)
          .map((it) => {
            const active = tab === it.id
            const pendingTheater = it.id === 'theater' && !hasTheater
            const glowTheater = it.id === 'theater' && highlightTheater
            return (
              <button
                key={it.id}
                type="button"
                data-christmas-nav={it.id}
                onClick={() => {
                  if (it.id === 'theater') onDismissTheaterHighlight?.()
                  onChange(it.id)
                }}
                className={[
                  'relative min-w-0 flex-1 rounded-full px-0.5 py-2 text-[11px] leading-tight tracking-wide transition',
                  glowTheater ? 'z-[2] christmas-theater-nav-pulse' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={
                  active
                    ? {
                        background: 'linear-gradient(180deg, #d4b44a, #c9a227)',
                        color: '#0c1a14',
                        fontWeight: 600,
                      }
                    : glowTheater
                      ? {
                          background: 'linear-gradient(180deg, rgba(212,180,74,0.55), rgba(201,162,39,0.42))',
                          color: '#f3ecdb',
                          fontWeight: 700,
                          boxShadow:
                            '0 0 0 2px rgba(232, 213, 163, 0.95), 0 0 18px rgba(201, 162, 39, 0.65)',
                        }
                      : {
                          color: pendingTheater
                            ? 'rgba(232, 213, 163, 0.92)'
                            : 'rgba(212, 196, 154, 0.72)',
                        }
                }
              >
                {it.label}
              </button>
            )
          })}
      </nav>

      {highlightTheater ? (
        <div
          className="pointer-events-auto absolute right-0 top-[calc(100%+8px)] z-[6] w-[min(100%,240px)] rounded-[12px] border border-[#c9a227]/45 px-3 py-2.5"
          style={{
            background: 'rgba(15, 36, 28, 0.97)',
            boxShadow: '0 12px 28px rgba(0,0,0,0.4)',
          }}
          role="status"
        >
          <span
            className="absolute -top-1.5 right-8 size-3 rotate-45 border-l border-t border-[#c9a227]/45"
            style={{ background: 'rgba(15, 36, 28, 0.97)' }}
            aria-hidden
          />
          <p className="text-[11px] leading-relaxed text-[#e8d5a3]">
            想看小剧场时，点顶部导航里高亮的
            <span className="mx-0.5 font-semibold text-[#f3ecdb]">「圣诞小剧场」</span>
            即可进入。
          </p>
          <button
            type="button"
            onClick={() => onDismissTheaterHighlight?.()}
            className="mt-2 w-full rounded-full border border-white/12 py-1.5 text-[11px] text-[#d4c49a]/75"
          >
            知道了
          </button>
        </div>
      ) : null}

      <style>{`
        @keyframes christmas-theater-nav-pulse {
          0%, 100% { transform: scale(1); filter: brightness(1); }
          50% { transform: scale(1.04); filter: brightness(1.12); }
        }
        .christmas-theater-nav-pulse {
          animation: christmas-theater-nav-pulse 1.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
