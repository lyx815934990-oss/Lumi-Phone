import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { personaDb, pullPhoneKvWithLocalStorageLegacy } from '../newFriendsPersona/idb'
import {
  parseWechatAccountPrivateConversationKey,
  resolvePrivateWeChatStorageConversationKey,
} from '../wechatConversationKey'
import { notifyMemorySummaryAttempt } from '../memory/memorySummaryRetry'
import { loadAccountsBundle, findAccountById, resolveAccountSessionIdentityId } from '../wechatAccountPersistence'
import { peekPrivateChatGroupAnchorFromDockStaging } from '../wechatPrivateGroupAnchorStaging'
import { resolveActivePrivateChatSessionPlayerIdentityId } from '../wechatCharacterPlayerIdentity'
import { migrateLegacyRootPublicUrl } from '../../../../publicAssetUrl'
import { repairCharacterAvatarForBundleImport } from '../../../utils/characterAvatarUrl'
import { buildEligibleLinkedMemoryRosterForDatingAppendix } from '../memory/linkedMemoryEligiblePeers'
import {
  aiPlotBodyFromSnapshotById,
  datingTurnMayNeedLinkedMemoryWrite,
  gatherUnifiedMemoryInputsForDatingTurn,
  lastAiDatingPlotIdInSnapshot,
  linkedMemoryOwnerIdsForGather,
  runDatingLinkedMemoryFallbackWhenNoJsonTail,
  runUnifiedAutoMemorySummaryAfterThreshold,
  tryApplyDatingCombinedMemoryJsonTail,
  buildDatingOfflineTurnMemoryAppendix,
  type DatingPlotSnapshotItem,
  type UnifiedMemoryGatherResult,
} from '../unifiedMemoryAutoSummary'
import { finalizeWorldBookAfterAutoSummaryPhase, finalizeWorldBookAfterPerAiRound } from '../newFriendsPersona/worldBookAfterSync'
import {
  buildMemoryRelevanceHaystack,
  buildNpcGroupChatsUnsummarizedDigestForPrivatePrompt,
  buildRecentPrivateChatRoundsWithTimeBlock,
  formatDatingUnsummarizedPrivateChatSplit,
  MEMORY_UNSUMMARIZED_BLOCK_CHAR_CAP,
  MEMORY_UNSUMMARIZED_GATHER_MESSAGE_LIMIT,
  resolveRecentPrivateInjectEffectiveMaxChars,
  resolveRecentPrivateInjectEffectiveRounds,
} from '../wechatMemoryPromptBlocks'
import {
  dedupeUnsummarizedVsRecentAiRounds,
} from '../memory/memoryInjectionDedupe'
import {
  buildCrossChannelStoryTimeSyncRule,
  buildOfflineCalendarAdvancedHandoffRule,
  buildOfflineOnlineSpatialContinuityRule,
  formatDatingGroupOnlineInjectScopeFooter,
  formatDatingOnlineInjectScopeFooter,
  formatDatingOnlineTemporalScopePromptRule,
  resolveLastOfflineAiPlotTimestampMs,
  type DatingOnlineInjectScopeMeta,
} from './datingOnlineInjectScope'
import { isStoryNowCalendarAfterOfflineLast } from './loadOfflineDatingPlotsForWechatPrompt'
import { resolveOnlineMessageTimeBoundsForConversation } from '../wechatCrossChannelTimeline'
import { getAiPlotActiveTimelineDelta } from './plotTimelineDelta'
import { formatPlotPromptTimeBracket } from './plotStoryTimeLabel'
import { persistPlotStoryTimeEdit } from './updatePlotStoryTime'
import { loadStoryTimelinePromptBlock, rebuildStoryTimelineFromDatingPlots } from '../memory/storyTimelinePersist'
import { resolveStoryCalendarAnchorFloorMs, resolveStoryCalendarAnchorFromPlotItems, resolveStoryCalendarAnchorFromPlots, resolveDatingPlotChronologyFloorLabel, mergeOnlineStoryNowWithOfflineFloor, pickLatestStoryCalendarLabel, STORY_TIMELINE_CALENDAR_CHRONOLOGY_RULES } from '../memory/storyTimelineCalendarContext'
import {
  buildDatingStoryTimelineFallbackMaterial,
} from '../memory/storyTimelineSummaryFallback'
import { resolveStoryTimelineDeltaWithSeparateAttempt } from '../memory/storyTimelinePerRoundSync'
import { dispatchStoryTimelinePerRoundSyncResult } from '../memory/storyTimelinePerRoundResultEvents'
import {
  matchNpcIdsInParallelEventText,
  resolveParallelEventSummaryDelta,
} from '../memory/storyTimelineParallelFanOut'
import { deleteStoryTimelineLinkedRowsForDatingRound } from '../memory/storyTimelineLinkedFanOut'
import {
  hasTimelineDeltaContent,
  clipStoryTimelinePromptBlock,
  hasStoryTimelineVectorRecallInBlock,
  splitStoryTimelineInjectBody,
  enforceStoryTimelineDeltaChronology,
  enforceStoryTimelineDeltaSameDayUnlessCrossDay,
  composeStoryTimelineCalendarAnchorLabel,
  formatGregorianStoryDayFromMs,
  formatStoryTimelineDeltaForDisplay,
  formatStoryTimelineListTimeLabel,
  createEmptyStoryTimelineState,
  isMainCharTimelineToken,
} from '../memory/storyTimelineTypes'
import {
  datingNarrativeLensFromArchiveFlags,
  formatGodPlotKnowledgeLockPrefix,
  formatSidePlotKnowledgeLockPrefix,
  formatSidePlotRedactedForMainCharPrompt,
  resolvePlotNarrativeLens,
  type DatingNarrativeLensCurrent,
} from './datingNarrativeLens'
import { syncNetworkStoryNowFromPrimary } from '../memory/storyTimelineNetworkNowSync'
import {
  formatStoryTimeClockFromMs,
  isWeChatClockAlignedWithStoryFloor,
  parseStoryAnchorLabelToMs,
  syncStoryTimelineNowFromOnlineClock,
} from '../time/applyOnlineChatTimeFusion'
import { normalizeWeChatTimeConfig, resolveWeChatCurrentTimeMs } from '../time/wechatTimeUtils'
import { isOfflineDatingRowPerRoundMode, isLinkedMemoryAutoSummaryEnabled } from '../memory/memoryRowPerRoundMode'
import { MEMORY_UNSUMMARIZED_OFFLINE_INJECT_AI_ROUNDS } from '../memory/memorySummaryRetention'
import {
  clearOfflinePlotContextVectorsForCharacter,
  finalizeDatingPlotListMutationSideEffects,
  resolveDatingPlotLinkedOwnerIds,
} from './datingPlotContextSync'
import {
  consumeLastOpenAiChatOutputTruncatedByLimitFlag,
  consumeLastOpenAiChatStreamPartialFlag,
  isOpenAiEmptyAssistantParseError,
  openAiCompatibleChatLenient,
} from '../newFriendsPersona/ai'
import {
  beginDatingPlotStreamDraft,
  clearDatingPlotStreamDraft,
  updateDatingPlotStreamDraftRaw,
} from './datingPlotStreamDraft'
import {
  beginDatingPlotDimensionStreamDraft,
  clearDatingPlotDimensionStreamDraft,
  updateDatingPlotDimensionStreamDraftRaw,
} from './datingPlotDimensionStreamDraft'
import {
  formatApiClientError,
  isAbortError,
  isTransientNetworkError,
} from '../addFriend/friendRequestApiError'
import { useCurrentApiConfig, useIsSubApiEnabled, useTranslationRuntime } from '../../api/ApiSettingsContext'
import type { ApiConfig, ApiConfigCore } from '../../api/types'
import { useCustomization } from '../../../CustomizationContext'
import type {
  BranchOption,
  CharacterArchive,
  CharacterInfo,
  DateMode,
  DatingCardBgMode,
  DatingCardStyle,
  NarrativeGenOptions,
  NarrativePerspective,
  PlotItem,
  PlotDimensionKind,
  PlotDimensionArtifact,
  WorldBookAfterRevertEntry,
} from './types'
import { patchDatingPlotImageSettings, runDatingPlotImageGenAfterAi } from './datingPlotImageGen'
import {
  collectPlotImagesForPersist,
  hydrateArchivesPlotImages,
  hydrateArchivePlotImages,
  mergePlotImagesFromMemory,
  stripInlinePlotImagesForKvStore,
} from './datingPlotImagePersist'
import {
  clampDatingLengthTargetChars,
  clampDatingMaxContextTokens,
  clampDatingPlotSummaryInjectRounds,
  datingContextCharBudgetsFromTokens,
  isDatingPlotSseEnabled,
  normalizeDatingIfInjectOptions,
  normalizeDatingPlotContextInjectMode,
  parsePlotDimensionLengthTarget,
  DATING_AI_DEFAULT_CONTEXT_TOKENS,
  DATING_PLOT_COMPLETION_TIMEOUT_MS,
  DATING_PLOT_PREPARE_TIMEOUT_MS,
  DATING_PLOT_CONTEXT_INJECT_MODE_DEFAULT,
  DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
  type DatingIfInjectOptions,
  type DatingPlotContextInjectMode,
} from './types'
import { extractTimelineDeltaFromMemoryJsonText, extractTimelineSnapshotTextFromAiTextRaw } from './datingPlotTimelineSnapshot'
import {
  buildUnsummarizedOfflineDatingText,
  formatOfflineUnsummarizedBlockFromPlotSnapshots,
  loadOfflineDatingPlotsPromptBlock,
} from './loadOfflineDatingPlotsForWechatPrompt'
import { formatCharacterMemoriesForPromptInjection } from '../memory/formatCharacterMemoriesForPromptInjection'
import { buildCoupleSpaceMemoryInjection } from '../coupleSpace/coupleSpaceMemoryQuery'
import { dualNarrativeStoryFieldsFromDelta } from '../memory/dualNarrativeTime'
import { loadDatingNpcNetworkPromptBlock } from './datingNpcNetworkPrompt'
import { buildDatingTaggedBlocksOutputAppendix } from './datingPlotTaggedBlocks'
import { datingPlotBodyForPromptInjection, splitDatingAssistantOutput, resolveDatingPlotDisplayFromItem } from './plotCoT'
import { MBTI_OUTPUT_BAN_RULE } from '../mbtiOutputBan'
import { buildDatingStyleSystemPrompt } from './lumiThinkingChainRules'
import { buildOfflineDatingSlimMustInjectBody } from './offlineDatingMustInjectPrompts'
import { PROSE_FORBIDDEN_TOP_PRIORITY_PIN } from '../proseForbiddenLexiconPrompt'
import { getActiveCustomWritingInjectBody } from './datingWritingPresetStore'
import { resolveOfflineReplyStyleAppendix } from '../../thinkingChain/cotAssemble'
import { getLoreArchiveBuiltinPresetTogglesSnapshot } from '../../../worldbook/worldbookLoreStore'
import {
  appendAiRegenerateVersion,
  getAiPlotVersionSlices,
  initialAiPlotVersions,
  plotWithCurrentVersionTranslations,
  plotWithEditedCurrentVersion,
  plotWithVersionIndex,
} from './plotVersions'
import {
  buildDatingPlotHtmlVisualAppendix,
  extractAndStripPlotHtmlVisual,
  type PlotHtmlVisual,
} from './datingPlotHtmlVisual'
import { fillDatingPlotExtrasIfNeeded } from './datingPlotExtrasFill'
import {
  buildDatingReaderCommentsAppendix,
  extractAndStripReaderComments,
  extractReaderCommentsFromModelOutput,
  protectReaderCommentAnchors,
  type PlotReaderComment,
} from './datingReaderComments'
import { buildDatingStyleSystemAppend } from './datingStylePrompt'
import { loadDatingStyleTuning } from './styleTuningStorage'
import {
  buildDatingLanguageAppendix,
  finalizeDatingPlotDialogueTranslations,
  inferDatingRelationHintForTranslation,
} from './datingLanguagePrompt'
import {
  buildDatingPlotPaceAppendix,
  createDefaultDatingPlotPaceSettings,
  datingPlotPaceLabel,
  isDatingPlotPaceLocked,
  normalizeDatingPlotPaceSettings,
  type DatingPlotPaceSettings,
} from './datingPlotPace'
import {
  normalizeDatingLanguageSettings,
  type DatingLanguageSettingsPatch,
} from './DatingLanguageSettingsPanel'
import {
  normalizeDatingPlotFontSettings,
  type DatingPlotFontSettings,
} from './datingPlotFontSettings'
import {
  normalizeDatingStoryAppearance,
  type DatingStoryAppearance,
} from './datingStoryAppearance'
import { generateDatingBranchesAi } from './datingBranchesAi'
import {
  generateDatingPlotDimensionAi,
  buildDimensionLanguageSettingsFromArchive,
  finalizeDatingDimensionTranslations,
  loadDatingPlotDimensionLifeContext,
  normalizePlotDimensionHtmlContent,
  unwrapDimensionProseLineWraps,
} from './datingPlotDimensionAi'
import { diagnoseIfHtmlRejectReason } from './datingPlotHtmlVisual'
import { buildVnBackgroundPromptBlock } from './vnBackgroundCatalog'
import { buildVnAtmospherePromptBlock } from './vnAtmospherePromptBlock'
import {
  buildVnBgmHardConstraintLine,
  buildVnBgmPromptBlock,
  extractRecentVnBgmNamesFromPlots,
} from './vnBgmCatalog'
import { buildVnWardrobePromptBlock } from './vnSpriteWardrobeCatalog'
import { buildDatingPlayerInputSemanticsBlock } from './formatDatingPlayerInputForPrompt'
import { buildDatingPlayerControlTags } from './datingPlayerControlTags'
import { DATING_INNER_OS_MARKUP_RULE } from './offlineDatingMustInjectPrompts'
import { buildDatingPresentNetworkCharactersPromptBlock } from './datingNetworkPeerMention'
import { buildUserReactionPromptBlock, summarizeUserReactionForSlimRetry } from './userReactionPrompt'
import type { Character, PlayerIdentity, ScheduleTable } from '../newFriendsPersona/types'
import { formatWorldBackgroundForPrompt } from '../newFriendsPersona/worldBackgroundFormat'
import { buildCharacterCard, buildPhysiquePromptSectionForCharacter, buildScheduleSection, buildWorldBookText } from '../wechatChatAi'
import { buildDatingWechatBlockRelationAppendix } from '../wechatBlock'
import { loadPairLifePromptContext } from '../lifeMutable/load'
import { isLifeLedgerInlineSyncEnabled } from '../lifeMutable/inlineSync'
import {
  applyLifeLedgerInlinePatches,
  buildLifeLedgerPatchOutputAppendix,
  extractLifeLedgerPatchBlock,
  LIFE_LEDGER_PATCH_UPDATED_EVENT,
} from '../lifeMutable/lifeLedgerPatch'
import {
  applyScheduleCalendarInlinePatches,
  buildCalendarAnchorFromStoryLabel,
  buildScheduleCalendarPatchOutputAppendix,
  extractScheduleCalendarPatchBlock,
  formatExistingCalendarEventsHint,
  SCHEDULE_CAL_PATCH_UPDATED_EVENT,
  summarizeScheduleCalOps,
} from '../schedule/scheduleCalendarPatch'
import {
  applyObservationNotesPatchesFromAi,
  buildObservationNotesPatchOutputAppendix,
  extractObservationNotesPatchBlock,
  isObservationNotesAutoUpdateEnabled,
} from '../observationNotes'
import { loadObservationNotesPromptBlock } from '../observationNotes/promptBlock'
import { rebuildObservationNotesFromDatingPlotList } from '../observationNotes/plotRevert'
import {
  rebuildLifeLedgerFromDatingPlotList,
  sanitizeLifeLedgerPlotRevert,
} from '../lifeMutable/plotRevert'
import {
  DATING_MIMIC_USER_SPEAKING_STYLE_APPENDIX,
} from '../wechatMimicUserSpeakingStyle'
import { loadMimicUserSpeakingStyleEnabled } from '../mimicUserSpeakingStyleSettings'
import { buildWorldbookContext } from '../../../worldbook/buildWorldbookContext'
import { getWorldbookLoreEntriesSnapshot } from '../../../worldbook/worldbookLoreStore'
import { resolveEffectiveDanmakuVisuals } from '../danmakuResolve'
import {
  requestWeChatDanmakuVarietyShow,
  splitDatingAiResponseAndUnifiedMemoryJson,
  type ChatTranscriptTurn,
} from '../wechatChatAi'
import {
  applyWorldBookAfterPatchesToCharacter,
  applyWorldBookAfterRevertEntries,
  buildChatAfterWorldBookDynamicSection,
  collectWorldBookAfterRevertSnapshot,
  extractWorldBookAfterPatchBlock,
  hasChatAfterWorldBookItems,
  listChatAfterWorldBookItems,
  mergeWorldBookAfterRevertEntries,
  rebuildWorldBookAfterFromDatingPlotList,
  revertWorldBookAfterUsingContentPrevious,
  sanitizeWorldBookAfterRevertEntries,
  summarizeWorldBookAfterPatchChanges,
  WORLD_BOOK_AFTER_PATCH_UPDATED_EVENT,
} from '../newFriendsPersona/worldBookAfterPatch'
import { emitDatingOfflineDanmakuLines } from './datingOfflineDanmakuBridge'
import { formatInteractiveSessionForPlots, formatInteractiveTurnForPlot, contentToInteractiveBubbles } from './datingInteractiveAi'
import type { DatingInteractiveBridgeContext } from './datingInteractiveAi'
import type { InteractiveTurn } from './datingInteractiveTypes'
import { clampInteractiveMinBubbles } from './datingInteractiveTypes'
import {
  abortDatingPlotGeneration,
  beginDatingPlotContentHint,
  beginDatingPlotGeneration,
  DATING_PLOT_GENERATION_COMPLETE_EVENT,
  dispatchDatingPlotGenerationComplete,
  dispatchDatingPlotGenerationError,
  endDatingPlotContentHint,
  endDatingPlotGeneration,
  getDatingPlotGenerationSignal,
  isDatingPlotGenerating,
  subscribeDatingPlotGeneration,
} from './datingPlotGenerationEvents'
import {
  buildWorldBookAfterChatTrace,
  buildWorldBookAfterPatchRowsFromSingleCharacter,
  publishDatingOfflineMemoryTrace,
} from '../memoryTracePublisher'
import { snapshotLastChatApiUsage } from '../chatApiUsage'
import { recordLastPromptMaterial } from '../lastPromptMaterialStore'
import {
  buildDatingCharUserPerspectiveDirective,
  expandCharUserPlaceholders,
  resolveCharUserNamesForPrompt,
  type CharUserNames,
} from '../charUserPlaceholders'
import {
  buildDatingEpilogueRelationshipBaselineBlock,
  buildDatingWorldBookAfterPatchOutputAppendix,
  countAiPlotsInDatingHistory,
  filterDatingWorldBookAfterPatches,
  isEarlyDatingPlotRound,
} from './datingEpilogueRelationshipRules'

/** 约会 AI 单次生成返回值：`text` 与剧情存档一致（已去尾声延展 JSON 块）；`worldBookAfterRevertEntries` 仅当本轮成功写库补丁时非空 */
type DatingAiGenResult = {
  text: string
  worldBookAfterRevertEntries?: WorldBookAfterRevertEntry[]
  /** 主回复已输出合法 ---WB_AFTER_PATCH--- JSON（含 patches=[]） */
  worldBookEpilogueJudged?: boolean
  /** 本轮成功写入私藏侧写时的回滚快照 */
  observationNotesRevert?: import('../observationNotes/plotRevert').ObservationNotesPlotRevert
  /** 本轮成功写入人生账本时的回滚快照 */
  lifeLedgerRevert?: import('../lifeMutable/plotRevert').LifeLedgerPlotRevert
  /** SSE 中途断线但已保留半成品正文 */
  streamPartialKept?: boolean
  /** 输出触达 max_tokens / finish_reason=length 被掐断 */
  outputTruncatedByLimit?: boolean
}

function datingPlotDeliveryWarning(gen: {
  streamPartialKept?: boolean
  outputTruncatedByLimit?: boolean
}): string | undefined {
  if (gen.outputTruncatedByLimit) {
    return '正文被网关/模型侧输出上限掐断（本客户端未设字数上限）。请检查中转线路的 max_tokens / 上下文限制。'
  }
  if (gen.streamPartialKept) {
    return '响应接收中途断开，已尽量保留收到的正文（可能未写满）。可继续下一轮，或对本条点「重新回复」。'
  }
  return undefined
}

const STORAGE_KEY = 'wechat-dating-archives-v1'
const CHARACTERS_KEY = 'wechat-dating-characters-v1'

/** VN 撤回上一轮后写入 sessionStorage，由 DatingStoryPage 将气泡跳到上一轮 AI 末尾 */
export function vnRollbackJumpStorageKey(characterId: string): string {
  return `wechat-dating-vn-rollback-jump:${String(characterId || '').trim()}`
}
/** 单条剧情写入 prompt 的正文上限（去思维链后；末条 AI 另有防洗稿短截） */
const DATING_AI_HISTORY_PER_PLOT_CAP = 12_000
/** 分支续写上下文（尾部剧情摘录） */
const DATING_AI_BRANCH_TAIL_MAX = 40_000

async function notifyParallelSummaryTableWritten(
  displayName: string,
  protagonistId: string,
  plot: PlotItem,
): Promise<void> {
  const parallel = plot.parallelEvent?.content?.trim()
  if (!parallel || plot.type !== 'ai') return
  const npcCount = (await matchNpcIdsInParallelEventText(parallel, protagonistId, [protagonistId])).length
  const hero = displayName.trim() || '角色'
  const successMessage =
    npcCount > 0
      ? `已为「${hero}」写入屏外平行摘要至剧情摘要表（含 ${npcCount} 条人脉在场行）。`
      : `已为「${hero}」写入屏外平行摘要至剧情摘要表。`
  dispatchStoryTimelinePerRoundSyncResult({
    ok: true,
    displayName: hero,
    successMessage,
  })
}

/** 约会合并记忆附录：存档主角 id + 可写入 linked 的人脉 NPC / 已绑定主角 */
type DatingTurnModelExtras = {
  unifiedMemoryAppendix?: string
  regeneratingWorldBookBaseline?: boolean
}

/** 发剧情前记忆注入 / 时钟同步：超时则抛错，避免无限卡在 loading */
function withDatingPlotPrepareTimeout<T>(
  promise: Promise<T>,
  label = '记忆准备',
  signal?: AbortSignal,
): Promise<T> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'))
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  let onAbort: (() => void) | undefined
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new Error(
          `${label}超时（>${Math.round(DATING_PLOT_PREPARE_TIMEOUT_MS / 1000)}s）。记忆注入或时钟同步无响应，请稍后重试。`,
        ),
      )
    }, DATING_PLOT_PREPARE_TIMEOUT_MS)
  })
  const abortPromise = signal
    ? new Promise<never>((_, reject) => {
        onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
        signal.addEventListener('abort', onAbort, { once: true })
      })
    : null
  return Promise.race([promise, timeoutPromise, ...(abortPromise ? [abortPromise] : [])]).finally(() => {
    if (timer != null) clearTimeout(timer)
    if (signal && onAbort) signal.removeEventListener('abort', onAbort)
  }) as Promise<T>
}

/** 约会单轮 completion：正文写完后同轮追加记忆 / 时间轴 markup；漏写时 finalize 再单独补救。 */
async function buildDatingTurnModelExtras(params: {
  char: CharacterInfo
  plotsSnapshotForGather: DatingPlotSnapshotItem[]
  sessionPlayerIdentityId?: string | null
  wechatAccountId?: string | null
  conversationKey?: string | null
  regeneratingWorldBookBaseline?: boolean
  /** 重新生成：不计入自动总结计轮，附录按「仅 timeline」档 */
  skipMemoryRoundBump?: boolean
}): Promise<{ datingExtras: DatingTurnModelExtras; memoryGather: UnifiedMemoryGatherResult | null }> {
  const regeneratingWorldBookBaseline = params.regeneratingWorldBookBaseline === true
  const memSettings = await personaDb.getMemorySettings()
  const linkedOn = isLinkedMemoryAutoSummaryEnabled(memSettings)
  const datingMemOn = memSettings.autoSummaryEnabled !== false
  if (!datingMemOn && !linkedOn) {
    return {
      datingExtras: regeneratingWorldBookBaseline ? { regeneratingWorldBookBaseline: true } : {},
      memoryGather: null,
    }
  }

  const gather = await gatherUnifiedMemoryInputsForDatingTurn({
    characterId: params.char.id,
    characterRealName: params.char.realName,
    datingPlotsSnapshot: params.plotsSnapshotForGather,
    sessionPlayerIdentityId: params.sessionPlayerIdentityId ?? null,
    wechatAccountId: params.wechatAccountId ?? null,
    conversationKey: params.conversationKey ?? null,
  })
  if (!gather) {
    return {
      datingExtras: regeneratingWorldBookBaseline ? { regeneratingWorldBookBaseline: true } : {},
      memoryGather: null,
    }
  }

  let unifiedMemoryAppendix = ''
  try {
    unifiedMemoryAppendix = await buildDatingOfflineTurnMemoryAppendix({
      gather,
      characterId: params.char.id,
      characterRealName: params.char.realName,
      sessionPlayerIdentityId: params.sessionPlayerIdentityId,
      // 线下每轮只写时间轴增量；长文 primary 不走约会主回复
      summaryRoundDue: false,
    })
  } catch (e) {
    console.warn('[dating] build offline turn memory appendix failed', e)
  }

  return {
    datingExtras: {
      ...(regeneratingWorldBookBaseline ? { regeneratingWorldBookBaseline: true } : {}),
      ...(unifiedMemoryAppendix.trim() ? { unifiedMemoryAppendix } : {}),
    },
    memoryGather: gather,
  }
}


function stripPlotBodyForPrompt(plot: PlotItem): string {
  return datingPlotBodyForPromptInjection(String(plot.content || ''), plot.type)
}

/**
 * 按最大上下文汉字预算，自最新剧情往历史装填（越新越优先纳入）。
 * 时间序仍由旧到新输出，末尾为最新；超预算时丢弃更早条目（必要时再裁末条尾部）。
 * @param maxAiRounds 若给出，仅保留末尾至多 N 条 AI 剧情（含其间玩家输入），再按预算装填。
 */
function formatRecentPlotsForPrompt(
  history: PlotItem[],
  characterRealName: string,
  maxTotalChars: number,
  opts?: { maxAiRounds?: number; currentLens?: DatingNarrativeLensCurrent },
): string {
  if (!history.length || maxTotalChars <= 0) return ''

  let slice = history
  const maxAi = opts?.maxAiRounds
  if (maxAi != null && Number.isFinite(maxAi) && maxAi > 0) {
    let aiLeft = Math.floor(maxAi)
    let start = history.length
    for (let i = history.length - 1; i >= 0; i--) {
      start = i
      if (history[i]?.type === 'ai') {
        aiLeft -= 1
        if (aiLeft <= 0) break
      }
    }
    slice = history.slice(start)
  }

  const lastAiIdx = (() => {
    for (let i = slice.length - 1; i >= 0; i--) {
      if (slice[i]?.type === 'ai') return i
    }
    return -1
  })()

  const currentLens: DatingNarrativeLensCurrent = opts?.currentLens ?? 'normal'
  const sliceOffset = history.length - slice.length

  const lines: string[] = []
  let lastStoryCalendar: string | null = null
  for (let i = 0; i < slice.length; i++) {
    const x = slice[i]!
    const histIdx = sliceOffset + i
    const prevPlayer =
      x.type === 'ai'
        ? (() => {
            for (let j = histIdx - 1; j >= 0; j--) {
              const p = history[j]
              if (p?.type === 'player') return p
              if (p?.type === 'ai') break
            }
            return null
          })()
        : null
    const lens = x.type === 'ai' ? resolvePlotNarrativeLens(x, prevPlayer) : undefined

    let body = stripPlotBodyForPrompt(x)
    let label = x.type === 'player' ? '我' : characterRealName

    if (x.type === 'ai' && lens === 'side') {
      // 禁止把侧幕全文标成约会主角色「说的/经历的」——那会逼模型开天眼
      label = '【侧幕旁白】'
      if (currentLens === 'side') {
        body = formatSidePlotKnowledgeLockPrefix(characterRealName) + body
      } else {
        // 当面 / 上帝续写：主角色不在知情名单 → 硬 redact，不喂细节
        body = formatSidePlotRedactedForMainCharPrompt(characterRealName, x)
      }
    } else if (x.type === 'ai' && lens === 'god') {
      label = '【上帝/屏外旁白】'
      body = formatGodPlotKnowledgeLockPrefix(characterRealName) + body
    }

    // 末条 AI：只留末尾供承接现场，砍掉前半文风模板，降低洗稿雷同
    // 侧幕 redact  stub 很短，勿再切片
    const alreadyRedactedSide = x.type === 'ai' && lens === 'side' && currentLens !== 'side'
    const perCap =
      x.type === 'ai' && i === lastAiIdx ? 1_600 : DATING_AI_HISTORY_PER_PLOT_CAP
    if (!alreadyRedactedSide && body.length > perCap) {
      body =
        x.type === 'ai' && i === lastAiIdx
          ? `…【仅保留末条剧情末尾供承接现场与姿态；前半已省略防洗稿】\n${body.slice(-perCap)}`
          : `${body.slice(0, perCap)}…`
    }
    if (x.type === 'ai') {
      const bracket = formatPlotPromptTimeBracket(x, { markSystemFallback: true })
      lastStoryCalendar = bracket.replace(/^\[|\]$/g, '').replace(/·落库$/, '') || null
    }
    const prefix = `${formatPlotPromptTimeBracket(x, { storyCalendarFallback: lastStoryCalendar, markSystemFallback: true })} `
    lines.push(`${prefix}${label}：${body}`)
  }

  const marker = '…【上下文过长：以下保留最近剧情末尾，更早部分已省略】\n'
  let start = lines.length
  let used = 0
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i]!
    const extra = used > 0 ? 1 : 0
    const need = line.length + extra
    if (used + need <= maxTotalChars) {
      used += need
      start = i
      continue
    }
    if (used === 0) {
      const budget = Math.max(480, maxTotalChars - marker.length)
      return marker + line.slice(-budget)
    }
    break
  }

  const joined = lines.slice(start).join('\n')
  if (start > 0) {
    const budget = Math.max(480, maxTotalChars - marker.length)
    if (joined.length <= budget) return marker + joined
    return marker + joined.slice(-budget)
  }
  return joined
}

/** 参考资料段落防爆裁剪：默认保留末尾（适用于「按时间拼接、越后越新」的摘录） */
function clipDatingReferenceTail(raw: string, cap: number, label: string): string {
  const t = String(raw ?? '').trim()
  if (!t) return ''
  if (t.length <= cap) return t
  const marker = `…【${label}：过长已保留末尾最近内容】\n`
  const budget = Math.max(0, cap - marker.length)
  return marker + t.slice(-budget)
}

/** 参考资料段落防爆裁剪：保留开头（适用于结构化记忆条） */
function clipDatingReferenceHead(raw: string, cap: number, label: string): string {
  const t = String(raw ?? '').trim()
  if (!t) return ''
  if (t.length <= cap) return t
  return `${t.slice(0, cap)}\n…【${label}：过长已截断】`
}

function plotsToDanmakuTranscript(plots: PlotItem[], characterRealName: string): ChatTranscriptTurn[] {
  return plots.map((p) => ({
    id: p.id,
    from: p.type === 'player' ? 'self' : 'other',
    text: stripPlotBodyForPrompt(p).slice(0, 8000),
    speakerLabel: p.type === 'player' ? undefined : characterRealName,
  }))
}

type ArchivesStore = Record<string, CharacterArchive>

type Ctx = {
  characters: CharacterInfo[]
  currentCharacterId: string
  currentCharacter: CharacterInfo
  currentArchive: CharacterArchive
  loading: boolean
  setCurrentCharacterId: (id: string) => void
  updateCharacter: (id: string, patch: Partial<Omit<CharacterInfo, 'id'>>) => void
  setMode: (mode: DateMode) => void
  setBranchEnabled: (enabled: boolean) => void
  setGodPerspective: (v: boolean) => void
  /** 主角色不在场：只写玩家与 NPC 场景，约会主角色不得出场（与上帝视角互斥） */
  setMainCharacterOffstage: (v: boolean) => void
  setVnVoiceDisabled: (disabled: boolean) => void
  /** 普通剧情：导演模式（输入为生成指引，非既成事实） */
  setDirectorMode: (v: boolean) => void
  /** 剧情推进速度（故事内时间跨度） */
  setPlotPaceSettings: (patch: Partial<DatingPlotPaceSettings>) => void
  /** 抢话：允许 AI 代写玩家当轮言行 */
  setAutoUserReaction: (v: boolean) => void
  /** 是否输出思维链（关闭则直出正文） */
  setThinkingChainEnabled: (v: boolean) => void
  /** 线下剧情是否走 SSE 流式（关则整包返回） */
  setPlotSseEnabled: (v: boolean) => void
  /** 发送时同轮生成平行事件 */
  setGenerateParallelOnSend: (v: boolean) => void
  /** 发送时同轮生成 IF 线 */
  setGenerateIfLineOnSend: (v: boolean) => void
  /** 记下 IF / 平行面板自己的目标字数（不改主线） */
  persistPlotDimensionLengthTarget: (kind: PlotDimensionKind, chars: number) => void
  /** 记住 IF 面板默认输出格式（纯文本 / HTML） */
  persistIfOutputFormat: (format: import('./types').PlotDimensionOutputFormat) => void
  /** 记住 IF 面板可选上下文勾选（近端线上/线下 / NPC） */
  persistIfInjectOptions: (opts: DatingIfInjectOptions) => void
  /** 线下普通模式：每轮 AI 后是否拉取弹幕 */
  setOfflineDanmakuEnabled: (enabled: boolean) => void
  /** 持久化当前角色的剧情生成目标字数（与 DatingStoryPage 输入框同步） */
  setDatingLengthTargetChars: (chars: number) => void
  /** 持久化当前角色的最大上下文 token 注入预算 */
  setDatingMaxContextTokens: (tokens: number) => void
  /** 近端剧情：上下文原文 / 近端摘要 */
  setDatingPlotContextInjectMode: (mode: DatingPlotContextInjectMode) => void
  setDatingPlotSummaryInjectRounds: (rounds: number) => void
  /** 剧情配图开关与张数 */
  patchPlotImageSettings: (patch: {
    plotImageGenEnabled?: boolean
    plotImageCountMin?: number
    plotImageCountMax?: number
  }) => void
  /** 旁白/对白/内心 OS 语言与同步翻译 */
  patchDatingLanguageSettings: (patch: DatingLanguageSettingsPatch) => void
  /** 剧情自定义字体（元数据落存档；文件侧存） */
  patchDatingPlotFontSettings: (next: DatingPlotFontSettings) => void
  /** 剧情页色卡 + 昼夜 */
  patchStoryAppearance: (patch: Partial<DatingStoryAppearance>) => void
  /** 互动模式：每轮至少气泡条数（下限，可多于） */
  setInteractiveMinBubbles: (n: number) => void
  /** 场控提示词总开关；关闭后只注入线下预设，内置直出/导演/上帝等不再注入 */
  setConsolePromptsEnabled: (v: boolean) => void
  /** 读者评论模式 */
  setCommentModeEnabled: (v: boolean) => void
  /** 小剧场 */
  setPlotArtifactVisualEnabled: (v: boolean) => void
  setPlotArtifactVisualPresetId: (id: string) => void
  /** @returns 是否已成功写入 AI 剧情（失败时为 false，便于界面保留输入并重试） */
  sendPlayerInput: (text: string, perspective?: NarrativePerspective, genOptions?: NarrativeGenOptions) => Promise<boolean>
  /**
   * 互动模式：把单拍同步进 plots（与普通剧情同页可见）。
   * 已有 plotId 则更新正文（重骰）；返回 plotId。
   */
  syncInteractiveTurnPlot: (turn: InteractiveTurn) => Promise<string | null>
  /**
   * 互动模式收束：补同步未落库的拍，再走一次线下记忆收尾（不重复追加整段大卡）。
   */
  commitInteractiveSession: (turns: InteractiveTurn[]) => Promise<boolean>
  /**
   * 互动模式接戏上下文：与线下推进同一套线上/时间轴/未总结注入（不含本拍互动 transcript）。
   */
  gatherInteractiveBridgeContext: (userText?: string) => Promise<DatingInteractiveBridgeContext>
  /** 选中分支卡片：写入续写执导，由页面把 card 注入输入框 */
  stageBranchChoice: (option: BranchOption) => void
  /** 模型正在生成 4 条分支（仅分支开关开启时） */
  branchesLoading: boolean
  resetCurrentArchive: () => void
  rollbackBranchNode: () => void
  /** VN：删除本轮「玩家输入 + AI 回复」，回到上一轮并将气泡置于该轮末句（由界面同步进度） */
  vnRollbackLastRound: () => boolean
  savePlotText: () => string
  allArchives: ArchivesStore
  /** 正在重新生成的剧情块 id（仅该块显示加载态，不锁全页 loading） */
  regeneratingPlotId: string | null
  updatePlotItem: (
    plotId: string,
    patch: Partial<
      Pick<
        PlotItem,
        | 'content'
        | 'logicPass'
        | 'planSummary'
        | 'versions'
        | 'versionLogicPasses'
        | 'versionTimelineSnapshots'
        | 'timelineSnapshot'
        | 'currentVersionIndex'
        | 'parallelEvent'
        | 'ifLine'
        | 'dialogueTranslations'
        | 'innerOsTranslations'
        | 'versionDialogueTranslations'
        | 'versionInnerOsTranslations'
      >
    >,
  ) => void
  /** 切换某条 AI 剧情的历史版本展示（不删数据） */
  setPlotVersionIndex: (plotId: string, index: number) => void
  /** 删除一条剧情节点 */
  deletePlotItem: (plotId: string) => void
  /** 手改某段 AI 剧情的故事发生时间，并同步线下摘要【本轮锚点】 */
  updatePlotStoryTime: (
    plotId: string,
    fields: import('../memory/dualNarrativeTime').DualNarrativeStoryFields,
  ) => Promise<{ ok: true } | { ok: false; reason: string }>
  /** 对当前版本正文重新 peel + 补全缺失对白/内心译文（不重写剧情） */
  backfillPlotTranslations: (plotId: string) => Promise<void>
  /** 手改剧情/玩家输入正文（AI 写入当前版本；已开同步翻译时尝试补译） */
  saveEditedPlotBody: (
    plotId: string,
    draftBody: string,
  ) => Promise<{ ok: true } | { ok: false; reason: string }>
  regenerateAiPlot: (
    plotId: string,
    perspective?: NarrativePerspective,
    genOptions?: NarrativeGenOptions,
    bias?: string,
  ) => Promise<void>
  /** 停止当前角色进行中的剧情生成（中止等待中的请求） */
  stopPlotGeneration: () => void
  /** 为某条 AI 剧情生成平行事件 / IF 线（存于该 plot 条目，可反复打开查看） */
  generatePlotDimension: (
    plotId: string,
    kind: PlotDimensionKind,
    writingGuide: string,
    lengthTargetChars: number,
    perspective?: NarrativePerspective,
    languages?: import('./types').PlotDimensionLanguageBundle,
    /** IF：纯文本 / HTML；HTML 时不限字数 */
    outputFormat?: import('./types').PlotDimensionOutputFormat,
    /** 被掐断时询问是否从断点无缝续写 */
    askContinueAfterTruncate?: import('./datingPlotDimensionAi').DimensionTruncateContinueAsk,
  ) => Promise<void>
}

const DatingContext = createContext<Ctx | null>(null)

const EMPTY_CHARACTERS: CharacterInfo[] = []
const FALLBACK_CHARACTER: CharacterInfo = {
  id: '',
  avatarUrl: '',
  realName: '未命名',
  pinyin: 'UNKNOWN',
  age: 22,
  heightCm: 170,
  weightKg: 55,
  zodiac: '未知',
  birthdayMD: '01-01',
  motto: '',
  cardStyle: {},
  identityTags: [],
  signature: '',
  prompt: '',
}

function parseHeightCm(raw: string): number {
  const t = String(raw || '').trim().toLowerCase()
  const m = t.match(/(\d+(?:\.\d+)?)/)
  if (!m) return 170
  const n = Number(m[1])
  if (!Number.isFinite(n) || n <= 0) return 170
  const cm = n < 3 ? n * 100 : n
  return Math.max(120, Math.min(230, Math.round(cm)))
}

function parseWeightKg(raw: string): number {
  const t = String(raw || '').trim().toLowerCase()
  const m = t.match(/(\d+(?:\.\d+)?)/)
  if (!m) return 55
  const n = Number(m[1])
  if (!Number.isFinite(n) || n <= 0) return 55
  return Math.max(30, Math.min(200, Math.round(n)))
}

function toPinyinLike(name: string): string {
  const s = String(name || '').trim()
  if (!s) return 'UNKNOWN'
  return s
    .replace(/\s+/g, ' ')
    .toUpperCase()
    .slice(0, 24)
}

function extractPainPointsForTags(row: Character): string[] {
  const direct = (row.painPoints ?? [])
    .map((x) => String(x || '').trim())
    .filter(Boolean)
  if (direct.length) return [...new Set(direct)].slice(0, 3)

  // 兜底：从世界书中提取“雷点/禁忌/讨厌”相关条目
  const fromBooks: string[] = []
  for (const wb of row.worldBooks ?? []) {
    for (const it of wb.items ?? []) {
      const name = String(it.name || '').trim()
      const kw = String(it.keywords || '').trim()
      const content = String(it.content || '').trim()
      const hit = /雷点|禁忌|讨厌|不喜欢|底线/i.test(`${name} ${kw}`)
      if (!hit || !content) continue
      const chunks = content
        .split(/[，,、。；;\/\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
      for (const c of chunks) {
        fromBooks.push(c)
        if (fromBooks.length >= 6) break
      }
      if (fromBooks.length >= 6) break
    }
    if (fromBooks.length >= 6) break
  }
  return [...new Set(fromBooks)].slice(0, 3)
}

function normalizeBirthdayMD(v: string): string {
  const t = String(v || '').trim()
  if (!t) return '01-01'
  const m = t.match(/^(\d{1,2})-(\d{1,2})$/)
  if (!m) return '01-01'
  const mm = Math.max(1, Math.min(12, Number(m[1])))
  const dd = Math.max(1, Math.min(31, Number(m[2])))
  return `${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
}

function resolveDatingLiveAvatarUrl(row: Character): string {
  return repairCharacterAvatarForBundleImport({
    avatarUrl: migrateLegacyRootPublicUrl(row.avatarUrl?.trim() || ''),
  })
}

function toCharacterInfo(row: Character, remarkName: string): CharacterInfo {
  const realName = row.name?.trim() || remarkName || '未命名'
  const baseTags = [row.identity?.trim(), row.mbti?.trim()].filter(Boolean) as string[]
  const painPointTags = extractPainPointsForTags(row)
    .map((x) => `雷点·${x}`)
  const tags = [...new Set([...baseTags, ...painPointTags])].slice(0, 8)
  return {
    id: row.id,
    avatarUrl: resolveDatingLiveAvatarUrl(row),
    realName,
    pinyin: toPinyinLike(realName),
    age: typeof row.age === 'number' && Number.isFinite(row.age) ? row.age : 22,
    heightCm: parseHeightCm(row.height || ''),
    weightKg: parseWeightKg(row.weight || ''),
    zodiac: row.zodiac?.trim() || '未知',
    birthdayMD: normalizeBirthdayMD(row.birthdayMD || ''),
    motto: row.motto?.trim() || '慢一点，也能抵达。',
    cardStyle: {},
    identityTags: tags.length ? tags : ['角色', '约会对象'],
    signature: row.wechatSignature?.trim() || row.bio?.trim() || '一起把今天过好。',
    prompt:
      row.bio?.trim() ||
      `你是${realName}，身份是${row.identity || '未设定'}。语气自然克制，重视真实细节与情绪节奏，不油腻不悬浮。`,
  }
}

function mergeSavedCharacters(baseChars: CharacterInfo[], parsed: unknown | null): CharacterInfo[] {
  try {
    if (!baseChars.length) return []
    if (parsed == null || !Array.isArray(parsed)) return baseChars
    const byId = new Map(baseChars.map((c) => [c.id, c]))
    const res: CharacterInfo[] = []
    const isBgMode = (x: unknown): x is DatingCardBgMode => x === 'solid' || x === 'gradient' || x === 'image'
    const sanitizeCardStyle = (base: CharacterInfo, saved: any): Partial<DatingCardStyle> => {
      const cs = saved?.cardStyle
      if (!cs || typeof cs !== 'object') return base.cardStyle ?? {}
      const out: Partial<DatingCardStyle> = {}
      if (typeof cs.showContent === 'boolean') out.showContent = cs.showContent
      if (typeof cs.textColor === 'string') out.textColor = cs.textColor
      if (isBgMode(cs.bgMode)) out.bgMode = cs.bgMode
      if (typeof cs.solidColor === 'string') out.solidColor = cs.solidColor
      if (typeof cs.gradientFrom === 'string') out.gradientFrom = cs.gradientFrom
      if (typeof cs.gradientTo === 'string') out.gradientTo = cs.gradientTo
      if (typeof cs.gradientAngle === 'number') out.gradientAngle = cs.gradientAngle
      if (typeof cs.imageUrl === 'string') out.imageUrl = migrateLegacyRootPublicUrl(cs.imageUrl)
      if (typeof cs.glass === 'boolean') out.glass = cs.glass
      if (typeof cs.glassBlur === 'number') out.glassBlur = cs.glassBlur
      if (typeof cs.bgOpacity === 'number') out.bgOpacity = cs.bgOpacity
      if (isBgMode(cs.tagBgMode)) out.tagBgMode = cs.tagBgMode
      if (typeof cs.tagSolidColor === 'string') out.tagSolidColor = cs.tagSolidColor
      if (typeof cs.tagGradientFrom === 'string') out.tagGradientFrom = cs.tagGradientFrom
      if (typeof cs.tagGradientTo === 'string') out.tagGradientTo = cs.tagGradientTo
      if (typeof cs.tagGradientAngle === 'number') out.tagGradientAngle = cs.tagGradientAngle
      if (typeof cs.tagImageUrl === 'string') out.tagImageUrl = migrateLegacyRootPublicUrl(cs.tagImageUrl)
      if (typeof cs.tagBgOpacity === 'number') out.tagBgOpacity = cs.tagBgOpacity
      if (typeof cs.tagTextColor === 'string') out.tagTextColor = cs.tagTextColor
      if (typeof cs.tagRadius === 'number') out.tagRadius = cs.tagRadius
      return { ...(base.cardStyle ?? {}), ...out }
    }

    for (const base of baseChars) {
      const saved = (parsed as any[]).find((x) => x?.id === base.id)
      if (!saved || typeof saved !== 'object') {
        res.push(base)
        continue
      }
      const birthdayRaw = typeof (saved as any).birthdayMD === 'string' ? ((saved as any).birthdayMD as string) : ''
      const birthday = /^\d{1,2}-\d{1,2}$/.test(birthdayRaw.trim()) ? birthdayRaw.trim() : base.birthdayMD
      res.push({
        ...base,
        /** 头像/姓名以人设库为准；本地缓存仅保留卡片样式等约会页字段 */
        avatarUrl: base.avatarUrl,
        realName: base.realName,
        pinyin: base.pinyin,
        age: typeof saved.age === 'number' ? saved.age : base.age,
        heightCm: typeof saved.heightCm === 'number' ? saved.heightCm : base.heightCm,
        weightKg: typeof saved.weightKg === 'number' ? saved.weightKg : base.weightKg,
        zodiac: typeof (saved as any).zodiac === 'string' ? ((saved as any).zodiac as string) : base.zodiac,
        birthdayMD: birthday,
        motto: typeof (saved as any).motto === 'string' ? ((saved as any).motto as string) : base.motto,
        cardStyle: sanitizeCardStyle(base, saved),
        identityTags: (() => {
          const savedTags = Array.isArray(saved.identityTags)
            ? saved.identityTags.filter((t: unknown): t is string => typeof t === 'string')
            : []
          // 关键：旧缓存标签与最新人设推导标签做并集，避免雷点标签被旧数据覆盖丢失
          const merged = [...new Set([...savedTags, ...base.identityTags].map((x) => String(x || '').trim()).filter(Boolean))]
          return merged.slice(0, 8)
        })(),
        signature: typeof saved.signature === 'string' ? saved.signature : base.signature,
        prompt: typeof saved.prompt === 'string' ? saved.prompt : base.prompt,
      })
    }
    // 保底：若本地存了新 id（未来扩展），忽略它，仍按默认顺序渲染
    return res.length ? res : [...byId.values()]
  } catch {
    return baseChars
  }
}

function buildDefaultStore(chars: CharacterInfo[]): ArchivesStore {
  const res: ArchivesStore = {}
  for (const c of chars) res[c.id] = createDefaultArchive(c)
  return res
}

/** 统计档内剧情条数（用于防误清空 / 择优恢复） */
function countPlotsInArchiveStore(raw: unknown): number {
  if (!raw || typeof raw !== 'object') return 0
  let n = 0
  for (const v of Object.values(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue
    const plots = (v as { plots?: unknown }).plots
    if (Array.isArray(plots)) n += plots.length
  }
  return n
}

/** IDB 与 localStorage 副本择优：谁剧情更多用谁（避免空档覆盖有数据的副本） */
function pickRicherArchiveRaw(a: unknown | null, b: unknown | null): unknown | null {
  const ca = countPlotsInArchiveStore(a)
  const cb = countPlotsInArchiveStore(b)
  if (cb > ca) return b
  if (ca > 0) return a
  return a ?? b
}

function readDatingArchivesLocalStorageCopy(): unknown | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

/**
 * 内存写入 KV 前与磁盘合并：禁止用「空 plots」静默覆盖磁盘上仍有剧情的角色档。
 * 真正清空须先经 applyArchivePatch / 显式重置把 KV 也写成空。
 */
function mergeArchiveStoreForPersist(kvStore: ArchivesStore, memory: ArchivesStore): ArchivesStore {
  const ids = new Set([...Object.keys(kvStore), ...Object.keys(memory)])
  const out: ArchivesStore = {}
  for (const id of ids) {
    const k = kvStore[id]
    const m = memory[id]
    if (m && k) {
      const mLen = Array.isArray(m.plots) ? m.plots.length : 0
      const kLen = Array.isArray(k.plots) ? k.plots.length : 0
      if (mLen === 0 && kLen > 0) {
        out[id] = { ...m, plots: k.plots }
      } else {
        out[id] = m
      }
    } else {
      out[id] = (m ?? k)!
    }
  }
  return out
}

/** 重载时：若内存某角色剧情更多，保留内存（防异步空档冲掉未落盘的新稿） */
function preferRicherArchives(memory: ArchivesStore, incoming: ArchivesStore): ArchivesStore {
  const ids = new Set([...Object.keys(memory), ...Object.keys(incoming)])
  const out: ArchivesStore = { ...incoming }
  for (const id of ids) {
    const m = memory[id]
    const i = incoming[id]
    if (!m) continue
    if (!i) {
      out[id] = m
      continue
    }
    const mLen = Array.isArray(m.plots) ? m.plots.length : 0
    const iLen = Array.isArray(i.plots) ? i.plots.length : 0
    if (mLen > iLen) out[id] = { ...i, ...m, plots: m.plots }
  }
  return out
}

function mergeArchives(chars: CharacterInfo[], parsed: unknown | null): ArchivesStore {
  try {
    if (parsed == null || typeof parsed !== 'object') return buildDefaultStore(chars)
    const parsedArchive = parsed as Partial<ArchivesStore>
    const merged = buildDefaultStore(chars)
    for (const c of chars) {
      const saved = parsedArchive[c.id]
      if (!saved) continue
      merged[c.id] = {
        ...merged[c.id],
        ...saved,
        characterId: c.id,
        plots: Array.isArray(saved.plots) ? (saved.plots as PlotItem[]) : merged[c.id].plots,
        pendingBranches: Array.isArray(saved.pendingBranches)
          ? (saved.pendingBranches as BranchOption[])
          : merged[c.id].pendingBranches,
        branchNodeHistory: Array.isArray(saved.branchNodeHistory)
          ? (saved.branchNodeHistory as number[])
          : [],
        godPerspective:
          typeof saved.godPerspective === 'boolean' ? saved.godPerspective : merged[c.id].godPerspective,
        mainCharacterOffstage:
          typeof (saved as { mainCharacterOffstage?: unknown }).mainCharacterOffstage === 'boolean'
            ? (saved as { mainCharacterOffstage: boolean }).mainCharacterOffstage
            : merged[c.id].mainCharacterOffstage,
        vnVoiceDisabled:
          typeof (saved as any).vnVoiceDisabled === 'boolean'
            ? ((saved as any).vnVoiceDisabled as boolean)
            : merged[c.id].vnVoiceDisabled,
        directorMode: (() => {
          const savedDm = (saved as { directorMode?: unknown }).directorMode
          if (typeof savedDm === 'boolean') return savedDm
          const legacyParaphrase = (saved as { vnCustomInputParaphrase?: unknown }).vnCustomInputParaphrase
          if (typeof legacyParaphrase === 'boolean') return legacyParaphrase
          return merged[c.id].directorMode
        })(),
        plotPace: normalizeDatingPlotPaceSettings(
          (saved as { plotPace?: Partial<DatingPlotPaceSettings> | null }).plotPace ??
            merged[c.id].plotPace,
        ),
        autoUserReaction:
          typeof (saved as { autoUserReaction?: unknown }).autoUserReaction === 'boolean'
            ? (saved as { autoUserReaction: boolean }).autoUserReaction
            : merged[c.id].autoUserReaction,
        thinkingChainEnabled:
          typeof (saved as { thinkingChainEnabled?: unknown }).thinkingChainEnabled === 'boolean'
            ? (saved as { thinkingChainEnabled: boolean }).thinkingChainEnabled
            : merged[c.id].thinkingChainEnabled,
        plotSseEnabled:
          typeof (saved as { plotSseEnabled?: unknown }).plotSseEnabled === 'boolean'
            ? (saved as { plotSseEnabled: boolean }).plotSseEnabled
            : isDatingPlotSseEnabled(merged[c.id].plotSseEnabled),
        consolePromptsEnabled:
          typeof (saved as { consolePromptsEnabled?: unknown }).consolePromptsEnabled === 'boolean'
            ? (saved as { consolePromptsEnabled: boolean }).consolePromptsEnabled
            : merged[c.id].consolePromptsEnabled !== false,
        commentModeEnabled: (() => {
          const migrated =
            (saved as { commentTheaterDefaultsOffMigrated?: unknown })
              .commentTheaterDefaultsOffMigrated === true
          // 旧档曾默认 true：未迁移前强制关，用户之后可自行打开
          if (!migrated) return false
          return typeof (saved as { commentModeEnabled?: unknown }).commentModeEnabled === 'boolean'
            ? (saved as { commentModeEnabled: boolean }).commentModeEnabled
            : false
        })(),
        plotArtifactVisualEnabled: (() => {
          const migrated =
            (saved as { commentTheaterDefaultsOffMigrated?: unknown })
              .commentTheaterDefaultsOffMigrated === true
          if (!migrated) return false
          return (
            typeof (saved as { plotArtifactVisualEnabled?: unknown }).plotArtifactVisualEnabled ===
            'boolean'
          )
            ? (saved as { plotArtifactVisualEnabled: boolean }).plotArtifactVisualEnabled
            : false
        })(),
        commentTheaterDefaultsOffMigrated: true,
        plotArtifactVisualPresetId: (() => {
          const raw = (saved as { plotArtifactVisualPresetId?: unknown }).plotArtifactVisualPresetId
          if (typeof raw === 'string' && raw.trim()) return raw.trim()
          return merged[c.id].plotArtifactVisualPresetId ?? 'random'
        })(),
        offlineDanmakuEnabled:
          typeof (saved as any).offlineDanmakuEnabled === 'boolean'
            ? (saved as any).offlineDanmakuEnabled
            : merged[c.id].offlineDanmakuEnabled,
        branchContinuationHint:
          typeof saved.branchContinuationHint === 'string' && saved.branchContinuationHint.trim()
            ? saved.branchContinuationHint.trim()
            : merged[c.id].branchContinuationHint,
        datingLengthTargetChars: (() => {
          const raw = (saved as { datingLengthTargetChars?: unknown }).datingLengthTargetChars
          if (typeof raw !== 'number' || !Number.isFinite(raw)) return merged[c.id].datingLengthTargetChars
          return clampDatingLengthTargetChars(raw)
        })(),
        datingIfLengthTargetChars: (() => {
          const raw = (saved as { datingIfLengthTargetChars?: unknown }).datingIfLengthTargetChars
          if (typeof raw !== 'number' || !Number.isFinite(raw)) return merged[c.id].datingIfLengthTargetChars
          return parsePlotDimensionLengthTarget(raw, 500)
        })(),
        datingIfOutputFormat: (() => {
          const raw = (saved as { datingIfOutputFormat?: unknown }).datingIfOutputFormat
          if (raw === 'html' || raw === 'prose') return raw
          return merged[c.id].datingIfOutputFormat ?? 'prose'
        })(),
        datingIfInjectOptions: normalizeDatingIfInjectOptions(
          (saved as { datingIfInjectOptions?: unknown }).datingIfInjectOptions ??
            merged[c.id].datingIfInjectOptions,
        ),
        datingParallelLengthTargetChars: (() => {
          const raw = (saved as { datingParallelLengthTargetChars?: unknown }).datingParallelLengthTargetChars
          if (typeof raw !== 'number' || !Number.isFinite(raw)) {
            return merged[c.id].datingParallelLengthTargetChars
          }
          return parsePlotDimensionLengthTarget(raw, 500)
        })(),
        interactiveMinBubbles: clampInteractiveMinBubbles(
          (saved as { interactiveMinBubbles?: unknown }).interactiveMinBubbles ??
            merged[c.id].interactiveMinBubbles,
        ),
        datingMaxContextTokens: (() => {
          const raw = (saved as { datingMaxContextTokens?: unknown }).datingMaxContextTokens
          if (typeof raw !== 'number' || !Number.isFinite(raw)) {
            return merged[c.id].datingMaxContextTokens ?? DATING_AI_DEFAULT_CONTEXT_TOKENS
          }
          return clampDatingMaxContextTokens(raw)
        })(),
        datingPlotContextInjectMode: normalizeDatingPlotContextInjectMode(
          (saved as { datingPlotContextInjectMode?: unknown }).datingPlotContextInjectMode ??
            merged[c.id].datingPlotContextInjectMode,
        ),
        datingPlotSummaryInjectRounds: (() => {
          const raw = (saved as { datingPlotSummaryInjectRounds?: unknown }).datingPlotSummaryInjectRounds
          if (typeof raw !== 'number' || !Number.isFinite(raw)) {
            return (
              merged[c.id].datingPlotSummaryInjectRounds ?? DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT
            )
          }
          return clampDatingPlotSummaryInjectRounds(raw)
        })(),
        generateParallelOnSend:
          typeof (saved as { generateParallelOnSend?: unknown }).generateParallelOnSend === 'boolean'
            ? (saved as { generateParallelOnSend: boolean }).generateParallelOnSend
            : merged[c.id].generateParallelOnSend,
        generateIfLineOnSend:
          typeof (saved as { generateIfLineOnSend?: unknown }).generateIfLineOnSend === 'boolean'
            ? (saved as { generateIfLineOnSend: boolean }).generateIfLineOnSend
            : merged[c.id].generateIfLineOnSend,
        plotOutputLanguage:
          typeof (saved as { plotOutputLanguage?: unknown }).plotOutputLanguage === 'string'
            ? String((saved as { plotOutputLanguage: string }).plotOutputLanguage).trim() ||
              merged[c.id].plotOutputLanguage
            : merged[c.id].plotOutputLanguage,
        dialogueLanguage:
          typeof (saved as { dialogueLanguage?: unknown }).dialogueLanguage === 'string'
            ? String((saved as { dialogueLanguage: string }).dialogueLanguage).trim() ||
              merged[c.id].dialogueLanguage
            : merged[c.id].dialogueLanguage,
        innerOsLanguage:
          typeof (saved as { innerOsLanguage?: unknown }).innerOsLanguage === 'string'
            ? String((saved as { innerOsLanguage: string }).innerOsLanguage).trim() ||
              merged[c.id].innerOsLanguage
            : merged[c.id].innerOsLanguage,
        dialogueTranslationSyncEnabled:
          typeof (saved as { dialogueTranslationSyncEnabled?: unknown }).dialogueTranslationSyncEnabled ===
          'boolean'
            ? (saved as { dialogueTranslationSyncEnabled: boolean }).dialogueTranslationSyncEnabled
            : merged[c.id].dialogueTranslationSyncEnabled,
        innerOsTranslationSyncEnabled:
          typeof (saved as { innerOsTranslationSyncEnabled?: unknown }).innerOsTranslationSyncEnabled ===
          'boolean'
            ? (saved as { innerOsTranslationSyncEnabled: boolean }).innerOsTranslationSyncEnabled
            : merged[c.id].innerOsTranslationSyncEnabled,
        dialogueTranslationLanguage:
          typeof (saved as { dialogueTranslationLanguage?: unknown }).dialogueTranslationLanguage ===
          'string'
            ? String((saved as { dialogueTranslationLanguage: string }).dialogueTranslationLanguage).trim() ||
              merged[c.id].dialogueTranslationLanguage
            : merged[c.id].dialogueTranslationLanguage,
      }
    }
    // 保留当前联系人列表之外的角色档，避免切换/短暂空列表时把旧剧情从合并结果里丢掉
    for (const [id, saved] of Object.entries(parsedArchive)) {
      if (!id || merged[id] || !saved || typeof saved !== 'object') continue
      const plots = Array.isArray((saved as CharacterArchive).plots)
        ? ((saved as CharacterArchive).plots as PlotItem[])
        : []
      const row = saved as CharacterArchive
      const migrated = row.commentTheaterDefaultsOffMigrated === true
      merged[id] = {
        ...createDefaultArchive({ ...FALLBACK_CHARACTER, id }),
        ...row,
        characterId: id,
        plots,
        commentModeEnabled: migrated ? row.commentModeEnabled === true : false,
        plotArtifactVisualEnabled: migrated ? row.plotArtifactVisualEnabled === true : false,
        commentTheaterDefaultsOffMigrated: true,
      }
    }
    return merged
  } catch {
    return buildDefaultStore(chars)
  }
}

/** 后台剧情落盘：不依赖 React 挂载，避免切走约会页后生成结果丢失 */
async function patchDatingArchiveInKv(
  characterId: string,
  characters: CharacterInfo[],
  updater: (prev: CharacterArchive) => CharacterArchive,
): Promise<ArchivesStore> {
  const archRaw = await pullPhoneKvWithLocalStorageLegacy(STORAGE_KEY, [STORAGE_KEY])
  const store = mergeArchives(characters, archRaw)
  const baseChar = characters.find((c) => c.id === characterId) ?? FALLBACK_CHARACTER
  const base = store[characterId] ?? createDefaultArchive(baseChar)
  const updatedArchive = updater(base)
  await collectPlotImagesForPersist(updatedArchive.plots)
  const hydratedArchive = await hydrateArchivePlotImages(updatedArchive)
  const nextStore = { ...store, [characterId]: hydratedArchive }
  const kvPayload = stripInlinePlotImagesForKvStore(nextStore)
  await personaDb.setPhoneKv(STORAGE_KEY, kvPayload)
  // 剧情档只以 IndexedDB 为准；localStorage 约 5MB，再镜像会 QuotaExceeded 弹窗
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
  return nextStore
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

/** 模型返回空白/解析失败时的 completion 重试次数（含一次精简上下文） */
const DATING_EMPTY_COMPLETION_ATTEMPTS = 3
const DATING_PLOT_MIN_RESPONSE_CHARS = 48

const STYLE_HINT =
  '旁白直写；对白只能用双引号"..."；内心OS：**仅**用一对英文半角 ** 包裹**可读心思（与界面渲染一致）；**单条 OS 宜 2～4 句、合计约 45～120 汉字（不少于 40 汉字）**，写潜台词与未说出口的那句，**禁止**十来字敷衍；**禁止**星号内只有「我……」「我…」占位；**禁止**在 ** 外单独缀一行「我……」；**禁止** OS 里骂/幼化 {{user}}、量胆子、狠话贬低身板、或嘲讽对方狠话（「傻逼」「胆子越来越大了」「你那小身板可以吗」「到时候你可别先认输」）——须遵守 `<CharUserEqualityOverride>` / `<NoCourageJudgment>` / `<NoThreatBelittlement>` / 内心 OS 平等铁律；上帝视角时旁白用他/她写约会对象与 NPC，他人心念/视线指向玩家须用「你」勿用身份卡姓名；OS 内「我」仍指约会对象且须语义连贯，勿在 OS 里写第三人称评价串戏。' +
  '对白口吻与微信私聊同角色对齐：口语短句、活人感；对白里勿用（）堆神态。'

function extractAiPlotSections(raw: string): { logicPass: string; planSummary: string; content: string } {
  const split = splitDatingAssistantOutput(raw)
  return {
    ...split,
    content: unwrapDimensionProseLineWraps(split.content),
  }
}

/** 剧情请求：不把 API 页的 maxTokens 带进 cfg（由采样 max_tokens:null 显式不设上限）。 */
function resolveDatingPlotApiConfig(apiConfig: {
  apiUrl?: string
  apiKey?: string
  modelId?: string
  maxTokens?: number
  streamEnabled?: boolean
}) {
  const { maxTokens: _omitMax, ...rest } = apiConfig
  void _omitMax
  return { ...rest }
}

/**
 * 模型偶发「扮演安全系统」：仿造 Absolute Override / 系统结算，提前掐断剧情并毁掉 `<thinking>`+正文格式。
 * 非客户端写入；视为无效 completion，触发重试。
 */
function isDatingMetaSystemAbortResidue(raw: string): boolean {
  const t = String(raw || '').trim()
  if (!t) return false
  if (/\[\s*SYSTEM\s+MESSAGE\s*:\s*Absolute\s+Override/i.test(t)) return true
  if (/Absolute\s+Override\s+Enforced/i.test(t)) return true
  if (/non-compliant\s+system\s+residue/i.test(t)) return true
  if (/prompt\s+injection\s+remnants/i.test(t)) return true
  if (/output has now officially terminated/i.test(t)) return true
  if (/系统最终结算/.test(t)) return true
  if (/系统已自动隔离|无效循环/.test(t)) return true
  if (/剧情锚点状态/.test(t) && /线下事实确认|记忆块落库/.test(t) && !/<thinking[\s>]/i.test(t))
    return true
  return false
}

function buildSlimDatingPlotChatMessages(params: {
  charUserDirective: string
  character: CharacterInfo
  userDemand: string
  userText: string | undefined
  historyBlock: string
  perspectiveRule: string
  perspectiveStrictRule: string
  perspectiveSwitchGuard?: string
  userReactionRule: string
  userReactionSlimHint: string
  lengthRule: string
  thinkingChainEnabled?: boolean
  /** 场控提示词关闭：精简重试不要强制思维链壳或直出 */
  presetOnly?: boolean
  charUserNames: CharUserNames
  godPerspective?: boolean
  mainCharacterOffstage?: boolean
  /** 精简续写时仍须提醒同轮附加块 */
  extrasAppendix?: string
}): Array<{ role: 'system' | 'user'; content: string }> {
  const historyTail = clipDatingReferenceTail(params.historyBlock, 6500, '最近剧情')
  const cotHint = params.presetOnly
    ? `【说明】上一轮请求上下文过长，材料已压缩。场控壳/直出禁令不套用，输出格式以线下预设为准；但【本节梗概】与尾声 ---WB_AFTER_PATCH--- 仍为客户端固定，不可省略。\n`
    : params.thinkingChainEnabled === false
      ? `【说明】上一轮请求上下文过长，材料已压缩。请**直接**输出剧情正文，禁止 \`<thinking>\` / 思维链标签。若下方附录要求读者评论/小剧场，正文后仍须补齐对应块。\n`
      : `【说明】上一轮请求上下文过长，材料已压缩。仍须先输出 \`<thinking>\`（可缩短至约 600 字内）再写正文；附录要求的读者评论/小剧场仍须在正文后输出。\n`
  const extras = params.extrasAppendix?.trim()
    ? `\n${params.extrasAppendix.trim()}\n`
    : ''
  const slimSystem = expandCharUserPlaceholders(
    `${params.charUserDirective}【约会剧情·精简续写】\n` +
      `${params.perspectiveRule}\n` +
      (params.perspectiveStrictRule ? `${params.perspectiveStrictRule}\n` : '') +
      (params.perspectiveSwitchGuard ? `${params.perspectiveSwitchGuard}\n` : '') +
      `${params.userReactionRule}\n` +
      `【当轮抢话·精简提醒】${params.userReactionSlimHint}\n` +
      `${params.lengthRule}\n` +
      `${buildOfflineDatingSlimMustInjectBody({
        customWritingPrompt: getActiveCustomWritingInjectBody(),
        replyStyleOverride: resolveOfflineReplyStyleAppendix(),
      })}\n\n` +
      `${cotHint}${extras}`,
    params.charUserNames,
  )
  const inputLabel = params.godPerspective
    ? '屏外剧情引导'
    : params.mainCharacterOffstage
      ? '玩家与NPC场景输入'
      : '玩家输入'
  const slimExtrasTail = params.extrasAppendix?.trim()
    ? `\n\n【文末提醒】若上方附录要求读者评论：正文须插【读者讨论位N】并写评论块（穿插用）。小剧场可完整 HTML；漏块客户端会补。`
    : ''
  const slimUser = expandCharUserPlaceholders(
    `以下是用户的输入内容，请围绕用户输入的内容生成剧情，不得偏离用户输入的内容。\n` +
      `（类型：${inputLabel}）\n\n` +
      `${params.userText?.trim() || '（开场，无输入）'}\n\n` +
      `${params.userDemand}\n` +
      `（若输入要求换日/跳时/换场，正文须落到该目的地；时间材料仅作出发参考。）\n\n` +
      `---\n\n` +
      `角色：${params.character.realName}；设定摘要=${params.character.prompt.slice(0, 900)}\n\n` +
      `最近剧情（节选，按时间序，**末尾最新优先**；**只取事实，禁止模仿旧稿写法**）：\n${historyTail || '（无）'}\n\n` +
      `【精简续写·方向】须围绕文首用户输入；最近剧情末尾只供事实承接，不得压过用户输入。禁止拾取主客体相反的对称旧梗；禁止顺着旧稿八股文风续写。\n\n` +
      `请围绕文首用户输入直接续写剧情，不得偏离。${slimExtrasTail}`,
    params.charUserNames,
  )
  return [
    { role: 'system', content: slimSystem },
    { role: 'user', content: slimUser },
  ]
}

const DATING_REGENERATE_DEFAULT_BIAS =
  '【重新生成】须与上一版在**用词、开场动作、桥段顺序、道具与换场**上明显区分，禁止同义洗稿或微调后复读；本轮以玩家填写的生成偏向为**内容最高优先级**（在不捏造与已定事实明文冲突的前提下重写场面）。'

async function requestDatingPlotCompletion(params: {
  apiConfig: {
    apiUrl?: string
    apiKey?: string
    modelId?: string
    maxTokens?: number
    streamEnabled?: boolean
  }
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  slimMessages: Array<{ role: 'system' | 'user'; content: string }>
  /** 不传 / 不设则不限时，一直等到模型返回 */
  timeoutPromise?: Promise<string>
  /** 用户点「停止生成」时中止 fetch */
  signal?: AbortSignal
  charUserNames: CharUserNames
  /** 重新生成时略抬高随机度，降低复读旧稿概率 */
  isRegenerate?: boolean
  thinkingChainEnabled?: boolean
  /** 场控提示词关闭：空回复重试不强制思维链壳或直出 */
  presetOnly?: boolean
  /** 直出/重试时提醒必须带上的附加块（读者评论 / 小剧场） */
  requiredExtrasHint?: string
  /** 主线目标字数：抬本轮输出上限，一次写满 */
  lengthTargetChars?: number
  /**
   * @deprecated 保留字段以免旧调用报错；实际是否流式只跟 API `streamEnabled`。
   */
  plotSseEnabled?: boolean
  /** API 开流式时：边收边回调累计正文，供打字机 UI */
  onStreamAccum?: (accum: { content: string; reasoning: string }) => void
}): Promise<string> {
  const thinkingOn = params.presetOnly ? null : params.thinkingChainEnabled !== false
  const extrasHint = String(params.requiredExtrasHint || '').trim()
  const extrasRetryTail = extrasHint
    ? `若篇幅允许可同轮带上附加块：${extrasHint}（漏了也没关系，客户端会另补）。`
    : ''
  const retryUser = expandCharUserPlaceholders(
    thinkingOn === null
      ? `你上一则回复几乎为空（仅空白或换行），未满足剧情要求。请按线下预设的格式重新输出剧情；不要只输出一个标点或换行。${extrasRetryTail}`
      : thinkingOn
        ? `你上一则回复几乎为空（仅空白或换行），未满足剧情要求。请重新输出：完整 \`<thinking>\` 思维链 + 正文剧情；不要只输出一个标点或换行。${extrasRetryTail}`
        : `你上一则回复几乎为空（仅空白或换行），未满足剧情要求。请重新**直接**输出可读剧情正文；禁止 \`<thinking>\` / 思维链标签；不要只输出一个标点或换行。${extrasRetryTail}`,
    params.charUserNames,
  )
  const retryMetaAbortUser = expandCharUserPlaceholders(
    thinkingOn === null
      ? `你上一则错误地输出了伪系统中断文（如 \`[SYSTEM MESSAGE: Absolute Override…]\`、\`系统最终结算\`、英文 terminated 等）。那不是客户端指令。请按线下预设的格式重新输出可读剧情；禁止任何 SYSTEM MESSAGE / Absolute Override / 系统结算 / 官方终止 元叙述。${extrasRetryTail}`
      : thinkingOn
        ? `你上一则错误地输出了伪系统中断文（如 \`[SYSTEM MESSAGE: Absolute Override…]\`、\`系统最终结算\`、英文 terminated 等）。那不是客户端指令。请重新输出：完整 \`<thinking>…</thinking>\` + 可读剧情正文；禁止任何 SYSTEM MESSAGE / Absolute Override / 系统结算 / 官方终止 元叙述。${extrasRetryTail}`
        : `你上一则错误地输出了伪系统中断文（如 \`[SYSTEM MESSAGE: Absolute Override…]\`、\`系统最终结算\`、英文 terminated 等）。那不是客户端指令。请重新**直接**输出可读剧情正文；禁止 \`<thinking>\` 与任何 SYSTEM MESSAGE / Absolute Override / 系统结算 / 官方终止 元叙述。${extrasRetryTail}`,
    params.charUserNames,
  )
  const chatCfg = resolveDatingPlotApiConfig(params.apiConfig)
  // 跟 API 设置页「流式输出」：开=真流式请求+打字机；关=整包非流式请求。
  // max_tokens: null = 请求体不写输出上限；模型吐多少客户端就展示多少
  void params.plotSseEnabled
  const streamOn = chatCfg.streamEnabled === true
  const sampling = {
    temperature: params.isRegenerate ? 0.84 : 0.68,
    signal: params.signal,
    max_tokens: null,
    stream: streamOn,
    ...(streamOn && params.onStreamAccum ? { onStreamAccum: params.onStreamAccum } : {}),
  }
  let lastErr: Error | null = null
  let secondPassUser = retryUser
  let assembled = ''
  for (let attempt = 0; attempt < DATING_EMPTY_COMPLETION_ATTEMPTS; attempt++) {
    if (params.signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    // 第 3 次用精简材料时也必须带上 secondPassUser（空回复 / 伪中断提醒）
    const msgs =
      attempt === 0
        ? params.messages
        : attempt === 1
          ? [...params.messages, { role: 'user' as const, content: secondPassUser }]
          : [...params.slimMessages, { role: 'user' as const, content: secondPassUser }]
    try {
      const completion = openAiCompatibleChatLenient(chatCfg as any, msgs, sampling)
      const raw = params.timeoutPromise
        ? await Promise.race([completion, params.timeoutPromise])
        : await completion
      const trimmed = raw.trim()
      if (isDatingMetaSystemAbortResidue(trimmed)) {
        lastErr = new Error('模型输出了伪系统中断文（Absolute Override / 系统结算），已丢弃')
        secondPassUser = retryMetaAbortUser
        console.warn(
          `[dating] plot completion meta-abort residue, retry ${attempt + 1}/${DATING_EMPTY_COMPLETION_ATTEMPTS}`,
        )
        continue
      }
      if (trimmed.length >= DATING_PLOT_MIN_RESPONSE_CHARS) {
        assembled = raw
        break
      }
      lastErr = new Error(`模型返回正文过短（约 ${trimmed.length} 字）`)
    } catch (e) {
      if (isAbortError(e)) throw e
      if (e instanceof Error && e.message.includes('剧情生成超时')) throw e
      lastErr = e instanceof Error ? e : new Error(String(e))
      // 禁止对 Failed to fetch 等断流自动重打：对端常已跑完并计费，重试会再扣一次
      if (isTransientNetworkError(e)) throw lastErr
      if (!isOpenAiEmptyAssistantParseError(e) && attempt === 0) throw lastErr
    }
    console.warn(`[dating] plot completion empty, retry ${attempt + 1}/${DATING_EMPTY_COMPLETION_ATTEMPTS}`)
  }
  if (!assembled.trim()) {
    throw new Error(
      lastErr?.message?.includes('伪系统中断')
        ? `模型连续输出伪系统中断文（Absolute Override / 系统结算），未能恢复剧情格式。请换更稳定的聊天模型后重试，或略缩短本轮目标字数后再生成。`
        : lastErr?.message?.includes('过短') || isOpenAiEmptyAssistantParseError(lastErr)
          ? `模型连续 ${DATING_EMPTY_COMPLETION_ATTEMPTS} 次几乎未返回正文（多为输入上下文过长或线路限流）。已自动精简材料重试仍失败：请换更稳定的聊天模型，或减少未总结微信摘录后重试。`
          : lastErr?.message || '剧情生成失败',
    )
  }

  return assembled
}

async function timelinePersistFieldsFromAiTextRaw(
  aiTextRaw: string,
  recordedAtMs: number,
  opts?: {
    apiConfig?: ApiConfig | null
    plotBody?: string
    /** 玩家输入 / 导演指令（「次日」等跨日证据） */
    userText?: string
    offlineBlock?: string
    characterId?: string
    characterRealName?: string
    /** 侧幕叙写：主角色未在场 */
    mainCharacterOffstage?: boolean
    /** 上帝视角：玩家未在场 */
    godPerspective?: boolean
    /** 上一回合故事内末尾公历锚点（用于禁止时间倒流） */
    storyCalendarAnchor?: string | null
    /** 线下末条公历（同日钳制基准；勿用已跳时的 storyNow） */
    offlineLastCalendarAnchor?: string | null
    /** 故事「现在」已晚于线下末条（用户线上跳时） */
    calendarAdvanced?: boolean
  },
) {
  const { memoryJsonText } = splitDatingAiResponseAndUnifiedMemoryJson(aiTextRaw)
  const timelineSnap = extractTimelineSnapshotTextFromAiTextRaw(aiTextRaw, recordedAtMs)
  let timelineDelta = extractTimelineDeltaFromMemoryJsonText(memoryJsonText)
  const plotBody =
    String(opts?.plotBody || '').trim() ||
    extractAiPlotSections(splitDatingAiResponseAndUnifiedMemoryJson(aiTextRaw).plotRaw).content.trim()
  const userText = String(opts?.userText || '').trim()
  if (!timelineDelta || !hasTimelineDeltaContent(timelineDelta)) {
    timelineDelta = await resolveStoryTimelineDeltaWithSeparateAttempt({
      chatFallback: opts?.apiConfig ?? null,
      inlineDelta: timelineDelta,
      fallback: {
        materialBlock: buildDatingStoryTimelineFallbackMaterial({
          offlineBlock: opts?.offlineBlock,
          plotBody,
        }),
        peerCharacterId: opts?.characterId,
        latestRoundBody: plotBody,
        storyCalendarAnchor: opts?.storyCalendarAnchor,
      },
      displayName: opts?.characterRealName?.trim() || '角色',
      notifyOnFailure: true,
    })
  }
  const floorMs = resolveStoryCalendarAnchorFloorMs(opts?.storyCalendarAnchor)
  if (timelineDelta && floorMs != null) {
    timelineDelta = enforceStoryTimelineDeltaChronology(timelineDelta, floorMs)
  }
  // 有「次日」等证据则强制推进；无则锁同日，并禁止同日时刻倒流
  if (timelineDelta) {
    const sameDayFloorLabel = opts?.calendarAdvanced
      ? opts?.storyCalendarAnchor
      : opts?.offlineLastCalendarAnchor || opts?.storyCalendarAnchor
    const sameDayFloorMs = resolveStoryCalendarAnchorFloorMs(sameDayFloorLabel)
    const evidenceBlob = [userText, plotBody].filter(Boolean).join('\n')
    const floorLabelWithClock = pickLatestStoryCalendarLabel(
      sameDayFloorLabel,
      opts?.offlineLastCalendarAnchor,
      opts?.storyCalendarAnchor,
    )
    timelineDelta = enforceStoryTimelineDeltaSameDayUnlessCrossDay(
      timelineDelta,
      sameDayFloorMs,
      evidenceBlob,
      floorLabelWithClock,
    )
  }
  if (timelineDelta && opts?.mainCharacterOffstage) {
    const aliases = opts.characterRealName?.trim()
      ? [opts.characterRealName.trim()]
      : undefined
    const presenceOpts = {
      mainCharacterId: opts.characterId?.trim() || undefined,
      mainCharAliases: aliases,
    }
    const rawPresent = timelineDelta.characters_present ?? []
    const filteredPresent = rawPresent.filter((t) => !isMainCharTimelineToken(t, presenceOpts))
    // 侧幕：强制 side 标记；在场名单不得含主角色（摘要在场=知情名单）
    timelineDelta = {
      ...timelineDelta,
      side_perspective: true,
      characters_present: filteredPresent.length
        ? filteredPresent
        : ['{{user}}'],
    }
  }
  if (timelineDelta && opts?.godPerspective) {
    // 上帝视角：玩家不在场 → 从在场/知情名单剔除 {{user}}
    const rawPresent = timelineDelta.characters_present ?? []
    const filteredPresent = rawPresent.filter((t) => {
      const s = String(t ?? '').trim().toLowerCase()
      if (!s) return false
      if (s === '{{user}}' || s === '{{player}}' || s === '玩家' || s === 'user') return false
      return true
    })
    timelineDelta = {
      ...timelineDelta,
      ...(filteredPresent.length
        ? { characters_present: filteredPresent }
        : rawPresent.length
          ? { characters_present: undefined }
          : {}),
    }
  }
  // 摘要展示文案须跟钳制后的 delta，禁止沿用模型原文里的错误年份【本轮锚点】
  const timelineSnapEnforced =
    timelineDelta && hasTimelineDeltaContent(timelineDelta)
      ? formatStoryTimelineDeltaForDisplay(timelineDelta, { recordedAtMs })
      : timelineSnap
  return { timelineSnap: timelineSnapEnforced || timelineSnap, timelineDelta }
}

function aiPlotPersistFields(
  parsed: { logicPass: string; planSummary: string; content: string },
  timelineSnapshot?: string,
  timelineDelta?: import('../memory/storyTimelineTypes').StoryTimelineSummaryDelta,
  dialogueTranslations?: import('./types').PlotDialogueTranslation[],
  innerOsTranslations?: import('./types').PlotDialogueTranslation[],
  readerComments?: PlotReaderComment[],
  plotHtmlVisual?: PlotHtmlVisual,
): Pick<
  PlotItem,
  | 'content'
  | 'logicPass'
  | 'planSummary'
  | 'versions'
  | 'versionLogicPasses'
  | 'versionTimelineSnapshots'
  | 'versionTimelineDeltas'
  | 'versionDialogueTranslations'
  | 'dialogueTranslations'
  | 'versionInnerOsTranslations'
  | 'innerOsTranslations'
  | 'currentVersionIndex'
  | 'timelineSnapshot'
  | 'timelineDelta'
  | 'readerComments'
  | 'versionReaderComments'
  | 'plotHtmlVisual'
  | 'versionPlotHtmlVisuals'
> {
  const base = initialAiPlotVersions(
    parsed.content,
    parsed.logicPass || undefined,
    parsed.planSummary,
    timelineSnapshot,
    timelineDelta,
    dialogueTranslations,
    innerOsTranslations,
    readerComments,
    plotHtmlVisual,
  )
  const snap = timelineSnapshot?.trim() || undefined
  const delta = timelineDelta && Object.keys(timelineDelta).length ? timelineDelta : undefined
  return {
    ...base,
    timelineSnapshot: snap,
    timelineDelta: delta,
    versionTimelineSnapshots: snap ? [snap] : [undefined],
    versionTimelineDeltas: delta ? [delta] : [undefined],
  }
}

function createDefaultArchive(character: CharacterInfo): CharacterArchive {
  return {
    characterId: character.id,
    plots: [],
    currentProgress: 0,
    modePreference: 'normal',
    godPerspective: false,
    mainCharacterOffstage: false,
    branchEnabled: false,
    offlineDanmakuEnabled: false,
    vnVoiceDisabled: false,
    directorMode: false,
    plotPace: createDefaultDatingPlotPaceSettings(),
    autoUserReaction: false,
    thinkingChainEnabled: true,
    plotSseEnabled: false,
    consolePromptsEnabled: true,
    commentModeEnabled: false,
    plotArtifactVisualEnabled: false,
    commentTheaterDefaultsOffMigrated: true,
    plotArtifactVisualPresetId: 'random',
    lastDateAt: null,
    pendingBranches: [],
    branchNodeHistory: [],
    datingMaxContextTokens: DATING_AI_DEFAULT_CONTEXT_TOKENS,
    datingPlotContextInjectMode: DATING_PLOT_CONTEXT_INJECT_MODE_DEFAULT,
    datingPlotSummaryInjectRounds: DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
    interactiveMinBubbles: clampInteractiveMinBubbles(undefined),
  }
}

async function loadPlayerIdentityForDating(
  characterId: string,
  sessionPlayerIdentityId?: string | null,
): Promise<PlayerIdentity | null> {
  const sid = String(sessionPlayerIdentityId ?? '').trim()
  if (sid && sid !== '__none__') {
    const sessionRow = await personaDb.getPlayerIdentity(sid).catch(() => null)
    if (sessionRow) return sessionRow
  }
  const cid = characterId.trim()
  if (!cid) return null
  const row = await personaDb.getCharacter(cid).catch(() => null)
  const bound = row?.playerIdentityId?.trim()
  if (bound && bound !== '__none__') {
    const boundRow = await personaDb.getPlayerIdentity(bound).catch(() => null)
    if (boundRow) return boundRow
  }
  const appId = (await personaDb.getCurrentIdentityId()).trim()
  if (appId && appId !== '__none__') {
    return (await personaDb.getPlayerIdentity(appId).catch(() => null)) ?? null
  }
  return null
}

async function enrichAiPlotWithOptionalDimensions(params: {
  char: CharacterInfo
  archiveSnap: CharacterArchive
  aiPlot: PlotItem
  plotsWithAi: PlotItem[]
  anchorBody: string
  /** 本轮玩家输入：IF 线须当作写作引导，否则双视角/完整故事规格会丢失 */
  playerInput?: string
  mergedGen?: NarrativeGenOptions
  perspective: NarrativePerspective
  apiConfig: ApiConfigCore | null
  translationRuntime?: import('../../api/translationProviders').TranslationRuntime | null
  translationDedicatedApi?: boolean
}): Promise<PlotItem> {
  const wantParallel =
    params.mergedGen?.generateParallelOnSend ?? params.archiveSnap.generateParallelOnSend ?? false
  const wantIf = params.mergedGen?.generateIfLineOnSend ?? params.archiveSnap.generateIfLineOnSend ?? false
  if (!wantParallel && !wantIf) return params.aiPlot

  const tail = formatRecentPlotsForPrompt(params.plotsWithAi, params.char.realName, 2200, {
    currentLens: datingNarrativeLensFromArchiveFlags({
      godPerspective: params.archiveSnap.godPerspective,
      mainCharacterOffstage: !!params.archiveSnap.mainCharacterOffstage,
    }),
  })
  const memCtx = await resolveDatingMemorySessionContext(params.char.id)
  const playerIdentity = await loadPlayerIdentityForDating(
    params.char.id,
    memCtx.sessionPlayerIdentityId,
  )
  const playerName =
    playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || null
  const listenerGenderForTr =
    playerIdentity?.gender === 'male' ||
    playerIdentity?.gender === 'female' ||
    playerIdentity?.gender === 'other'
      ? playerIdentity.gender
      : null
  const ifLengthTarget = parsePlotDimensionLengthTarget(
    params.archiveSnap.datingIfLengthTargetChars ?? 500,
    500,
  )
  const parallelLengthTarget = parsePlotDimensionLengthTarget(
    params.archiveSnap.datingParallelLengthTargetChars ?? 500,
    500,
  )
  const apiCfg =
    params.apiConfig?.apiUrl?.trim() && params.apiConfig?.apiKey?.trim() ? params.apiConfig : null
  const languageSettings = buildDimensionLanguageSettingsFromArchive({
    archive: params.archiveSnap,
    character: params.char,
    playerName,
    translationDedicatedApi: params.translationDedicatedApi === true,
  })
  const listenerName = playerName || '用户'
  const styleFromGen = {
    ...(params.mergedGen?.stylePrompt?.trim()
      ? { stylePrompt: params.mergedGen.stylePrompt.trim() }
      : {}),
    ...(params.mergedGen?.referenceSnippet?.trim()
      ? { referenceSnippet: params.mergedGen.referenceSnippet.trim() }
      : {}),
  }
  const styleFromStore = loadDatingStyleTuning(params.char.id)
  const stylePrompt =
    styleFromGen.stylePrompt || styleFromStore.stylePrompt.trim() || undefined
  const referenceSnippet =
    styleFromGen.referenceSnippet || styleFromStore.referenceSnippet.trim() || undefined

  const lifeContext = await loadDatingPlotDimensionLifeContext({
    character: params.char,
    playerIdentity,
  }).catch(() => null)

  let plot = params.aiPlot
  const ifWritingGuide = String(params.playerInput ?? '').trim()
  const genBase = {
    character: params.char,
    anchorPlotBody: params.anchorBody,
    tailContext: tail,
    writingGuide: '',
    godPerspective: params.archiveSnap.godPerspective,
    mainCharacterOffstage: !!params.archiveSnap.mainCharacterOffstage,
    perspective: params.perspective,
    apiConfig: apiCfg,
    playerIdentityCardName: playerName,
    outputLanguage: languageSettings.plotOutputLanguage,
    isVnMode: params.archiveSnap.modePreference === 'vn',
    languageSettings,
    stylePrompt,
    referenceSnippet,
    lifeContext: lifeContext ?? undefined,
    consolePromptsEnabled: params.archiveSnap.consolePromptsEnabled !== false,
    plotSseEnabled: isDatingPlotSseEnabled(params.archiveSnap.plotSseEnabled),
  }

  const dimStreamOn = apiCfg?.streamEnabled === true
  const makeDimStreamAccum = (dimKind: PlotDimensionKind) =>
    dimStreamOn
      ? (accum: { content: string; reasoning: string }) => {
          const content = String(accum.content ?? '')
          const reasoning = String(accum.reasoning ?? '').trim()
          const raw =
            reasoning && !/<thinking\b/i.test(content) && !/<think\b/i.test(content)
              ? `<thinking>\n${reasoning}\n</thinking>\n${content}`
              : content
          updateDatingPlotDimensionStreamDraftRaw(params.char.id, plot.id, dimKind, raw)
        }
      : undefined

  if (wantParallel) {
    const dimStartedAt = Date.now()
    if (dimStreamOn) beginDatingPlotDimensionStreamDraft(params.char.id, plot.id, 'parallel')
    try {
      const rawContent = await generateDatingPlotDimensionAi({
        ...genBase,
        kind: 'parallel',
        lengthTargetChars: parallelLengthTarget,
        onStreamAccum: makeDimStreamAccum('parallel'),
      })
      const finalized = await finalizeDatingDimensionTranslations({
        content: rawContent,
        languageSettings,
        apiConfig: apiCfg as import('../../api/types').ApiConfig | null,
        translationRuntime: params.translationRuntime,
        speakerName: params.char.realName,
        listenerName,
        listenerGender: listenerGenderForTr,
      })
      const parallelEventBase = {
        content: finalized.content,
        writingGuide: '',
        lengthTargetChars: parallelLengthTarget,
        outputLanguage: languageSettings.plotOutputLanguage,
        dialogueLanguage: languageSettings.dialogueLanguage ?? undefined,
        innerOsLanguage: languageSettings.innerOsLanguage ?? undefined,
        dialogueTranslations: finalized.dialogueTranslations,
        innerOsTranslations: finalized.innerOsTranslations,
        updatedAt: Date.now(),
        generationDurationMs: Math.max(0, Date.now() - dimStartedAt),
      }
      const timelineDelta = await resolveParallelEventSummaryDelta({
        apiConfig: apiCfg,
        mainCharacterId: params.char.id,
        plot: { ...plot, parallelEvent: parallelEventBase },
        anchorPlotBody: params.anchorBody,
      })
      plot = {
        ...plot,
        parallelEvent: {
          ...parallelEventBase,
          ...(timelineDelta ? { timelineDelta } : {}),
        },
      }
    } finally {
      clearDatingPlotDimensionStreamDraft(params.char.id, plot.id, 'parallel')
    }
  }
  if (wantIf) {
    const dimStartedAt = Date.now()
    if (dimStreamOn) beginDatingPlotDimensionStreamDraft(params.char.id, plot.id, 'if')
    try {
      const rawContent = await generateDatingPlotDimensionAi({
        ...genBase,
        kind: 'if',
        writingGuide: ifWritingGuide,
        lengthTargetChars: ifLengthTarget,
        playerIdentity,
        ifInjectOptions: normalizeDatingIfInjectOptions(params.archiveSnap.datingIfInjectOptions),
        outputFormat:
          params.archiveSnap.datingIfOutputFormat === 'html' ? 'html' : 'prose',
        onStreamAccum: makeDimStreamAccum('if'),
      })
      const ifHtml = normalizePlotDimensionHtmlContent(rawContent, ifWritingGuide)
      const finalized = ifHtml
        ? { content: ifHtml, dialogueTranslations: undefined, innerOsTranslations: undefined }
        : await finalizeDatingDimensionTranslations({
            content: rawContent,
            languageSettings,
            apiConfig: apiCfg as import('../../api/types').ApiConfig | null,
            translationRuntime: params.translationRuntime,
            speakerName: params.char.realName,
            listenerName,
            listenerGender: listenerGenderForTr,
          })
      plot = {
        ...plot,
        ifLine: {
          content: finalized.content,
          writingGuide: ifWritingGuide,
          lengthTargetChars: ifLengthTarget,
          outputLanguage: languageSettings.plotOutputLanguage,
          dialogueLanguage: languageSettings.dialogueLanguage ?? undefined,
          innerOsLanguage: languageSettings.innerOsLanguage ?? undefined,
          dialogueTranslations: finalized.dialogueTranslations,
          innerOsTranslations: finalized.innerOsTranslations,
          updatedAt: Date.now(),
          generationDurationMs: Math.max(0, Date.now() - dimStartedAt),
        },
      }
    } catch (e) {
      // 主线剧情已落库；IF 可玩门闸失败不拖垮整轮发送
      console.warn('[dating] IF line skipped (playable HTML gate)', e)
    } finally {
      clearDatingPlotDimensionStreamDraft(params.char.id, plot.id, 'if')
    }
  }
  return plot
}

/** 与私聊 ChatRoom / 记忆进度页对齐：storage 键只用「马甲 + 会话身份」，不用绑定身份覆盖。 */
async function resolveDatingWeChatConversationScope(
  characterId: string,
  sessionPlayerIdentityId?: string | null,
): Promise<{
  chRow: Character | null
  sessionPid: string
  wechatAccountId: string | null
  conversationKey: string
}> {
  const cid = characterId.trim()
  const chRow = await personaDb.getCharacter(cid).catch(() => null)
  const bundle = await loadAccountsBundle()
  const wechatAccountId = bundle?.currentAccountId?.trim() || null
  const account = wechatAccountId && bundle ? findAccountById(bundle, wechatAccountId) : null
  const appPid = account
    ? resolveAccountSessionIdentityId(account)
    : (await personaDb.getCurrentIdentityId()).trim() || '__none__'
  const sessionPid = sessionPlayerIdentityId?.trim()
    ? sessionPlayerIdentityId.trim()
    : await resolveActivePrivateChatSessionPlayerIdentityId({
        characterId: cid,
        wechatAccountId,
        appPlayerIdentityId: appPid,
      })
  const conversationKey = resolvePrivateWeChatStorageConversationKey(cid, wechatAccountId, sessionPid)
  return { chRow, sessionPid, wechatAccountId, conversationKey }
}

/** 与私聊 ChatRoom / 记忆进度页同一套会话键，避免约会计轮与进度展示错位。 */
async function resolveDatingMemorySessionContext(characterId: string): Promise<{
  wechatAccountId: string | null
  sessionPlayerIdentityId: string
  conversationKey: string
}> {
  const cid = characterId.trim()
  const bundle = await loadAccountsBundle()
  const acc = bundle?.currentAccountId?.trim() || null
  const account = acc && bundle ? findAccountById(bundle, acc) : null
  const appPid = account
    ? resolveAccountSessionIdentityId(account)
    : (await personaDb.getCurrentIdentityId()).trim() || '__none__'
  const sessionPid = await resolveActivePrivateChatSessionPlayerIdentityId({
    characterId: cid,
    wechatAccountId: acc,
    appPlayerIdentityId: appPid,
  })
  const scope = await resolveDatingWeChatConversationScope(cid, sessionPid)
  return {
    wechatAccountId: acc,
    sessionPlayerIdentityId: sessionPid,
    conversationKey: scope.conversationKey,
  }
}

function countUnsummarizedInjectLines(block: string): number {
  return block.split('\n').filter((l) => l.trimStart().startsWith('- [')).length
}

function stripUnsummarizedBlockFooter(block: string): string {
  return block.replace(/\n（↑[\s\S]*$/u, '').trim()
}

function plotItemsToSnapshots(plots: PlotItem[]): DatingPlotSnapshotItem[] {
  return plots.map((p) => {
    const activeDelta = p.type === 'ai' ? getAiPlotActiveTimelineDelta(p) : undefined
    return {
      id: p.id,
      type: p.type,
      content: p.content,
      timestamp: p.timestamp,
      ...(p.planSummary ? { planSummary: p.planSummary } : {}),
      ...(activeDelta ? { timelineDelta: activeDelta } : {}),
      ...(p.type === 'ai' && p.timelineSnapshot ? { timelineSnapshot: p.timelineSnapshot } : {}),
    }
  })
}

/**
 * 已达「自动总结间隔」但同一 HTTP 未产出可解析合并 JSON 时：补一轮独立请求总结。
 * 与私聊共用 `autoSummaryInterval` 计数（仅 ChatRoom / 遇见触发 {@link personaDb.bumpMemoryAiRoundCount}；约会推剧情不计轮）。
 */
function scheduleDatingMemoryAutoSummary(
  characterId: string,
  characterRealName: string,
  apiCfg: ApiConfig | null,
  datingPlotsSnapshot: DatingPlotSnapshotItem[],
  conversationKey: string,
  datingAiPlotId?: string | null,
  sessionCtx?: { sessionPlayerIdentityId?: string | null; wechatAccountId?: string | null },
) {
  void (async () => {
    const cid = characterId.trim()
    const ck = conversationKey.trim()
    if (!cid || !ck) return
    try {
      await runUnifiedAutoMemorySummaryAfterThreshold({
        apiConfig: apiCfg,
        conversationKey: ck,
        characterId: cid,
        characterRealName,
        datingPlotsSnapshot,
        sessionPlayerIdentityId: sessionCtx?.sessionPlayerIdentityId ?? undefined,
        wechatAccountId: sessionCtx?.wechatAccountId ?? undefined,
        /** finalize 已 bump 消耗计轮；此处仅补写总结，失败时 catch 再 rollback 到临界值 */
        skipConversationRoundBump: true,
        datingAiPlotId: datingAiPlotId ?? undefined,
        summaryNotifyKind: 'dating',
      })
    } catch (err) {
      await personaDb.rollbackMemoryAiRoundCountForRetry(ck)
      const privSource = parseWechatAccountPrivateConversationKey(ck)
      await notifyMemorySummaryAttempt({
        ok: false,
        primaryWritten: false,
        conversationKey: ck,
        characterId: cid,
        displayName: characterRealName.trim() || '对方',
        kind: 'dating',
        sessionPlayerIdentityId: privSource?.sessionPlayerId,
        wechatAccountId: privSource?.wechatAccountId,
        datingAiPlotId: datingAiPlotId ?? undefined,
        failureReason: err instanceof Error ? err.message.trim() : String(err),
      })
    }
  })()
}

/**
 * 约会每段 AI 落库后：默认走每轮摘要表；不再占用微信私聊/群聊的「线上总结间隔」计轮。
 * 未到间隔 prose 总结时若尾部 JSON 含 linked，仍只落人脉关联记忆（不写主角、不推进游标）。
 */
async function finalizeDatingMemoryAfterAiReply(params: {
  apiConfig: ApiConfig | null
  aiTextRaw: string
  memoryGather: UnifiedMemoryGatherResult | null
  plotsSnapshotAfterAi: DatingPlotSnapshotItem[]
  char: CharacterInfo
  /**
   * 本轮写出合并记忆 JSON 的那条 AI 剧情气泡 id（与数组末尾无关）。
   * 重新生成中间某条时必须传入该条 id，否则会用「最后一条 AI」误绑轮次，关联记忆无法覆盖本条旧稿。
   */
  memoryTurnAiPlotId?: string | null
  /** 「重新回复」重生当轮 AI 剧情：不额外 +1 自动总结计轮 */
  skipMemoryRoundBump?: boolean
  /** 本轮模型 inline 尾声补丁是否已成功写库 */
  worldBookInlinePatchApplied?: boolean
  /** 主回复已输出合法 ---WB_AFTER_PATCH--- JSON（含 patches=[]） */
  worldBookEpilogueJudged?: boolean
  /** 落库后的完整 plot 列表，用于重建剧情时间轴行表（覆盖重新生成，不重复 append） */
  plotsAfterAi?: PlotItem[]
  /** 本轮刚生成平行事件时传入对应 plot id，rebuild 成功后弹 toast */
  notifyParallelSummaryForPlotId?: string | null
  /** 本轮玩家输入（用于尾声补丁过滤：是否主动拉近） */
  userText?: string
}): Promise<{
  linkedNpcNames: string[]
  /** 本轮尾声写库前快照（JSON 尾 / 每轮判断 / 总结补救）；需合并进对应 AI 剧情 */
  epilogueRevertEntries?: WorldBookAfterRevertEntry[]
}> {
  const memSettings = await personaDb.getMemorySettings()
  const rowPerRoundMode = isOfflineDatingRowPerRoundMode(memSettings)
  const linkedOn = isLinkedMemoryAutoSummaryEnabled(memSettings)
  const datingMemOn = memSettings.autoSummaryEnabled !== false
  if (!linkedOn && !datingMemOn) return { linkedNpcNames: [] }

  /** 生成前 gather 不含本轮 AI 剧情；linked 校验需要含本轮正文的 freshGather。 */
  const memCtx = await resolveDatingMemorySessionContext(params.char.id)
  const freshGather =
    params.plotsSnapshotAfterAi.length > 0
      ? await gatherUnifiedMemoryInputsForDatingTurn({
          characterId: params.char.id,
          characterRealName: params.char.realName,
          datingPlotsSnapshot: params.plotsSnapshotAfterAi,
          sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
          wechatAccountId: memCtx.wechatAccountId,
          conversationKey: memCtx.conversationKey,
        })
      : null
  const gatherForApply = freshGather ?? params.memoryGather
  if (!gatherForApply) return { linkedNpcNames: [] }

  const ck = gatherForApply.conversationKey
  const datingAiPlotId =
    params.memoryTurnAiPlotId?.trim() ||
    lastAiDatingPlotIdInSnapshot(params.plotsSnapshotAfterAi)
  const turnPlotBody = aiPlotBodyFromSnapshotById(params.plotsSnapshotAfterAi, datingAiPlotId)
  /** 线下约会不再占用微信私聊/群聊的线上总结计轮（见记忆配置 · 线上总结间隔）。 */
  const shouldSummarize = false

  const isRegenerateTurn = params.skipMemoryRoundBump === true

  if (linkedOn && datingAiPlotId && isRegenerateTurn) {
    if (rowPerRoundMode) {
      const npcIds = [...gatherForApply.npcLinked.allowedNpcIds]
      await deleteStoryTimelineLinkedRowsForDatingRound({
        characterIds: [...linkedMemoryOwnerIdsForGather(gatherForApply), ...npcIds, params.char.id],
        plotId: datingAiPlotId,
      })
    } else {
      await personaDb.deleteAutoLinkedMemoriesForDatingRoundMulti(
        linkedMemoryOwnerIdsForGather(gatherForApply),
        datingAiPlotId,
      )
    }
  }

  const split = splitDatingAiResponseAndUnifiedMemoryJson(params.aiTextRaw)
  const linkedNpcNamesWritten: string[] = []
  let primaryWritten = false
  let epiloguePatchesApplied = 0
  let epilogueRevertEntries: WorldBookAfterRevertEntry[] | undefined
  if (split.memoryJsonText?.trim()) {
    const r = await tryApplyDatingCombinedMemoryJsonTail({
      memoryJsonText: split.memoryJsonText.trim(),
      gather: gatherForApply,
      offlinePlotsForCursorAdvance: gatherForApply.offlinePlotsPrior,
      writePrimaryAndAdvanceCursors: rowPerRoundMode ? false : shouldSummarize,
      datingAiPlotId,
      summaryNotifyKind: 'dating',
      skipConversationRoundBump: shouldSummarize,
      chatFallback: rowPerRoundMode ? undefined : params.apiConfig,
      latestAiPlotBody: turnPlotBody,
    })
    primaryWritten = r.primaryWritten
    epiloguePatchesApplied = r.epiloguePatchesApplied
    linkedNpcNamesWritten.push(...(r.linkedNpcNamesWritten ?? []))
    epilogueRevertEntries = mergeWorldBookAfterRevertEntries(
      epilogueRevertEntries,
      r.epilogueRevertEntries,
    )
  }
  if (shouldSummarize && primaryWritten) {
    await personaDb.resetMemoryAiRoundCountForConversation(ck)
    const mainRow = await personaDb.getCharacter(params.char.id).catch(() => null)
    const recentTranscript = params.plotsSnapshotAfterAi
      .slice(-12)
      .map((p) => {
        const who = p.type === 'player' ? '我' : params.char.realName.trim() || '角色'
        const body = String(p.content ?? '').trim().slice(0, 800)
        return body ? `${who}：${body}` : ''
      })
      .filter(Boolean)
      .join('\n')
    const summaryMaterials = [
      gatherForApply.offlineBlock?.trim() ? `【线下】\n${gatherForApply.offlineBlock.trim()}` : '',
      gatherForApply.npcLinked.block?.trim() ? `【人脉】\n${gatherForApply.npcLinked.block.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n')
    const epiPhase = await finalizeWorldBookAfterAutoSummaryPhase({
      apiConfig: params.apiConfig,
      conversationKey: ck,
      character: mainRow,
      epiloguePatchesApplied,
      recentTranscript,
      latestReplyHint: turnPlotBody.trim(),
      summaryMaterialsBlock: summaryMaterials,
    })
    const phaseSnap = mainRow?.id
      ? epiPhase.revertByCharacterId.get(mainRow.id.trim())
      : undefined
    if (phaseSnap?.length) {
      epilogueRevertEntries = mergeWorldBookAfterRevertEntries(epilogueRevertEntries, phaseSnap)
    }
  }
  const shouldTryLinkedFallback =
    !rowPerRoundMode &&
    linkedOn &&
    linkedNpcNamesWritten.length === 0 &&
    (isRegenerateTurn
      ? turnPlotBody.trim().length > 0
      : await datingTurnMayNeedLinkedMemoryWrite(
          gatherForApply,
          params.plotsSnapshotAfterAi,
          datingAiPlotId,
        ))
  if (shouldTryLinkedFallback) {
    const roster = await buildEligibleLinkedMemoryRosterForDatingAppendix(
      gatherForApply.plotsArchiveId,
      params.char.id,
    )
    const r = await runDatingLinkedMemoryFallbackWhenNoJsonTail({
      apiConfig: params.apiConfig,
      gather: gatherForApply,
      offlinePlotsForCursorAdvance: gatherForApply.offlinePlotsPrior,
      datingAiPlotId,
      eligibleLinkedNpcRoster: roster,
      latestAiPlotBody: turnPlotBody,
    })
    if (r.linkedNpcNamesWritten.length) linkedNpcNamesWritten.push(...(r.linkedNpcNamesWritten ?? []))
  }
  if (shouldSummarize && datingMemOn && !primaryWritten && !rowPerRoundMode) {
    scheduleDatingMemoryAutoSummary(
      params.char.id,
      params.char.realName,
      params.apiConfig,
      params.plotsSnapshotAfterAi,
      ck,
      datingAiPlotId,
      {
        sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
        wechatAccountId: memCtx.wechatAccountId,
      },
    )
    return {
      linkedNpcNames: [],
      ...(epilogueRevertEntries?.length ? { epilogueRevertEntries } : {}),
    }
  }

  if (params.plotsAfterAi?.length && (rowPerRoundMode || !shouldSummarize || isRegenerateTurn)) {
    try {
      const rebuild = await rebuildStoryTimelineFromDatingPlots(params.char.id, params.plotsAfterAi, {
        apiConfig: params.apiConfig,
      })
      const notifyPlotId = params.notifyParallelSummaryForPlotId?.trim()
      if (notifyPlotId && rebuild.parallelSummaryPlotIds.includes(notifyPlotId)) {
        const plot = params.plotsAfterAi.find((p) => p.id === notifyPlotId)
        if (plot) {
          await notifyParallelSummaryTableWritten(params.char.realName, params.char.id, plot)
        }
      }
    } catch (rebuildErr) {
      console.warn('[dating] story timeline rebuild failed', rebuildErr)
    }
  }

  const latestRoundBodyForEpilogue = turnPlotBody.trim() || split.plotRaw.trim()
  if (latestRoundBodyForEpilogue) {
    try {
      const mainRow = await personaDb.getCharacter(params.char.id)
      const aiPlotCountInSnapshot = params.plotsSnapshotAfterAi.filter((p) => p.type === 'ai').length
      const perRound = await finalizeWorldBookAfterPerAiRound({
        apiConfig: params.apiConfig,
        character: mainRow,
        latestRoundBody: latestRoundBodyForEpilogue,
        displayName: params.char.realName,
        inlinePatchApplied: params.worldBookInlinePatchApplied,
        inlineEpilogueJudged: params.worldBookEpilogueJudged,
        epiloguePatchesApplied,
        datingContext: {
          isEarlyRound: aiPlotCountInSnapshot <= 1,
          hasOnlineWechatFacts: gatherForApply.hadOnline,
          historyPlotCount: aiPlotCountInSnapshot,
          userText: params.userText,
        },
      })
      if (perRound.status === 'applied' && perRound.revertEntries?.length) {
        epilogueRevertEntries = mergeWorldBookAfterRevertEntries(
          epilogueRevertEntries,
          perRound.revertEntries,
        )
      }
    } catch (epilogueErr) {
      console.warn('[dating] per-round epilogue sync failed', epilogueErr)
    }
  }

  return {
    linkedNpcNames: [...new Set(linkedNpcNamesWritten.map((n) => n.trim()).filter(Boolean))],
    ...(epilogueRevertEntries?.length ? { epilogueRevertEntries } : {}),
  }
}

function buildPlayerIdentityPromptBlock(
  identity: PlayerIdentity | null,
  datingCharacterName: string,
  injectCaps?: {
    worldBookMaxChars?: number
    bioMaxChars?: number
    lifeOverlay?: {
      name?: string
      age?: number
      gender?: PlayerIdentity['gender']
      identity?: string
    } | null
    lifeBlock?: string
  },
): string {
  const deixisRule =
    `指代规则：玩家台词里的「你/你的」默认指向约会对象（${datingCharacterName}）一方；「我/我的」指玩家本人。` +
    '禁止把「你的经纪人/你的同事」误写成玩家职业。'
  if (!identity) {
    return (
      `【用户身份卡】未绑定。称呼玩家时默认用「你」，不要编造姓名、职业或头衔。` +
      `亦**禁止**臆造 {{user}} 的体质/忌口/口味（如胃不好、不能吃辣）；无明文依据时勿写成永久设定。${deixisRule}`
    )
  }
  const name = injectCaps?.lifeOverlay?.name?.trim() || identity.name?.trim()
  const role =
    injectCaps?.lifeOverlay?.identity?.trim() || identity.identity?.trim()
  const head = name ? `称呼参考（供对白称呼，非旁白代词硬性规定）：${name}；` : ''
  const occ = role ? `职业/身份：${role}；` : ''
  const bioCap = injectCaps?.bioMaxChars ?? 2000
  const detailCard = `\n【用户身份档案·细节】\n${buildCharacterCard(identity, {
    bioMaxChars: bioCap,
    lifeOverlay: injectCaps?.lifeOverlay,
  })}`
  const lifeBlock = injectCaps?.lifeBlock?.trim()
    ? `\n【用户身份可变人生·本角色线】\n${injectCaps.lifeBlock.trim()}`
    : ''
  const wbBlock = (() => {
    const cap = injectCaps?.worldBookMaxChars ?? 4200
    const t = buildWorldBookText(identity, Math.max(400, cap), { voice: 'player_identity' }).trim()
    return t ? `\n【用户身份·世界书】\n${t}` : ''
  })()
  const occupationIronRule = role
    ? `【玩家身份铁律·最高优先级】凡描写**玩家本人（{{user}}）**的社会身份、职业、称谓、与 ${datingCharacterName}/NPC 的关系（如同事/员工/练习生/学生），**必须以本卡「职业/身份：${role}」及下方【用户身份·世界书】/可变人生为准**。**禁止**擅自改写成公司员工、正式职员、打工人、办公室同事等与本卡矛盾的设定；**禁止**因 ${datingCharacterName} 的世界书、人脉网或长期记忆里出现模糊「上班/工作」字样，就把 {{user}} 默认当成 ${datingCharacterName} 的同事或下属——除非玩家身份卡或玩家世界书**明确**如此。\n`
    : `【玩家身份铁律】凡涉及**玩家本人（{{user}}）**的身份与职业，须以本卡与【用户身份·世界书】/可变人生为准；无写明的职务**禁止**臆造（尤其禁止默认写成 ${datingCharacterName} 的公司员工）。\n`
  const playerFactIronRule =
    `【玩家事实铁律·最高优先级】{{user}} 的体质/健康（胃不好、体弱、过敏等）、忌口与口味（不能吃辣、不喝冰等）、习惯癖好、家庭/过往细节：` +
    `**仅可**使用本卡、【用户身份·世界书】、【可变人生·本角色线】、本轮玩家输入、或近期剧情/记忆中**明文已出现**的内容。` +
    `**禁止**为写「体贴恋人」套模板臆造上述设定（尤禁默认「胃不好不能吃辣」）；无依据时改写为当场询问、或只写通用关心（天气、早点睡），勿落成永久人设。\n`
  return (
    `【用户身份卡 · 须完整参考（高于约会对象档案中对玩家的模糊猜测）】` +
    `身份与**玩家侧**世界书条目均描述**玩家本人**；与约会对象「${datingCharacterName}」的人设、世界书勿混写。${head}${occ}\n` +
    `${occupationIronRule}` +
    `${playerFactIronRule}` +
    `若当轮 user 里的「约会对象·世界书」或 system 档案室条目中，写明**玩家本人**的在校社团职务、职级等，且与本卡已知信息无矛盾，**一律以该条文为准**；**禁止**因本卡「职业/身份」栏未写而忽略，也**禁止**把条文里归玩家一方的职务改写到约会对象「${datingCharacterName}」头上；**若约会对象侧条文与本卡冲突，以本【用户身份卡】为准**。\n` +
    `${deixisRule}` +
    detailCard +
    lifeBlock +
    wbBlock
  )
}

async function generateDatingAi(
  character: CharacterInfo,
  apiConfig: { apiUrl?: string; apiKey?: string; modelId?: string; streamEnabled?: boolean } | null,
  history: PlotItem[],
  prompt: string,
  userText: string | undefined,
  opts: {
    godPerspective: boolean
    mainCharacterOffstage: boolean
    perspective: NarrativePerspective
    isVnMode?: boolean
    vnVoiceDisabled?: boolean
    plotOutputLanguage?: string
    dialogueLanguage?: string
    innerOsLanguage?: string
    dialogueTranslationSyncEnabled?: boolean
    innerOsTranslationSyncEnabled?: boolean
    dialogueTranslationLanguage?: string
    /** true：API 设置「翻译」副接口开启 */
    translationDedicatedApi?: boolean
  },
  onlineCtx?: {
    /** 已废弃注入：约会 prompt 不再贴「线上近期聊天」，与「尚未总结·私聊」去重；字段保留兼容旧调用 */
    recentMessages?: string
    longTermMemory: string
    initialBias?: string
    unsummarizedPrivateBlock?: string
    unsummarizedGroupBlock?: string
    unsummarizedOfflineBlock?: string
    /** 已废弃：「最近 6 轮参考」与「尚未总结」重复，不再注入 */
    recentPrivateAiRoundsBlock?: string
    recentOfflineAiRoundsBlock?: string
    /** 结构化剧情时间轴（自动总结维护） */
    storyTimelineBlock?: string
    dedupePrivateRecentOmitted?: boolean
    dedupeOfflineRecentOmitted?: boolean
    conversationKey?: string
    /** 本轮线下生成所对齐的线上消息时间窗 */
    onlineInjectScope?: DatingOnlineInjectScopeMeta
    /** 故事内「现在」（可晚于线下末条；线上推进后优先） */
    storyNowLabel?: string
    /** @deprecated 兼容旧字段；现为故事「现在」或线下末条 */
    storyCalendarAnchor?: string
  },
  playerIdentity?: PlayerIdentity | null,
  genOptions?: NarrativeGenOptions,
  datingExtras?: {
    unifiedMemoryAppendix?: string
    regeneratingWorldBookBaseline?: boolean
    /** API 开流式时：重新生成覆盖该剧情 id；新发送省略 */
    streamDraftReplacePlotId?: string | null
  },
  signal?: AbortSignal,
): Promise<DatingAiGenResult> {
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  if (!apiConfig?.apiUrl || !apiConfig?.apiKey || !apiConfig?.modelId) {
    await new Promise((r) => window.setTimeout(r, 240))
    const seed = userText?.trim() || prompt.slice(0, 28)
    const mockConsoleOn = genOptions?.consolePromptsEnabled !== false
    const mockCommentOn = mockConsoleOn && genOptions?.commentModeEnabled === true
    const mockTheaterOn = mockConsoleOn && genOptions?.plotArtifactVisualEnabled === true
    let body = `${character.realName}把步子放慢半拍，先看了一眼门口，再把手机扣在桌面上。
"${seed.slice(0, 24)}。"他低声接住这个话题，语气平稳。`
    if (mockCommentOn) {
      body += `\n\n【读者讨论位1】\n\n【读者评论】\n#1\n★|路人甲|12|这节奏有点好玩\n·|路人乙|3|门口那一眼我懂\n【读者评论结束】`
    }
    if (mockTheaterOn) {
      body += `\n\n【小剧场】\n<details><summary>🎭 门口一瞥</summary>\n\`\`\`html\n<div class="title-custom">门口一瞥</div><p>${character.realName}把手机扣在桌上。</p>\n\`\`\`\n</details>\n【小剧场结束】`
    }
    body += `\n\n【本节梗概】门口放慢半拍`
    if (!mockConsoleOn || genOptions?.thinkingChainEnabled === false) {
      return { text: body }
    }
    const text = `<thinking>
【总控】占位续写；承接玩家意图与人设边界。
【情感协议】中立模糊 → 观察。
【主轴】意图摘要一句（非复读）。
【时空】当场时间/地点；季节一行；跨度一行。
【线上事实】无 / 或一句。
【知情边界】仅写可知情点。
【关系温度】阶段半句。
【创作自检】首句对白/动作；拟避开近乎/仿佛；无亲密。
【推进】锚点+衔接；末句动作或对白。
【代写边界】与本轮模式一致。
【落笔】字数区间；第一句草稿。
【终检】1～9：通过
自检结论：通过
</thinking>
${body}`
    return { text }
  }
  let { godPerspective, mainCharacterOffstage, perspective, isVnMode = false, vnVoiceDisabled = false } =
    opts
  /**
   * 关：只取消内置功能提示词（人称、字数、时间推进、抢话、评论、小剧场、输出语言、
   * 直出/思维链壳、导演、上帝、侧幕）。线上消息、剧情时间轴、最近剧情、长期记忆仍注入。
   */
  const consolePromptsOn = genOptions?.consolePromptsEnabled !== false
  if (!consolePromptsOn) {
    godPerspective = false
    mainCharacterOffstage = false
  }
  const langSettings = normalizeDatingLanguageSettings({
    plotOutputLanguage: opts.plotOutputLanguage,
    dialogueLanguage: opts.dialogueLanguage,
    innerOsLanguage: opts.innerOsLanguage,
    dialogueTranslationSyncEnabled: opts.dialogueTranslationSyncEnabled,
    innerOsTranslationSyncEnabled: opts.innerOsTranslationSyncEnabled,
    dialogueTranslationLanguage: opts.dialogueTranslationLanguage,
  })
  const userDisplayName =
    playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户'
  const relationHintForTranslation = inferDatingRelationHintForTranslation({
    characterName: character.realName,
    playerName: userDisplayName,
    characterPrompt: character.prompt,
    characterIdentity: (character.identityTags ?? []).join('、'),
  })
  const datingLanguageAppendix = buildDatingLanguageAppendix({
    ...langSettings,
    isVnMode,
    characterName: character.realName,
    playerName: userDisplayName,
    relationHint: relationHintForTranslation,
    characterPersonaBrief: [
      character.realName ? `姓名：${character.realName}` : '',
      (character.identityTags ?? []).length ? `标签：${character.identityTags.join('、')}` : '',
      String(character.prompt || '').trim().slice(0, 1100),
    ]
      .filter(Boolean)
      .join('\n'),
    playerGender:
      playerIdentity?.gender === 'male' ||
      playerIdentity?.gender === 'female' ||
      playerIdentity?.gender === 'other'
        ? playerIdentity.gender
        : null,
    translationDedicatedApi: opts.translationDedicatedApi === true,
  })
  const ctxBudgets = datingContextCharBudgetsFromTokens(
    Number(genOptions?.maxContextTokens ?? DATING_AI_DEFAULT_CONTEXT_TOKENS),
  )
  const plotContextInjectMode = normalizeDatingPlotContextInjectMode(genOptions?.plotContextInjectMode)
  const plotSummaryInjectRounds = clampDatingPlotSummaryInjectRounds(
    Number(genOptions?.plotSummaryInjectRounds ?? DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT),
  )
  const historyBlock = formatRecentPlotsForPrompt(
    history,
    character.realName,
    ctxBudgets.historyPrompt,
    {
      currentLens: datingNarrativeLensFromArchiveFlags({ godPerspective, mainCharacterOffstage }),
      ...(plotContextInjectMode === 'summary'
        ? { maxAiRounds: MEMORY_UNSUMMARIZED_OFFLINE_INJECT_AI_ROUNDS }
        : {}),
    },
  )
  const aiPlotCount = countAiPlotsInDatingHistory(history)
  const earlyDatingRound = isEarlyDatingPlotRound(history)
  const progressHint =
    aiPlotCount <= 1
      ? '关系阶段参考：**以尾声延展与线上聊天定义的当前关系态为准**（若冷淡/上下级/公事公办，本段须同温，禁止换场景即暧昧）；首轮禁止关系跨级跳跃。'
      : aiPlotCount <= 8
        ? '关系阶段参考：熟悉推进期（须有事件与玩家行为支撑，禁止无动因跨级靠近）'
        : '关系阶段参考：稳定互动期（在既有关系上推进新矛盾或新选择）'
  const roleMode = !consolePromptsOn
    ? ''
    : godPerspective
    ? '【视角锁定·上帝·全篇】只写用户当前看不见、也不知晓的非面对面角色/NPC场景；**玩家本人不得出场、不得与约会对象/NPC 同场同框**；旁白一律第三人称写约会对象与 NPC（须在思维链【代写边界卡】与预检维度 8 中闭环）；禁止描写用户当下可见现场，禁止与用户直接对话；**与抢话互斥，不得代写玩家当轮言行**。**不得把「尚未总结」摘录或「长期记忆」里已出现的气泡/事实，改写成旁白里又发给用户/又讲一遍同款行程**；须写屏幕外或未写过的信息。本轮**禁止**切回当面约会主镜头，也**禁止**写成侧幕（玩家与 NPC、主角色缺席）为主。' +
      '【上帝·知情封锁·最高优先级】本轮是**信息差切片**：玩家（{{user}}）**不在场、看不见、听不见**，对本轮一切细节**默认不知情**。**禁止**写玩家「其实知道 / 感应到 / 开天眼看到屏外」；**禁止**旁白用「你当然清楚他在别处……」等暗示玩家知情。本轮内容对玩家保密，**后续当面/侧幕续写**时玩家仍须按不知情承接，除非届时写出合法知情路径（当面告知、消息被看到、可信转述等）。' +
      '【上帝·描写加力】屏外须有**完整场面**：地点锚点 + 在场者姓名 + 至少 2 轮对白或独处可见动作；写清角色为何在此、当下要推进的事；神态/小动作服务关系与信息差，禁止空氛围散文。信息差张力来自「读者看见、玩家不知」，勿写成摘要式流水账。'
    : mainCharacterOffstage
      ? `【视角锁定·侧幕·全篇】本轮约会主角色 ${character.realName} **全程不在场**；正文只写玩家与 NPC/人脉角色之间的互动与场景，**禁止** ${character.realName} 出场、开口对白、被写成在场者（仅允许他人转述、手机/消息侧写、回忆等**非同框**信息，且不得把镜头切到其所在现场）。玩家可正常在场并与 NPC 互动。本轮**禁止**写成上帝式纯屏外（玩家不在场）为主，也**禁止**把主镜头切回玩家与 ${character.realName} 当面约会。
【侧幕·知情封锁·最高优先级】本轮场景发生时 ${character.realName} **不在场、看不见、听不见**，故对本轮剧情细节**默认不知情**。**禁止**写 ${character.realName}「其实都知道 / 感应到 / 远程听到 / 突然全知」；**禁止**旁白暗示其同步获知本轮对白与动作；**禁止**后续当面续写时让其无故点破本侧幕。若须让其日后知情，只能通过本轮/后文已写明的合法路径（他人转述、消息被其看到、玩家亲口告知等），且须写出传递过程，不得默认开天眼。
【侧幕·描写加力】须写成**可独立成立的一场戏**：玩家与在场 NPC 的对白驱动（占比仍 ≥55%）；NPC 用真实姓名；地点/事由/关系张力写清楚；可埋日后可被合理追问的钩子，但**钩子 ≠ 让 ${character.realName} 此刻知情**。禁止把侧幕写成「交代两句就切走」的过场。`
      : `【视角未锁定·混合开放】未勾选「上帝视角」也未勾选「侧幕叙写」。请按上下文与玩家输入**由模型自行判断**续写：通常以玩家与 ${character.realName} 的当面互动为主轴，但**允许**按剧情需要自然混入——①少量屏外/信息差镜头（上帝式侧写：对象或 NPC 在别处做什么）；②主角色暂时不在眼前时的侧幕（玩家与人脉/路人互动）。可「当面为主、屏外/侧幕点缀」，也可在本轮内短切混合；**不必**整篇锁死单一视角。保持克制真实、不油腻。**线上微信聊天已说定内容为既定事实**，线下须服从（见【线上聊天事实铁律】），不得把已聊事实当新料对用户重复宣布。若用户要**全篇**纯上帝或纯侧幕，须勾选对应开关。
【混合·知情差铁律】凡短切上帝式屏外：该切片细节对**玩家默认不知情**；凡短切侧幕（${character.realName} 不在场）：对该切片细节 **${character.realName} 默认不知情**。切回当面后**禁止**不知情方开天眼复述/点破；合法知情须写出传递路径。**「最近剧情」里标【侧幕旁白】/【上帝/屏外旁白】的条目已按知情名单处理：侧幕细节对 ${character.realName} 已脱敏，勿从 redact  stub 脑补出具体对白。**`
  const playerThirdPronoun =
    playerIdentity?.gender === 'female' ? '她' : playerIdentity?.gender === 'male' ? '他' : '他/她'
  const playerThirdPronounHint =
    playerIdentity?.gender === 'female'
      ? '她/她的'
      : playerIdentity?.gender === 'male'
        ? '他/他的'
        : '他或她（须与身份卡性别一致）'
  const perspectiveSwitchGuard =
    consolePromptsOn && !godPerspective
      ? `【人称切换·当轮最高优先级】界面已选**${
          perspective === 'first' ? '第一人称' : perspective === 'third' ? '第三人称' : '第二人称'
        }**。上文历史可能仍是另一种人称（常见为「你」）；**本轮正文必须改口到当前人称**，禁止因「承接上文可读」而继续沿用旧人称。思维链【文句风控卡】须写明：玩家旁白代词=本轮所选人称。`
      : ''
  const perspectiveRule = !consolePromptsOn
    ? ''
    : godPerspective
    ? `人称要求（本轮·上帝视角·全篇）：旁白以第三人称（他/她/${character.realName}等）写约会对象与在场他人；**禁止**旁白用「你」指${character.realName}或其动作。**禁止**描写玩家本人出场、在场、肢体动作或引号对白；玩家仅允许以心念、回忆、未在场的发消息侧写、他人转述等**屏外**方式被侧面提及，且「你」不得当作镜头前的互动对象。**禁止**用身份卡姓名「${userDisplayName}」直呼玩家（例：须写「他想到了你」，禁止「他想到了${userDisplayName}」）。${character.realName}的内心 OS：${DATING_INNER_OS_MARKUP_RULE}（完整第一人称心声，我=${character.realName}）；**禁止** OS 内写「他怎么……」类第三人称；**禁止**单独一行「我……」占位。`
    : mainCharacterOffstage
      ? perspective === 'first'
        ? '人称要求（本轮·侧幕·全篇）：旁白叙述玩家**必须**用第一人称（我/我们/我的）；**禁止**用「你」指玩家；主角色不在场，勿切回与约会对象当面。'
        : perspective === 'second'
          ? '人称要求（本轮·侧幕·全篇）：旁白叙述玩家**必须**用第二人称（你/你们）；主角色不在场，勿切回与约会对象当面。'
          : `人称要求（本轮·侧幕·全篇）：旁白叙述玩家**必须**用第三人称（${playerThirdPronounHint}，或姓名「${userDisplayName}」作主语）；**禁止**旁白用「你/你们」指玩家；主角色不在场，勿切回与约会对象当面。`
      : perspective === 'first'
        ? '人称要求（混合开放）：主轴旁白叙述玩家**必须**用第一人称（我/我们/我的）；**禁止**用「你」指玩家。屏外短切可用他/她写不在场的约会对象/NPC，切回当面后玩家旁白仍用「我」。'
        : perspective === 'second'
          ? '人称要求（混合开放）：主轴旁白叙述玩家**必须**用第二人称（你/你们）；屏外短切可用他/她写不在场者，切回当面后旁白指玩家仍用「你」。'
          : `人称要求（混合开放）：主轴旁白叙述玩家**必须**用第三人称旁观（${playerThirdPronounHint}；可用姓名「${userDisplayName}」作主语）；**禁止**旁白用「你/你们」指玩家。约会对象/NPC 仍用他/她/其名；切到屏外镜头时人称保持第三人称旁观，勿改回「你」。`
  const perspectiveStrictRule = !consolePromptsOn
    ? ''
    : godPerspective
    ? `【上帝视角·当轮硬约束·全篇】约会对象=${character.realName}：旁白主语须为他/她/其名；**禁止**「你把手机…」「你盯着屏幕…」类把约会对象写成「你」。**玩家出场禁令**：禁止玩家与${character.realName}/NPC 同处一室、对视、对话、肢体接触；禁止「你走过来/你开口/你们相对而坐」等同框描写。「你」仅可用于角色**不在场**时惦记玩家（如想到了你、给你发消息），**禁止**把「你」写成镜头前的面对面对象。界面「第二人称」仅为全书代入基调，**不**覆盖本轮上帝段写 NPC 的人称。`
    : mainCharacterOffstage
      ? `【侧幕叙写·当轮硬约束·全篇】约会主角色 ${character.realName} **不得**出场或同框；只写玩家与 NPC/人脉。禁止把镜头切到 ${character.realName} 所在现场当主戏；禁止写成玩家不在场的纯上帝屏外篇。\n${
          perspective === 'third'
            ? `【第三人称硬约束·侧幕】旁白指玩家只用「${playerThirdPronoun}」或「${userDisplayName}」，**禁止**「你伸手…」「你开口…」；历史若是「你」本轮须改口。`
            : perspective === 'first'
              ? `【第一人称硬约束·侧幕】旁白指玩家只用「我/我们」，**禁止**「你伸手…」；历史若是「你」本轮须改口。`
              : `【第二人称硬约束·侧幕】旁白指玩家只用「你/你们」。`
        }`
      : perspective === 'second'
        ? '【第二人称硬约束】正文**旁白**叙述玩家时**只能**用「你/你的/你们」，**禁止**用身份卡姓名、小名、昵称、姓氏单独作主语、职衔等替代「你」（旁白里写成「某某某怎样」=把玩家当旁观对象，**破坏代入**）。**仅**在**双引号对白**中，角色可合理直呼或称呼玩家（须与身份卡不矛盾）。屏外短切段可用他/她写不在场者，切回当面后旁白指玩家仍须用「你」。'
        : perspective === 'first'
          ? `【第一人称硬约束】正文**旁白**叙述玩家时**只能**用「我/我的/我们」，**禁止**用「你/你们」指玩家，也**禁止**把旁白写成纯旁观「${userDisplayName}怎样」却不用「我」。**仅**在**双引号对白**中，角色可称呼玩家。上文历史若大量「你……」，本轮必须改写为「我……」，禁止照抄旧人称。`
          : `【第三人称硬约束】正文**旁白**叙述玩家时**只能**用「${playerThirdPronounHint}」或姓名「${userDisplayName}」作主语（例：「${playerThirdPronoun}抬起头」「${userDisplayName}没有接话」），**禁止**旁白用「你/你的/你们」指玩家（「你抬起头」=第二人称，**本轮禁用**）。约会对象${character.realName}与 NPC 用他/她/其名，勿与玩家代词混淆。**仅**在**双引号对白**中，角色可对玩家说「你」。上文历史若大量「你……」，本轮必须改口为第三人称，禁止因承接上文继续写「你」。`
  const autoUserReaction = !godPerspective && genOptions?.autoUserReaction === true
  const thinkingChainEnabled = genOptions?.thinkingChainEnabled !== false
  const plotSseEnabled = isDatingPlotSseEnabled(genOptions?.plotSseEnabled)
  const plotArtifactVisualEnabled = genOptions?.plotArtifactVisualEnabled === true
  const plotArtifactVisualPresetId = genOptions?.plotArtifactVisualPresetId?.trim() || undefined
  const commentModeEnabled = genOptions?.commentModeEnabled === true
  const directorModeActive = consolePromptsOn && genOptions?.directorMode === true
  const playerInputIntentMode: 'canon' | 'paraphrase' = directorModeActive ? 'paraphrase' : 'canon'
  const userDemand = userText?.trim()
    ? godPerspective
      ? playerInputIntentMode === 'paraphrase'
        ? `屏外剧情引导（玩家不在场；须写${character.realName}/NPC 独处或他人场景，禁止玩家出场）：${userText.trim()}`
        : `屏外观察意图（玩家不在场；下列仅作剧情方向，禁止把玩家写成在场）：${userText.trim()}`
      : playerInputIntentMode === 'paraphrase'
        ? `导演指令（尚未发生，须当场展开演出）：${userText.trim()}`
        : `玩家输入：${userText.trim()}`
    : `分支推进指令：${prompt}`
  const branchHintBlock =
    genOptions?.branchContinuationHint?.trim() ?
      `\n【剧情分支续写执导】\n${genOptions.branchContinuationHint.trim()}\n（须与玩家上句自然融合承接，勿机械复读本块全文。）\n`
      : ''
  const targetCharsRaw = Number(genOptions?.lengthTargetChars ?? 500)
  const targetChars = Number.isFinite(targetCharsRaw) ? clampDatingLengthTargetChars(targetCharsRaw) : 180
  const minBodyChars = Math.max(55, Math.round(targetChars * 0.88))
  const maxBodyChars = Math.round(targetChars * 1.18)
  const lengthConflictOverrideRule =
    `【篇幅 vs 去废话】若「去废话」「对白占比」「禁凑字」与凑满 **至少 ${minBodyChars} 汉字**冲突，**字数下限优先**：` +
    `通过增写带新信息的口语对白、可见动作与神态拉够下限；**禁止**为删废话提前收笔。` +
    `若用户输入/重新生成偏向中另有字数要求，以用户要求为准（可高于本区间）。\n`
  const vnLengthConflictRule = isVnMode
    ? `【VN·篇幅统计】各行「【旁白】/【对白】/【内心】…」标签之后、到行尾的剧情汉字均计入上文「正文字数」；\`【VN语音参数】\`…\`【VN语音参数结束】\` 整块不计入。\n` +
      lengthConflictOverrideRule
    : lengthConflictOverrideRule
  const lengthRule = thinkingChainEnabled
    ? `【篇幅·请严格遵守】「正文」=\`<content>\` / thinking 外的剧情部分；**正文字数**按其中**汉字**估算（对白计入；不含 thinking；勿用标点/空格/同义排比硬凑）。` +
      `用户目标 **${targetChars} 字** → 正文须落在 **${minBodyChars}～${maxBodyChars} 字**（汉字/假名计入，标点空白不计入）。**必须在本轮这一次回复里写满**，禁止写一半收笔等第二次请求。**低于 ${minBodyChars} 禁止收笔**；用新对白、动作、场面拉到 ${targetChars}。` +
      `禁止按固定列宽在句中硬换行；禁止在词或句子中间停笔，最后一句必须完整。` +
      `用户输入或重新生成偏向里若写明字数要求，须优先满足该要求。\n` +
      vnLengthConflictRule +
      `【思维链·速度】\`<thinking>\` 内全文建议 **≤ 700 汉字**（含【】标题）；各卡各 **1～3 句** 即可；【终检】9 项可 **每项一行**。**禁止**在思维链里复述总规则或写数千字长文——会极慢且易超出接口上限。` +
      `【读者评论】【小剧场】【本节梗概】【VN语音参数】等附加块**不计入**正文字数，须在凑满正文后再追加，禁止为压字数而省略。`
    : `【篇幅·请严格遵守】本轮已关闭思维链，**禁止**输出 <thinking> 等标签。` +
      `「正文」=\`<content>\` 剧情可读部分（对白/旁白/内心）；**不含**评论/小剧场/梗概/VN语音参数。` +
      `**正文字数**只按剧情汉字估算。` +
      `用户目标 **${targetChars} 字** → 正文须落在 **${minBodyChars}～${maxBodyChars} 字**。**必须在本轮这一次回复里写满**，禁止写一半等续写。**低于 ${minBodyChars} 禁止收笔**。` +
      `禁止按固定列宽在句中硬换行；禁止在词或句子中间停笔，最后一句必须完整。` +
      `用户输入或重新生成偏向里若写明字数要求，须优先满足该要求。` +
      `凑满正文后，若本轮附录要求读者评论/小剧场，**必须继续输出对应附加块**（附加块不计入正文字数）。\n` +
      vnLengthConflictRule
  const extrasLengthReserve =
    commentModeEnabled || plotArtifactVisualEnabled
      ? `【附加块·输出预算】本轮开启评论/小剧场：正文写够即可；附加块**不计入**正文字数。` +
        `评论须在正文插入【读者讨论位N】并文末写评论块；小剧场可同轮或由客户端高质量补生，**勿为压字数输出空壳短 HTML**。\n`
      : ''
  const presetLengthGuard =
    `【篇幅】界面目标字数为 **${targetChars} 字**（正文 ${minBodyChars}～${maxBodyChars}）；线下预设若另写篇幅，以界面数字为准。` +
    `必须在本轮这一次回复里写满，禁止写一半等第二次请求。禁止为了交梗概或尾声把正文写短，禁止按行宽句中硬换行，禁止在词或句子中间停笔。最后一句必须完整。\n`
  const lengthRuleWithExtras = consolePromptsOn ? lengthRule + extrasLengthReserve : presetLengthGuard
  const antiFluffRule =
    `【文风·去废话｜白描】` +
    `（效力低于文首用户输入；冲突时先满足用户输入。）` +
    `正文必须“事件推进优先”，禁止把篇幅花在无功能的环境铺陈与文学八股。` +
    `每一自然段至少包含以下其一：` +
    `1) 新动作（含**可见神态/微表情/肢体反应**，须带关系或情绪信息；**禁止**「他怎么样了」式空标签，须写具体脸红、视线、唇角、手部小动作等可拍细节）；2) 新对白；3) 新决定/新信息。` +
    `若某段三者都没有，整段删除重写。` +
    `环境与氛围句最多 1 句，且必须服务当下动作（例如遮挡视线、制造打断、影响距离）；` +
    `禁止连续两句纯景物、纯心理、纯感受堆叠。` +
    `**八股反例（出现即删）**：坏掉的路灯/潮湿柏油/细长光线/冷白荧光开场；「心口因为某种即将溢出的……而跳得急」；大段楼道感应灯文学描写后再进门。` +
    `**神经生理夸张（出现即删）**：耳朵/脸「红得要滴血 / 红得像滴血」；「胸腔里的心脏」；「心跳撞击/砸着肋骨」——改写为「耳根红了」「心跳很快」等短句。` +
    `**文学形容词堆砌（出现即删）**：「近乎…」「狼狈」「执拗」等油腻程度词/姿态词——改成可见动作或短对白，禁止当氛围妆点。` +
    `同义改写视为重复，出现一次即删。` +
    `**文末禁升华**：末句必须落在可互动的动作或对白；` +
    `禁止用天气/季节/城市/窗外声响做鸡汤收束（反例：「这一刻你却觉得，鸣沙市的秋风好像真的没那么冷了」「独属于XX的喧嚣里，你觉得……」）——出现即删，改写成下一拍动作或对白。`
  const dialogueDrivenPlotRule =
    `【文风·对话驱动正文】请以对话驱动剧情，全文紧扣当下矛盾与人物关系变化：` +
    `（效力低于文首用户输入；冲突时先满足用户输入。）` +
    `1. 对话核心：每一句对白须体现人设、推动剧情或改变关系；无效寒暄、无信息量对白一律删除。` +
    `对白之间的**神态、微反应与小动作**作点睛，用于补足情绪、潜台词与「活人感」；每轮宜有 2～4 处可见眉眼神态或肢体细节，禁止人物像只会念台词的木偶。**禁止**用「他/她很+情绪形容词+了」直述状态（如「他很尴尬」），**须**改写成脸红、视线躲闪、唇角似笑非笑、无意识摸耳垂等**可拍细节**（见 system【线下约会·神态与情绪外化】）。` +
    `2. 占比硬约束：正文对白占比（粗估）必须 **≥55%**（对白句数 /（对白句数 + 旁白句数））；若不足，先删无效旁白再补口语对白。` +
    `3. 节奏：对白衔接自然；神态句宜短、贴在对白前后，禁止大段与对白无关的铺垫或连续纯神态堆叠。` +
    `4. 禁用：禁止与对话核心无关的背景铺垫、无意义环境描写、重复心理活动；禁止为凑篇幅堆砌无效内容。` +
    (godPerspective
      ? `（本轮上帝视角·全篇：不向玩家当面喊话或假定玩家已开口；对白限于屏外角色/NPC 之间或独处自语式短句，仍须满足上列「对话驱动」要求。）`
      : mainCharacterOffstage
        ? `（本轮侧幕·全篇：对白限于玩家与 NPC/人脉；禁止 ${character.realName} 对白或同场互动。）`
        : !consolePromptsOn
        ? ''
        : autoUserReaction
          ? `（本轮视角混合开放 + 抢话开：对白可含玩家引号台词；当面段以 ${character.realName}/NPC 为主轴，屏外/侧幕短切时对白随镜头切换即可。）`
          : `（本轮视角混合开放 + 不抢话：当面段对白占比只计 ${character.realName}/NPC 引号对白；屏外/侧幕短切时按该镜头在场者计，禁止为凑占比硬塞玩家引号对白。）`)
  const npcRealNameRule =
    `【NPC命名铁律（最高优先级）】正文中凡 NPC 出场（旁白提及、对白前缀、他人转述）必须使用该 NPC 的真实姓名。` +
    `严禁用纯称呼替代真实姓名（禁止只写老师/经理/同学/阿姨/师傅/保安/店长，或「姓+老师/女士」而无完整姓名）。` +
    `允许写法仅为「完整真实姓名」或「完整真实姓名+称呼后缀」（结构示例：姓名二字或三字 +「老师」）；**禁止**照抄本提示中的任何示范姓名——须按本轮场景与世界观**现编**不重复的常用姓名，且勿复用上一轮或固定套路名。` +
    `若世界书/人脉已给出该 NPC 姓名，必须沿用原文，禁止另起一名。`
  const vnBackgroundRule = isVnMode ? buildVnBackgroundPromptBlock() : ''
  const vnRecentBgmNames = isVnMode ? extractRecentVnBgmNamesFromPlots(history, 14) : []
  const vnBgmRule = isVnMode ? buildVnBgmPromptBlock(vnRecentBgmNames) : ''
  const vnAtmosphereRule = isVnMode ? buildVnAtmospherePromptBlock() : ''
  const vnVoiceParamsRule = isVnMode && !vnVoiceDisabled
    ? `11) 【VN对白语音参数·隐藏块】为了让前端能“只调用一次模型”就拿到整段对白的语音合成参数，你必须在正文输出完毕后，追加一个隐藏参数块：
   - 先输出一行：\`【VN语音参数】\`
   - 再输出一段 JSON 数组（一行即可，不要 Markdown），每项格式：\`{"idx":数字,"emotion":"...","tone":"..."}\`
     - idx：对应本段 VN 正文中**会显示为气泡**的【旁白】【内心】【对白】行序号，从 0 开始递增。**不要**把 BGM、【背景】、\`【VN雨】\`、\`【VN抖】\`、\`【立绘表情】\`、\`【立绘服装】\` 等控制/氛围独立行计入 idx。
     - emotion 仅可选：happy,sad,angry,fearful,disgusted,surprised,calm,fluent,whisper
     - **立绘联动**：同一 emotion 也会驱动**内置**立绘表情切换（happy→开心、sad→难过、angry→生气、surprised→惊讶、fearful→害怕、whisper/fluent/calm→平静或沉思）。**用户自定义情绪/动作立绘**（如「咬唇」）必须另写 \`【立绘表情】自定义名\`，不要用本块 emotion 冒充。请按该句真实情绪填写，勿一律 calm。
     - tone 仅可选：clear-throat,laughs,chuckle,coughs,groans,breath,pant,inhale,exhale,gasps,sniffs,sighs,snorts,burps,lip-smacking,humming,hissing,emm,sneezes
     - 你只能基于“该行 + 上文最近 5 个气泡行”来判断（不要看更早内容）。
     - 只为**出声对白**输出参数（正文以「【对白】姓名：…」开头，或兼容旧稿的整行「姓名：…」且无【旁白】【内心】前缀）；**不要**为「【旁白】」「【内心】」及闪回/背景/BGM 控制行写项。
   - 最后输出一行：\`【VN语音参数结束】\`
   - 严格要求：这个隐藏块**不计入**正文目标字数；正文的字数/节奏必须先满足规则，再输出隐藏块。`
    : ''
  const vnSpriteLookActors = [
    { id: character.id, name: character.realName },
    { id: '__user__', name: userDisplayName || '你' },
  ]
  if (isVnMode) {
    const vnNpcRows = await personaDb.listNpcsFor(character.id).catch(() => [])
    for (const n of vnNpcRows || []) {
      const nid = String(n.id || '').trim()
      const nname = String(n.name || '').trim() || 'NPC'
      if (!nid || nid === character.id) continue
      if (vnSpriteLookActors.some((a) => a.id === nid)) continue
      vnSpriteLookActors.push({ id: nid, name: nname })
    }
  }
  const vnSpriteLookRule = isVnMode ? buildVnWardrobePromptBlock(vnSpriteLookActors) : ''
  const vnFormatRule = isVnMode
    ? `【VN模式专用输出格式（最高优先级）】
客户端**仅按行首标签**切分气泡类型，**不对正文做「像对白还是像内心」的语义猜测**；你必须用下列标签标明每一行，否则「姓名：」出现在【旁白】里可能被误解析为对白并错误出现姓名条。

${buildVnBgmHardConstraintLine()}

【铁则·禁止把场记当剧情】
- \`<content>\` / 正文区**只允许**下方「三标签」剧情行与约定控制行（【背景】/闪回/雨抖/BGM/立绘服装·表情/语音参数块）。
- **禁止**输出英文规划/自检/索引说明（如 Analyzing、I'm deciding、bubble indexing、character count、within the【对白】tag 等）；这些若需要只能写在 \`<thinking>\` 内。
- **禁止**在正文里用自然语言讨论「该如何写【对白】/如何拆气泡」；直接写定稿行。
- 每一可见气泡行必须以 \`【旁白】\` / \`【对白】\` / \`【内心】\`（或 \`【内心｜姓名】\`）**行首**开头；无标签且无「姓名：」的裸英文行会被客户端丢弃。

【三标签｜每行必须以之一开头（整行一条气泡）】
- \`【旁白】\` + 镜头/客观叙述正文：本行**之后**写正文；**禁止**在本行使用「姓名：」说话人前缀；**禁止**在旁白正文写「${userDisplayName}（你）」这类冗余嵌套。${
      !consolePromptsOn
        ? '提及玩家的人称以线下预设为准，不要套用场控人称。'
        : godPerspective
        ? `【上帝视角】他人心念/视线/回忆**指向不在场的玩家**时须用「你」（如「他想到了你」），**禁止**旁白写「他想到了${userDisplayName}」；约会对象${character.realName}本人仍用他/她/其名，**禁止**用「你」指约会对象。**禁止** \`【对白】${userDisplayName}（你）：\` / \`【内心｜${userDisplayName}（你）】\` 等玩家在场气泡。`
        : perspective === 'third'
          ? `提及玩家（本轮第三人称）：旁白用「${playerThirdPronounHint}」或「${userDisplayName}」作主语；**禁止**旁白用「你」指玩家。`
          : perspective === 'first'
            ? `提及玩家（本轮第一人称）：旁白用「我/我们」；**禁止**旁白用「你」指玩家。`
            : `提及玩家（本轮第二人称）：旁白用「你」；勿把身份卡姓名当旁白主语指玩家。`
    }
- \`【内心】\`：**必须写清是谁的内心**。优先使用 \`【内心｜角色姓名或称呼】\` + 独白正文（可与「【对白】」里出现的姓名一致）；普通模式段落内仍须 ${DATING_INNER_OS_MARKUP_RULE}。**行内正文不少于 40 汉字**（宜 2～4 句、合计 45～120 汉字），写潜台词与未说出口的那句，禁止十来字敷衍。**角色姓名**写在竖线与右括号「｜…」之间，客户端据此显示姓名条（如「沈若琳·内心」）及剧情日志「[沈若琳] 的内心」。若为约会主角视角内心且未写竖线，可仅用 \`【内心】\` + 正文，界面默认归为当前约会对象 \`${character.realName}\`；玩家第一人称内心须写 \`【内心｜${userDisplayName}（你）】\`。**内心行不出对白语音**，无语音按钮。
- \`【对白】\` + 紧跟「姓名：内容」；玩家口播必须写「${userDisplayName}（你）：内容」；其他角色写真实姓名加冒号。**仅【对白】行**播放对白语音按钮。**禁止**单独占一行只写「【对白】」而无「姓名：…」——标签与说话内容须同一条气泡（同一行），不要把「【对白】」拆成上一行、对白正文下一行。
- **兼容旧稿**：若整行**没有**上述三标签，但行首能严格匹配「姓名：」语法，则仍视为**对白**一行（新稿请尽量写【对白】前缀，避免旁白句里出现冒号被误切）。
- **防串台**：一行**仅允许一套**「姓名：」；对白折行时每行单独写完整「【对白】姓名：…」或旧稿「姓名：…」；**禁止**单行嵌两套「某某：」。
- 玩家与 NPC 轮替口播须**分行**，每行各带【对白】（或旧稿姓名：）；**禁止**「${character.realName}：${userDisplayName}（你）：…」单行双前缀。

3) **一行一个气泡（对白/内心）**：每条【对白】与【内心】仍须单独成行；换行即新气泡。
4) **【旁白】/【对白】少字多句（约 18～26 字 / 条）**：每条 \`【旁白】\` 与 \`【对白】姓名：…\` 的**行内正文**目标 **18～26 汉字**，**上限约 30 字**；必须在**句号、问号、叹号**处优先收束；不得已再用**逗号、顿号、分号**处断开成下一行（对白续行须再写完整 \`【对白】姓名：…\`）。**禁止**把两三句糊在同一行；客户端会按句读自动拆条，但**禁止**在字/词中间切断。
5) **旧稿无标签旁白**：整行无【对白】【内心】且无「姓名：」时视为旁白，同样遵守上条长度。**内心**仍按第 2 条写够字数（≥40）；若单行过长，**客户端会按句读自动拆成多条内心气泡**（与旁白/对白同逻辑，不在字中切断），也可主动写成多行 \`【内心｜姓名】\`。
6) **折行续写**：续行必须自带类型标签（【旁白】/【内心】/【对白】）或旧稿「姓名：」；**禁止**只输出后半句接上一对白——无标签且无「姓名：」的行将整行按【旁白】解析。
7) 禁止序号、禁止 Markdown 代码围栏、禁止输出本说明的复述；正文内少用与「【」冲突的装饰。
8) 插叙/闪回/回忆段必须用成对控制行包裹：
   - 开始行：\`【插叙开始】\` 或 \`【闪回开始】\` 或 \`【回忆开始】\`
   - 结束行：\`【插叙结束】\` 或 \`【闪回结束】\` 或 \`【回忆结束】\`
   - 也支持简写：\`【插叙闪回】\` 视为开始；\`【插叙闪回结束】\` 视为结束。
   - \`【正常剧情】\` 视为回到主线（等同结束闪回）。
   - 闪回通常是连续多条气泡；未输出“结束”前视为仍在闪回中。
   - 普通台词里出现“那时候/想起/曾经”等词，不代表自动进入闪回，必须使用上述控制行。
   - 可与正文同一行，例如：\`【插叙闪回】【旁白】……\` 或 \`【插叙闪回】【对白】角色1：我都说了不要！\`
9) 闪回段须同时包含【旁白】推进、【对白】交锋与【内心】心理线索；**禁止**把大段心理混写在【旁白】里冒充镜头。
10) 闪回触发原则：当主线中角色明确出现“回忆从前/想起过去的某种经历”的语义时，应主动插入一段对应闪回演绎。
   - 触发后请输出：\`【插叙闪回】\` → 若干条闪回气泡 → \`【插叙闪回结束】\` → 回到主线。
   - 闪回气泡数量不作限制，以“完整讲清一段回忆剧情”为准。
   - 闪回内容必须服务当前矛盾或情绪，不得离题；结束后必须给出“回到当下”的承接句，再继续主线。
   - 闪回必须是“场景化演绎”（有当时动作、对白、旁白推进），禁止写成角色单纯口述往事摘要。
   - 若本轮没有明确回忆触发信号，则不要硬插闪回。
   - **进入闪回后必须立刻输出一行 \`【背景】闪回场景名\`；结束闪回回到主线后也必须立刻输出一行 \`【背景】主线场景名\`。禁止仅靠“白雾/滤镜”描述而不切换背景。**
   - **闪回内多场景**：若回忆里先后出现多个具体地点（例如教室内 → 走廊 → 操场），必须在**每次换场前**单独输出一行 \`【背景】\` + 列表中的下一场景名，再写下一条【旁白】/【对白】/【内心】；**禁止**整段闪回只挂一张背景图不换。每行 \`【背景】\` 从**紧接着的下一条气泡**起生效。
   - 回忆表达优先级：**闪回演绎 > 角色口述**。出现“我想起/那年/以前/当时”等回忆信号时，禁止连续用角色对白长篇复述往事。
   - 口述上限：允许用 0~1 句对白作为“引子”，随后必须进入闪回控制行并展开场景化回忆；禁止整段都用“他说过去如何如何”带过。
   - 闪回最小完成度：至少包含 1 条旁白推进 + 1 条人物对白 + 1 条情绪/心理线索，然后再回到主线。
   - 违反上列规则视为未完成任务，必须重写为闪回片段后再输出最终正文。
11) 人称与标签一致（最高优先级）：
   - 【旁白】行禁止第一人称「我/我们/咱」作主语叙述动作、心理、感受。
   - 第一人称心理、情绪**必须**写在【内心】行；口播**必须**写在【对白】行；禁止把心理长段混在【旁白】里。
   - 若出现「闪回段旁白 + 第一人称」冲突，以本条为绝对优先：改写成第三人称【旁白】或拆成【内心】。
${vnVoiceParamsRule ? `${vnVoiceParamsRule}\n` : ''}${vnSpriteLookRule ? `${vnSpriteLookRule}\n` : ''}${vnBgmRule ? `${vnBgmRule}\n` : ''}${vnBackgroundRule ? `${vnBackgroundRule}\n` : ''}${vnAtmosphereRule ? `${vnAtmosphereRule}\n` : ''}`.trim()
    : ''
  const offlineLastCalendarAnchorEarly = resolveStoryCalendarAnchorFromPlotItems(history)
  const storyNowLabelEarly =
    onlineCtx?.storyNowLabel?.trim() ||
    onlineCtx?.onlineInjectScope?.storyNowLabel?.trim() ||
    onlineCtx?.storyCalendarAnchor?.trim() ||
    offlineLastCalendarAnchorEarly
  const calendarAdvancedEarly = isStoryNowCalendarAfterOfflineLast(
    storyNowLabelEarly,
    offlineLastCalendarAnchorEarly,
  )
  const vnContinuityRule = isVnMode
    ? `【VN·时空连续与去重复（最高优先级）】` +
      `下方「最近剧情」按时间顺序排列，**越靠后越新**；` +
      (calendarAdvancedEarly
        ? `故事「现在」已晚于末条公历日：末条场所/旅途仅为**往事锚点**，本轮开场须落在【剧情时间轴·当前状态】与线上「现在」，可用旁白交代回国/到校间隔；**禁止**因「承接末条场所」而续写仍在国外。`
        : `**最后一条**中的场所（室内/户外/具体空间）、时段（昼/夜/睡前术后）、人物相对位置与姿态即当场锚点。`) +
      (playerInputIntentMode === 'paraphrase'
        ? `若本轮**导演指令**要求推进到分别/换场/换日等目的地：须**服从指令抵达目的地**，可用一行旁白交代间隔；勿因「须直接承接末条场所」而原地续写上一段话题。`
        : calendarAdvancedEarly
          ? `本轮正文须承接「现在」时空，禁止无因果把场景清零成另一套日常；亦禁止无视跳时仍钉死末条旅途。`
          : `本轮正文必须**直接承接**末条锚点，禁止无因果的「状态清零」。`) +
      `禁止无过渡的瞬移（例如上文已关灯就寝，下文突然户外路边）；若必须换场，至少用一行旁白交代「间隔多久 / 为何出门 / 如何抵达」。` +
      `禁止在已注入的「最近剧情」中，把**同一核心桥段**改头换面再演一遍（重复接吻拉扯、同梗吃醋质问、亲密同拍复读、已收束的回忆又当新情节）；须推进**新的**动作、对白信息或矛盾。` +
      `【末条禁洗稿】承接末条的**场所/姿态/衣物/已发生事实**即可；**禁止**模仿末条句式节奏（省略号连珠、结巴对白模板）、禁止复读末条同一亲密动作链（如咬耳→疼→舔哄、薄茧摸同处、同一淫语问句换皮）、**禁止**复读「刚才还…现在怎么…／刚…怎么突然…」对比反问，以及「××得一塌糊涂／得不像话」程度套话。本轮须至少写出 **2 个与末条不同的新动作或新信息点**。\n`
    : ''
  const isRegenerateTurn = datingExtras?.regeneratingWorldBookBaseline === true
  const plotEmotionalDirectionRule =
    `【情绪方向与对称旧梗】` +
    (calendarAdvancedEarly
      ? `1）**本轮锚点优先**：「玩家输入/导演指令/屏外引导」、【剧情时间轴·当前状态】与「尚未总结·私聊」**末尾最新**共同决定当轮方向；「最近剧情」末条若日历已过期，只作关系/态度参考，**不得**决定本轮地点与旅途话题。`
      : `1）**本轮锚点优先**：「玩家输入/导演指令/屏外引导」与「最近剧情」**末尾最新**条目共同决定当轮矛盾方向（谁嫉妒谁、谁质问谁、谁主动/谁退缩、谁道歉/谁冷战）。`) +
    (playerInputIntentMode === 'paraphrase'
      ? `若导演指令给出**明确目的地**（分别、告别、换场、换日等），以指令目的地为当轮主轴，末条旧话题仅作过渡素材，勿压过目的地。`
      : '') +
    `2）**禁止对称翻案**：若历史上已演绎「A 因某事吃 B 的醋」，而本轮玩家输入或最近 1～2 条已转向「B 吃 A 的醋」或全新矛盾，**禁止**无过渡地写回旧方向；不得仅因长期记忆、剧情时间轴、尚未总结摘录或语义召回里出现同主题词（吃醋/嫉妒/质问/冷战）就复述**主客体相反**的旧桥段。` +
    `3）**未收束点须兼容**：可回接最近剧情中的未收束点，但**不得**与本轮输入及最近末尾方向矛盾；旧线若已在正文里说开、翻篇，或玩家已明确转向新矛盾，视为**已收束**，不得强行捡回。` +
    (isRegenerateTurn
      ? `4）**记忆块用法（重新生成）**：「尚未总结·私聊/群聊」与「剧情时间轴·当前状态」、尾声延展中的**明文已定事实**仍不得捏造改写；场面如何重演、情绪与桥段如何改写以「本次生成偏向」为最高优先。\n`
      : `4）**记忆块用法（续写）**：「尚未总结·私聊/群聊」与长期记忆里源自微信的内容作**既定事实**（见【线上聊天事实铁律】）；玩家输入/导演指令/屏外引导仅作**推进方向**，给角色自主行动空间。事实与引导冲突时**事实优先**。\n`)
  const plotAntiEchoRule = !isVnMode
    ? calendarAdvancedEarly
      ? `【普通模式·去重复】跳时后禁止续写「最近剧情」末条同一旅途/酒店桥段；须按「现在」地点推进**新的**对白、动作或矛盾。\n`
      : `【普通模式·去重复｜禁洗稿】「最近剧情」**末尾最新**只供承接事实与现场；` +
        `禁止把更早条目或**末条 AI 正文**里的同一核心桥段改头换面再演（同梗吃醋/同场质问/亲密同拍如咬耳舔哄、薄茧摩挲、同一湿/看我问句）。` +
        `**禁止**顺着末条文风续写（省略号堆砌、结巴对白模板、同一神态形容词复读）。` +
        `本轮须推进**新的**对白、动作或矛盾，至少 **2 个**与末条不同的新信息点；导演指令若要求换拍/推进，优先执行指令而非原地摩擦复读。\n`
    : ''
  /** 普通模式：历史里常混入曾用 VN 写的条目，模型会照抄标签；须明文禁止 */
  const normalPlotFormatRule = !isVnMode
    ? `【普通剧情模式·输出格式（最高优先级｜与 VN 互斥）】
- 当前为**普通剧情**，**禁止**使用任何 VN 行首标签与控制行，包括但不限于：【旁白】、【对白】、【内心】、【内心｜…】、【背景】、【插叙开始】/【闪回开始】/【回忆开始】及对应结束行、【插叙闪回】、【正常剧情】、【VN雨】、【VN抖】、【VN语音参数】…【VN语音参数结束】及同构写法。
- **禁止**把正文写成「一行一个气泡」的 VN 稿；请用**连续自然段**叙述，**对白**用弯引号 “…” 或半角直引号 "..." 写在段落内（与旁白同一排版，**不要**用日式直角引号「…」包裹整句台词）；${DATING_INNER_OS_MARKUP_RULE}（**单条不少于 40 汉字**，宜 2～4 句；与界面普通模式一致）。
- 下方「最近剧情」摘录**可能**含旧稿中的 VN 标签或八股措辞，**仅供理解情节与时间线**，**不得模仿该版式或文风**；本轮输出必须是普通段落体白描。
`
    : ''
  const userReactionPromptBlock = !consolePromptsOn
    ? ''
    : buildUserReactionPromptBlock({
    autoUserReaction,
    godPerspective,
    userDisplayName,
    characterRealName: character.realName,
    isVnMode,
    narrativePerspective: perspective,
  })
  const userReactionSlimHint = !consolePromptsOn
    ? '抢话以线下预设为准（场控不注入）'
    : summarizeUserReactionForSlimRetry({
    autoUserReaction,
    godPerspective,
  })
  const mainCharacterOffstageVnRule =
    isVnMode && mainCharacterOffstage
      ? `【VN·视角锁定·侧幕·全篇】本轮约会主角色 ${character.realName} **不得**出现任何【对白】/【内心】气泡或被写成在场；只写玩家与 NPC/人脉的【旁白】/【对白】/【内心】。\n`
      : isVnMode && !godPerspective && !mainCharacterOffstage
        ? `【VN·视角未锁定·混合开放】未勾选上帝/侧幕时：主镜头可用玩家与 ${character.realName} 当面【对白】/【内心】；允许短切屏外旁白（他/她在别处）或主角色暂离时的 NPC 互动行；切换时用【旁白】过渡即可，不必整篇锁死单一视角。\n`
        : ''

  const autoUserRoleplaySpaceRule =
    consolePromptsOn && !godPerspective && autoUserReaction
      ? ' [注意：你可以根据`<当前回复>`内容与当前剧情、{{user}}设定，对我的角色扮演进行适当衍生，合理地描写{{user}}可能的行为举止，但必须确保为我留下充裕的角色扮演空间]'
      : ''
  const longMem = onlineCtx?.longTermMemory?.trim()
  const initialBiasRaw = onlineCtx?.initialBias?.trim()
  const initialBias =
    initialBiasRaw ||
    (datingExtras?.regeneratingWorldBookBaseline ? DATING_REGENERATE_DEFAULT_BIAS : '')
  const unsPrivBlock = onlineCtx?.unsummarizedPrivateBlock?.trim()
  const unsGrpBlock = onlineCtx?.unsummarizedGroupBlock?.trim()
  const unsOffBlock = onlineCtx?.unsummarizedOfflineBlock?.trim()
  const storyTimelineBlock = onlineCtx?.storyTimelineBlock?.trim()
  const refCap = ctxBudgets.referenceSection
  const longMemClipped = clipDatingReferenceHead(longMem ?? '', refCap, '长期记忆')
  const storyTimelineClipped = clipStoryTimelinePromptBlock(storyTimelineBlock ?? '', refCap)
  const { currentState: storyTimelineCurrentState, recallAndNear: storyTimelineRecallAndNear } =
    splitStoryTimelineInjectBody(storyTimelineClipped)
  const offlineLastCalendarAnchor = resolveStoryCalendarAnchorFromPlotItems(history)
  const storyNowLabel =
    onlineCtx?.storyNowLabel?.trim() ||
    onlineCtx?.onlineInjectScope?.storyNowLabel?.trim() ||
    onlineCtx?.storyCalendarAnchor?.trim() ||
    offlineLastCalendarAnchor
  const calendarAdvanced = isStoryNowCalendarAfterOfflineLast(
    storyNowLabel,
    offlineLastCalendarAnchor,
  )
  const chronologyFloorForPrompt = resolveDatingPlotChronologyFloorLabel({
    storyNowLabel,
    offlineLastLabel: offlineLastCalendarAnchor,
  })
  const storyCalendarHint = storyNowLabel
    ? calendarAdvanced ||
      (chronologyFloorForPrompt && chronologyFloorForPrompt !== offlineLastCalendarAnchor)
      ? `\n【剧情时间锚点】故事「现在」= **${storyNowLabel}**（线上/剧情轴已推进；线下末条参考 ${offlineLastCalendarAnchor || '无'} 为往事）。本轮正文与 [TIMELINE] 的 story_day/**年份与月日默认等于该「现在」同日**（时刻可略后）；仅当正文明示跨日或用户已跳时到更晚时才可写更晚日期。禁止写成末条年或更早（例：禁止在「现在」已是 10月11日时仍写 10月8日）。勿用手机日期。\n`
      : `\n【剧情时间锚点（上一回合故事内末尾·本轮须承接；勿用手机日期）】${storyNowLabel}\n【同日默认】正文与**用户当前输入**都未要求换日/跳时时，本轮 story_day **必须仍是该日**，只允许时刻往后；对白里「约好明天见」只是计划，**禁止**因此写成次日。**例外（客户端固定·由模型理解输入）**：若文首【用户当前输入】本身要求换日、跳时或落到某新时段，以该输入目的地为准，时间锚点仅作出发参考，**禁止**以同日默认拒绝跳时。\n`
    : ''
  const storyCalendarChronologyRule =
    chronologyFloorForPrompt || offlineLastCalendarAnchor
      ? `\n${STORY_TIMELINE_CALENDAR_CHRONOLOGY_RULES}\n` +
        (chronologyFloorForPrompt
          ? `【落库底线】本轮 story_day 不得早于 **${chronologyFloorForPrompt}**（故事「现在」与线下末条取较晚；客户端会钳制倒流年份/日期）。\n`
          : '')
      : ''
  const offlineCalendarHandoffRule = buildOfflineCalendarAdvancedHandoffRule({
    storyCalendarAnchor: offlineLastCalendarAnchor,
    storyNowLabel,
    peerName: character.realName,
    hasOnlineInject:
      Boolean(onlineCtx?.onlineInjectScope?.privateMessageCount) ||
      Boolean(onlineCtx?.unsummarizedPrivateBlock?.trim()),
  })
  const hasVectorStoryRecall = hasStoryTimelineVectorRecallInBlock(storyTimelineRecallAndNear || storyTimelineClipped)
  const unsPrivClipped = clipDatingReferenceTail(unsPrivBlock ?? '', refCap, '尚未总结·私聊')
  const unsGrpClipped = clipDatingReferenceTail(unsGrpBlock ?? '', refCap, '尚未总结·群聊')
  let unsOffClipped = ''
  /** 微信原文摘录仅「未总结」块；用于强提醒触发，避免与长期记忆块重复要求 */
  const wechatUnsummarizedRefLen = unsPrivClipped.length + unsGrpClipped.length
  const historyClipped = historyBlock || ''
  /** 身份卡/人设世界书：不再按千字级硬砍；仍设软顶以防极端条目撑爆请求体 */
  const promptWbCap = Math.min(refCap, Math.max(8000, 320 + Math.round(targetChars * 6)))
  const promptBioCap = Math.min(refCap, Math.max(4000, 220 + Math.round(targetChars * 3)))
  let identityBlock = buildPlayerIdentityPromptBlock(playerIdentity ?? null, character.realName, {
    worldBookMaxChars: promptWbCap,
    bioMaxChars: promptBioCap,
  })
  let playerGenderPronounReminder = ''
  const styleAppend = buildDatingStyleSystemAppend(genOptions)
  let mimicUserSpeakingStyleAppend = ''
  try {
    if (await loadMimicUserSpeakingStyleEnabled(character.id)) {
      mimicUserSpeakingStyleAppend = `\n\n${DATING_MIMIC_USER_SPEAKING_STYLE_APPENDIX}`
    }
  } catch {
    mimicUserSpeakingStyleAppend = ''
  }
  const onlineInjectScope = onlineCtx?.onlineInjectScope
  const onlineTemporalScopeRule = onlineInjectScope
    ? formatDatingOnlineTemporalScopePromptRule(onlineInjectScope, Date.now())
    : ''
  const offlineOnlineSpatialRule =
    onlineInjectScope &&
    (onlineInjectScope.privateMessageCount > 0 || Boolean(unsPrivClipped.trim()))
      ? buildOfflineOnlineSpatialContinuityRule({
          unsPrivBlock: unsPrivClipped,
          onlineInjectScope,
          peerName: character.realName,
        })
      : ''
  const hasOnlineWechatFacts =
    wechatUnsummarizedRefLen > 8 || Boolean(longMemClipped?.trim())
  const onlineWechatFactCanonRule = hasOnlineWechatFacts
    ? (isRegenerateTurn
        ? `【线上聊天事实铁律（重新生成·已定事实底线）】` +
          `「尚未总结·私聊/群聊」及长期记忆里源自微信的**明文已定事实**仍不得捏造改写（约定、排期、谁说过什么、**谁几点收工/谁去赴约**）。` +
          `**主客体锁死**：线上气泡里说话人自称「我」=该气泡发送者；${character.realName} 发「我四点半收工」→ 线下仍是 **${character.realName} 收工**，禁止改成「他/你（玩家）四点半收工」。` +
          `本轮为对旧稿不满意的重写：「本次生成偏向」决定**场面如何重演**；若偏向与旧稿演绎冲突，以偏向为准；若偏向要求否定线上明文事实，须在思维链【线上事实卡】说明如何**在不撒谎改史**的前提下改写镜头。\n`
        : `【线上聊天事实铁律（续写·高于导演指令与玩家输入）】` +
          `「尚未总结·私聊/群聊」及长期记忆里源自微信聊天的条目，记录的是**线上已发生、双方已知并已说出口**的内容（约定、承诺、排期、待办、饮食/工作反馈口径、谁承诺何时何地再谈、**谁几点收工/谁去赴约**等），**是事实约束，不是写作指导、灵感参考或语气样本**。` +
          `线下正文须**无条件服从**这些事实：` +
          `**禁止**提前兑现线上明确推迟的事；**禁止**与线上一致信息矛盾；**禁止**只借摘录学口吻却无视约定与排期；` +
          `**禁止主客体翻盘**：微信私聊里 A 说「我××」= A 的行动/排期；写线下旁白/OS 时须换成「${character.realName}××」或「我××」（若第一人称写 ${character.realName}），` +
          `**禁止**把 ${character.realName} 说过的「我收工/我去接你/我约了」错写成玩家「他收工/你收工」。` +
          `核对口诀：线上「我」→ 线下仍挂在**同一说话人**身上；线上对玩家的「你」→ 线下才是玩家。` +
          `**禁止**线上末条仍是同一晚同地点的远程对话，线下却无过渡跳到次日清晨或无关换场；` +
          `**禁止**线上仍冷淡公事、线下却写成暧昧/心动/私人越界（关系温度须与摘录及尾声延展一致，除非用户当轮明确打破）。` +
          `若故事「现在」已晚于某段「要离开/分别」聊天，该段为**往事**（可能已归来），**禁止**当作本轮即将再走或尚未归来。` +
          `「玩家输入/导演指令/屏外引导」只决定**当轮镜头与推进方式**，给角色自主行动空间，**不得**覆盖或改写线上已定事实；若指令与事实冲突，**以线上事实为准**。` +
          `「最近剧情」旧稿若违背线上事实，须以线上事实**修正**承接。` +
          (godPerspective
            ? `（上帝视角仍适用：角色屏外言行须与线上一致，主客体不得翻。）\n`
            : `允许在不违背事实的前提下**新增**当面细节；**禁止**把线上已聊内容当「新发现」对用户重复宣布。\n`))
    : ''
  const storyTimelineVectorRecallRule = hasVectorStoryRecall
    ? `【向量召回·已发生硬规则】下方「语义召回」**全部是已发生历史事件**，不是本轮场面；**禁止**复述/重演事情经过与场景，**仅可**回溯一笔带过。\n` +
      `【历史回忆事实铁律（低于当前态与尚未总结）】玩家提起相关话题时，**仅可**使用各行摘要字段中**已写明**的事实，**禁止**编造或扩写未记载细节；**禁止**用往事摘要覆盖「剧情时间轴·当前状态」或「尚未总结/最近剧情」末尾最新事实。\n`
    : ''
  const storyTimelineTemporalRule =
    storyTimelineCurrentState || storyTimelineRecallAndNear
      ? `【客户端固定·剧情时间轴·时效铁律（不可被预设覆盖）】当前故事内「现在」以【剧情时间轴·当前状态】的【当前锚点】为准（勿用手机日期或系统落库时刻）。「语义召回」若带【时效·已发生】且锚点公历日**早于**当前剧情日，为**往事**——须用回溯语气；**未收动机伏笔仅以当前状态为准**。线下预设不得改写本块对「现在」地点/日历/在场的约束。\n`
      : ''
  const onlinePrivBoundaryReminder =
    wechatUnsummarizedRefLen > 8
      ? `【当轮强提醒·知悉边界】下列摘录多为**私聊/群聊原文**；线下**其他 NPC** 不得无因知晓用户与**${character.realName}**私聊的具体内容；**${character.realName}**也不得无因知晓用户与其他 NPC 私聊的内容，除非摘录或前文已给出合法知情路径（须在思维链【知情边界卡】与预检 12 中自检）。\n`
      : ''
  const wechatDialogueParityReminder =
    wechatUnsummarizedRefLen > 8
      ? godPerspective
        ? `【当轮强提醒·对白口吻】「尚未总结」私聊是 ${character.realName} **已收到/已读的线上事实**（角色已知）；本轮上帝视角写其独处/屏外时须能想起、查看手机或据此反应，**禁止**装作完全不知道。对白限于 NPC 之间或独处自语，**禁止**把玩家写成在场当面说话。\n`
        : `【当轮强提醒·对白口吻】下方「尚未总结」块为**同一 ${character.realName}** 的微信原文：**事实与约定优先服从**，口吻仅作辅助——口语、短句、活人感；场景是面对面，**不是**换个人写小说腔长台词；**勿**在引号对白里堆「（笑）」类括号神态（须在思维链【文句风控卡】/预检 4 中闭环）。\n`
      : ''
  const trimmedUserForReminder = (userText ?? '').trim()
  const playerInputSemanticsBlock = buildDatingPlayerInputSemanticsBlock(
    trimmedUserForReminder,
    character.realName,
    { directorMode: playerInputIntentMode === 'paraphrase', godPerspective },
  )
  const presentNetworkBlock =
    genOptions?.presentNetworkCharacterIds?.length
      ? await buildDatingPresentNetworkCharactersPromptBlock({
          characterIds: genOptions.presentNetworkCharacterIds,
          datingPeerRealName: character.realName,
        })
      : ''
  const playerInputNoRecapReminder =
    trimmedUserForReminder.length > 0
      ? godPerspective
        ? `【当轮强提醒·上帝视角】玩家**不在场**；下列输入/指令仅作屏外剧情方向，**禁止**把玩家写成在场、同屏、当面互动；禁止描写玩家当轮动作或引号对白。\n`
        : playerInputIntentMode === 'paraphrase'
          ? `【当轮强提醒·导演模式】下列指令**尚未发生**。分两类理解：
① **同场情绪/动作**（如「他很震惊」「趁他不注意吻他」）：须写出逐步过程，禁止写成「已经震惊完/已经吻过了」的既成结果态。
② **场景/时间目的地**（如「推进到两人分别」「写到告别离场」「换到门口道别」「到第二天早上」）：本轮正文**必须抵达该目的地**（告别、分手、离场、换日等），可用一两句旁白交代间隔；**禁止**只在上一段同一时段里原地续聊、与目的地无关的内容。\n`
          : `【当轮强提醒】文首「用户当前输入」与玩家同屏，**禁止**正文再分条、逐句、改写法把该段**重复叙述一遍**当剧情；禁止「先承接你第一句…」流水账。请直接按意图推进**新**对白、动作或冲突。若输入本身要求换日、跳时、换场或落到某时段，本轮须抵达该目的地（时间轴「现在」只作出发参考），勿用同日默认原地续写当晚。\n`
      : ''
  /** 导演模式：按是否抢话给「宜/忌」示例，避免与「不抢话」打架 */
  const directorParaphraseModeBlock = godPerspective
    ? `【上帝×导演】指令须转写为**屏外第三者镜头**：只写 ${character.realName}/NPC 如何独处或在他人面前展开，**禁止**玩家出场或与玩家同场。**宜**：他独处时指尖一顿，盯着未读消息忽然想到了你。**忌**：你走近他、你对他开口、你与他同处一室对视。`
    : !autoUserReaction
      ? (() => {
          const narrationHow =
            perspective === 'third'
              ? `只用第三人称旁白写「${playerThirdPronoun}」/「${userDisplayName}」的眼神、距离、停顿、声线、手部动作等（**禁止**「你抬眼…」）`
              : perspective === 'first'
                ? `只用第一人称旁白写「我」的眼神、距离、停顿、声线、手部动作等（**禁止**「你抬眼…」）`
                : `只用第二人称旁白写你的眼神、距离、停顿、声线、手部动作等`
          const egGood =
            perspective === 'third'
              ? `**宜**：${playerThirdPronoun}指尖还搭在他肩侧，呼吸贴得很近；他余光一偏，还没来得及撤开——唇瓣已经压上来，他脊背猛地绷直，瞳孔骤缩。`
              : perspective === 'first'
                ? `**宜**：我指尖还搭在他肩侧，呼吸贴得很近；他余光一偏，还没来得及撤开——唇瓣已经压上来，他脊背猛地绷直，瞳孔骤缩。`
                : `**宜**：你指尖还搭在他肩侧，呼吸贴得很近；他余光一偏，还没来得及撤开——唇瓣已经压上来，他脊背猛地绷直，瞳孔骤缩。`
          const egBad =
            perspective === 'third'
              ? `**忌**：写成「你吻上去后…」；或开头就写「吻上去后，他震惊得说不出话」当作已发生。`
              : `**忌**：开头就写「你吻上去后，他震惊得说不出话」当作已发生；或跳过偷袭过程直接写事后对峙。`
          return (
            `【导演×不抢话】**禁止**「${userDisplayName}（你）：…」替你念完整质问/骂句；${narrationHow}，并写「${character.realName}」等在场人的应激对白或抢在你之前的半句话。` +
            `【示例·指令若概括「趁他不注意吻他，他很震惊」】${egGood}${egBad}`
          )
        })()
      : `【导演×抢话】允许「${userDisplayName}（你）：…」写出当场台词与动作，把指令里的对白要点演到眼前。` +
        `【示例·指令若概括「趁他不注意吻他」】**宜**：${
          perspective === 'third'
            ? `${playerThirdPronoun}趁他分神，一把揽过他的后颈吻上去`
            : perspective === 'first'
              ? `我趁他分神，一把揽过他的后颈吻上去`
              : `你趁他分神，一把揽过他的后颈吻上去`
        }；他僵了一瞬，「……你」字卡在喉咙里。` +
        `**忌**：只旁白写「已经吻过了」却不写偷袭与接触过程；或把「他很震惊」写成上一秒就结束的结果态。`
  const playerInputIntentRule =
    godPerspective && trimmedUserForReminder.length > 0
      ? `【上帝视角·输入边界（最高优先级）】下列仅为屏外剧情引导；玩家本人**不在本轮画面**。**禁止**描写玩家出场、在场、与${character.realName}/NPC 当面互动、引号对白或肢体动作。须写 ${character.realName}/NPC 在玩家**看不见**处的独处、与他人互动，或隔空侧面提及（看手机、想起你、发消息等）。**但若与线上聊天已定事实冲突，以事实为准**（见【线上聊天事实铁律】）。\n`
      : trimmedUserForReminder.length > 0 && playerInputIntentMode === 'paraphrase'
        ? `【导演模式＝剧情引导（最高优先级）】` +
          `下列输入**不是**既定事实；禁止「玩家刚才已经……」「话一出口就已……」「他感到很震惊（已发生）」等既成事口径。` +
          `【两类指令·必须分清】` +
          `（A）同场演出：指令指向当前场面内的动作/情绪（吻、震惊、对质等）→ 从当前锚点起笔，把过程演到眼前，勿跳过过程直接写结果态。` +
          `（B）推进目的地：指令要求「继续推进到…」「写到…的时候」「分别/告别/离开/散场/回家/第二天/换场」等 → **本轮必须写到该节点**（例如两人分别、道别离场），可短过渡，但正文核心须落在目的地；` +
          `**禁止**把「最近剧情」末尾话题当作本轮唯一任务而原地续写；**禁止**整段仍停在上一段同一时段、与「分别/目的地」不相干。` +
          `若（A）（B）同时出现，以目的地为骨架，同场过程只服务抵达目的地。` +
          `**但若与「尚未总结·私聊/群聊」或长期记忆里的线上已定事实冲突，以线上事实为准**（见【线上聊天事实铁律】），指令只决定推进方式，不得改写已聊定内容。` +
          `${directorParaphraseModeBlock}\n` +
          (isVnMode
            ? `【VN 格式】导演模式下仍须用【旁白】/【对白】/【内心】行首标签输出；导演指令本身不要原样贴进正文当既成旁白。若指令要求换场/分别，允许短旁白过渡后切到新时空，勿因「承接末条场所」而拒绝推进。\n`
            : '')
        : trimmedUserForReminder.length > 0 && playerInputIntentMode === 'canon'
          ? `【玩家输入＝既定事实 / 推进意图】文首输入若是玩家已发生的言行或场面，正文从他人的即时感知与反应写起并推向下一步，禁止再铺垫「即将」重复同一事件。` +
            `若文首输入本身是换日/跳时/换场等到某时段的意图（由你理解，客户端不做关键词判断），视为**本轮须抵达的目的地**，正文开场落到该时段，可用短旁白交代间隔；**禁止**以同日默认停在出发锚点当晚。\n`
          : ''
  const godHistoryIsolationNote = godPerspective
    ? `【上帝视角·历史隔离】「最近剧情」中若含玩家与角色当面互动的旧稿，**本轮仍须切换为屏外镜头**；禁止延续同场同框，禁止把历史里的面对面对话当作本轮默认场面。\n` +
      `【上帝视角·玩家知情封锁】本轮正文仅供读者旁观；**玩家本人对本轮一无所知**。禁止写玩家同步知情、遥感到场、或事后「早知道你刚才……」却无合法路径。\n` +
      `【上帝·在场=知情】摘要/正文「在场」名单即知情名单；未列入者不得知晓本轮细节。玩家默认不在名单。\n`
    : `【上帝切片·玩家知情铁律】「最近剧情」中标【上帝/屏外旁白】的段落：对玩家（{{user}}）**默认不知情**。切回当面或侧幕续写时，**禁止**让玩家无故复述、点破、精准反应屏外细节，或写成「你当时就看见了」；**禁止**把上帝模式当成玩家已知剧情。除非本轮/前文已有合法知情路径（当面告知、消息被看到、可信转述、当面目击等，须能对上）。\n`
  const mainCharacterOffstageReminder = mainCharacterOffstage
    ? `【当轮强提醒·主角色缺席】约会对象 ${character.realName} **本轮不得出场**。重点写玩家与 NPC/人脉的对白、动作与矛盾；人脉角色须用真实姓名。**禁止** ${character.realName} 的引号对白、当面互动或同框描写。**知情**：${character.realName} 对本轮侧幕内容**完全不知情**；禁止写成其全知、远程旁听或感应；后续当面也不得无故点破。时间轴「在场」名单**不得**含 ${character.realName}。\n`
    : ''
  const mainCharacterOffstageHistoryNote = mainCharacterOffstage
    ? `【主角色缺席·历史隔离】「最近剧情」若含 ${character.realName} 出场旧稿，本轮仍须维持其**不在场**；禁止借承接把主角色拉回画面。\n`
    : ''
  /** 当面/混合续写时：历史里的侧幕段对主角色默认保密（与本轮是否勾选侧幕无关） */
  const sideStageKnowledgeIsolationNote = !godPerspective
    ? mainCharacterOffstage
      ? `【侧幕知情·本轮】本轮全文属信息差切片：仅玩家与在场 NPC 可知；${character.realName} **不在知情名单**（除非本轮写出明确传递路径）。思维链【知情边界卡】须写明：${character.realName}=不知本侧幕；在场名单=知情名单。\n`
      : `【侧幕/不在场·知情铁律·最高优先级】「最近剧情」里标【侧幕旁白】的条目：细节已对 ${character.realName} **脱敏**，${character.realName} **默认不知情**。**不在场＝不知道**：看不见、听不见、不能感应、不能开天眼、不能突然叫出侧幕里才出现的人名/约定。当面续写时**禁止**其无因复述、点破、精准追问侧幕细节，或表现出「当时就知道」；除非本轮/前文已有合法知情路径（玩家亲口告知、当面目击、可信转述、消息被其看到等，须能对上）。时间轴摘要「在场」列出谁，就只有谁知情——未在场者禁止全知。上帝视角（玩家不在场、对**玩家**保密）≠ 侧幕（主角色不在场、对 **${character.realName}** 保密）——勿混用知情对象。\n`
    : `【侧幕对照·本轮上帝】本轮是上帝切片（对**玩家**保密）。若历史含【侧幕旁白】：那些段对 ${character.realName} 仍默认保密，勿在本轮屏外旁白里写成 ${character.realName}「其实一直知道玩家与他人独处细节」却无传递路径。\n`
  const charWbCap = Math.min(refCap, Math.max(8000, 380 + Math.round(targetChars * 6)))
  const charWbgCap = Math.min(refCap, Math.max(4000, 260 + Math.round(targetChars * 3)))
  const mainCharRow = await personaDb.getCharacter(character.id).catch(() => null)
  const lifeCharForClock =
    mainCharRow ??
    ({
      id: character.id,
      createdAt: 0,
      updatedAt: 0,
      name: character.realName,
      gender: 'other' as const,
      age: null,
      birthdayMD: '',
      zodiac: '',
      identity: (character.identityTags ?? []).join('、'),
      worldBooks: [],
    } satisfies Character)
  const [npcNetworkBlock, lifePair, observationNotesBlock] = await Promise.all([
    loadDatingNpcNetworkPromptBlock({
      mainCharacterId: character.id,
      mainRealName: character.realName,
      presentPeerIds: genOptions?.presentNetworkCharacterIds,
    }),
    loadPairLifePromptContext({
      character: lifeCharForClock,
      playerIdentity: playerIdentity ?? null,
    }).catch(() => ({
      characterOverlay: null,
      playerOverlay: null,
      characterBlock: '',
      playerBlock: '',
    })),
    (() => {
      const pid = playerIdentity?.id?.trim()
      if (!pid || pid === '__none__') return Promise.resolve('')
      return isObservationNotesAutoUpdateEnabled(character.id, pid)
        .then((autoOn) =>
          loadObservationNotesPromptBlock({
            conversationCharacterId: character.id,
            playerIdentityId: pid,
            includePreviousVersion: autoOn,
            playerIdentity: playerIdentity ?? null,
            playerDisplayName: playerIdentity?.name,
          }),
        )
        .catch(() => '')
    })(),
  ])
  identityBlock = buildPlayerIdentityPromptBlock(playerIdentity ?? null, character.realName, {
    worldBookMaxChars: promptWbCap,
    bioMaxChars: promptBioCap,
    lifeOverlay: lifePair.playerOverlay,
    lifeBlock: lifePair.playerBlock,
  })
  {
    const pg = lifePair.playerOverlay?.gender || playerIdentity?.gender
    playerGenderPronounReminder =
      pg === 'male'
        ? `【当轮强提醒】用户身份卡性别为**男**：凡指**玩家本人**（含约会对象/NPC **对白**背称、约会对象 **OS** 里「想约谁、怕谁生气」**当对象=玩家**、以及「卫总」等**即玩家**时的第三人称）必须用「**他**」，**禁止**用「她」；**禁止**因场上有女性或「总裁」称谓而把玩家写成女性人称。\n`
        : pg === 'female'
          ? `【当轮强提醒】用户身份卡性别为**女**：凡指**玩家本人**必须用「**她**」，**禁止**用「他」。\n`
          : ''
  }
  const theaterCharacterGender =
    lifePair.characterOverlay?.gender === 'male' ||
    lifePair.characterOverlay?.gender === 'female' ||
    lifePair.characterOverlay?.gender === 'other'
      ? lifePair.characterOverlay.gender
      : mainCharRow?.gender === 'male' ||
          mainCharRow?.gender === 'female' ||
          mainCharRow?.gender === 'other'
        ? mainCharRow.gender
        : null
  const theaterPlayerGender =
    lifePair.playerOverlay?.gender === 'male' ||
    lifePair.playerOverlay?.gender === 'female' ||
    lifePair.playerOverlay?.gender === 'other'
      ? lifePair.playerOverlay.gender
      : playerIdentity?.gender === 'male' ||
          playerIdentity?.gender === 'female' ||
          playerIdentity?.gender === 'other'
        ? playerIdentity.gender
        : null
  let datingCharWorldBg = ''
  let datingCharWb = ''
  try {
    const row = mainCharRow
    if (row && !mainCharacterOffstage) {
      datingCharWb = buildWorldBookText(row, charWbCap).trim()
      if (row.worldBackgroundEnabled !== false && row.worldBackgroundId?.trim()) {
        const wbg = await personaDb.getWorldBackground(row.worldBackgroundId.trim())
        datingCharWorldBg = formatWorldBackgroundForPrompt(wbg).trim().slice(0, charWbgCap)
      }
    }
  } catch {
    // 无完整角色行时仍使用 CharacterInfo 中的设定摘要
  }
  const datingPhysiqueLines: string[] = []
  if (mainCharRow) {
    const o = buildPhysiquePromptSectionForCharacter(mainCharRow)
    if (o) datingPhysiqueLines.push(`【约会对象·体态档案】${o}`)
  }
  if (playerIdentity) {
    const p = buildPhysiquePromptSectionForCharacter(playerIdentity)
    if (p) datingPhysiqueLines.push(`【玩家（用户）·体态档案】${p}`)
  }
  const datingPhysiqueBlock = datingPhysiqueLines.length
    ? `${datingPhysiqueLines.join('\n')}\n` +
      (godPerspective
        ? `【上帝视角·体态档案】上列仅供人设一致；玩家**不在场**，**禁止**据此描写玩家与角色同框的空间关系（对视、并肩、拥抱等）。\n\n`
        : `【体态描写原则】上列为档案数值及 BMI（推算）事实锚点；**不必**每轮描写身材。凡对视高度、并肩、俯身、环抱等与身高相关的空间关系须与档案自洽，**禁止**明显颠倒高矮。若仅一侧填写身高、另一侧未填，勿编造对方具体厘米。\n\n`)
    : ''
  const datingWbIds = [character.id].map((x) => String(x ?? '').trim()).filter(Boolean)
  const datingArchivePlate = isVnMode ? ('vn' as const) : ('offline_plot' as const)
  const datingArchiveBlock = datingWbIds.length
    ? buildWorldbookContext(datingWbIds, getWorldbookLoreEntriesSnapshot(), datingArchivePlate).trim()
    : ''
  const datingArchiveBlockPlain = datingWbIds.length
    ? buildWorldbookContext(datingWbIds, getWorldbookLoreEntriesSnapshot(), datingArchivePlate, {
        plainUserEntriesOnly: true,
      }).trim()
    : ''
  const combinedMemNote =
    `【长期记忆】本轮剧情正文之外，**禁止**自行追加记忆库 JSON、\`[PRIMARY]\`/\`[TIMELINE]\` 等后台用时间轴 markup（那些由客户端落库后写入）。` +
    `但**必须**仍按客户端固定要求输出：非 VN 时的 \`【本节梗概】\`；以及 system 若要求则输出 \`---WB_AFTER_PATCH---\` 尾声判断——二者**不可被线下预设省略**。\n`
  const charUserNames: CharUserNames = (() => {
    const r = resolveCharUserNamesForPrompt({
      character: mainCharRow,
      playerIdentity: playerIdentity ?? null,
      playerDisplayName: userDisplayName,
    })
    const charOk =
      String(mainCharRow?.name ?? '').trim() ||
      String(mainCharRow?.wechatNickname ?? '').trim() ||
      character.realName.trim()
    return {
      charName: charOk || r.charName,
      userName: r.userName,
    }
  })()
  const charUserDirective = buildDatingCharUserPerspectiveDirective(charUserNames.charName, charUserNames.userName)
  unsOffClipped = clipDatingReferenceTail(
    unsOffBlock ?? '',
    ctxBudgets.offlineUnsummarized,
    '尚未总结·线下剧情',
  )
  const worldBookRoleLockReminder =
    `【世界书职务与关系（须与条文一致）】条目中凡涉及「${charUserNames.charName}」（约会对象 / AI）与「${charUserNames.userName}」（玩家身份）的社团职务、职级、远近关系、单恋方向等，续写必须与原文逐项一致，**禁止**将一方的设定挪到另一方或对调二人身份。**即使用户身份卡未写同一职务**，只要条文已写明归属「${charUserNames.userName}」或「${charUserNames.charName}」，正文须按条文执行，**禁止**以「身份卡没写」为由把玩家侧职务默认套到约会对象上。\n`
  const wbAfterBlock =
    mainCharRow && hasChatAfterWorldBookItems(mainCharRow)
      ? `\n\n${buildChatAfterWorldBookDynamicSection(mainCharRow)}\n\n${buildDatingWorldBookAfterPatchOutputAppendix({ isEarlyRound: earlyDatingRound })}`
      : ''
  let lifeLedgerAppendix = ''
  let observationNotesAppendix = ''
  let scheduleCalendarAppendix = ''
  try {
    const pid = playerIdentity?.id?.trim()
    if (mainCharRow?.id && pid && (await isLifeLedgerInlineSyncEnabled(mainCharRow.id, pid))) {
      lifeLedgerAppendix = `\n\n${buildLifeLedgerPatchOutputAppendix({ hasPlayerLine: true })}`
    }
    if (mainCharRow?.id && pid && (await isObservationNotesAutoUpdateEnabled(mainCharRow.id, pid))) {
      observationNotesAppendix = `\n\n${buildObservationNotesPatchOutputAppendix()}`
    }
    if (mainCharRow?.scheduleCalendarAutoUpdateEnabled === true) {
      const calAnchor = buildCalendarAnchorFromStoryLabel({
        storyNowLabel: storyNowLabel || null,
        currentTimeIsStory: true,
      })
      scheduleCalendarAppendix = `\n\n${buildScheduleCalendarPatchOutputAppendix({
        anchorLabel: calAnchor.label,
        existingEventsHint: formatExistingCalendarEventsHint(mainCharRow.scheduleCalendarEvents ?? []) || null,
      })}`
    }
  } catch {
    lifeLedgerAppendix = ''
    observationNotesAppendix = ''
    scheduleCalendarAppendix = ''
  }
  const epilogueRelationshipBaselineBlock = buildDatingEpilogueRelationshipBaselineBlock(mainCharRow, {
    historyPlotCount: aiPlotCount,
    hasOnlineWechatFacts: hasOnlineWechatFacts,
    userText: userText ?? '',
  })
  /**
   * 线下 prompt 效力层级（高→低）：
   * 续写：界面生成设置（人称/上帝/侧幕/导演/字数/时间推进）> 格式硬约束 > 玩家身份 >
   *       人设档案/世界书 = 全局档案室 > NPC/尾声·关系 >
   *       文风禁词与内置恋爱参考（同级硬底线）> 时间轴·当前状态 > 尚未总结=最近剧情 >
   *       语义召回 > 向量长期记忆；人设与全局冲突取更具体硬约束。
   * 重新生成：本次生成偏向为内容最高优先（场面如何重写），界面生成设置与格式仍守。
   */
  const perspectiveLabelZh =
    perspective === 'first' ? '第一人称' : perspective === 'third' ? '第三人称' : '第二人称'
  const viewModeLabelZh = godPerspective
    ? '上帝视角（全篇屏外）'
    : mainCharacterOffstage
      ? '侧幕叙写（主角色缺席）'
      : '混合/当面（未锁定上帝或侧幕）'
  const paceNorm = normalizeDatingPlotPaceSettings(genOptions?.plotPace)
  const paceLocked = isDatingPlotPaceLocked(paceNorm)
  const consoleRankClause = consolePromptsOn
    ? `**【界面生成设置】**（人称、上帝/侧幕、导演模式、目标字数、剧情时间推进）为当轮**最高优先级硬约束** > `
    : `**只取消场控功能提示词**（人称/字数/直出/导演/上帝/侧幕等，以线下预设为准）；**线上消息、剧情时间轴、最近剧情、长期记忆仍注入且约束时空**；【本节梗概】与尾声判断仍固定 > `
  const paceLockClause = consolePromptsOn
    ? `若时间推进已锁定：不得因旧稿节奏或笼统「禁跳时」而缩小/取消跨度；须「间隔带过→主事件落点」。\n\n`
    : `时间推进跨度以线下预设为准，不要用场控面板的慢/中/快补写。\n\n`
  const uiGenSettingsPriorityBlock = !consolePromptsOn
    ? `【场控提示词·已关闭】只取消内置功能提示词：人称、字数、时间推进、抢话、评论、小剧场、输出语言、直出/思维链壳、导演、上帝、侧幕，改由线下预设决定。` +
      `**上下文仍默认注入（与总开关无关）**：未总结私聊/群聊、未总结线下、最近剧情、剧情时间轴当前状态与语义召回、已总结长期记忆。这些决定时空、地点与已发生事实，预设不得省略或改写。` +
      `【本节梗概】与尾声 \`---WB_AFTER_PATCH---\` 判断同样固定。\n\n`
    : `【界面生成设置·当轮最高优先级硬约束】` +
    `下列来自玩家推进剧情前的生成面板，**效力高于**「最近剧情」旧稿口吻、笼统「少跳时/禁跳跃」软禁令、以及向量记忆的软建议` +
    `（**不得**覆盖线上已定事实、档案室/人设硬底线、输出格式）：\n` +
    `- 人称：${perspectiveLabelZh}\n` +
    `- 视角：${viewModeLabelZh}\n` +
    `- 导演模式：${directorModeActive ? '开（输入为尚未发生的导演指令）' : '关（玩家输入为当轮既成/行动）'}\n` +
    `- 目标字数：**${targetChars} 字**（正文须 ${minBodyChars}～${maxBodyChars} 汉字；低于下限禁止收笔；若文首用户输入另有字数要求，以用户输入为准）\n` +
    `- 剧情时间推进：${datingPlotPaceLabel(paceNorm)}${paceLocked ? '（**必须遵守跨度**；先间隔带过，再主事件落点）' : '（模型自定跨度；若主动跳时仍须带过间隔）'}\n` +
    `冲突时：场面内容以文首用户输入为准；人称/视角/格式服从本块与下方【输出格式硬约束】；不得覆盖线上已定事实与人设硬底线。\n\n`
  const systemPromptRaw =
    `${charUserDirective}\n${MBTI_OUTPUT_BAN_RULE}\n\n` +
    `${PROSE_FORBIDDEN_TOP_PRIORITY_PIN}\n\n` +
    `${buildDatingStyleSystemPrompt(getLoreArchiveBuiltinPresetTogglesSnapshot(), {
      thinkingChainEnabled,
      omitBuiltinOutputShell: !consolePromptsOn,
      customWritingPrompt: getActiveCustomWritingInjectBody(),
    })}` +
    (datingArchiveBlock
      ? `\n\n${datingArchiveBlock}\n\n${worldBookRoleLockReminder}\n`
      : '\n') +
    `${wbAfterBlock}${observationNotesAppendix}${lifeLedgerAppendix}${scheduleCalendarAppendix}\n\n` +
    `${styleAppend}${mimicUserSpeakingStyleAppend}\n\n` +
    `${combinedMemNote}`
  const datingCharProfileBlock = mainCharRow
    ? `【约会对象·档案与简介${
        mainCharacterOffstage ? '（缺席模式：仅供边界参考，**本轮正文禁止该角色出场**）' : ''
      }】\n${buildCharacterCard(mainCharRow, {
        bioMaxChars: promptBioCap,
        lifeOverlay: lifePair.characterOverlay,
      })}\n${lifePair.characterBlock ? `${lifePair.characterBlock}\n` : ''}${
        observationNotesBlock.trim() ? `${observationNotesBlock.trim()}\n` : ''
      }\n`
    : `【约会对象·档案与简介${
        mainCharacterOffstage ? '（缺席模式：仅供边界参考，**本轮正文禁止该角色出场**）' : ''
      }】\n角色信息：姓名=${character.realName}；标签=${character.identityTags.join('、') || '无'}；座右铭=${character.motto || '无'}；设定摘要=${character.prompt}\n${lifePair.characterBlock ? `${lifePair.characterBlock}\n` : ''}${
        observationNotesBlock.trim() ? `${observationNotesBlock.trim()}\n` : ''
      }\n`
  const datingScheduleBlock = buildScheduleSection({
    playerIdentity: (playerIdentity?.schedule as ScheduleTable | undefined) ?? null,
    character: (mainCharRow?.schedule as ScheduleTable | undefined) ?? null,
    playerEntries: playerIdentity?.scheduleEntries ?? null,
    characterEntries: mainCharRow?.scheduleEntries ?? null,
    playerCalendarEvents: playerIdentity?.scheduleCalendarEvents ?? null,
    characterCalendarEvents: mainCharRow?.scheduleCalendarEvents ?? null,
    storyNowLabel: storyNowLabel || null,
    currentTimeIsStory: true,
    plotPace: genOptions?.plotPace ?? null,
  })
  const playerInputHeader = godPerspective
    ? '屏外剧情引导'
    : playerInputIntentMode === 'paraphrase'
      ? '导演指令'
      : '玩家输入'
  const priorityLadderBlock = isRegenerateTurn
    ? `【效力层级·重新生成】文首「用户输入 / 重新生成偏向」为**内容最高优先**（场面如何改写、情绪与桥段如何重排）；` +
      `${consolePromptsOn ? '【界面生成设置】（人称/视角/导演/字数/时间推进）与输出格式硬约束仍须遵守；' : '场控已关：只取消人称/字数/直出/导演/上帝/侧幕等功能提示词；线上消息与剧情时间轴等上下文仍注入；'}` +
      `不得捏造与「尚未总结·私聊/群聊」「剧情时间轴·当前状态」「尾声延展」**明文冲突**的已定事实。\n\n`
    : calendarAdvanced
      ? `【效力层级·续写】文首用户输入为**当轮内容最高优先**（场面/目的地/情绪/字数等要求不得偏离）> ` +
        `禁词硬钉/平等条约/输出格式 > ` +
        `${consoleRankClause}` +
        `玩家身份铁律 > **约会对象档案/侧写/人生账本/世界书 = 全局档案室** > 尾声延展·关系阶段 > ` +
        `文风与内置恋爱参考 > 剧情时间轴·当前状态 = 尚未总结·私聊/群聊（末尾最新） > **最近剧情（跳时后作往事）** > 语义召回 > 向量长期记忆。` +
        `用户输入与已定事实冲突时：不得改写已定事实，但场面推进须尽量落实用户意图。` +
        `**私藏侧写例外**：与玩家本轮反应冲突时以玩家当前反应为准。` +
        `${paceLockClause}`
      : `【效力层级·续写】文首用户输入为**当轮内容最高优先**（场面/目的地/情绪/字数等要求不得偏离）> ` +
        `禁词硬钉/平等条约/输出格式 > ` +
        `${consoleRankClause}` +
        `玩家身份铁律 > **约会对象档案/侧写/人生账本/世界书 = 全局档案室** > 尾声延展·关系阶段 > ` +
        `文风与内置恋爱参考 > 剧情时间轴·当前状态 > 尚未总结·私聊/群聊（末尾最新）=最近剧情（末尾最新） > 语义召回 > 向量长期记忆。` +
        `用户输入与已定事实冲突时：不得改写已定事实，但场面推进须尽量落实用户意图。` +
        `**私藏侧写例外**：与玩家本轮反应冲突时以玩家当前反应为准。` +
        `${paceLockClause}`
  const continuityScopeBlock = isRegenerateTurn
    ? `【本轮重写范围】以文首用户输入与重新生成偏向为重写主轴；仍须知晓「尚未总结·私聊/群聊」末尾与「剧情时间轴·当前状态」中的明文事实，避免改史。` +
      `禁止洗稿旧版本条；须给出可区分的新演绎。${
        godPerspective
          ? '**本轮须维持玩家不在场的屏外镜头**'
          : mainCharacterOffstage
            ? `**本轮须维持 ${character.realName} 不在场，只写玩家与 NPC**`
            : ''
      }\n`
    : calendarAdvanced
      ? `【本轮承接范围】**第一优先**落实文首「${playerInputHeader}」；` +
        `时空锚点对照「剧情时间轴·当前状态」与「尚未总结·私聊/群聊」末尾最新（跳时后的「现在」）；` +
        `「最近剧情」末条若公历已过期，仅作关系/态度与往事事实，**禁止**压过用户输入决定本轮开场。` +
        `向量召回不得覆盖近端事实与用户意图。${
          godPerspective
            ? '**本轮须维持玩家不在场的屏外镜头**'
            : mainCharacterOffstage
              ? `**本轮须维持 ${character.realName} 不在场，只写玩家与 NPC**`
              : ''
        }\n`
      : `【本轮承接范围】**第一优先**落实文首「${playerInputHeader}」；` +
        `再对照「尚未总结·私聊/群聊」末尾最新与「剧情时间轴·当前状态」承接事实；` +
        `与「最近剧情」末尾在情绪方向上尽量一致，但**不得**用旧稿方向压过用户输入。` +
        `向量召回不得覆盖近端事实与用户意图。` +
        `可回接**兼容**的未收束点，但**禁止**拾取与本轮用户输入矛盾的对称旧梗。${
          godPerspective
            ? '**本轮须维持玩家不在场的屏外镜头**'
            : mainCharacterOffstage
              ? `**本轮须维持 ${character.realName} 不在场，只写玩家与 NPC**`
              : ''
        }\n`
  const formatHardConstraintsBlock =
    `${buildDatingTaggedBlocksOutputAppendix({
      thinking: thinkingChainEnabled,
      comments: consolePromptsOn && commentModeEnabled,
      theater: consolePromptsOn && plotArtifactVisualEnabled,
    })}\n` +
    (roleMode ? `本轮模式：${roleMode}\n` : '') +
    `${perspectiveRule}\n` +
    (perspectiveStrictRule ? `${perspectiveStrictRule}\n` : '') +
    (perspectiveSwitchGuard ? `${perspectiveSwitchGuard}\n` : '') +
    `${lengthRuleWithExtras}\n` +
    `${consolePromptsOn ? `${buildDatingPlotPaceAppendix(genOptions?.plotPace)}\n` : ''}` +
    (consolePromptsOn && !thinkingChainEnabled
      ? `【推进速度·直出提醒】本轮已关闭思维链：跨度约束直接落实在 \`<content>\` 正文，禁止输出【时空场记卡】等思维链标签。\n`
      : '') +
    `${consolePromptsOn ? `${antiFluffRule}\n${dialogueDrivenPlotRule}\n` : ''}` +
    `${npcRealNameRule}\n` +
    (vnFormatRule ? `${vnFormatRule}\n` : '') +
    (mainCharacterOffstageVnRule ? `${mainCharacterOffstageVnRule}` : '') +
    (normalPlotFormatRule ? `${normalPlotFormatRule}\n` : '') +
    (vnContinuityRule ? `${vnContinuityRule}` : '') +
    `${plotEmotionalDirectionRule}` +
    (plotAntiEchoRule ? `${plotAntiEchoRule}` : '') +
    `${userReactionPromptBlock}\n` +
    `${autoUserRoleplaySpaceRule}\n` +
    (consolePromptsOn && datingLanguageAppendix ? `${datingLanguageAppendix}\n` : '') +
    (consolePromptsOn && commentModeEnabled ? `${buildDatingReaderCommentsAppendix(true)}\n` : '') +
    (consolePromptsOn && plotArtifactVisualEnabled
      ? `${buildDatingPlotHtmlVisualAppendix({
          presetId: plotArtifactVisualPresetId,
          plotHint: `${historyClipped}\n${userText || ''}\n${prompt || ''}`.slice(-2400),
          characterName: character.realName,
          characterGender: theaterCharacterGender,
          playerName: userDisplayName,
          playerGender: theaterPlayerGender,
        })}\n`
      : '') +
    (consolePromptsOn && !thinkingChainEnabled && (commentModeEnabled || plotArtifactVisualEnabled)
      ? `【直出模式·附加块强制·同轮】本轮已关思维链，但读者评论/小剧场**必须写在同一次回复里**（见上方附录）。流程：\`<content>\` 写够字数 →（若开评论）插讨论位并写 \`<comments>\` →（若开小剧场）写 \`<theater>\` → \`<synopsis>\`。**禁止** JSON；**禁止**只交正文就停笔；**禁止**指望另开请求补写。\n`
      : '') +
    (consolePromptsOn && (commentModeEnabled || plotArtifactVisualEnabled)
      ? `【附加块终检·同轮必出】本轮结束前自检：` +
        `${commentModeEnabled ? '①\`<content>\` 内有【读者讨论位N】且有可解析 \`<comments>\`（或旧【读者评论】块，纯文本行，禁止 JSON）；' : ''}` +
        `${plotArtifactVisualEnabled ? `${commentModeEnabled ? '②' : '①'}有闭合 \`<theater>\`（或【小剧场】…【小剧场结束】）且内含可解析 HTML（禁止 JSON）；` : ''}` +
        `缺任一则整轮不合格，须重写补齐后再收笔。\n`
      : '') +
    (!isVnMode
      ? `【客户端固定·本节梗概·必填（不可被预设覆盖）】先把 \`<content>\` 剧情写完：最后一句必须完整，禁止在词或句子中间停笔，禁止用梗概代替没写完的正文。然后输出 \`<synopsis>…</synopsis>\`（8～20 汉字标题式摘要；不计入正文字数；勿放进 thinking）。兼容旧写法：单独一行 \`【本节梗概】\` + 摘要。再**单独另起一行**，且该行必须完全等于 \`---WB_AFTER_PATCH---\`，后面才写尾声判断。这些不计入正文篇幅。\n`
      : '')
  const datingWechatBlockAppendix = buildDatingWechatBlockRelationAppendix(mainCharRow)
  const loreAndRelationBlock =
    datingCharProfileBlock +
    datingPhysiqueBlock +
    (datingWechatBlockAppendix ? `${datingWechatBlockAppendix}\n\n` : '') +
    (datingCharWorldBg ? `【约会对象·世界背景】\n${datingCharWorldBg}\n\n` : '') +
    (datingCharWb
      ? `【约会对象·世界书】（人设绑定·与全局档案室同级最高设定；冲突时取更具体硬约束）\n${datingCharWb}\n\n${worldBookRoleLockReminder}\n`
      : '') +
    `${datingScheduleBlock}` +
    (npcNetworkBlock.trim() ? `${npcNetworkBlock.trim()}\n\n` : '') +
    (presentNetworkBlock ? `${presentNetworkBlock}\n\n` : '') +
    `${progressHint}\n` +
    `${epilogueRelationshipBaselineBlock}\n\n`
  const memoryTailBlock =
    `【客户端固定·上下文材料（与场控总开关无关）】下列未总结私聊/群聊、未总结线下、最近剧情、剧情时间轴、长期记忆**每轮都注入**。它们约束时空与已定事实；关闭场控或改用线下预设都不得丢掉这些材料。\n\n` +
    `【客户端固定·剧情时间轴·当前状态】（故事内「现在」；承接地点/时段/服装优先对照本块；**高于**下方语义召回、向量长期记忆与线下预设对时空的另行要求）：${storyCalendarHint}\n${
      storyTimelineCurrentState || '（暂无）'
    }\n\n` +
    `${offlineCalendarHandoffRule}` +
    `${onlineTemporalScopeRule}` +
    `${offlineOnlineSpatialRule}` +
    `${onlineWechatFactCanonRule}` +
    `${storyTimelineTemporalRule}` +
    `${storyCalendarChronologyRule}` +
    `${onlinePrivBoundaryReminder}` +
    `${wechatDialogueParityReminder}` +
    `\n---\n\n未总结·私聊（**与聊天室一致：全部未总结线上原文**｜末尾最新优先；${
      onlineInjectScope?.storyNowLabel?.trim() || onlineInjectScope?.storyCalendarAnchor?.trim()
        ? '**故事内「现在」见【跨通道·故事内时刻对齐】**；'
        : ''
    }每条方括号前缀：**有剧情时间则优先用剧情时间**，否则才是设备落库钟点；**全部须承接**，跨日更早禁止写成此刻刚聊）：\n${unsPrivClipped || '（暂无）'}\n\n` +
    `\n---\n\n未总结·群聊（**尚未写入长期记忆的线上原文**｜末尾最新优先）：\n${unsGrpClipped || '（暂无）'}\n\n` +
    `\n---\n\n未总结·线下剧情（落库先后；末尾最新优先）：\n${unsOffClipped || '（暂无）'}\n\n` +
    `\n---\n\n【历史摘录·文风隔离｜最高优先级】下条「最近剧情」**只**供提取事实、关系、未收束点与空间关系；` +
    `**禁止**模仿旧稿措辞、句式、比喻与氛围腔（含近乎/狼狈/执拗/耳朵红得像滴血、泥潭/深渊/潮气/凝固等）。` +
    `尤其禁止把**上一轮 AI 剧情**当范文：其省略号对白节奏、亲密动作顺序、**「刚才A现在怎么B」对比反问**、**「××得一塌糊涂」程度套话**、重复问句与感官形容词，本轮须换拍重写，不得同构洗稿。` +
    `旧稿八股只当反例：本轮须按 system 白描与禁词表**重新写**，不得顺着上文文风续写。\n` +
    `${godHistoryIsolationNote}` +
    `${mainCharacterOffstageHistoryNote}` +
    `${sideStageKnowledgeIsolationNote}` +
    (calendarAdvanced
      ? plotContextInjectMode === 'summary'
        ? `最近剧情（摘要模式：仅保留最近 ${MEMORY_UNSUMMARIZED_OFFLINE_INJECT_AI_ROUNDS} 轮 AI 原文供承接；更早由近端 ${plotSummaryInjectRounds} 轮摘要覆盖；末条公历已早于「现在」= **${storyNowLabel}** → **整段视作往事实录**；正文已去思维链）：\n`
        : `最近剧情（按最大上下文自最新往历史装填，**含本轮玩家输入**；末条公历已早于「现在」= **${storyNowLabel}** → **整段视作往事实录**，场所/旅途不可当本轮开场；超预算时丢弃更早条目并保留末尾；正文已去思维链）：\n`
      : plotContextInjectMode === 'summary'
        ? `最近剧情（摘要模式：仅保留最近 ${MEMORY_UNSUMMARIZED_OFFLINE_INJECT_AI_ROUNDS} 轮 AI 原文供承接；更早由近端 ${plotSummaryInjectRounds} 轮摘要覆盖；**末尾最新**；正文已去思维链）：\n`
        : `最近剧情（按最大上下文自最新往历史装填，**含本轮玩家输入**；**末尾最新**；超预算时丢弃更早条目并保留末尾；正文已去思维链）：\n`) +
    `${historyClipped || '（暂无历史）'}\n\n` +
    `\n---\n\n${storyTimelineVectorRecallRule}` +
    (plotContextInjectMode === 'summary'
      ? `【剧情时间轴·语义召回/近端摘要】（含近端 ${plotSummaryInjectRounds} 轮摘要；**不得**覆盖上方当前状态与未总结/最近剧情末尾）：\n`
      : `【剧情时间轴·语义召回】（往事补全；**不得**覆盖上方当前状态与未总结/最近剧情末尾）：\n`) +
    `${
      storyTimelineRecallAndNear || '（暂无）'
    }\n\n` +
    `\n---\n\n已总结·长期记忆（关键词 + 向量召回；**已写入记忆库的总结**；与上方未总结原文冲突时以未总结末尾为准）：\n` +
    `【向量召回·已发生硬规则】下列长期记忆**均为已发生历史**；**禁止**复述事情经过或重演旧场，**仅可**当作历史事件提起。\n${
      longMemClipped || '（暂无）'
    }\n\n`
  const regenerateTailBlock = isRegenerateTurn
    ? `【重新生成】本条为对**某一旧 AI 气泡**的重写请求。\n` +
      `1）**文首偏向优先**：须落实文首「重新生成的偏向要求」，不得偏离；禁止对上一版本条洗稿交差。\n` +
      `2）**上下文边界**：你只拥有「最近剧情」里**在该条之前的**内容与玩家输入；上一版已从材料中剔除。\n` +
      `3）「尾声延展」：以 system/上文注入的**当前**尾声延展为准（客户端可能已回滚旧稿补丁）。\n` +
      (!isVnMode
        ? `4）**格式**：普通剧情模式，**禁止**输出 VN 标签稿，仅输出普通段落体。\n\n`
        : '\n')
    : ''
  // 文首：先钉死用户输入（及重生成偏向），其后才是内置线下约会提示词
  const userInputHeadBlock =
    `以下是用户的输入内容，请围绕用户输入的内容生成剧情，不得偏离用户输入的内容。\n` +
    `（类型：${playerInputHeader}；用户写明的场面、情绪、目的地、字数等要求均须落实；禁止另起一套无关桥段。）\n\n` +
    `${userText?.trim() || '（本轮无玩家输入）'}\n` +
    (isRegenerateTurn && initialBias
      ? `\n以下是重新生成的偏向要求，请围绕该偏向重写本条剧情，不得偏离：\n${initialBias}\n`
      : !isRegenerateTurn && initialBias
        ? `\n以下是本轮额外偏向，请一并落实，不得偏离：\n${initialBias}\n`
        : '') +
    (branchHintBlock ? `\n${branchHintBlock}` : '') +
    `\n---\n\n` +
    `${playerInputNoRecapReminder}` +
    `${playerInputIntentRule}` +
    (playerInputSemanticsBlock ? `${playerInputSemanticsBlock}\n\n` : '') +
    `【输入与时间轴】文首输入若要求换日、跳时、换场或落到某新时段，本轮正文须落到该目的地；下方时间轴仅为出发参考。` +
    `勿用「同日默认」拒绝用户明文跳时。正文禁止分条复读文首原文。\n`
  const userPromptRaw =
    `${userInputHeadBlock}` +
    `\n---\n\n` +
    `${uiGenSettingsPriorityBlock}` +
    `${priorityLadderBlock}` +
    `${mainCharacterOffstageReminder}` +
    `${continuityScopeBlock}` +
    `\n---\n\n【输出格式硬约束】\n${formatHardConstraintsBlock}\n` +
    `\n---\n\n${identityBlock}\n` +
    `${playerGenderPronounReminder}` +
    `\n---\n\n${loreAndRelationBlock}` +
    `${STYLE_HINT}\n` +
    `\n---\n\n${memoryTailBlock}` +
    `${regenerateTailBlock}` +
    `请围绕文首用户输入续写下一段剧情，不得偏离。` +
    (datingExtras?.unifiedMemoryAppendix?.trim()
      ? `\n\n${datingExtras.unifiedMemoryAppendix.trim()}`
      : '') +
    // 附加块硬提醒放在整段 user 提示词最末（记忆附录之后），避免被长材料淹没
    (consolePromptsOn && (commentModeEnabled || plotArtifactVisualEnabled)
      ? `\n\n【文末强制收束·同轮优先】\`<content>\` 写够后、记忆分隔符之前尽量按序补齐（禁止 JSON、禁止写进 thinking）：` +
        `${commentModeEnabled ? '\n①content 内多处插【读者讨论位N】；然后：\n<comments>\n#1\n★|昵称|赞|短评\n·|昵称|赞|短评\n</comments>' : ''}` +
        `${plotArtifactVisualEnabled ? `\n${commentModeEnabled ? '②' : '①'}：\n<theater>…</theater>（完整可交互 HTML，勿空壳；兼容【小剧场】…【小剧场结束】）` : ''}` +
        `${!isVnMode ? '\n然后 <synopsis>短标题</synopsis>。' : ''}\n` +
        `若篇幅不够写小剧场，可先保证 content 与 comments；客户端会另开高质量补生，禁止用十几行空壳交差。`
      : '') +
    // 客户端固定收束：场控关 / 无评论小剧场时也要钉死摘要·时间轴·尾声，防止被预设「只输出正文」盖掉
    `\n\n【客户端固定收束·不可被预设覆盖】` +
      `①时间轴「现在」须服从；但若文首用户输入要求跳时/换日，以输入目的地为准（时间轴仅作出发锚点）；` +
      `${!isVnMode ? '②可读剧情须在 <content>…</content> 内；其后输出 <synopsis>…</synopsis>（兼容【本节梗概】一行）；' : '②可读剧情须在 <content>…</content> 内；'}` +
      `${wbAfterBlock.trim() ? `${!isVnMode ? '③' : '③'}文末交 ---WB_AFTER_PATCH--- 尾声判断（无变化也须写 status：无变化）；` : ''}` +
      `以上为 Lumi 固定要求，高于线下预设与「只输出正文」类禁令。` +
      `\n\n【篇幅·一次写满】本轮只此一次生成请求。\`<content>\` 正文必须写到约 **${targetChars} 字**（${minBodyChars}～${maxBodyChars}），写完再输出梗概/附加块。禁止提前收笔、禁止句中截断、禁止指望客户端再续写。`
  const datingSystemText = expandCharUserPlaceholders(systemPromptRaw, charUserNames)
  const datingUserText = expandCharUserPlaceholders(userPromptRaw, charUserNames)
  const messages = [
    {
      role: 'system' as const,
      content: datingSystemText,
    },
    {
      role: 'user' as const,
      content: datingUserText,
    },
  ]
  recordLastPromptMaterial({
    systemText: datingSystemText,
    messagesText: `user: ${datingUserText}`,
    source: 'offline',
    userRoleplayText: resolveOfflineReplyStyleAppendix()?.trim() || null,
  })
  const timeoutMs = DATING_PLOT_COMPLETION_TIMEOUT_MS
  const timeoutPromise =
    timeoutMs > 0
      ? new Promise<string>((_, reject) => {
          window.setTimeout(
            () =>
              reject(
                new Error(
                  `剧情生成超时（>${Math.round(timeoutMs / 1000)}s）。可尝试：降低「目标字数」、关闭思维链、换更快线路/模型后重试。`,
                ),
              ),
            timeoutMs,
          )
        })
      : undefined
  const slimExtrasAppendix =
    (consolePromptsOn && commentModeEnabled ? buildDatingReaderCommentsAppendix(true) : '') +
    (consolePromptsOn && plotArtifactVisualEnabled
      ? buildDatingPlotHtmlVisualAppendix({
          presetId: plotArtifactVisualPresetId,
          plotHint: `${historyClipped}\n${userText || ''}\n${prompt || ''}`.slice(-2400),
          characterName: character.realName,
          characterGender: theaterCharacterGender,
          playerName: userDisplayName,
          playerGender: theaterPlayerGender,
        })
      : '') +
    (consolePromptsOn && (commentModeEnabled || plotArtifactVisualEnabled)
      ? `【附加块终检·同轮必出】本轮结束前自检：` +
        `${commentModeEnabled ? '①正文有【读者讨论位N】且文末有可解析【读者评论】块（纯文本行，禁止 JSON）；' : ''}` +
        `${plotArtifactVisualEnabled ? `${commentModeEnabled ? '②' : '①'}文末有闭合【小剧场】…【小剧场结束】且内含可解析 HTML（禁止 JSON）；` : ''}` +
        `缺任一则整轮不合格。禁止另开请求补写。\n`
      : '')
  const slimMessages = buildSlimDatingPlotChatMessages({
    charUserDirective,
    character,
    userDemand,
    userText,
    historyBlock: historyClipped,
    perspectiveRule,
    perspectiveStrictRule,
    perspectiveSwitchGuard,
    userReactionRule: userReactionPromptBlock,
    userReactionSlimHint,
    lengthRule: lengthRuleWithExtras,
    thinkingChainEnabled,
    presetOnly: !consolePromptsOn,
    charUserNames,
    godPerspective,
    mainCharacterOffstage,
    extrasAppendix: slimExtrasAppendix || undefined,
  })
  const requiredExtrasParts: string[] = []
  if (consolePromptsOn && commentModeEnabled) requiredExtrasParts.push('【读者评论】…【读者评论结束】')
  if (consolePromptsOn && plotArtifactVisualEnabled) requiredExtrasParts.push('【小剧场】…【小剧场结束】')
  // API 设置页「流式输出」开 → 流式请求 + 打字机；关 → 非流式整包
  const typewriterOn = apiConfig?.streamEnabled === true
  const draftCharId = character.id?.trim() || ''
  if (typewriterOn && draftCharId) {
    beginDatingPlotStreamDraft(draftCharId, datingExtras?.streamDraftReplacePlotId)
  }
  let out: string
  try {
    out = await requestDatingPlotCompletion({
      apiConfig: apiConfig!,
      messages,
      slimMessages,
      timeoutPromise,
      signal,
      charUserNames,
      isRegenerate: datingExtras?.regeneratingWorldBookBaseline === true,
      thinkingChainEnabled,
      presetOnly: !consolePromptsOn,
      requiredExtrasHint: requiredExtrasParts.join(' + '),
      lengthTargetChars: targetChars,
      plotSseEnabled,
      onStreamAccum:
        typewriterOn && draftCharId
          ? (accum) => {
              const content = String(accum.content ?? '')
              const reasoning = String(accum.reasoning ?? '').trim()
              const raw =
                reasoning && !/<thinking\b/i.test(content) && !/<think\b/i.test(content)
                  ? `<thinking>\n${reasoning}\n</thinking>\n${content}`
                  : content
              updateDatingPlotStreamDraftRaw(draftCharId, raw)
            }
          : undefined,
    })
  } catch (e) {
    if (typewriterOn && draftCharId) clearDatingPlotStreamDraft(draftCharId)
    throw e
  }
  // 必须在后续记忆/翻译等二次请求前读取，否则旗标会被清掉
  const streamPartialKept = consumeLastOpenAiChatStreamPartialFlag()
  const outputTruncatedByLimit = consumeLastOpenAiChatOutputTruncatedByLimitFlag()
  const replyChatApiUsage = snapshotLastChatApiUsage()
  const trimmed = expandCharUserPlaceholders(out.trim(), charUserNames)
  const wbExtract = extractWorldBookAfterPatchBlock(trimmed)
  const obsExtract = extractObservationNotesPatchBlock(wbExtract.rest)
  const lifeExtract = extractLifeLedgerPatchBlock(obsExtract.rest)
  const calExtract = extractScheduleCalendarPatchBlock(lifeExtract.rest, buildCalendarAnchorFromStoryLabel({
    storyNowLabel: storyNowLabel || null,
    currentTimeIsStory: true,
  }))
  const trimmedForPlot = calExtract.rest
  let wbAfterAppliedToDb = false
  let worldBookAfterRevertEntries: WorldBookAfterRevertEntry[] | undefined
  const filteredWbPatches =
    mainCharRow && wbExtract.patches.length
      ? filterDatingWorldBookAfterPatches(wbExtract.patches, mainCharRow, {
          historyPlotCount: aiPlotCount,
          plotBody: splitDatingAiResponseAndUnifiedMemoryJson(trimmedForPlot).plotRaw,
          userText: userText ?? '',
        })
      : wbExtract.patches
  if (mainCharRow && filteredWbPatches.length) {
    const snapshot = collectWorldBookAfterRevertSnapshot(mainCharRow, filteredWbPatches)
    try {
      const wbChangedEntries = summarizeWorldBookAfterPatchChanges(mainCharRow, filteredWbPatches)
      const nextCh = applyWorldBookAfterPatchesToCharacter(mainCharRow, filteredWbPatches)
      if (nextCh) {
        wbAfterAppliedToDb = true
        await personaDb.upsertCharacter(nextCh)
        if (snapshot.length) worldBookAfterRevertEntries = snapshot
        window.dispatchEvent(
          new CustomEvent(WORLD_BOOK_AFTER_PATCH_UPDATED_EVENT, {
            detail: {
              appliedPatchCount: filteredWbPatches.length,
              changedEntries: wbChangedEntries,
              source: 'model_inline',
            },
          }),
        )
      }
    } catch {
      /* 约会剧情：世界书补丁写库失败不影响正文落档 */
    }
  }
  let observationNotesRevert: DatingAiGenResult['observationNotesRevert']
  try {
    const pid = playerIdentity?.id?.trim()
    if (
      mainCharRow &&
      pid &&
      obsExtract.patches.length &&
      (await isObservationNotesAutoUpdateEnabled(mainCharRow.id, pid))
    ) {
      const obsApplied = await applyObservationNotesPatchesFromAi({
        conversationCharacterId: mainCharRow.id,
        playerIdentityId: pid,
        charDisplayName: character.realName,
        patches: obsExtract.patches,
        playerDisplayName: playerIdentity?.name?.trim() || playerIdentity?.wechatNickname?.trim() || undefined,
      })
      if (obsApplied.applied && obsApplied.revert) {
        observationNotesRevert = obsApplied.revert
      }
    }
  } catch {
    /* 约会剧情：私藏侧写补丁写库失败不影响正文落档 */
  }
  let lifeLedgerRevert: DatingAiGenResult['lifeLedgerRevert']
  try {
    const pid = playerIdentity?.id?.trim()
    if (
      mainCharRow &&
      pid &&
      lifeExtract.patches.length &&
      (await isLifeLedgerInlineSyncEnabled(mainCharRow.id, pid))
    ) {
      const lifeResult = await applyLifeLedgerInlinePatches({
        character: mainCharRow,
        playerIdentity: playerIdentity ?? null,
        patches: lifeExtract.patches,
      })
      if (lifeResult.applied) {
        if (lifeResult.revert) lifeLedgerRevert = lifeResult.revert
        window.dispatchEvent(
          new CustomEvent(LIFE_LEDGER_PATCH_UPDATED_EVENT, {
            detail: {
              appliedPatchCount: Math.max(1, lifeResult.appliedCount),
              changedLabels: lifeResult.changedLabels,
              changedItems: lifeResult.changedItems,
              source: 'model_inline',
            },
          }),
        )
      }
    }
  } catch {
    /* 约会剧情：人生账本补丁写库失败不影响正文落档 */
  }
  try {
    if (
      mainCharRow &&
      mainCharRow.scheduleCalendarAutoUpdateEnabled === true &&
      calExtract.ops.length
    ) {
      // 线下约会：再读一次人设，保证完成/更新能按最新 id 解析事项名
      const calCharRow =
        (await personaDb.getCharacter(mainCharRow.id).catch(() => null)) ?? mainCharRow
      if (calCharRow.scheduleCalendarAutoUpdateEnabled === true) {
        const calAnchor = buildCalendarAnchorFromStoryLabel({
          storyNowLabel: storyNowLabel || null,
          currentTimeIsStory: true,
        })
        const calResult = await applyScheduleCalendarInlinePatches({
          character: calCharRow,
          playerIdentity: playerIdentity ?? null,
          ops: calExtract.ops,
          anchor: calAnchor,
        })
        if (calResult.applied) {
          const sum = summarizeScheduleCalOps(
            calResult.appliedOps,
            calResult.existingBefore,
          )
          // 与线上聊天一致：有完成/新增/修订标题才弹成就窗
          if (
            sum.addedTitles.length ||
            sum.completedTitles.length ||
            sum.revisedTitles.length
          ) {
            window.dispatchEvent(
              new CustomEvent(SCHEDULE_CAL_PATCH_UPDATED_EVENT, {
                detail: {
                  appliedCount: Math.max(1, calResult.appliedCount),
                  source: 'model_inline',
                  ...sum,
                },
              }),
            )
          }
        }
      }
    }
  } catch {
    /* 约会剧情：日历日程补丁写库失败不影响正文落档 */
  }
  const traceBody = splitDatingAiResponseAndUnifiedMemoryJson(trimmedForPlot).plotRaw
  const chatAfterProtocol = !!(mainCharRow && hasChatAfterWorldBookItems(mainCharRow))
  const injectedSnapshotEntries =
    chatAfterProtocol && mainCharRow
      ? listChatAfterWorldBookItems(mainCharRow).map((r) => ({
          characterId: mainCharRow.id,
          characterName: mainCharRow.name?.trim() || character.realName?.trim() || '角色',
          bookName: r.bookName,
          itemName: r.itemName,
          content: expandCharUserPlaceholders(r.content, charUserNames),
        }))
      : []
  const patchRowsForTrace = buildWorldBookAfterPatchRowsFromSingleCharacter(mainCharRow, filteredWbPatches)
  const worldBookAfterChatTrace =
    chatAfterProtocol || filteredWbPatches.length
      ? buildWorldBookAfterChatTrace({
          protocolInPrompt: chatAfterProtocol,
          injectedSnapshotEntries,
          patchOutputRulesIncluded: chatAfterProtocol,
          parsedPatches: patchRowsForTrace,
          appliedToDb: wbAfterAppliedToDb,
        })
      : null
  try {
    void publishDatingOfflineMemoryTrace({
      characterId: character.id,
      charName: character.realName,
      identityTags: character.identityTags ?? [],
      worldBackground: datingCharWorldBg,
      datingArchiveBlock,
      datingArchiveBlockPlain,
      isVnMode,
      historyPlotCount: history.length,
      userText,
      unsPrivateBlock: unsPrivClipped,
      unsGroupBlock: unsGrpClipped,
      unsOfflineBlock: unsOffClipped,
      plotContextBlock: historyClipped,
      plotContextInjectMode,
      plotSummaryInjectRounds,
      storyTimelineNotes: (storyTimelineBlock ?? '').trim() || storyTimelineClipped,
      longTermMemoryNotes: longMemClipped,
      conversationKey: onlineCtx?.conversationKey,
      apiConfig,
      rawAssistantOutput: traceBody,
      worldBookAfterChat: worldBookAfterChatTrace,
      thinkingChainEnabled,
      chatApiUsage: replyChatApiUsage,
    })
  } catch {
    /* 思维溯源写入失败不影响剧情 */
  }
  return {
    text: trimmedForPlot,
    worldBookAfterRevertEntries,
    worldBookEpilogueJudged: wbExtract.judged === true,
    observationNotesRevert,
    lifeLedgerRevert,
    streamPartialKept,
    outputTruncatedByLimit,
  }
}

export function DatingProvider({ children }: { children: ReactNode }) {
  const { state } = useCustomization()
  const apiConfig = useCurrentApiConfig('chatCard')
  const danmakuApiConfig = useCurrentApiConfig('danmaku')
  const translationDedicatedApi = useIsSubApiEnabled('translation')
  const translationDedicatedApiRef = useRef(translationDedicatedApi)
  translationDedicatedApiRef.current = translationDedicatedApi
  const translationRuntime = useTranslationRuntime()
  const translationRuntimeRef = useRef(translationRuntime)
  translationRuntimeRef.current = translationRuntime
  const [characters, setCharacters] = useState<CharacterInfo[]>(() => EMPTY_CHARACTERS)
  const [allArchives, setAllArchives] = useState<ArchivesStore>(() => buildDefaultStore(EMPTY_CHARACTERS))
  const archivesRef = useRef<ArchivesStore>(allArchives)
  const archivePersistSeqRef = useRef(0)
  useEffect(() => {
    archivesRef.current = allArchives
  }, [allArchives])
  const [currentCharacterId, setCurrentCharacterId] = useState<string>('')
  const plotGenerating = useSyncExternalStore(
    subscribeDatingPlotGeneration,
    () => isDatingPlotGenerating(currentCharacterId),
    () => false,
  )
  /** 当前角色是否有后台剧情生成任务（不锁全页，可切走） */
  const loading = plotGenerating
  const [regeneratingPlotId, setRegeneratingPlotId] = useState<string | null>(null)
  const [datingHydrated, setDatingHydrated] = useState(false)

  useEffect(() => {
    void (async () => {
      try {
        const contacts = state.wechatPersonaContacts
        const rows = await Promise.all(
          contacts.map(async (c) => {
            const row = await personaDb.getCharacter(c.characterId)
            if (!row) return null
            return toCharacterInfo(row, c.remarkName)
          }),
        )
        const baseChars = rows.filter((x): x is CharacterInfo => !!x)
        const charsRaw = await pullPhoneKvWithLocalStorageLegacy(CHARACTERS_KEY, [CHARACTERS_KEY])
        const archIdb = await personaDb.getPhoneKv(STORAGE_KEY)
        const archLs = readDatingArchivesLocalStorageCopy()
        const archRaw = pickRicherArchiveRaw(archIdb, archLs)
        // 若 localStorage 副本更完整，写回 IDB，避免以后只读到空档
        if (
          archRaw != null &&
          countPlotsInArchiveStore(archRaw) > countPlotsInArchiveStore(archIdb)
        ) {
          try {
            await personaDb.setPhoneKv(STORAGE_KEY, archRaw)
          } catch {
            /* ignore */
          }
        }
        const mergedChars = mergeSavedCharacters(baseChars, charsRaw)
        setCharacters(mergedChars)
        const fromDisk = mergeArchives(mergedChars, archRaw)
        const merged = preferRicherArchives(archivesRef.current, fromDisk)
        setAllArchives(await hydrateArchivesPlotImages(merged))
      } catch {
        // keep defaults
      } finally {
        setDatingHydrated(true)
      }
    })()
  }, [state.wechatPersonaContacts])

  const charactersRef = useRef(characters)
  charactersRef.current = characters

  const refreshDatingCharactersFromPersona = useCallback(async () => {
    const prev = charactersRef.current
    if (!prev.length) return
    const contacts = state.wechatPersonaContacts
    const remarkById = new Map(contacts.map((c) => [c.characterId, c.remarkName || '']))
    const updates = new Map<string, { avatarUrl: string; realName: string; pinyin: string }>()
    await Promise.all(
      prev.map(async (c) => {
        try {
          const row = await personaDb.getCharacter(c.id)
          if (!row) return
          const remarkName = remarkById.get(c.id) || ''
          const realName = row.name?.trim() || remarkName || '未命名'
          updates.set(c.id, {
            avatarUrl: resolveDatingLiveAvatarUrl(row),
            realName,
            pinyin: toPinyinLike(realName),
          })
        } catch {
          /* ignore */
        }
      }),
    )
    if (!updates.size) return
    setCharacters((current) =>
      current.map((c) => {
        const next = updates.get(c.id)
        if (!next) return c
        if (next.avatarUrl === c.avatarUrl && next.realName === c.realName && next.pinyin === c.pinyin) return c
        return { ...c, avatarUrl: next.avatarUrl, realName: next.realName, pinyin: next.pinyin }
      }),
    )
  }, [state.wechatPersonaContacts])

  useEffect(() => {
    if (!datingHydrated) return
    void refreshDatingCharactersFromPersona()
    const onStorage = () => void refreshDatingCharactersFromPersona()
    window.addEventListener('wechat-storage-changed', onStorage)
    return () => window.removeEventListener('wechat-storage-changed', onStorage)
  }, [datingHydrated, refreshDatingCharactersFromPersona])

  useEffect(() => {
    if (!datingHydrated) return
    void personaDb.setPhoneKv(CHARACTERS_KEY, characters).catch(() => {})
  }, [characters, datingHydrated])

  useEffect(() => {
    if (!datingHydrated) return
    const reloadArchivesFromKv = () => {
      void (async () => {
        try {
          const archIdb = await personaDb.getPhoneKv(STORAGE_KEY)
          const archLs = readDatingArchivesLocalStorageCopy()
          const archRaw = pickRicherArchiveRaw(archIdb, archLs)
          const fromKv = mergeArchives(charactersRef.current, archRaw)
          const merged = preferRicherArchives(
            archivesRef.current,
            mergePlotImagesFromMemory(archivesRef.current, fromKv),
          )
          setAllArchives(await hydrateArchivesPlotImages(merged))
        } catch {
          /* ignore */
        }
      })()
    }
    window.addEventListener(DATING_PLOT_GENERATION_COMPLETE_EVENT, reloadArchivesFromKv)
    return () => window.removeEventListener(DATING_PLOT_GENERATION_COMPLETE_EVENT, reloadArchivesFromKv)
  }, [datingHydrated])

  useEffect(() => {
    if (!currentCharacterId && characters[0]?.id) setCurrentCharacterId(characters[0].id)
  }, [characters, currentCharacterId])

  useEffect(() => {
    if (!characters.length) {
      if (currentCharacterId) setCurrentCharacterId('')
      return
    }
    if (!characters.some((c) => c.id === currentCharacterId)) {
      setCurrentCharacterId(characters[0]!.id)
    }
  }, [characters, currentCharacterId])

  const currentCharacter = useMemo(
    () => characters.find((c) => c.id === currentCharacterId) ?? characters[0] ?? FALLBACK_CHARACTER,
    [characters, currentCharacterId],
  )
  const currentArchive = allArchives[currentCharacter.id] ?? createDefaultArchive(currentCharacter)

  const updateCharacter = useCallback((id: string, patch: Partial<Omit<CharacterInfo, 'id'>>) => {
    setCharacters((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch, id: c.id } : c)))
  }, [])

  const patchArchive = useCallback(
    (characterId: string, updater: (prev: CharacterArchive) => CharacterArchive) => {
      setAllArchives((s) => {
        const baseChar = characters.find((c) => c.id === characterId) ?? FALLBACK_CHARACTER
        const base = s[characterId] ?? createDefaultArchive(baseChar)
        return { ...s, [characterId]: updater(base) }
      })
    },
    [characters],
  )

  /**
   * 剧情等关键写入：先改内存，再异步落 KV。
   * 禁止用「磁盘整表」覆盖 React 内存——互动模式每条气泡都会走这里，
   * 旧实现 setAllArchives(nextStore) 会在手机上整档 JSON 回灌导致白屏闪退。
   */
  const applyArchivePatch = useCallback(
    async (characterId: string, updater: (prev: CharacterArchive) => CharacterArchive) => {
      const chars = charactersRef.current
      const baseChar = chars.find((c) => c.id === characterId) ?? FALLBACK_CHARACTER
      const memBase = archivesRef.current[characterId] ?? createDefaultArchive(baseChar)
      const updatedArchive = updater(memBase)
      const optimistic = { ...archivesRef.current, [characterId]: updatedArchive }
      archivesRef.current = optimistic
      setAllArchives(optimistic)

      try {
        await patchDatingArchiveInKv(characterId, chars, () => {
          // 落盘取最新内存（吸收并发 patch），不要对陈旧 KV 再跑一遍 updater（会重复追加）
          return archivesRef.current[characterId] ?? updatedArchive
        })
      } catch (e) {
        console.warn('[dating] applyArchivePatch persist failed', e)
      }
      return archivesRef.current
    },
    [],
  )

  useEffect(() => {
    if (!datingHydrated) return
    // 联系人尚未就绪时不要把空 store 写回磁盘
    if (!charactersRef.current.length && countPlotsInArchiveStore(allArchives) === 0) return
    const memorySnap = allArchives
    // 互动模式连发会高频改 allArchives；防抖避免每条气泡整档 stringify 卡死 WebView
    const timer = window.setTimeout(() => {
      const seq = ++archivePersistSeqRef.current
      void (async () => {
        try {
          await collectPlotImagesForPersist(
            Object.values(memorySnap).flatMap((a) => a.plots),
          )
          if (seq !== archivePersistSeqRef.current) return
          const archRaw = await personaDb.getPhoneKv(STORAGE_KEY)
          if (seq !== archivePersistSeqRef.current) return
          const kvStore = mergeArchives(charactersRef.current, archRaw)
          const toWrite = mergeArchiveStoreForPersist(kvStore, memorySnap)
          const payload = stripInlinePlotImagesForKvStore(toWrite)
          if (seq !== archivePersistSeqRef.current) return
          await personaDb.setPhoneKv(STORAGE_KEY, payload)
          try {
            localStorage.removeItem(STORAGE_KEY)
          } catch {
            /* ignore */
          }
        } catch {
          /* ignore quota / transient write errors */
        }
      })()
    }, 480)
    return () => window.clearTimeout(timer)
  }, [allArchives, datingHydrated])

  const [branchesLoading, setBranchesLoading] = useState(false)

  const runGeneratePendingBranches = useCallback(
    async (characterId: string, char: CharacterInfo, arch: CharacterArchive) => {
      if (!arch.branchEnabled) {
        patchArchive(characterId, (p) => ({ ...p, pendingBranches: [] }))
        return
      }
      const lastAi = [...arch.plots].reverse().find((p) => p.type === 'ai')
      if (!lastAi) {
        patchArchive(characterId, (p) => ({ ...p, pendingBranches: [] }))
        return
      }
      const tail = formatRecentPlotsForPrompt(arch.plots, char.realName, DATING_AI_BRANCH_TAIL_MAX, {
        currentLens: datingNarrativeLensFromArchiveFlags({
          godPerspective: arch.godPerspective,
          mainCharacterOffstage: !!arch.mainCharacterOffstage,
        }),
      })
      setBranchesLoading(true)
      try {
        const memCtx = await resolveDatingMemorySessionContext(characterId)
        const playerIdentity = await loadPlayerIdentityForDating(
          characterId,
          memCtx.sessionPlayerIdentityId,
        )
        const list = await generateDatingBranchesAi({
          character: char,
          latestAiPlotBody: lastAi.content,
          tailContext: tail,
          godPerspective: arch.godPerspective,
          mainCharacterOffstage: !!arch.mainCharacterOffstage,
          apiConfig,
          playerIdentityCardName:
            playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || null,
        })
        patchArchive(characterId, (p) => ({ ...p, pendingBranches: list }))
      } catch (e) {
        window.alert(formatApiClientError(e, '分支生成失败，请稍后重试。'))
        patchArchive(characterId, (p) => ({ ...p, pendingBranches: [] }))
      } finally {
        setBranchesLoading(false)
      }
    },
    [apiConfig, patchArchive],
  )

  const enqueueRegenerateBranches = useCallback(
    (characterId: string) => {
      const arch = archivesRef.current[characterId]
      const char = characters.find((c) => c.id === characterId)
      if (!arch || !char) return
      void runGeneratePendingBranches(characterId, char, arch)
    },
    [characters, runGeneratePendingBranches],
  )

  const getOnlineMemoryContext = useCallback(
    async (
      characterId: string,
      relevance?: {
        userText?: string
        plotTail?: string
        /** 与本轮 generateDatingAi 使用的玩家身份一致，用于拼私聊 storage 键 */
        sessionPlayerIdentityId?: string | null
        /**
         * 重新生成 / 发送前传入：与本轮 plot 列表同源，避免 KV 异步或待重写旧稿进入注入块。
         */
        offlineUnsummarizedPlotSnapshot?: DatingPlotSnapshotItem[]
        /** 上下文 token 预算 → 群聊等段汉字软上限 */
        maxContextTokens?: number
        plotContextInjectMode?: DatingPlotContextInjectMode
        plotSummaryInjectRounds?: number
      },
    ): Promise<{
      recentMessages: string
      longTermMemory: string
      unsummarizedPrivateBlock: string
      unsummarizedGroupBlock: string
      unsummarizedOfflineBlock: string
      storyTimelineBlock: string
      conversationKey: string
      onlineInjectScope?: DatingOnlineInjectScopeMeta
      storyCalendarAnchor?: string
      storyNowLabel?: string
    }> => {
      const cid = characterId.trim()
      const ctxBudgets = datingContextCharBudgetsFromTokens(
        Number(relevance?.maxContextTokens ?? DATING_AI_DEFAULT_CONTEXT_TOKENS),
      )
      const { chRow, sessionPid, conversationKey: convKey, wechatAccountId } =
        await resolveDatingWeChatConversationScope(cid, relevance?.sessionPlayerIdentityId)

      const offlinePlotSnap = relevance?.offlineUnsummarizedPlotSnapshot ?? []
      const lastOfflineAiPlotTs = resolveLastOfflineAiPlotTimestampMs(offlinePlotSnap)
      const offlineLastCalendarAnchor = resolveStoryCalendarAnchorFromPlots(offlinePlotSnap)

      // 线上时钟可能已推进但剧情轴未点保存：线下生成前先同步，避免「现在」卡在线下末条
      let liveTimeMs = Date.now()
      try {
        const timeRow = await personaDb.getCharacterTimeSettings(cid)
        if (timeRow?.config) {
          liveTimeMs = resolveWeChatCurrentTimeMs(normalizeWeChatTimeConfig(timeRow.config))
        }
      } catch {
        /* ignore */
      }
      let syncedStoryLabel = ''
      try {
        const synced = await syncStoryTimelineNowFromOnlineClock({
          characterId: cid,
          liveTimeMs,
        })
        syncedStoryLabel = synced.storyLabel.trim()
      } catch {
        syncedStoryLabel = ''
      }
      let stateStoryLabel = syncedStoryLabel
      if (!stateStoryLabel) {
        try {
          const st = await personaDb.getStoryTimelineState(cid)
          stateStoryLabel = composeStoryTimelineCalendarAnchorLabel({
            story_day: st?.currentStoryDay,
            story_time: st?.currentStoryTime,
          }).trim()
        } catch {
          stateStoryLabel = ''
        }
      }
      // 时钟已推进但 sync 未写库（例如未点保存）：仍以流动线上时钟为「现在」，并尽量落盘
      // 若线上仍停在真实墙钟、未对齐剧情日历，禁止把剧情「现在」推到系统时间
      try {
        const timeRow = await personaDb.getCharacterTimeSettings(cid)
        const cfg = timeRow?.config ? normalizeWeChatTimeConfig(timeRow.config) : null
        if (cfg?.mode === 'custom' && timeRow?.timePerceptionEnabled !== false) {
          const liveLabel = composeStoryTimelineCalendarAnchorLabel({
            story_day: formatGregorianStoryDayFromMs(liveTimeMs),
            story_time: formatStoryTimeClockFromMs(liveTimeMs),
          }).trim()
          const liveMsParsed = parseStoryAnchorLabelToMs(liveLabel)
          const stateMsParsed = parseStoryAnchorLabelToMs(stateStoryLabel)
          // 无剧情「现在」时不拿墙钟硬写；有锚点时须已对齐故事日历
          const alignedToStory =
            stateMsParsed != null &&
            isWeChatClockAlignedWithStoryFloor(liveTimeMs, stateMsParsed, 'custom', {
              customBaseTime: cfg.customBaseTime,
            })
          if (
            alignedToStory &&
            liveLabel &&
            liveMsParsed != null &&
            liveMsParsed > stateMsParsed
          ) {
            stateStoryLabel = liveLabel
            const prev =
              (await personaDb.getStoryTimelineState(cid)) ?? createEmptyStoryTimelineState(cid)
            await personaDb.putStoryTimelineState({
              ...prev,
              characterId: cid,
              updatedAt: Date.now(),
              currentStoryDay: formatGregorianStoryDayFromMs(liveTimeMs),
              currentStoryTime: formatStoryTimeClockFromMs(liveTimeMs),
              todos: [],
            })
            try {
              await syncNetworkStoryNowFromPrimary({
                sourceCharacterId: cid,
                storyDay: formatGregorianStoryDayFromMs(liveTimeMs),
                storyTime: formatStoryTimeClockFromMs(liveTimeMs),
                storyNowMs: liveTimeMs,
                syncOnlineClock: true,
              })
            } catch {
              /* ignore */
            }
          }
        }
      } catch {
        /* ignore */
      }
      const pickLaterStoryLabel = (a: string, b: string): string => {
        const aMs = parseStoryAnchorLabelToMs(a)
        const bMs = parseStoryAnchorLabelToMs(b)
        if (aMs != null && bMs != null) return aMs >= bMs ? a : b
        if (aMs != null) return a
        if (bMs != null) return b
        return a || b
      }
      // 自定义线上时钟：即使「未对齐」也作为候选「现在」（用户设的 10/11 应压过错误的 plot 2026-10-08）
      let liveStoryLabel = ''
      try {
        const timeRow = await personaDb.getCharacterTimeSettings(cid)
        const cfg = timeRow?.config ? normalizeWeChatTimeConfig(timeRow.config) : null
        if (cfg?.mode === 'custom' && timeRow?.timePerceptionEnabled !== false) {
          liveStoryLabel = composeStoryTimelineCalendarAnchorLabel({
            story_day: formatGregorianStoryDayFromMs(liveTimeMs),
            story_time: formatStoryTimeClockFromMs(liveTimeMs),
          }).trim()
        }
      } catch {
        liveStoryLabel = ''
      }
      // 手改过的线下摘要行锚点（用户已对齐到 2027，但 plot.timelineDelta 仍可能是 2026）
      let latestRowCalendarLabel = ''
      try {
        const rows = await personaDb.listStoryTimelinePlotRowsByCharacterId(cid)
        for (const r of rows) {
          const label = formatStoryTimelineListTimeLabel(r.rowText ?? '').trim()
          if (label) {
            latestRowCalendarLabel = pickLatestStoryCalendarLabel(latestRowCalendarLabel, label)
          }
        }
      } catch {
        latestRowCalendarLabel = ''
      }
      // 取线上时钟 / 剧情轴 / 手改摘要行 / 线下末条中最晚者，再与末条做年月对齐
      const storyNowLabel =
        mergeOnlineStoryNowWithOfflineFloor(
          pickLatestStoryCalendarLabel(
            stateStoryLabel,
            liveStoryLabel,
            latestRowCalendarLabel,
            offlineLastCalendarAnchor,
          ),
          offlineLastCalendarAnchor,
        ) || pickLaterStoryLabel(stateStoryLabel, offlineLastCalendarAnchor)
      const storyCalendarAnchor = offlineLastCalendarAnchor
      const storyNowMs = parseStoryAnchorLabelToMs(storyNowLabel)

      // 合并后年份/日期已抬升：写回剧情轴「现在」，避免下一轮线上仍停在旧年
      if (storyNowLabel && storyNowLabel !== stateStoryLabel) {
        const dayPart = storyNowLabel.match(/(\d{4}年\d{1,2}月\d{1,2}日)/)?.[1]
        const timePart = storyNowLabel.match(/(\d{1,2}:\d{2})/)?.[1]
        if (dayPart) {
          try {
            const prev =
              (await personaDb.getStoryTimelineState(cid)) ?? createEmptyStoryTimelineState(cid)
            const storyTime =
              timePart && /^\d{1,2}:\d{2}$/.test(timePart)
                ? `${timePart.split(':')[0]!.padStart(2, '0')}:${timePart.split(':')[1]}`
                : prev.currentStoryTime || undefined
            await personaDb.putStoryTimelineState({
              ...prev,
              characterId: cid,
              updatedAt: Date.now(),
              currentStoryDay: dayPart,
              currentStoryTime: storyTime,
              todos: [],
            })
            if (storyNowMs != null) {
              try {
                await syncNetworkStoryNowFromPrimary({
                  sourceCharacterId: cid,
                  storyDay: dayPart,
                  storyTime: storyTime || formatStoryTimeClockFromMs(storyNowMs),
                  storyNowMs,
                  syncOnlineClock: true,
                })
              } catch {
                /* ignore */
              }
            }
          } catch {
            /* ignore */
          }
        }
      }

      let unsummarizedPrivateBlock = ''
      let unsummarizedGroupBlock = ''
      let onlineInjectScope: DatingOnlineInjectScopeMeta | undefined
      const privateCk = convKey && !convKey.startsWith('wxgrp:') ? convKey : ''
      // 与聊天室互通：未总结 + 会话「固定近端 N 轮 / Token」；按故事「现在」拆近端/往事，禁止把跨日更早当成刚刚
      let privateBody = ''
      let privateCount = 0
      let recentPrivateAiRoundsNotes = ''
      try {
        const chatSettings = privateCk
          ? await personaDb.getChatConversationSettings(privateCk)
          : null
        const recentRounds = resolveRecentPrivateInjectEffectiveRounds(chatSettings)
        const recentMaxChars = resolveRecentPrivateInjectEffectiveMaxChars(chatSettings)
        const privateCap = Math.min(
          MEMORY_UNSUMMARIZED_BLOCK_CHAR_CAP,
          Math.max(ctxBudgets.referenceSection, recentMaxChars),
        )
        const split = await formatDatingUnsummarizedPrivateChatSplit({
          conversationKey: privateCk,
          characterId: cid,
          wechatAccountId,
          maxMessages: MEMORY_UNSUMMARIZED_GATHER_MESSAGE_LIMIT,
          maxChars: privateCap,
          storyNowMs,
          lastOfflineAiPlotTs,
        })
        privateBody = [split.nearBlock, split.pastBlock].filter(Boolean).join('\n\n')
        privateCount = split.nearCount + split.pastCount

        if (privateCk && recentRounds > 0) {
          recentPrivateAiRoundsNotes = (
            await buildRecentPrivateChatRoundsWithTimeBlock({
              conversationKey: privateCk,
              retainAiRounds: recentRounds,
              maxChars: recentMaxChars,
              // 故事「现在」跨日过滤：同日较早仍保留，跨日更早不进近端窗
              minStoryCalendarMs: storyNowMs,
              // 墙钟：上一轮线下 AI 之后，避免把数日前「要离开」当近端
              minMessageTimestamp: lastOfflineAiPlotTs,
            })
          ).trim()
          const deduped = dedupeUnsummarizedVsRecentAiRounds({
            unsummarized: privateBody,
            recentAiRounds: recentPrivateAiRoundsNotes,
          })
          privateBody = deduped.unsummarized
          recentPrivateAiRoundsNotes = deduped.recentAiRounds
        }
      } catch (err) {
        console.warn('[dating] private unsummarized inject failed', err)
      }
      if ((privateCount > 0 && privateBody) || recentPrivateAiRoundsNotes) {
        let onlineBounds: { count: number; minTs: number | null; maxTs: number | null } = {
          count: privateCount,
          minTs: null,
          maxTs: null,
        }
        try {
          if (privateCk) {
            onlineBounds = await resolveOnlineMessageTimeBoundsForConversation({
              conversationKey: privateCk,
            })
          }
        } catch {
          /* 仅元数据 */
        }
        onlineInjectScope = {
          minMessageTimestamp: 1,
          lastOfflineAiPlotTs,
          privateMessageCount: onlineBounds.count || privateCount,
          onlineInjectMinTs: onlineBounds.minTs,
          onlineInjectMaxTs: onlineBounds.maxTs,
          storyCalendarAnchor: storyCalendarAnchor || null,
          storyNowLabel: storyNowLabel || null,
        }
        const storySync = buildCrossChannelStoryTimeSyncRule({
          storyCalendarAnchor,
          storyNowLabel,
          hasOnlineInject: true,
        })
        unsummarizedPrivateBlock = [
          storySync,
          privateBody,
          recentPrivateAiRoundsNotes,
          formatDatingOnlineInjectScopeFooter({
            ...onlineInjectScope,
            privateMessageCount: privateCount,
          }),
        ]
          .filter(Boolean)
          .join('\n\n')
      }
      // 群聊未总结：同样不再用上一轮线下墙钟裁掉
      try {
        const anchorGroupId =
          peekPrivateChatGroupAnchorFromDockStaging(cid) ??
          (await personaDb.getPrivateChatAnchorGroupId(cid, sessionPid))
        const grpRaw = await buildNpcGroupChatsUnsummarizedDigestForPrivatePrompt({
          npcCharacterId: cid,
          sessionPlayerIdentityId: sessionPid,
          boundPlayerIdentityId: chRow?.playerIdentityId,
          anchorGroupId,
          maxMessagesPerGroup: 60,
          charCap: ctxBudgets.referenceSection,
          includeMessageTimestamps: true,
        })
        const grpBody = stripUnsummarizedBlockFooter(grpRaw)
        const groupLineCount = countUnsummarizedInjectLines(grpBody)
        if (grpBody) {
          unsummarizedGroupBlock =
            `${grpBody}\n${formatDatingGroupOnlineInjectScopeFooter({
              lastOfflineAiPlotTs,
              lineCount: groupLineCount,
            })}`
        }
      } catch {
        unsummarizedGroupBlock = ''
      }

      /** 仅用于长期记忆相关性 haystack，**不**再写入约会正文（避免与「尚未总结」重复） */
      const recent = await personaDb.listWeChatChatMessagesRecentByCharacter({ characterId: cid, limit: 48 })
      const recentHaystack = recent
        .map((m) => `${m.type === 'player' ? '我' : 'TA'}：${String(m.content || '').trim()}`)
        .filter((s) => s.length > 3)
        .join('\n')

      let unsummarizedOfflineBlock = ''
      const offlineSnap = relevance?.offlineUnsummarizedPlotSnapshot
      if (offlineSnap != null) {
        unsummarizedOfflineBlock = await formatOfflineUnsummarizedBlockFromPlotSnapshots(
          offlineSnap,
          chRow?.name?.trim() || chRow?.wechatNickname?.trim() || null,
        )
      } else {
        try {
          unsummarizedOfflineBlock = await buildUnsummarizedOfflineDatingText(
            cid,
            chRow?.name?.trim() || chRow?.wechatNickname?.trim() || null,
          )
        } catch {
          unsummarizedOfflineBlock = ''
        }
      }

      let storyTimelineBlock = ''
      const plotTailRaw = String(relevance?.plotTail ?? '').trim()
      const plotTailScene =
        plotTailRaw.length > 480 ? plotTailRaw.slice(-Math.min(960, plotTailRaw.length)) : plotTailRaw
      const recallQueryUserText = buildMemoryRelevanceHaystack([relevance?.userText])
      const recallQueryFocus = buildMemoryRelevanceHaystack([relevance?.userText, plotTailScene])
      const hay = buildMemoryRelevanceHaystack([
        relevance?.userText,
        relevance?.plotTail,
        unsummarizedPrivateBlock,
        unsummarizedGroupBlock,
        unsummarizedOfflineBlock.slice(0, 4000),
        recentHaystack,
      ])
      try {
        storyTimelineBlock = (
          await loadStoryTimelinePromptBlock(cid, {
            relevanceText: hay,
            recallQueryFocus: recallQueryFocus || undefined,
            recallQueryUserText: recallQueryUserText || undefined,
            // 传入「现在」（可晚于线下末条），勿把更早末条压成当前剧情日
            storyCalendarAnchor: storyNowLabel || storyCalendarAnchor || undefined,
            apiConfig: apiConfig?.apiUrl?.trim() && apiConfig?.apiKey?.trim() ? apiConfig : null,
            conversationKey: convKey || undefined,
            // full_text：近端摘要改由「最近剧情」按最大上下文装填；summary：注入近端 N 轮摘要
            omitRecentSummaryRows:
              normalizeDatingPlotContextInjectMode(relevance?.plotContextInjectMode) === 'full_text',
            recentSummaryRowCount: clampDatingPlotSummaryInjectRounds(
              Number(
                relevance?.plotSummaryInjectRounds ?? DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
              ),
            ),
          })
        ).trim()
      } catch {
        storyTimelineBlock = ''
      }

      const longTermMemoryBase = await formatCharacterMemoriesForPromptInjection(cid, hay, {
        apiConfig: apiConfig?.apiUrl?.trim() && apiConfig?.apiKey?.trim() ? apiConfig : null,
        conversationKey: convKey || undefined,
      })
      let longTermMemory = longTermMemoryBase
      try {
        const coupleBlock = await buildCoupleSpaceMemoryInjection({
          accountId: wechatAccountId,
          characterId: cid,
          queryText: hay,
        })
        if (coupleBlock.trim()) {
          longTermMemory = [longTermMemoryBase, coupleBlock.trim()].filter(Boolean).join('\n\n')
        }
      } catch {
        /* 情侣空间注入失败不阻断 */
      }

      return {
        recentMessages: '',
        longTermMemory,
        unsummarizedPrivateBlock,
        unsummarizedGroupBlock,
        unsummarizedOfflineBlock,
        storyTimelineBlock,
        conversationKey: convKey || '',
        onlineInjectScope,
        storyCalendarAnchor: storyNowLabel || storyCalendarAnchor || undefined,
        storyNowLabel: storyNowLabel || undefined,
      }
    },
    [apiConfig],
  )

  const setMode = useCallback(
    (mode: DateMode) => {
      patchArchive(currentCharacter.id, (p) => ({ ...p, modePreference: mode }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setBranchEnabled = useCallback(
    (enabled: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        branchEnabled: enabled,
        branchContinuationHint: undefined,
        pendingBranches: [],
      }))
      if (enabled) queueMicrotask(() => enqueueRegenerateBranches(charId))
    },
    [currentCharacter.id, enqueueRegenerateBranches, patchArchive],
  )

  const setGodPerspective = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        godPerspective: v,
        // 上帝与抢话提示词互斥：仅本轮生效上锁，不改写用户的抢话偏好；
        // 关闭上帝后若 autoUserReaction 仍为 true，界面与生成会自动恢复抢话。
        ...(v ? { mainCharacterOffstage: false } : {}),
      }))
      if (archivesRef.current[charId]?.branchEnabled) {
        queueMicrotask(() => enqueueRegenerateBranches(charId))
      }
    },
    [currentCharacter.id, enqueueRegenerateBranches, patchArchive],
  )

  const setMainCharacterOffstage = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        mainCharacterOffstage: !!v,
        ...(v ? { godPerspective: false } : {}),
      }))
      if (archivesRef.current[charId]?.branchEnabled) {
        queueMicrotask(() => enqueueRegenerateBranches(charId))
      }
    },
    [currentCharacter.id, enqueueRegenerateBranches, patchArchive],
  )
  const setVnVoiceDisabled = useCallback(
    (disabled: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, vnVoiceDisabled: !!disabled }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setDirectorMode = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, directorMode: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setPlotPaceSettings = useCallback(
    (patch: Partial<DatingPlotPaceSettings>) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        plotPace: normalizeDatingPlotPaceSettings({ ...p.plotPace, ...patch }),
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setAutoUserReaction = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      // 上帝视角开启时禁止抢话
      if (v && archivesRef.current[charId]?.godPerspective) return
      patchArchive(charId, (p) => ({ ...p, autoUserReaction: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setThinkingChainEnabled = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, thinkingChainEnabled: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setPlotSseEnabled = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, plotSseEnabled: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setGenerateParallelOnSend = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, generateParallelOnSend: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setGenerateIfLineOnSend = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, generateIfLineOnSend: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const persistPlotDimensionLengthTarget = useCallback(
    (kind: PlotDimensionKind, chars: number) => {
      const charId = currentCharacter.id
      if (!charId) return
      const n = parsePlotDimensionLengthTarget(chars, 500)
      patchArchive(charId, (p) =>
        kind === 'if'
          ? { ...p, datingIfLengthTargetChars: n }
          : { ...p, datingParallelLengthTargetChars: n },
      )
    },
    [currentCharacter.id, patchArchive],
  )

  const persistIfOutputFormat = useCallback(
    (format: import('./types').PlotDimensionOutputFormat) => {
      const charId = currentCharacter.id
      if (!charId) return
      const next = format === 'html' ? 'html' : 'prose'
      patchArchive(charId, (p) => ({ ...p, datingIfOutputFormat: next }))
    },
    [currentCharacter.id, patchArchive],
  )

  const persistIfInjectOptions = useCallback(
    (opts: DatingIfInjectOptions) => {
      const charId = currentCharacter.id
      if (!charId) return
      const next = normalizeDatingIfInjectOptions(opts)
      patchArchive(charId, (p) => ({ ...p, datingIfInjectOptions: next }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setOfflineDanmakuEnabled = useCallback(
    (enabled: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, offlineDanmakuEnabled: !!enabled }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setDatingLengthTargetChars = useCallback(
    (chars: number) => {
      const charId = currentCharacter.id
      if (!charId) return
      const n = clampDatingLengthTargetChars(Number(chars))
      if (!Number.isFinite(n)) return
      patchArchive(charId, (p) => ({ ...p, datingLengthTargetChars: n }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setDatingMaxContextTokens = useCallback(
    (tokens: number) => {
      const charId = currentCharacter.id
      if (!charId) return
      const n = clampDatingMaxContextTokens(Number(tokens))
      patchArchive(charId, (p) => ({ ...p, datingMaxContextTokens: n }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setDatingPlotContextInjectMode = useCallback(
    (mode: DatingPlotContextInjectMode) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        datingPlotContextInjectMode: normalizeDatingPlotContextInjectMode(mode),
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setDatingPlotSummaryInjectRounds = useCallback(
    (rounds: number) => {
      const charId = currentCharacter.id
      if (!charId) return
      const n = clampDatingPlotSummaryInjectRounds(Number(rounds))
      patchArchive(charId, (p) => ({ ...p, datingPlotSummaryInjectRounds: n }))
    },
    [currentCharacter.id, patchArchive],
  )

  const patchPlotImageSettings = useCallback(
    (patch: {
      plotImageGenEnabled?: boolean
      plotImageCountMin?: number
      plotImageCountMax?: number
    }) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => patchDatingPlotImageSettings(p, patch))
    },
    [currentCharacter.id, patchArchive],
  )

  const patchDatingLanguageSettings = useCallback(
    (patch: DatingLanguageSettingsPatch) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => {
        const cur = normalizeDatingLanguageSettings({
          plotOutputLanguage: p.plotOutputLanguage,
          dialogueLanguage: p.dialogueLanguage,
          innerOsLanguage: p.innerOsLanguage,
          dialogueTranslationSyncEnabled: p.dialogueTranslationSyncEnabled,
          innerOsTranslationSyncEnabled: p.innerOsTranslationSyncEnabled,
          dialogueTranslationLanguage: p.dialogueTranslationLanguage,
        })
        const next = normalizeDatingLanguageSettings({ ...cur, ...patch })
        return {
          ...p,
          plotOutputLanguage: next.plotOutputLanguage,
          dialogueLanguage: next.dialogueLanguage,
          innerOsLanguage: next.innerOsLanguage,
          dialogueTranslationSyncEnabled: next.dialogueTranslationSyncEnabled,
          innerOsTranslationSyncEnabled: next.innerOsTranslationSyncEnabled,
          dialogueTranslationLanguage: next.dialogueTranslationLanguage,
        }
      })
    },
    [currentCharacter.id, patchArchive],
  )

  const patchDatingPlotFontSettings = useCallback(
    (next: DatingPlotFontSettings) => {
      const charId = currentCharacter.id
      if (!charId) return
      const normalized = normalizeDatingPlotFontSettings(next)
      patchArchive(charId, (p) => ({
        ...p,
        plotFonts: normalized,
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const patchStoryAppearance = useCallback(
    (patch: Partial<DatingStoryAppearance>) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        storyAppearance: normalizeDatingStoryAppearance({ ...p.storyAppearance, ...patch }),
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setInteractiveMinBubbles = useCallback(
    (n: number) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        interactiveMinBubbles: clampInteractiveMinBubbles(n),
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setConsolePromptsEnabled = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, consolePromptsEnabled: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setCommentModeEnabled = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, commentModeEnabled: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setPlotArtifactVisualEnabled = useCallback(
    (v: boolean) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({ ...p, plotArtifactVisualEnabled: !!v }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setPlotArtifactVisualPresetId = useCallback(
    (id: string) => {
      const charId = currentCharacter.id
      if (!charId) return
      const next = String(id || '').trim() || 'random'
      patchArchive(charId, (p) => ({ ...p, plotArtifactVisualPresetId: next }))
    },
    [currentCharacter.id, patchArchive],
  )

  const runOfflineDanmakuAfterAi = useCallback(
    async (char: CharacterInfo, arch: CharacterArchive) => {
      if (arch.modePreference === 'vn' || !arch.offlineDanmakuEnabled) return
      try {
        const g = await personaDb.getGlobalSettings()
        const pid = char.id.trim()
        if (!pid) return
        const dmRow = await personaDb.getCharacterDanmakuSettings(pid)
        const eff = resolveEffectiveDanmakuVisuals(g, pid, dmRow)
        if (eff.skipCharacter) return
        const chRow = await personaDb.getCharacter(pid)
        const memCtx = await resolveDatingMemorySessionContext(pid)
        const playerIdentity = await loadPlayerIdentityForDating(
          pid,
          memCtx.sessionPlayerIdentityId,
        )
        const playerDisplayName = playerIdentity?.name?.trim() || '用户'
        let worldBackgroundPrompt = ''
        if (chRow?.worldBackgroundEnabled !== false && chRow?.worldBackgroundId?.trim()) {
          try {
            const wbg = await personaDb.getWorldBackground(chRow.worldBackgroundId.trim())
            worldBackgroundPrompt = formatWorldBackgroundForPrompt(wbg).trim()
          } catch {
            /* ignore */
          }
        }
        const lastPlayer = [...arch.plots].reverse().find((p) => p.type === 'player')
        const plotTail = formatRecentPlotsForPrompt(arch.plots, char.realName, 1600, {
          currentLens: datingNarrativeLensFromArchiveFlags({
            godPerspective: arch.godPerspective,
            mainCharacterOffstage: !!arch.mainCharacterOffstage,
          }),
        })
        const onlineCtx = await getOnlineMemoryContext(pid, {
          userText: lastPlayer?.content,
          plotTail,
          sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
          offlineUnsummarizedPlotSnapshot: plotItemsToSnapshots(arch.plots),
          maxContextTokens: arch.datingMaxContextTokens,
          plotContextInjectMode: arch.datingPlotContextInjectMode,
          plotSummaryInjectRounds: arch.datingPlotSummaryInjectRounds,
        })
        const offlineDatingPlotsContext = await loadOfflineDatingPlotsPromptBlock(pid, char.realName)
        const transcript = plotsToDanmakuTranscript(arch.plots, char.realName)
        const lines = await requestWeChatDanmakuVarietyShow({
          apiConfig: danmakuApiConfig,
          character: chRow,
          playerIdentity,
          playerDisplayName,
          transcript,
          promptMode: 'persona',
          useMemory: eff.useMemory,
          generateCount: eff.generateCount,
          customRulesPrompt: eff.customPrompt.trim() || undefined,
          longTermMemoryNotes: onlineCtx.longTermMemory,
          worldBackgroundPrompt: worldBackgroundPrompt || undefined,
          offlineDatingPlotsContext,
          unsummarizedPrivateNotes: onlineCtx.unsummarizedPrivateBlock,
          unsummarizedGroupNotes: onlineCtx.unsummarizedGroupBlock,
          chatMemberIds: [pid],
          globalWechatPlate: 'offline_plot',
        })
        emitDatingOfflineDanmakuLines(lines)
      } catch {
        /* ignore */
      }
    },
    [danmakuApiConfig, getOnlineMemoryContext],
  )

  const sendPlayerInput = useCallback(
    async (text: string, perspective: NarrativePerspective = 'second', genOptions?: NarrativeGenOptions) => {
      const msg = text.trim()
      const charId = currentCharacter.id
      if (!msg || !charId || isDatingPlotGenerating(charId)) return false
      const char = currentCharacter
      const archiveSnap = currentArchive
      /** 须优先读 genOptions：VN 分支在同一次点击里会先 stage 再 send，React 尚未提交时 archive 里的 hint 仍为旧值。 */
      const hint =
        (genOptions?.branchContinuationHint ?? '').trim() || (archiveSnap.branchContinuationHint ?? '').trim() || undefined
      const playerPlotTs = Date.now()
      const mergedGenPreview: NarrativeGenOptions = { ...(genOptions ?? {}) }
      if (
        mergedGenPreview.lengthTargetChars == null &&
        typeof archiveSnap.datingLengthTargetChars === 'number' &&
        Number.isFinite(archiveSnap.datingLengthTargetChars)
      ) {
        mergedGenPreview.lengthTargetChars = archiveSnap.datingLengthTargetChars
      }
      if (mergedGenPreview.plotArtifactVisualEnabled == null) {
        mergedGenPreview.plotArtifactVisualEnabled = archiveSnap.plotArtifactVisualEnabled === true
      }
      if (mergedGenPreview.plotArtifactVisualPresetId == null) {
        mergedGenPreview.plotArtifactVisualPresetId =
          archiveSnap.plotArtifactVisualPresetId?.trim() || 'random'
      }
      if (mergedGenPreview.commentModeEnabled == null) {
        mergedGenPreview.commentModeEnabled = archiveSnap.commentModeEnabled === true
      }
      if (mergedGenPreview.directorMode == null) {
        mergedGenPreview.directorMode = !!archiveSnap.directorMode
      }
      if (mergedGenPreview.autoUserReaction == null) {
        mergedGenPreview.autoUserReaction = !!archiveSnap.autoUserReaction
      }
      if (mergedGenPreview.generateParallelOnSend == null) {
        mergedGenPreview.generateParallelOnSend = !!archiveSnap.generateParallelOnSend
      }
      if (mergedGenPreview.generateIfLineOnSend == null) {
        mergedGenPreview.generateIfLineOnSend = !!archiveSnap.generateIfLineOnSend
      }
      if (mergedGenPreview.thinkingChainEnabled == null) {
        mergedGenPreview.thinkingChainEnabled = archiveSnap.thinkingChainEnabled !== false
      }
      if (mergedGenPreview.plotSseEnabled == null) {
        mergedGenPreview.plotSseEnabled = isDatingPlotSseEnabled(archiveSnap.plotSseEnabled)
      }
      if (mergedGenPreview.maxContextTokens == null) {
        mergedGenPreview.maxContextTokens = clampDatingMaxContextTokens(
          archiveSnap.datingMaxContextTokens ?? DATING_AI_DEFAULT_CONTEXT_TOKENS,
        )
      }
      if (mergedGenPreview.plotContextInjectMode == null) {
        mergedGenPreview.plotContextInjectMode = normalizeDatingPlotContextInjectMode(
          archiveSnap.datingPlotContextInjectMode,
        )
      }
      if (mergedGenPreview.plotSummaryInjectRounds == null) {
        mergedGenPreview.plotSummaryInjectRounds = clampDatingPlotSummaryInjectRounds(
          Number(
            archiveSnap.datingPlotSummaryInjectRounds ?? DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
          ),
        )
      }
      const activeControlTags = buildDatingPlayerControlTags({
        perspective,
        lengthTargetChars:
          typeof mergedGenPreview.lengthTargetChars === 'number' &&
          Number.isFinite(mergedGenPreview.lengthTargetChars)
            ? mergedGenPreview.lengthTargetChars
            : archiveSnap.datingLengthTargetChars ?? 500,
        godPerspective: !!archiveSnap.godPerspective,
        mainCharacterOffstage: !!archiveSnap.mainCharacterOffstage,
        directorMode: !!mergedGenPreview.directorMode,
        autoUserReaction: !!archiveSnap.godPerspective ? false : !!mergedGenPreview.autoUserReaction,
        generateParallelOnSend: !!mergedGenPreview.generateParallelOnSend,
        generateIfLineOnSend: !!mergedGenPreview.generateIfLineOnSend,
        commentModeEnabled: mergedGenPreview.commentModeEnabled === true,
        plotArtifactVisualEnabled: mergedGenPreview.plotArtifactVisualEnabled === true,
        thinkingChainEnabled: mergedGenPreview.thinkingChainEnabled !== false,
        plotSseEnabled: isDatingPlotSseEnabled(mergedGenPreview.plotSseEnabled),
        consolePromptsEnabled: mergedGenPreview.consolePromptsEnabled !== false,
        offlineDanmakuEnabled: !!archiveSnap.offlineDanmakuEnabled,
      })
      const p1: PlotItem = {
        id: uid('p'),
        type: 'player',
        content: msg,
        timestamp: playerPlotTs,
        systemRecordedAt: playerPlotTs,
        ...(activeControlTags.length > 0 ? { activeControlTags } : {}),
      }
      const genOpts = {
        godPerspective: archiveSnap.godPerspective,
        mainCharacterOffstage: !!archiveSnap.mainCharacterOffstage,
        perspective,
        isVnMode: archiveSnap.modePreference === 'vn',
        vnVoiceDisabled: !!archiveSnap.vnVoiceDisabled,
        plotOutputLanguage: archiveSnap.plotOutputLanguage,
        dialogueLanguage: archiveSnap.dialogueLanguage,
        innerOsLanguage: archiveSnap.innerOsLanguage,
        dialogueTranslationSyncEnabled: archiveSnap.dialogueTranslationSyncEnabled,
        innerOsTranslationSyncEnabled: archiveSnap.innerOsTranslationSyncEnabled,
        dialogueTranslationLanguage: archiveSnap.dialogueTranslationLanguage,
        translationDedicatedApi: translationDedicatedApiRef.current === true,
      }
      const mergedGen: NarrativeGenOptions | undefined = (() => {
        const o: NarrativeGenOptions = { ...mergedGenPreview }
        if (hint) o.branchContinuationHint = hint
        return Object.keys(o).length ? o : undefined
      })()
      if (typeof mergedGen?.lengthTargetChars === 'number' && Number.isFinite(mergedGen.lengthTargetChars)) {
        const n = clampDatingLengthTargetChars(mergedGen.lengthTargetChars)
        patchArchive(charId, (p) => ({ ...p, datingLengthTargetChars: n }))
      }
      try {
        await applyArchivePatch(charId, (p) => {
          const checkpointIdx = hint ? p.plots.length : null
          return {
            ...p,
            branchContinuationHint: undefined,
            branchNodeHistory:
              checkpointIdx != null ? [...p.branchNodeHistory, checkpointIdx] : p.branchNodeHistory,
            plots: [...p.plots, p1],
          }
        })
      } catch {
        return false
      }
      const plotsForModel = [...archiveSnap.plots, p1]

      beginDatingPlotGeneration(charId)
      beginDatingPlotContentHint(charId)
      // 流式：一发就挂打字机占位，避免记忆准备阶段长时间空白
      if (apiConfig?.streamEnabled === true) {
        beginDatingPlotStreamDraft(charId)
      }
      const plotAbortSignal = getDatingPlotGenerationSignal(charId)
      void (async () => {
        let aiAppended = false
        try {
          const plotTail = formatRecentPlotsForPrompt(plotsForModel, char.realName, 1600, {
            currentLens: datingNarrativeLensFromArchiveFlags({
              godPerspective: archiveSnap.godPerspective,
              mainCharacterOffstage: !!archiveSnap.mainCharacterOffstage,
            }),
          })
          const memCtx = await resolveDatingMemorySessionContext(char.id)
          const playerIdentity = await loadPlayerIdentityForDating(
            char.id,
            memCtx.sessionPlayerIdentityId,
          )
          const [onlineCtx, { datingExtras: turnExtras, memoryGather }] =
            await withDatingPlotPrepareTimeout(
              Promise.all([
                getOnlineMemoryContext(char.id, {
                  userText: msg,
                  plotTail,
                  sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
                  offlineUnsummarizedPlotSnapshot: plotItemsToSnapshots(plotsForModel),
                  maxContextTokens: mergedGen?.maxContextTokens ?? archiveSnap.datingMaxContextTokens,
                  plotContextInjectMode:
                    mergedGen?.plotContextInjectMode ?? archiveSnap.datingPlotContextInjectMode,
                  plotSummaryInjectRounds:
                    mergedGen?.plotSummaryInjectRounds ?? archiveSnap.datingPlotSummaryInjectRounds,
                }),
                buildDatingTurnModelExtras({
                  char,
                  plotsSnapshotForGather: plotItemsToSnapshots(plotsForModel),
                  sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
                  wechatAccountId: memCtx.wechatAccountId,
                  conversationKey: memCtx.conversationKey,
                }),
              ]),
              '记忆准备',
              plotAbortSignal,
            )
          const genStartedAt = Date.now()
          const aiGen = await generateDatingAi(
            char,
            apiConfig,
            plotsForModel,
            char.prompt,
            msg,
            genOpts,
            onlineCtx,
            playerIdentity,
            mergedGen,
            turnExtras,
            plotAbortSignal,
          )
          const generationDurationMs = Math.max(0, Date.now() - genStartedAt)
          const aiTextRaw = aiGen.text
          const plotRawOnly = splitDatingAiResponseAndUnifiedMemoryJson(aiTextRaw).plotRaw
          const parsed = extractAiPlotSections(plotRawOnly)
          // 先从原始回复拆小剧场/评论，避免后续翻译/摘要处理弄丢标记块
          const htmlFromRaw = extractAndStripPlotHtmlVisual(plotRawOnly)
          const htmlFromParsed = extractAndStripPlotHtmlVisual(parsed.content)
          const htmlFromFull = extractAndStripPlotHtmlVisual(aiTextRaw)
          const commentModeOn =
            (mergedGen?.commentModeEnabled ?? archiveSnap.commentModeEnabled) === true
          const plotArtifactOn =
            (mergedGen?.plotArtifactVisualEnabled ?? archiveSnap.plotArtifactVisualEnabled) === true
          const htmlVisualCandidate =
            htmlFromParsed.visual ?? htmlFromRaw.visual ?? htmlFromFull.visual ?? null
          const contentAfterHtml = htmlFromParsed.visual
            ? htmlFromParsed.content
            : htmlFromRaw.visual
              ? extractAndStripPlotHtmlVisual(parsed.content).content
              : htmlFromFull.visual
                ? extractAndStripPlotHtmlVisual(parsed.content).content
                : parsed.content
          const commentExtracted = extractAndStripReaderComments(contentAfterHtml)
          const readerComments = commentModeOn
            ? commentExtracted.comments.length
              ? commentExtracted.comments
              : extractReaderCommentsFromModelOutput([
                  aiTextRaw,
                  plotRawOnly,
                  contentAfterHtml,
                  parsed.content,
                  parsed.logicPass,
                ])
            : []
          const protectedBody = protectReaderCommentAnchors(commentExtracted.content)
          const bodyForTranslate = protectedBody.text
          const plotHtmlVisual = plotArtifactOn ? htmlVisualCandidate ?? undefined : undefined
          const plotTs = Date.now()
          const wbRevertNew = sanitizeWorldBookAfterRevertEntries(aiGen.worldBookAfterRevertEntries)
          // 先落盘原始正文，避免翻译 / 时间轴二次请求把整轮卡死在「生成中」
          const parsedEarly = {
            ...parsed,
            content: protectedBody.restore(bodyForTranslate),
          }
          let aiPlot: PlotItem = {
            id: uid('ai'),
            type: 'ai',
            timestamp: plotTs,
            systemRecordedAt: plotTs,
            generationDurationMs,
            highlightText: char.realName,
            ...(archiveSnap.godPerspective
              ? { narrativeLens: 'god' as const }
              : archiveSnap.mainCharacterOffstage
                ? { narrativeLens: 'side' as const }
                : {}),
            ...aiPlotPersistFields(
              parsedEarly,
              undefined,
              undefined,
              undefined,
              undefined,
              readerComments.length ? readerComments : undefined,
              plotHtmlVisual,
            ),
            worldBookAfterRevertEntries: wbRevertNew.length ? wbRevertNew : undefined,
            observationNotesRevert: aiGen.observationNotesRevert,
            lifeLedgerRevert: sanitizeLifeLedgerPlotRevert(aiGen.lifeLedgerRevert) ?? undefined,
          }
          await applyArchivePatch(charId, (p) => ({
            ...p,
            plots: [...p.plots, aiPlot],
            currentProgress: p.currentProgress + 1,
            lastDateAt: Date.now(),
            pendingBranches: [],
          }))
          clearDatingPlotStreamDraft(charId)
          endDatingPlotContentHint(charId)
          aiAppended = true

          const langNorm = normalizeDatingLanguageSettings({
            plotOutputLanguage: archiveSnap.plotOutputLanguage,
            dialogueLanguage: archiveSnap.dialogueLanguage,
            innerOsLanguage: archiveSnap.innerOsLanguage,
            dialogueTranslationSyncEnabled: archiveSnap.dialogueTranslationSyncEnabled,
            innerOsTranslationSyncEnabled: archiveSnap.innerOsTranslationSyncEnabled,
            dialogueTranslationLanguage: archiveSnap.dialogueTranslationLanguage,
          })
          const playerDisplayForTr =
            playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户'
          const relationHintTr = inferDatingRelationHintForTranslation({
            characterName: char.realName,
            playerName: playerDisplayForTr,
            characterPrompt: char.prompt,
            characterIdentity: (char.identityTags ?? []).join('、'),
          })
          let finalized: Awaited<ReturnType<typeof finalizeDatingPlotDialogueTranslations>> = {
            content: bodyForTranslate,
          }
          try {
            finalized = await finalizeDatingPlotDialogueTranslations({
              content: bodyForTranslate,
              syncEnabled: langNorm.dialogueTranslationSyncEnabled,
              innerOsSyncEnabled: langNorm.innerOsTranslationSyncEnabled,
              translationLanguage: langNorm.dialogueTranslationLanguage,
              apiConfig: apiConfig as import('../../api/types').ApiConfig | null,
              translationRuntime: translationRuntimeRef.current,
              translationDedicatedApi: translationDedicatedApiRef.current === true,
              speakerName: char.realName,
              listenerName: playerDisplayForTr,
              listenerGender:
                playerIdentity?.gender === 'male' ||
                playerIdentity?.gender === 'female' ||
                playerIdentity?.gender === 'other'
                  ? playerIdentity.gender
                  : null,
              speakerPersonaBrief: [
                char.realName ? `姓名：${char.realName}` : '',
                (char.identityTags ?? []).length ? `标签：${char.identityTags.join('、')}` : '',
                String(char.prompt || '').trim().slice(0, 1100),
              ]
                .filter(Boolean)
                .join('\n'),
              relationHint: relationHintTr,
            })
          } catch (trErr) {
            console.warn('[dating] dialogue translation after early persist failed', trErr)
          }
          const parsedForPersist = {
            ...parsed,
            // 保留【读者讨论位】以便多处穿插；展示层再剥锚点
            content: protectedBody.restore(finalized.content),
          }
          const offlineLastForFloor = resolveStoryCalendarAnchorFromPlotItems(plotsForModel)
          const storyNowForFloor =
            onlineCtx?.storyNowLabel?.trim() ||
            onlineCtx?.onlineInjectScope?.storyNowLabel?.trim() ||
            onlineCtx?.storyCalendarAnchor?.trim() ||
            ''
          const chronologyFloorLabel = resolveDatingPlotChronologyFloorLabel({
            storyNowLabel: storyNowForFloor,
            offlineLastLabel: offlineLastForFloor,
          })
          let timelineSnap: string | undefined
          let timelineDelta: import('../memory/storyTimelineTypes').StoryTimelineSummaryDelta | undefined
          try {
            const tl = await timelinePersistFieldsFromAiTextRaw(aiTextRaw, plotTs, {
              apiConfig,
              plotBody: parsedForPersist.content,
              userText: msg,
              offlineBlock: memoryGather?.offlineBlock,
              characterId: char.id,
              characterRealName: char.realName,
              mainCharacterOffstage: !!archiveSnap.mainCharacterOffstage,
              godPerspective: !!archiveSnap.godPerspective,
              storyCalendarAnchor: chronologyFloorLabel || offlineLastForFloor,
              offlineLastCalendarAnchor: offlineLastForFloor,
              calendarAdvanced: isStoryNowCalendarAfterOfflineLast(storyNowForFloor, offlineLastForFloor),
            })
            timelineSnap = tl.timelineSnap
            timelineDelta = tl.timelineDelta
          } catch (tlErr) {
            console.warn('[dating] timeline persist after early paint failed', tlErr)
          }
          const storyFields = dualNarrativeStoryFieldsFromDelta(timelineDelta)
          const enrichedFields = aiPlotPersistFields(
            parsedForPersist,
            timelineSnap,
            timelineDelta,
            finalized.dialogueTranslations,
            finalized.innerOsTranslations,
            readerComments.length ? readerComments : undefined,
            plotHtmlVisual,
          )
          aiPlot = {
            ...aiPlot,
            ...enrichedFields,
            ...storyFields,
            worldBookAfterRevertEntries: wbRevertNew.length ? wbRevertNew : undefined,
            observationNotesRevert: aiGen.observationNotesRevert,
            lifeLedgerRevert: sanitizeLifeLedgerPlotRevert(aiGen.lifeLedgerRevert) ?? undefined,
          }
          // 评论 / 小剧场与正文隔离：缺块则另开短请求补齐（不计入正文字数）
          if (apiConfig && (commentModeOn || plotArtifactOn)) {
            try {
              const charRowForTheater = await personaDb.getCharacter(char.id).catch(() => null)
              const charGender =
                charRowForTheater?.gender === 'male' ||
                charRowForTheater?.gender === 'female' ||
                charRowForTheater?.gender === 'other'
                  ? charRowForTheater.gender
                  : null
              const playerGender =
                playerIdentity?.gender === 'male' ||
                playerIdentity?.gender === 'female' ||
                playerIdentity?.gender === 'other'
                  ? playerIdentity.gender
                  : null
              aiPlot = await fillDatingPlotExtrasIfNeeded({
                apiConfig,
                plot: aiPlot,
                commentModeEnabled: commentModeOn,
                plotArtifactVisualEnabled: plotArtifactOn,
                plotArtifactVisualPresetId:
                  mergedGen?.plotArtifactVisualPresetId ?? archiveSnap.plotArtifactVisualPresetId,
                characterName: char.realName,
                characterGender: charGender,
                playerName:
                  playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户',
                playerGender,
                plotBody: parsedForPersist.content,
              })
            } catch (e) {
              console.warn('[dating] extras fill after send failed', e)
            }
          }
          const plotsWithAi = [...plotsForModel, aiPlot]
          await applyArchivePatch(charId, (p) => ({
            ...p,
            plots: p.plots.map((x) => (x.id === aiPlot.id ? aiPlot : x)),
          }))
          if (apiConfig && archiveSnap.plotImageGenEnabled) {
            void runDatingPlotImageGenAfterAi({
              apiConfig,
              characterId: charId,
              aiPlotId: aiPlot.id,
              plotBody: parsed.content,
              archive: { ...archiveSnap, plots: plotsWithAi },
              playerIdentity,
              playerIdentityId: playerIdentity?.id ?? memCtx.sessionPlayerIdentityId,
              applyArchivePatch,
            })
          }
          let plotsWithAiFinal = plotsWithAi
          let parallelGeneratedPlotId: string | null = null
          const wantParallelOnSend =
            mergedGen?.generateParallelOnSend ?? archiveSnap.generateParallelOnSend ?? false
          const wantDims =
            wantParallelOnSend ||
            (mergedGen?.generateIfLineOnSend ?? archiveSnap.generateIfLineOnSend)
          if (wantDims) {
            aiPlot = await enrichAiPlotWithOptionalDimensions({
              char,
              archiveSnap,
              aiPlot,
              plotsWithAi,
              anchorBody: parsed.content,
              playerInput: msg,
              mergedGen,
              perspective,
              apiConfig,
              translationRuntime: translationRuntimeRef.current,
              translationDedicatedApi: translationDedicatedApiRef.current === true,
            })
            plotsWithAiFinal = plotsWithAi.map((p) => (p.id === aiPlot.id ? aiPlot : p))
            if (wantParallelOnSend && aiPlot.parallelEvent?.content?.trim()) {
              parallelGeneratedPlotId = aiPlot.id
            }
            await applyArchivePatch(charId, (p) => ({
              ...p,
              plots: p.plots.map((x) => (x.id === aiPlot.id ? aiPlot : x)),
            }))
          }
          if (archiveSnap.branchEnabled) {
            void runGeneratePendingBranches(charId, char, {
              ...archiveSnap,
              plots: plotsWithAiFinal,
            })
          }
          void runOfflineDanmakuAfterAi(char, {
            ...archiveSnap,
            plots: plotsWithAiFinal,
          })
          let linkedNpcNames: string[] = []
          try {
            const memResult = await finalizeDatingMemoryAfterAiReply({
              apiConfig,
              aiTextRaw,
              memoryGather,
              plotsSnapshotAfterAi: plotItemsToSnapshots(plotsWithAiFinal),
              plotsAfterAi: plotsWithAiFinal,
              char,
              memoryTurnAiPlotId: aiPlot.id,
              worldBookInlinePatchApplied: Boolean(wbRevertNew.length),
              worldBookEpilogueJudged: aiGen.worldBookEpilogueJudged === true,
              notifyParallelSummaryForPlotId: parallelGeneratedPlotId,
              userText: msg,
            })
            linkedNpcNames = memResult.linkedNpcNames
            const extraRevert = sanitizeWorldBookAfterRevertEntries(memResult.epilogueRevertEntries)
            if (extraRevert.length) {
              const mergedRevert = mergeWorldBookAfterRevertEntries(
                aiPlot.worldBookAfterRevertEntries,
                extraRevert,
              )
              if (mergedRevert?.length) {
                aiPlot = { ...aiPlot, worldBookAfterRevertEntries: mergedRevert }
                await applyArchivePatch(charId, (p) => ({
                  ...p,
                  plots: p.plots.map((x) =>
                    x.id === aiPlot.id ? { ...x, worldBookAfterRevertEntries: mergedRevert } : x,
                  ),
                }))
              }
            }
          } catch (memErr) {
            console.warn('[dating] memory post failed after plot saved', memErr)
          }
          dispatchDatingPlotGenerationComplete({
            characterId: charId,
            characterName: char.realName,
            linkedNpcNames,
            streamPartialWarning: datingPlotDeliveryWarning(aiGen),
          })
        } catch (e) {
          if (!aiAppended) {
            try {
              await applyArchivePatch(charId, (p) => ({
                ...p,
                plots: p.plots.filter((x) => x.id !== p1.id),
                branchNodeHistory: hint ? p.branchNodeHistory.slice(0, -1) : p.branchNodeHistory,
                branchContinuationHint: hint || p.branchContinuationHint,
              }))
            } catch {
              /* ignore rollback failure */
            }
          }
          dispatchDatingPlotGenerationError({
            characterId: charId,
            characterName: char.realName,
            message: formatApiClientError(e, '剧情生成失败，请稍后重试。'),
          })
        } finally {
          clearDatingPlotStreamDraft(charId)
          endDatingPlotContentHint(charId)
          endDatingPlotGeneration(charId)
        }
      })()

      return true
    },
    [
      apiConfig,
      applyArchivePatch,
      currentArchive,
      currentCharacter,
      getOnlineMemoryContext,
      patchArchive,
      runGeneratePendingBranches,
      runOfflineDanmakuAfterAi,
    ],
  )

  const syncInteractiveTurnPlot = useCallback(
    async (turn: InteractiveTurn): Promise<string | null> => {
      const char = currentCharacter
      const charId = char.id?.trim()
      if (!charId) return null
      if (!turn.bubbles.length && !turn.rawText?.trim()) return null

      const content = formatInteractiveTurnForPlot(turn, char.realName).trim()
      if (!content) return null
      const now = Date.now()
      const bubbles = turn.bubbles
        .map((b) => ({
          id: String(b.id || '').trim() || uid('b'),
          kind: b.kind,
          text: String(b.text ?? '').trim(),
        }))
        .filter((b) => b.text)
      const existingId = String(turn.plotId || '').trim()
      const plotId = existingId || uid(turn.role === 'user' ? 'p' : 'ai')

      const interactivePatch = {
        content,
        timestamp: now,
        systemRecordedAt: now,
        fromInteractive: true as const,
        interactiveBubbles: bubbles,
        ...(turn.role === 'char' ? { highlightText: char.realName } : {}),
      }

      // 互动拍只改内存：由 allArchives 防抖落盘。勿每条气泡走 applyArchivePatch（整档 KV 会卡白屏）
      if (existingId) {
        let found = false
        patchArchive(charId, (p) => ({
          ...p,
          plots: p.plots.map((x) => {
            if (x.id !== existingId) return x
            found = true
            return { ...x, ...interactivePatch }
          }),
          lastDateAt: now,
        }))
        if (found) return existingId
        // plotId 已预挂但库中尚无：按该 id 新建，避免同步空窗期重复成普通卡
      }

      const plot: PlotItem = {
        id: plotId,
        type: turn.role === 'user' ? 'player' : 'ai',
        ...interactivePatch,
      }

      patchArchive(charId, (p) => {
        if (p.plots.some((x) => x.id === plotId)) {
          return {
            ...p,
            plots: p.plots.map((x) => (x.id === plotId ? { ...x, ...interactivePatch } : x)),
            lastDateAt: now,
          }
        }
        return {
          ...p,
          plots: [...p.plots, plot],
          currentProgress: turn.role === 'char' ? p.currentProgress + 1 : p.currentProgress,
          lastDateAt: now,
        }
      })
      return plotId
    },
    [currentCharacter, patchArchive],
  )

  const commitInteractiveSession = useCallback(
    async (turns: InteractiveTurn[]): Promise<boolean> => {
      const char = currentCharacter
      const charId = char.id?.trim()
      if (!charId) return false
      const usable = turns.filter((t) => t.bubbles.length > 0 || !!t.rawText?.trim())
      if (!usable.length) return true

      // 补同步尚未落库的拍（避免只靠收束才进剧情页）
      const syncedTurns: InteractiveTurn[] = []
      for (const t of usable) {
        if (t.plotId?.trim()) {
          syncedTurns.push(t)
          continue
        }
        const plotId = await syncInteractiveTurnPlot(t)
        syncedTurns.push(plotId ? { ...t, plotId } : t)
      }

      // 收束时强制把当前内存档落到 KV（互动拍平时只走内存+防抖）
      try {
        await applyArchivePatch(charId, (p) => p)
      } catch (e) {
        console.warn('[dating] interactive commit persist failed', e)
      }

      const { playerContent, aiContent } = formatInteractiveSessionForPlots(syncedTurns, char.realName)
      const plotsWithAi = archivesRef.current[charId]?.plots ?? []
      const lastAiFromSession = [...syncedTurns]
        .reverse()
        .find((t) => t.role === 'char' && t.plotId?.trim())
      const memoryTurnAiPlotId =
        lastAiFromSession?.plotId?.trim() ||
        [...plotsWithAi].reverse().find((p) => p.type === 'ai')?.id ||
        ''

      try {
        const memCtx = await resolveDatingMemorySessionContext(charId)
        const memoryGather = await gatherUnifiedMemoryInputsForDatingTurn({
          characterId: charId,
          characterRealName: char.realName,
          datingPlotsSnapshot: plotItemsToSnapshots(plotsWithAi),
          sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
          wechatAccountId: memCtx.wechatAccountId,
          conversationKey: memCtx.conversationKey,
        })
        await finalizeDatingMemoryAfterAiReply({
          apiConfig: apiConfig?.apiUrl?.trim() && apiConfig?.apiKey?.trim() ? apiConfig : null,
          aiTextRaw: aiContent,
          memoryGather,
          plotsSnapshotAfterAi: plotItemsToSnapshots(plotsWithAi),
          plotsAfterAi: plotsWithAi,
          char,
          memoryTurnAiPlotId,
          userText: playerContent,
        })
      } catch (e) {
        console.warn('[dating] interactive session memory finalize failed', e)
      }
      return true
    },
    [apiConfig, applyArchivePatch, currentCharacter, syncInteractiveTurnPlot],
  )

  const gatherInteractiveBridgeContext = useCallback(
    async (userText?: string): Promise<DatingInteractiveBridgeContext> => {
      const char = currentCharacter
      const charId = char.id?.trim()
      const empty: DatingInteractiveBridgeContext = {
        longTermMemory: '',
        unsummarizedPrivateBlock: '',
        unsummarizedGroupBlock: '',
        unsummarizedOfflineBlock: '',
        storyTimelineBlock: '',
        storyNowLabel: '',
        storyCalendarAnchor: '',
      }
      if (!charId) return empty
      const arch = archivesRef.current[charId] ?? currentArchive
      const plotTail = formatRecentPlotsForPrompt(arch.plots, char.realName, 1600, {
        currentLens: datingNarrativeLensFromArchiveFlags({
          godPerspective: arch.godPerspective,
          mainCharacterOffstage: !!arch.mainCharacterOffstage,
        }),
      })
      try {
        const memCtx = await resolveDatingMemorySessionContext(charId)
        const onlineCtx = await getOnlineMemoryContext(charId, {
          userText: userText?.trim() || undefined,
          plotTail,
          sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
          offlineUnsummarizedPlotSnapshot: plotItemsToSnapshots(arch.plots),
          maxContextTokens: arch.datingMaxContextTokens,
          plotContextInjectMode: arch.datingPlotContextInjectMode,
          plotSummaryInjectRounds: arch.datingPlotSummaryInjectRounds,
        })
        return {
          longTermMemory: onlineCtx.longTermMemory?.trim() || '',
          unsummarizedPrivateBlock: onlineCtx.unsummarizedPrivateBlock?.trim() || '',
          unsummarizedGroupBlock: onlineCtx.unsummarizedGroupBlock?.trim() || '',
          unsummarizedOfflineBlock: onlineCtx.unsummarizedOfflineBlock?.trim() || '',
          storyTimelineBlock: onlineCtx.storyTimelineBlock?.trim() || '',
          storyNowLabel: onlineCtx.storyNowLabel?.trim() || onlineCtx.storyCalendarAnchor?.trim() || '',
          storyCalendarAnchor: onlineCtx.storyCalendarAnchor?.trim() || '',
        }
      } catch (e) {
        console.warn('[dating] gatherInteractiveBridgeContext failed', e)
        return empty
      }
    },
    [currentArchive, currentCharacter, getOnlineMemoryContext],
  )

  const stageBranchChoice = useCallback(
    (option: BranchOption) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        branchContinuationHint: option.nextPrompt,
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const resetCurrentArchive = useCallback(() => {
    const c = currentCharacter
    if (!c.id) return
    void (async () => {
      // 显式重置：先写空档到 KV，再同步内存（绕过「禁止空 plots 覆盖」保护）
      archivePersistSeqRef.current += 1
      const nextStore = await patchDatingArchiveInKv(c.id, charactersRef.current, () =>
        createDefaultArchive(c),
      )
      setAllArchives(nextStore)
    })()
  }, [currentCharacter])

  const rollbackBranchNode = useCallback(() => {
    if (!currentCharacter.id) return
    const charId = currentCharacter.id
    void (async () => {
      const prevPlots = archivesRef.current[charId]?.plots ?? []
      await applyArchivePatch(charId, (p) => {
        if (!p.branchNodeHistory.length) return p
        const next = [...p.branchNodeHistory]
        const checkpoint = next.pop() ?? p.plots.length
        const trimmed = p.plots.slice(0, Math.max(1, checkpoint))
        return {
          ...p,
          plots: trimmed,
          branchNodeHistory: next,
          pendingBranches: [],
        }
      })
      const plotsAfterRollback = archivesRef.current[charId]?.plots ?? []
      const owners = await resolveDatingPlotLinkedOwnerIds(charId)
      await finalizeDatingPlotListMutationSideEffects({
        perspectiveCharacterId: charId,
        linkedFromCharacterIds: owners,
        prevPlots,
        nextPlots: plotsAfterRollback,
        apiConfig,
      })
      enqueueRegenerateBranches(charId)
    })()
  }, [apiConfig, applyArchivePatch, currentCharacter.id, enqueueRegenerateBranches])

  const vnRollbackLastRound = useCallback(() => {
    const charId = String(currentCharacter.id || '').trim()
    if (!charId || loading) return false
    if (currentArchive.modePreference !== 'vn') return false
    const plots = currentArchive.plots
    if (plots.length < 2) return false
    const last = plots[plots.length - 1]!
    if (last.type !== 'ai') return false
    const prev = plots[plots.length - 2]!
    const nextPlots = prev.type === 'player' ? plots.slice(0, -2) : plots.slice(0, -1)
    if (nextPlots.length < 1) return false
    try {
      sessionStorage.setItem(vnRollbackJumpStorageKey(charId), String(Date.now()))
    } catch {
      /* ignore */
    }
    try {
      localStorage.removeItem(`wechat-dating-vn-progress:${charId}`)
    } catch {
      /* ignore */
    }
    void (async () => {
      const prevPlots = plots
      await applyArchivePatch(charId, (p) => ({
        ...p,
        plots: nextPlots,
        pendingBranches: [],
        branchContinuationHint: undefined,
        currentProgress: Math.max(0, p.currentProgress - 1),
      }))
      const plotsAfterRollback = archivesRef.current[charId]?.plots ?? []
      const owners = await resolveDatingPlotLinkedOwnerIds(charId)
      await finalizeDatingPlotListMutationSideEffects({
        perspectiveCharacterId: charId,
        linkedFromCharacterIds: owners,
        prevPlots,
        nextPlots: plotsAfterRollback,
        apiConfig,
      })
      enqueueRegenerateBranches(charId)
    })()
    return true
  }, [
    apiConfig,
    applyArchivePatch,
    currentArchive.modePreference,
    currentArchive.plots,
    currentCharacter.id,
    enqueueRegenerateBranches,
    loading,
  ])

  const savePlotText = useCallback(() => {
    if (!currentCharacter.id) return ''
    const lines = currentArchive.plots.map((x) => `${x.type === 'player' ? '我' : currentCharacter.realName}：${x.content}`)
    const text = lines.join('\n\n')
    void navigator.clipboard?.writeText(text)
    return text
  }, [currentArchive, currentCharacter])

  const updatePlotItem = useCallback(
    (
      plotId: string,
      patch: Partial<
        Pick<
          PlotItem,
          | 'content'
          | 'logicPass'
          | 'planSummary'
          | 'versions'
          | 'versionLogicPasses'
        | 'versionTimelineSnapshots'
        | 'timelineSnapshot'
        | 'currentVersionIndex'
        | 'parallelEvent'
        | 'ifLine'
        | 'dialogueTranslations'
        | 'innerOsTranslations'
        | 'versionDialogueTranslations'
        | 'versionInnerOsTranslations'
      >
    >,
  ) => {
      const charId = currentCharacter.id
      if (!charId) return
      patchArchive(charId, (p) => ({
        ...p,
        plots: p.plots.map((x) => (x.id === plotId ? { ...x, ...patch } : x)),
      }))
    },
    [currentCharacter.id, patchArchive],
  )

  const setPlotVersionIndex = useCallback(
    (plotId: string, index: number) => {
      const charId = currentCharacter.id
      if (!charId) return
      void (async () => {
        await applyArchivePatch(charId, (p) => ({
          ...p,
          plots: p.plots.map((x) => (x.id === plotId && x.type === 'ai' ? plotWithVersionIndex(x, index) : x)),
        }))
        const nextPlots = archivesRef.current[charId]?.plots ?? []
        try {
          await rebuildStoryTimelineFromDatingPlots(charId, nextPlots, { apiConfig })
        } catch (e) {
          console.warn('[dating] story timeline rebuild on version switch failed', e)
        }
      })()
    },
    [apiConfig, applyArchivePatch, currentCharacter.id],
  )

  const deletePlotItem = useCallback(
    (plotId: string) => {
      const charId = currentCharacter.id
      if (!charId) return
      void (async () => {
        const prevPlots = archivesRef.current[charId]?.plots ?? []
        await applyArchivePatch(charId, (p) => ({
          ...p,
          plots: p.plots.filter((x) => x.id !== plotId),
          pendingBranches: [],
        }))
        const nextPlots = archivesRef.current[charId]?.plots ?? []
        const owners = await resolveDatingPlotLinkedOwnerIds(charId)
        await finalizeDatingPlotListMutationSideEffects({
          perspectiveCharacterId: charId,
          linkedFromCharacterIds: owners,
          prevPlots,
          nextPlots,
          apiConfig,
        })
        enqueueRegenerateBranches(charId)
      })()
    },
    [apiConfig, applyArchivePatch, currentCharacter.id, enqueueRegenerateBranches],
  )

  const updatePlotStoryTime = useCallback(
    async (
      plotId: string,
      fields: import('../memory/dualNarrativeTime').DualNarrativeStoryFields,
    ): Promise<{ ok: true } | { ok: false; reason: string }> => {
      const charId = currentCharacter.id
      if (!charId) return { ok: false, reason: '角色未就绪' }
      const archive = archivesRef.current[charId]
      const plot = archive?.plots.find((p) => p.id === plotId)
      if (!plot || plot.type !== 'ai' || !archive) {
        return { ok: false, reason: '未找到可编辑的剧情' }
      }
      const result = await persistPlotStoryTimeEdit({
        characterId: charId,
        plot,
        fields,
        apiConfig,
        nextPlots: archive.plots,
      })
      if (!result.ok) return result
      await applyArchivePatch(charId, (p) => ({
        ...p,
        plots: p.plots.map((x) => (x.id === plotId ? result.plot : x)),
      }))
      return { ok: true }
    },
    [apiConfig, applyArchivePatch, currentCharacter.id],
  )

  const backfillPlotTranslations = useCallback(
    async (plotId: string) => {
      const charId = currentCharacter.id
      if (!charId) return
      const archive = archivesRef.current[charId]
      const plot = archive?.plots.find((p) => p.id === plotId)
      if (!plot || plot.type !== 'ai' || !archive) return

      const langNorm = normalizeDatingLanguageSettings({
        plotOutputLanguage: archive.plotOutputLanguage,
        dialogueLanguage: archive.dialogueLanguage,
        innerOsLanguage: archive.innerOsLanguage,
        dialogueTranslationSyncEnabled: archive.dialogueTranslationSyncEnabled,
        innerOsTranslationSyncEnabled: archive.innerOsTranslationSyncEnabled,
        dialogueTranslationLanguage: archive.dialogueTranslationLanguage,
      })
      if (!langNorm.dialogueTranslationSyncEnabled && !langNorm.innerOsTranslationSyncEnabled) {
        throw new Error('请先在约会「语言」里开启「同步翻译对白 / 内心 OS」')
      }

      const body = getAiPlotVersionSlices(plot).body
      const memCtx = await resolveDatingMemorySessionContext(charId)
      const playerIdentity = await loadPlayerIdentityForDating(charId, memCtx.sessionPlayerIdentityId)
      const playerDisplayForTr =
        playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户'
      const char = charactersRef.current.find((c) => c.id === charId) ?? currentCharacter
      const relationHintTr = inferDatingRelationHintForTranslation({
        characterName: char.realName,
        playerName: playerDisplayForTr,
        characterPrompt: char.prompt,
        characterIdentity: (char.identityTags ?? []).join('、'),
      })
      const finalized = await finalizeDatingPlotDialogueTranslations({
        content: body,
        syncEnabled: langNorm.dialogueTranslationSyncEnabled,
        innerOsSyncEnabled: langNorm.innerOsTranslationSyncEnabled,
        translationLanguage: langNorm.dialogueTranslationLanguage,
        apiConfig: apiConfig as import('../../api/types').ApiConfig | null,
        translationRuntime: translationRuntimeRef.current,
        translationDedicatedApi: translationDedicatedApiRef.current === true,
        speakerName: char.realName,
        listenerName: playerDisplayForTr,
        listenerGender:
          playerIdentity?.gender === 'male' ||
          playerIdentity?.gender === 'female' ||
          playerIdentity?.gender === 'other'
            ? playerIdentity.gender
            : null,
        speakerPersonaBrief: [
          char.realName ? `姓名：${char.realName}` : '',
          (char.identityTags ?? []).length ? `标签：${char.identityTags.join('、')}` : '',
          String(char.prompt || '').trim().slice(0, 1100),
        ]
          .filter(Boolean)
          .join('\n'),
        relationHint: relationHintTr,
      })

      await applyArchivePatch(charId, (p) => ({
        ...p,
        plots: p.plots.map((x) =>
          x.id === plotId && x.type === 'ai'
            ? plotWithCurrentVersionTranslations(
                x,
                finalized.dialogueTranslations,
                finalized.innerOsTranslations,
                finalized.content,
              )
            : x,
        ),
      }))
    },
    [apiConfig, applyArchivePatch, currentCharacter],
  )

  const saveEditedPlotBody = useCallback(
    async (
      plotId: string,
      draftBody: string,
    ): Promise<{ ok: true } | { ok: false; reason: string }> => {
      const charId = currentCharacter.id
      if (!charId) return { ok: false, reason: '未选择角色' }
      const next = String(draftBody ?? '').trimEnd()
      if (!next.trim()) return { ok: false, reason: '内容不能为空' }
      const archive = archivesRef.current[charId]
      const plot = archive?.plots.find((p) => p.id === plotId)
      if (!plot) return { ok: false, reason: '未找到可编辑的剧情' }

      await applyArchivePatch(charId, (p) => ({
        ...p,
        plots: p.plots.map((x) => {
          if (x.id !== plotId) return x
          const edited = plotWithEditedCurrentVersion(x, next)
          if (!edited.fromInteractive) return edited
          return {
            ...edited,
            interactiveBubbles: contentToInteractiveBubbles(next),
          }
        }),
      }))

      if (plot.type === 'ai') {
        try {
          await backfillPlotTranslations(plotId)
        } catch {
          /* 未开同步翻译或补译失败时仍保留正文编辑 */
        }
      }
      return { ok: true }
    },
    [applyArchivePatch, backfillPlotTranslations, currentCharacter.id],
  )

  const regenerateAiPlot = useCallback(
    async (
      plotId: string,
      perspective: NarrativePerspective = 'second',
      genOptions?: NarrativeGenOptions,
      bias?: string,
    ) => {
      if (!currentCharacter.id || regeneratingPlotId || isDatingPlotGenerating(currentCharacter.id)) return
      const charId = currentCharacter.id
      const char = currentCharacter
      const archive = currentArchive
      const idx = archive.plots.findIndex((p) => p.id === plotId)
      if (idx < 0 || archive.plots[idx]!.type !== 'ai') return

      setRegeneratingPlotId(plotId)
      beginDatingPlotGeneration(charId)
      beginDatingPlotContentHint(charId)
      if (apiConfig?.streamEnabled === true) {
        beginDatingPlotStreamDraft(charId, plotId)
      }
      const plotAbortSignal = getDatingPlotGenerationSignal(charId)
      void (async () => {
      try {
        const before = archive.plots.slice(0, idx)
        const prev = before[before.length - 1]
        const userMsg = prev?.type === 'player' ? prev.content : undefined
        const systemPromptField = userMsg
          ? char.prompt
          : `${char.realName}的线下剧情开场（请重写本段 AI：勿复读旧稿，保持人设与硬性输出格式含 <thinking>）`
        const plotTail = formatRecentPlotsForPrompt(before, char.realName, 1600, {
          currentLens: datingNarrativeLensFromArchiveFlags({
            godPerspective: archive.godPerspective,
            mainCharacterOffstage: !!archive.mainCharacterOffstage,
          }),
        })
        const memCtx = await resolveDatingMemorySessionContext(char.id)
        const playerIdentity = await loadPlayerIdentityForDating(
          char.id,
          memCtx.sessionPlayerIdentityId,
        )
        if (typeof genOptions?.lengthTargetChars === 'number' && Number.isFinite(genOptions.lengthTargetChars)) {
          const n = clampDatingLengthTargetChars(genOptions.lengthTargetChars)
          patchArchive(charId, (p) => ({ ...p, datingLengthTargetChars: n }))
        }
        const mergedRegenOpts: NarrativeGenOptions | undefined = (() => {
          const o: NarrativeGenOptions = { ...(genOptions ?? {}) }
          if (
            o.lengthTargetChars == null &&
            typeof archive.datingLengthTargetChars === 'number' &&
            Number.isFinite(archive.datingLengthTargetChars)
          ) {
            o.lengthTargetChars = archive.datingLengthTargetChars
          }
          if (o.maxContextTokens == null) {
            o.maxContextTokens = clampDatingMaxContextTokens(
              archive.datingMaxContextTokens ?? DATING_AI_DEFAULT_CONTEXT_TOKENS,
            )
          }
          if (o.plotContextInjectMode == null) {
            o.plotContextInjectMode = normalizeDatingPlotContextInjectMode(
              archive.datingPlotContextInjectMode,
            )
          }
          if (o.plotSummaryInjectRounds == null) {
            o.plotSummaryInjectRounds = clampDatingPlotSummaryInjectRounds(
              Number(
                archive.datingPlotSummaryInjectRounds ?? DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
              ),
            )
          }
          if (o.plotArtifactVisualEnabled == null) {
            o.plotArtifactVisualEnabled = archive.plotArtifactVisualEnabled === true
          }
          if (o.plotArtifactVisualPresetId == null) {
            o.plotArtifactVisualPresetId = archive.plotArtifactVisualPresetId?.trim() || 'random'
          }
          if (o.commentModeEnabled == null) {
            o.commentModeEnabled = archive.commentModeEnabled === true
          }
          return Object.keys(o).length ? o : undefined
        })()
        const genOpts = {
          godPerspective: archive.godPerspective,
          mainCharacterOffstage: !!archive.mainCharacterOffstage,
          perspective,
          isVnMode: archive.modePreference === 'vn',
          vnVoiceDisabled: !!archive.vnVoiceDisabled,
          plotOutputLanguage: archive.plotOutputLanguage,
          dialogueLanguage: archive.dialogueLanguage,
          innerOsLanguage: archive.innerOsLanguage,
          dialogueTranslationSyncEnabled: archive.dialogueTranslationSyncEnabled,
          innerOsTranslationSyncEnabled: archive.innerOsTranslationSyncEnabled,
          dialogueTranslationLanguage: archive.dialogueTranslationLanguage,
          translationDedicatedApi: translationDedicatedApiRef.current === true,
        }
        const plotSlot = archive.plots[idx]!
        const afterPlots = archive.plots.slice(idx + 1)
        /** 重生前：尾声延展 + 剧情时间轴回退到「本段之前」，避免旧稿衍生状态注入提示词 */
        try {
          const chRow = await personaDb.getCharacter(char.id)
          if (chRow) {
            const rebuilt = rebuildWorldBookAfterFromDatingPlotList(chRow, before, [
              plotSlot,
              ...afterPlots,
            ])
            if (rebuilt) {
              await personaDb.upsertCharacter(rebuilt)
            } else {
              const wbRevertForRegen = sanitizeWorldBookAfterRevertEntries(
                plotSlot.worldBookAfterRevertEntries,
              )
              const fromEntries = wbRevertForRegen.length
                ? applyWorldBookAfterRevertEntries(chRow, wbRevertForRegen)
                : null
              const fromPrev =
                revertWorldBookAfterUsingContentPrevious(fromEntries ?? chRow) ?? fromEntries
              if (fromPrev) await personaDb.upsertCharacter(fromPrev)
            }
          }
        } catch {
          /* 恢复失败则仍用当前人设尝试生成 */
        }
        try {
          await rebuildStoryTimelineFromDatingPlots(char.id, before, {
            apiConfig,
            forceAlignNowToPlots: true,
          })
        } catch (timelineRevertErr) {
          console.warn('[dating] story timeline revert before regenerate failed', timelineRevertErr)
        }
        try {
          await rebuildObservationNotesFromDatingPlotList({
            characterId: char.id,
            prevPlots: archive.plots,
            nextPlots: before,
          })
        } catch (obsRevertErr) {
          console.warn('[dating] observation notes revert before regenerate failed', obsRevertErr)
        }
        try {
          await rebuildLifeLedgerFromDatingPlotList({
            characterId: char.id,
            prevPlots: archive.plots,
            nextPlots: before,
          })
        } catch (lifeRevertErr) {
          console.warn('[dating] life ledger revert before regenerate failed', lifeRevertErr)
        }
        await clearOfflinePlotContextVectorsForCharacter(char.id)
        const [{ datingExtras: turnExtras, memoryGather }, onlineCtx] =
          await withDatingPlotPrepareTimeout(
            Promise.all([
              buildDatingTurnModelExtras({
                char,
                plotsSnapshotForGather: plotItemsToSnapshots(before),
                sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
                wechatAccountId: memCtx.wechatAccountId,
                conversationKey: memCtx.conversationKey,
                regeneratingWorldBookBaseline: true,
                skipMemoryRoundBump: true,
              }),
              getOnlineMemoryContext(char.id, {
                userText: userMsg ?? '',
                plotTail,
                sessionPlayerIdentityId: memCtx.sessionPlayerIdentityId,
                offlineUnsummarizedPlotSnapshot: plotItemsToSnapshots(before),
                maxContextTokens: mergedRegenOpts?.maxContextTokens ?? archive.datingMaxContextTokens,
                plotContextInjectMode:
                  mergedRegenOpts?.plotContextInjectMode ?? archive.datingPlotContextInjectMode,
                plotSummaryInjectRounds:
                  mergedRegenOpts?.plotSummaryInjectRounds ?? archive.datingPlotSummaryInjectRounds,
              }),
            ]),
            '记忆准备',
            plotAbortSignal,
          )
        const genStartedAtRegen = Date.now()
        const aiGenRegen = await generateDatingAi(
          char,
          apiConfig,
          before,
          systemPromptField,
          userMsg,
          genOpts,
          { ...onlineCtx, initialBias: String(bias || '').trim() || undefined },
          playerIdentity,
          mergedRegenOpts,
          { ...turnExtras, streamDraftReplacePlotId: plotId },
          plotAbortSignal,
        )
        const generationDurationMsRegen = Math.max(0, Date.now() - genStartedAtRegen)
        const aiTextRaw = String(aiGenRegen?.text ?? '')
        const plotRawRegen = splitDatingAiResponseAndUnifiedMemoryJson(aiTextRaw).plotRaw
        const parsed = extractAiPlotSections(plotRawRegen)
        const htmlFromRawRegen = extractAndStripPlotHtmlVisual(plotRawRegen)
        const htmlFromParsedRegen = extractAndStripPlotHtmlVisual(parsed.content)
        const htmlFromFullRegen = extractAndStripPlotHtmlVisual(aiTextRaw)
        const commentModeOnRegen =
          (mergedRegenOpts?.commentModeEnabled ?? archive.commentModeEnabled) === true
        const plotArtifactOnRegen =
          (mergedRegenOpts?.plotArtifactVisualEnabled ?? archive.plotArtifactVisualEnabled) === true
        const htmlVisualCandidateRegen =
          htmlFromParsedRegen.visual ?? htmlFromRawRegen.visual ?? htmlFromFullRegen.visual ?? null
        const contentAfterHtmlRegen = htmlFromParsedRegen.visual
          ? htmlFromParsedRegen.content
          : htmlFromRawRegen.visual
            ? extractAndStripPlotHtmlVisual(parsed.content).content
            : htmlFromFullRegen.visual
              ? extractAndStripPlotHtmlVisual(parsed.content).content
              : parsed.content
        const commentExtractedRegen = extractAndStripReaderComments(contentAfterHtmlRegen)
        const readerCommentsRegen = commentModeOnRegen
          ? commentExtractedRegen.comments.length
            ? commentExtractedRegen.comments
            : extractReaderCommentsFromModelOutput([
                aiTextRaw,
                plotRawRegen,
                contentAfterHtmlRegen,
                parsed.content,
                parsed.logicPass,
              ])
          : []
        const protectedBodyRegen = protectReaderCommentAnchors(commentExtractedRegen.content)
        const bodyForTranslateRegen = protectedBodyRegen.text
        const plotHtmlVisualRegen = plotArtifactOnRegen
          ? htmlVisualCandidateRegen ?? undefined
          : undefined
        const plotTsRegen = Date.now()
        const nextRevert = sanitizeWorldBookAfterRevertEntries(aiGenRegen.worldBookAfterRevertEntries)
        // 先替换正文让列表立刻可见，再补翻译 / 时间轴
        const parsedEarlyRegen = {
          ...parsed,
          content: protectedBodyRegen.restore(bodyForTranslateRegen),
        }
        let nextPlot: PlotItem = {
          ...appendAiRegenerateVersion(
            plotSlot,
            parsedEarlyRegen.content,
            parsedEarlyRegen.logicPass || undefined,
            parsedEarlyRegen.planSummary,
            undefined,
            undefined,
            undefined,
            undefined,
            readerCommentsRegen.length ? readerCommentsRegen : undefined,
            plotHtmlVisualRegen,
          ),
          timestamp: plotTsRegen,
          systemRecordedAt: plotTsRegen,
          generationDurationMs: generationDurationMsRegen,
          narrativeLens: archive.godPerspective
            ? 'god'
            : archive.mainCharacterOffstage
              ? 'side'
              : undefined,
          worldBookAfterRevertEntries: nextRevert.length ? nextRevert : undefined,
          observationNotesRevert: aiGenRegen.observationNotesRevert,
          lifeLedgerRevert: sanitizeLifeLedgerPlotRevert(aiGenRegen.lifeLedgerRevert) ?? undefined,
        }
        await applyArchivePatch(charId, (p) => ({
          ...p,
          plots: p.plots.map((x, i) => (i === idx ? nextPlot : x)),
          pendingBranches: [],
        }))
        clearDatingPlotStreamDraft(charId)
        endDatingPlotContentHint(charId)

        const langNormRegen = normalizeDatingLanguageSettings({
          plotOutputLanguage: archive.plotOutputLanguage,
          dialogueLanguage: archive.dialogueLanguage,
          innerOsLanguage: archive.innerOsLanguage,
          dialogueTranslationSyncEnabled: archive.dialogueTranslationSyncEnabled,
          innerOsTranslationSyncEnabled: archive.innerOsTranslationSyncEnabled,
          dialogueTranslationLanguage: archive.dialogueTranslationLanguage,
        })
        let finalizedRegen: Awaited<
          ReturnType<typeof finalizeDatingPlotDialogueTranslations>
        > = {
          content: bodyForTranslateRegen,
        }
        try {
          finalizedRegen = await finalizeDatingPlotDialogueTranslations({
            content: bodyForTranslateRegen,
            syncEnabled: langNormRegen.dialogueTranslationSyncEnabled,
            innerOsSyncEnabled: langNormRegen.innerOsTranslationSyncEnabled,
            translationLanguage: langNormRegen.dialogueTranslationLanguage,
            apiConfig: apiConfig as import('../../api/types').ApiConfig | null,
            translationRuntime: translationRuntimeRef.current,
            translationDedicatedApi: translationDedicatedApiRef.current === true,
            speakerName: char.realName,
            listenerName:
              playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户',
            listenerGender:
              playerIdentity?.gender === 'male' ||
              playerIdentity?.gender === 'female' ||
              playerIdentity?.gender === 'other'
                ? playerIdentity.gender
                : null,
            speakerPersonaBrief: [
              char.realName ? `姓名：${char.realName}` : '',
              (char.identityTags ?? []).length ? `标签：${char.identityTags.join('、')}` : '',
              String(char.prompt || '').trim().slice(0, 1100),
            ]
              .filter(Boolean)
              .join('\n'),
            relationHint: inferDatingRelationHintForTranslation({
              characterName: char.realName,
              playerName:
                playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户',
              characterPrompt: char.prompt,
              characterIdentity: (char.identityTags ?? []).join('、'),
            }),
          })
        } catch (trErr) {
          console.warn('[dating] dialogue translation after regen early persist failed', trErr)
        }
        const parsedRegen = {
          ...parsed,
          content: protectedBodyRegen.restore(finalizedRegen.content),
        }
        const offlineLastForFloorRegen = resolveStoryCalendarAnchorFromPlotItems(before)
        const storyNowForFloorRegen =
          onlineCtx?.storyNowLabel?.trim() ||
          onlineCtx?.onlineInjectScope?.storyNowLabel?.trim() ||
          onlineCtx?.storyCalendarAnchor?.trim() ||
          ''
        const chronologyFloorLabelRegen = resolveDatingPlotChronologyFloorLabel({
          storyNowLabel: storyNowForFloorRegen,
          offlineLastLabel: offlineLastForFloorRegen,
        })
        let timelineSnapRegen: string | undefined
        let timelineDeltaRegen:
          | import('../memory/storyTimelineTypes').StoryTimelineSummaryDelta
          | undefined
        try {
          const tl = await timelinePersistFieldsFromAiTextRaw(aiTextRaw, plotTsRegen, {
            apiConfig,
            plotBody: parsedRegen.content,
            userText: userMsg,
            offlineBlock: memoryGather?.offlineBlock,
            characterId: char.id,
            characterRealName: char.realName,
            mainCharacterOffstage: !!archive.mainCharacterOffstage,
            godPerspective: !!archive.godPerspective,
            storyCalendarAnchor: chronologyFloorLabelRegen || offlineLastForFloorRegen,
            offlineLastCalendarAnchor: offlineLastForFloorRegen,
            calendarAdvanced: isStoryNowCalendarAfterOfflineLast(
              storyNowForFloorRegen,
              offlineLastForFloorRegen,
            ),
          })
          timelineSnapRegen = tl.timelineSnap
          timelineDeltaRegen = tl.timelineDelta
        } catch (tlErr) {
          console.warn('[dating] timeline persist after regen early paint failed', tlErr)
        }
        const regenStory = dualNarrativeStoryFieldsFromDelta(timelineDeltaRegen)
        // 已 early append 过一版：就地补全译文/时间轴，勿再 append（否则会多出一版空壳）
        {
          const vs = [...(nextPlot.versions ?? [nextPlot.content])]
          const lp = [...(nextPlot.versionLogicPasses ?? [])]
          const ts = [...(nextPlot.versionTimelineSnapshots ?? [])]
          const td = [...(nextPlot.versionTimelineDeltas ?? [])]
          const tr = [...(nextPlot.versionDialogueTranslations ?? [])]
          const osTr = [...(nextPlot.versionInnerOsTranslations ?? [])]
          const rc = [...(nextPlot.versionReaderComments ?? [])]
          const hv = [...(nextPlot.versionPlotHtmlVisuals ?? [])]
          const last = Math.max(0, vs.length - 1)
          vs[last] = parsedRegen.content
          while (lp.length <= last) lp.push(undefined)
          while (ts.length <= last) ts.push(undefined)
          while (td.length <= last) td.push(undefined)
          while (tr.length <= last) tr.push(undefined)
          while (osTr.length <= last) osTr.push(undefined)
          while (rc.length <= last) rc.push(undefined)
          while (hv.length <= last) hv.push(undefined)
          lp[last] = parsedRegen.logicPass || undefined
          ts[last] = timelineSnapRegen?.trim() || undefined
          td[last] = timelineDeltaRegen
          tr[last] = finalizedRegen.dialogueTranslations?.length
            ? finalizedRegen.dialogueTranslations
            : undefined
          osTr[last] = finalizedRegen.innerOsTranslations?.length
            ? finalizedRegen.innerOsTranslations
            : undefined
          rc[last] = readerCommentsRegen.length ? readerCommentsRegen : undefined
          hv[last] = plotHtmlVisualRegen
          nextPlot = {
            ...nextPlot,
            content: parsedRegen.content,
            logicPass: parsedRegen.logicPass || undefined,
            planSummary: parsedRegen.planSummary,
            versions: vs,
            versionLogicPasses: lp,
            versionTimelineSnapshots: ts,
            versionTimelineDeltas: td,
            versionDialogueTranslations: tr,
            dialogueTranslations: tr[last],
            versionInnerOsTranslations: osTr,
            innerOsTranslations: osTr[last],
            versionReaderComments: rc,
            readerComments: rc[last],
            versionPlotHtmlVisuals: hv,
            plotHtmlVisual: hv[last],
            timelineSnapshot: ts[last],
            timelineDelta: td[last],
            currentVersionIndex: last,
            timestamp: plotTsRegen,
            systemRecordedAt: plotTsRegen,
            narrativeLens: archive.godPerspective
              ? 'god'
              : archive.mainCharacterOffstage
                ? 'side'
                : undefined,
            ...regenStory,
            worldBookAfterRevertEntries: nextRevert.length ? nextRevert : undefined,
            observationNotesRevert: aiGenRegen.observationNotesRevert,
            lifeLedgerRevert: sanitizeLifeLedgerPlotRevert(aiGenRegen.lifeLedgerRevert) ?? undefined,
          }
        }
        if (apiConfig && (commentModeOnRegen || plotArtifactOnRegen)) {
          try {
            const charRowForTheater = await personaDb.getCharacter(char.id).catch(() => null)
            const charGender =
              charRowForTheater?.gender === 'male' ||
              charRowForTheater?.gender === 'female' ||
              charRowForTheater?.gender === 'other'
                ? charRowForTheater.gender
                : null
            const playerGender =
              playerIdentity?.gender === 'male' ||
              playerIdentity?.gender === 'female' ||
              playerIdentity?.gender === 'other'
                ? playerIdentity.gender
                : null
            nextPlot = await fillDatingPlotExtrasIfNeeded({
              apiConfig,
              plot: nextPlot,
              commentModeEnabled: commentModeOnRegen,
              plotArtifactVisualEnabled: plotArtifactOnRegen,
              plotArtifactVisualPresetId:
                mergedRegenOpts?.plotArtifactVisualPresetId ?? archive.plotArtifactVisualPresetId,
              characterName: char.realName,
              characterGender: charGender,
              playerName:
                playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || '用户',
              playerGender,
              plotBody: parsedRegen.content,
            })
          } catch (e) {
            console.warn('[dating] extras fill after regenerate failed', e)
          }
        }
        await applyArchivePatch(charId, (p) => ({
          ...p,
          plots: p.plots.map((x, i) => (i === idx ? nextPlot : x)),
          pendingBranches: [],
        }))
        const nextPlots = archive.plots.map((x, i) => (i === idx ? nextPlot : x))
        const archAfter: CharacterArchive = { ...archive, plots: nextPlots }
        if (apiConfig && archive.plotImageGenEnabled) {
          void runDatingPlotImageGenAfterAi({
            apiConfig,
            characterId: charId,
            aiPlotId: nextPlot.id,
            plotBody: parsed.content,
            archive: archAfter,
            playerIdentity,
            playerIdentityId: playerIdentity?.id ?? memCtx.sessionPlayerIdentityId,
            applyArchivePatch,
          })
        }
        if (archive.branchEnabled) {
          void runGeneratePendingBranches(charId, char, archAfter)
        }
        void runOfflineDanmakuAfterAi(char, archAfter)
        let linkedNpcNames: string[] = []
        try {
          const memResult = await finalizeDatingMemoryAfterAiReply({
            apiConfig,
            aiTextRaw,
            memoryGather,
            plotsSnapshotAfterAi: plotItemsToSnapshots(nextPlots),
            plotsAfterAi: nextPlots,
            char,
            memoryTurnAiPlotId: plotId,
            skipMemoryRoundBump: true,
            worldBookInlinePatchApplied: Boolean(nextRevert.length),
            worldBookEpilogueJudged: aiGenRegen.worldBookEpilogueJudged === true,
          })
          linkedNpcNames = memResult.linkedNpcNames
          const extraRevert = sanitizeWorldBookAfterRevertEntries(memResult.epilogueRevertEntries)
          if (extraRevert.length) {
            const mergedRevert = mergeWorldBookAfterRevertEntries(
              nextPlot.worldBookAfterRevertEntries,
              extraRevert,
            )
            if (mergedRevert?.length) {
              nextPlot = { ...nextPlot, worldBookAfterRevertEntries: mergedRevert }
              await applyArchivePatch(charId, (p) => ({
                ...p,
                plots: p.plots.map((x, i) =>
                  i === idx ? { ...x, worldBookAfterRevertEntries: mergedRevert } : x,
                ),
              }))
            }
          }
        } catch (memErr) {
          console.warn('[dating] memory post failed after plot saved', memErr)
        }
        dispatchDatingPlotGenerationComplete({
          characterId: charId,
          characterName: char.realName,
          linkedNpcNames,
          streamPartialWarning: datingPlotDeliveryWarning(aiGenRegen),
        })
      } catch (e) {
        dispatchDatingPlotGenerationError({
          characterId: charId,
          characterName: char.realName,
          message: formatApiClientError(e, '重新生成失败，请稍后重试。'),
        })
      } finally {
        clearDatingPlotStreamDraft(charId)
        setRegeneratingPlotId(null)
        endDatingPlotContentHint(charId)
        endDatingPlotGeneration(charId)
      }
      })()
    },
    [
      apiConfig,
      applyArchivePatch,
      currentArchive,
      currentCharacter,
      getOnlineMemoryContext,
      patchArchive,
      regeneratingPlotId,
      runGeneratePendingBranches,
      runOfflineDanmakuAfterAi,
    ],
  )

  const generatePlotDimension = useCallback(
    async (
      plotId: string,
      kind: PlotDimensionKind,
      writingGuide: string,
      lengthTargetChars: number,
      perspective: NarrativePerspective = 'second',
      languages?: import('./types').PlotDimensionLanguageBundle,
      outputFormat?: import('./types').PlotDimensionOutputFormat,
      askContinueAfterTruncate?: import('./datingPlotDimensionAi').DimensionTruncateContinueAsk,
    ) => {
      const charId = currentCharacter.id
      if (!charId) throw new Error('未选择角色')
      const char = currentCharacter
      const archive = currentArchive
      const plotIdx = archive.plots.findIndex((p) => p.id === plotId)
      if (plotIdx < 0 || archive.plots[plotIdx]!.type !== 'ai') {
        throw new Error('仅 AI 剧情卡片可生成平行事件 / IF 线')
      }
      const plot = archive.plots[plotIdx]!
      const anchorBody = resolveDatingPlotDisplayFromItem(plot).displayBody.trim()
      if (!anchorBody) throw new Error('锚点剧情正文为空')
      const before = archive.plots.slice(0, plotIdx + 1)
      const tail = formatRecentPlotsForPrompt(before, char.realName, 2200, {
        currentLens: datingNarrativeLensFromArchiveFlags({
          godPerspective: archive.godPerspective,
          mainCharacterOffstage: !!archive.mainCharacterOffstage,
        }),
      })
      const memCtx = await resolveDatingMemorySessionContext(char.id)
      const playerIdentity = await loadPlayerIdentityForDating(
        char.id,
        memCtx.sessionPlayerIdentityId,
      )
      const playerName =
        playerIdentity?.wechatNickname?.trim() || playerIdentity?.name?.trim() || null
      const listenerGenderForTr =
        playerIdentity?.gender === 'male' ||
        playerIdentity?.gender === 'female' ||
        playerIdentity?.gender === 'other'
          ? playerIdentity.gender
          : null
      const languageSettings = buildDimensionLanguageSettingsFromArchive({
        archive,
        character: char,
        playerName,
        translationDedicatedApi: translationDedicatedApiRef.current === true,
        languageOverride: languages
          ? {
              plotOutputLanguage: languages.plotOutputLanguage,
              dialogueLanguage: languages.dialogueLanguage,
              innerOsLanguage: languages.innerOsLanguage,
            }
          : null,
      })
      const apiCfg =
        apiConfig?.apiUrl?.trim() && apiConfig?.apiKey?.trim() ? apiConfig : null
      const styleTuning = loadDatingStyleTuning(charId)
      const lifeContext = await loadDatingPlotDimensionLifeContext({
        character: char,
        playerIdentity,
      }).catch(() => null)
      const dimStartedAt = Date.now()
      const resolvedFormat: import('./types').PlotDimensionOutputFormat | undefined =
        kind === 'if'
          ? outputFormat === 'html' || outputFormat === 'prose'
            ? outputFormat
            : archive.datingIfOutputFormat === 'html'
              ? 'html'
              : 'prose'
          : undefined
      const dimStreamOn = apiCfg?.streamEnabled === true
      if (dimStreamOn) {
        beginDatingPlotDimensionStreamDraft(charId, plotId, kind)
      }
      const dimOnStreamAccum = dimStreamOn
        ? (accum: { content: string; reasoning: string }) => {
            const content = String(accum.content ?? '')
            const reasoning = String(accum.reasoning ?? '').trim()
            const raw =
              reasoning && !/<thinking\b/i.test(content) && !/<think\b/i.test(content)
                ? `<thinking>\n${reasoning}\n</thinking>\n${content}`
                : content
            updateDatingPlotDimensionStreamDraftRaw(charId, plotId, kind, raw)
          }
        : undefined
      try {
        const rawContent = await generateDatingPlotDimensionAi({
          kind,
          character: char,
          anchorPlotBody: anchorBody,
          tailContext: tail,
          writingGuide,
          lengthTargetChars,
          godPerspective: archive.godPerspective,
          mainCharacterOffstage: !!archive.mainCharacterOffstage,
          perspective,
          apiConfig: apiCfg,
          playerIdentityCardName: playerName,
          outputLanguage: languageSettings.plotOutputLanguage,
          isVnMode: archive.modePreference === 'vn',
          languageSettings,
          stylePrompt: styleTuning.stylePrompt.trim() || undefined,
          referenceSnippet: styleTuning.referenceSnippet.trim() || undefined,
          lifeContext: lifeContext ?? undefined,
          consolePromptsEnabled: archive.consolePromptsEnabled !== false,
          plotSseEnabled: isDatingPlotSseEnabled(archive.plotSseEnabled),
          outputFormat: resolvedFormat,
          askContinueAfterTruncate: askContinueAfterTruncate ?? null,
          onStreamAccum: dimOnStreamAccum,
          ...(kind === 'if'
            ? {
                playerIdentity,
                ifInjectOptions: normalizeDatingIfInjectOptions(archive.datingIfInjectOptions),
              }
            : {}),
        })
        const guideTrim = String(writingGuide ?? '').trim()
        const dimHtml =
          kind === 'if' && resolvedFormat === 'html'
            ? normalizePlotDimensionHtmlContent(rawContent, guideTrim)
            : null
        const parsedDimLen = parsePlotDimensionLengthTarget(lengthTargetChars, 500)
        // HTML 模式未过门闸：仍落库原文，方便点「源码」复制排查（不丢模型输出）
        if (kind === 'if' && resolvedFormat === 'html' && !dimHtml) {
          const draft = String(rawContent || '').trim()
          if (!draft) {
            throw new Error('未得到完整可显示的 HTML（模型未返回正文）。请重试。')
          }
          const rejectReason =
            diagnoseIfHtmlRejectReason(draft) || '输出不是可显示的完整 HTML'
          const rejectedArtifact: PlotDimensionArtifact = {
            content: draft,
            writingGuide: guideTrim,
            outputFormat: 'html',
            lengthTargetChars: parsedDimLen,
            outputLanguage: languageSettings.plotOutputLanguage,
            updatedAt: Date.now(),
            generationDurationMs: Math.max(0, Date.now() - dimStartedAt),
          }
          await applyArchivePatch(charId, (p) => ({
            ...p,
            datingIfLengthTargetChars: parsedDimLen,
            datingIfOutputFormat: 'html',
            plots: p.plots.map((x) => (x.id === plotId ? { ...x, ifLine: rejectedArtifact } : x)),
          }))
          throw new Error(
            `${rejectReason}。已保存源码，请点「源码」复制后发给我；也可缩短引导后重试。`,
          )
        }
        const finalized = dimHtml
          ? { content: dimHtml, dialogueTranslations: undefined, innerOsTranslations: undefined }
          : await finalizeDatingDimensionTranslations({
              content: rawContent,
              languageSettings,
              apiConfig: apiCfg as import('../../api/types').ApiConfig | null,
              translationRuntime: translationRuntimeRef.current,
              speakerName: char.realName,
              listenerName: playerName || '用户',
              listenerGender: listenerGenderForTr,
            })
        const parallelArtifactBase: PlotDimensionArtifact = {
          content: finalized.content,
          writingGuide: guideTrim,
          ...(resolvedFormat ? { outputFormat: resolvedFormat } : {}),
          lengthTargetChars: parsedDimLen,
          outputLanguage: languageSettings.plotOutputLanguage,
          dialogueLanguage: languageSettings.dialogueLanguage ?? undefined,
          innerOsLanguage: languageSettings.innerOsLanguage ?? undefined,
          dialogueTranslations: finalized.dialogueTranslations,
          innerOsTranslations: finalized.innerOsTranslations,
          updatedAt: Date.now(),
          generationDurationMs: Math.max(0, Date.now() - dimStartedAt),
        }
        // 先落库正文，避免时间轴二次请求失败把已生成内容一起丢掉
        const patch =
          kind === 'parallel'
            ? { parallelEvent: parallelArtifactBase }
            : { ifLine: parallelArtifactBase }
        let nextStore = await applyArchivePatch(charId, (p) => ({
          ...p,
          ...(kind === 'if'
            ? {
                datingIfLengthTargetChars: parsedDimLen,
                ...(resolvedFormat ? { datingIfOutputFormat: resolvedFormat } : {}),
              }
            : { datingParallelLengthTargetChars: parsedDimLen }),
          plots: p.plots.map((x) => (x.id === plotId ? { ...x, ...patch } : x)),
        }))
        if (kind === 'parallel') {
          try {
            const timelineDelta = await resolveParallelEventSummaryDelta({
              apiConfig: apiCfg,
              mainCharacterId: charId,
              plot: { ...plot, parallelEvent: parallelArtifactBase },
              anchorPlotBody: anchorBody,
            })
            if (timelineDelta) {
              const withDelta: PlotDimensionArtifact = { ...parallelArtifactBase, timelineDelta }
              nextStore = await applyArchivePatch(charId, (p) => ({
                ...p,
                plots: p.plots.map((x) =>
                  x.id === plotId ? { ...x, parallelEvent: withDelta } : x,
                ),
              }))
            }
            const nextPlots = nextStore[charId]?.plots ?? []
            const rebuild = await rebuildStoryTimelineFromDatingPlots(charId, nextPlots, {
              apiConfig: apiCfg,
            })
            if (rebuild.parallelSummaryPlotIds.includes(plotId)) {
              const plotWithParallel = nextPlots.find((p) => p.id === plotId)
              if (plotWithParallel) {
                await notifyParallelSummaryTableWritten(char.realName, charId, plotWithParallel)
              }
            }
          } catch (e) {
            console.warn('[dating] parallel timeline side-effects failed (正文已保存)', e)
          }
        }
      } finally {
        clearDatingPlotDimensionStreamDraft(charId, plotId, kind)
      }
    },
    [apiConfig, applyArchivePatch, currentArchive, currentCharacter],
  )

  const stopPlotGeneration = useCallback(() => {
    const id = currentCharacterId.trim()
    if (!id) return
    abortDatingPlotGeneration(id)
  }, [currentCharacterId])

  const value: Ctx = {
    characters,
    currentCharacterId: currentCharacter.id || '',
    currentCharacter,
    currentArchive,
    loading,
    setCurrentCharacterId,
    updateCharacter,
    setMode,
    setBranchEnabled,
    setGodPerspective,
    setMainCharacterOffstage,
    setVnVoiceDisabled,
    setDirectorMode,
    setPlotPaceSettings,
    setAutoUserReaction,
    setThinkingChainEnabled,
    setPlotSseEnabled,
    setGenerateParallelOnSend,
    setGenerateIfLineOnSend,
    persistPlotDimensionLengthTarget,
    persistIfOutputFormat,
    persistIfInjectOptions,
    setOfflineDanmakuEnabled,
    setDatingLengthTargetChars,
    setDatingMaxContextTokens,
    setDatingPlotContextInjectMode,
    setDatingPlotSummaryInjectRounds,
    patchPlotImageSettings,
    patchDatingLanguageSettings,
    patchDatingPlotFontSettings,
    patchStoryAppearance,
    setInteractiveMinBubbles,
    setConsolePromptsEnabled,
    setCommentModeEnabled,
    setPlotArtifactVisualEnabled,
    setPlotArtifactVisualPresetId,
    sendPlayerInput,
    commitInteractiveSession,
    syncInteractiveTurnPlot,
    gatherInteractiveBridgeContext,
    stageBranchChoice,
    branchesLoading,
    resetCurrentArchive,
    rollbackBranchNode,
    vnRollbackLastRound,
    savePlotText,
    allArchives,
    regeneratingPlotId,
    updatePlotItem,
    setPlotVersionIndex,
    deletePlotItem,
    updatePlotStoryTime,
    backfillPlotTranslations,
    saveEditedPlotBody,
    regenerateAiPlot,
    stopPlotGeneration,
    generatePlotDimension,
  }

  return <DatingContext.Provider value={value}>{children}</DatingContext.Provider>
}

export function useDating() {
  const ctx = useContext(DatingContext)
  if (!ctx) throw new Error('useDating must be used inside DatingProvider')
  return ctx
}

