import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronDown, Newspaper, Sparkles, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { Pressable } from '../../components/Pressable'
import { EvolutionFeatureEntryCoach } from './EvolutionFeatureEntryCoach'
import {
  dismissEvolutionPushForToday,
  dismissEvolutionPushThisSession,
  isEvolutionPushVersionRead,
  markEvolutionPushVersionRead,
} from './evolutionPushStorage'
import {
  getEvolutionEntryGuide,
  type EvolutionEntryGuide,
} from './evolutionFeatureEntryGuides'
import {
  getLatestEvolutionRecord,
  type UpdateCategory,
  type UpdateDetail,
} from './evolutionLogData'

type Props = {
  open: boolean
  onClose: () => void
  onOpenEvolution: () => void
}

type ViewMode = 'brief' | 'detail'

const DWELL_SECONDS = 15

const PAPER = '#FBFAF6'
const INK = '#1B1B1B'
const VERMILLION = '#D6402B'
const RULE = 'rgba(27,27,27,0.2)'

const CAT_LABEL: Record<UpdateCategory['type'], string> = {
  feature: '新增',
  optimization: '优化',
  fix: '修复',
}

const CAT_BADGE: Record<UpdateCategory['type'], string> = {
  feature: '新增',
  optimization: '优化',
  fix: '修复',
}

const SERIF =
  '"Songti SC", "Noto Serif SC", "Songti TC", "STSong", "SimSun", "Times New Roman", serif'
const SANS =
  'system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
const MONO =
  'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'

const HIGHLIGHT_TERMS = [
  'HTML 代码块',
  'HTML',
  '官宣',
  '人设',
  '控制台',
  '内心 OS',
  'OS',
  '＠',
  '@',
]

const ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'Ⅺ', 'Ⅻ'] as const

function splitDetailTitle(item: UpdateDetail): { title: string | null; body: string } {
  if (item.highlight) {
    return {
      title: item.highlight.replace(/：$/, '').replace(/:$/, '').trim(),
      body: item.text,
    }
  }
  const raw = item.text.trim()
  const m = raw.match(/^(.{2,18}?)([：:，,]|。)/)
  if (m) {
    return { title: m[1]!.trim(), body: raw.slice(m[0].length).trim() || raw }
  }
  return { title: null, body: raw }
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

function splitHighlights(title: string): string[] {
  return String(title ?? '')
    .split(/\s*·\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function volLabel(version: string): string {
  const m = /v?\s*([\d.]+)/i.exec(version)
  return m ? `VOL. ${m[1]}` : `VOL. ${version}`
}

function sectionAnchorId(key: string): string {
  return `evo-push-sec-${encodeURIComponent(key).replace(/%/g, '')}`
}

/** 行内重点 / 术语 / 引语样式（文案逐字保留） */
function renderStyledInline(text: string): ReactNode {
  if (!text) return null
  const nodes: ReactNode[] = []
  let rest = text
  let key = 0

  const takeQuote = (open: string, close: string, className: string) => {
    const i = rest.indexOf(open)
    if (i < 0) return false
    if (i > 0) {
      nodes.push(...renderHighlightChunk(rest.slice(0, i), key))
      key += 20
    }
    const j = rest.indexOf(close, i + open.length)
    const end = j >= 0 ? j + close.length : rest.length
    const chunk = rest.slice(i, end)
    nodes.push(
      <span key={`q-${key++}`} className={className}>
        {chunk}
      </span>,
    )
    rest = rest.slice(end)
    return true
  }

  while (rest.length) {
    const quoteIdx = rest.indexOf('「')
    const parenIdx = rest.search(/（比如/)
    const next =
      quoteIdx < 0
        ? parenIdx
        : parenIdx < 0
          ? quoteIdx
          : Math.min(quoteIdx, parenIdx)

    if (next < 0) {
      nodes.push(...renderHighlightChunk(rest, key))
      break
    }

    if (next > 0) {
      nodes.push(...renderHighlightChunk(rest.slice(0, next), key))
      key += 30
      rest = rest.slice(next)
      continue
    }

    if (rest.startsWith('「')) {
      takeQuote(
        '「',
        '」',
        'mx-0.5 inline border-l-2 border-[#D6402B]/55 bg-[#D6402B]/[0.07] px-1.5 py-0.5 font-medium text-[#1B1B1B]',
      )
      continue
    }
    if (/^（比如/.test(rest)) {
      takeQuote(
        '（',
        '）',
        'mx-0.5 inline border-l-2 border-[rgba(27,27,27,0.25)] bg-[rgba(27,27,27,0.04)] px-1.5 py-0.5 text-[#1B1B1B]/80',
      )
      continue
    }
    nodes.push(rest[0])
    rest = rest.slice(1)
  }

  return nodes.length === 1 ? nodes[0] : <>{nodes}</>
}

function renderHighlightChunk(text: string, baseKey: number): ReactNode[] {
  if (!text) return []
  const pattern = new RegExp(
    `(${HIGHLIGHT_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'g',
  )
  const parts = text.split(pattern)
  return parts.map((part, i) => {
    if (!part) return null
    const isTerm = HIGHLIGHT_TERMS.includes(part)
    if (!isTerm) return <span key={`t-${baseKey}-${i}`}>{part}</span>
    const isCodey = /^(HTML|OS|HTML 代码块|控制台|＠|@)$/.test(part)
    if (isCodey) {
      return (
        <span
          key={`c-${baseKey}-${i}`}
          className="mx-0.5 inline-block rounded-[3px] border border-[rgba(27,27,27,0.18)] bg-white px-1 py-px font-mono text-[12px] font-semibold tracking-tight text-[#1B1B1B]"
          style={{ fontFamily: MONO }}
        >
          {part}
        </span>
      )
    }
    return (
      <mark
        key={`h-${baseKey}-${i}`}
        className="mx-0.5 rounded-[3px] bg-[#D6402B]/[0.12] px-1 py-px font-semibold text-[#1B1B1B]"
      >
        {part}
      </mark>
    )
  })
}

export function EvolutionUpdatePushModal({ open, onClose, onOpenEvolution }: Props) {
  const latest = getLatestEvolutionRecord()
  const version = latest.version
  const reduceMotion = useReducedMotion()

  const highlights = useMemo(() => splitHighlights(latest.title), [latest.title])
  const briefList = useMemo(() => {
    if (latest.briefSections?.length) return latest.briefSections
    return [
      {
        title: latest.version,
        body: `${latest.title}。可切换「详细」查看分模块说明。`,
      },
    ]
  }, [latest])

  const guidedFeatures = useMemo(() => {
    const mods = latest.categories.find((c) => c.type === 'feature')?.modules ?? []
    return mods
      .map((m) => {
        const guide = getEvolutionEntryGuide(m.entryGuideId)
        return guide ? { moduleName: m.moduleName, guide } : null
      })
      .filter((x): x is { moduleName: string; guide: EvolutionEntryGuide } => !!x)
  }, [latest])

  const summarySections = useMemo(() => {
    return latest.categories
      .map((cat) => ({
        type: cat.type,
        label: CAT_LABEL[cat.type],
        modules: cat.modules
          .map((m) => ({
            name: m.moduleName,
            entryPath: m.entryPath,
            items: m.items.map((item) => splitDetailTitle(item)),
          }))
          .filter((m) => m.items.length > 0),
      }))
      .filter((s) => s.modules.length > 0)
  }, [latest])

  const detailFlatModules = useMemo(() => {
    const rows: {
      key: string
      categoryType: UpdateCategory['type']
      name: string
      entryPath?: string
      items: { title: string | null; body: string }[]
    }[] = []
    for (const sec of summarySections) {
      for (const mod of sec.modules) {
        rows.push({
          key: `${sec.type}::${mod.name}`,
          categoryType: sec.type,
          name: mod.name,
          entryPath: mod.entryPath,
          items: mod.items,
        })
      }
    }
    return rows
  }, [summarySections])

  const [viewMode, setViewMode] = useState<ViewMode>('brief')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [activeGuide, setActiveGuide] = useState<EvolutionEntryGuide | null>(null)
  const [alreadyRead, setAlreadyRead] = useState(() => isEvolutionPushVersionRead(version))
  const [remainSec, setRemainSec] = useState(() =>
    isEvolutionPushVersionRead(version) ? 0 : DWELL_SECONDS,
  )
  const [headerCompact, setHeaderCompact] = useState(false)
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set())
  const [activeTocKey, setActiveTocKey] = useState<string>('')
  const [flashKey, setFlashKey] = useState<string | null>(null)
  const [unlockPulse, setUnlockPulse] = useState(false)

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const briefScrollTop = useRef(0)
  const detailScrollTop = useRef(0)
  const prevCanDismiss = useRef(false)

  const canDismiss = alreadyRead || remainSec <= 0
  const dwellProgress = alreadyRead
    ? 1
    : Math.min(1, Math.max(0, (DWELL_SECONDS - remainSec) / DWELL_SECONDS))

  useEffect(() => {
    if (!open) {
      setPickerOpen(false)
      setActiveGuide(null)
      return
    }
    const read = isEvolutionPushVersionRead(version)
    setAlreadyRead(read)
    setRemainSec(read ? 0 : DWELL_SECONDS)
    setViewMode('brief')
    setHeaderCompact(false)
    briefScrollTop.current = 0
    detailScrollTop.current = 0
  }, [open, version])

  useEffect(() => {
    if (!open || !detailFlatModules.length) return
    setExpandedKeys(new Set([detailFlatModules[0]!.key]))
    setActiveTocKey(detailFlatModules[0]!.key)
  }, [open, version, detailFlatModules])

  useEffect(() => {
    if (!open || alreadyRead) return
    const id = window.setInterval(() => {
      setRemainSec((s) => {
        if (s <= 1) {
          markEvolutionPushVersionRead(version)
          setAlreadyRead(true)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [open, alreadyRead, version])

  useEffect(() => {
    if (canDismiss && !prevCanDismiss.current && open) {
      setUnlockPulse(true)
      const t = window.setTimeout(() => setUnlockPulse(false), 220)
      prevCanDismiss.current = true
      return () => window.clearTimeout(t)
    }
    prevCanDismiss.current = canDismiss
  }, [canDismiss, open])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || !open) return
    el.scrollTop = viewMode === 'brief' ? briefScrollTop.current : detailScrollTop.current
  }, [viewMode, open])

  const onScrollBody = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const top = el.scrollTop
    if (viewMode === 'brief') briefScrollTop.current = top
    else detailScrollTop.current = top
    setHeaderCompact(top > 28)

    if (viewMode !== 'detail') return
    let current = detailFlatModules[0]?.key ?? ''
    for (const row of detailFlatModules) {
      const node = document.getElementById(sectionAnchorId(row.key))
      if (!node) continue
      const rel = node.getBoundingClientRect().top - el.getBoundingClientRect().top
      if (rel <= 56) current = row.key
    }
    if (current) setActiveTocKey(current)
  }, [viewMode, detailFlatModules])

  const markReadAndClose = (closeFn: () => void) => {
    if (!canDismiss) return
    markEvolutionPushVersionRead(version)
    closeFn()
  }

  const handleViewLog = () => {
    markEvolutionPushVersionRead(version)
    dismissEvolutionPushThisSession(version)
    onClose()
    onOpenEvolution()
  }

  const handleCloseSession = () => {
    markReadAndClose(() => {
      dismissEvolutionPushThisSession(version)
      onClose()
    })
  }

  const handleCloseToday = () => {
    markReadAndClose(() => {
      dismissEvolutionPushForToday(version)
      dismissEvolutionPushThisSession(version)
      onClose()
    })
  }

  const handleOpenFeatureGuides = () => {
    if (guidedFeatures.length === 0) return
    if (guidedFeatures.length === 1) {
      setActiveGuide(guidedFeatures[0]!.guide)
      return
    }
    setPickerOpen(true)
  }

  const findDetailKeyForBriefTitle = (briefTitle: string): string | null => {
    const t = briefTitle.trim()
    const exact = detailFlatModules.find((m) => m.name === t)
    if (exact) return exact.key
    const loose = detailFlatModules.find(
      (m) => m.name.includes(t) || t.includes(m.name) || m.name.split('·').pop()?.trim() === splitModuleTitle(t).feature,
    )
    return loose?.key ?? detailFlatModules[0]?.key ?? null
  }

  const jumpToDetail = (briefTitle: string) => {
    const key = findDetailKeyForBriefTitle(briefTitle)
    setViewMode('detail')
    if (key) {
      setExpandedKeys((prev) => new Set(prev).add(key))
      setActiveTocKey(key)
      window.setTimeout(() => {
        const node = document.getElementById(sectionAnchorId(key))
        const scroller = scrollRef.current
        if (node && scroller) {
          const top =
            node.getBoundingClientRect().top -
            scroller.getBoundingClientRect().top +
            scroller.scrollTop -
            8
          scroller.scrollTo({
            top: Math.max(0, top),
            behavior: reduceMotion ? 'auto' : 'smooth',
          })
        }
        setFlashKey(key)
        window.setTimeout(() => setFlashKey(null), 1200)
      }, 40)
    }
  }

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const scrollToToc = (key: string) => {
    setExpandedKeys((prev) => new Set(prev).add(key))
    setActiveTocKey(key)
    window.setTimeout(() => {
      const node = document.getElementById(sectionAnchorId(key))
      const scroller = scrollRef.current
      if (!node || !scroller) return
      const top =
        node.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop -
        8
      scroller.scrollTo({
        top: Math.max(0, top),
        behavior: reduceMotion ? 'auto' : 'smooth',
      })
    }, 30)
  }

  const sheetTransition = reduceMotion
    ? { duration: 0.01 }
    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const }
  const exitTransition = reduceMotion
    ? { duration: 0.01 }
    : { duration: 0.22, ease: 'easeIn' as const }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[10002] flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0.01 } : { duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-label="系统更新推送"
        >
          <div className="absolute inset-0 bg-[#1B1B1B]/42" />

          <motion.div
            className="relative flex w-full max-w-[440px] flex-col overflow-hidden rounded-t-[20px] text-[#1B1B1B]"
            style={{
              height: '86vh',
              maxHeight: '86vh',
              backgroundColor: PAPER,
              backgroundImage:
                'radial-gradient(rgba(27,27,27,0.035) 0.6px, transparent 0.6px)',
              backgroundSize: '7px 7px',
              fontFamily: SANS,
            }}
            initial={reduceMotion ? { opacity: 1 } : { y: '100%', opacity: 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: '28%', opacity: 1 }}
            transition={open ? sheetTransition : exitTransition}
          >
            {/* 报头双线 · 入场合拢 */}
            <div className="relative h-[3px] shrink-0 overflow-hidden" aria-hidden>
              <motion.span
                className="absolute left-0 top-0 h-[1px] w-1/2 bg-[#1B1B1B]"
                initial={reduceMotion ? false : { x: '-100%' }}
                animate={{ x: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.36, ease: 'easeOut' }}
              />
              <motion.span
                className="absolute right-0 top-0 h-[1px] w-1/2 bg-[#1B1B1B]"
                initial={reduceMotion ? false : { x: '100%' }}
                animate={{ x: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.36, ease: 'easeOut' }}
              />
              <span className="absolute inset-x-0 bottom-0 h-[1px] bg-[rgba(27,27,27,0.35)]" />
            </div>

            {/* 头部 */}
            <header
              className={`shrink-0 border-b px-5 transition-[padding] duration-200 ${
                headerCompact ? 'pb-2 pt-2.5 shadow-[0_1px_0_rgba(27,27,27,0.12)]' : 'pb-3 pt-4'
              }`}
              style={{ borderColor: RULE, backgroundColor: PAPER }}
            >
              {!headerCompact ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <p
                      className="text-[12px] font-medium uppercase text-[#1B1B1B]/55"
                      style={{ letterSpacing: '0.28em' }}
                    >
                      SYSTEM UPDATE
                    </p>
                    <p
                      className="shrink-0 font-mono text-[12px] tabular-nums text-[#1B1B1B]/55"
                      style={{ fontFamily: MONO }}
                    >
                      {volLabel(version)} · {latest.date}
                    </p>
                  </div>

                  <h1
                    className="mt-2 font-semibold leading-none tracking-tight text-[#1B1B1B]"
                    style={{ fontFamily: SERIF, fontSize: 56 }}
                  >
                    {version}
                  </h1>

                  <div className="mt-3 border-y py-2.5" style={{ borderColor: RULE }}>
                    <p
                      className="mb-2 text-[12px] font-semibold uppercase tracking-[0.18em]"
                      style={{ color: VERMILLION }}
                    >
                      本版亮点 · 头版要闻
                    </p>
                    <ol className="space-y-1.5">
                      {highlights.map((line, i) => (
                        <li
                          key={line}
                          className="flex gap-2.5 border-b border-[rgba(27,27,27,0.08)] pb-1.5 last:border-b-0 last:pb-0"
                        >
                          <span
                            className="w-7 shrink-0 font-mono text-[12px] font-semibold tabular-nums"
                            style={{ fontFamily: MONO, color: VERMILLION }}
                          >
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span
                            className="min-w-0 flex-1 text-[14px] font-medium leading-[1.55] text-[#1B1B1B]"
                            style={{ fontFamily: SERIF }}
                          >
                            {line}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </>
              ) : (
                <div className="flex items-baseline justify-between gap-3">
                  <p
                    className="font-semibold tracking-tight text-[#1B1B1B]"
                    style={{ fontFamily: SERIF, fontSize: 20 }}
                  >
                    {version}
                  </p>
                  <p className="font-mono text-[12px] text-[#1B1B1B]/45" style={{ fontFamily: MONO }}>
                    SYSTEM UPDATE
                  </p>
                </div>
              )}

              {/* 报刊页签：简略 / 详细 */}
              <div
                className="mt-3 flex h-11 items-stretch border-y"
                style={{ borderColor: RULE }}
                role="tablist"
                aria-label="更新说明详细程度"
              >
                <span className="w-px self-stretch bg-[rgba(27,27,27,0.2)]" aria-hidden />
                {(
                  [
                    ['brief', '简略'],
                    ['detail', '详细'],
                  ] as const
                ).map(([id, label]) => {
                  const on = viewMode === id
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setViewMode(id)}
                      className="relative flex min-h-11 flex-1 items-center justify-center px-2"
                    >
                      <span
                        className={`text-[16px] transition-colors ${
                          on ? 'font-bold text-[#1B1B1B]' : 'font-medium text-[#1B1B1B]/45'
                        }`}
                        style={on ? { fontFamily: SERIF } : undefined}
                      >
                        {label}
                      </span>
                      {on ? (
                        <motion.span
                          layoutId={reduceMotion ? undefined : 'evo-push-tab-ink'}
                          className="absolute inset-x-3 bottom-0 h-0.5 bg-[#1B1B1B]"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 36 }
                          }
                        />
                      ) : null}
                    </button>
                  )
                })}
                <span className="w-px self-stretch bg-[rgba(27,27,27,0.2)]" aria-hidden />
              </div>
            </header>

            {/* 内容 */}
            <div
              ref={scrollRef}
              onScroll={onScrollBody}
              className="min-h-0 flex-1 overflow-y-auto px-5 [scrollbar-width:thin]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {viewMode === 'brief' ? (
                  <motion.div
                    key="brief"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: -12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, x: 12 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: 0.25, ease: 'easeOut' }
                    }
                    className="pb-4 pt-3"
                  >
                    <p className="mb-3 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#1B1B1B]/55">
                      <Newspaper
                        className="mt-0.5 size-3.5 shrink-0 text-[#D6402B]"
                        strokeWidth={1.75}
                        aria-hidden
                      />
                      按版块概括本版重点，快速扫一眼。
                    </p>

                    <div className="space-y-2.5">
                      {briefList.map((sec) => {
                        const { category, feature } = splitModuleTitle(sec.title)
                        return (
                          <article
                            key={sec.title}
                            className="border-y py-3"
                            style={{ borderColor: RULE }}
                          >
                            <div className="flex gap-2.5">
                              <span
                                className="mt-1 h-10 w-1 shrink-0 rounded-[1px]"
                                style={{ backgroundColor: VERMILLION }}
                                aria-hidden
                              />
                              <div className="min-w-0 flex-1">
                                {category ? (
                                  <p
                                    className="text-[12px] font-semibold tracking-[0.06em]"
                                    style={{ color: VERMILLION }}
                                  >
                                    {category}
                                  </p>
                                ) : null}
                                <h3
                                  className="text-[16px] font-bold leading-snug text-[#1B1B1B]"
                                  style={{ fontFamily: SERIF }}
                                >
                                  {feature || sec.title}
                                </h3>
                                <p className="mt-1.5 line-clamp-3 text-[14px] leading-[1.8] text-[#1B1B1B]/78">
                                  <span className="font-semibold text-[#1B1B1B]">
                                    {sec.body.slice(0, 1)}
                                  </span>
                                  {renderStyledInline(sec.body.slice(1))}
                                </p>
                                <div className="mt-2 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => jumpToDetail(sec.title)}
                                    className="inline-flex min-h-11 items-center gap-1 text-[12px] font-semibold text-[#1B1B1B]/70 underline-offset-2 hover:underline"
                                  >
                                    详见详细 →
                                  </button>
                                </div>
                              </div>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="detail"
                    initial={reduceMotion ? false : { opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: 0.25, ease: 'easeOut' }
                    }
                    className="pb-5 pt-3"
                  >
                    {/* 目录条 */}
                    <div
                      className="mb-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      role="navigation"
                      aria-label="版块目录"
                    >
                      {detailFlatModules.map((mod) => {
                        const { feature } = splitModuleTitle(mod.name)
                        const on = activeTocKey === mod.key
                        return (
                          <button
                            key={mod.key}
                            type="button"
                            onClick={() => scrollToToc(mod.key)}
                            className={`shrink-0 rounded-[4px] border px-3 py-2 text-[12px] font-medium transition ${
                              on
                                ? 'border-[#1B1B1B] bg-[#1B1B1B] text-white'
                                : 'border-[rgba(27,27,27,0.2)] bg-transparent text-[#1B1B1B]/65'
                            }`}
                          >
                            {feature || mod.name}
                          </button>
                        )
                      })}
                    </div>

                    <div className="mx-auto max-w-[34rem] space-y-2">
                      {detailFlatModules.map((mod) => {
                        const { category, feature } = splitModuleTitle(mod.name)
                        const openSec = expandedKeys.has(mod.key)
                        const flashing = flashKey === mod.key
                        return (
                          <section
                            key={mod.key}
                            id={sectionAnchorId(mod.key)}
                            className={`border-y transition-colors duration-300 ${
                              flashing ? 'bg-[#D6402B]/[0.06]' : 'bg-transparent'
                            }`}
                            style={{ borderColor: RULE }}
                          >
                            <button
                              type="button"
                              onClick={() => toggleExpand(mod.key)}
                              className="flex min-h-11 w-full items-start gap-2 px-0.5 py-3 text-left"
                              aria-expanded={openSec}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {category ? (
                                    <span
                                      className="text-[12px] font-semibold"
                                      style={{ color: VERMILLION }}
                                    >
                                      {category}
                                    </span>
                                  ) : null}
                                  <span
                                    className="rounded-[3px] border px-1.5 py-0.5 text-[12px] font-semibold"
                                    style={{
                                      borderColor: RULE,
                                      color: INK,
                                    }}
                                  >
                                    {CAT_BADGE[mod.categoryType]}
                                  </span>
                                </div>
                                <h3
                                  className="mt-0.5 text-[16px] font-bold leading-snug text-[#1B1B1B]"
                                  style={{ fontFamily: SERIF }}
                                >
                                  {feature || mod.name}
                                </h3>
                                {mod.entryPath ? (
                                  <p className="mt-1 text-[12px] leading-relaxed text-[#1B1B1B]/50">
                                    入口 · {mod.entryPath}
                                  </p>
                                ) : null}
                              </div>
                              <ChevronDown
                                className={`mt-1 size-4 shrink-0 text-[#1B1B1B]/45 transition-transform duration-[250ms] ${
                                  openSec ? 'rotate-180' : ''
                                }`}
                                strokeWidth={1.75}
                                aria-hidden
                              />
                            </button>

                            <AnimatePresence initial={false}>
                              {openSec ? (
                                <motion.div
                                  key="body"
                                  initial={
                                    reduceMotion ? false : { height: 0, opacity: 0 }
                                  }
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={
                                    reduceMotion
                                      ? { opacity: 0 }
                                      : { height: 0, opacity: 0 }
                                  }
                                  transition={
                                    reduceMotion
                                      ? { duration: 0 }
                                      : { duration: 0.25, ease: 'easeOut' }
                                  }
                                  className="overflow-hidden"
                                >
                                  <div className="space-y-3 pb-3.5">
                                    {mod.items.some((it) => it.title) ? (
                                      <p className="text-[12px] font-semibold tracking-[0.12em] text-[#1B1B1B]/45">
                                        改了什么
                                      </p>
                                    ) : null}
                                    <ol className="space-y-3">
                                      {mod.items.map((item, i) => (
                                        <li key={`${mod.key}-${i}`} className="flex gap-2.5">
                                          <span
                                            className="mt-0.5 w-5 shrink-0 font-mono text-[12px] font-semibold tabular-nums text-[#D6402B]"
                                            style={{ fontFamily: MONO }}
                                          >
                                            {ROMAN[i] ?? `${i + 1}`}
                                          </span>
                                          <div className="min-w-0 flex-1">
                                            {item.title ? (
                                              <p
                                                className="text-[14px] font-semibold leading-snug text-[#1B1B1B]"
                                                style={{ fontFamily: SERIF }}
                                              >
                                                {item.title}
                                              </p>
                                            ) : null}
                                            <p
                                              className={`text-[14px] leading-[1.8] text-[#1B1B1B]/78 ${
                                                item.title ? 'mt-1' : ''
                                              }`}
                                            >
                                              {renderStyledInline(item.body)}
                                            </p>
                                          </div>
                                        </li>
                                      ))}
                                    </ol>
                                  </div>
                                </motion.div>
                              ) : null}
                            </AnimatePresence>
                          </section>
                        )
                      })}
                    </div>

                    <div className="mt-6 flex flex-col items-center gap-2 pb-2">
                      <span className="h-px w-16 bg-[rgba(27,27,27,0.25)]" aria-hidden />
                      <p className="text-[12px] text-[#1B1B1B]/45">已看完本版更新</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 操作区 */}
            <footer
              className="shrink-0 border-t px-5 pb-[max(14px,env(safe-area-inset-bottom))] pt-3"
              style={{ borderColor: RULE, backgroundColor: PAPER }}
            >
              <div className="space-y-2.5">
                {guidedFeatures.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleOpenFeatureGuides}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-[4px] border text-[14px] font-medium text-[#1B1B1B] transition active:opacity-80"
                    style={{ borderColor: RULE, backgroundColor: 'rgba(27,27,27,0.03)' }}
                  >
                    <Sparkles className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                    查看新增功能指引
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleViewLog}
                  className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#1B1B1B] text-[15px] font-semibold text-white transition active:opacity-90"
                >
                  查看更新日志
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1 group-active:translate-x-1"
                    strokeWidth={1.75}
                  />
                </button>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {(
                  [
                    ['today', '今日关闭', handleCloseToday],
                    ['session', '关闭', handleCloseSession],
                  ] as const
                ).map(([id, label, onClick]) => (
                  <button
                    key={id}
                    type="button"
                    disabled={!canDismiss}
                    onClick={onClick}
                    className="relative flex h-11 flex-col justify-center overflow-hidden rounded-[4px] border text-[14px] font-medium transition disabled:cursor-not-allowed"
                    style={{
                      borderColor: RULE,
                      color: INK,
                      opacity: canDismiss ? 1 : 0.5,
                      backgroundColor: PAPER,
                      transform: unlockPulse ? 'scale(1.02)' : 'scale(1)',
                      transition: 'opacity 200ms ease, transform 200ms ease',
                    }}
                  >
                    <span className="relative z-[1] px-2">
                      {canDismiss ? label : `${label}（${remainSec}s）`}
                    </span>
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#1B1B1B] transition-[transform] duration-200"
                      style={{
                        transform: `scaleX(${canDismiss ? 1 : dwellProgress})`,
                      }}
                      aria-hidden
                    />
                  </button>
                ))}
              </div>

              <ul className="mt-3 space-y-1.5 text-[12px] leading-relaxed text-[#1B1B1B]/55">
                <li className="flex gap-2">
                  <span className="mt-[7px] size-1 shrink-0 rounded-full bg-[#1B1B1B]/35" aria-hidden />
                  <span>
                    <mark className="rounded-[2px] bg-[#D6402B]/[0.12] px-0.5 font-semibold text-[#1B1B1B]">
                      「关闭」
                    </mark>
                    仅本次不再弹出；刷新仍会提醒。
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-[7px] size-1 shrink-0 rounded-full bg-[#1B1B1B]/35" aria-hidden />
                  <span>
                    <mark className="rounded-[2px] bg-[#D6402B]/[0.12] px-0.5 font-semibold text-[#1B1B1B]">
                      「今日关闭」
                    </mark>
                    则今天不再弹出。
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-[7px] size-1 shrink-0 rounded-full bg-[#1B1B1B]/35" aria-hidden />
                  <span>
                    未读首次需停留约{' '}
                    <mark className="rounded-[2px] bg-[#D6402B]/[0.12] px-0.5 font-semibold text-[#1B1B1B]">
                      {DWELL_SECONDS} 秒
                    </mark>
                    。
                  </span>
                </li>
              </ul>
            </footer>
          </motion.div>

          <AnimatePresence>
            {pickerOpen ? (
              <motion.div
                className="absolute inset-0 z-[1] flex items-end justify-center sm:items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <button
                  type="button"
                  className="absolute inset-0 bg-black/35"
                  aria-label="关闭指引选择"
                  onClick={() => setPickerOpen(false)}
                />
                <motion.div
                  role="dialog"
                  aria-label="选择新增功能指引"
                  className="relative z-[1] mb-0 w-full max-w-[440px] rounded-t-[20px] border border-[rgba(27,27,27,0.15)] p-5 shadow-none sm:mb-0 sm:rounded-[12px]"
                  style={{ backgroundColor: PAPER }}
                  initial={reduceMotion ? false : { y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduceMotion ? undefined : { y: 16, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22 }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#1B1B1B]/45"
                      >
                        Feature Guide
                      </p>
                      <h3
                        className="mt-1 text-[17px] font-bold text-[#1B1B1B]"
                        style={{ fontFamily: SERIF }}
                      >
                        选择要查看的指引
                      </h3>
                    </div>
                    <Pressable
                      type="button"
                      onClick={() => setPickerOpen(false)}
                      className="flex size-11 shrink-0 items-center justify-center rounded-[4px] border border-[rgba(27,27,27,0.15)]"
                      aria-label="关闭"
                    >
                      <X className="size-4 text-[#1B1B1B]/55" strokeWidth={1.5} />
                    </Pressable>
                  </div>
                  <div className="mt-4 space-y-2">
                    {guidedFeatures.map(({ moduleName, guide }) => (
                      <Pressable
                        key={guide.id}
                        type="button"
                        onClick={() => {
                          setPickerOpen(false)
                          setActiveGuide(guide)
                        }}
                        className="flex min-h-11 w-full items-center gap-3 rounded-[4px] border border-[rgba(27,27,27,0.15)] bg-white/60 px-4 py-3.5 text-left transition active:opacity-90"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] bg-[#1B1B1B] text-white">
                          <Sparkles className="size-3.5" strokeWidth={1.75} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold text-[#1B1B1B]">
                            {guide.title}
                          </span>
                          <span className="mt-0.5 block truncate text-[12px] text-[#1B1B1B]/45">
                            {moduleName}
                          </span>
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-[#1B1B1B]/35" strokeWidth={1.75} />
                      </Pressable>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {activeGuide ? (
            <EvolutionFeatureEntryCoach
              open
              guide={activeGuide}
              onClose={() => setActiveGuide(null)}
            />
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
