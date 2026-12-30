import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { ChevronDown, ChevronLeft, ChevronRight, MapPin, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Pressable } from '../../components/Pressable'
import { useCustomization } from '../../CustomizationContext'
import { FeatureEntryGuide } from './FeatureEntryGuide'
import {
  getHistoricalEvolutionRecords,
  getLatestEvolutionRecord,
  type UpdateCategory,
  type UpdateDetail,
  type VersionRecord,
} from './evolutionLogData'

const PAPER = '#FBFAF6'
const CREAM = '#F3EFE6'
const INK = '#1B1B1B'
const VERMILLION = '#D6402B'
const RULE = 'rgba(27,27,27,0.18)'

const SERIF =
  '"Songti SC", "Noto Serif SC", "Songti TC", "STSong", "SimSun", "Times New Roman", serif'
const MONO =
  'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'

const SPRING = { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const }

const categoryContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
  },
}

const categoryItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: SPRING },
}

const moduleCard: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: SPRING },
}

const CATEGORY_META: Record<
  UpdateCategory['type'],
  {
    label: string
    en: string
    index: string
    ink: string
    wash: string
  }
> = {
  feature: {
    label: '新增',
    en: 'NEW',
    index: '01',
    ink: VERMILLION,
    wash: 'rgba(214,64,43,0.08)',
  },
  optimization: {
    label: '优化',
    en: 'OPT',
    index: '02',
    ink: INK,
    wash: 'rgba(27,27,27,0.05)',
  },
  fix: {
    label: '修复',
    en: 'FIX',
    index: '03',
    ink: '#5C5C5C',
    wash: 'rgba(92,92,92,0.08)',
  },
}

function padIndex(i: number): string {
  return String(i + 1).padStart(2, '0')
}

function countCategoryItems(cat: UpdateCategory): number {
  return cat.modules.reduce((n, m) => n + m.items.length, 0)
}

function countRecordItems(record: VersionRecord): number {
  return record.categories.reduce((n, cat) => n + countCategoryItems(cat), 0)
}

function splitHighlights(title: string): string[] {
  return String(title ?? '')
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function splitModuleTitle(title: string): { category: string; feature: string } {
  const parts = String(title ?? '')
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    return { category: parts[0]!, feature: parts.slice(1).join(' · ') }
  }
  return { category: '', feature: String(title ?? '').trim() }
}

function volLabel(version: string): string {
  const m = /v?\s*([\d.]+)/i.exec(version)
  return m ? `VOL. ${m[1]}` : `VOL. ${version}`
}

/** 报刊装饰分隔：细线 + 菱形 */
function OrnamentRule({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-1" aria-hidden>
      <span className="h-px flex-1 bg-[rgba(27,27,27,0.22)]" />
      <span className="flex items-center gap-1.5 text-[#D6402B]">
        <span className="size-1 rotate-45 bg-current" />
        {label ? (
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1B1B1B]/4"
            style={{ fontFamily: MONO }}
          >
            {label}
          </span>
        ) : (
          <span className="size-1.5 rotate-45 border border-current" />
        )}
        <span className="size-1 rotate-45 bg-current" />
      </span>
      <span className="h-px flex-1 bg-[rgba(27,27,27,0.22)]" />
    </div>
  )
}

/** 报头角花 */
function CornerFlourishes() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-8" aria-hidden>
      <svg className="absolute left-0 top-0 size-7 text-[#1B1B1B]/25" viewBox="0 0 28 28" fill="none">
        <path d="M1 27V8C1 3.5 3.5 1 8 1h19" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 27V12c0-3 1.5-5 5-5h18" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
      </svg>
      <svg className="absolute right-0 top-0 size-7 text-[#1B1B1B]/25" viewBox="0 0 28 28" fill="none">
        <path d="M27 27V8C27 3.5 24.5 1 20 1H1" stroke="currentColor" strokeWidth="1.2" />
        <path d="M23 27V12c0-3-1.5-5-5-5H0" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
      </svg>
    </div>
  )
}

/** 朱红刊章 */
function IssueStamp({ text, reduceMotion }: { text: string; reduceMotion: boolean | null }) {
  return (
    <motion.div
      className="pointer-events-none absolute -right-1 top-2 z-[1] flex size-[72px] items-center justify-center"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.7, rotate: -18 }}
      animate={{ opacity: 1, scale: 1, rotate: -14 }}
      transition={reduceMotion ? { duration: 0 } : { delay: 0.25, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden
    >
      <div
        className="flex size-[68px] items-center justify-center rounded-full border-[2.5px] border-[#D6402B]/75 bg-[#D6402B]/[0.06]"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(214,64,43,0.25)' }}
      >
        <div className="flex size-[56px] items-center justify-center rounded-full border border-dashed border-[#D6402B]/55">
          <span
            className="whitespace-pre-line text-center text-[11px] font-bold leading-tight tracking-[0.08em] text-[#D6402B]"
            style={{ fontFamily: SERIF }}
          >
            {text}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="min-w-0 flex-1 rounded-[4px] border px-2.5 py-2 text-center"
      style={{
        borderColor: RULE,
        background: `linear-gradient(180deg, #FFFEFA 0%, ${CREAM} 100%)`,
      }}
    >
      <p className="font-mono text-[15px] font-semibold tabular-nums text-[#1B1B1B]" style={{ fontFamily: MONO }}>
        {value}
      </p>
      <p className="mt-0.5 text-[11px] tracking-wide text-[#1B1B1B]/45">{label}</p>
    </div>
  )
}

function DetailRow({ item, index }: { item: UpdateDetail; index: number }) {
  return (
    <div className="mb-3.5 flex items-start gap-3 last:mb-0">
      <span
        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums"
        style={{
          fontFamily: MONO,
          borderColor: 'rgba(214,64,43,0.35)',
          color: VERMILLION,
          background: 'rgba(214,64,43,0.06)',
        }}
      >
        {padIndex(index)}
      </span>
      <p className="min-w-0 flex-1 text-[14px] leading-[1.75] text-[#1B1B1B]/78">
        {item.highlight ? (
          <>
            <span className="font-semibold text-[#1B1B1B]">{item.highlight}</span>
            <span className="inline-block w-1" aria-hidden />
            <span>{item.text}</span>
          </>
        ) : (
          item.text
        )}
      </p>
    </div>
  )
}

function CategorySection({
  cat,
  defaultOpen,
  reduceMotion,
}: {
  cat: UpdateCategory
  defaultOpen: boolean
  reduceMotion: boolean | null
}) {
  const [open, setOpen] = useState(defaultOpen)
  const meta = CATEGORY_META[cat.type]
  const itemCount = countCategoryItems(cat)
  const moduleCount = cat.modules.length
  const isFeature = cat.type === 'feature'

  return (
    <motion.section variants={categoryItem} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex min-h-12 w-full items-center gap-3 overflow-hidden rounded-[6px] px-3.5 py-3.5 text-left transition active:opacity-90"
        style={{
          background: isFeature
            ? `linear-gradient(135deg, #1B1B1B 0%, #2A2422 55%, #3A1F1A 100%)`
            : `linear-gradient(180deg, #FFFEFA 0%, ${CREAM} 100%)`,
          border: isFeature ? 'none' : `1px solid ${RULE}`,
          boxShadow: isFeature
            ? '0 10px 28px rgba(27,27,27,0.18)'
            : '0 2px 0 rgba(27,27,27,0.04)',
        }}
        aria-expanded={open}
      >
        {/* 纹理点 */}
        <span
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(currentColor 0.6px, transparent 0.6px)',
            backgroundSize: '5px 5px',
            color: isFeature ? '#fff' : INK,
          }}
          aria-hidden
        />
        <span
          className="relative h-10 w-1 shrink-0 rounded-full"
          style={{ backgroundColor: isFeature ? '#fff' : meta.ink }}
          aria-hidden
        />
        <div className="relative min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-[11px] tabular-nums tracking-[0.18em]"
              style={{
                fontFamily: MONO,
                color: isFeature ? 'rgba(255,255,255,0.45)' : 'rgba(27,27,27,0.4)',
              }}
            >
              {meta.index}
            </span>
            <span
              className="rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em]"
              style={{
                fontFamily: MONO,
                background: isFeature ? 'rgba(255,255,255,0.14)' : meta.wash,
                color: isFeature ? '#fff' : meta.ink,
              }}
            >
              {meta.en}
            </span>
          </div>
          <h3
            className="mt-0.5 text-[22px] font-bold tracking-[0.1em]"
            style={{ fontFamily: SERIF, color: isFeature ? '#fff' : meta.ink }}
          >
            {meta.label}
          </h3>
          <p
            className="mt-0.5 text-[12px]"
            style={{ color: isFeature ? 'rgba(255,255,255,0.5)' : 'rgba(27,27,27,0.45)' }}
          >
            {moduleCount} 个模块 · {itemCount} 条
            {open ? '' : ' · 点此展开'}
          </p>
        </div>
        <span
          className={`relative flex size-9 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          style={{
            background: isFeature ? 'rgba(255,255,255,0.12)' : 'rgba(27,27,27,0.06)',
            color: isFeature ? '#fff' : INK,
          }}
        >
          <ChevronDown className="size-4" strokeWidth={1.75} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="relative space-y-3 pb-1 pt-4 pl-3">
              {/* 左侧脊线 */}
              <span
                className="absolute bottom-2 left-[5px] top-4 w-px"
                style={{ background: `linear-gradient(180deg, ${meta.ink}, transparent)` }}
                aria-hidden
              />
              {cat.modules.map((mod, mi) => {
                const { category, feature } = splitModuleTitle(mod.moduleName)
                return (
                  <motion.article
                    key={`${mod.moduleName}-${mi}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { ...SPRING, delay: mi * 0.035 }
                    }
                    className="relative ml-3 overflow-hidden rounded-[8px] border"
                    style={{
                      borderColor: RULE,
                      background: `linear-gradient(165deg, #FFFEFA 0%, ${CREAM} 120%)`,
                      boxShadow: '0 6px 20px rgba(27,27,27,0.04)',
                    }}
                  >
                    {/* 折角 */}
                    <span
                      className="pointer-events-none absolute right-0 top-0 size-7"
                      style={{
                        background: `linear-gradient(225deg, ${CREAM} 50%, transparent 50%)`,
                        borderLeft: `1px solid ${RULE}`,
                        borderBottom: `1px solid ${RULE}`,
                      }}
                      aria-hidden
                    />
                    <div
                      className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full"
                      style={{ backgroundColor: meta.ink }}
                      aria-hidden
                    />
                    <div className="px-4 py-4 pl-5">
                      <div className="flex flex-wrap items-center gap-2">
                        {category ? (
                          <span
                            className="rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold tracking-[0.06em]"
                            style={{ color: VERMILLION, background: 'rgba(214,64,43,0.1)' }}
                          >
                            {category}
                          </span>
                        ) : null}
                        <span
                          className="rounded-[3px] border px-1.5 py-0.5 text-[11px] font-semibold"
                          style={{ borderColor: RULE, color: meta.ink }}
                        >
                          {meta.label}
                        </span>
                        <span
                          className="ml-auto font-mono text-[11px] tabular-nums text-[#1B1B1B]/3"
                          style={{ fontFamily: MONO }}
                        >
                          §{padIndex(mi)}
                        </span>
                      </div>
                      <h3
                        className="mt-1.5 text-[17px] font-bold leading-snug tracking-wide text-[#1B1B1B]"
                        style={{ fontFamily: SERIF }}
                      >
                        {feature || mod.moduleName}
                      </h3>
                      {mod.entryPath ? (
                        <p
                          className="mt-2 flex items-start gap-1.5 rounded-[4px] border border-dashed px-2.5 py-2 text-[12px] leading-relaxed text-[#1B1B1B]/55"
                          style={{ borderColor: RULE, background: 'rgba(255,255,255,0.55)' }}
                        >
                          <MapPin
                            className="mt-0.5 size-3.5 shrink-0 text-[#D6402B]"
                            strokeWidth={1.75}
                            aria-hidden
                          />
                          <span>
                            <span className="font-semibold text-[#1B1B1B]/7">入口</span>
                            <span className="mx-1.5 text-[#1B1B1B]/25">·</span>
                            <span>{mod.entryPath}</span>
                          </span>
                        </p>
                      ) : null}
                      {cat.type === 'feature' && mod.entryGuideId ? (
                        <FeatureEntryGuide entryGuideId={mod.entryGuideId} variant="card" />
                      ) : (
                        <div className="mb-2.5" />
                      )}
                      <div className="mt-1">
                        {mod.items.map((item, ii) => (
                          <DetailRow key={ii} item={item} index={ii} />
                        ))}
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.section>
  )
}

function CategoriesArchive({
  categories,
  defaultOpenFirst = false,
  reduceMotion,
}: {
  categories: UpdateCategory[]
  defaultOpenFirst?: boolean
  reduceMotion: boolean | null
}) {
  return (
    <motion.div
      className="mt-5 space-y-4"
      variants={categoryContainer}
      initial={reduceMotion ? false : 'hidden'}
      animate="show"
    >
      {categories.map((cat, ci) => (
        <CategorySection
          key={`${cat.type}-${ci}`}
          cat={cat}
          defaultOpen={defaultOpenFirst && ci === 0}
          reduceMotion={reduceMotion}
        />
      ))}
    </motion.div>
  )
}

function HeroRelease({
  record,
  reduceMotion,
}: {
  record: VersionRecord
  reduceMotion: boolean | null
}) {
  const highlights = useMemo(() => splitHighlights(record.title), [record.title])
  const itemCount = countRecordItems(record)
  const moduleCount = record.categories.reduce((n, c) => n + c.modules.length, 0)

  return (
    <section className="relative px-4 pb-8 pt-2">
      <motion.div
        className="relative overflow-hidden rounded-[14px] border px-4 pb-5 pt-5"
        style={{
          borderColor: RULE,
          background: `linear-gradient(165deg, #FFFEFB 0%, ${PAPER} 40%, ${CREAM} 100%)`,
          boxShadow: '0 12px 36px rgba(27,27,27,0.06)',
        }}
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : SPRING}
      >
        <CornerFlourishes />
        <IssueStamp text={'最新\n刊'} reduceMotion={reduceMotion} />

        {/* 水印大号版本 */}
        <span
          className="pointer-events-none absolute -bottom-3 -left-1 select-none font-bold leading-none text-[#1B1B1B]/[0.04]"
          style={{ fontFamily: SERIF, fontSize: 96 }}
          aria-hidden
        >
          {record.version.replace(/^V/i, '')}
        </span>

        <div className="relative z-[1]">
          <div className="pr-16">
            <div className="flex items-center gap-2">
              <Sparkles className="size-3.5 text-[#D6402B]" strokeWidth={1.75} aria-hidden />
              <p
                className="text-[12px] font-semibold uppercase text-[#1B1B1B]/5"
                style={{ letterSpacing: '0.28em' }}
              >
                EVOLUTION LOG
              </p>
            </div>
            <p
              className="mt-1 font-mono text-[12px] tabular-nums text-[#1B1B1B]/45"
              style={{ fontFamily: MONO }}
            >
              {volLabel(record.version)} · {record.date}
            </p>
            <h2
              className="mt-2 font-bold leading-none tracking-tight text-[#1B1B1B]"
              style={{ fontFamily: SERIF, fontSize: 48 }}
            >
              {record.version}
            </h2>
          </div>

          <div className="mt-4 flex gap-2">
            <StatChip label="板块" value={String(record.categories.length).padStart(2, '0')} />
            <StatChip label="模块" value={String(moduleCount).padStart(2, '0')} />
            <StatChip label="条目" value={String(itemCount)} />
          </div>

          <div className="mt-4">
            <OrnamentRule label="HEADLINES" />
          </div>

          <div className="mt-3 overflow-hidden rounded-[8px] border" style={{ borderColor: RULE }}>
            <div
              className="flex items-center justify-between border-b px-3 py-2"
              style={{
                borderColor: RULE,
                background: 'linear-gradient(90deg, rgba(214,64,43,0.1), transparent)',
              }}
            >
              <p
                className="text-[12px] font-bold uppercase tracking-[0.16em]"
                style={{ color: VERMILLION }}
              >
                本版亮点 · 头版要闻
              </p>
              <span className="font-mono text-[11px] text-[#1B1B1B]/35" style={{ fontFamily: MONO }}>
                {padIndex(highlights.length - 1).length ? `${highlights.length} STORIES` : ''}
              </span>
            </div>
            <ol>
              {highlights.map((line, i) => (
                <li
                  key={line}
                  className="flex gap-3 border-b px-3 py-2.5 last:border-b-0"
                  style={{
                    borderColor: 'rgba(27,27,27,0.08)',
                    background: i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'transparent',
                  }}
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-[4px] text-[12px] font-bold tabular-nums text-white"
                    style={{
                      fontFamily: MONO,
                      background: i === 0 ? VERMILLION : INK,
                    }}
                  >
                    {padIndex(i)}
                  </span>
                  <span
                    className="min-w-0 flex-1 pt-0.5 text-[14px] font-semibold leading-[1.5] text-[#1B1B1B]"
                    style={{ fontFamily: SERIF }}
                  >
                    {line}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </motion.div>

      <div className="mt-5 px-1">
        <OrnamentRule label="DISPATCH" />
      </div>

      <CategoriesArchive
        categories={record.categories}
        defaultOpenFirst
        reduceMotion={reduceMotion}
      />
    </section>
  )
}

function HistoryVersionPreviewRow({
  record,
  onOpen,
  index,
  total,
}: {
  record: VersionRecord
  onOpen: () => void
  index: number
  total: number
}) {
  const itemCount = countRecordItems(record)
  const catCount = record.categories.length
  const { feature } = splitModuleTitle(record.title)
  const isLast = index === total - 1

  return (
    <motion.li variants={moduleCard} className="relative pl-7">
      {/* 时间轴节点 */}
      <span
        className="absolute left-[7px] top-5 z-[1] size-2.5 -translate-x-1/2 rounded-full border-2 border-[#D6402B] bg-[#FBFAF6]"
        aria-hidden
      />
      {!isLast ? (
        <span
          className="absolute bottom-[-10px] left-[7px] top-8 w-px -translate-x-1/2 bg-[rgba(27,27,27,0.15)]"
          aria-hidden
        />
      ) : null}

      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-[8px] border px-3.5 py-3.5 text-left transition active:opacity-90"
        style={{
          borderColor: RULE,
          background: `linear-gradient(135deg, #FFFEFA, ${CREAM})`,
          boxShadow: '0 4px 14px rgba(27,27,27,0.04)',
        }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              className="text-[18px] font-bold tracking-tight text-[#1B1B1B]"
              style={{ fontFamily: SERIF }}
            >
              {record.version}
            </span>
            <span
              className="rounded-[3px] bg-[#1B1B1B]/[0.06] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[#1B1B1B]/55"
              style={{ fontFamily: MONO }}
            >
              {record.date}
            </span>
          </div>
          <p
            className="mt-1 line-clamp-2 text-[14px] font-semibold leading-snug text-[#1B1B1B]"
            style={{ fontFamily: SERIF }}
          >
            {feature || record.title}
          </p>
          <p className="mt-1 text-[12px] text-[#1B1B1B]/45">
            {catCount} 个板块 · {itemCount} 条 · 点此查看
          </p>
        </div>
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full border bg-white/70"
          style={{ borderColor: RULE, color: INK }}
        >
          <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
        </span>
      </button>
    </motion.li>
  )
}

function HistoryVersionDetail({
  record,
  onBack,
  reduceMotion,
}: {
  record: VersionRecord
  onBack: () => void
  reduceMotion: boolean | null
}) {
  const highlights = useMemo(() => splitHighlights(record.title).slice(0, 4), [record.title])

  return (
    <motion.div
      key={record.version}
      initial={reduceMotion ? false : { opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: 12 }}
      transition={reduceMotion ? { duration: 0 } : SPRING}
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-3 flex min-h-11 items-center gap-1 rounded-[4px] py-1 pr-2 text-[13px] text-[#1B1B1B]/55 transition active:opacity-70"
      >
        <ChevronLeft className="size-4" strokeWidth={1.75} />
        返回过刊索引
      </button>

      <div
        className="relative overflow-hidden rounded-[12px] border px-4 py-4"
        style={{
          borderColor: RULE,
          background: `linear-gradient(160deg, #FFFEFA, ${CREAM})`,
        }}
      >
        <span
          className="pointer-events-none absolute -right-2 -top-4 select-none text-[64px] font-bold leading-none text-[#1B1B1B]/[0.05]"
          style={{ fontFamily: SERIF }}
          aria-hidden
        >
          {record.version.replace(/^V/i, '')}
        </span>
        <div className="relative z-[1] flex items-center justify-between gap-3">
          <p
            className="text-[12px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: VERMILLION }}
          >
            BACK ISSUE
          </p>
          <p className="font-mono text-[12px] text-[#1B1B1B]/45" style={{ fontFamily: MONO }}>
            {record.date}
          </p>
        </div>
        <h3
          className="relative z-[1] mt-1 text-[34px] font-bold leading-none tracking-tight text-[#1B1B1B]"
          style={{ fontFamily: SERIF }}
        >
          {record.version}
        </h3>
        {highlights.length ? (
          <ul className="relative z-[1] mt-3 space-y-1.5">
            {highlights.map((line, i) => (
              <li key={line} className="flex gap-2 text-[13px] leading-snug text-[#1B1B1B]/8">
                <span
                  className="font-mono text-[12px] font-semibold"
                  style={{ color: VERMILLION, fontFamily: MONO }}
                >
                  {padIndex(i)}
                </span>
                <span style={{ fontFamily: SERIF }}>{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p
            className="relative z-[1] mt-2 text-[14px] leading-snug text-[#1B1B1B]/75"
            style={{ fontFamily: SERIF }}
          >
            {record.title}
          </p>
        )}
      </div>

      <CategoriesArchive
        categories={record.categories}
        defaultOpenFirst
        reduceMotion={reduceMotion}
      />
    </motion.div>
  )
}

function HistoryArchive({
  records,
  reduceMotion,
}: {
  records: VersionRecord[]
  reduceMotion: boolean | null
}) {
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null)
  const selected = records.find((r) => r.version === selectedVersion) ?? null

  return (
    <section className="px-4 pb-12 pt-1">
      <div
        className="mb-4 overflow-hidden rounded-[12px] border px-4 py-3.5"
        style={{
          borderColor: RULE,
          background: `linear-gradient(120deg, rgba(214,64,43,0.08), ${CREAM} 55%, transparent)`,
        }}
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <p
              className="text-[12px] font-bold uppercase tracking-[0.22em]"
              style={{ color: VERMILLION }}
            >
              Archive
            </p>
            <h2 className="mt-0.5 text-[20px] font-bold text-[#1B1B1B]" style={{ fontFamily: SERIF }}>
              过刊索引
            </h2>
          </div>
          <p
            className="pb-0.5 font-mono text-[12px] tabular-nums text-[#1B1B1B]/4"
            style={{ fontFamily: MONO }}
          >
            {selected ? 'DETAIL' : `${String(records.length).padStart(2, '0')} ISSUES`}
          </p>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-[#1B1B1B]/5">
          {selected
            ? '正在翻阅历史版本详情'
            : `共 ${records.length} 个历史版本 · 沿时间轴点开即可回看`}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {selected ? (
          <HistoryVersionDetail
            key={`detail-${selected.version}`}
            record={selected}
            onBack={() => setSelectedVersion(null)}
            reduceMotion={reduceMotion}
          />
        ) : (
          <motion.ul
            key="history-list"
            className="relative space-y-2.5"
            variants={categoryContainer}
            initial={reduceMotion ? false : 'hidden'}
            animate="show"
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {records.map((record, i) => (
              <HistoryVersionPreviewRow
                key={record.version}
                record={record}
                index={i}
                total={records.length}
                onOpen={() => setSelectedVersion(record.version)}
              />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </section>
  )
}

export function EvolutionApp({ onBack }: { onBack: () => void }) {
  const { state } = useCustomization()
  const pageStyle = state.appPageStyles.evolution
  const latest = getLatestEvolutionRecord()
  const history = getHistoricalEvolutionRecords()
  const reduceMotion = useReducedMotion()

  const pageBg = pageStyle?.pageBg || PAPER
  const headerBg = pageStyle?.headerBg || 'rgba(251,250,246,0.94)'
  const headerText = pageStyle?.headerText || INK

  return (
    <div
      className="relative flex h-full min-h-0 flex-col overflow-hidden"
      data-phone-page="app"
      data-app-id="evolution"
      style={{
        backgroundColor: pageBg,
        backgroundImage: pageStyle?.pageBgImageUrl
          ? `url(${pageStyle.pageBgImageUrl})`
          : [
              'radial-gradient(rgba(27,27,27,0.028) 0.55px, transparent 0.55px)',
              `linear-gradient(180deg, ${PAPER} 0%, ${CREAM} 100%)`,
            ].join(','),
        backgroundSize: pageStyle?.pageBgImageUrl ? 'cover' : '6px 6px, 100% 100%',
        backgroundPosition: 'center',
        fontFamily: pageStyle?.fontFamily || 'var(--phone-font)',
        color: INK,
      }}
    >
      <header
        className="relative z-20 flex shrink-0 items-center gap-1 border-b px-2 pb-2.5"
        style={{
          paddingTop: 'max(10px, env(safe-area-inset-top, 0px))',
          backgroundColor: headerBg,
          color: headerText,
          borderColor: RULE,
          boxShadow: '0 1px 0 rgba(214,64,43,0.15)',
        }}
      >
        <Pressable
          type="button"
          onClick={onBack}
          className="flex size-11 items-center justify-center rounded-[4px] text-[#1B1B1B]"
          aria-label="返回桌面"
        >
          <ChevronLeft className="size-5" strokeWidth={1.5} />
        </Pressable>
        <div className="min-w-0 flex-1 pr-3">
          <p
            className="text-[12px] font-medium uppercase text-[#1B1B1B]/45"
            style={{ letterSpacing: '0.22em' }}
          >
            Evolution
          </p>
          <h1
            className="truncate text-[18px] font-bold tracking-wide text-[#1B1B1B]"
            style={{ fontFamily: SERIF }}
          >
            系统演进录
          </h1>
        </div>
        <span
          className="mr-2 hidden rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#D6402B] sm:inline"
          style={{ fontFamily: MONO, borderColor: 'rgba(214,64,43,0.35)' }}
        >
          PRESS
        </span>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-4"
          style={{ background: `linear-gradient(to bottom, ${pageBg}, transparent)` }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6"
          style={{ background: `linear-gradient(to top, ${pageBg}, transparent)` }}
          aria-hidden
        />

        <div className="h-full overflow-y-auto pb-24 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <HeroRelease record={latest} reduceMotion={reduceMotion} />
          {history.length > 0 ? (
            <HistoryArchive records={history} reduceMotion={reduceMotion} />
          ) : null}
        </div>
      </div>
    </div>
  )
}
