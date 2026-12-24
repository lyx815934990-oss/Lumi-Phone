/**
 * 圣诞礼物彩蛋：开篇 → 选角色 → 拆礼盒 → 一次生成双封信 → 读主信
 * → 过渡 → 逐次点礼盒揭小礼物 → 点信封读礼物心思信
 * 视觉：墨绿 / 暖金 / 奶油纸（不复用七夕粉玫瑰与信封布局）
 */

import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { loadResolvedApiConfig } from '../api/loadResolvedApiConfig'
import { loadAccountsBundle } from '../wechat/wechatAccountPersistence'
import { personaDb } from '../wechat/newFriendsPersona/idb'
import type { Character } from '../wechat/newFriendsPersona/types'
import { formatPlayerIdentityDisplayName } from '../wechat/wechatCharacterPlayerIdentity'
import {
  ensureChristmasLetterFontsLoaded,
  resolveChristmasLetterHandFontStack,
} from './christmasLetterFont'
import { ChristmasCeremonyIntro } from './ChristmasCeremonyIntro'
import { ChristmasCharacterTreePick } from './ChristmasCharacterTreePick'
import { ChristmasConsoleFloatingPanel } from './ChristmasConsoleFloatingPanel'
import { ChristmasLetterBody } from './ChristmasLetterBody'
import { ChristmasLetterPaper } from './ChristmasLetterPaper'
import {
  ChristmasGiftArchiveNav,
  ChristmasGiftMuseum,
} from './ChristmasGiftMuseum'
import { ChristmasPhysicalGiftsStage } from './ChristmasPhysicalGiftsStage'
import { ChristmasSnowfall } from './ChristmasSnowfall'
import { logChristmasConsole } from './christmasConsoleLogger'
import {
  resolveSelectedChristmasPhysicalGifts,
  type ChristmasPhysicalGift,
} from './christmasPhysicalGifts'
import { ensureChristmasStickersInBody } from './christmasStickers'
import {
  CHRISTMAS_LETTER_BODY_FONT_DEFAULT,
  CHRISTMAS_LETTER_BODY_FONT_MAX,
  CHRISTMAS_LETTER_BODY_FONT_MIN,
  christmasLetterArchiveReady,
  christmasLetterCanConvertToZh,
  christmasLetterHasGiftThoughts,
  clampChristmasLetterBodyFontPx,
  generateChristmasHandLetter,
  listChristmasGiftCharacters,
  pickChristmasLetterDisplay,
  type ChristmasLetterFields,
  type ChristmasLetterResult,
  type ChristmasLetterViewMode,
} from './christmasLetterAi'
import {
  CHRISTMAS_THEATER_CHARS_DEFAULT,
  CHRISTMAS_THEATER_CHARS_MAX,
  CHRISTMAS_THEATER_CHARS_MIN,
  clampChristmasTheaterTargetChars,
  defaultChristmasTheaterGenOptions,
  generateChristmasTheater,
  type ChristmasTheaterGenOptions,
  type ChristmasTheaterPerspective,
} from './christmasTheaterAi'
import {
  hydrateChristmasLetterStore,
  listSavedChristmasLetterIds,
  loadSavedChristmasLetterAsync,
  markChristmasAutoOfferedTodayForUser,
  saveChristmasLetterAsync,
} from './christmasStorage'
import {
  saveChristmasLetterVariantsToAlbum,
  type ChristmasLetterAlbumVariant,
} from './saveChristmasLetterImage'
import { CommitOnReleaseRangeInput } from '../wechat/chatSettings/CommitOnReleaseRangeInput'

type SaveAlbumMode = 'original' | 'zh' | 'both'

type Phase =
  | 'ceremony'
  | 'pick'
  | 'gift'
  | 'confirm'
  | 'writing'
  | 'letter'
  | 'giftsIntro'
  | 'giftsReveal'
  | 'giftLetter'
  | 'archive'
  | 'error'

type LetterFocus = 'main' | 'giftThoughts'
type ArchiveTab = 'main' | 'museum' | 'giftThoughts' | 'theater'

export function ChristmasGiftModal(props: {
  open: boolean
  onClose: () => void
  withCeremony?: boolean
}) {
  const { open, onClose, withCeremony = false } = props
  const [phase, setPhase] = useState<Phase>(withCeremony ? 'ceremony' : 'pick')
  const [characters, setCharacters] = useState<Character[]>([])
  const [loadingList, setLoadingList] = useState(false)
  const [selected, setSelected] = useState<Character | null>(null)
  const [letter, setLetter] = useState<ChristmasLetterResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [writingHint, setWritingHint] = useState('正在打开TA给你的圣诞礼物…')
  const [savedLetterIds, setSavedLetterIds] = useState<Set<string>>(() => listSavedChristmasLetterIds())
  const [fontTick, setFontTick] = useState(0)
  const [letterFontPx, setLetterFontPx] = useState(CHRISTMAS_LETTER_BODY_FONT_DEFAULT)
  const [saveHint, setSaveHint] = useState<string | null>(null)
  const [albumPreviewUrls, setAlbumPreviewUrls] = useState<string[]>([])
  const [savingAlbum, setSavingAlbum] = useState(false)
  const [confirmRegenOpen, setConfirmRegenOpen] = useState(false)
  const [saveAlbumChoiceOpen, setSaveAlbumChoiceOpen] = useState(false)
  const [letterView, setLetterView] = useState<ChristmasLetterViewMode>('original')
  const [letterFocus, setLetterFocus] = useState<LetterFocus>('main')
  const [archiveTab, setArchiveTab] = useState<ArchiveTab>('main')
  const [consoleOpen, setConsoleOpen] = useState(false)
  const [giftParticles, setGiftParticles] = useState(false)
  const [physicalRevealedCount, setPhysicalRevealedCount] = useState(0)
  const [activePhysicalGift, setActivePhysicalGift] = useState<ChristmasPhysicalGift | null>(null)
  const [missingGiftLetterHint, setMissingGiftLetterHint] = useState(false)
  const [savingExhibit, setSavingExhibit] = useState(false)
  const [theaterOfferOpen, setTheaterOfferOpen] = useState(false)
  const [theaterLengthOpen, setTheaterLengthOpen] = useState(false)
  const [theaterGenDraft, setTheaterGenDraft] = useState<ChristmasTheaterGenOptions>(() =>
    defaultChristmasTheaterGenOptions(),
  )
  /** 目标字数手动输入草稿（失焦/确认时再钳制） */
  const [theaterCharsInput, setTheaterCharsInput] = useState(
    String(CHRISTMAS_THEATER_CHARS_DEFAULT),
  )
  const [theaterWriting, setTheaterWriting] = useState(false)
  const [theaterError, setTheaterError] = useState<string | null>(null)
  /** 「先不了」后高亮顶部「圣诞小剧场」入口 */
  const [theaterNavGuideOpen, setTheaterNavGuideOpen] = useState(false)
  const pendingTheaterOfferRef = useRef(false)
  const theaterOfferShownSessionRef = useRef(false)
  const theaterOfferTimerRef = useRef<number | null>(null)
  const runningRef = useRef(false)
  const letterFontPxRef = useRef(letterFontPx)
  letterFontPxRef.current = letterFontPx

  const revokeAlbumPreviews = useCallback(() => {
    setAlbumPreviewUrls((prev) => {
      for (const u of prev) URL.revokeObjectURL(u)
      return []
    })
  }, [])

  const giftGroupControls = useAnimationControls()
  const lidControls = useAnimationControls()
  const boxControls = useAnimationControls()
  const ribbonHControls = useAnimationControls()
  const ribbonVControls = useAnimationControls()
  const bowControls = useAnimationControls()

  const viewingGiftThoughts =
    (phase === 'giftLetter' || (phase === 'archive' && archiveTab === 'giftThoughts')) &&
    Boolean(letter?.giftThoughtsLetter?.body?.trim())
  const focusedLetter: ChristmasLetterFields | null = viewingGiftThoughts
    ? letter!.giftThoughtsLetter!
    : letter
  const inArchive = phase === 'archive' && christmasLetterArchiveReady(letter)
  const selectedPhysicalGifts = resolveSelectedChristmasPhysicalGifts(letter?.physicalGiftIds)
  const activeHandFontStack = resolveChristmasLetterHandFontStack(focusedLetter, letterView)
  const handwrittenFontBase = {
    fontFamily: activeHandFontStack,
    fontSynthesis: 'none' as const,
  }
  const letterFontStyle = {
    ...handwrittenFontBase,
    fontSize: letterFontPx,
    lineHeight: 1.9,
  }
  const titleFontStyle = {
    ...handwrittenFontBase,
    fontSize: letterFontPx + 4,
    lineHeight: 1.35,
  }

  useEffect(() => {
    if (!open) return
    if (withCeremony) markChristmasAutoOfferedTodayForUser()
    setPhase(withCeremony ? 'ceremony' : 'pick')
    setSelected(null)
    setLetter(null)
    setError(null)
    setSaveHint(null)
    setConfirmRegenOpen(false)
    setSaveAlbumChoiceOpen(false)
    setLetterView('original')
    setLetterFocus('main')
    setArchiveTab('main')
    setConsoleOpen(false)
    setGiftParticles(false)
    setPhysicalRevealedCount(0)
    setActivePhysicalGift(null)
    setMissingGiftLetterHint(false)
    setSavingExhibit(false)
    setTheaterOfferOpen(false)
    setTheaterLengthOpen(false)
    setTheaterGenDraft(defaultChristmasTheaterGenOptions())
    setTheaterCharsInput(String(CHRISTMAS_THEATER_CHARS_DEFAULT))
    setTheaterWriting(false)
    setTheaterError(null)
    setTheaterNavGuideOpen(false)
    pendingTheaterOfferRef.current = false
    theaterOfferShownSessionRef.current = false
    if (theaterOfferTimerRef.current != null) {
      window.clearTimeout(theaterOfferTimerRef.current)
      theaterOfferTimerRef.current = null
    }
    setLetterFontPx(CHRISTMAS_LETTER_BODY_FONT_DEFAULT)
    setSavedLetterIds(listSavedChristmasLetterIds())
    setLoadingList(true)
    revokeAlbumPreviews()
    let cancelled = false
    void ensureChristmasLetterFontsLoaded().then((ok) => {
      if (!cancelled && ok) setFontTick((n) => n + 1)
    })
    void (async () => {
      await hydrateChristmasLetterStore()
      if (cancelled) return
      setSavedLetterIds(listSavedChristmasLetterIds())
      try {
        const rows = await listChristmasGiftCharacters()
        if (!cancelled) setCharacters(rows)
      } catch {
        if (!cancelled) setCharacters([])
      } finally {
        if (!cancelled) setLoadingList(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open, withCeremony, revokeAlbumPreviews])

  useEffect(() => {
    if (!open || !focusedLetter) return
    let cancelled = false
    void ensureChristmasLetterFontsLoaded(focusedLetter, letterView).then((ok) => {
      if (!cancelled && ok) setFontTick((n) => n + 1)
    })
    return () => {
      cancelled = true
    }
  }, [open, focusedLetter, letterView])

  useEffect(() => {
    return () => {
      if (theaterOfferTimerRef.current != null) {
        window.clearTimeout(theaterOfferTimerRef.current)
        theaterOfferTimerRef.current = null
      }
      pendingTheaterOfferRef.current = false
    }
  }, [])

  const persistLetterFont = useCallback(
    async (px: number, base?: ChristmasLetterResult | null) => {
      const src = base ?? letter
      if (!selected || !src) return
      const pxClamped = clampChristmasLetterBodyFontPx(px)
      const next: ChristmasLetterResult = {
        ...src,
        bodyFontPx: pxClamped,
        giftThoughtsLetter: src.giftThoughtsLetter?.body?.trim()
          ? { ...src.giftThoughtsLetter, bodyFontPx: pxClamped }
          : src.giftThoughtsLetter,
      }
      setLetter(next)
      await saveChristmasLetterAsync(selected.id, next)
      setSavedLetterIds(listSavedChristmasLetterIds())
    },
    [letter, selected],
  )

  const handleLetterFontChange = useCallback(
    (raw: number) => {
      const px = clampChristmasLetterBodyFontPx(raw)
      setLetterFontPx(px)
      void persistLetterFont(px)
    },
    [persistLetterFont],
  )

  const markArchiveReady = useCallback(
    async (base?: ChristmasLetterResult | null) => {
      const src = base ?? letter
      if (!selected || !src?.body?.trim()) return src
      if (src.archiveReady) return src
      const next: ChristmasLetterResult = { ...src, archiveReady: true }
      setLetter(next)
      await saveChristmasLetterAsync(selected.id, next)
      setSavedLetterIds(listSavedChristmasLetterIds())
      return next
    },
    [letter, selected],
  )

  const persistLetterThenSaveAlbum = useCallback(
    async (mode: SaveAlbumMode) => {
      if (!letter) {
        onClose()
        return
      }
      const px = clampChristmasLetterBodyFontPx(letterFontPx)
      const withFont: ChristmasLetterResult = {
        ...letter,
        bodyFontPx: px,
        giftThoughtsLetter: letter.giftThoughtsLetter?.body?.trim()
          ? { ...letter.giftThoughtsLetter, bodyFontPx: px }
          : letter.giftThoughtsLetter,
      }
      if (selected) {
        await saveChristmasLetterAsync(selected.id, withFont)
        setSavedLetterIds(listSavedChristmasLetterIds())
      }
      setLetter(withFont)
      setSavingAlbum(true)
      setSaveAlbumChoiceOpen(false)
      const exportSource: ChristmasLetterFields =
        viewingGiftThoughts && withFont.giftThoughtsLetter?.body?.trim()
          ? withFont.giftThoughtsLetter
          : withFont
      const modeHint =
        mode === 'both' ? '原文 + 中文各一张' : mode === 'zh' ? '中文译本' : '原文'
      setSaveHint(`正在按当前字号保存${modeHint}到相册…`)
      try {
        const name = selected?.name?.trim() || selected?.wechatNickname?.trim() || 'TA'
        const variants: ChristmasLetterAlbumVariant[] = []
        if (mode === 'original' || mode === 'both') {
          variants.push({
            letter: pickChristmasLetterDisplay(exportSource, 'original'),
            label: exportSource.languageLabel?.trim() || '原文',
            fontStack: resolveChristmasLetterHandFontStack(exportSource, 'original'),
            view: 'original',
          })
        }
        if (mode === 'zh' || mode === 'both') {
          const zhView = pickChristmasLetterDisplay(exportSource, 'zh')
          if (zhView.body?.trim()) {
            variants.push({
              letter: zhView,
              label: '中文',
              fontStack: resolveChristmasLetterHandFontStack(exportSource, 'zh'),
              view: 'zh',
            })
          }
        }
        if (!variants.length) {
          setSaveHint('没有可保存的手写信内容')
          return
        }
        const res = await saveChristmasLetterVariantsToAlbum(variants, name)
        setSaveHint(res.message || (res.ok ? '请保存到系统相册' : '保存失败'))
        const urls = res.previewUrls?.length
          ? res.previewUrls
          : res.previewUrl
            ? [res.previewUrl]
            : []
        if (urls.length) {
          revokeAlbumPreviews()
          setAlbumPreviewUrls(urls)
          return
        }
        if (res.ok) onClose()
      } finally {
        setSavingAlbum(false)
      }
    },
    [letter, letterFontPx, onClose, revokeAlbumPreviews, selected, viewingGiftThoughts],
  )

  const handleKeepLetter = useCallback(async () => {
    if (!letter) {
      onClose()
      return
    }
    const exportCheck =
      viewingGiftThoughts && letter.giftThoughtsLetter?.body?.trim()
        ? letter.giftThoughtsLetter
        : letter
    if (christmasLetterCanConvertToZh(exportCheck)) {
      setSaveAlbumChoiceOpen(true)
      return
    }
    await persistLetterThenSaveAlbum('original')
  }, [letter, onClose, persistLetterThenSaveAlbum, viewingGiftThoughts])

  const handleSaveExhibitImage = useCallback(
    async (imageUrl: string, title: string) => {
      setSavingExhibit(true)
      setSaveHint(`正在准备「${title}」…`)
      try {
        const res = await fetch(imageUrl)
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        revokeAlbumPreviews()
        setAlbumPreviewUrls([url])
        setSaveHint(null)
      } catch {
        setSaveHint('展品图准备失败，可长按图片另存')
      } finally {
        setSavingExhibit(false)
      }
    },
    [revokeAlbumPreviews],
  )

  const maybeOfferTheater = useCallback(
    (src?: ChristmasLetterResult | null) => {
      const row = src ?? letter
      if (!row?.archiveReady) return
      if (row.theater?.body?.trim()) return
      if (row.theaterOfferDismissed) return
      if (theaterOfferShownSessionRef.current) return
      if (theaterOfferOpen || theaterLengthOpen || theaterWriting) return
      theaterOfferShownSessionRef.current = true
      pendingTheaterOfferRef.current = true
      setTheaterNavGuideOpen(false)
      if (theaterOfferTimerRef.current != null) {
        window.clearTimeout(theaterOfferTimerRef.current)
        theaterOfferTimerRef.current = null
      }
      // 拆开礼物心思信后，至少读 10 秒再询问是否看小剧场
      theaterOfferTimerRef.current = window.setTimeout(() => {
        theaterOfferTimerRef.current = null
        if (pendingTheaterOfferRef.current) {
          setTheaterOfferOpen(true)
          pendingTheaterOfferRef.current = false
        }
      }, 10_000)
    },
    [letter, theaterOfferOpen, theaterLengthOpen, theaterWriting],
  )

  const openTheaterLengthPanel = useCallback(
    (seed?: Partial<ChristmasTheaterGenOptions> | null) => {
      setTheaterError(null)
      const next = defaultChristmasTheaterGenOptions({
        ...defaultChristmasTheaterGenOptions(letter?.theater?.genOptions),
        ...seed,
      })
      setTheaterGenDraft(next)
      setTheaterCharsInput(String(next.targetChars))
      setTheaterOfferOpen(false)
      setTheaterLengthOpen(true)
    },
    [letter?.theater?.genOptions],
  )

  const handleArchiveTabChange = useCallback(
    (tab: ArchiveTab) => {
      setPhase('archive')
      setArchiveTab(tab)
      setLetterView('original')
      if (tab === 'theater') setTheaterNavGuideOpen(false)
      if (tab === 'giftThoughts') {
        setLetterFocus('giftThoughts')
      } else {
        setLetterFocus('main')
      }
      // 未生成时点进「圣诞小剧场」直接弹出字数设定
      if (tab === 'theater' && !letter?.theater?.body?.trim()) {
        window.setTimeout(() => openTheaterLengthPanel(), 0)
      }
    },
    [letter?.theater?.body, openTheaterLengthPanel],
  )

  const persistLetterPatch = useCallback(
    async (patch: Partial<ChristmasLetterResult>) => {
      if (!selected || !letter) return null
      const next: ChristmasLetterResult = { ...letter, ...patch }
      setLetter(next)
      await saveChristmasLetterAsync(selected.id, next)
      setSavedLetterIds(listSavedChristmasLetterIds())
      return next
    },
    [letter, selected],
  )

  const handleTheaterOfferYes = useCallback(() => {
    setTheaterNavGuideOpen(false)
    openTheaterLengthPanel()
  }, [openTheaterLengthPanel])

  const handleTheaterOfferNo = useCallback(() => {
    setTheaterOfferOpen(false)
    setTheaterNavGuideOpen(true)
    void persistLetterPatch({ theaterOfferDismissed: true })
  }, [persistLetterPatch])

  const dismissTheaterNavGuide = useCallback(() => {
    setTheaterNavGuideOpen(false)
  }, [])

  const startTheaterGeneration = useCallback(async () => {
    if (!selected || !letter?.body?.trim()) {
      setTheaterError('请先生成并保存手写信，再写小剧场。')
      return
    }
    const who = selected.name?.trim() || selected.wechatNickname?.trim() || 'TA'
    const typedChars = Number(String(theaterCharsInput).trim())
    if (!Number.isFinite(typedChars) || typedChars <= 0) {
      setTheaterError(
        `请填写有效目标字数（${CHRISTMAS_THEATER_CHARS_MIN}–${CHRISTMAS_THEATER_CHARS_MAX}）。`,
      )
      return
    }
    const genOptions = defaultChristmasTheaterGenOptions({
      ...theaterGenDraft,
      targetChars: typedChars,
    })
    setTheaterGenDraft(genOptions)
    setTheaterCharsInput(String(genOptions.targetChars))
    if (genOptions.returnGiftEnabled && !genOptions.returnGift) {
      setTheaterError('已选择回赠礼物，请填写你要回赠给 TA 的礼物。')
      return
    }
    setTheaterLengthOpen(false)
    setTheaterWriting(true)
    setTheaterError(null)
    setWritingHint(`正在写下${who}与你的圣诞小剧场（目标 ${genOptions.targetChars} 字，不足会自动续写）…`)
    logChristmasConsole(
      'info',
      `开始生成「${who}」圣诞小剧场 · 目标≈${genOptions.targetChars}字 · 人称=${genOptions.perspective} · NPC=${genOptions.allowNpc ? '开' : '关'} · 回赠=${genOptions.returnGiftEnabled ? genOptions.returnGift : '关'}`,
    )
    try {
      const [cfg, bundle] = await Promise.all([
        loadResolvedApiConfig('chatCard'),
        loadAccountsBundle(),
      ])
      if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
        throw new Error('请先在 API 设置中配置可用模型')
      }
      const wechatAccountId =
        selected.wechatAccountId?.trim() || bundle?.currentAccountId?.trim() || null
      const account = wechatAccountId
        ? bundle?.accounts.find((a) => a.accountId === wechatAccountId) ?? null
        : null
      const { resolveAccountSessionIdentityId } = await import('../wechat/wechatAccountPersistence')
      const pid =
        selected.playerIdentityId?.trim() ||
        (account ? resolveAccountSessionIdentityId(account) : '') ||
        '__none__'
      let playerIdentity = null as Awaited<ReturnType<typeof personaDb.getPlayerIdentity>>
      if (pid && pid !== '__none__') {
        playerIdentity = await personaDb.getPlayerIdentity(pid)
      }
      const playerDisplayName = formatPlayerIdentityDisplayName(playerIdentity, pid) || '你'
      const theater = await generateChristmasTheater({
        character: selected,
        playerIdentity,
        playerDisplayName,
        wechatAccountId,
        apiConfig: cfg,
        letter,
        genOptions,
      })
      await persistLetterPatch({ theater, theaterOfferDismissed: false })
      setArchiveTab('theater')
      setPhase('archive')
      logChristmasConsole('info', `「${who}」圣诞小剧场已生成`)
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e)
      logChristmasConsole('error', raw)
      setTheaterError(raw || '小剧场生成失败')
      setTheaterLengthOpen(true)
    } finally {
      setTheaterWriting(false)
    }
  }, [selected, letter, theaterGenDraft, theaterCharsInput, persistLetterPatch])

  const resetPhysicalGiftProgress = useCallback(() => {
    setPhysicalRevealedCount(0)
    setActivePhysicalGift(null)
    setMissingGiftLetterHint(false)
  }, [])

  const startLetterGeneration = useCallback(async (character: Character) => {
    const who = character.name?.trim() || character.wechatNickname?.trim() || 'TA'
    setPhase('writing')
    setWritingHint(`正在为${who}挑选圣诞礼物…`)
    setError(null)
    setSaveHint(null)
    setLetterFocus('main')
    setArchiveTab('main')
    resetPhysicalGiftProgress()
    logChristmasConsole('info', `开始为「${who}」挑礼物并生成双封圣诞手写信…`)
    try {
      const [cfg, bundle] = await Promise.all([loadResolvedApiConfig('chatCard'), loadAccountsBundle()])
      if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
        throw new Error('请先在 API 设置中配置可用模型')
      }
      logChristmasConsole('info', `API 模型=${cfg.modelId} · url=${cfg.apiUrl.slice(0, 64)}`)
      const wechatAccountId =
        character.wechatAccountId?.trim() || bundle?.currentAccountId?.trim() || null
      const account = wechatAccountId
        ? bundle?.accounts.find((a) => a.accountId === wechatAccountId) ?? null
        : null
      const { resolveAccountSessionIdentityId } = await import('../wechat/wechatAccountPersistence')
      const pid =
        character.playerIdentityId?.trim() ||
        (account ? resolveAccountSessionIdentityId(account) : '') ||
        '__none__'

      let playerIdentity = null as Awaited<ReturnType<typeof personaDb.getPlayerIdentity>>
      if (pid && pid !== '__none__') {
        playerIdentity = await personaDb.getPlayerIdentity(pid)
      }
      const playerDisplayName = formatPlayerIdentityDisplayName(playerIdentity, pid) || '你'

      // 提示切换：挑礼物在 generate 内部先跑；稍后模型开始写信
      window.setTimeout(() => {
        setWritingHint(`正在写下${who}的两封圣诞信…`)
      }, 600)

      const keepArchive = letter?.archiveReady === true
      const result = await generateChristmasHandLetter({
        character,
        playerIdentity,
        playerDisplayName,
        wechatAccountId,
        apiConfig: cfg,
        preferPhysicalGiftIds:
          keepArchive && letter?.physicalGiftIds?.length ? letter.physicalGiftIds : null,
      })
      const px = clampChristmasLetterBodyFontPx(letterFontPxRef.current)
      const withFont: ChristmasLetterResult = {
        ...result,
        bodyFontPx: px,
        // 重新生成信件时保留展馆解锁 / 小剧场，避免再拆一遍礼物
        archiveReady: keepArchive,
        theater: letter?.theater?.body?.trim() ? letter.theater : result.theater,
        theaterOfferDismissed: letter?.theaterOfferDismissed === true,
        physicalGiftIds: result.physicalGiftIds,
        giftThoughtsLetter: result.giftThoughtsLetter?.body?.trim()
          ? { ...result.giftThoughtsLetter, bodyFontPx: px }
          : result.giftThoughtsLetter,
      }
      await saveChristmasLetterAsync(character.id, withFont)
      setSavedLetterIds(listSavedChristmasLetterIds())
      setLetter(withFont)
      setLetterFontPx(px)
      setLetterView('original')
      setLetterFocus('main')
      setArchiveTab('main')
      if (christmasLetterArchiveReady(withFont)) {
        setPhase('archive')
      } else {
        setPhase('letter')
      }
      logChristmasConsole(
        'info',
        `「${who}」双封手写信已生成并打开 · 礼物信=${christmasLetterHasGiftThoughts(withFont) ? '有' : '无'} · 展馆=${withFont.archiveReady ? '已解锁' : '未解锁'}`,
      )
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e)
      logChristmasConsole('error', raw)
      let friendly = raw || '写信失败'
      if (/内容安全|安全政策|安全过滤|content[_\s-]?filter|content policy|safety|moderation|blocked|审核|违规/i.test(raw)) {
        friendly =
          '当前 API 线路的内容安全策略拦截了这次写信（常见于人设/近期聊天含敏感内容）。可换模型后再试，或点重试。'
      } else if (
        /模型没有返回可用正文|message\.content长度=0|content预览=（空）|流式响应未解析到正文|空流式响应/i.test(
          raw,
        )
      ) {
        friendly =
          '这次模型没有写出信的正文（接口通了，但内容是空的）。常见于「思考/推理」类模型把额度耗在心里想、或当前线路不稳定。请换一个普通聊天模型后再点重试。可打开下方控制台查看本次返回摘要。'
      } else if (/未配置 AI API|请先在 API 设置/i.test(raw)) {
        friendly = '请先在 API 设置里配置可用的聊天模型，再回来打开礼物。'
      }
      setError(friendly)
      setPhase('error')
    }
  }, [letter?.archiveReady, resetPhysicalGiftProgress])

  const handlePick = useCallback(
    async (c: Character) => {
      setSelected(c)
      setSaveHint(null)
      resetPhysicalGiftProgress()
      setLetterFocus('main')
      setArchiveTab('main')
      const existing = await loadSavedChristmasLetterAsync(c.id)
      if (existing) {
        const px = clampChristmasLetterBodyFontPx(existing.bodyFontPx)
        const migrated: ChristmasLetterResult = {
          ...existing,
          body: ensureChristmasStickersInBody(existing.body),
          bodyFontPx: px,
          giftNote: '',
          archiveReady: existing.archiveReady === true,
          giftThoughtsLetter: existing.giftThoughtsLetter?.body?.trim()
            ? {
                ...existing.giftThoughtsLetter,
                body: existing.giftThoughtsLetter.body,
                bodyFontPx: clampChristmasLetterBodyFontPx(
                  existing.giftThoughtsLetter.bodyFontPx ?? px,
                ),
              }
            : existing.giftThoughtsLetter ?? null,
        }
        setLetter(migrated)
        setLetterFontPx(px)
        setLetterView('original')
        void saveChristmasLetterAsync(c.id, migrated)
        setSavedLetterIds(listSavedChristmasLetterIds())
        if (christmasLetterArchiveReady(migrated)) {
          setPhase('archive')
          setArchiveTab('main')
          setLetterFocus('main')
        } else {
          setPhase('letter')
        }
        return
      }
      setLetter(null)
      setPhase('gift')
      setGiftParticles(false)
      void giftGroupControls.set({ x: 0, rotate: 0 })
      void lidControls.set({ y: 0, rotate: 0, rotateX: 0, opacity: 1, scale: 1 })
      void boxControls.set({ scale: 1, opacity: 1 })
      void ribbonHControls.set({ scaleX: 1, x: 0, opacity: 1 })
      void ribbonVControls.set({ scaleY: 1, y: 0, opacity: 1 })
      void bowControls.set({ scale: 1, opacity: 1, rotate: 0 })
    },
    [
      resetPhysicalGiftProgress,
      giftGroupControls,
      lidControls,
      boxControls,
      ribbonHControls,
      ribbonVControls,
      bowControls,
    ],
  )

  const handleEnterGiftsIntro = useCallback(() => {
    resetPhysicalGiftProgress()
    setLetterFocus('main')
    setPhase('giftsIntro')
  }, [resetPhysicalGiftProgress])

  const handleTapPhysicalGiftBox = useCallback(() => {
    if (activePhysicalGift) return
    const gifts = resolveSelectedChristmasPhysicalGifts(letter?.physicalGiftIds)
    if (physicalRevealedCount >= gifts.length) return
    const next = gifts[physicalRevealedCount]
    if (!next) return
    setActivePhysicalGift(next)
  }, [activePhysicalGift, physicalRevealedCount, letter?.physicalGiftIds])

  const handleDismissPhysicalGift = useCallback(() => {
    if (!activePhysicalGift) return
    const total = resolveSelectedChristmasPhysicalGifts(letter?.physicalGiftIds).length
    setPhysicalRevealedCount((n) => Math.min(n + 1, total))
    setActivePhysicalGift(null)
  }, [activePhysicalGift, letter?.physicalGiftIds])

  const handleOpenGiftEnvelope = useCallback(() => {
    if (!christmasLetterHasGiftThoughts(letter)) {
      setMissingGiftLetterHint(true)
      return
    }
    setMissingGiftLetterHint(false)
    setLetterFocus('giftThoughts')
    setLetterView('original')
    void (async () => {
      const next = await markArchiveReady(letter)
      setArchiveTab('giftThoughts')
      setPhase('archive')
      // 第一次过完第二封信（或尚未生成过小剧场）：询问是否看圣诞小剧场
      maybeOfferTheater(next ?? letter)
    })()
  }, [letter, markArchiveReady, maybeOfferTheater])

  const handleUnwrapGift = useCallback(async () => {
    if (!selected || runningRef.current) return
    runningRef.current = true
    try {
      // 1) 礼盒轻微晃动
      await giftGroupControls.start({
        rotate: [0, -5, 5, -4, 3, -1.5, 0],
        x: [0, -4, 4, -3, 2, 0],
        transition: { duration: 0.55, ease: 'easeInOut' },
      })

      // 2) 丝带解开（横带左右抽离、竖带上抽，蝴蝶结弹开）
      void bowControls.start({
        scale: [1, 1.15, 0.4],
        opacity: [1, 1, 0],
        rotate: [0, -18, 28],
        transition: { duration: 0.45, ease: 'easeIn' },
      })
      await Promise.all([
        ribbonHControls.start({
          scaleX: 0.08,
          x: [0, 28],
          opacity: 0,
          transition: { duration: 0.48, ease: [0.4, 0, 0.7, 1] },
        }),
        ribbonVControls.start({
          scaleY: 0.08,
          y: [0, -36],
          opacity: 0,
          transition: { duration: 0.48, ease: [0.4, 0, 0.7, 1] },
        }),
      ])

      // 3) 盒盖打开
      await lidControls.start({
        y: -118,
        rotate: -18,
        opacity: 0.2,
        transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      })

      // 4) 雪花 / 星光粒子 + 盒身轻轻一顿
      setGiftParticles(true)
      await boxControls.start({
        scale: 0.97,
        transition: { duration: 0.28 },
      })

      window.setTimeout(() => setGiftParticles(false), 2800)
      setPhase('confirm')
    } finally {
      runningRef.current = false
    }
  }, [
    selected,
    giftGroupControls,
    bowControls,
    ribbonHControls,
    ribbonVControls,
    lidControls,
    boxControls,
  ])

  const handleConfirmGenerate = useCallback(() => {
    if (!selected) return
    void startLetterGeneration(selected)
  }, [selected, startLetterGeneration])

  /** 返回上一级；仅在选角色页才真正关闭回桌面 */
  const handleBack = useCallback(() => {
    if (albumPreviewUrls.length > 0) {
      revokeAlbumPreviews()
      return
    }
    if (saveAlbumChoiceOpen) {
      setSaveAlbumChoiceOpen(false)
      return
    }
    if (confirmRegenOpen) {
      setConfirmRegenOpen(false)
      return
    }
    if (consoleOpen) {
      setConsoleOpen(false)
      return
    }
    if (missingGiftLetterHint) {
      setMissingGiftLetterHint(false)
      return
    }
    if (activePhysicalGift) {
      handleDismissPhysicalGift()
      return
    }
    if (theaterWriting) return
    if (theaterOfferOpen) {
      void handleTheaterOfferNo()
      return
    }
    if (theaterNavGuideOpen) {
      setTheaterNavGuideOpen(false)
      return
    }
    // 礼物信已打开、小剧场询问尚在 10 秒等待中：返回时取消询问
    if (pendingTheaterOfferRef.current) {
      pendingTheaterOfferRef.current = false
      if (theaterOfferTimerRef.current != null) {
        window.clearTimeout(theaterOfferTimerRef.current)
        theaterOfferTimerRef.current = null
      }
    }
    if (theaterLengthOpen) {
      setTheaterLengthOpen(false)
      return
    }

    switch (phase) {
      case 'ceremony':
        setPhase('pick')
        return
      case 'pick':
        onClose()
        return
      case 'gift':
        setSelected(null)
        setPhase('pick')
        return
      case 'confirm':
        setPhase('gift')
        setGiftParticles(false)
        void giftGroupControls.set({ x: 0, rotate: 0 })
        void lidControls.set({ y: 0, rotate: 0, rotateX: 0, opacity: 1, scale: 1 })
        void boxControls.set({ scale: 1, opacity: 1 })
        void ribbonHControls.set({ scaleX: 1, x: 0, opacity: 1 })
        void ribbonVControls.set({ scaleY: 1, y: 0, opacity: 1 })
        void bowControls.set({ scale: 1, opacity: 1, rotate: 0 })
        return
      case 'writing':
        // 生成中不允许中途退出到半成品页，退回选角色
        setPhase('pick')
        setSelected(null)
        return
      case 'error':
        setPhase('pick')
        setSelected(null)
        return
      case 'letter':
        setSelected(null)
        setLetter(null)
        setLetterFocus('main')
        setPhase('pick')
        return
      case 'giftsIntro':
        setPhase('letter')
        setLetterFocus('main')
        return
      case 'giftsReveal':
        if (physicalRevealedCount > 0) {
          setPhysicalRevealedCount(0)
          setActivePhysicalGift(null)
        }
        setPhase('giftsIntro')
        return
      case 'giftLetter':
        setPhase('giftsReveal')
        setLetterFocus('main')
        return
      case 'archive':
        setSelected(null)
        setLetter(null)
        setArchiveTab('main')
        setLetterFocus('main')
        setPhase('pick')
        return
      default:
        onClose()
    }
  }, [
    albumPreviewUrls.length,
    revokeAlbumPreviews,
    saveAlbumChoiceOpen,
    confirmRegenOpen,
    consoleOpen,
    missingGiftLetterHint,
    activePhysicalGift,
    handleDismissPhysicalGift,
    theaterWriting,
    theaterOfferOpen,
    handleTheaterOfferNo,
    theaterNavGuideOpen,
    theaterLengthOpen,
    phase,
    onClose,
    giftGroupControls,
    lidControls,
    boxControls,
    ribbonHControls,
    ribbonVControls,
    bowControls,
    physicalRevealedCount,
  ])

  if (!open) return null

  const charName = selected?.name?.trim() || selected?.wechatNickname?.trim() || 'TA'

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[2100] flex flex-col overflow-hidden"
        style={{
          position: 'fixed',
          background:
            'linear-gradient(165deg, #071410 0%, #0f241c 42%, #0a1812 100%)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {phase === 'ceremony' ? (
          <ChristmasCeremonyIntro
            open
            onFinished={() => setPhase('pick')}
            onSkip={() => setPhase('pick')}
          />
        ) : null}

        {/* 暖金烛光 */}
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              'radial-gradient(ellipse 70% 45% at 50% -5%, rgba(201, 162, 39, 0.28), transparent 55%), radial-gradient(ellipse 50% 35% at 15% 90%, rgba(34, 90, 58, 0.35), transparent 50%)',
          }}
        />

        {phase !== 'ceremony' ? (
          <header className="relative z-10 flex flex-col items-center px-4 pb-3 pt-[max(16px,env(safe-area-inset-top,0px))]">
            <div className="relative flex min-h-[52px] w-full items-start justify-between gap-2">
              <div className="relative z-[1] flex items-center gap-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleBack}
                  className="shrink-0 text-left text-[12px] tracking-widest text-[#e8d5a3]/90 hover:text-[#f3ecdb]"
                >
                  返回
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleOpen((v) => !v)}
                  className="shrink-0 text-left text-[12px] tracking-widest text-[#9aaa90]/65 hover:text-[#e8d5a3]"
                >
                  {consoleOpen ? '收起' : '控制台'}
                </button>
              </div>
              <div className="pointer-events-none absolute inset-x-0 top-0 text-center">
                <p className="text-[10px] tracking-[0.48em] text-[#8aab90]/80">UNDER THE TREE</p>
                <h1 className="mt-1.5 text-[20px] font-medium tracking-[0.12em] text-[#eef3ec]">
                  树下的礼物
                </h1>
                <div
                  className="mx-auto mt-2 h-px w-16"
                  style={{ background: 'linear-gradient(90deg, transparent, #c9a227, transparent)' }}
                />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="relative z-[1] shrink-0 pt-0.5 text-right text-[12px] tracking-widest text-[#9aaa90]/65 hover:text-[#eef3ec]"
              >
                关闭
              </button>
            </div>
          </header>
        ) : null}

        {phase !== 'ceremony' ? (
          <div className="relative z-10 flex min-h-0 flex-1 flex-col px-4 pb-[max(16px,env(safe-area-inset-bottom,0px))]">
            {phase === 'pick' ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <p className="mb-3 shrink-0 text-center text-[12px] leading-relaxed text-[#a8c0b0]/85">
                  树上挂着 TA 们的小像，像尚未拆开的冬天。
                  <br />
                  点一枚挂饰，领取属于你们的圣诞。
                </p>
                {loadingList ? (
                  <p className="py-10 text-center text-[13px] text-[#6a8a74]/55">载入通讯录人设…</p>
                ) : characters.length === 0 ? (
                  <p className="py-10 text-center text-[13px] text-[#6a8a74]/55">
                    暂无人设角色。请先在通讯录创建角色后再来。
                  </p>
                ) : (
                  <ChristmasCharacterTreePick
                    characters={characters}
                    savedLetterIds={savedLetterIds}
                    onPick={handlePick}
                  />
                )}
              </div>
            ) : null}

            {phase === 'gift' || phase === 'confirm' ? (
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
                <p className="mb-6 text-center text-[13px] text-[#d4c49a]/80">
                  {phase === 'gift'
                    ? `${charName} 把礼物放在你面前。轻触礼盒，揭开丝带。`
                    : '礼盒里露出一卷信纸，还夹着几枚圣诞手账贴纸。'}
                </p>

                <div className="relative flex h-[280px] w-[260px] items-end justify-center overflow-visible">
                  {/* 雪花 / 星光粒子 */}
                  {giftParticles
                    ? Array.from({ length: 28 }).map((_, i) => {
                        const isStar = i % 3 === 0
                        const left = 8 + ((i * 37) % 84)
                        const delay = (i % 9) * 0.08
                        const dur = 1.6 + (i % 5) * 0.35
                        return (
                          <motion.span
                            key={`p-${i}`}
                            className="pointer-events-none absolute z-20"
                            style={{
                              left: `${left}%`,
                              top: '8%',
                              width: isStar ? 7 : 3 + (i % 3),
                              height: isStar ? 7 : 3 + (i % 3),
                              borderRadius: isStar ? 1 : 999,
                              background: isStar
                                ? 'radial-gradient(circle, #fff6d0 0%, #c9a227 55%, transparent 75%)'
                                : 'rgba(242, 239, 230, 0.92)',
                              boxShadow: isStar
                                ? '0 0 8px rgba(232, 213, 163, 0.85)'
                                : '0 0 4px rgba(255,255,255,0.45)',
                            }}
                            initial={{ opacity: 0, y: 0, scale: 0.4, rotate: 0 }}
                            animate={{
                              opacity: [0, 1, 0.85, 0],
                              y: [0, 40 + (i % 7) * 22, 150 + (i % 5) * 28],
                              x: [0, ((i % 5) - 2) * 12, ((i % 7) - 3) * 18],
                              scale: [0.4, 1.15, 0.7],
                              rotate: isStar ? [0, 40, 120] : 0,
                            }}
                            transition={{ duration: dur, delay, ease: 'easeOut' }}
                          />
                        )
                      })
                    : null}

                  <motion.div
                    animate={giftGroupControls}
                    className="relative flex h-full w-full items-end justify-center"
                    style={{ transformOrigin: 'center bottom' }}
                  >
                    {/* 盒身 */}
                    <motion.div
                      animate={boxControls}
                      className="relative z-[2] h-[120px] w-[168px] rounded-b-[10px] rounded-t-[4px]"
                      style={{
                        background:
                          'linear-gradient(160deg, #1e4a35 0%, #143528 55%, #0e2a1e 100%)',
                        boxShadow:
                          '0 18px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(201,162,39,0.25)',
                      }}
                    >
                      <motion.div
                        animate={ribbonHControls}
                        className="absolute left-0 right-0 top-1/2 z-[3] h-[14px] -translate-y-1/2"
                        style={{
                          background:
                            'linear-gradient(90deg, #8a6f1a, #e8d5a3 45%, #c9a227 55%, #8a6f1a)',
                          transformOrigin: 'center',
                        }}
                      />
                      <motion.div
                        animate={ribbonVControls}
                        className="absolute bottom-0 left-1/2 top-0 z-[3] w-[14px] -translate-x-1/2"
                        style={{
                          background:
                            'linear-gradient(180deg, #8a6f1a, #e8d5a3 45%, #c9a227 55%, #8a6f1a)',
                          transformOrigin: 'top center',
                        }}
                      />
                    </motion.div>

                    {/* 盒盖 */}
                    <motion.div
                      animate={lidControls}
                      className="absolute bottom-[108px] z-[4] h-[36px] w-[178px] rounded-[4px]"
                      style={{
                        background: 'linear-gradient(180deg, #2a5c42 0%, #1a3f2e 100%)',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
                        transformOrigin: 'center bottom',
                      }}
                    >
                      <motion.div
                        animate={bowControls}
                        className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          background:
                            'radial-gradient(circle at 35% 30%, #f0e0a8, #c9a227 55%, #7a5f14)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                        }}
                      />
                    </motion.div>
                  </motion.div>
                </div>

                {phase === 'gift' ? (
                  <button
                    type="button"
                    onClick={() => void handleUnwrapGift()}
                    className="mt-8 rounded-full border border-[#c9a227]/45 bg-[#c9a227]/15 px-8 py-2.5 text-[13px] tracking-[0.2em] text-[#f3ecdb]"
                  >
                    揭开丝带
                  </button>
                ) : null}

                {phase === 'confirm' ? (
                  <div
                    className="mt-6 w-full max-w-[340px] rounded-[20px] border border-[#c9a227]/30 px-4 py-4"
                    style={{
                      background: 'rgba(15, 36, 28, 0.92)',
                      boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
                    }}
                  >
                    <p className="text-[14px] font-medium tracking-wide text-[#f3ecdb]">
                      是否由 AI 一次生成两封手写信？
                    </p>
                    <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/75">
                      将只请求一次模型：先写节日主信，再写拆礼物后的「礼物心思信」。结合「{charName}」的人设与最近剧情 /
                      记忆。语言优先跟会话「回复输出语言」，否则按人设推断；非简体中文时会同步生成中文译本。生成会消耗
                      API；内容为虚构创作。
                    </p>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPhase('pick')
                          setSelected(null)
                        }}
                        className="flex-1 rounded-full border border-white/15 py-2.5 text-[13px] text-[#d4c49a]/70"
                      >
                        先不打开
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmGenerate}
                        className="flex-1 rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14]"
                      >
                        确认生成并打开
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {phase === 'writing' ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4">
                <motion.div
                  className="size-10 rounded-full border-2 border-[#c9a227]/35 border-t-[#c9a227]"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                />
                <p className="text-[13px] tracking-wide text-[#d4c49a]/85">{writingHint}</p>
              </div>
            ) : null}

            {phase === 'error' ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-[14px] text-[#e8c4c4]">{error || '写信失败'}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => selected && void startLetterGeneration(selected)}
                    className="rounded-full bg-[#c9a227] px-5 py-2 text-[13px] text-[#0c1a14]"
                  >
                    重试
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('pick')}
                    className="rounded-full border border-white/15 px-5 py-2 text-[13px] text-[#d4c49a]/70"
                  >
                    返回
                  </button>
                </div>
              </div>
            ) : null}

            {phase === 'giftsIntro' || phase === 'giftsReveal' ? (
              <ChristmasPhysicalGiftsStage
                mode={phase === 'giftsIntro' ? 'intro' : 'reveal'}
                charName={charName}
                gifts={selectedPhysicalGifts}
                revealedCount={physicalRevealedCount}
                activeGift={activePhysicalGift}
                allRevealed={
                  physicalRevealedCount >= selectedPhysicalGifts.length && !activePhysicalGift
                }
                onContinueFromIntro={() => setPhase('giftsReveal')}
                onTapGiftBox={handleTapPhysicalGiftBox}
                onDismissActiveGift={handleDismissPhysicalGift}
                onOpenEnvelope={handleOpenGiftEnvelope}
              />
            ) : null}

            {missingGiftLetterHint && (phase === 'giftsReveal' || phase === 'giftsIntro') ? (
              <div className="absolute inset-x-4 bottom-[max(24px,env(safe-area-inset-bottom))] z-[26] rounded-[16px] border border-[#c9a227]/35 bg-[#10261c]/95 px-4 py-3">
                <p className="text-[12px] leading-relaxed text-[#e8d5a3]">
                  这封「礼物心思信」还没有生成（可能是旧存档）。请重新生成一次，两封信会在同一次请求里写好。
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMissingGiftLetterHint(false)}
                    className="flex-1 rounded-full border border-white/15 py-2 text-[12px] text-[#d4c49a]/70"
                  >
                    稍后
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMissingGiftLetterHint(false)
                      if (!selected) return
                      setConfirmRegenOpen(true)
                    }}
                    className="flex-1 rounded-full bg-[#c9a227] py-2 text-[12px] font-medium text-[#0c1a14]"
                  >
                    去重新生成
                  </button>
                </div>
              </div>
            ) : null}

            {phase === 'archive' && archiveTab === 'museum' && letter ? (
              <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
                <ChristmasGiftArchiveNav
                  tab={archiveTab}
                  hasGiftLetter={christmasLetterHasGiftThoughts(letter)}
                  hasTheater={Boolean(letter.theater?.body?.trim())}
                  onChange={handleArchiveTabChange}
                  highlightTheater={theaterNavGuideOpen}
                  onDismissTheaterHighlight={dismissTheaterNavGuide}
                />
                <ChristmasGiftMuseum
                  charName={charName}
                  gifts={selectedPhysicalGifts}
                  savingExhibit={savingExhibit}
                  onOpenGiftLetter={() => handleArchiveTabChange('giftThoughts')}
                  onSaveExhibitImage={(url, title) => void handleSaveExhibitImage(url, title)}
                />
              </div>
            ) : null}

            {phase === 'archive' && archiveTab === 'theater' && letter ? (
              <div className="relative z-[2] flex min-h-0 flex-1 flex-col">
                <ChristmasGiftArchiveNav
                  tab={archiveTab}
                  hasGiftLetter={christmasLetterHasGiftThoughts(letter)}
                  hasTheater={Boolean(letter.theater?.body?.trim())}
                  onChange={handleArchiveTabChange}
                  highlightTheater={theaterNavGuideOpen}
                  onDismissTheaterHighlight={dismissTheaterNavGuide}
                />
                {letter.theater?.body?.trim() ? (
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div
                      className="min-h-0 flex-1 overflow-y-auto rounded-[16px] border border-[#c9a227]/28 px-4 py-5"
                      style={{
                        background:
                          'linear-gradient(165deg, rgba(246, 240, 226, 0.96) 0%, rgba(236, 226, 204, 0.94) 100%)',
                        boxShadow: '0 16px 40px rgba(0,0,0,0.28)',
                      }}
                    >
                      <p className="text-center text-[10px] tracking-[0.36em] text-[#1e4a35]/70">
                        CHRISTMAS THEATER
                      </p>
                      <h2 className="mt-3 text-center text-[18px] font-medium leading-snug tracking-[0.06em] text-[#14241c]">
                        {letter.theater.title}
                      </h2>
                      <div className="mt-5 whitespace-pre-wrap text-[14px] leading-[1.95] text-[#1a2e24]">
                        {letter.theater.body}
                      </div>
                      <p className="mt-6 text-right text-[11px] text-[#5a6e60]">
                        {letter.theater.signedAt}
                        {letter.theater.charCount
                          ? ` · 约 ${letter.theater.charCount} 字`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={theaterWriting}
                      onClick={() => openTheaterLengthPanel(letter.theater?.genOptions)}
                      className="mt-3 shrink-0 border border-[#c9a227]/45 bg-[#c9a227]/12 py-2.5 text-[13px] tracking-[0.14em] text-[#e8d5a3] disabled:opacity-45"
                    >
                      重新生成小剧场
                    </button>
                  </div>
                ) : (
                  <div
                    className="flex min-h-[320px] flex-1 flex-col items-center justify-center rounded-[16px] border border-[#c9a227]/35 px-5 py-8 text-center"
                    style={{
                      background: 'rgba(15, 36, 28, 0.96)',
                      boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
                    }}
                  >
                    <p className="text-[10px] tracking-[0.36em] text-[#8aab90]/90">
                      CHRISTMAS THEATER
                    </p>
                    <h2 className="mt-3 text-[16px] font-medium tracking-[0.08em] text-[#f3ecdb]">
                      {charName}与你的圣诞小剧场
                    </h2>
                    <p className="mt-3 max-w-[280px] text-[12px] leading-relaxed text-[#b8a878]/90">
                      还没有写下这一天的故事。点下方设定字数并生成：贴合人设、温暖走心，并把 TA
                      送你的礼物写进剧情。
                    </p>
                    <button
                      type="button"
                      disabled={theaterWriting}
                      onClick={openTheaterLengthPanel}
                      className="mt-5 rounded-full bg-[#c9a227] px-8 py-2.5 text-[13px] font-medium tracking-[0.12em] text-[#0c1a14] disabled:opacity-45"
                    >
                      生成圣诞小剧场
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            {((phase === 'letter' || phase === 'giftLetter') ||
              (phase === 'archive' && archiveTab !== 'museum' && archiveTab !== 'theater')) &&
            focusedLetter &&
            letter ? (
              <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
                {(() => {
                  const shown = pickChristmasLetterDisplay(focusedLetter, letterView)
                  const canZh = christmasLetterCanConvertToZh(focusedLetter)
                  const isGiftThoughts = viewingGiftThoughts
                  const showArchiveNav = inArchive || phase === 'archive'
                  return (
                    <>
                      {showArchiveNav ? (
                        <ChristmasGiftArchiveNav
                          tab={archiveTab}
                          hasGiftLetter={christmasLetterHasGiftThoughts(letter)}
                          hasTheater={Boolean(letter.theater?.body?.trim())}
                          onChange={handleArchiveTabChange}
                          highlightTheater={theaterNavGuideOpen}
                          onDismissTheaterHighlight={dismissTheaterNavGuide}
                        />
                      ) : null}
                      <ChristmasLetterPaper>
                        <p className="text-center text-[10px] tracking-[0.4em] text-[#1e4a35]/70">
                          {isGiftThoughts ? 'GIFTS FROM THE HEART' : 'FIRST CHRISTMAS LETTER'}
                        </p>
                        {focusedLetter.languageLabel ? (
                          <p className="mt-1.5 text-center text-[10px] tracking-[0.18em] text-[#5a6e60]/80">
                            {letterView === 'zh'
                              ? '简体中文译本'
                              : `原文 · ${focusedLetter.languageLabel}`}
                          </p>
                        ) : null}
                        <h2
                          className="mt-3 text-center leading-snug text-[#14241c]"
                          style={titleFontStyle}
                          key={`t-${fontTick}-${letterView}-${phase}-${archiveTab}`}
                        >
                          {shown.title}
                        </h2>
                        <p className="mt-5" style={letterFontStyle}>
                          {shown.greeting}
                        </p>
                        <ChristmasLetterBody body={shown.body} style={letterFontStyle} />
                        <p className="mt-8 text-right" style={letterFontStyle}>
                          {shown.signature}
                        </p>
                        <p
                          className="mt-1 text-right text-[#5a6e60]"
                          style={{
                            ...handwrittenFontBase,
                            fontSize: Math.max(CHRISTMAS_LETTER_BODY_FONT_MIN, letterFontPx - 2),
                            lineHeight: 1.6,
                          }}
                        >
                          {shown.signedAt}
                        </p>
                      </ChristmasLetterPaper>

                      {canZh ? (
                        <button
                          type="button"
                          disabled={savingAlbum}
                          onClick={() =>
                            setLetterView((v) => (v === 'zh' ? 'original' : 'zh'))
                          }
                          className="mt-3 shrink-0 border border-[#c9a227]/40 bg-[#c9a227]/12 py-2.5 text-[13px] tracking-[0.16em] text-[#e8d5a3] disabled:opacity-45"
                        >
                          {letterView === 'zh' ? '查看原文手写信' : '转换成中文'}
                        </button>
                      ) : null}

                      <div className="mt-3 shrink-0 rounded-[12px] border border-[#c9a227]/25 bg-[#10261c]/80 px-3 py-2.5">
                        <div className="mb-1.5 flex items-center justify-between text-[11px] tracking-wide text-[#d4c49a]/80">
                          <span>正文字号</span>
                          <span className="tabular-nums text-[#e8d5a3]">{letterFontPx}px</span>
                        </div>
                        <CommitOnReleaseRangeInput
                          aria-label="手写信正文字号"
                          value={letterFontPx}
                          min={CHRISTMAS_LETTER_BODY_FONT_MIN}
                          max={CHRISTMAS_LETTER_BODY_FONT_MAX}
                          step={1}
                          onDraftChange={(v) => setLetterFontPx(clampChristmasLetterBodyFontPx(v))}
                          onCommit={handleLetterFontChange}
                          className="w-full accent-[#c9a227]"
                        />
                      </div>

                      {saveHint ? (
                        <p className="mt-2 shrink-0 text-center text-[11px] text-[#b8a878]/75">
                          {saveHint}
                        </p>
                      ) : null}

                      <div className="mt-3 flex shrink-0 gap-2">
                        {showArchiveNav ? (
                          <>
                            <button
                              type="button"
                              disabled={!selected || savingAlbum}
                              onClick={() => {
                                if (!selected) return
                                setConfirmRegenOpen(true)
                              }}
                              className="border border-[#c9a227]/45 bg-[#c9a227]/12 px-3 py-2.5 text-[12px] tracking-[0.08em] text-[#e8d5a3] disabled:opacity-45"
                            >
                              重新生成
                            </button>
                            <button
                              type="button"
                              disabled={savingAlbum}
                              onClick={() => void handleKeepLetter()}
                              className="flex-1 border border-[#1e4a35]/50 bg-[#1e4a35]/25 py-2.5 text-[13px] tracking-[0.14em] text-[#cfe0d4] disabled:opacity-45"
                            >
                              {savingAlbum ? '保存中…' : '收好这份礼物'}
                            </button>
                          </>
                        ) : isGiftThoughts ? (
                          <>
                            <button
                              type="button"
                              disabled={savingAlbum}
                              onClick={() => {
                                setLetterFocus('main')
                                setLetterView('original')
                                setPhase('letter')
                              }}
                              className="border border-[#c9a227]/45 bg-[#c9a227]/12 px-4 py-2.5 text-[13px] tracking-[0.12em] text-[#e8d5a3] disabled:opacity-45"
                            >
                              回看主信
                            </button>
                            <button
                              type="button"
                              disabled={savingAlbum}
                              onClick={() => void handleKeepLetter()}
                              className="flex-1 border border-[#1e4a35]/50 bg-[#1e4a35]/25 py-2.5 text-[13px] tracking-[0.2em] text-[#cfe0d4] disabled:opacity-45"
                            >
                              {savingAlbum ? '保存中…' : '收好这份礼物'}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={!selected || savingAlbum}
                              onClick={() => {
                                if (!selected) return
                                setConfirmRegenOpen(true)
                              }}
                              className="border border-[#c9a227]/45 bg-[#c9a227]/12 px-3 py-2.5 text-[12px] tracking-[0.08em] text-[#e8d5a3] disabled:opacity-45"
                            >
                              重新生成
                            </button>
                            <button
                              type="button"
                              disabled={savingAlbum}
                              onClick={handleEnterGiftsIntro}
                              className="flex-1 border border-[#1e4a35]/50 bg-[#1e4a35]/25 py-2.5 text-[13px] tracking-[0.14em] text-[#cfe0d4] disabled:opacity-45"
                            >
                              收下TA的小礼物
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )
                })()}
              </div>
            ) : null}

            <ChristmasConsoleFloatingPanel open={consoleOpen} onClose={() => setConsoleOpen(false)} />
          </div>
        ) : null}

        {/* 落雪最前景：选角预览 / 信纸等；确认/相册弹层 z≥28 仍在其上 */}
        {phase === 'pick' ||
        phase === 'gift' ||
        phase === 'confirm' ||
        phase === 'letter' ||
        phase === 'giftLetter' ||
        phase === 'giftsIntro' ||
        phase === 'giftsReveal' ||
        phase === 'archive' ? (
          <ChristmasSnowfall muted />
        ) : null}

        {theaterOfferOpen ? (
          <div className="absolute inset-0 z-[31] flex items-center justify-center bg-black/55 px-6">
            <div
              className="w-full max-w-[340px] rounded-[18px] border border-[#c9a227]/30 px-4 py-4"
              style={{
                background: 'rgba(15, 36, 28, 0.96)',
                boxShadow: '0 16px 48px rgba(0,0,0,0.45)',
              }}
            >
              <p className="text-[10px] tracking-[0.28em] text-[#8aab90]/80">ONE MORE SCENE</p>
              <p className="mt-2 text-[14px] font-medium tracking-wide text-[#f3ecdb]">
                要不要看看「{charName}与你的圣诞小剧场」？
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/80">
                会另写一段只属于你们的圣诞节短篇：这一天一起做了什么、TA 送你的礼物怎样出现在故事里。贴合人设，可有
                NPC；温暖走心，不走八股。
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleTheaterOfferNo}
                  className="flex-1 rounded-full border border-white/15 py-2.5 text-[13px] text-[#d4c49a]/70"
                >
                  先不了
                </button>
                <button
                  type="button"
                  onClick={handleTheaterOfferYes}
                  className="flex-1 rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14]"
                >
                  想看
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {theaterLengthOpen ? (
          <div className="absolute inset-0 z-[32] flex items-end justify-center bg-black/55 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-10 sm:items-center">
            <div
              className="max-h-[min(88vh,720px)] w-full max-w-[360px] overflow-y-auto rounded-[18px] border border-[#c9a227]/30 px-4 py-4"
              style={{
                background: 'rgba(15, 36, 28, 0.97)',
                boxShadow: '0 16px 48px rgba(0,0,0,0.45)',
              }}
            >
              <p className="text-[14px] font-medium tracking-wide text-[#f3ecdb]">
                圣诞小剧场 · 生成设定
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/80">
                一次请求生成「{charName}与你的圣诞小剧场」。人设/文心/记忆等上下文对齐线下约会注入；
                目标字数请手动填写，且为硬要求，不会走约会场控字数。
              </p>

              <div className="mt-3">
                <p className="mb-1.5 text-[11px] tracking-wide text-[#d4c49a]/80">叙述人称</p>
                <div className="flex gap-1.5">
                  {(
                    [
                      { id: 'first' as ChristmasTheaterPerspective, label: '第一人称' },
                      { id: 'second' as ChristmasTheaterPerspective, label: '第二人称' },
                      { id: 'third' as ChristmasTheaterPerspective, label: '第三人称' },
                    ] as const
                  ).map((p) => {
                    const active = theaterGenDraft.perspective === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          setTheaterGenDraft((d) => ({ ...d, perspective: p.id }))
                        }
                        className="flex-1 rounded-full py-2 text-[12px]"
                        style={
                          active
                            ? {
                                background: 'linear-gradient(180deg, #d4b44a, #c9a227)',
                                color: '#0c1a14',
                                fontWeight: 600,
                              }
                            : {
                                border: '1px solid rgba(201,162,39,0.28)',
                                color: 'rgba(212,196,154,0.75)',
                              }
                        }
                      >
                        {p.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-3">
                <p className="mb-1.5 text-[11px] tracking-wide text-[#d4c49a]/80">NPC 在场</p>
                <div className="flex gap-1.5">
                  {(
                    [
                      { on: true, label: '可以有 NPC' },
                      { on: false, label: '只要我们俩' },
                    ] as const
                  ).map((p) => {
                    const active = theaterGenDraft.allowNpc === p.on
                    return (
                      <button
                        key={String(p.on)}
                        type="button"
                        onClick={() =>
                          setTheaterGenDraft((d) => ({ ...d, allowNpc: p.on }))
                        }
                        className="flex-1 rounded-full py-2 text-[12px]"
                        style={
                          active
                            ? {
                                background: 'linear-gradient(180deg, #d4b44a, #c9a227)',
                                color: '#0c1a14',
                                fontWeight: 600,
                              }
                            : {
                                border: '1px solid rgba(201,162,39,0.28)',
                                color: 'rgba(212,196,154,0.75)',
                              }
                        }
                      >
                        {p.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-3">
                <p className="mb-1.5 text-[11px] tracking-wide text-[#d4c49a]/80">
                  要不要回赠给 TA 什么礼物呢？
                </p>
                <div className="flex gap-1.5">
                  {(
                    [
                      { on: true, label: '要回赠' },
                      { on: false, label: '不用回赠' },
                    ] as const
                  ).map((p) => {
                    const active = theaterGenDraft.returnGiftEnabled === p.on
                    return (
                      <button
                        key={String(p.on)}
                        type="button"
                        onClick={() =>
                          setTheaterGenDraft((d) => ({ ...d, returnGiftEnabled: p.on }))
                        }
                        className="flex-1 rounded-full py-2 text-[12px]"
                        style={
                          active
                            ? {
                                background: 'linear-gradient(180deg, #d4b44a, #c9a227)',
                                color: '#0c1a14',
                                fontWeight: 600,
                              }
                            : {
                                border: '1px solid rgba(201,162,39,0.28)',
                                color: 'rgba(212,196,154,0.75)',
                              }
                        }
                      >
                        {p.label}
                      </button>
                    )
                  })}
                </div>
                {theaterGenDraft.returnGiftEnabled ? (
                  <textarea
                    value={theaterGenDraft.returnGift}
                    onChange={(e) =>
                      setTheaterGenDraft((d) => ({
                        ...d,
                        returnGift: e.target.value.slice(0, 500),
                      }))
                    }
                    rows={2}
                    placeholder="填写你会在剧情里回赠给 TA 的礼物，例如：一枚自己画的圣诞贺卡…"
                    className="mt-2 w-full resize-none rounded-[12px] border border-[#c9a227]/25 bg-[#0c1a14]/90 px-3 py-2.5 text-[12px] leading-relaxed text-[#eef3ec] outline-none placeholder:text-[#6a8a74]/55"
                  />
                ) : null}
              </div>

              <div className="mt-3 rounded-[12px] border border-[#c9a227]/25 bg-[#10261c]/80 px-3 py-2.5">
                <label className="mb-1.5 block text-[11px] tracking-wide text-[#d4c49a]/80">
                  目标字数（硬要求）
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="圣诞小剧场目标字数"
                    value={theaterCharsInput}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^\d]/g, '')
                      setTheaterCharsInput(raw)
                      if (raw === '') return
                      const n = Number(raw)
                      if (!Number.isFinite(n)) return
                      setTheaterGenDraft((d) => ({
                        ...d,
                        targetChars: Math.round(n),
                      }))
                    }}
                    onBlur={() => {
                      const n = Number(String(theaterCharsInput).trim())
                      const clamped = clampChristmasTheaterTargetChars(
                        Number.isFinite(n) && n > 0 ? n : CHRISTMAS_THEATER_CHARS_DEFAULT,
                      )
                      setTheaterCharsInput(String(clamped))
                      setTheaterGenDraft((d) => ({ ...d, targetChars: clamped }))
                    }}
                    className="w-full rounded-[10px] border border-[#c9a227]/25 bg-[#0c1a14]/90 px-3 py-2.5 text-[13px] tabular-nums text-[#eef3ec] outline-none"
                    placeholder={String(CHRISTMAS_THEATER_CHARS_DEFAULT)}
                  />
                  <span className="shrink-0 text-[12px] text-[#d4c49a]/70">字</span>
                </div>
                <p className="mt-1.5 text-[10px] text-[#8aab90]/70">
                  手动填写 · 默认 {CHRISTMAS_THEATER_CHARS_DEFAULT} · 范围{' '}
                  {CHRISTMAS_THEATER_CHARS_MIN}–{CHRISTMAS_THEATER_CHARS_MAX}
                  （硬要求，与约会页字数无关）
                </p>
              </div>

              <div className="mt-3">
                <p className="mb-1.5 text-[11px] tracking-wide text-[#d4c49a]/80">自定义要求</p>
                <textarea
                  value={theaterGenDraft.customRequest}
                  onChange={(e) =>
                    setTheaterGenDraft((d) => ({
                      ...d,
                      customRequest: e.target.value.slice(0, 2000),
                    }))
                  }
                  rows={4}
                  placeholder="例如：想在家做饭、下雪出门、读信时别太煽情…"
                  className="w-full resize-none rounded-[12px] border border-[#c9a227]/25 bg-[#0c1a14]/90 px-3 py-2.5 text-[12px] leading-relaxed text-[#eef3ec] outline-none placeholder:text-[#6a8a74]/55"
                />
              </div>

              {theaterError ? (
                <p className="mt-2 text-[12px] leading-relaxed text-[#e8c4c4]">{theaterError}</p>
              ) : null}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  disabled={theaterWriting}
                  onClick={() => {
                    setTheaterLengthOpen(false)
                    setTheaterError(null)
                  }}
                  className="flex-1 rounded-full border border-white/15 py-2.5 text-[13px] text-[#d4c49a]/70 disabled:opacity-45"
                >
                  取消
                </button>
                <button
                  type="button"
                  disabled={theaterWriting}
                  onClick={() => void startTheaterGeneration()}
                  className="flex-1 rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14] disabled:opacity-45"
                >
                  确认生成
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {theaterWriting ? (
          <div className="absolute inset-0 z-[33] flex flex-col items-center justify-center gap-4 bg-[#071410]/82 px-6">
            <motion.div
              className="size-10 rounded-full border-2 border-[#c9a227]/35 border-t-[#c9a227]"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
            />
            <p className="text-center text-[13px] tracking-wide text-[#d4c49a]/85">{writingHint}</p>
          </div>
        ) : null}

        {confirmRegenOpen ? (
          <div className="absolute inset-0 z-[28] flex items-center justify-center bg-black/55 px-6">
            <div
              className="w-full max-w-[340px] rounded-[18px] border border-[#c9a227]/30 px-4 py-4"
              style={{
                background: 'rgba(15, 36, 28, 0.96)',
                boxShadow: '0 16px 48px rgba(0,0,0,0.45)',
              }}
            >
              <p className="text-[14px] font-medium tracking-wide text-[#f3ecdb]">
                重新生成两封手写信？
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/80">
                将再次只请求一次 AI，结合「{charName}」的人设与最近剧情 /
                记忆重写节日主信与礼物心思信（语言按人设 / 会话设置判定，非简中会附带中文译本）。新内容会覆盖当前存档；生成会消耗
                API。
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRegenOpen(false)}
                  className="flex-1 rounded-full border border-white/15 py-2.5 text-[13px] text-[#d4c49a]/70"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selected) return
                    setConfirmRegenOpen(false)
                    void startLetterGeneration(selected)
                  }}
                  className="flex-1 rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14]"
                >
                  确认重新生成
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {saveAlbumChoiceOpen && letter ? (
          <div className="absolute inset-0 z-[29] flex items-center justify-center bg-black/55 px-6">
            <div
              className="w-full max-w-[340px] rounded-[18px] border border-[#c9a227]/30 px-4 py-4"
              style={{
                background: 'rgba(15, 36, 28, 0.96)',
                boxShadow: '0 16px 48px rgba(0,0,0,0.45)',
              }}
            >
              <p className="text-[14px] font-medium tracking-wide text-[#f3ecdb]">
                保存到相册
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-[#b8a878]/80">
                这封信有「{letter.languageLabel || '原文'}」与简体中文译本。可只存一张，也可两张都存。
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={savingAlbum}
                  onClick={() => void persistLetterThenSaveAlbum('original')}
                  className="rounded-full border border-[#c9a227]/40 bg-[#c9a227]/12 py-2.5 text-[13px] text-[#e8d5a3] disabled:opacity-45"
                >
                  仅保存原文（{letter.languageLabel || '原语言'}）
                </button>
                <button
                  type="button"
                  disabled={savingAlbum}
                  onClick={() => void persistLetterThenSaveAlbum('zh')}
                  className="rounded-full border border-[#c9a227]/40 bg-[#c9a227]/12 py-2.5 text-[13px] text-[#e8d5a3] disabled:opacity-45"
                >
                  仅保存中文译本
                </button>
                <button
                  type="button"
                  disabled={savingAlbum}
                  onClick={() => void persistLetterThenSaveAlbum('both')}
                  className="rounded-full bg-[#c9a227] py-2.5 text-[13px] font-medium text-[#0c1a14] disabled:opacity-45"
                >
                  原文 + 中文各一张
                </button>
                <button
                  type="button"
                  disabled={savingAlbum}
                  onClick={() => setSaveAlbumChoiceOpen(false)}
                  className="rounded-full border border-white/15 py-2.5 text-[13px] text-[#d4c49a]/70 disabled:opacity-45"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {albumPreviewUrls.length > 0 ? (
          <div className="absolute inset-0 z-[30] flex flex-col bg-[#071410]/96 px-4 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-[max(16px,env(safe-area-inset-top,0px))]">
            <p className="shrink-0 text-center text-[13px] leading-relaxed text-[#eef3ec]">
              {albumPreviewUrls.length > 1
                ? `共 ${albumPreviewUrls.length} 张：请分别长按图片，选择「存储图像 / 保存图片」到系统相册`
                : '长按图片，选择「存储图像 / 保存图片」到系统相册'}
            </p>
            <div className="mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto">
              {albumPreviewUrls.map((url, i) => (
                <img
                  key={url}
                  src={url}
                  alt={albumPreviewUrls.length > 1 ? `圣诞手写信 ${i + 1}` : '圣诞手写信'}
                  className="mx-auto w-full max-w-[360px] select-none rounded-xl"
                  draggable={false}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                revokeAlbumPreviews()
                onClose()
              }}
              className="mt-3 shrink-0 border border-[#c9a227]/40 bg-[#1e4a35] py-2.5 text-[13px] tracking-widest text-[#eef3ec]"
            >
              已保存到相册
            </button>
          </div>
        ) : null}
      </motion.div>
    </AnimatePresence>
  )
}
