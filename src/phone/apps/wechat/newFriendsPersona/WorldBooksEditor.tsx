import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  BookmarkPlus,
  ChevronDown,
  Download,
  Eye,
  Link2,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ApiConfig } from '../../api/types'
import { generateWorldBookItemContent } from './ai'
import { approximateChineseTextLength } from './worldBookItemGenConstants'
import { LoreEntryEditorSheet } from './LoreEntryEditorSheet'
import { BookOpenOverlay, WorldbookInkShelf } from './personaEditor/WorldbookInkShelf'
import { PlatinumSwitch } from './PlatinumSwitch'
import type { Character, PlayerIdentity, WorldBook, WorldBookItem } from './types'
import { formatWorldBookItemLineForPrompt } from './worldBookPronounGuide'
import { uid } from './utils'
import { useWechatStore } from '../useWechatStore'
import { loadAccountsBundle, resolveAccountSessionIdentityId } from '../wechatAccountPersistence'
import {
  resolveWorldBookUserBinding,
  resolveWorldBookUserInsertContext,
  type WorldBookUserInsertContext,
} from '../charUserPlaceholders'
import {
  alignCharacterWorldBookUserPlaceholders,
  characterWorldBooksNeedUserPlaceholderAlignment,
  normalizeWorldBookItemUserPlaceholders,
  summarizeWorldBookUserPlaceholdersOnCharacter,
} from '../worldBookUserPlaceholderBindings'
import { WorldBookItemGenLengthModal } from './WorldBookItemGenLengthModal'
import { WorldBookOptimizePanel } from './WorldBookOptimizePanel'
import {
  consolidateMeetCharacterWorldBooks,
  meetWorldbooksNeedConsolidation,
} from '../../lumiMeet/meetWorldbookConsolidate'
import { ensureMeetVol10EpilogueIfNeeded, hasMeetCharacterWechatLinked } from '../../lumiMeet/meetEpilogueAfterContactsSync'
import { hasMeetVol10GraduatedEpilogue } from '../../lumiMeet/meetNineDimensionWorldBooks'
import { isMeetSyncedCharacter } from '../../lumiMeet/meetUserProfileSnapshot'
import { personaDb } from './idb'
import {
  buildWorldBooksExportPayload,
  downloadWorldBooksJsonFile,
  parseWorldBooksImportJson,
  remintWorldBookIds,
} from './worldBookJsonIo'
import {
  countWorldBookAfterMarkableAsInitial,
  countWorldBookAfterResettable,
  listWorldBookAfterInitialSnapshots,
  markAllWorldBookAfterContentAsInitial,
  markWorldBookAfterItemContentAsInitial,
  resetWorldBookAfterItemToInitial,
  resetWorldBookAfterToInitial,
} from './worldBookAfterPatch'
const BG_PAGE = '#EDEBE7'

export function WorldBooksEditor({
  apiConfig,
  character,
  onChange,
  forPlayerIdentity = false,
  worldBackgroundPrompt = '',
  identityContext = null,
  linkedNpcsContext = '',
}: {
  apiConfig: ApiConfig | null
  character: Character
  onChange: (next: Character | ((prev: Character) => Character)) => void
  forPlayerIdentity?: boolean
  worldBackgroundPrompt?: string
  identityContext?: PlayerIdentity | null
  linkedNpcsContext?: string
}) {
  const [sheetEntry, setSheetEntry] = useState<null | { wbId: string; itemId: string }>(null)
  const [openingBook, setOpeningBook] = useState<null | {
    wbId: string
    itemId: string
    name: string
    shelf: '固定' | '尾声'
  }>(null)
  const openingRef = useRef(openingBook)
  openingRef.current = openingBook
  const [confirmDelete, setConfirmDelete] = useState<null | { kind: 'wb' | 'item'; wbId: string; itemId?: string; title: string }>(null)
  const [confirmResetEpilogue, setConfirmResetEpilogue] = useState(false)
  const [confirmMarkEpilogue, setConfirmMarkEpilogue] = useState(false)
  const [epilogueInitialPreviewOpen, setEpilogueInitialPreviewOpen] = useState(false)
  const [generatingKey, setGeneratingKey] = useState<string>('')
  const [wbItemGenPicker, setWbItemGenPicker] = useState<null | { wbId: string; itemId: string }>(null)
  const [archiveGuideOpen, setArchiveGuideOpen] = useState(false)
  const [alignUserBusy, setAlignUserBusy] = useState(false)
  const [alignUserToast, setAlignUserToast] = useState<string | null>(null)
  const worldBookJsonInputRef = useRef<HTMLInputElement>(null)
  const meetVol10BackfillAttemptedRef = useRef(false)

  const [networkPeersForInsert, setNetworkPeersForInsert] = useState<
    { id: string; label: string; role: 'archive_root' | 'network_npc' }[]
  >([])
  const { currentAccountId } = useWechatStore()
  const [worldBookUserInsertContext, setWorldBookUserInsertContext] =
    useState<WorldBookUserInsertContext | null>(null)

  useEffect(() => {
    if (forPlayerIdentity) {
      void resolveWorldBookUserInsertContext({
        wechatAccountId: currentAccountId,
        playerIdentityRow: identityContext ?? null,
      }).then(
        setWorldBookUserInsertContext,
      )
      return
    }
    void (async () => {
      const acc = currentAccountId?.trim()
      let sessionPid = ''
      if (acc) {
        const bundle = await loadAccountsBundle()
        const row = bundle?.accounts.find((a) => a.accountId === acc)
        if (row) sessionPid = resolveAccountSessionIdentityId(row)
      }
      const wbBinding = await resolveWorldBookUserBinding(character)
      const ctx = await resolveWorldBookUserInsertContext({
        wechatAccountId: acc,
        character,
        playerIdentityId:
          wbBinding?.playerIdentityId || character.playerIdentityId || sessionPid || undefined,
      })
      setWorldBookUserInsertContext(ctx)
    })()
  }, [
    forPlayerIdentity,
    identityContext,
    currentAccountId,
    character.id,
    character.playerIdentityId,
  ])

  useEffect(() => {
    if (forPlayerIdentity) {
      setNetworkPeersForInsert([])
      return
    }
    const rootId = (character.generatedForCharacterId?.trim() || character.id || '').trim()
    if (!rootId) {
      setNetworkPeersForInsert([])
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const mainCh = await personaDb.getCharacter(rootId)
        const npcs = await personaDb.listNpcsFor(rootId)
        if (cancelled) return
        const isNpc = !!character.generatedForCharacterId?.trim()
        const rootLabel = String(mainCh?.name ?? mainCh?.wechatNickname ?? '').trim() || '档案主角'
        const others = npcs
          .filter((n) => n.id !== character.id)
          .map((n) => ({
            id: n.id,
            label: String(n.name ?? n.wechatNickname ?? '').trim() || n.id.slice(0, 8),
            role: 'network_npc' as const,
          }))
        const out = isNpc
          ? [{ id: rootId, label: rootLabel, role: 'archive_root' as const }, ...others]
          : others
        setNetworkPeersForInsert(out)
      } catch {
        if (!cancelled) setNetworkPeersForInsert([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [forPlayerIdentity, character.id, character.generatedForCharacterId])

  const worldBooks = character.worldBooks ?? []

  const needsUserPlaceholderRepair = useMemo(
    () => !forPlayerIdentity && characterWorldBooksNeedUserPlaceholderAlignment(character),
    [forPlayerIdentity, character],
  )

  /** 老用户自动注册后绑定表可能仍指向 wx-slot；进入编辑器时静默写回具名身份。 */
  useEffect(() => {
    if (forPlayerIdentity || !needsUserPlaceholderRepair) return
    let cancelled = false
    void (async () => {
      const next = await alignCharacterWorldBookUserPlaceholders(character)
      if (!cancelled && next) onChange(next)
    })()
    return () => {
      cancelled = true
    }
  }, [forPlayerIdentity, needsUserPlaceholderRepair, character, onChange])

  const userPlaceholderSummary = useMemo(
    () => summarizeWorldBookUserPlaceholdersOnCharacter(character),
    [character.worldBooks],
  )

  const runAlignUserPlaceholders = useCallback(() => {
    if (alignUserBusy || userPlaceholderSummary.slotCount === 0) return
    if (!worldBookUserInsertContext) {
      setAlignUserToast('请先在当前微信账号下选择扮演身份，再执行对齐')
      window.setTimeout(() => setAlignUserToast(null), 3200)
      return
    }
    setAlignUserBusy(true)
    setAlignUserToast(null)
    void (async () => {
      try {
        const ctx = worldBookUserInsertContext
        const next = await alignCharacterWorldBookUserPlaceholders(character, { fallback: ctx })
        if (!next) {
          setAlignUserToast('未发现需要对齐的内容（旧式长表达式已处理且各槽位均已绑定）')
          return
        }
        onChange(next)
        const isIdentity = forPlayerIdentity || !!character.isPlayerIdentity
        if (isIdentity) await personaDb.upsertPlayerIdentity(next)
        else await personaDb.upsertCharacter(next)

        const after = summarizeWorldBookUserPlaceholdersOnCharacter(next)
        const unbound = Math.max(0, after.slotCount - after.boundCount)
        const who = ctx.displayName || ctx.lineLabel || '当前身份'
        setAlignUserToast(
          unbound > 0
            ? `已处理 ${after.itemCount} 条条目；未绑定槽位已尽量绑到「${who}」，仍有 ${unbound} 处需在各账号下点「玩家」插入`
            : `已对齐 ${after.itemCount} 条条目：未绑定的 {{user}} 已绑到当前账号「${who}」（共 ${after.slotCount} 处；已有绑定未改动）`,
        )
      } catch {
        setAlignUserToast('对齐失败，请稍后重试')
      } finally {
        setAlignUserBusy(false)
        window.setTimeout(() => setAlignUserToast(null), 4200)
      }
    })()
  }, [
    alignUserBusy,
    character,
    forPlayerIdentity,
    onChange,
    userPlaceholderSummary.slotCount,
    worldBookUserInsertContext,
  ])

  /** 遇见人设库专用：合并重复 vol 壳层。玩家身份与世界书 id 无关，勿跑以免用陈旧闭包覆盖本地编辑。 */
  useEffect(() => {
    if (forPlayerIdentity) return
    const cid = character.id.trim()
    if (!cid) return
    if (!meetWorldbooksNeedConsolidation(cid, worldBooks)) return
    const next = consolidateMeetCharacterWorldBooks(cid, worldBooks)
    onChange((prev) => ({ ...prev, worldBooks: next, updatedAt: Date.now() }))
  }, [forPlayerIdentity, character.id, worldBooks, onChange])

  /** 遇见角色已加微信但 vol10 仍为占位稿：打开人设世界书时自动补写结业初印象 */
  useEffect(() => {
    if (forPlayerIdentity || meetVol10BackfillAttemptedRef.current) return
    const cid = character.id.trim()
    if (!cid || !isMeetSyncedCharacter(cid, worldBooks)) return
    if (hasMeetVol10GraduatedEpilogue(cid, worldBooks)) return
    meetVol10BackfillAttemptedRef.current = true
    let cancelled = false
    void (async () => {
      try {
        if (!(await hasMeetCharacterWechatLinked(cid))) return
        const written = await ensureMeetVol10EpilogueIfNeeded({ apiConfig, characterId: cid })
        if (!written || cancelled) return
        const fresh = await personaDb.getCharacter(cid)
        if (fresh) onChange(fresh)
      } catch {
        // ignore
      }
    })()
    return () => {
      cancelled = true
    }
  }, [apiConfig, character.id, forPlayerIdentity, onChange, worldBooks])

  const setWorldBooks = useCallback(
    (updater: WorldBook[] | ((prev: WorldBook[]) => WorldBook[])) => {
      onChange((prev) => {
        const prevBooks = prev.worldBooks ?? []
        const nextBooks = typeof updater === 'function' ? updater(prevBooks) : updater
        return { ...prev, worldBooks: nextBooks, updatedAt: Date.now() }
      })
    },
    [onChange],
  )

  const addWorldBook = () => {
    const wb: WorldBook = { id: uid('wb'), name: '未命名世界书', enabled: true, items: [], collapsed: false }
    setWorldBooks((books) => [wb, ...books])
  }

  const updateWorldBook = (wbId: string, patch: Partial<WorldBook>) => {
    setWorldBooks((books) => books.map((w) => (w.id === wbId ? { ...w, ...patch } : w)))
  }

  const addItem = (wbId: string): string => {
    const now = Date.now()
    const newId = uid('it')
    const item: WorldBookItem = {
      id: newId,
      name: '新法则',
      enabled: true,
      priority: 'before',
      keywords: '',
      content: '',
      updatedAt: now,
      collapsed: false,
    }
    setWorldBooks((books) =>
      books.map((w) =>
        w.id === wbId ? { ...w, collapsed: false, items: [item, ...(w.items ?? [])] } : w,
      ),
    )
    return newId
  }

  const updateItem = (wbId: string, itemId: string, patch: Partial<WorldBookItem>) => {
    setWorldBooks((books) =>
      books.map((w) =>
        w.id !== wbId
          ? w
          : {
              ...w,
              items: (w.items ?? []).map((it) => {
                if (it.id !== itemId) return it
                const next: WorldBookItem = { ...it, ...patch, updatedAt: Date.now() }
                const nextPriority = next.priority
                if (nextPriority === 'after') {
                  const hadInitial = String(it.contentInitial ?? '').trim().length > 0
                  if (!hadInitial) {
                    const before = String(it.content ?? '').trim()
                    const after = String(next.content ?? '').trim()
                    if (patch.content !== undefined && before && before !== after) {
                      // 首次改写：冻结改写前为出厂稿
                      next.contentInitial = it.content
                    } else if (after && !String(next.contentInitial ?? '').trim()) {
                      // 首次写入正文：当前即出厂稿
                      next.contentInitial = next.content
                    }
                  }
                }
                return next
              }),
            },
      ),
    )
  }

  const epilogueResettableCount = useMemo(
    () => (forPlayerIdentity ? 0 : countWorldBookAfterResettable(character)),
    [character, forPlayerIdentity],
  )
  const epilogueMarkableCount = useMemo(
    () => (forPlayerIdentity ? 0 : countWorldBookAfterMarkableAsInitial(character)),
    [character, forPlayerIdentity],
  )
  const epilogueInitialSnapshots = useMemo(
    () => (forPlayerIdentity ? [] : listWorldBookAfterInitialSnapshots(character)),
    [character, forPlayerIdentity],
  )

  const handleResetEpilogue = useCallback(() => {
    if (forPlayerIdentity) return
    if (!confirmResetEpilogue) {
      setConfirmResetEpilogue(true)
      window.setTimeout(() => setConfirmResetEpilogue(false), 4000)
      return
    }
    setConfirmResetEpilogue(false)
    const n = countWorldBookAfterResettable(character)
    const next = resetWorldBookAfterToInitial(character)
    if (!next) {
      setAlignUserToast(
        '没有可重置的尾声条目。请先用「定点尾声」把当前正文存为最初版本；或等自动更新后再试。',
      )
      window.setTimeout(() => setAlignUserToast(null), 5200)
      return
    }
    onChange(next)
    setAlignUserToast(`已将 ${n} 条尾声延展恢复为定点内容，可重新开始对话。`)
    window.setTimeout(() => setAlignUserToast(null), 4200)
  }, [character, confirmResetEpilogue, forPlayerIdentity, onChange])

  const handleMarkEpilogueInitial = useCallback(() => {
    if (forPlayerIdentity) return
    if (!confirmMarkEpilogue) {
      setConfirmMarkEpilogue(true)
      window.setTimeout(() => setConfirmMarkEpilogue(false), 4000)
      return
    }
    setConfirmMarkEpilogue(false)
    const n = countWorldBookAfterMarkableAsInitial(character)
    const next = markAllWorldBookAfterContentAsInitial(character)
    if (!next) {
      setAlignUserToast('没有可定点的尾声条目（正文为空，或已与定点一致）。')
      window.setTimeout(() => setAlignUserToast(null), 4200)
      return
    }
    onChange(next)
    setAlignUserToast(`已将 ${n} 条尾声当前正文记为最初定点；之后可用「重置尾声」回到这一版。`)
    window.setTimeout(() => setAlignUserToast(null), 4800)
  }, [character, confirmMarkEpilogue, forPlayerIdentity, onChange])

  const handleResetSheetEpilogueItem = useCallback(() => {
    if (!sheetEntry || forPlayerIdentity) return
    const next = resetWorldBookAfterItemToInitial(character, sheetEntry.wbId, sheetEntry.itemId)
    if (!next) {
      setAlignUserToast('本条尚无定点稿，或已是定点内容。')
      window.setTimeout(() => setAlignUserToast(null), 3600)
      return
    }
    onChange(next)
    setAlignUserToast('已恢复本条尾声为定点内容。')
    window.setTimeout(() => setAlignUserToast(null), 3600)
  }, [character, forPlayerIdentity, onChange, sheetEntry])

  const handleMarkSheetEpilogueItem = useCallback(() => {
    if (!sheetEntry || forPlayerIdentity) return
    const next = markWorldBookAfterItemContentAsInitial(character, sheetEntry.wbId, sheetEntry.itemId)
    if (!next) {
      setAlignUserToast('正文为空，或当前已是定点稿。')
      window.setTimeout(() => setAlignUserToast(null), 3600)
      return
    }
    onChange(next)
    setAlignUserToast('已将本条当前正文记为最初定点。')
    window.setTimeout(() => setAlignUserToast(null), 3600)
  }, [character, forPlayerIdentity, onChange, sheetEntry])

  const removeWorldBook = (wbId: string) => {
    setWorldBooks((books) => books.filter((w) => w.id !== wbId))
    setSheetEntry((s) => (s?.wbId === wbId ? null : s))
  }

  const removeItem = (wbId: string, itemId: string) => {
    setWorldBooks((books) =>
      books.map((w) => (w.id === wbId ? { ...w, items: (w.items ?? []).filter((it) => it.id !== itemId) } : w)),
    )
    setSheetEntry((s) => (s?.wbId === wbId && s?.itemId === itemId ? null : s))
  }

  const wbPromptVoice = forPlayerIdentity ? 'player_identity' : 'character_card'
  const wbSubjectName = String(character.name ?? '').trim() || (forPlayerIdentity ? '用户' : '该角色')

  const enabledBookText = useMemo(() => {
    return worldBooks
      .filter((w) => w.enabled)
      .map((w) => {
        const lines = (w.items ?? [])
          .filter((it) => it.enabled && String(it.content || '').trim())
          .map((it) =>
            formatWorldBookItemLineForPrompt({
              priority: it.priority,
              name: it.name,
              content: String(it.content).trim(),
              subjectName: wbSubjectName,
              voice: wbPromptVoice,
            }),
          )
          .join('\n')
        return lines ? `世界书「${w.name}」\n${lines}` : ''
      })
      .filter(Boolean)
      .join('\n\n')
  }, [worldBooks, wbPromptVoice, wbSubjectName])

  const canUseAi = !!apiConfig?.apiUrl && !!apiConfig?.apiKey && !!apiConfig?.modelId

  const sheetWorldBook = sheetEntry ? worldBooks.find((w) => w.id === sheetEntry.wbId) : undefined
  const sheetItem = sheetWorldBook?.items?.find((it) => it.id === sheetEntry?.itemId)

  const finishOpening = useCallback(() => {
    const cur = openingRef.current
    openingRef.current = null
    setOpeningBook(null)
    if (cur) setSheetEntry({ wbId: cur.wbId, itemId: cur.itemId })
  }, [])

  const openVolumeItem = (wbId: string, item: WorldBookItem) => {
    const next = {
      wbId,
      itemId: item.id,
      name: item.name?.trim() || '未命名条目',
      shelf: (item.priority === 'after' ? '尾声' : '固定') as '固定' | '尾声',
    }
    openingRef.current = next
    setOpeningBook(next)
  }

  const addShelfItem = (wbId: string, priority: WorldBookItem['priority']) => {
    const id = addItem(wbId)
    if (priority === 'after') updateItem(wbId, id, { priority: 'after', name: '新尾声' })
    const next = {
      wbId,
      itemId: id,
      name: priority === 'after' ? '新尾声' : '新法则',
      shelf: (priority === 'after' ? '尾声' : '固定') as '固定' | '尾声',
    }
    openingRef.current = next
    setOpeningBook(next)
  }

  const outlineBtn =
    'inline-flex items-center gap-1.5 rounded-full border border-[#D2D0CB] bg-[#F8F7F4] px-3 py-1.5 text-[12px] font-medium text-[#5A6574] transition hover:border-[#8A909A] hover:bg-[#EDEBE7] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45'

  const exportWorldBooksJson = useCallback(() => {
    if (!worldBooks.length) {
      setAlignUserToast('当前没有世界书可导出')
      window.setTimeout(() => setAlignUserToast(null), 3200)
      return
    }
    const charName = character.name?.trim() || character.wechatNickname?.trim() || '角色'
    const payload = buildWorldBooksExportPayload(worldBooks, {
      name: `${charName}·世界书`,
      note: forPlayerIdentity ? '玩家身份世界书导出' : '人设世界书导出',
    })
    const safe = charName.replace(/[<>:"/\\|?*\x00-\x1f]+/g, '_').slice(0, 40)
    downloadWorldBooksJsonFile(payload, `【Lumi】世界书-${safe}.json`)
    setAlignUserToast(`已导出 ${worldBooks.length} 卷世界书`)
    window.setTimeout(() => setAlignUserToast(null), 3600)
  }, [character.name, character.wechatNickname, forPlayerIdentity, worldBooks])

  const importWorldBooksJson = useCallback(
    async (file: File) => {
      try {
        const text = await file.text()
        const parsed = parseWorldBooksImportJson(text)
        const minted = remintWorldBookIds(parsed.worldBooks)
        setWorldBooks((prev) => [...minted, ...prev])
        const itemCount = minted.reduce((n, b) => n + (b.items?.length ?? 0), 0)
        setAlignUserToast(
          `已导入「${parsed.label}」· ${minted.length} 卷 / ${itemCount} 条（${parsed.source}）`,
        )
        window.setTimeout(() => setAlignUserToast(null), 5200)
      } catch (e) {
        setAlignUserToast(e instanceof Error ? e.message : '导入失败')
        window.setTimeout(() => setAlignUserToast(null), 4200)
      }
    },
    [setWorldBooks],
  )

  return (
    <div className="relative min-h-[min(100vh,860px)] pb-36" style={{ background: BG_PAGE }}>
      <input
        ref={worldBookJsonInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void importWorldBooksJson(f)
        }}
      />
      <div className="px-5 pt-6 pb-4">
        <p
          className="font-medium uppercase"
          style={{ fontSize: 10.5, letterSpacing: '0.16em', color: '#5A6574' }}
        >
          02 LORE
        </p>
        <h2
          className="font-bold tracking-tight"
          style={{ fontSize: 17, color: '#1A1A1A', marginTop: 4 }}
        >
          世界书档案室
        </h2>
        <p
          className="leading-relaxed"
          style={{ fontSize: 11.5, color: '#9A9A95', lineHeight: 1.6, marginTop: 5 }}
        >
          {forPlayerIdentity
            ? '刻画玩家本人侧设定；与通讯录人设档案无关。'
            : '固定条目先入对话，尾声条目记关系此刻。点书脊先翻开，再进入条目。'}
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <p className="mb-2 text-[10.5px] font-medium" style={{ color: '#B8B4AE' }}>
              格式
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={alignUserBusy || userPlaceholderSummary.slotCount === 0}
                onClick={runAlignUserPlaceholders}
                title={
                  userPlaceholderSummary.slotCount === 0
                    ? '当前档案世界书中没有 {{user}} 表达式'
                    : worldBookUserInsertContext
                      ? `未绑定的 {{user}} 将绑到当前账号「${worldBookUserInsertContext.displayName}」；已有绑定不变；旧式长表达式按原文迁出`
                      : '请先在当前微信账号下选择扮演身份'
                }
                className={outlineBtn}
              >
                <Link2 className="size-3.5 shrink-0" strokeWidth={2} style={{ color: '#9A9A95' }} />
                {alignUserBusy ? '对齐中…' : '对齐 {{user}}'}
              </button>
              <button
                type="button"
                onClick={() => setArchiveGuideOpen((v) => !v)}
                className={outlineBtn}
                aria-expanded={archiveGuideOpen}
              >
                <BookOpen className="size-3.5 shrink-0" strokeWidth={2} style={{ color: '#9A9A95' }} />
                编辑说明
              </button>
              <button
                type="button"
                onClick={() => worldBookJsonInputRef.current?.click()}
                className={outlineBtn}
                title="导入 Lumi 世界书 JSON，或酒馆 entries 世界书"
              >
                <Upload className="size-3.5 shrink-0" strokeWidth={2} style={{ color: '#9A9A95' }} />
                导入 JSON
              </button>
              <button
                type="button"
                onClick={exportWorldBooksJson}
                disabled={!worldBooks.length}
                className={outlineBtn}
                title="导出当前全部世界书为 Lumi JSON"
              >
                <Download className="size-3.5 shrink-0" strokeWidth={2} style={{ color: '#9A9A95' }} />
                导出 JSON
              </button>
            </div>
          </div>

          {!forPlayerIdentity ? (
            <div>
              <p className="mb-2 text-[10.5px] font-medium" style={{ color: '#B8B4AE' }}>
                预览与定点
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!epilogueInitialSnapshots.length) {
                      setAlignUserToast('尚无定点尾声可预览。请先「定点尾声」保存当前正文。')
                      window.setTimeout(() => setAlignUserToast(null), 4200)
                      return
                    }
                    setEpilogueInitialPreviewOpen(true)
                  }}
                  className={outlineBtn}
                  title="预览已保存的最初尾声定点正文"
                >
                  <Eye className="size-3.5 shrink-0" strokeWidth={2} style={{ color: '#9A9A95' }} />
                  {epilogueInitialSnapshots.length > 0
                    ? `预览定点 · ${epilogueInitialSnapshots.length}`
                    : '预览定点'}
                </button>
                <button
                  type="button"
                  onClick={handleMarkEpilogueInitial}
                  className={
                    confirmMarkEpilogue
                      ? 'inline-flex items-center gap-1.5 rounded-full border border-sky-400/80 bg-sky-50 px-3 py-1.5 text-[12px] font-medium text-sky-950 shadow-sm transition active:scale-[0.98]'
                      : outlineBtn
                  }
                  title="把所有尾声延展的当前正文记为最初定点，供之后「重置尾声」恢复"
                >
                  <BookmarkPlus className="size-3.5 shrink-0" strokeWidth={2} />
                  {confirmMarkEpilogue
                    ? '再点确认定点'
                    : epilogueMarkableCount > 0
                      ? `定点尾声 · ${epilogueMarkableCount}`
                      : '定点尾声'}
                </button>
                <button
                  type="button"
                  onClick={handleResetEpilogue}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium shadow-sm transition active:scale-[0.98]"
                  style={
                    confirmResetEpilogue
                      ? {
                          background: '#F8E8E4',
                          color: '#A94438',
                          border: '1px solid #E8A99A',
                        }
                      : {
                          background: '#FDF4F2',
                          color: '#C0564A',
                          border: '1px solid #F0C9C0',
                        }
                  }
                  title="将所有尾声延展条目恢复为已保存的定点稿（有风险，请确认）"
                >
                  <RotateCcw className="size-3.5 shrink-0" strokeWidth={2} />
                  {confirmResetEpilogue
                    ? '再点确认重置'
                    : epilogueResettableCount > 0
                      ? `重置尾声 · ${epilogueResettableCount}`
                      : '重置尾声'}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {alignUserToast ? (
          <p className="mt-3 rounded-xl border border-stone-200/90 bg-white/95 px-3 py-2 text-[12px] leading-relaxed text-stone-600 shadow-sm">
            {alignUserToast}
          </p>
        ) : null}
        <AnimatePresence initial={false}>
          {archiveGuideOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-4 rounded-2xl border border-stone-200/80 bg-white/90 p-4 text-[13px] leading-relaxed text-stone-600 shadow-[0_2px_16px_rgba(0,0,0,0.04)] backdrop-blur-sm">
                {forPlayerIdentity ? (
                  <ul className="list-disc space-y-2 pl-4 marker:text-stone-400">
                    <li>这边写的是<strong>玩家本人</strong>这条线的设定，跟通讯录里单独的人设卡是两条线，别混着脑补成同一个人哦。</li>
                    <li>
                      <strong className="text-stone-800">序言</strong>
                      像开场白，聊天还没开始就先进脑子；<strong className="text-stone-800">尾声</strong>
                      像聊完后的后记，适合补一句状态或心情。
                    </li>
                    <li>
                      正文里可以用{' '}
                      <code className="rounded bg-stone-100 px-1 py-0.5 text-[12px] text-stone-700">{`{{char}}`}</code> /{' '}
                      <code className="rounded bg-stone-100 px-1 py-0.5 text-[12px] text-stone-700">{`{{user}}`}</code>
                      （插入时会<strong className="text-stone-800">绑定当时选中的微信账号与扮演身份</strong>；换账号再插会绑定新身份；预览按绑定展开真名）。
                    </li>
                    <li>想删掉一整段占位符时，光标挪到那段里（或紧挨在段尾后面）按一次退格或 Delete，整段表达式会一块儿删掉，不用慢慢抠字母。</li>
                    <li>关掉某一卷或某一条的开关，那一段就不会混进提示词里。</li>
                    <li>
                      标题下方<strong className="text-stone-800">{'「对齐 {{user}}」'}</strong>
                      ：未绑定的槽位绑到<strong className="text-stone-800">当前微信账号与扮演身份</strong>；已有绑定不变；旧式长表达式按原文迁出。
                    </li>
                  </ul>
                ) : (
                  <ul className="list-disc space-y-2 pl-4 marker:text-stone-400">
                    <li>
                      你可以把<strong className="text-stone-800">一卷世界书</strong>想成一本设定集，里面的<strong className="text-stone-800">每条法则</strong>
                      都是一小段「进了对话就会生效」的文字。
                    </li>
                    <li>
                      <strong className="text-stone-800">序言</strong>
                      ：还没聊就先铺底，适合世界观、人设基调；<strong className="text-stone-800">尾声</strong>
                      ：聊完再叠一层，适合关系变了、刚发生的事。
                    </li>
                    <li>
                      <code className="rounded bg-stone-100 px-1 py-0.5 text-[12px] text-stone-700">{`{{char}}`}</code>{' '}
                      = 当前档案这位人设的名字；{' '}
                      <code className="rounded bg-stone-100 px-1 py-0.5 text-[12px] text-stone-700">{`{{user}}`}</code>{' '}
                      = 绑定的玩家身份（<strong className="text-stone-800">按插入时的账号·身份锁定</strong>，不会随聊天窗口切换）；正文只显示{' '}
                      <code className="rounded bg-stone-100 px-1 py-0.5 text-[12px] text-stone-700">{`{{user}}`}</code>
                      ，账号与身份记在条目元数据里，预览与对话注入按绑定展开真名。
                    </li>
                    <li>
                      同一条人脉里<strong className="text-stone-800">其他人</strong>用{' '}
                      <code className="rounded bg-stone-100 px-1 py-0.5 text-[12px] text-stone-700">{`{{id:…}}`}</code>
                      （一长串 id）。预览里也会展开成对应姓名，和真正注入时是一套规则；不用对着 id 对照表抠。
                    </li>
                    <li>要删占位符同上：光标放在这段里或紧贴在整段末尾后面，按一次退格或 Delete，整段表达式一起没。</li>
                    <li>某一卷或某一条关掉开关，那一段就不会进提示词，放心试错。</li>
                    <li>
                      标题下方<strong className="text-stone-800">{'「对齐 {{user}}」'}</strong>
                      ：未绑定的 <code className="rounded bg-stone-100 px-1 text-[12px]">{`{{user}}`}</code>{' '}
                      绑到<strong className="text-stone-800">当前登录账号的扮演身份</strong>；旧式{' '}
                      <code className="rounded bg-stone-100 px-1 text-[12px]">{`{{user:…}}`}</code>{' '}
                      按原文迁出；<strong className="text-stone-800">已绑好的槽位不会改</strong>。多账号请切换后再点一次对齐。
                    </li>
                    <li>
                      标题下方<strong className="text-stone-800">「预览定点」</strong>
                      ：查看已保存的最初尾声全文；单条编辑页内也可预览本条定点稿。
                    </li>
                    <li>
                      标题下方<strong className="text-stone-800">「定点尾声」</strong>
                      ：把<strong className="text-stone-800">当前</strong>所有尾声延展正文存成「最初版本」；旧档没有出厂稿时先点这个。关系推进后若想以新状态为起点，也可再点覆盖定点。
                    </li>
                    <li>
                      标题下方<strong className="text-stone-800">「重置尾声」</strong>
                      ：一键把所有「尾声延展」恢复为已保存的定点稿。想重开关系线时用；需点两次确认。序言介入条目不受影响。
                    </li>
                  </ul>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <WorldBookOptimizePanel
        apiConfig={apiConfig}
        character={character}
        forPlayerIdentity={forPlayerIdentity}
        worldBackgroundPrompt={worldBackgroundPrompt}
        identityContext={identityContext}
        linkedNpcsContext={linkedNpcsContext}
        userInsertContext={worldBookUserInsertContext}
        onApplyWorldBooks={(next, summary) => {
          setWorldBooks(next)
          setAlignUserToast(summary)
          window.setTimeout(() => setAlignUserToast(null), 5200)
        }}
      />

      <div className="space-y-4 px-4">
        {worldBooks.length === 0 ? (
          <div
            className="text-center"
            style={{
              border: '1px dashed #E3DFD9',
              borderRadius: 16,
              padding: '22px 16px',
              background: 'rgba(255,255,255,0.45)',
            }}
          >
            <p className="font-medium" style={{ fontSize: 13, color: '#9A9A95' }}>
              尚无世界书卷轴
            </p>
            <p style={{ fontSize: 11, color: '#C2BEB6', marginTop: 6, lineHeight: 1.55 }}>
              点击下方「缔造新世界」创建第一卷；上方「导入 JSON」可带入 Lumi / 酒馆世界书；名册新建也可导入 txt / docx
            </p>
          </div>
        ) : (
          worldBooks.map((wb) => (
            <motion.div
              key={wb.id}
              className="overflow-hidden rounded-[16px] border bg-[#F8F7F4]"
              style={{ borderColor: '#D2D0CB' }}
            >
              <div
                role="button"
                tabIndex={0}
                className="flex cursor-pointer items-center gap-3 p-4 outline-none"
                onClick={() => updateWorldBook(wb.id, { collapsed: !wb.collapsed })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    updateWorldBook(wb.id, { collapsed: !wb.collapsed })
                  }
                }}
              >
                <motion.span
                  animate={{ rotate: wb.collapsed ? 0 : 180 }}
                  transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                  className="shrink-0 text-stone-400"
                >
                  <ChevronDown className="size-5" strokeWidth={2} />
                </motion.span>
                <input
                  value={wb.name}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) => updateWorldBook(wb.id, { name: e.target.value })}
                  className="min-w-0 flex-1 border-0 bg-transparent font-serif text-[17px] font-semibold tracking-tight text-[#1E2024] outline-none placeholder:text-[#9AA0A8]"
                  placeholder="世界之名"
                  aria-label="世界书名称"
                />
                <PlatinumSwitch
                  checked={wb.enabled}
                  onChange={(v) => updateWorldBook(wb.id, { enabled: v })}
                  aria-label="启用整卷世界书"
                />
                <button
                  type="button"
                  className="shrink-0 rounded-full p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                  aria-label="删除世界书"
                  onClick={(e) => {
                    e.stopPropagation()
                    setConfirmDelete({ kind: 'wb', wbId: wb.id, title: wb.name || '世界书' })
                  }}
                >
                  <Trash2 className="size-[18px]" strokeWidth={1.8} />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {!wb.collapsed ? (
                  <motion.div
                    key="entries"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', damping: 32, stiffness: 360 }}
                    className="overflow-hidden border-t"
                    style={{ borderColor: '#D2D0CB' }}
                  >
                    <WorldbookInkShelf
                      items={wb.items ?? []}
                      onOpen={(item) => openVolumeItem(wb.id, item)}
                      onToggle={(item, enabled) => updateItem(wb.id, item.id, { enabled })}
                      onAdd={(priority) => addShelfItem(wb.id, priority)}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[1040] flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          className="pointer-events-auto w-full max-w-lg rounded-full border border-[#1E2024] bg-[#1E2024] py-4 text-[14px] font-medium tracking-[0.06em] text-[#F8F7F4] transition-transform active:scale-[0.99]"
          onClick={addWorldBook}
        >
          + 缔造新世界
        </button>
      </div>

      {openingBook ? (
        <BookOpenOverlay title={openingBook.name} shelf={openingBook.shelf} onDone={finishOpening} />
      ) : null}

      {sheetEntry && sheetWorldBook && sheetItem ? (
        <LoreEntryEditorSheet
          open
          onClose={() => setSheetEntry(null)}
          character={character}
          worldBook={sheetWorldBook}
          item={sheetItem}
          wbId={sheetEntry.wbId}
          itemId={sheetEntry.itemId}
          onPatchItem={updateItem}
          onDeleteItem={removeItem}
          onResetToInitial={forPlayerIdentity ? undefined : handleResetSheetEpilogueItem}
          onMarkAsInitial={forPlayerIdentity ? undefined : handleMarkSheetEpilogueItem}
          forPlayerIdentity={forPlayerIdentity}
          networkPeersForInsert={networkPeersForInsert}
          canUseAi={canUseAi}
          generating={generatingKey === `${sheetEntry.wbId}::${sheetEntry.itemId}`}
          onOpenAiLengthModal={() => setWbItemGenPicker({ wbId: sheetEntry.wbId, itemId: sheetEntry.itemId })}
          worldBookUserInsertContext={worldBookUserInsertContext}
        />
      ) : null}

      <AnimatePresence>
        {epilogueInitialPreviewOpen ? (
          <motion.div
            className="fixed inset-0 z-[1060] flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px]"
              aria-label="关闭定点预览"
              onClick={() => setEpilogueInitialPreviewOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="epilogue-initial-preview-title"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[min(82vh,720px)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-stone-200/90 bg-[#f7f5f1] shadow-2xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 px-4 py-3.5">
                <div className="min-w-0">
                  <p
                    id="epilogue-initial-preview-title"
                    className="text-[15px] font-semibold tracking-tight text-stone-900"
                  >
                    最初尾声定点
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    只读预览 · 共 {epilogueInitialSnapshots.length} 条
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEpilogueInitialPreviewOpen(false)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stone-200/70 text-stone-600 transition hover:bg-stone-300/80"
                  aria-label="关闭"
                >
                  <X className="size-4" strokeWidth={2} />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 [-webkit-overflow-scrolling:touch]">
                <ul className="space-y-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  {epilogueInitialSnapshots.map((row) => (
                    <li
                      key={`${row.worldBookId}:${row.itemId}`}
                      className="rounded-2xl border border-violet-200/70 bg-white/95 px-3.5 py-3 shadow-sm"
                    >
                      <p className="text-[12px] font-medium text-stone-800">
                        {row.itemName}
                        <span className="ml-1.5 font-normal text-stone-400">· {row.worldBookName}</span>
                      </p>
                      <p className="mt-1 text-[10px] text-violet-600/90">
                        {row.differsFromCurrent ? '与当前正文不同' : '与当前正文相同'}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-stone-700">
                        {row.contentInitial}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <WorldBookItemGenLengthModal
        open={!!wbItemGenPicker}
        onClose={() => setWbItemGenPicker(null)}
        onConfirm={(targetChineseChars) => {
          const p = wbItemGenPicker
          setWbItemGenPicker(null)
          if (!p || !canUseAi) return
          const genKey = `${p.wbId}::${p.itemId}`
          setGeneratingKey(genKey)
          void (async () => {
            try {
              const wb = worldBooks.find((w) => w.id === p.wbId)
              const item = wb?.items.find((x) => x.id === p.itemId)
              if (!wb || !item || !apiConfig) return
              const text = await generateWorldBookItemContent({
                character,
                worldBook: wb,
                item,
                apiConfig,
                forPlayerIdentity,
                identityContext: identityContext ?? undefined,
                targetChineseChars,
                worldBackgroundPrompt: worldBackgroundPrompt.trim() || undefined,
                linkedNpcsContext: linkedNpcsContext.trim() || undefined,
              })
              const sync = normalizeWorldBookItemUserPlaceholders(text, item.userPlaceholderBindings, null)
              updateItem(p.wbId, p.itemId, {
                content: sync.content,
                userPlaceholderBindings: sync.bindings,
              })
              if (approximateChineseTextLength(sync.content) < Math.floor(targetChineseChars * 0.55)) {
                window.alert(
                  `生成结果约 ${approximateChineseTextLength(sync.content)} 字，低于目标 ${targetChineseChars} 字。可能是模型或线路截断，请点「编辑」查看全文后重试，或换更稳定的聊天模型。`,
                )
              }
            } finally {
              setGeneratingKey('')
            }
          })()
        }}
      />

      {confirmDelete ? (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-[400px] rounded-[22px] border border-white/70 bg-white/95 p-6 shadow-2xl backdrop-blur-xl">
            <p className="text-center text-[17px] font-semibold text-stone-900">确认删除</p>
            <p className="mt-3 text-center text-[14px] leading-relaxed text-stone-500">
              将删除「{confirmDelete.title}」，此操作不可撤销。
            </p>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 rounded-full border border-stone-200 py-3 text-[14px] text-stone-700 transition-colors hover:bg-stone-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  const x = confirmDelete
                  setConfirmDelete(null)
                  if (x.kind === 'wb') removeWorldBook(x.wbId)
                  else if (x.kind === 'item' && x.itemId) removeItem(x.wbId, x.itemId)
                }}
                className="flex-1 rounded-full bg-stone-900 py-3 text-[14px] font-medium text-white"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {enabledBookText ? null : null}
    </div>
  )
}

export default WorldBooksEditor
