import {
  MEET_ENCOUNTER_MEMORY_SUMMARY_SYSTEM,
  UNIFIED_MEET_ONLY_MEMORY_SUMMARY_SYSTEM,
} from '../lumiMeet/meetMemorySummaryPrompt'
import { buildWeChatHomeProfilePromptBlock } from '../lumiMeet/meetUserProfileSnapshot'
import type { MutualFriendChainPayload } from './mutualFriend'
import {
  formatMutualFriendChainConsoleSummary,
  parseMutualFriendChainMarkers,
  stripMutualFriendChainFromBubbles,
} from './mutualFriend'
import type { ApiConfig } from '../api/types'
import { maybeMarkVisionUnsupportedFromError, resolveApiVisionInput } from '../api/apiModelVision'
import type {
  Character,
  CharacterPsyche,
  GroupPsycheArchive,
  GroupChatRow,
  HeartWhisper,
  PlayerIdentity,
  ScheduleCalendarEvent,
  ScheduleEntry,
  ScheduleTable,
  WeChatReplyToMeta,
} from './newFriendsPersona/types'
import {
  estimateScheduleSpanEnd,
  formatScheduleNowPromptBlock,
  resolveCharacterScheduleEntries,
  resolveScheduleClock,
} from './schedule/scheduleEntries'
import { genderLabelZh } from './newFriendsPersona/utils'
import { loadPrivateChatNetworkRelationshipsBlock } from './networkRelationshipsPrompt'
import { buildPrivateChatNetworkNpcPronounBlock } from './privateChatNetworkNpcPronoun'
import { loadPulseCharacterFollowingPromptBlock } from '../lumiPulse/pulseFollowingPrompt'
import { loadUserPulseStatusPromptBlock } from './messagesPulse/userPulseStatusStorage'
import { loadUserMurmursPromptBlock } from './messagesPulse/murmurStorage'
import {
  buildObservationNotesPatchOutputAppendix,
  extractObservationNotesPatchBlock,
  isObservationNotesAutoUpdateEnabled,
  type ObservationNotesFieldPatch,
} from './observationNotes'
import { loadObservationNotesPromptBlock, loadObservationNotesInitialFillFlag } from './observationNotes/promptBlock'
import { needsObservationJudgementFill } from './observationNotes/obsNotesPatch'
import { loadObservationNotes } from './observationNotes/store'
import { loadPairLifePromptContext } from './lifeMutable/load'
import { isLifeLedgerInlineSyncEnabled } from './lifeMutable/inlineSync'
import {
  buildLifeLedgerPatchOutputAppendix,
  extractLifeLedgerPatchBlock,
  type LifeLedgerInlinePatch,
} from './lifeMutable/lifeLedgerPatch'
import {
  buildScheduleCalendarPatchOutputAppendix,
  extractScheduleCalendarPatchBlock,
  formatExistingCalendarEventsHint,
  type ScheduleCalInlineOp,
} from './schedule/scheduleCalendarPatch'
import {
  closePastScheduleCalendarEvents,
  formatScheduleCalendarPromptBlock,
  resolveCalendarAnchor,
} from './schedule/scheduleEntries'
import {
  buildMemorySummaryCharGenderDirective,
  buildMemorySummaryIdentityRosterBlock,
  normalizeMemorySummaryBodyAfterModel,
} from './memory/memorySummaryContentNormalize'
import { normalizeMemoryIdPlaceholderSyntax } from './memory/memoryIdPlaceholderNormalize'
import {
  buildFlatMemorySummaryProseOutputRule,
  parseFlatMemorySummaryProseOutput,
  stripFlatMemorySummaryStorageMarkers,
} from './memory/memorySummaryProseFormat'
import { resolveCharacterCurrentStoryStamp } from './memory/onlineMemorySummaryFormat'
import {
  hasTimelineDeltaContent,
  normalizeStoryTimelineRowKeyword,
  normalizeStoryTimelineRowKeywords,
  normalizeStoryTimelineRowTitle,
  parseStoryTimelineSummaryDelta,
  splitStoryTimelineInjectBody,
  type StoryTimelineSummaryDelta,
} from './memory/storyTimelineTypes'
import {
  STORY_TIMELINE_CALENDAR_AWARENESS_RULES,
  buildStoryTimelineCalendarContextBlock,
} from './memory/storyTimelineCalendarContext'
import {
  looksLikeMemoryJsonSchemaLeak,
  repairMemorySummaryBodyFromModel,
  resolveMemorySummaryContentFromModelRaw,
} from './memory/memorySummarySchemaLeakRepair'
import {
  DATING_UNIFIED_MEMORY_MARKUP_DELIMITER,
  DATING_UNIFIED_MEMORY_JSON_DELIMITER_LEGACY,
  STORY_TIMELINE_SUMMARY_MARKUP_FIELDS,
  UNIFIED_MEMORY_LINKED_MARKUP_RULE,
  looksLikeUnifiedMemoryMarkup,
  parseUnifiedMemoryLinkedMarkup,
  parseTimelineMarkupFromBlock,
  splitDatingAiResponseAndUnifiedMemoryMarkup,
} from './memory/memorySummaryLinkedMarkupFormat'
import { personaDb } from './newFriendsPersona/idb'
import {
  openAiCompatibleChat,
  openAiCompatibleChatAny,
  openAiCompatibleChatLenient,
  type OpenAiCompatibleMessage,
} from './newFriendsPersona/ai'
import { LUMI_ASSISTANT_SYSTEM_PROMPT } from './lumiAssistantPrompt'
import {
  WECHAT_LUMI_ASSISTANT_OUTPUT_APPENDIX,
  WECHAT_DISCORD_STICKER_REACT_APPENDIX,
  buildWechatReplyFormatAppendix,
  buildWechatReplyStyleAppendix,
  buildWechatThinkingChainAppendix,
  WECHAT_FORWARD_HISTORY_FORGER_APPENDIX,
  LUMI_SYSTEM_OVERRIDE_APPENDIX,
  type WechatReplyAppendixOptions,
  type WechatThinkingChainFeatureToggles,
} from './wechatReplyOutputPrompt'
import {
  resolveOnlineReplyStyleAppendix,
  resolveOnlineThinkingChainAppendix,
} from '../thinkingChain/cotAssemble'
import { applyActiveCotRegexForScene } from '../thinkingChain/cotApplyRegex'
import { expandWechatTaggedReplyToPlain } from './wechatTaggedBlocks'
import { getActivePresetForScene } from '../thinkingChain/cotStore'
import { recordLastPromptMaterial } from './lastPromptMaterialStore'
import type { LoreArchiveBuiltinPresetToggles } from '../../worldbook/loreArchiveBuiltinPresets'
import {
  buildWechatReplyOutputLanguageAppendix,
  buildWechatSyncTranslationAppendix,
  buildWechatTurnFormatLockAppendix,
  looksLikeJapaneseBubbleText,
  sanitizeTranslatorAssistantLeakBubble,
  stripJapaneseTrailingLaughMarker,
} from './wechatChatLanguage'
import { buildWechatBlockRelationAppendix } from './wechatBlock'
import { buildWechatInnerOsSyncAppendix } from './wechatInnerOsSync'
import {
  buildOnlineActionNarrationDisabledAppendix,
  buildOnlineActionNarrationOutputAppendix,
  parseOnlineActionNarrationLine,
  parseStoredOnlineActionNarrationCountRange,
  type OnlineActionNarrationCountRange,
} from './onlineActionNarration'
import {
  buildReplyBubbleCountAppendix,
  isReplyBubbleCountEnabled,
  parseStoredReplyBubbleCountRange,
} from './replyBubbleCount'
import { buildWeChatPulseDmScreenshotOutputBlock } from './pulse/pulseDmScreenshotAiDirective'
import { splitRawByForwardHistory } from './chatHistory/parseForwardHistoryXml'
import type { WeChatChatHistoryPayload } from './newFriendsPersona/types'
import { WECHAT_FRIEND_REQUEST_ADJUDICATION_OUTPUT_APPENDIX } from './wechatFriendRequestAdjudicationPrompt'
import {
  WECHAT_ROLEPLAY_SYSTEM_PROMPT,
  buildWeChatSystemPrompt,
  type RelationshipStage,
} from './wechatChatPrompt'
import { PROACTIVE_INITIATION_USER_NUDGE } from './proactivePrivateMessageTypes'

/** 开启思维链时：启用自定义预设则整段替换内置，否则回落内置 */
function resolveWechatThinkingChainAppendix(
  toggles?: LoreArchiveBuiltinPresetToggles | null,
  features?: WechatThinkingChainFeatureToggles | null,
): string {
  return resolveOnlineThinkingChainAppendix() ?? buildWechatThinkingChainAppendix(toggles, features)
}

/** 溯源用：当轮文心「回复提示词」快照字段 */
function onlineUserRoleplayTraceFields(): {
  userRoleplayText?: string
  userRoleplayPresetName?: string
} {
  const userRoleplayText = resolveOnlineReplyStyleAppendix()?.trim() || ''
  const userRoleplayPresetName =
    getActivePresetForScene('online', 'replyStyle')?.name?.trim() || ''
  return {
    ...(userRoleplayText ? { userRoleplayText } : {}),
    ...(userRoleplayPresetName ? { userRoleplayPresetName } : {}),
  }
}

/**
 * 输出附录：自定义回复提示词已接到主壳位（替换 WECHAT_CORE）时，此处只拼格式指令；
 * 未启用自定义时仍拼内置文风 + 格式。沙盒在 buildSystemContent 的 fictionCot，永不由此替换。
 */
function buildWechatStylePlusFormatAppendix(
  toggles?: LoreArchiveBuiltinPresetToggles | null,
  options?: WechatReplyAppendixOptions,
): string {
  const userRoleplay = resolveOnlineReplyStyleAppendix()
  if (userRoleplay) {
    return buildWechatReplyFormatAppendix(options)
  }
  return `${buildWechatReplyStyleAppendix(toggles, options)}\n\n${buildWechatReplyFormatAppendix(options)}`
}

/**
 * Gemini 等网关：`Requests ending with a model turn are not supported`
 * 「继续回复」/空输入催回复时历史常以角色气泡结尾，须补一条 user 占位。
 */
const WECHAT_CONTINUE_WHEN_LAST_IS_ASSISTANT_NUDGE =
  '[系统·继续回复] 用户本回合没有新发消息（可能点了「继续回复」或催回复）。' +
  '历史末尾已是你方气泡：请在其后**接写新的**微信气泡（assistant 侧），不要重答上一轮用户消息，不要复述已出现过的内容。' +
  '禁止替用户发言、禁止模拟用户发消息。对白里「我」指角色、「你」指用户。'

function ensureChatMessagesDoNotEndWithAssistantTurn(
  messages: OpenAiCompatibleMessage[],
  nudge?: string,
): void {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const role = messages[i]?.role
    if (role === 'system') continue
    if (role === 'assistant') {
      messages.push({
        role: 'user',
        content: nudge?.trim() || WECHAT_CONTINUE_WHEN_LAST_IS_ASSISTANT_NUDGE,
      })
    }
    break
  }
}
import { buildStickerCatalogPromptBlock, ensureStickerStoreHydrated } from './stickers/stickerStore'
import { buildWechatClassicEmojiCatalogPromptBlock } from './stickers/wechatClassicEmojiPrompt'
import { collectRecentCharacterStickerRefsFromTranscript } from './stickers/stickerAntiRepeat'
import { buildStickerAntiRepeatPromptBlock } from './stickers/stickerPromptRules'
import {
  buildClassicEmojiBanPromptBlock,
  buildMediaSendFrequencyPromptBlock,
  resolveEffectiveClassicEmojiRoundTriggerPercent,
  resolveStickerCatalogPromptBlockForSession,
} from './wechatMediaSendFrequency'
import { buildCharacterImageGenPromptBlock, expandInlineCharacterImageGenBubbles } from './wechatCharacterImageGen'
import { buildChatContextTailFromTranscript } from './nsfwPoseLibrary/buildWeChatNsfwPoseLibraryPromptBlock'
import { shouldInjectImageGenCompositionLifeFeelCot } from '../../../components/moments/imageGenCompositionLifeFeelCot'
import {
  formatCharacterMediaImagePromptForConsoleLog,
  formatWeChatBubbleForAiConsoleLog,
  sanitizeCharacterMediaImageGenBubbles,
  sanitizeCharacterMediaImageGenBubbleText,
} from '../../../components/moments/characterMediaPromptSanitizer'
import { characterHasAppearanceReference, resolveCharacterImageGenPromptAppearanceHint } from './characterAppearanceImageGen'
import {
  WECHAT_CHARACTER_PROFILE_IMAGE_APPLY_APPENDIX,
  WECHAT_CHARACTER_PROFILE_IMAGE_APPLY_IMAGE_ROUND_HINT,
  buildCharacterSelfProfileVisionParts,
} from './wechatCharacterProfileImageApply'
import {
  resolveVisionImageUrlToDataUrl,
  resolveVisionImageUrlsToDataUrls,
} from './wechatVisionImageResolve'
import {
  WECHAT_CHARACTER_PROFILE_UPDATE_APPENDIX,
} from './wechatCharacterProfileUpdateApply'
import { WECHAT_CHARACTER_MOMENT_PIN_APPENDIX } from './wechatCharacterMomentPinApply'
import { WECHAT_CHARACTER_MOMENT_PUBLISH_APPENDIX } from './wechatCharacterMomentPublishApply'
import { WECHAT_CHARACTER_PRESENCE_MURMUR_APPENDIX } from './wechatCharacterPresenceMurmurApply'
import { WECHAT_CHARACTER_MOMENT_SONG_SHARE_APPENDIX } from './wechatCharacterMomentSongShareApply'
import { WECHAT_INTERNET_MEME_LEXICON_APPENDIX } from './wechatInternetMemeLexicon'
import { WECHAT_MIMIC_USER_SPEAKING_STYLE_APPENDIX } from './wechatMimicUserSpeakingStyle'
import { WECHAT_HEART_WHISPER_SYSTEM_PROMPT } from './wechatHeartWhisperPrompt'
import {
  parseGroupHeartWhisperOutput,
  parseHeartWhisperOutput,
  extractInlineHeartWhisperBlock,
  buildWechatHeartWhisperInlineSyncAppendix,
  type GroupHeartWhisperEntry,
} from './wechatHeartWhisperFormat'
import { WECHAT_CHARACTER_PSYCHE_SYSTEM_PROMPT } from './wechatCharacterPsychePrompt'
import type { CharacterPsychePageSummaries } from './characterPsyche/characterPsycheSummaries'
import {
  applyAffectionDerivedRelationship,
  normalizeCharacterPsycheState,
  type CharacterPsycheState,
} from './characterPsyche/characterPsycheTypes'
import { WECHAT_GROUP_PSYCHE_SYSTEM_PROMPT } from './wechatGroupPsychePrompt'
import { logConsole } from './consoleLogger'
import { buildVoiceCallChannelOverride, buildVoiceCallSystemPrompt } from './voiceCall/voiceCallSystemPrompt'
import { sanitizeVoiceDisplayText } from './voiceCall/voiceCallSegmentUtils'
import { VOICE_CALL_DECISION_SYSTEM_PROMPT } from './voiceCall/callDecisionSystemPrompt'
import { buildMbtiPersonalityBiasNote, isMbtiPersonalityWorldBookName, normalizeMbti } from './mbtiPersonalityWorldBook'
import { formatAnimalArchetypeForCharacterCard } from './newFriendsPersona/animalArchetype'
import type { WorldBookPromptVoice } from './newFriendsPersona/worldBookPronounGuide'
import { formatWorldBookItemLineForPrompt } from './newFriendsPersona/worldBookPronounGuide'
import type { WeChatGroupMultiSpeakerOrderedItem } from './groupChatModelMeta'
import { WECHAT_GROUP_BOT_CHARACTER_ID, WECHAT_GROUP_USER_CHAR_ID } from './wechatConversationKey'
import {
  clampModelMemoryEmotionNeedList,
  clampModelMemorySupplementKeywords,
  clampModelMemoryTriggerCategory,
  clampModelMemoryTriggerPrecise,
} from './memory/memoryTriggerUtils'
import { buildWorldbookContext, buildWorldbookContextByTier } from '../../worldbook/buildWorldbookContext'
import type { GlobalWechatPlate } from '../../worldbook/globalWorldBookTypes'
import { buildWechatReplyRomanceSectionsByTier } from '../../worldbook/loreArchiveBuiltinPresets'
import {
  getLoreArchiveBuiltinPresetPriorityTiersSnapshot,
  getLoreArchiveBuiltinPresetTogglesSnapshot,
  getWorldbookLoreEntriesSnapshot,
} from '../../worldbook/worldbookLoreStore'
import {
  buildWechatHeartWhisperSpeakerSplitDirective,
  buildWechatTranscriptSpeakerAttributionLine,
  buildWechatWorldBookUserPlaceholderDirective,
  expandLinkedMemoryPlaceholders,
  expandSystemPromptPlaceholders,
  resolveCharUserNamesForPrompt,
} from './charUserPlaceholders'
import { expandWorldBookItemUserPlaceholders } from './worldBookUserPlaceholderBindings'
import {
  parseEpiloguePatchesFromSummaryJsonRoot,
} from './newFriendsPersona/worldBookAfterSync'
import {
  buildChatAfterWorldBookDynamicSection,
  buildWorldBookAfterPatchOutputAppendix,
  extractWorldBookAfterPatchBlock,
  hasChatAfterWorldBookItems,
  type WorldBookAfterPatch,
} from './newFriendsPersona/worldBookAfterPatch'
import { resolveTimePromptSection } from './time/wechatTimeUtils'

export { buildWorldbookContext, buildWorldbookContextByTier } from '../../worldbook/buildWorldbookContext'
export type { GlobalWechatPlate } from '../../worldbook/globalWorldBookTypes'

function resolveWorldbookLoreInjection(params: {
  worldbookLoreContext?: string
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
}): string {
  const pre = params.worldbookLoreContext?.trim()
  if (pre) return pre
  const ids = [...new Set((params.chatMemberIds ?? []).map((x) => String(x ?? '').trim()).filter(Boolean))]
  return buildWorldbookContext(ids, getWorldbookLoreEntriesSnapshot(), params.globalWechatPlate)
}

function resolveWorldbookLoreByTier(params: {
  worldbookLoreContext?: string
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
}): Record<1 | 2 | 3, string> {
  const pre = params.worldbookLoreContext?.trim()
  if (pre) {
    // 预拼块视为档2（与旧「同级最高」行为一致）
    return { 1: '', 2: pre, 3: '' }
  }
  const ids = [...new Set((params.chatMemberIds ?? []).map((x) => String(x ?? '').trim()).filter(Boolean))]
  return buildWorldbookContextByTier(ids, getWorldbookLoreEntriesSnapshot(), params.globalWechatPlate)
}

/** 档案室用户条目与系统内置预设用 --- 隔开，便于溯源分列（勿粘成「内置恋爱」一类） */
function joinArchiveTierBlocks(...parts: Array<string | undefined | null>): string {
  return parts.map((p) => String(p ?? '').trim()).filter(Boolean).join('\n\n---\n\n')
}

function resolveChatWorldbookMemberIds(
  chatMemberIds: string[] | undefined,
  character: Character | null,
): string[] | undefined {
  if (chatMemberIds != null)
    return [...new Set(chatMemberIds.map((x) => String(x ?? '').trim()).filter(Boolean))]
  return character?.id?.trim() ? [character.id.trim()] : undefined
}

/**
 * 档案「与世界书」正文中若写明禁止发表情包，则须关闭文末「表情包资源」强提示，
 * 否则模型常跟随目录输出 `[表情包]引用名`，与档案禁令冲突。
 */
function loreArchiveForbidsStickerSending(loreInject: string): boolean {
  if (!loreInject.trim()) return false
  const banned = [
    /不允许\s*发表情包/,
    /禁止\s*发表情包/,
    /勿\s*发表情包/,
    /请勿\s*发表情包/,
    /不要\s*发表情包/,
    /不得\s*发表情包/,
    /禁止\s*发送\s*表情包/,
    /不允许\s*发送\s*表情包/,
    /请勿\s*发送\s*表情包/,
    /不要\s*发送\s*表情包/,
    /不得\s*发送\s*表情包/,
    /禁止\s*使用\s*表情包/,
    /不允许\s*使用\s*表情包/,
    /不准\s*发\s*表情包/,
    /勿\s*用\s*表情包/,
    /勿\s*发\s*表情包/,
    /严禁\s*表情包/,
  ]
  return banned.some((re) => re.test(loreInject))
}

function resolveStickerCatalogPromptBlockForLore(
  loreInject: string,
  stickerRoundTriggerPercent?: number,
  stickerTargetedModeEnabled?: boolean,
  enabledGroups?: string[],
  stickerTargetedEntries?: import('./wechatMediaSendFrequency').StickerTargetedEntryMap,
  bannedRefs?: string[],
): string {
  return resolveStickerCatalogPromptBlockForSession(
    loreArchiveForbidsStickerSending(loreInject),
    stickerRoundTriggerPercent,
    () =>
      buildStickerCatalogPromptBlock(96, 9500, {
        targetedModeEnabled: stickerTargetedModeEnabled,
        enabledGroups,
        targetedEntries: stickerTargetedEntries,
        bannedRefs,
      }),
    stickerTargetedModeEnabled,
    enabledGroups,
    stickerTargetedEntries,
    bannedRefs,
  )
}

function buildWeChatStickerAndClassicEmojiPromptBlocks(
  loreInject: string,
  stickerRoundTriggerPercent?: number,
  stickerTargetedModeEnabled?: boolean,
  enabledGroups?: string[],
  stickerTargetedEntries?: import('./wechatMediaSendFrequency').StickerTargetedEntryMap,
  bannedRefs?: string[],
  classicEmojiBannedNames?: string[],
  classicEmojiRoundTriggerPercent?: number,
): string {
  const stickerCat = resolveStickerCatalogPromptBlockForLore(
    loreInject,
    stickerRoundTriggerPercent,
    stickerTargetedModeEnabled,
    enabledGroups,
    stickerTargetedEntries,
    bannedRefs,
  )
  const classicCat = buildWechatClassicEmojiCatalogPromptBlock(
    4200,
    classicEmojiBannedNames,
    classicEmojiRoundTriggerPercent,
  )
  const classicBan = buildClassicEmojiBanPromptBlock(classicEmojiBannedNames)
  const classicBlock = classicBan ? `${classicCat}\n\n${classicBan}` : classicCat
  return classicBlock ? `${stickerCat}\n\n${classicBlock}` : stickerCat
}

/** 微信单聊主回复（含思维链解析路径）completion 上限；仍受模型/API 限制 */
/** @deprecated 线上私聊/群聊回复已不再传 max_tokens；保留导出以免外部引用断裂 */
export const WECHAT_PEER_REPLY_MAX_OUTPUT_TOKENS = 30000

export function isWeChatPeerRegenerateReplyBias(replyBias?: string): boolean {
  return /重新回复|首次生成/.test(String(replyBias ?? ''))
}

const WECHAT_PEER_REGENERATE_REPLY_APPENDIX = `
---
【重新回复（重写上一轮 AI 气泡）】
1）若有「本轮回复偏向」，其为**内容最高优先级**（场面如何改写）；输出格式硬约束仍须遵守。
2）上下文**不含**你方本轮旧稿；须当作对该条用户消息的**首次作答**，**禁止**洗稿、同义复述或微调旧句交差。
3）须有**可区分的新钩子**：对白措辞、信息披露顺序、动作/emoji、交涉策略至少一项明显不同。
4）不得捏造与「尚未总结」「剧情时间轴·当前状态」「尾声延展」明文冲突的已定事实；「尾声延展」以当前注入为准（客户端可能已回滚旧稿补丁）。
5）若开启共同好友链：客户端已撤回同轮旧传话记录/投递。气泡若写「去传话/已甩给他/去打听」等，**必须在文末重新输出完整 <<MUTUAL_FRIEND_CHAIN>> 标记块**；禁止只口头宣称（口头宣称 ≠ 系统记账）。
`.trim()

export type WeChatChatPromptMode = 'lumi-assistant' | 'persona'
export type WeChatDanmakuInlineConfig = {
  enabled: boolean
  useMemory: boolean
  generateCount: number
  customPrompt?: string
}
export type BusyRuntimeContext = {
  enabled: boolean
  isBusy: boolean
  remainingMinutes: number
  reason: string
  maxDuration: number
  customScenarios: string[]
  busyMessages: Array<{ id: string; content: string; timestamp: number }>
}

function stringifyBusyMessages(messages: BusyRuntimeContext['busyMessages']): string {
  if (!Array.isArray(messages) || !messages.length) return '[]'
  const compact = messages.slice(-12).map((m) => ({
    id: String(m.id || ''),
    content: String(m.content || '').slice(0, 160),
    timestamp: Number.isFinite(m.timestamp) ? m.timestamp : 0,
  }))
  try {
    return JSON.stringify(compact)
  } catch {
    return '[]'
  }
}

function buildBusyPrefix(ctx?: BusyRuntimeContext): string {
  if (!ctx || !ctx.enabled) return ''
  if (ctx.isBusy) {
    return `【角色忙碌模式规则】
- 你当前仍在忙碌中，只能输出一行：忙碌 你正在忙的事情 预计分钟数
- 不要输出普通聊天正文
- 分钟数必须是 1~${ctx.maxDuration} 的整数

【当前状态】
角色是否忙碌：是
是否剩余忙碌时间：${Math.max(0, Math.round(ctx.remainingMinutes))} 分钟
忙碌原因：${ctx.reason || '无'}
最大忙碌时长：${ctx.maxDuration} 分钟`
  }
  if (!ctx.busyMessages?.length) {
    const customScenarios = Array.isArray(ctx.customScenarios)
      ? ctx.customScenarios.map((x) => String(x ?? '').trim()).filter(Boolean).slice(0, 8)
      : []
    return `【忙碌模式可选触发规则】
- 你当前不在忙碌中，可正常聊天。
- 若你判断当前情境确实不便继续（开会/上课/开车/洗澡/睡觉/情绪冷却等），可以改为仅输出一行忙碌指令：
  忙碌 你正在忙的事情 15
- 分钟数必须是 1~${ctx.maxDuration} 的整数。
- 若用户明确要求“测试忙碌指令/进入忙碌状态”，应优先输出忙碌指令配合测试。
${customScenarios.length ? `- 忙碌场景参考：${customScenarios.join('；')}` : ''}`.trim()
  }
  return `【忙碌后回复上下文】
你当前已经忙完「${ctx.reason || '一些事情'}」，现在恢复线上聊天。
请直接按普通聊天规则回复用户，不要输出忙碌指令。
忙碌期间用户消息（供你一次性衔接）：${stringifyBusyMessages(ctx.busyMessages)}`
}

const WORLD_BOOK_MAX_CHARS = 6000
export const WECHAT_HISTORY_MAX_MESSAGES = 50

export type ChatTranscriptTurn = {
  id?: string
  from: 'self' | 'other'
  text: string
  replyTo?: WeChatReplyToMeta
  /** 群聊：用于拼装上下文的发送者展示名 */
  speakerLabel?: string
}

export function buildWorldBookText(
  character: Character | null,
  maxChars: number = WORLD_BOOK_MAX_CHARS,
  opts?: { voice?: WorldBookPromptVoice },
): string {
  if (!character) return ''
  const voice: WorldBookPromptVoice = opts?.voice ?? 'character_card'
  const subjectName = String(character.name ?? '').trim() || (voice === 'player_identity' ? '用户' : '该角色')
  const currentMbti = normalizeMbti(character.mbti)

  // 不注入「××人格设定」长文世界书；仅保留一行气质偏向，避免与人设冲突。
  const existingEnabledWorldBooks = (character.worldBooks ?? []).filter((w) => {
    if (!w?.enabled) return false
    if (isMbtiPersonalityWorldBookName(w.name)) return false
    return true
  })

  const existingParts = existingEnabledWorldBooks
    .map((w) => {
      const lines = (w.items ?? [])
        .filter((it) => it.enabled && String(it.content || '').trim())
        .map((it) =>
          formatWorldBookItemLineForPrompt({
            priority: it.priority,
            name: it.name,
            content: String(it.content).trim(),
            pronounGuide: it.pronounGuide,
            subjectName,
            voice,
          }),
        )
        .join('\n')
      return lines ? `《${w.name}》\n${lines}` : ''
    })
    .filter(Boolean)

  const mbtiBias = currentMbti ? buildMbtiPersonalityBiasNote(currentMbti) : ''
  const parts = [mbtiBias, ...existingParts].filter(Boolean)
  const raw = parts.join('\n\n')
  const cap = Math.max(200, maxChars)
  if (raw.length <= cap) return raw
  return `${raw.slice(0, cap)}\n\n（以下世界书内容因长度已截断…）`
}

/** 注入模型前：展开条目内 `{{user}}`（按 userPlaceholderBindings）及旧式 `{{user:…}}`。 */
export async function buildWorldBookTextForPrompt(
  character: Character | null,
  maxChars: number = WORLD_BOOK_MAX_CHARS,
  opts?: { voice?: WorldBookPromptVoice },
): Promise<string> {
  if (!character) return ''
  const voice: WorldBookPromptVoice = opts?.voice ?? 'character_card'
  const subjectName = String(character.name ?? '').trim() || (voice === 'player_identity' ? '用户' : '该角色')
  const currentMbti = normalizeMbti(character.mbti)

  const existingEnabledWorldBooks = (character.worldBooks ?? []).filter((w) => {
    if (!w?.enabled) return false
    if (isMbtiPersonalityWorldBookName(w.name)) return false
    return true
  })

  const existingParts = await Promise.all(
    existingEnabledWorldBooks.map(async (w) => {
      const lines = await Promise.all(
        (w.items ?? [])
          .filter((it) => it.enabled && String(it.content || '').trim())
          .map(async (it) => {
            const expanded = await expandWorldBookItemUserPlaceholders(
              String(it.content).trim(),
              it.userPlaceholderBindings,
            )
            return formatWorldBookItemLineForPrompt({
              priority: it.priority,
              name: it.name,
              content: expanded,
              pronounGuide: it.pronounGuide,
              subjectName,
              voice,
            })
          }),
      )
      const joined = lines.filter(Boolean).join('\n')
      return joined ? `《${w.name}》\n${joined}` : ''
    }),
  )

  const mbtiBias = currentMbti ? buildMbtiPersonalityBiasNote(currentMbti) : ''
  const parts = [mbtiBias, ...existingParts.filter(Boolean)]
  const raw = parts.join('\n\n')
  const cap = Math.max(200, maxChars)
  if (raw.length <= cap) return raw
  return `${raw.slice(0, cap)}\n\n（以下世界书内容因长度已截断…）`
}

/** 从人设身高/体重字段解析 cm；无有效数字时返回 null（提示词不写默认值，避免胡编）。 */
function parseProfileHeightCm(raw?: string): number | null {
  const t = String(raw ?? '').trim().toLowerCase()
  if (!t) return null
  const m = t.match(/(\d+(?:\.\d+)?)/)
  if (!m) return null
  const n = Number(m[1])
  if (!Number.isFinite(n) || n <= 0) return null
  const cm = n < 3 ? n * 100 : n
  const rounded = Math.round(cm)
  if (rounded < 120 || rounded > 230) return null
  return rounded
}

/** 从人设体重字段解析 kg；无有效数字时返回 null。 */
function parseProfileWeightKg(raw?: string): number | null {
  const t = String(raw ?? '').trim().toLowerCase()
  if (!t) return null
  const m = t.match(/(\d+(?:\.\d+)?)/)
  if (!m) return null
  const n = Number(m[1])
  if (!Number.isFinite(n) || n <= 0) return null
  const rounded = Math.round(n)
  if (rounded < 30 || rounded > 200) return null
  return rounded
}

function computeBmiFromCmKg(heightCm: number, weightKg: number): number | null {
  const hM = heightCm / 100
  if (hM <= 0) return null
  const v = weightKg / (hM * hM)
  if (!Number.isFinite(v)) return null
  return Math.round(v * 10) / 10
}

/**
 * 档案中的身高、体重与 BMI（推算），供私聊/群聊/约会叙事里身高差、对视、拥抱姿态等校准。
 * 无有效身高体重数据时返回空串（不要求模型编造）。
 */
export function buildPhysiquePromptSectionForCharacter(character: Character | null | undefined): string {
  if (!character) return ''
  const h = parseProfileHeightCm(character.height)
  const w = parseProfileWeightKg(character.weight)
  const parts: string[] = []
  if (h != null) parts.push(`身高约 ${h} cm`)
  if (w != null) parts.push(`体重约 ${w} kg`)
  if (h != null && w != null) {
    const b = computeBmiFromCmKg(h, w)
    if (b != null) parts.push(`BMI 约 ${b}（由身高体重推算）`)
  }
  return parts.length ? parts.join('；') : ''
}

const CHARACTER_CARD_BIO_DEFAULT_MAX = 1200
const CHARACTER_CARD_MOTTO_MAX = 160

export type BuildCharacterCardOptions = {
  /** 简介截断上限；默认 1200 字 */
  bioMaxChars?: number
  /** 可变人生叠层：用本线当前姓名/年龄/性别/职业覆盖建档卡展示（不改库） */
  lifeOverlay?: {
    name?: string
    age?: number
    gender?: import('./newFriendsPersona/types').Gender
    identity?: string
  } | null
}

function clipCharacterCardField(raw: string, max: number): string {
  const t = raw.trim()
  if (t.length <= max) return t
  return `${t.slice(0, max)}…`
}

/** 人设编辑页「基础信息 + 简介」栏位，供线上/线下 AI 回复 prompt 注入 */
export function buildCharacterCard(
  character: Character | null,
  opts?: BuildCharacterCardOptions,
): string {
  if (!character) return ''
  const c = character
  const ov = opts?.lifeOverlay
  const bioMax = Math.max(80, opts?.bioMaxChars ?? CHARACTER_CARD_BIO_DEFAULT_MAX)
  const displayName = ov?.name?.trim() || c.name || '未命名'
  const displayAge = typeof ov?.age === 'number' && Number.isFinite(ov.age) ? ov.age : c.age
  const displayGender = ov?.gender || c.gender
  const displayIdentity = ov?.identity?.trim() || c.identity
  const bits = [
    `姓名/常用称呼：${displayName}`,
    `性别：${genderLabelZh(displayGender)}`,
    typeof displayAge === 'number' ? `年龄：${displayAge}` : '',
    c.height?.trim() ? `身高：${c.height.trim()}` : '',
    c.weight?.trim() ? `体重：${c.weight.trim()}` : '',
    c.birthdayMD ? `生日：${c.birthdayMD}` : '',
    c.zodiac ? `星座：${c.zodiac}` : '',
    displayIdentity ? `身份：${displayIdentity}` : '',
    c.mbti
      ? `气质偏向：${c.mbti}（弱参考，与人设冲突时以人设为准；禁止正文点名类型）`
      : '',
    formatAnimalArchetypeForCharacterCard(c.animalArchetype),
    c.wechatNickname ? `微信昵称：${c.wechatNickname}` : '',
    c.wechatSignature ? `微信签名：${c.wechatSignature}` : '',
    c.wechatRegion ? `微信地区：${c.wechatRegion}` : '',
  ].filter(Boolean)
  const motto = c.motto?.trim()
  if (motto) bits.push(`座右铭：${clipCharacterCardField(motto, CHARACTER_CARD_MOTTO_MAX)}`)
  const bio = c.bio?.trim()
  if (bio) bits.push(`简介：${clipCharacterCardField(bio, bioMax)}`)
  const interests = (c.interests ?? []).map((x) => String(x ?? '').trim()).filter(Boolean).slice(0, 12)
  if (interests.length) bits.push(`兴趣爱好：${interests.join('、')}`)
  const painPoints = (c.painPoints ?? []).map((x) => String(x ?? '').trim()).filter(Boolean).slice(0, 8)
  if (painPoints.length) bits.push(`雷点：${painPoints.join('、')}`)
  let card = bits.join('\n')
  const physique = buildPhysiquePromptSectionForCharacter(c)
  if (physique) {
    card +=
      `\n\n【体态档案｜与世界书同级的事实锚点；**不必**每轮描写身材】\n${physique}\n` +
      `凡写到对视高度、并肩、俯身、环抱、摸头、伞沿高度等**空间体感**，须与上列一致；允许鞋跟/坐姿/镜头角度造成观感差，**禁止**与档案明显矛盾（例如档案更高却写成矮对方一截）。`
  }
  return card
}

export function buildWeChatPlayerIdentityPromptBlock(playerIdentity: PlayerIdentity | null): string {
  return buildPlayerIdentitySection(playerIdentity)
}

/** 微信/群聊：第三人称指「玩家本人」时与身份卡性别对齐（防 NPC 背称用户时他/她串台） */
export function buildWeChatPlayerThirdPersonPronounIronRule(playerIdentity: PlayerIdentity | null): string {
  if (!playerIdentity) return ''
  const g = playerIdentity.gender
  if (g === 'female') {
    return (
      `\n【第三人称·用户本人·铁律】身份卡性别：**女**。凡指**玩家/用户本人**（含 NPC 对白里背称用户、群内提到用户时）必须用「**她**」，**禁止**用「他」。` +
      `提到**同人脉其他姓名**（如司予、室友等）时，以【同人脉·第三人他/她分轨】表为准，**禁止**把用户本人的「她」套到男性第三者身上。\n`
    )
  }
  if (g === 'male') {
    return (
      `\n【第三人称·用户本人·铁律】身份卡性别：**男**。凡指**玩家/用户本人**（含 NPC 对白里背称用户、群内提到用户时）必须用「**他**」，**禁止**用「她」；**禁止**因场上有女性 NPC、「总裁/总」等称谓而把用户写成女性人称。` +
      `提到**同人脉其他姓名**时，以【同人脉·第三人他/她分轨】表为准，勿与用户本人人称混淆。\n`
    )
  }
  return `\n【第三人称·用户本人】身份卡为**非二元/其它**：背称用户优先用「其」、职位或「对方」，避免错配「他/她」。\n`
}

function buildPlayerIdentitySection(
  playerIdentity: PlayerIdentity | null,
  opts?: { lifeOverlay?: BuildCharacterCardOptions['lifeOverlay']; lifeBlock?: string },
): string {
  if (!playerIdentity) return ''
  const card = buildCharacterCard(playerIdentity, { lifeOverlay: opts?.lifeOverlay })
  const wb = buildWorldBookText(playerIdentity, WORLD_BOOK_MAX_CHARS, { voice: 'player_identity' })
  let s = `\n\n---\n【玩家身份档案】\n${card}\n`
  s += buildWeChatPlayerThirdPersonPronounIronRule(playerIdentity)
  if (opts?.lifeBlock?.trim()) s += `\n---\n${opts.lifeBlock.trim()}\n`
  if (wb.trim()) s += `\n---\n【玩家身份世界书】\n${wb}\n`
  return s
}

function buildLongTermMemorySection(notes?: string): string {
  const body = notes?.trim() || '（暂无长期记忆模块入库数据，仅根据最近对话与人设推断。）'
  const alreadySectioned = /【板块·(?:向量召回|关键词命中)/.test(body)
  if (alreadySectioned) {
    return (
      `\n\n---\n【记忆参考·线上长期记忆】（关键词 / 向量分轨；**优先级低于**当前状态与尚未总结；冲突以上方为准）\n` +
      `【向量召回·已发生硬规则】向量条目**全部是已发生历史**；**禁止**复述/重演；**仅可**回溯一笔带过。\n${body}\n`
    )
  }
  return (
    `\n\n---\n【板块·线上长期记忆】（关键词/向量召回；**优先级最低的事实补全层**；与上方「尚未总结」或「剧情时间轴·当前状态」冲突时以上方为准）\n` +
    `【向量召回·已发生硬规则】下列内容**全部是已发生的历史事件**，不是本轮正在发生的场面；**禁止**复述、重演记忆中的事情经过或场景描写；**仅可**在相关时用回溯语气当作历史事件一笔带过，且不得覆盖尚未总结末尾或剧情时间轴·当前状态。\n${body}\n`
  )
}

function buildUnsummarizedPrivateSection(notes?: string): string {
  const t = notes?.trim()
  if (!t) return ''
  return (
    `\n\n---\n【板块·未总结·线上私聊原文】（本地游标之后；**末尾最新优先**）\n` +
    `前缀：\`[剧情 …｜系统 …]\` 左侧为故事内锚点、右侧为真实落库；仅 \`[系统 …·落库]\` 时**不是**剧情时间。\n` +
    `故事「现在」以【剧情时间轴·当前状态】为准。若本块已拆「往事 / 近端」：**往事禁止写成刚刚发生**；近端可承接但仍须按前缀先后。\n` +
    `${t}\n`
  )
}

function buildUnsummarizedGroupSection(notes?: string): string {
  const t = notes?.trim()
  if (!t) return ''
  return `\n\n---\n【尚未写入长期记忆的群聊片段（本地游标之后；**末尾最新优先**；前缀规则同私聊：有「剧情｜系统」双写时以剧情侧理解故事先后，系统侧仅表真实落库）】\n${t}\n`
}

function buildUnsummarizedMeetSection(notes?: string): string {
  const t = notes?.trim()
  if (!t) return ''
  return `\n\n---\n【尚未写入长期记忆的遇见临时会话片段（本地游标之后；**末尾最新优先**）】\n${t}\n`
}

function buildRecentPrivateAiRoundsSection(notes?: string): string {
  const t = notes?.trim()
  if (!t) return ''
  // 块内已含【板块·近端·最近 N 轮线上私聊原文】标题时，与线下必注块同级直接挂上
  if (/【板块·近端·最近\s*\d+\s*轮线上私聊原文】/.test(t)) {
    return `\n\n---\n${t}\n`
  }
  return (
    `\n\n---\n【板块·近端·最近线上私聊原文】（必注全文；不依赖总结游标；每条须带剧情时间前缀）\n` +
    `${t}\n`
  )
}

function buildRecentOfflineAiRoundsSection(notes?: string): string {
  const t = notes?.trim()
  if (!t) return ''
  return `\n\n---\n【板块·近端·最近线下剧情原文参考】（可能已写入长期记忆；仅供承接口吻，非待总结材料）\n${t}\n`
}

function buildRecentMeetAiRoundsSection(notes?: string): string {
  const t = notes?.trim()
  if (!t) return ''
  return `\n\n---\n【板块·近端·最近遇见原文参考】（可能已写入长期记忆；仅供承接口吻，非待总结材料）\n${t}\n`
}

export function buildScheduleSection(params: {
  playerIdentity: ScheduleTable | null
  character: ScheduleTable | null
  playerEntries?: ScheduleEntry[] | null
  characterEntries?: ScheduleEntry[] | null
  playerCalendarEvents?: ScheduleCalendarEvent[] | null
  characterCalendarEvents?: ScheduleCalendarEvent[] | null
  currentTimeMs?: number
  /** currentTimeMs 已是剧情/自定义微信时钟（非墙钟） */
  currentTimeIsStory?: boolean
  storyDay?: string | null
  storyTime?: string | null
  storyNowLabel?: string | null
  /**
   * 线下时间跨度：有则注入跨度内碰到的日程；
   * 也可传 plotPace，由客户端估算结束点。
   */
  spanEnd?: { day?: string | null; time?: string | null; label?: string | null } | null
  plotPace?: {
    preset?: string
    customAmount?: number
    customUnit?: string
  } | null
}): string {
  const clock = resolveScheduleClock({
    currentTimeMs: params.currentTimeMs,
    currentTimeIsStory: params.currentTimeIsStory,
    storyDay: params.storyDay,
    storyTime: params.storyTime,
    storyNowLabel: params.storyNowLabel,
  })
  const calAnchor = resolveCalendarAnchor({
    currentTimeMs: params.currentTimeMs,
    currentTimeIsStory: params.currentTimeIsStory,
    storyDay: params.storyDay,
    storyTime: params.storyTime,
    storyNowLabel: params.storyNowLabel,
  })
  let spanEndClock = params.spanEnd
    ? resolveScheduleClock({
        storyDay: params.spanEnd.day,
        storyTime: params.spanEnd.time,
        storyNowLabel: params.spanEnd.label,
        currentTimeIsStory: true,
      })
    : null
  if (!spanEndClock && params.plotPace) {
    spanEndClock = estimateScheduleSpanEnd(clock, params.plotPace)
  }
  const chunks: string[] = []
  const charEntries =
    params.characterEntries?.length
      ? params.characterEntries
      : params.character
        ? resolveCharacterScheduleEntries({
            schedule: params.character,
            scheduleEntries: params.characterEntries,
          })
        : []
  const userEntries =
    params.playerEntries?.length
      ? params.playerEntries
      : params.playerIdentity
        ? resolveCharacterScheduleEntries({
            schedule: params.playerIdentity,
            scheduleEntries: params.playerEntries,
          })
        : []

  if (params.character || charEntries.length) {
    chunks.push(
      formatScheduleNowPromptBlock({
        roleLabel: '角色',
        entries: charEntries,
        clock,
        spanEnd: spanEndClock,
      }),
    )
  }
  if (params.playerIdentity || userEntries.length) {
    chunks.push(
      formatScheduleNowPromptBlock({
        roleLabel: '用户',
        entries: userEntries,
        clock,
        spanEnd: spanEndClock,
      }),
    )
  }
  const charCal = closePastScheduleCalendarEvents(
    params.characterCalendarEvents ?? [],
    calAnchor,
  )
  const userCal = closePastScheduleCalendarEvents(
    params.playerCalendarEvents ?? [],
    calAnchor,
  )
  const hasWeekly = !!(charEntries.length || userEntries.length || params.character || params.playerIdentity)
  const hasCal = !!(charCal.length || userCal.length)
  if (hasWeekly && hasCal) {
    chunks.unshift(
      [
        `【日程两层·并用规则】`,
        `1. 【周循环·生活习惯】= 没有重大特殊事项时的日常作息底色（按星期几对照，每周重复）。`,
        `2. 【日历·特殊事件】= 落在具体公历日的重大/一次性安排；**同日或同时段冲突时日历优先**，周循环让位或仅作背景。`,
        `3. 开口说多久由你判断（客户端不截固定天数）：先答用户问到的时段；再按人设分享欲决定要不要顺带提更远的已登记事项——分享欲强可多提，内敛则点到为止。勿编造未登记硬安排，勿否认已登记事项。`,
      ].join('\n'),
    )
  }
  if (charCal.length) {
    const block = formatScheduleCalendarPromptBlock({
      roleLabel: '角色',
      events: charCal,
      anchor: calAnchor,
    })
    if (block) chunks.push(block)
  }
  if (userCal.length) {
    const block = formatScheduleCalendarPromptBlock({
      roleLabel: '用户',
      events: userCal,
      anchor: calAnchor,
    })
    if (block) chunks.push(block)
  }
  if (!chunks.length) return ''
  return `\n\n---\n${chunks.join('\n\n')}\n`
}

export { formatCurrentTimeBlock, resolveTimePromptSection } from './time/wechatTimeUtils'

export function buildSystemContent(params: {
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  promptMode: WeChatChatPromptMode
  /** 遇见转微信：以微信「我」页资料替代玩家身份卡注入 */
  wechatHomeProfile?: { displayName: string; signature?: string } | null
  /** 遇见转微信：私聊承接块（禁止初见式反应微信昵称） */
  meetWechatContinuityBlock?: string
  /** 小号试探：同角色在其他微信号通讯录中时的秘密指令 */
  altAccountProbeBlock?: string
  longTermMemoryNotes?: string
  /** 剧情时间轴（地点/时段/本轮事件等；由自动总结维护；服装道具动机融于事件） */
  storyTimelineNotes?: string
  /** 角色关联的世界背景（优先于通用扮演，次于世界书条目） */
  worldBackgroundPrompt?: string
  /** 约会页最近若干条线下剧情正文（与微信同一角色时间线）；由调用方拉取 */
  offlineDatingPlotsContext?: string
  /** 遇见 App 已总结长期记忆（带 [遇见] 板块标签） */
  meetEncounterMemoriesContext?: string
  /**
   * 私聊专用：与线下剧情同理，仅注入**本地聊天记录摘录**（IndexedDB），**不经过模型**；
   * 用于群聊→私聊时承接近期群内对话，与 `longTermMemoryNotes`（已落库总结）分开展示。
   */
  recentGroupChatsReference?: string
  /** 私聊：自上次自动总结游标后的私聊消息摘录（本地；与 transcript 可能部分重叠） */
  unsummarizedPrivateNotes?: string
  /** 私聊：各群游标后的未总结群消息摘录；或群聊房内当前群的未总结片段 */
  unsummarizedGroupNotes?: string
  /** 遇见转微信：游标后的遇见临时会话未总结摘录 */
  unsummarizedMeetNotes?: string
  /** 后台参考：最近 AI 轮私聊原文（可能已总结；不进思维溯源） */
  recentPrivateAiRoundsNotes?: string
  /** 后台参考：最近 AI 轮线下剧情（可能已总结；不进思维溯源） */
  recentOfflineAiRoundsNotes?: string
  /** 后台参考：最近 AI 轮遇见原文（可能已总结；不进思维溯源） */
  recentMeetAiRoundsNotes?: string
  /** 跨通道先后：各通道内容在本机真实落库/生成的公历时刻（与【剧情时间轴】独立） */
  crossChannelTimelineNotes?: string
  /** 当前轮次的回复偏向（仅本轮生效） */
  replyBias?: string
  /** 当前会话时间戳（毫秒）；未传时默认系统时间 */
  currentTimeMs?: number
  /** currentTimeMs 已是剧情/自定义微信时钟（非墙钟兜底） */
  currentTimeIsStory?: boolean
  /** 剧情「现在」标签（优先于墙钟匹配星期与日程） */
  storyNowLabel?: string | null
  storyDay?: string | null
  storyTime?: string | null
  /** false 时不注入系统时间点，改由模型据聊天内容推断时段 */
  timePerceptionEnabled?: boolean
  /** 档案室「世界线法则」已拼好的片段；优先于 chatMemberIds */
  worldbookLoreContext?: string
  /** 当前场景涉及的角色 / 玩家身份 ID，用于从档案室动态组装法则 */
  chatMemberIds?: string[]
  /** 全局微信世界书生效板块；不传则仅注入「全部场景」类世界书 */
  globalWechatPlate?: GlobalWechatPlate
  /**
   * 人脉 NPC 世界书中的 `{{id:<人设UUID>}}`：注入前替换为展示名（键为主角 id，值为根人设姓名）。
   * 不含条目时仍走 char/user 展开；无 id 映射时占位符保留原文。
   */
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
  /** 已展开 {{user}} 绑定的世界书全文；传入则不再调用 buildWorldBookText */
  worldBookTextForPrompt?: string
  /** 新朋友-验证申请：称呼遵守好友申请铁则，勿用微信资料名直呼 */
  friendRequestAdjudication?: boolean
  /** 当前发言人 ≠ 档案主绑定：禁止对号认亲、勿用社长称呼当前对方 */
  nonPrimarySpeakerLine?: boolean
  /** 世界书 {{user}} 展开用：主微信账号锚点身份（勿用当前窗口扮演档） */
  worldBookPlayerIdentity?: PlayerIdentity | null
  /** 世界书 {{user}} 分线标签，如「微信号A · 扮演「社长」」 */
  worldBookUserLineLabel?: string
  /** 同人脉第三人他/她分轨表（由 materializeSystemContent 预组装） */
  networkNpcPronounBlock?: string
  /** 人脉圈内角色↔角色关系、双方看法（由 materializeSystemContent 预组装） */
  networkRelationshipsBlock?: string
  /** 用户消息中的 https 链接经 Worker 抓取后的摘要块 */
  sharedLinkPreviewBlock?: string
  /**
   * 输出协议等格式硬约束；插入在效力层级与角色扮演壳之后、玩家身份之前。
   * 由 requestWeChatPeerReplyText 传入，避免垫在 system 末尾被记忆块淹没。
   */
  earlyOutputAppendix?: string
  /** 共同好友传话协议附录（联动聊天模式开启时由 ChatRoom 注入） */
  mutualFriendChainNotes?: string
  /** 用户微信状态（在线/心情/气泡/当日行程）；由 materialize 自动装载亦可手传 */
  userPulseStatusNotes?: string
  /**
   * Char 对 User 的私藏侧写（与可变人生账本同级最高设定：规范「怎么看待/称呼/对待」）；
   * materialize 未手传时会按角色/身份自动装载。
   */
  userDeepCognitionNotes?: string
  /** 角色本线可变人生块（年龄/资产等剧情事实；由 materialize 自动装载） */
  lifeMutableCharacterBlock?: string
  /** 玩家本角色线可变人生块 */
  lifeMutablePlayerBlock?: string
  /** 叠到角色档案卡上的当前姓名/年龄/性别/职业 */
  lifeOverlayCharacter?: BuildCharacterCardOptions['lifeOverlay']
  /** 叠到玩家身份卡上的本线当前值 */
  lifeOverlayPlayer?: BuildCharacterCardOptions['lifeOverlay']
  /**
   * 可选：显式指定关系阶段时才拼接对应模块。
   * **默认不传**——只注入核心层，关系分寸交给人设/尾声/观察笔记，由模型自行把握。
   */
  relationshipStage?: RelationshipStage | null
}): string {
  const worldBookIdentity = params.worldBookPlayerIdentity ?? params.playerIdentity
  const expandNames = resolveCharUserNamesForPrompt({
    character: params.character,
    playerIdentity: worldBookIdentity,
    playerDisplayName: params.playerDisplayName,
  })
  const sessionExpandNames = resolveCharUserNamesForPrompt({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
  })
  const wbLineLabel = params.worldBookUserLineLabel?.trim() || expandNames.userName
  const speakerSplit =
    expandNames.userName.trim().toLowerCase() !== sessionExpandNames.userName.trim().toLowerCase()
  const wbUserDirective =
    params.character && params.promptMode === 'persona' && worldBookIdentity && speakerSplit
      ? buildWechatWorldBookUserPlaceholderDirective({
          charName: expandNames.charName,
          worldBookUserLineLabel: wbLineLabel,
          primaryUserName: expandNames.userName,
          currentWindowSpeakerLabel: sessionExpandNames.userName,
        })
      : ''
  const loreByTier = resolveWorldbookLoreByTier({
    worldbookLoreContext: params.worldbookLoreContext,
    chatMemberIds: params.chatMemberIds,
    globalWechatPlate: params.globalWechatPlate,
  })
  const romanceByTier = buildWechatReplyRomanceSectionsByTier({
    toggles: getLoreArchiveBuiltinPresetTogglesSnapshot(),
    priorityTiers: getLoreArchiveBuiltinPresetPriorityTiersSnapshot(),
  })
  const archiveTier1 = joinArchiveTierBlocks(loreByTier[1], romanceByTier[1])
  const archiveTier2 = joinArchiveTierBlocks(loreByTier[2], romanceByTier[2])
  const archiveTier3 = joinArchiveTierBlocks(loreByTier[3], romanceByTier[3])
  const loreBlockAll = joinArchiveTierBlocks(archiveTier1, archiveTier2, archiveTier3)
  const loreBlockTier1 = archiveTier1 ? `\n\n${archiveTier1}\n` : ''
  /** 贴纸禁令等仍扫全档合并正文；助手模式仍整块注入 */
  const loreBlock = loreBlockAll ? `\n\n${loreBlockAll}\n` : ''
  const player = params.playerDisplayName.trim() || '朋友'
  const attributionLine =
    params.promptMode === 'lumi-assistant'
      ? `对方消息里的「我」「我的」默认指${player}本人在自述；勿把这些遭遇误写成发生在助手自己身上。\n`
      : wbUserDirective.trim()
        ? buildWechatTranscriptSpeakerAttributionLine({
            sessionSpeakerLabel: sessionExpandNames.userName,
            worldBookUserLineLabel: wbLineLabel,
            primaryUserName: expandNames.userName,
          })
        : `对方发来的内容里出现的「我」「我的」，默认指${player}本人正在自述——不要把那些事当成角色自己的遭遇来接续叙述。\n`
  const peerLine =
    params.friendRequestAdjudication || params.nonPrimarySpeakerLine
      ? `\n\n---\n【会话对方】通讯录可能显示为「${player}」，仅为界面展示名，**不是**真名，**不是**档案主绑定本人；**禁止**用该名或「社长大人」等称呼当前对方；默认叫「你」。\n${attributionLine}【技术席位说明】在本请求的消息列表里：role 为 user 的条目即该真人已发送内容；role 为 assistant 的条目即你（对方角色）已发送过的历史。你本轮只生成新的 assistant 侧回复。禁止身份倒错、禁止替该真人续写其下一句台词。\n`
      : `\n\n---\n【会话对方】对方的微信资料名或备注可能显示为：${player}。请用自然称呼，不要机械重复全名除非语境需要。\n${attributionLine}【技术席位说明】在本请求的消息列表里：role 为 user 的条目即该真人已发送内容；role 为 assistant 的条目即你（对方角色）已发送过的历史。你本轮只生成新的 assistant 侧回复。禁止身份倒错、禁止替该真人续写其下一句台词。\n`
  const mem = buildLongTermMemorySection(params.longTermMemoryNotes)
  const memScopeFence =
    params.character && params.promptMode === 'persona'
      ? `\n\n---\n【长期记忆适用边界】【长期记忆】条目**仅**锚定当前会话对象人设 id；**禁止**把其中事实套用到未在场的其他联系人，**禁止**引用与本会话对象无关的他人记忆（防串台）。\n`
      : ''
  const storyTimelineRaw = params.storyTimelineNotes?.trim() ?? ''
  const { currentState: storyTimelineCurrentState, recallAndNear: storyTimelineRecallAndNear } =
    splitStoryTimelineInjectBody(storyTimelineRaw)
  const timelineCurrent = storyTimelineCurrentState
    ? `\n\n---\n【板块·剧情时间轴·当前状态】（故事内「现在」；承接地点/时段/服装优先对照本块；**高于**下方语义召回与长期记忆）\n${storyTimelineCurrentState}\n`
    : ''
  const timelineRecall = storyTimelineRecallAndNear
    ? `\n\n---\n【板块·剧情时间轴·向量/近端】（含：向量召回至多5条历史剧情摘要 + 近端5轮线下摘要；**不得**覆盖上方当前状态与尚未总结末尾最新）\n${storyTimelineRecallAndNear}\n`
    : ''
  const crossChannelTimeline = params.crossChannelTimelineNotes?.trim()
    ? `\n\n---\n${params.crossChannelTimelineNotes.trim()}\n`
    : ''
  const unsPriv = buildUnsummarizedPrivateSection(params.unsummarizedPrivateNotes)
  const unsGrp = buildUnsummarizedGroupSection(params.unsummarizedGroupNotes)
  const unsMeet = buildUnsummarizedMeetSection(params.unsummarizedMeetNotes)
  const recentPriv = buildRecentPrivateAiRoundsSection(params.recentPrivateAiRoundsNotes)
  const recentOff = buildRecentOfflineAiRoundsSection(params.recentOfflineAiRoundsNotes)
  const recentMeet = buildRecentMeetAiRoundsSection(params.recentMeetAiRoundsNotes)
  const offlinePlots = params.offlineDatingPlotsContext?.trim()
    ? `\n\n---\n${params.offlineDatingPlotsContext.trim()}\n`
    : ''
  const meetEncounter = params.meetEncounterMemoriesContext?.trim()
    ? `\n\n---\n${params.meetEncounterMemoriesContext.trim()}\n`
    : ''
  const groupChatsRecent = params.recentGroupChatsReference?.trim()
    ? `\n\n---\n【群聊近期参考（本地消息摘录，非模型总结；末尾最新优先；用法同上方线下剧情参考）】\n${params.recentGroupChatsReference.trim()}\n`
    : ''
  const isRegenBias = isWeChatPeerRegenerateReplyBias(params.replyBias)
  const replyBiasRaw = params.replyBias?.trim() ?? ''
  const replyBias = replyBiasRaw
    ? isRegenBias
      ? `\n\n---\n【本轮回复偏向（内容最高优先级）】\n${replyBiasRaw}\n`
      : `\n\n---\n【本轮回复偏向（当轮方向参考；不得覆盖已定事实）】\n${replyBiasRaw}\n`
    : ''
  const regenAppendix = isRegenBias ? `\n\n${WECHAT_PEER_REGENERATE_REPLY_APPENDIX}\n` : ''
  const linkPreviewBlock = params.sharedLinkPreviewBlock?.trim() ?? ''
  const isLumiAssistant = params.promptMode === 'lumi-assistant'
  const currentTime = resolveTimePromptSection({
    timePerceptionEnabled: params.timePerceptionEnabled,
    currentTimeMs: params.currentTimeMs,
    forLumiAssistant: isLumiAssistant,
  })
  const timelineStoryLabel =
    params.storyNowLabel?.trim() ||
    params.storyTimelineNotes?.match(/(\d{4}年\d{1,2}月\d{1,2}日[^\n]{0,24}?\d{1,2}:\d{2})/)?.[1] ||
    null
  const schedule = buildScheduleSection({
    playerIdentity: (params.playerIdentity?.schedule as ScheduleTable | undefined) ?? null,
    character: (params.character?.schedule as ScheduleTable | undefined) ?? null,
    playerEntries: params.playerIdentity?.scheduleEntries ?? null,
    characterEntries: params.character?.scheduleEntries ?? null,
    playerCalendarEvents: params.playerIdentity?.scheduleCalendarEvents ?? null,
    characterCalendarEvents: params.character?.scheduleCalendarEvents ?? null,
    currentTimeMs: params.currentTimeMs,
    currentTimeIsStory: params.currentTimeIsStory ?? !!timelineStoryLabel,
    storyDay: params.storyDay,
    storyTime: params.storyTime,
    storyNowLabel: timelineStoryLabel,
  })
  const meetContinuity = params.meetWechatContinuityBlock?.trim()
    ? `\n\n---\n${params.meetWechatContinuityBlock.trim()}\n`
    : ''
  const altProbe = params.altAccountProbeBlock?.trim()
    ? `\n\n${params.altAccountProbeBlock.trim()}\n`
    : ''
  const pi = params.wechatHomeProfile
    ? buildWeChatHomeProfilePromptBlock(params.wechatHomeProfile, {
        forFriendRequest:
          !!params.friendRequestAdjudication || !!params.nonPrimarySpeakerLine,
      })
    : buildPlayerIdentitySection(params.playerIdentity, {
        lifeOverlay: params.lifeOverlayPlayer,
        lifeBlock: params.lifeMutablePlayerBlock,
      })
  const userPulse = params.userPulseStatusNotes?.trim()
    ? `\n\n---\n${params.userPulseStatusNotes.trim()}\n`
    : ''
  const fictionCot = `\n\n${LUMI_SYSTEM_OVERRIDE_APPENDIX}\n`
  const earlyOutput = params.earlyOutputAppendix?.trim()
    ? `\n\n---\n${params.earlyOutputAppendix.trim()}\n`
    : ''
  const priorityLadder = isLumiAssistant
    ? ''
    : isRegenBias
      ? `\n\n---\n【效力层级·重新回复】本轮对上一气泡不满意重写。` +
        `「本轮回复偏向」为**内容最高优先级**；其次服从**角色档案、私藏侧写、可变人生账本、人设世界书与全局档案室世界书**` +
        `（档案室可按档1/2/3：档1仅次于输出规范高于人设；档2与人设同级但冲突跟全局；档3次于人设；侧写规范 char 如何看待/称呼/对待 user，账本规范本线年龄/身份/资产等剧情事实，世界书管性格禁忌与关系站位）；` +
        `输出格式硬约束（换行分条/禁 JSON/Markdown）次之；` +
        `不得捏造与「尚未总结」「剧情时间轴·当前状态」「尾声延展」明文冲突的已定事实。\n`
      : `\n\n---\n【效力层级·微信私聊｜七板块记忆参考】` +
        `**【本轮输出格式锁】**（回复语言 / 同步翻译开·关与目标语，见 earlyOutput 与文末钉）**压过**对话历史仿写 > ` +
        `**【贴人设活人感 × 反爹味 × 反油腻】并列置顶铁则**（须同时满足；照顾型年上亦零爹味油腻豁免）> ` +
        `输出格式硬约束 ≈ **档案室档1**（若有；仅次于输出规范、高于人设）> ` +
        `**角色档案 + 私藏侧写 + 可变人生账本 + 人设世界书 + 档案室档2**` +
        `（档2与人设同级；与人设矛盾时仍跟随全局档案；侧写＝char 对 user 的稳定认知与对待方式；账本＝本线当前年龄/身份/资产等剧情事实；世界书＝性格禁忌与关系站位）> ` +
        `**档案室档3**（若有；次于人设）> 玩家身份铁律 > 世界背景/NPC网/尾声延展·关系 > ` +
        `3.11/3.12 等细则（落实上述铁则）> ` +
        `①剧情时间轴·当前状态 > ⑤未总结·线上私聊原文（末尾最新）> 近端·固定线上私聊原文（必注全文；轮数可调）> ④近端·最近2轮线下剧情原文 > ` +
        `③近端·更早5轮线下摘要 > ②向量召回·历史剧情摘要（至多5）> ` +
        `⑥向量召回·线上长期记忆（至多5）≈ ⑦关键词命中·线上长期记忆。` +
        `本轮用户消息决定接话方向，**不得**改写已定事实。` +
        `**私藏侧写例外**：侧写只是 char 对 user 的**当前了解**（会变）。` +
        `若与用户本轮反应/自述冲突，**一切以用户当前反应为准**——接话可承认旧印象并更新认知（「我以为…我记住了」类），` +
        `并在侧写答卷覆盖对应字段（含食物、称呼、亲密偏好等）；禁止用过时侧写抬杠。\n`

  const linkedExpand = (raw: string) =>
    expandLinkedMemoryPlaceholders(raw, {
      charName: expandNames.charName,
      userName: expandNames.userName,
      idToDisplayName: params.worldBookPlaceholderIdMap ?? {},
    })
  const appendLinkPreview = (expanded: string) =>
    linkPreviewBlock ? `${expanded}\n\n---\n${linkPreviewBlock}\n` : expanded

  /** 记忆尾部：当前态 → 尚未总结/近端摘录 → 召回 → 长期记忆（私藏侧写已提到档案同级，不再塞记忆尾） */
  const memoryTail =
    `${timelineCurrent}${crossChannelTimeline}` +
    `${unsPriv}${recentPriv}${unsGrp}${unsMeet}${offlinePlots}${recentOff}` +
    `${meetEncounter}${meetContinuity}${recentMeet}${groupChatsRecent}` +
    `${timelineRecall}${memScopeFence}${mem}`

  if (isLumiAssistant) {
    // 助手模式：不注入「虚构沙盒」免责声明；记忆顺序与人设模式对齐。
    const deepCognition = params.userDeepCognitionNotes?.trim()
      ? `\n\n---\n${params.userDeepCognitionNotes.trim()}\n`
      : ''
    const raw =
      `${LUMI_ASSISTANT_SYSTEM_PROMPT}${earlyOutput}` +
      `${pi}${userPulse}${loreBlock}` +
      `${deepCognition}${memoryTail}` +
      `${altProbe}${replyBias}${currentTime}${schedule}${peerLine}`
    return appendLinkPreview(linkedExpand(raw))
  }

  const wb =
    params.worldBookTextForPrompt?.trim() ?? buildWorldBookText(params.character)
  const card = buildCharacterCard(params.character, { lifeOverlay: params.lifeOverlayCharacter })
  const wbg = params.worldBackgroundPrompt?.trim()
  let extra = ''
  if (params.character) {
    if (wbUserDirective.trim()) {
      extra += `\n\n---\n${wbUserDirective.trim()}\n`
    }
    extra += `\n\n---\n【角色档案摘要】\n${card}\n`
    if (params.lifeMutableCharacterBlock?.trim()) {
      extra += `\n---\n${params.lifeMutableCharacterBlock.trim()}\n`
    }
    if (params.userDeepCognitionNotes?.trim()) {
      extra += `\n---\n${params.userDeepCognitionNotes.trim()}\n`
    }
    if (wbg) {
      extra += `\n---\n【世界背景（次于档案与世界书、人设世界书；若与下方世界书冲突，以世界书为准）】\n${wbg}\n`
    }
    if (wb.trim()) {
      extra += `\n---\n【世界书条目（人设绑定·与档案室档2同级；与档2冲突时跟随全局档案；与档1冲突时以档1为准；档3不得覆盖本段明文）】\n${wb}\n`
    }
    // 档2：与人设世界书同级（冲突跟全局；紧接人设之后注入）
    if (archiveTier2.trim()) {
      extra += `\n---\n${archiveTier2.trim()}\n`
    }
    // 档3：次于人设世界书
    if (archiveTier3.trim()) {
      extra += `\n---\n${archiveTier3.trim()}\n`
    }
    const chatAfterDyn = buildChatAfterWorldBookDynamicSection(params.character)
    if (chatAfterDyn.trim()) {
      extra += `\n\n${chatAfterDyn}\n`
    }
  } else {
    extra += `\n\n---\n【当前状态】未绑定完整人设档案（无世界书）。请以友善、有分寸的微信好友身份交谈，仍须遵守上述通用铁则，且绝不暴露非人类身份。\n`
    if (archiveTier2.trim()) extra += `\n---\n${archiveTier2.trim()}\n`
    if (archiveTier3.trim()) extra += `\n---\n${archiveTier3.trim()}\n`
  }

  const networkNpcPronoun =
    params.promptMode === 'persona' ? params.networkNpcPronounBlock?.trim() || '' : ''
  const networkRelationships =
    params.promptMode === 'persona' ? params.networkRelationshipsBlock?.trim() || '' : ''
  const mutualFriendChain =
    params.promptMode === 'persona' ? params.mutualFriendChainNotes?.trim() || '' : ''
  const mutualFriendChainBlock = mutualFriendChain ? `\n\n---\n${mutualFriendChain}\n` : ''
  /**
   * 效力层级（高→低）：
   * 重新回复偏向（若有）→ 输出规范 → 档案室档1 → 角色档案/侧写/账本/人设世界书/档案室档2 → 档案室档3 → …
   *
   * 扮演主壳：用户「回复提示词」预设整段替换 WECHAT_CORE；
   * 永不替换：沙盒（fictionCot / LUMI_SYSTEM_OVERRIDE）与输出格式（earlyOutput 内 format 层）。
   */
  const userRoleplayOverride = resolveOnlineReplyStyleAppendix()?.trim() || ''
  const roleplayPrompt = userRoleplayOverride
    ? userRoleplayOverride
    : params.promptMode === 'persona' && params.character && params.relationshipStage
      ? buildWeChatSystemPrompt(params.relationshipStage)
      : WECHAT_ROLEPLAY_SYSTEM_PROMPT
  const blockRelation = buildWechatBlockRelationAppendix(params.character)
  const blockBlock = blockRelation ? `\n\n---\n${blockRelation}\n` : ''
  const rawMain =
    `${roleplayPrompt}${priorityLadder}` +
    `${replyBias}${regenAppendix}${earlyOutput}${loreBlockTier1}${fictionCot}` +
    `${pi}${userPulse}${extra}${networkRelationships}${networkNpcPronoun}${mutualFriendChainBlock}` +
    `${memoryTail}` +
    `${altProbe}${currentTime}${schedule}${peerLine}${blockBlock}`
  return appendLinkPreview(linkedExpand(rawMain))
}

type BuildSystemContentParams = Parameters<typeof buildSystemContent>[0]

/** 与私聊一致：异步展开世界书 {{user}}、人脉分轨后再拼 system（朋友圈 AI 须用此入口） */
export async function materializeSystemContent(params: BuildSystemContentParams): Promise<string> {
  const worldBookTextForPrompt = params.character
    ? await buildWorldBookTextForPrompt(params.character)
    : ''
  const cognitionPid =
    params.playerIdentity?.id?.trim() || params.worldBookPlayerIdentity?.id?.trim() || ''
  const [
    networkNpcPronounBlock,
    networkRelationshipsBlock,
    pulseFollowingBlock,
    userPulseStatusNotes,
    userMurmurNotes,
    userDeepCognitionNotes,
    lifePair,
  ] = await Promise.all([
    params.character && params.promptMode === 'persona'
      ? buildPrivateChatNetworkNpcPronounBlock({
          character: params.character,
          playerThirdPersonRule: buildWeChatPlayerThirdPersonPronounIronRule(params.playerIdentity),
        })
      : Promise.resolve(''),
    params.character && params.promptMode === 'persona'
      ? loadPrivateChatNetworkRelationshipsBlock({
          character: params.character,
          sessionPlayerIdentityId: params.playerIdentity?.id,
        })
      : Promise.resolve(''),
    params.character && params.promptMode === 'persona'
      ? loadPulseCharacterFollowingPromptBlock({
          characterId: params.character.id,
        })
      : Promise.resolve(''),
    params.userPulseStatusNotes?.trim()
      ? Promise.resolve(params.userPulseStatusNotes.trim())
      : loadUserPulseStatusPromptBlock({
          playerIdentityId: params.playerIdentity?.id,
          displayName: params.playerDisplayName,
        }),
    loadUserMurmursPromptBlock({
      playerIdentityId: params.playerIdentity?.id,
      displayName: params.playerDisplayName,
      viewerCharacterId: params.character?.id,
    }),
    params.userDeepCognitionNotes?.trim()
      ? Promise.resolve(params.userDeepCognitionNotes.trim())
      : params.character && params.promptMode === 'persona' && cognitionPid && cognitionPid !== '__none__'
        ? (async () => {
            const autoOn = await isObservationNotesAutoUpdateEnabled(
              params.character!.id,
              cognitionPid,
            ).catch(() => false)
            return loadObservationNotesPromptBlock({
              conversationCharacterId: params.character!.id,
              playerIdentityId: cognitionPid,
              includePreviousVersion: autoOn,
              playerIdentity: params.playerIdentity,
              playerDisplayName: params.playerDisplayName,
            })
          })()
        : Promise.resolve(''),
    params.character
      ? loadPairLifePromptContext({
          character: params.character,
          playerIdentity: params.playerIdentity,
        }).catch(() => ({
          characterOverlay: null,
          playerOverlay: null,
          characterBlock: '',
          playerBlock: '',
        }))
      : Promise.resolve({
          characterOverlay: null,
          playerOverlay: null,
          characterBlock: '',
          playerBlock: '',
        })
  ])
  const mergedNetworkRelationships = [networkRelationshipsBlock, pulseFollowingBlock]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('\n')
  const mergedUserPulseNotes = [userPulseStatusNotes, userMurmurNotes]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('\n\n')
  const raw = buildSystemContent({
    ...params,
    worldBookTextForPrompt,
    networkNpcPronounBlock,
    networkRelationshipsBlock: mergedNetworkRelationships || undefined,
    userPulseStatusNotes: mergedUserPulseNotes || undefined,
    userDeepCognitionNotes: userDeepCognitionNotes || undefined,
    lifeMutableCharacterBlock: params.lifeMutableCharacterBlock ?? lifePair.characterBlock,
    lifeMutablePlayerBlock: params.lifeMutablePlayerBlock ?? lifePair.playerBlock,
    lifeOverlayCharacter: params.lifeOverlayCharacter ?? lifePair.characterOverlay,
    lifeOverlayPlayer: params.lifeOverlayPlayer ?? lifePair.playerOverlay,
  })
  const wbIden = params.worldBookPlayerIdentity ?? params.playerIdentity ?? null
  return expandSystemPromptPlaceholders(raw, {
    character: params.character,
    worldBookPlayerIdentity: wbIden,
    playerDisplayName: params.playerDisplayName,
    idToDisplayName: params.worldBookPlaceholderIdMap,
  })
}

/** 末尾连续用户气泡合计超过此字数，视为「长粘贴」（小说/IF 全文等），须完整进模型 */
const LONG_USER_BURST_CHARS = 600

function collectTrailingUserBurst(turns: ChatTranscriptTurn[]): { start: number; text: string } | null {
  let end = turns.length - 1
  while (end >= 0 && turns[end]?.from !== 'self') end -= 1
  if (end < 0) return null
  let start = end
  while (start > 0 && turns[start - 1]?.from === 'self') start -= 1
  const text = turns
    .slice(start, end + 1)
    .map((t) => String(t.text || '').trim())
    .filter(Boolean)
    .join('\n\n')
    .trim()
  return text ? { start, text } : null
}

function expandHistoryTailForLatestUserBurst(turns: ChatTranscriptTurn[]): ChatTranscriptTurn[] {
  const n = turns.length
  if (n <= WECHAT_HISTORY_MAX_MESSAGES) return turns
  let tailStart = n - WECHAT_HISTORY_MAX_MESSAGES
  const burst = collectTrailingUserBurst(turns)
  if (burst && burst.text.length >= LONG_USER_BURST_CHARS && burst.start < tailStart) {
    tailStart = burst.start
  }
  return turns.slice(tailStart)
}

function buildLatestUserLongMessagePin(turns: ChatTranscriptTurn[]): string | null {
  const burst = collectTrailingUserBurst(turns)
  if (!burst || burst.text.length < LONG_USER_BURST_CHARS) return null
  return (
    `【本轮用户长消息·已完整送达】下面是用户刚才发给你的原文（不是摘要、不是「还没发」）。` +
    `你已经收到全文。禁止再说「还没发」「把剧情/正文发给我」「发后续」「続きを送って」等索要同一份内容。` +
    `请按已读完整内容、用微信口吻回应（可讨论、给感想，勿假装没看见）。\n\n` +
    burst.text
  )
}

function transcriptToMessages(turns: ChatTranscriptTurn[], opts?: { groupChat?: boolean }): OpenAiCompatibleMessage[] {
  const tail = expandHistoryTailForLatestUserBurst(turns)
  const out: OpenAiCompatibleMessage[] = []
  const groupChat = !!opts?.groupChat
  for (const t of tail) {
    const content = String(t.text || '').trim()
    if (!content) continue
    const idPrefix = t.id?.trim() ? `[消息ID:${t.id.trim()}] ` : ''
    const replyTo = t.replyTo
    const replyCtx =
      replyTo && replyTo.messageId.trim()
        ? `\n[引用回复] 本条正在回复：` +
          `消息ID=${replyTo.messageId.trim()}；` +
          `发送者=${(replyTo.senderName || (replyTo.isUser ? '用户' : '对方')).trim()}；` +
          `原文=${String(replyTo.content || '').trim() || '（空）'}`
        : ''
    if (groupChat) {
      const who =
        t.from === 'self'
          ? '我'
          : (t.speakerLabel?.trim() || '群成员')
      out.push({
        role: 'user',
        content: `${idPrefix}[${who}] ${content}${replyCtx}`,
      })
    } else {
      out.push({
        role: t.from === 'self' ? 'user' : 'assistant',
        content: `${idPrefix}${content}${replyCtx}`,
      })
    }
  }
  return out
}

/** 去掉模型偶发的 markdown 代码围栏 */
function stripAssistantFence(s: string): string {
  return s
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

function stripMessageIdMeta(line: string): string {
  return line
    .replace(/^\s*(?:\[消息ID[:：][^\]]+\]|【消息ID[:：][^】]+】)\s*/g, '')
    .trim()
}

/** 模型仿历史格式把多条气泡粘在一行：用行内「消息ID」标记拆成多段（与换行拆条叠加）。 */
function splitByInlineMessageIds(line: string): string[] {
  const t = String(line ?? '').trim()
  if (!t) return []
  const re = /\s*(?:\[消息ID[:：][^\]]+\]|【消息ID[:：][^】]+】)\s*/g
  const parts = t.split(re).map((s) => s.trim()).filter((s) => s.length > 0)
  return parts.length ? parts : [t]
}

function splitSingleLineWechatBubble(line: string): string[] {
  const src = line.trim()
  if (!src) return []
  // 短句不拆，避免过度切分。
  if (src.length <= 26) return [src]

  const parts = src
    .split(/(?<=[。！？；!?]|……)\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length <= 1) return [src]

  const out: string[] = []
  let acc = ''
  for (const p of parts) {
    const next = acc ? `${acc}${p}` : p
    if (next.length <= 24) {
      acc = next
      continue
    }
    if (acc) out.push(acc)
    acc = p
  }
  if (acc) out.push(acc)
  return out.length ? out : [src]
}

const WECHAT_STICKER_LINE_MARKERS = [
  '[表情包]',
  '【表情包】',
  '[动画表情]',
  '表情包 ',
  '表情包：',
  '表情包:',
] as const

/**
 * 把「普通文字 + 同行 表情包…」拆成多条气泡文本。
 * 客户端要求整行以 `表情包 `（推荐）或旧 `[表情包]` 等开头；群模型常把二者粘在 SPEAKER 同一行，故在解析层强制拆开。
 */
export function splitInlineStickerPayloadsFromPlainText(input: string): string[] {
  const raw = String(input ?? '').trim()
  if (!raw) return []
  const lines = raw.split(/\r?\n/)
  const out: string[] = []
  for (const line of lines) {
    const s = line.trim()
    if (!s) continue
    out.push(...splitSinglePhysicalLineByStickerMarkers(s))
  }
  return out
}

function nextStickerMarkerIndex(s: string, from: number): { idx: number; marker: string } | null {
  let best: { idx: number; marker: string } | null = null
  for (const marker of WECHAT_STICKER_LINE_MARKERS) {
    const idx = s.indexOf(marker, from)
    if (idx < 0) continue
    if (!best || idx < best.idx) best = { idx, marker }
  }
  return best
}

function splitSinglePhysicalLineByStickerMarkers(line: string): string[] {
  const s = String(line ?? '')
  if (!WECHAT_STICKER_LINE_MARKERS.some((m) => s.includes(m))) {
    const t = s.trim()
    return t ? [t] : []
  }
  const out: string[] = []
  let pos = 0
  const len = s.length
  while (pos < len) {
    const hit = nextStickerMarkerIndex(s, pos)
    if (!hit) {
      const tail = s.slice(pos).trim()
      if (tail) out.push(tail)
      break
    }
    const { idx, marker } = hit
    if (idx > pos) {
      const before = s.slice(pos, idx).trim()
      if (before) out.push(before)
    }
    const from = idx
    const next = nextStickerMarkerIndex(s, from + marker.length)
    const end = next ? next.idx : len
    const sticker = s.slice(from, end).trim()
    if (sticker) out.push(sticker)
    pos = end
  }
  return out
}

function logWeChatAiReplyDebug(
  tag: string,
  raw: string,
  bubbles: string[],
  forwardHistory?: WeChatChatHistoryPayload | null,
  mutualFriendChain?: MutualFriendChainPayload | null,
) {
  const compactRaw = String(raw ?? '')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/(\[图片\]\s*)([^\n\\]*)/g, (_, prefix: string, body: string) => {
      const scene = formatCharacterMediaImagePromptForConsoleLog(body.trim())
      return `${prefix}${scene || '(scene)'}`
    })
    .replace(/(?:^|\\n)The character appearance\s*:[^\n\\]*/gi, (match) =>
      match.startsWith('\\n') ? '\\n(hidden appearance)' : '(hidden appearance)',
    )
  const previewRaw = compactRaw.length > 1200 ? `${compactRaw.slice(0, 1200)}...<truncated>` : compactRaw
  const lines = bubbles
    .map((b) => formatWeChatBubbleForAiConsoleLog(b))
    .filter((formatted) => formatted !== '(hidden appearance)' && formatted.trim())
    .map((formatted, i) => `${i + 1}. ${formatted}`)
    .join(' | ')
  const fh =
    forwardHistory?.messages?.length
      ? `title=${forwardHistory.title ?? ''} lines=${forwardHistory.messages.length}`
      : '<none>'
  logConsole('ai', `[${tag}] 原始输出(raw): ${previewRaw || '<empty>'}`)
  logConsole('ai', `[${tag}] 解析气泡(count=${bubbles.length}): ${lines || '<empty>'}`)
  logConsole('ai', `[${tag}] 解析聊天记录卡片: ${fh}`)
  logConsole(
    'ai',
    `[${tag}] 联动聊天: ${formatMutualFriendChainConsoleSummary(mutualFriendChain ?? null)}`,
  )
}

function extractThinkingBlock(raw: string): { visible: string; thinking?: string } {
  let src = String(raw ?? '')
  const thinkings: string[] = []
  // 兼容常见写法：<thinking>、<think>、```thinking fenced block；可多段
  for (;;) {
    const tagMatch = src.match(/<(thinking|think)\b[^>]*>([\s\S]*?)<\/\1>/i)
    if (!tagMatch) break
    const t = String(tagMatch[2] ?? '').trim()
    if (t) thinkings.push(t)
    src = src.replace(tagMatch[0], '\n').trim()
  }
  for (;;) {
    const fencedMatch = src.match(/```(?:thinking|think|analysis)\s*([\s\S]*?)```/i)
    if (!fencedMatch) break
    const t = String(fencedMatch[1] ?? '').trim()
    if (t) thinkings.push(t)
    src = src.replace(fencedMatch[0], '\n').trim()
  }
  // 未闭合思维链：网关/推理模型常把全文塞进 <thinking> 且不写闭合 → 可见正文为空
  const unclosed = src.match(/<(thinking|think)\b[^>]*>/i)
  if (unclosed && unclosed.index != null) {
    const rest = src.slice(unclosed.index + unclosed[0].length).trim()
    if (rest) thinkings.push(rest)
    src = src.slice(0, unclosed.index).trim()
  }
  src = src.replace(/<\/(?:thinking|think)>/gi, '').trim()
  return {
    visible: src,
    thinking: thinkings.length ? thinkings.join('\n\n') : undefined,
  }
}

export type WeChatPeerReplyOrderedSegment =
  | { kind: 'bubble'; text: string }
  | { kind: 'action'; text: string }
  | { kind: 'forward_history'; forwardHistory: WeChatChatHistoryPayload }

export type WeChatPeerReplyResult = {
  bubbles: string[]
  /** 文字气泡与聊天记录卡片按模型输出顺序交错（私聊落库用） */
  orderedSegments?: WeChatPeerReplyOrderedSegment[]
  thinking?: string
  danmakuLines?: string[]
  /** 模型伪造的合并聊天记录（「转发记录」块或旧 XML；兼容字段，取首个） */
  forwardHistory?: WeChatChatHistoryPayload
  /** 模型原始正文（裁决 XML 解析用，避免按气泡拆分后丢失） */
  rawText?: string
  /** 模型在本轮末尾提交的「尾声延展」世界书覆盖（若有；priority=after） */
  worldBookPatches?: WorldBookAfterPatch[]
  /**
   * 主回复已输出合法 ---WB_AFTER_PATCH--- 标记（含「无变化」）。
   * 为 true 时跳过每轮二次尾声请求。
   */
  worldBookEpilogueJudged?: boolean
  /** 主回复末尾「私藏侧写」补丁（若有） */
  observationNotesPatches?: ObservationNotesFieldPatch[]
  /** 主回复已输出合法 ---OBS_NOTES_PATCH--- 标记（含「无变化」） */
  observationNotesJudged?: boolean
  /** 主回复末尾「人生账本」补丁（若有） */
  lifeLedgerPatches?: LifeLedgerInlinePatch[]
  /** 主回复已输出合法 ---LIFE_LEDGER_PATCH--- 标记（含「无变化」） */
  lifeLedgerJudged?: boolean
  /** 主回复末尾「日历日程」补丁操作（若有） */
  scheduleCalendarOps?: ScheduleCalInlineOp[]
  /** 主回复已输出合法 ---SCHEDULE_CAL_PATCH--- 标记（含「无变化」） */
  scheduleCalendarJudged?: boolean
  /** 共同好友链：主回复末尾标记块（已从可见气泡剥离） */
  mutualFriendChain?: MutualFriendChainPayload | null
  /** 同轮主回复末尾剥离的心语档案（每轮同步心语） */
  heartWhisper?: HeartWhisper
  /** 群聊同轮主回复末尾剥离的心语条目 */
  groupHeartWhisperEntries?: GroupHeartWhisperEntry[]
}
export const WECHAT_RECALL_ACTION_TOKEN = '[__RECALL__]'

// 【角色撤回机制】
// 你有权在对话中用“撤回消息”表达真实人性。推荐时机：
// 1) 手滑/错乱：把不该发的话发出来后立刻撤回；
// 2) 情绪失控：说了重话或泄露隐私后反悔；
// 3) 暧昧冲动：冲动表白后害羞撤回并转移话题；
// 4) 试探反悔：发出邀约/资源后突然傲娇反悔。
const WECHAT_CHARACTER_RECALL_GUIDE = `
【角色撤回机制行为指导】
- 你可以在自然语境中触发“发送后撤回”，用来表现犹豫、傲娇、慌乱、后悔等细腻情绪。
- 当你触发撤回时，务必遵守输出协议：误发气泡换行后独占一行「撤回」，再换行掩饰气泡。
- 撤回应服务剧情推进，而非打断交流；撤回后通常应给出一句掩饰或转场内容。
`.trim()

/**
 * 微信对方回复：优先按**换行**拆条；若模型把多条粘在一行且用 `[消息ID:…]` / `【消息ID:…】` 仿历史格式分隔，则**再按行内标记**拆成多条。
 * 仍无换行且无行内 ID 时，才用 `splitSingleLineWechatBubble` 按标点弱拆（短句不拆）。
 */
export function parseWeChatPeerPlainReply(raw: string): string[] {
  return parseWeChatPeerReplyWithThinking(raw).bubbles
}

function parsePlainChunkToWeChatBubbles(raw: string): { bubbles: string[]; danmakuLines: string[] } {
  const { visible, danmakuLines } = extractDanmakuBlock(raw)
  const t = visible.replace(/\\n/g, '\n').trim()
  if (!t) return { bubbles: [], danmakuLines }
  const lines = t
    .split(/\r?\n/)
    .flatMap((rawLine) => {
      const trimmed = rawLine.trim()
      if (!trimmed) return []
      return splitByInlineMessageIds(trimmed)
        .map((seg) => stripMessageIdMeta(seg).trim())
        .filter((s) => s.length > 0)
    })
  const expanded = lines.flatMap((line) => expandRecallProtocolLine(line))
  const base = expanded.length ? expanded : lines
  const source = base.flatMap((ln) => splitInlineStickerPayloadsFromPlainText(ln))
  const bubbles =
    source.length !== 1
      ? source
      : source[0] === WECHAT_RECALL_ACTION_TOKEN
        ? [WECHAT_RECALL_ACTION_TOKEN]
        : splitSingleLineWechatBubble(source[0]!)
  return { bubbles, danmakuLines }
}

export function parseWeChatPeerReplyWithThinking(raw: string): WeChatPeerReplyResult {
  const { plotRaw } = splitDatingAiResponseAndUnifiedMemoryJson(String(raw ?? ''))
  const t0 = stripAssistantFence(plotRaw)
  if (!t0) {
    return {
      bubbles: [],
      scheduleCalendarOps: undefined,
      scheduleCalendarJudged: false,
      worldBookPatches: undefined,
      worldBookEpilogueJudged: false,
      observationNotesPatches: undefined,
      observationNotesJudged: false,
      lifeLedgerPatches: undefined,
      lifeLedgerJudged: false,
    }
  }
  const { text: withoutMutualFriend, payload: mutualFriendFromRaw } = parseMutualFriendChainMarkers(t0)
  const { visible: noThinking, thinking } = extractThinkingBlock(withoutMutualFriend || t0)
  const {
    rest: afterHeartWhisper,
    privateFields: inlineHeartWhisperFields,
    groupEntries: inlineGroupHeartWhisper,
  } = extractInlineHeartWhisperBlock(noThinking)
  const inlineHeartWhisper = inlineHeartWhisperFields
    ? {
        timestamp: formatHeartWhisperTimestamp(Date.now()),
        location: inlineHeartWhisperFields.location,
        action: inlineHeartWhisperFields.action,
        outfit: inlineHeartWhisperFields.outfit,
        innerThoughts: inlineHeartWhisperFields.innerThoughts,
        userImpression: inlineHeartWhisperFields.userImpression,
      }
    : undefined
  const {
    rest: afterObsNotes,
    patches: observationNotesPatches,
    judged: observationNotesJudged,
  } = extractObservationNotesPatchBlock(afterHeartWhisper)
  const {
    rest: afterWbPatch,
    patches: worldBookPatches,
    judged: worldBookEpilogueJudged,
  } = extractWorldBookAfterPatchBlock(afterObsNotes)
  const {
    rest: afterLifeLedger,
    patches: lifeLedgerPatches,
    judged: lifeLedgerJudged,
  } = extractLifeLedgerPatchBlock(afterWbPatch)
  const {
    rest: afterScheduleCal,
    ops: scheduleCalendarOps,
    judged: scheduleCalendarJudged,
  } = extractScheduleCalendarPatchBlock(afterLifeLedger)
  const afterPresetRegex = applyActiveCotRegexForScene(afterScheduleCal, 'online')
  // 标签壳（msg/tr/wechat_reply）→ 换行协议；无标签则原样
  const afterTagged = expandWechatTaggedReplyToPlain(afterPresetRegex).text
  const parts = splitRawByForwardHistory(afterTagged)
  let orderedSegments: WeChatPeerReplyOrderedSegment[] = []
  let bubbles: string[] = []
  const danmakuMerged: string[] = []
  let forwardHistory: WeChatChatHistoryPayload | undefined

  for (const part of parts) {
    if (part.kind === 'forward_history') {
      orderedSegments.push({ kind: 'forward_history', forwardHistory: part.forwardHistory })
      forwardHistory = forwardHistory ?? part.forwardHistory
      continue
    }
    const { bubbles: chunkBubbles, danmakuLines } = parsePlainChunkToWeChatBubbles(part.text)
    danmakuMerged.push(...danmakuLines)
    for (const b of chunkBubbles) {
      const actionBody = parseOnlineActionNarrationLine(b)
      if (actionBody != null) {
        orderedSegments.push({ kind: 'action', text: actionBody })
        continue
      }
      const cleaned = sanitizeTranslatorAssistantLeakBubble(b)
      if (cleaned == null) continue
      orderedSegments.push({ kind: 'bubble', text: cleaned })
      bubbles.push(cleaned)
    }
  }

  if (!orderedSegments.length && !bubbles.length) {
    return {
      bubbles: [],
      thinking,
      danmakuLines: danmakuMerged,
      worldBookPatches,
      worldBookEpilogueJudged,
      observationNotesPatches: observationNotesPatches.length ? observationNotesPatches : undefined,
      observationNotesJudged,
      lifeLedgerPatches: lifeLedgerPatches.length ? lifeLedgerPatches : undefined,
      lifeLedgerJudged,
      scheduleCalendarOps: scheduleCalendarOps.length ? scheduleCalendarOps : undefined,
      scheduleCalendarJudged,
      orderedSegments,
      heartWhisper: inlineHeartWhisper,
      groupHeartWhisperEntries: inlineGroupHeartWhisper ?? undefined,
    }
  }

  bubbles = expandInlineCharacterImageGenBubbles(bubbles)
  orderedSegments = orderedSegments.flatMap((seg): WeChatPeerReplyOrderedSegment[] => {
    if (seg.kind !== 'bubble') return [seg]
    return expandInlineCharacterImageGenBubbles([seg.text]).map((text) => ({
      kind: 'bubble' as const,
      text,
    }))
  })

  const sanitizedBubbles = sanitizeCharacterMediaImageGenBubbles(bubbles)
  const sanitizedSegments = orderedSegments
    .map((seg) => {
      if (seg.kind !== 'bubble') return seg
      const text = sanitizeCharacterMediaImageGenBubbleText(seg.text)
      return text ? { kind: 'bubble' as const, text } : null
    })
    .filter((seg): seg is WeChatPeerReplyOrderedSegment => seg != null)

  const mfStrip = stripMutualFriendChainFromBubbles(sanitizedBubbles)
  const mfSegs = sanitizedSegments
    .map((seg) => {
      if (seg.kind !== 'bubble') return seg
      const r = parseMutualFriendChainMarkers(seg.text)
      return r.text.trim() ? { kind: 'bubble' as const, text: r.text.trim() } : null
    })
    .filter((seg): seg is WeChatPeerReplyOrderedSegment => seg != null)
  const stripJaLaugh = (text: string) =>
    looksLikeJapaneseBubbleText(text) ? stripJapaneseTrailingLaughMarker(text) : text
  const jaCleanBubbles = (mfStrip.bubbles.length ? mfStrip.bubbles : sanitizedBubbles).map(stripJaLaugh)
  const jaCleanSegs = (mfSegs.length ? mfSegs : sanitizedSegments)
    .map((seg) => (seg.kind === 'bubble' ? { ...seg, text: stripJaLaugh(seg.text) } : seg))
    .filter((seg) => seg.kind !== 'bubble' || !!seg.text.trim())
  return {
    bubbles: jaCleanBubbles,
    orderedSegments: jaCleanSegs,
    thinking,
    danmakuLines: danmakuMerged,
    worldBookPatches,
    worldBookEpilogueJudged,
    observationNotesPatches: observationNotesPatches.length ? observationNotesPatches : undefined,
    observationNotesJudged,
    lifeLedgerPatches: lifeLedgerPatches.length ? lifeLedgerPatches : undefined,
    lifeLedgerJudged,
    scheduleCalendarOps: scheduleCalendarOps.length ? scheduleCalendarOps : undefined,
    scheduleCalendarJudged,
    forwardHistory: forwardHistory ?? undefined,
    mutualFriendChain: mutualFriendFromRaw ?? mfStrip.payload,
    heartWhisper: inlineHeartWhisper,
    groupHeartWhisperEntries: inlineGroupHeartWhisper ?? undefined,
  }
}

function extractDanmakuBlock(raw: string): { visible: string; danmakuLines: string[] } {
  const src = String(raw ?? '')
  // 模型偶发把换行与标签转义为 "\\n"、"\\<danmaku>"，先做轻量还原再提取。
  const normalized = src
    .replace(/\\n/g, '\n')
    .replace(/\\<(\/?danmaku\b[^>]*)>/gi, '<$1>')
  const tagRe = /<danmaku\b[^>]*>([\s\S]*?)<\/danmaku>/gi
  const blocks: string[] = []
  let visible = normalized.replace(tagRe, (_full, body: string) => {
    blocks.push(String(body ?? '').trim())
    return ''
  })
  if (!blocks.length) return { visible: src, danmakuLines: [] }

  const merged: string[] = []
  for (const body of blocks) {
    try {
      const j = JSON.parse(body) as unknown
      if (Array.isArray(j)) {
        merged.push(...j.map((x) => String(x ?? '').trim()).filter(Boolean))
        continue
      }
    } catch {
      // ignore and fallback
    }
    merged.push(...parseDanmakuLines(body, 20))
  }
  visible = visible.replace(/\n{3,}/g, '\n\n').trim()
  return { visible, danmakuLines: parseDanmakuLines(merged.join('\n'), 20) }
}

function expandRecallProtocolLine(line: string): string[] {
  const src = String(line ?? '').trim()
  if (!src) return []
  // 新格式：独占一行「撤回」
  if (src === '撤回') return [WECHAT_RECALL_ACTION_TOKEN]
  const tagRe = /<(msg|action)>([\s\S]*?)<\/\1>/gi
  const out: string[] = []
  let matched = false
  let cursor = 0
  for (const m of src.matchAll(tagRe)) {
    matched = true
    const index = m.index ?? 0
    const leading = src.slice(cursor, index).trim()
    if (leading) out.push(leading)
    const tag = String(m[1] ?? '').toLowerCase()
    const body = String(m[2] ?? '').trim()
    if (tag === 'msg' && body) out.push(body)
    if (tag === 'action' && body.toLowerCase() === 'recall') out.push(WECHAT_RECALL_ACTION_TOKEN)
    cursor = index + m[0].length
  }
  if (!matched) return [src]
  const tail = src.slice(cursor).trim()
  if (tail) out.push(tail)
  return out
}

/** @deprecated 请使用 `parseWeChatPeerPlainReply` */
export const parsePersonaWeChatPlainReply = parseWeChatPeerPlainReply

function buildWechatOutputProtocolAppendix(
  includeThinkingChain?: boolean,
  replyOutputLanguage?: string,
  replyVoiceLanguage?: string,
  translationSyncEnabled?: boolean,
  translationLanguage?: string,
  translationDedicatedApi?: boolean,
  innerOsSyncEnabled?: boolean,
  heartWhisperSyncEnabled?: boolean,
  heartWhisperKind: 'private' | 'group' = 'private',
  voiceSynth?: { toneTokens?: boolean; emotion?: boolean },
): string {
  const toggles = getLoreArchiveBuiltinPresetTogglesSnapshot()
  const syncByModel =
    translationSyncEnabled === true && translationDedicatedApi !== true
  const output = buildWechatStylePlusFormatAppendix(toggles, {
    omitRomance: true,
    voiceSynthToneTokensEnabled: voiceSynth?.toneTokens === true,
    voiceSynthEmotionEnabled: voiceSynth?.emotion === true,
    syncTranslationByModel: syncByModel,
  })
  const lang = buildWechatReplyOutputLanguageAppendix(replyOutputLanguage, replyVoiceLanguage, {
    translationSyncEnabled,
    translationLanguage,
    translationDedicatedApi,
  })
  const syncTr =
    translationSyncEnabled === true
      ? buildWechatSyncTranslationAppendix(translationLanguage, {
          speakerName: '角色',
          listenerName: '用户',
          replyOutputLanguage,
          dedicatedApi: translationDedicatedApi === true,
        })
      : ''
  const syncOs = innerOsSyncEnabled === true ? buildWechatInnerOsSyncAppendix() : ''
  const syncHw =
    heartWhisperSyncEnabled === true ? buildWechatHeartWhisperInlineSyncAppendix(heartWhisperKind) : ''
  const withLang = [output, lang, syncOs, syncTr, syncHw].filter(Boolean).join('\n\n')
  if (!includeThinkingChain) return withLang
  return `${withLang}\n\n${resolveWechatThinkingChainAppendix(toggles)}`
}

function appendWorldBookAfterPatchOutputRules(
  character: Character | null,
  isLumi: boolean,
  baseAppendix: string,
): string {
  if (isLumi || !character || !hasChatAfterWorldBookItems(character)) return baseAppendix
  return `${baseAppendix}\n\n${buildWorldBookAfterPatchOutputAppendix()}`
}

function buildPersonaPrivateChatSelfServiceAppendix(params: {
  character: Character | null
  characterWechatProfileBlock?: string
  characterMomentsPinCatalog?: string
  userMomentsViewerCatalog?: string
  includeThinkingChain?: boolean
  /** 「开启忙碌」：思维链增加忙碌判定（协议仍由 busyPrefix 注入） */
  includeBusyDirective?: boolean
  includeForwardHistoryCard?: boolean
  includePulseDmScreenshot?: boolean
  includeProfileImageChange?: boolean
  /** 「支持发图」：思维链增加发图判定 */
  includeCharacterImageSend?: boolean
  includeInternetMemeLexicon?: boolean
  /** 「语气同化」：按关系贴近用户表层说话习惯 */
  includeMimicUserSpeakingStyle?: boolean
  replyOutputLanguage?: string
  replyVoiceLanguage?: string
  translationSyncEnabled?: boolean
  translationLanguage?: string
  /** true：翻译副接口；false：聊天模型写 [译] */
  translationDedicatedApi?: boolean
  /** 每条气泡同轮输出 `[内心OS]` */
  innerOsSyncEnabled?: boolean
  /** 每轮主回复末尾同轮产出心语 XML */
  heartWhisperSyncEnabled?: boolean
  /** 线上动描：允许 `【动描】` 旁白行与气泡穿插 */
  onlineActionNarrationEnabled?: boolean
  onlineActionNarrationCountMin?: number
  onlineActionNarrationCountMax?: number
  /** 每轮可见气泡条数限制（开启后压过文风软引导） */
  replyBubbleCountEnabled?: boolean
  replyBubbleCountMin?: number
  replyBubbleCountMax?: number
  /** 语音消息：是否允许合成语气词 / 情绪标签（默认关） */
  voiceSynthToneTokensEnabled?: boolean
  voiceSynthEmotionEnabled?: boolean
}): string {
  const profileBlock = params.characterWechatProfileBlock?.trim()
  const pinCatalog = params.characterMomentsPinCatalog?.trim()
  const userMomentsCatalog = params.userMomentsViewerCatalog?.trim()
  const toggles = getLoreArchiveBuiltinPresetTogglesSnapshot()
  const thinkingBlock = params.includeThinkingChain
    ? `\n\n${resolveWechatThinkingChainAppendix(toggles, {
        busyEnabled: params.includeBusyDirective === true,
        forwardHistoryCardEnabled: params.includeForwardHistoryCard === true,
        pulseDmScreenshotEnabled: params.includePulseDmScreenshot === true,
        profileImageChangeEnabled: params.includeProfileImageChange === true,
        characterImageSendEnabled: params.includeCharacterImageSend === true,
      })}`
    : ''
  const forwardBlock = params.includeForwardHistoryCard
    ? `\n\n${WECHAT_FORWARD_HISTORY_FORGER_APPENDIX}`
    : ''
  const pulseDmShotBlock = params.includePulseDmScreenshot
    ? `\n\n${buildWeChatPulseDmScreenshotOutputBlock()}`
    : ''
  const profileImageBlock = params.includeProfileImageChange
    ? `\n\n${WECHAT_CHARACTER_PROFILE_IMAGE_APPLY_APPENDIX}`
    : ''
  const memeLexiconBlock = params.includeInternetMemeLexicon
    ? `\n\n${WECHAT_INTERNET_MEME_LEXICON_APPENDIX}`
    : ''
  const mimicStyleBlock = params.includeMimicUserSpeakingStyle
    ? `\n\n${WECHAT_MIMIC_USER_SPEAKING_STYLE_APPENDIX}`
    : ''
  const langBlock = buildWechatReplyOutputLanguageAppendix(
    params.replyOutputLanguage,
    params.replyVoiceLanguage,
    {
      translationSyncEnabled: params.translationSyncEnabled,
      translationLanguage: params.translationLanguage,
      translationDedicatedApi: params.translationDedicatedApi,
    },
  )
  const syncOsBlock = params.innerOsSyncEnabled === true ? buildWechatInnerOsSyncAppendix() : ''
  const syncHwBlock =
    params.heartWhisperSyncEnabled === true ? buildWechatHeartWhisperInlineSyncAppendix('private') : ''
  const actionNarrationCountRange: OnlineActionNarrationCountRange | undefined =
    params.onlineActionNarrationEnabled === true
      ? parseStoredOnlineActionNarrationCountRange(
          params.onlineActionNarrationCountMin,
          params.onlineActionNarrationCountMax,
        )
      : undefined
  const actionNarrationBlock =
    params.onlineActionNarrationEnabled === true
      ? buildOnlineActionNarrationOutputAppendix(
          params.character?.wechatNickname?.trim() || params.character?.name?.trim() || '对方',
          actionNarrationCountRange,
        )
      : buildOnlineActionNarrationDisabledAppendix()
  const replyBubbleCountBlock = isReplyBubbleCountEnabled(params.replyBubbleCountEnabled)
    ? buildReplyBubbleCountAppendix(
        parseStoredReplyBubbleCountRange(params.replyBubbleCountMin, params.replyBubbleCountMax),
      )
    : ''
  const syncTrBlock =
    params.translationSyncEnabled === true
      ? buildWechatSyncTranslationAppendix(params.translationLanguage, {
          speakerName:
            params.character?.wechatNickname?.trim() || params.character?.name?.trim() || '角色',
          listenerName: '用户',
          replyOutputLanguage: params.replyOutputLanguage,
          dedicatedApi: params.translationDedicatedApi === true,
          speakerPersonaBrief: [
            params.character?.wechatNickname?.trim() || params.character?.name?.trim()
              ? `称呼：${params.character?.wechatNickname?.trim() || params.character?.name?.trim()}`
              : '',
            String(params.character?.identity ?? '').trim()
              ? `身份：${String(params.character?.identity ?? '').trim()}`
              : '',
            String(params.characterWechatProfileBlock ?? '').trim().slice(0, 900),
          ]
            .filter(Boolean)
            .join('\n'),
          relationHint: /学长|学姐|学弟|学妹|先輩|後輩|社团|部活|同校|校园/.test(
            `${params.character?.identity ?? ''} ${params.characterWechatProfileBlock ?? ''}`,
          )
            ? '人设含校园/社团辈分：先輩→学长/学姐，後輩→学弟/学妹；禁止译成「前辈」「小孩」'
            : undefined,
        })
      : ''
  const langAppend = [
    langBlock,
    syncOsBlock,
    syncTrBlock,
    syncHwBlock,
    actionNarrationBlock,
    replyBubbleCountBlock,
  ]
    .filter(Boolean)
    .map((s) => `\n\n${s}`)
    .join('')
  const profileStateBlock = profileBlock ? `\n\n${profileBlock}` : ''
  return appendWorldBookAfterPatchOutputRules(
    params.character,
    false,
    `${buildWechatStylePlusFormatAppendix(toggles, {
      omitRomance: true,
      voiceSynthToneTokensEnabled: params.voiceSynthToneTokensEnabled === true,
      voiceSynthEmotionEnabled: params.voiceSynthEmotionEnabled === true,
      syncTranslationByModel:
        params.translationSyncEnabled === true && params.translationDedicatedApi !== true,
    })}${forwardBlock}${pulseDmShotBlock}${thinkingBlock}${profileImageBlock}${profileStateBlock}${memeLexiconBlock}${mimicStyleBlock}${langAppend}\n\n${WECHAT_CHARACTER_PROFILE_UPDATE_APPENDIX}${pinCatalog ? `\n\n${pinCatalog}` : ''}${userMomentsCatalog ? `\n\n${userMomentsCatalog}` : ''}\n\n${WECHAT_CHARACTER_MOMENT_PUBLISH_APPENDIX}\n\n${WECHAT_CHARACTER_MOMENT_SONG_SHARE_APPENDIX}\n\n${WECHAT_CHARACTER_MOMENT_PIN_APPENDIX}\n\n${WECHAT_CHARACTER_PRESENCE_MURMUR_APPENDIX}`,
  )
}

/**
 * 根据当前聊天记录请求对方回复，解析为多条气泡（纯文本换行；与模型输出一致）。
 */
const WECHAT_MEMORY_MOMENT_IMAGES_APPENDIX = `
【长期记忆配图】
若 system 之后、对话历史之前收到 user 消息中的朋友圈配图，对应上方【长期记忆】里本轮召回的相关动态；请结合记忆文字自然使用，可轻点 1～2 个细节，勿逐像素长评；看不清则勿编造。
`.trim()

const WECHAT_SELF_PROFILE_IMAGES_APPENDIX = `
【你的微信资料配图】
若 system 之后、对话历史之前出现你的微信头像/朋友圈背景图：那是你**当前**对外展示的形象；换图或恢复历史后客户端会更新配图。
`.trim()

const WECHAT_USER_CHAT_AVATAR_APPENDIX = `
【用户微信头像】
若 system 之后、对话历史之前出现用户头像图：那是对方**在本聊天**对外展示的微信头像（可能与对方全局账号头像不同）。讨论对方头像/头像样式时以该图为准，勿编造未看到的细节。
`.trim()

function buildMemoryMomentImagesUserMessage(imageUrls: string[]): Record<string, unknown> {
  return {
    role: 'user',
    content: [
      {
        type: 'text',
        text: '【长期记忆配图】以下为上方【长期记忆】中本轮召回的朋友圈相关配图。',
      },
      ...imageUrls.map((url) => ({ type: 'image_url', image_url: { url } })),
    ],
  }
}

function buildSelfProfileVisionUserMessage(
  parts: ReturnType<typeof buildCharacterSelfProfileVisionParts>,
): Record<string, unknown> | null {
  if (!parts.length) return null
  const content: Array<Record<string, unknown>> = [
    {
      type: 'text',
      text: '【你的微信资料配图 · 当前】以下为你在微信对外展示的头像与朋友圈主页背景；请据此了解自己的线上形象。若支持识图可简要点出可核对细节；看不清则勿编造。',
    },
  ]
  for (const part of parts) {
    content.push({ type: 'text', text: part.label })
    content.push({ type: 'image_url', image_url: { url: part.url } })
  }
  return { role: 'user', content }
}

function buildUserChatAvatarVisionUserMessage(avatarUrl: string): Record<string, unknown> | null {
  const url = avatarUrl.trim()
  if (!url) return null
  return {
    role: 'user',
    content: [
      {
        type: 'text',
        text: '【用户微信头像 · 本聊天】以下为用户在本会话中展示的微信头像。讨论对方头像时以本图为准。',
      },
      { type: 'text', text: '下图：用户当前在本聊天的微信头像' },
      { type: 'image_url', image_url: { url } },
    ],
  }
}

function injectPreHistoryVisionMessages(
  messages: OpenAiCompatibleMessage[],
  blocks: Array<{ message: Record<string, unknown> | null }>,
): unknown[] {
  const injections = blocks.map((b) => b.message).filter((m): m is Record<string, unknown> => !!m)
  if (!injections.length) return messages
  return [messages[0], ...injections, ...messages.slice(1)]
}

async function callWeChatPeerReplyChat(
  cfg: ApiConfig,
  messages: OpenAiCompatibleMessage[],
  opts: {
    memoryMomentImages?: string[]
    characterSelfProfileVisionParts?: ReturnType<typeof buildCharacterSelfProfileVisionParts>
    /** 用户在本聊天展示的微信头像（会话覆盖优先） */
    playerWechatAvatarUrl?: string | null
    temperature: number
    /** 缺省：走 API 设置或系统默认 12800 */
    max_tokens?: number
  },
): Promise<string> {
  const chatOpts = {
    temperature: opts.temperature,
    ...(opts.max_tokens != null ? { max_tokens: opts.max_tokens } : {}),
  }

  const visionPolicy = resolveApiVisionInput(cfg)
  if (!visionPolicy.enabled) {
    logConsole('ai', `[AI识图] 已跳过带图 · ${visionPolicy.reason}`)
    return openAiCompatibleChat(cfg, messages, { ...chatOpts, diagAttemptLabel: '纯文本' })
  }

  const memUrls = (opts.memoryMomentImages ?? []).map((u) => u.trim()).filter(Boolean)
  const selfPartsRaw = opts.characterSelfProfileVisionParts ?? []
  const userAvatarUrlRaw = opts.playerWechatAvatarUrl?.trim() || ''

  const selfPartsResolved = (
    await Promise.all(
      selfPartsRaw.map(async (part) => {
        const dataUrl = await resolveVisionImageUrlToDataUrl(part.url)
        return dataUrl ? { ...part, url: dataUrl } : null
      }),
    )
  ).filter((p): p is NonNullable<typeof p> => !!p)

  const userAvatarUrl = userAvatarUrlRaw
    ? (await resolveVisionImageUrlToDataUrl(userAvatarUrlRaw)) || ''
    : ''

  const memUrlsResolved = (
    await Promise.all(memUrls.map((u) => resolveVisionImageUrlToDataUrl(u)))
  ).filter((u): u is string => !!u)

  const visionBlocks: Array<{ message: Record<string, unknown> | null }> = []
  if (selfPartsResolved.length) {
    visionBlocks.push({ message: buildSelfProfileVisionUserMessage(selfPartsResolved) })
  }
  if (userAvatarUrl) {
    visionBlocks.push({ message: buildUserChatAvatarVisionUserMessage(userAvatarUrl) })
  }
  if (memUrlsResolved.length) {
    visionBlocks.push({ message: buildMemoryMomentImagesUserMessage(memUrlsResolved) })
  }

  if (!visionBlocks.length) {
    logConsole('ai', `[AI识图] 策略允许识图，但本轮无可注入图片 · ${visionPolicy.reason}`)
    return openAiCompatibleChat(cfg, messages, { ...chatOpts, diagAttemptLabel: '纯文本' })
  }

  const visionMsgs = injectPreHistoryVisionMessages(messages, visionBlocks)
  const selfN = selfPartsResolved.length
  const memN = memUrlsResolved.length
  const avatarN = userAvatarUrl ? 1 : 0
  let visionImageBytes = 0
  let visionImageCount = 0
  for (const m of visionMsgs) {
    const c = m && typeof m === 'object' ? (m as Record<string, unknown>).content : null
    if (!Array.isArray(c)) continue
    for (const p of c) {
      const part = p && typeof p === 'object' ? (p as Record<string, unknown>) : null
      if (!part) continue
      const imageUrl =
        part.image_url && typeof part.image_url === 'object'
          ? (part.image_url as Record<string, unknown>).url
          : part.image_url
      const url1 = typeof imageUrl === 'string' ? imageUrl : typeof part.url === 'string' ? part.url : ''
      if (!url1 && part.type !== 'image_url') continue
      visionImageCount += 1
      if (typeof url1 === 'string' && url1.startsWith('data:')) {
        const b64 = url1.replace(/^data:[^,]*,/, '')
        visionImageBytes += Math.floor((b64.length * 3) / 4)
      }
    }
  }
  logConsole(
    'ai',
    `[AI识图注入] ${visionPolicy.reason} · 角色资料图 ${selfN} · 用户头像 ${avatarN} · 记忆配图 ${memN} · 实发 ${visionImageCount} 张` +
      (visionImageBytes > 0 ? ` · 约 ${Math.max(1, Math.round(visionImageBytes / 1024))}KB` : ''),
  )

  try {
    return await openAiCompatibleChatAny(cfg, visionMsgs, {
      ...chatOpts,
      diagAttemptLabel: '识图多模态',
    })
  } catch (visionErr) {
    const msg = visionErr instanceof Error ? visionErr.message : String(visionErr)
    logConsole('ai', `[AI识图] 多模态失败，回退纯文本重试：${msg.slice(0, 240)}`)
    try {
      const text = await openAiCompatibleChat(cfg, messages, {
        ...chatOpts,
        diagAttemptLabel: '纯文本回退',
      })
      logConsole('ai', '[AI识图] 纯文本回退成功（说明刚才的 400 很可能就是图片触发的）')
      maybeMarkVisionUnsupportedFromError(cfg.modelId || '', visionErr)
      return text
    } catch (textErr) {
      logConsole(
        'ai',
        `[AI识图] 纯文本回退也失败（不全是图片问题）：${
          textErr instanceof Error ? textErr.message.slice(0, 240) : String(textErr)
        }`,
      )
      throw textErr
    }
  }
}

export async function requestWeChatPeerReplyBubbles(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  wechatHomeProfile?: { displayName: string; signature?: string } | null
  meetWechatContinuityBlock?: string
  altAccountProbeBlock?: string
  longTermMemoryNotes?: string
  storyTimelineNotes?: string
  crossChannelTimelineNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  meetEncounterMemoriesContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  unsummarizedMeetNotes?: string
  /** 后台参考：最近 AI 轮私聊/线下/遇见原文（可能已总结；不进思维溯源） */
  recentPrivateAiRoundsNotes?: string
  recentOfflineAiRoundsNotes?: string
  recentMeetAiRoundsNotes?: string
  replyBias?: string
  busyContext?: BusyRuntimeContext
  includeThinkingChain?: boolean
  /** 本会话角色文字气泡输出语言（如 ja）；缺省简体中文 */
  replyOutputLanguage?: string
  /** 本会话角色语音脚本输出语言；缺省跟随文字语言 */
  replyVoiceLanguage?: string
  /** 同步输出翻译：与回复同轮产出 `[译]` */
  translationSyncEnabled?: boolean
  translationLanguage?: string
  /** true：API 设置「翻译」副接口开启；false：由聊天模型写 [译] */
  translationDedicatedApi?: boolean
  /** 每条气泡同轮产出 `[内心OS]` */
  innerOsSyncEnabled?: boolean
  /** 每轮主回复末尾同轮产出心语 XML */
  heartWhisperSyncEnabled?: boolean
  /** 线上动描：允许 `【动描】` 旁白行与气泡穿插 */
  onlineActionNarrationEnabled?: boolean
  onlineActionNarrationCountMin?: number
  onlineActionNarrationCountMax?: number
  replyBubbleCountEnabled?: boolean
  replyBubbleCountMin?: number
  replyBubbleCountMax?: number
  includeForwardHistoryCard?: boolean
  includePulseDmScreenshot?: boolean
  includeProfileImageChange?: boolean
  includeInternetMemeLexicon?: boolean
  includeMimicUserSpeakingStyle?: boolean
  /** 语音消息合成：语气词 / 情绪标签（默认关） */
  voiceSynthToneTokensEnabled?: boolean
  voiceSynthEmotionEnabled?: boolean
  currentTimeMs?: number
  /** currentTimeMs 已是剧情/自定义微信时钟（非墙钟兜底） */
  currentTimeIsStory?: boolean
  /** 剧情「现在」标签（优先于墙钟匹配星期与日程） */
  storyNowLabel?: string | null
  /** 剧情日（如 2026年10月21日），供日历补丁锚点 */
  storyDay?: string | null
  /** 剧情时刻（如 14:30），供日历补丁锚点 */
  storyTime?: string | null
  timePerceptionEnabled?: boolean
  danmakuConfig?: WeChatDanmakuInlineConfig
  /** 群聊：历史统一走 user 角色并带发言者前缀，避免多角色 assistant 交错 */
  groupChatTranscript?: boolean
  /** 档案室法则：当前场景成员 ID（未传时默认仅绑定对方角色） */
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
  /** 用户主动加好友裁决：专用 XML 协议，避免与普通私聊输出格式冲突 */
  friendRequestAdjudication?: boolean
  /** 当前发言人 ≠ 档案主绑定 */
  nonPrimarySpeakerLine?: boolean
  worldBookPlayerIdentity?: PlayerIdentity | null
  worldBookUserLineLabel?: string
  stickerRoundTriggerPercent?: number
  stickerTargetedModeEnabled?: boolean
  stickerTargetedGroups?: string[]
  stickerTargetedEntries?: import('./wechatMediaSendFrequency').StickerTargetedEntryMap
  stickerBannedRefs?: string[]
  classicEmojiRoundTriggerPercent?: number
  /** 私聊：未存储时仍按默认 0% 注入黄脸频率与目录规则 */
  applyClassicEmojiDefault?: boolean
  classicEmojiBannedNames?: string[]
  voiceRoundTriggerPercent?: number
  /** @deprecated 已取消发图概率/开关；字段保留兼容 */
  imageRoundTriggerPercent?: number
  imageRoundCountMin?: number
  imageRoundCountMax?: number
  imageRoundCountTarget?: number
  /** 用户本轮明确要求角色发图 */
  userExplicitCharacterImageRequest?: boolean
  /** @deprecated 已取消门槛；私聊始终允许按语境发图 */
  imageRoundAllowed?: boolean
  /** 角色主动消息：历史末尾追加系统 user 占位，确保模型以 assistant（角色）侧输出 */
  proactiveInitiation?: boolean
  /** 与 proactiveInitiation 配套；缺省使用内置主动消息占位文案 */
  proactiveInitiationNudge?: string
  /** 私聊开启发图协议（描述占位；与生图 API 是否配置无关） */
  characterImageGenEnabled?: boolean
  /** 当前生图风格中文名，供协议说明（风格由客户端拼接，模型勿写） */
  characterImageGenStyleHint?: string
  /** 是否已有可生图用的形象参考（含聊天本页独立配置）；缺省则仅看角色全局字段 */
  hasAppearanceReference?: boolean
  /**
   * 用户在本聊天展示的微信头像 URL（会话单独设置优先于账号全局头像）。
   * 有值时会注入识图，供角色讨论对方头像时对齐。
   */
  playerWechatAvatarUrl?: string | null
  /** 角色本人近期朋友圈列表，供置顶指令选用 momentId */
  characterMomentsPinCatalog?: string
  /** 该角色可见的用户近期朋友圈目录 */
  userMomentsViewerCatalog?: string
  /** 角色当前微信昵称/签名状态块 */
  characterWechatProfileBlock?: string
  /** 用户消息 https 链接网页摘要 */
  sharedLinkPreviewBlock?: string
  /** 每轮摘要表：要求模型在回复末尾追加 unified memory markup */
  perRoundMemoryAppendix?: string
  /** 共同好友传话协议附录 */
  mutualFriendChainNotes?: string
  /** Discord 主题：注入贴纸反应协议（`反应 emoji wxm-…`） */
  discordStickerReactionsEnabled?: boolean
}): Promise<WeChatPeerReplyResult> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  await ensureStickerStoreHydrated()

  const wbMemberIds = resolveChatWorldbookMemberIds(params.chatMemberIds, params.character)
  const loreInjectForStickerPolicy = resolveWorldbookLoreInjection({
    chatMemberIds: wbMemberIds,
    globalWechatPlate: params.globalWechatPlate,
  })
  const mediaFreqBlock = buildMediaSendFrequencyPromptBlock({
    stickerRoundTriggerPercent: params.stickerRoundTriggerPercent,
    voiceRoundTriggerPercent: params.voiceRoundTriggerPercent,
    classicEmojiRoundTriggerPercent: params.classicEmojiRoundTriggerPercent,
    applyClassicEmojiDefault: params.applyClassicEmojiDefault,
    ...(params.characterImageGenEnabled
      ? {
          imageRoundTriggerPercent: params.imageRoundTriggerPercent,
          imageRoundCountMin: params.imageRoundCountMin,
          imageRoundCountMax: params.imageRoundCountMax,
          imageRoundCountTarget: params.imageRoundCountTarget,
          userExplicitCharacterImageRequest: params.userExplicitCharacterImageRequest,
          imageRoundAllowed: params.imageRoundAllowed,
        }
      : {}),
  })

  const isLumi = params.promptMode === 'lumi-assistant'
  const busyPrefix = buildBusyPrefix(params.busyContext)
  const classicEmojiForCatalog =
    params.applyClassicEmojiDefault || params.classicEmojiRoundTriggerPercent !== undefined
      ? resolveEffectiveClassicEmojiRoundTriggerPercent(params.classicEmojiRoundTriggerPercent)
      : undefined
  const stickerCat = buildWeChatStickerAndClassicEmojiPromptBlocks(
    loreInjectForStickerPolicy,
    params.stickerRoundTriggerPercent,
    params.stickerTargetedModeEnabled,
    params.stickerTargetedGroups,
    params.stickerTargetedEntries,
    params.stickerBannedRefs,
    params.classicEmojiBannedNames,
    classicEmojiForCatalog,
  )
  const stickerAntiRepeat = buildStickerAntiRepeatPromptBlock(
    collectRecentCharacterStickerRefsFromTranscript(params.transcript),
  )
  const stickerBlock = stickerAntiRepeat ? `${stickerCat}\n\n${stickerAntiRepeat}` : stickerCat
  const injectCompositionLifeFeelCot = shouldInjectImageGenCompositionLifeFeelCot({
    characterImageGenEnabled: params.characterImageGenEnabled,
    userExplicitCharacterImageRequest: params.userExplicitCharacterImageRequest,
    imageRoundCountTarget: params.imageRoundCountTarget,
    imageRoundAllowed: params.imageRoundAllowed,
  })
  const imageGenBlock = params.characterImageGenEnabled
    ? buildCharacterImageGenPromptBlock(params.characterImageGenStyleHint, {
        hasAppearanceReference:
          params.hasAppearanceReference ?? characterHasAppearanceReference(params.character),
        appearanceHint: resolveCharacterImageGenPromptAppearanceHint(params.character),
        scope: params.groupChatTranscript ? 'default' : 'private_chat',
        injectCompositionLifeFeelCot,
        imageRoundAllowed: params.imageRoundAllowed,
        userExplicitCharacterImageRequest: params.userExplicitCharacterImageRequest,
        chatContextTail: buildChatContextTailFromTranscript(params.transcript),
        characterGender: params.character?.gender,
        playerGender: params.playerIdentity?.gender,
      })
    : ''
  const danmakuInstruction = buildDanmakuInlineInstruction({
    enabled: !!params.danmakuConfig?.enabled,
    useMemory: !!params.danmakuConfig?.useMemory,
    generateCount: params.danmakuConfig?.generateCount ?? 0,
    customPrompt: params.danmakuConfig?.customPrompt,
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    transcript: params.transcript,
  })
  const recallGuide = params.friendRequestAdjudication
    ? ''
    : isLumi
      ? `【撤回】仅在明显误发时可极少使用输出协议中的撤回格式；禁止用于恋爱拉扯或虚构剧情。`
      : WECHAT_CHARACTER_RECALL_GUIDE
  const turnFormatLock = params.friendRequestAdjudication
    ? ''
    : buildWechatTurnFormatLockAppendix({
        replyOutputLanguage: params.replyOutputLanguage,
        replyVoiceLanguage: params.replyVoiceLanguage,
        translationSyncEnabled: params.translationSyncEnabled === true,
        translationLanguage: params.translationLanguage,
        translationDedicatedApi: params.translationDedicatedApi === true,
      })
  const outputAppendix = params.friendRequestAdjudication
    ? WECHAT_FRIEND_REQUEST_ADJUDICATION_OUTPUT_APPENDIX
    : isLumi
      ? WECHAT_LUMI_ASSISTANT_OUTPUT_APPENDIX
      : buildPersonaPrivateChatSelfServiceAppendix({
          character: params.character,
          characterWechatProfileBlock: params.characterWechatProfileBlock,
          characterMomentsPinCatalog: params.characterMomentsPinCatalog,
          userMomentsViewerCatalog: params.userMomentsViewerCatalog,
          includeThinkingChain: params.includeThinkingChain === true,
          includeBusyDirective: params.busyContext?.enabled === true,
          includeCharacterImageSend: params.characterImageGenEnabled === true,
          replyOutputLanguage: params.replyOutputLanguage,
          replyVoiceLanguage: params.replyVoiceLanguage,
          translationSyncEnabled: params.translationSyncEnabled === true,
          translationLanguage: params.translationLanguage,
          translationDedicatedApi: params.translationDedicatedApi === true,
          innerOsSyncEnabled: params.innerOsSyncEnabled === true,
          heartWhisperSyncEnabled: params.heartWhisperSyncEnabled === true,
          onlineActionNarrationEnabled: params.onlineActionNarrationEnabled === true,
          onlineActionNarrationCountMin: params.onlineActionNarrationCountMin,
          onlineActionNarrationCountMax: params.onlineActionNarrationCountMax,
          replyBubbleCountEnabled: params.replyBubbleCountEnabled === true,
          replyBubbleCountMin: params.replyBubbleCountMin,
          replyBubbleCountMax: params.replyBubbleCountMax,
          includeForwardHistoryCard: params.includeForwardHistoryCard === true,
          includePulseDmScreenshot: params.includePulseDmScreenshot === true,
          includeProfileImageChange: params.includeProfileImageChange === true,
          includeInternetMemeLexicon: params.includeInternetMemeLexicon === true,
          includeMimicUserSpeakingStyle: params.includeMimicUserSpeakingStyle === true,
          voiceSynthToneTokensEnabled: params.voiceSynthToneTokensEnabled === true,
          voiceSynthEmotionEnabled: params.voiceSynthEmotionEnabled === true,
        })
  let earlyOutputAppendix = turnFormatLock
    ? `${turnFormatLock}\n\n${outputAppendix}`
    : outputAppendix
  if (params.discordStickerReactionsEnabled === true && !params.friendRequestAdjudication) {
    earlyOutputAppendix = `${earlyOutputAppendix}\n\n${WECHAT_DISCORD_STICKER_REACT_APPENDIX}`
  }
  if (
    !params.friendRequestAdjudication &&
    !isLumi &&
    params.promptMode === 'persona' &&
    params.character?.id &&
    params.playerIdentity?.id
  ) {
    try {
      const autoOn = await isObservationNotesAutoUpdateEnabled(
        params.character.id,
        params.playerIdentity.id,
      )
      if (autoOn) {
        const [initialFill, needJudgement] = await Promise.all([
          loadObservationNotesInitialFillFlag({
            conversationCharacterId: params.character.id,
            playerIdentityId: params.playerIdentity.id,
          }).catch(() => true),
          loadObservationNotes({
            conversationCharacterId: params.character.id,
            playerIdentityId: params.playerIdentity.id,
            charDisplayName: 'TA',
            seedIfEmpty: false,
          })
            .then((d) => (d ? needsObservationJudgementFill(d) : true))
            .catch(() => true),
        ])
        earlyOutputAppendix = `${earlyOutputAppendix}\n\n${buildObservationNotesPatchOutputAppendix({
          initialFill: initialFill || needJudgement,
        })}`
      }
    } catch {
      /* ignore */
    }
  }
  if (
    !params.friendRequestAdjudication &&
    !isLumi &&
    params.promptMode === 'persona' &&
    params.character?.id &&
    params.playerIdentity?.id
  ) {
    try {
      const lifeOn = await isLifeLedgerInlineSyncEnabled(
        params.character.id,
        params.playerIdentity.id,
      )
      if (lifeOn) {
        earlyOutputAppendix = `${earlyOutputAppendix}\n\n${buildLifeLedgerPatchOutputAppendix({
          hasPlayerLine: true,
        })}`
      }
    } catch {
      /* ignore */
    }
  }
  if (
    !params.friendRequestAdjudication &&
    !isLumi &&
    params.promptMode === 'persona' &&
    params.character?.scheduleCalendarAutoUpdateEnabled === true
  ) {
    try {
      const calAnchor = resolveCalendarAnchor({
        currentTimeMs: params.currentTimeMs,
        currentTimeIsStory: params.currentTimeIsStory,
        storyNowLabel: params.storyNowLabel,
        storyDay: params.storyDay,
        storyTime: params.storyTime,
      })
      const hint = formatExistingCalendarEventsHint(
        params.character.scheduleCalendarEvents ?? [],
      )
      earlyOutputAppendix = `${earlyOutputAppendix}\n\n${buildScheduleCalendarPatchOutputAppendix({
        anchorLabel: calAnchor.label,
        existingEventsHint: hint || null,
      })}`
    } catch {
      /* ignore */
    }
  }
  const base = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: params.promptMode,
    wechatHomeProfile: params.wechatHomeProfile,
    meetWechatContinuityBlock: params.meetWechatContinuityBlock,
    altAccountProbeBlock: params.altAccountProbeBlock,
    longTermMemoryNotes: params.longTermMemoryNotes,
    storyTimelineNotes: params.storyTimelineNotes,
    crossChannelTimelineNotes: params.crossChannelTimelineNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    meetEncounterMemoriesContext: params.meetEncounterMemoriesContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    unsummarizedMeetNotes: params.unsummarizedMeetNotes,
    recentPrivateAiRoundsNotes: params.recentPrivateAiRoundsNotes,
    recentOfflineAiRoundsNotes: params.recentOfflineAiRoundsNotes,
    recentMeetAiRoundsNotes: params.recentMeetAiRoundsNotes,
    replyBias: params.replyBias,
    currentTimeMs: params.currentTimeMs,
    currentTimeIsStory: params.currentTimeIsStory,
    storyNowLabel: params.storyNowLabel,
    timePerceptionEnabled: params.timePerceptionEnabled,
    chatMemberIds: wbMemberIds,
    globalWechatPlate: params.globalWechatPlate,
    worldBookPlaceholderIdMap: params.worldBookPlaceholderIdMap,
    friendRequestAdjudication: params.friendRequestAdjudication,
    nonPrimarySpeakerLine: params.nonPrimarySpeakerLine,
    worldBookPlayerIdentity: params.worldBookPlayerIdentity,
    worldBookUserLineLabel: params.worldBookUserLineLabel,
    sharedLinkPreviewBlock: params.sharedLinkPreviewBlock,
    earlyOutputAppendix: earlyOutputAppendix,
    mutualFriendChainNotes: params.mutualFriendChainNotes,
  })
  const memoryMomentImages = (params.longTermMemoryMomentImages ?? [])
    .map((u) => u.trim())
    .filter(Boolean)
  const selfProfileVisionParts =
    params.promptMode === 'persona' && params.character
      ? buildCharacterSelfProfileVisionParts(params.character)
      : []
  const playerWechatAvatarUrl = params.playerWechatAvatarUrl?.trim() || ''
  const memoryImagesAppendix = memoryMomentImages.length
    ? `\n\n---\n${WECHAT_MEMORY_MOMENT_IMAGES_APPENDIX}\n`
    : ''
  const selfProfileImagesAppendix = selfProfileVisionParts.length
    ? `\n\n---\n${WECHAT_SELF_PROFILE_IMAGES_APPENDIX}\n`
    : ''
  const userChatAvatarAppendix = playerWechatAvatarUrl
    ? `\n\n---\n${WECHAT_USER_CHAT_AVATAR_APPENDIX}\n`
    : ''
  // 输出协议已经 earlyOutputAppendix 插入 base 前部；末尾仅留媒体/贴纸等附属指令
  // 忙碌前缀用 --- 隔开，避免溯源把整段开篇协议误算进「忙碌模式」
  const system = `${busyPrefix ? `${busyPrefix.trim()}\n\n---\n\n` : ''}${base}${selfProfileImagesAppendix}${userChatAvatarAppendix}${memoryImagesAppendix}${recallGuide ? `\n\n---\n\n${recallGuide}` : ''}${mediaFreqBlock ? `\n\n---\n\n${mediaFreqBlock}` : ''}${danmakuInstruction ? `\n\n---\n\n${danmakuInstruction}` : ''}\n\n---\n\n${stickerBlock}${imageGenBlock ? `\n\n---\n\n${imageGenBlock}` : ''}`

  const history = transcriptToMessages(params.transcript, { groupChat: params.groupChatTranscript })
  const messages: OpenAiCompatibleMessage[] = [{ role: 'system', content: system }, ...history]
  if (params.perRoundMemoryAppendix?.trim()) {
    messages.push({ role: 'user', content: params.perRoundMemoryAppendix.trim() })
  }
  if (params.proactiveInitiation) {
    messages.push({
      role: 'user',
      content: params.proactiveInitiationNudge?.trim() || PROACTIVE_INITIATION_USER_NUDGE,
    })
  }
  // 文末再钉本轮格式锁：压过历史里旧 [译] / 对照译仿写（与 earlyOutput 首部呼应）
  if (turnFormatLock.trim()) {
    messages.push({
      role: 'user',
      content: `${turnFormatLock}\n请只按本轮格式锁与 system 输出协议回复；勿仿写上文旧译格式。`,
    })
  }
  const longUserPin = buildLatestUserLongMessagePin(params.transcript)
  if (longUserPin) {
    messages.push({ role: 'user', content: longUserPin })
  }
  // 继续回复等：历史以角色回合结尾时补 user，避免 Gemini 400
  ensureChatMessagesDoNotEndWithAssistantTurn(
    messages,
    params.proactiveInitiationNudge?.trim() || undefined,
  )
  recordLastPromptMaterial({
    systemText: system,
    messagesText: messages
      .filter((m) => m.role !== 'system')
      .map((m) => `${m.role}: ${typeof m.content === 'string' ? m.content : JSON.stringify(m.content)}`)
      .join('\n'),
    source: params.groupChatTranscript ? 'group' : 'private',
    ...onlineUserRoleplayTraceFields(),
  })

  const text = await callWeChatPeerReplyChat(cfg, messages, {
    memoryMomentImages,
    characterSelfProfileVisionParts: selfProfileVisionParts,
    playerWechatAvatarUrl: playerWechatAvatarUrl || null,
    temperature: params.friendRequestAdjudication
      ? 0.38
      : isLumi
        ? 0.62
        : isWeChatPeerRegenerateReplyBias(params.replyBias)
          ? 0.9
          : 0.82,
  })
  const parsed = parseWeChatPeerReplyWithThinking(text)
  // 线上已切换为“后台内隐 CoT”，不再要求可见思维链重试。
  const bubbles = parsed.bubbles
  logWeChatAiReplyDebug('text', text, bubbles, parsed.forwardHistory, parsed.mutualFriendChain)
  return {
    bubbles: bubbles.length ? bubbles : ['收到。'],
    orderedSegments: parsed.orderedSegments?.length
      ? parsed.orderedSegments
      : (bubbles.length ? bubbles : ['收到。']).map((text) => ({ kind: 'bubble' as const, text })),
    thinking: parsed.thinking,
    danmakuLines: parsed.danmakuLines,
    worldBookPatches: parsed.worldBookPatches,
    worldBookEpilogueJudged: parsed.worldBookEpilogueJudged,
    observationNotesPatches: parsed.observationNotesPatches,
    observationNotesJudged: parsed.observationNotesJudged,
    lifeLedgerPatches: parsed.lifeLedgerPatches,
    lifeLedgerJudged: parsed.lifeLedgerJudged,
    scheduleCalendarOps: parsed.scheduleCalendarOps,
    scheduleCalendarJudged: parsed.scheduleCalendarJudged,
    forwardHistory: parsed.forwardHistory,
    rawText: text,
    mutualFriendChain: parsed.mutualFriendChain,
    heartWhisper: parsed.heartWhisper,
    groupHeartWhisperEntries: parsed.groupHeartWhisperEntries,
  }
}

/**
 * 语音通话：获取一段“口语化”回复文本（不走聊天输出协议）。
 * 注意：语音通话允许括号环境音；详见 VOICE_CALL_SYSTEM_PROMPT 的优先级声明。
 */
export async function requestWeChatVoiceCallReplyText(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  longTermMemoryNotes?: string
  storyTimelineNotes?: string
  crossChannelTimelineNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  recentPrivateAiRoundsNotes?: string
  recentOfflineAiRoundsNotes?: string
  recentMeetAiRoundsNotes?: string
  currentTimeMs?: number
  timePerceptionEnabled?: boolean
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
  /** 是否允许模型输出 MiniMax 语气词 */
  allowSynthToneTokens?: boolean
  /** 是否允许模型输出情绪标签 */
  allowSynthEmotion?: boolean
  /** @deprecated 请用 allowSynthToneTokens / allowSynthEmotion */
  allowSynthToneEmotion?: boolean
  /** 取消在途请求（超时 / 挂断） */
  signal?: AbortSignal
}): Promise<string> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  if (params.signal?.aborted) {
    throw new Error('通话回复已取消')
  }
  const allowToneTokens =
    params.allowSynthToneTokens === true ||
    (params.allowSynthToneTokens == null && params.allowSynthToneEmotion === true)
  const allowEmotion =
    params.allowSynthEmotion === true ||
    (params.allowSynthEmotion == null && params.allowSynthToneEmotion === true)
  const promptFlags = { allowToneTokens, allowEmotion }
  const base = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: params.promptMode,
    longTermMemoryNotes: params.longTermMemoryNotes,
    storyTimelineNotes: params.storyTimelineNotes,
    crossChannelTimelineNotes: params.crossChannelTimelineNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    recentPrivateAiRoundsNotes: params.recentPrivateAiRoundsNotes,
    recentOfflineAiRoundsNotes: params.recentOfflineAiRoundsNotes,
    recentMeetAiRoundsNotes: params.recentMeetAiRoundsNotes,
    currentTimeMs: params.currentTimeMs,
    timePerceptionEnabled: params.timePerceptionEnabled,
    chatMemberIds: resolveChatWorldbookMemberIds(params.chatMemberIds, params.character),
    globalWechatPlate: params.globalWechatPlate,
    worldBookPlaceholderIdMap: params.worldBookPlaceholderIdMap,
  })
  const system =
    `${buildVoiceCallChannelOverride(promptFlags)}\n\n` +
    `${base}\n\n---\n【语音通话场景规则】\n${buildVoiceCallSystemPrompt(promptFlags)}\n` +
    `\n---\n【再强调】本轮须含半角 ()：环境音与/或语气嗓音听感，优先单独成行；若要结束通话须单独一行「语音通话 挂断」；私聊「禁旁白」对本通道无效。\n` +
    `\n【本通上下文】对话历史里含「当前这通语音通话」已发生的对白：必须紧接上文回应；用户已明确做过/说过的事（如已喝水）禁止再催、再问、当作没发生。\n`
  const history = transcriptToMessages(params.transcript)
  const messages: OpenAiCompatibleMessage[] = [{ role: 'system', content: system }, ...history]
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: params.promptMode === 'lumi-assistant' ? 0.55 : 0.78,
    max_tokens: 800,
    signal: params.signal,
  })
  const cleaned = stripAssistantFence(text)
  const { rest } = extractWorldBookAfterPatchBlock(cleaned)
  // 推理模型常把正文放进 reasoning / <thinking>；通话通道必须只上屏可见台词
  const { visible } = extractThinkingBlock(rest)
  return sanitizeVoiceDisplayText(visible) || '…'
}

export type VoiceCallDecision = {
  decision: 'ACCEPT' | 'REJECT' | 'NO_ANSWER'
  internal_thought?: string
  opening?: string
}

function safeParseDecisionJson(raw: string): VoiceCallDecision | null {
  const s = stripAssistantFence(String(raw ?? '')).trim()
  if (!s) return null
  const parseObj = (obj: unknown): VoiceCallDecision | null => {
    if (!obj || typeof obj !== 'object') return null
    const rec = obj as Record<string, unknown>
    const decision = rec.decision
    if (decision !== 'ACCEPT' && decision !== 'REJECT' && decision !== 'NO_ANSWER') return null
    const internal_thought = typeof rec.internal_thought === 'string' ? rec.internal_thought : undefined
    const opening = typeof rec.opening === 'string' ? String(rec.opening).trim().slice(0, 120) : undefined
    return { decision, internal_thought, opening }
  }
  try {
    const direct = parseObj(JSON.parse(s) as unknown)
    if (direct) return direct
  } catch {
    // continue with tolerant parsing
  }
  // 兼容“前后带解释文字”的情况：抽取首个 JSON 对象再试
  const i = s.indexOf('{')
  const j = s.lastIndexOf('}')
  if (i >= 0 && j > i) {
    const slice = s.slice(i, j + 1)
    try {
      const nested = parseObj(JSON.parse(slice) as unknown)
      if (nested) return nested
    } catch {
      // continue
    }
  }
  // 兜底：只要文本出现明确决策词，就不要一律打成 NO_ANSWER
  const upper = s.toUpperCase()
  if (/\bACCEPT\b/.test(upper)) return { decision: 'ACCEPT' }
  if (/\bREJECT\b/.test(upper)) return { decision: 'REJECT' }
  if (/\bNO_ANSWER\b/.test(upper) || /\bNO ANSWER\b/.test(upper)) return { decision: 'NO_ANSWER' }
  return null
}

/** 呼叫决策：返回 ACCEPT/REJECT/NO_ANSWER 的 JSON 结果。 */
export async function requestWeChatVoiceCallDecision(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  longTermMemoryNotes?: string
  storyTimelineNotes?: string
  crossChannelTimelineNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  recentPrivateAiRoundsNotes?: string
  recentOfflineAiRoundsNotes?: string
  recentMeetAiRoundsNotes?: string
  currentTimeMs?: number
  timePerceptionEnabled?: boolean
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
}): Promise<VoiceCallDecision> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    return { decision: 'NO_ANSWER', internal_thought: '未配置 API' }
  }
  const base = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: params.promptMode,
    longTermMemoryNotes: params.longTermMemoryNotes,
    storyTimelineNotes: params.storyTimelineNotes,
    crossChannelTimelineNotes: params.crossChannelTimelineNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    recentPrivateAiRoundsNotes: params.recentPrivateAiRoundsNotes,
    recentOfflineAiRoundsNotes: params.recentOfflineAiRoundsNotes,
    recentMeetAiRoundsNotes: params.recentMeetAiRoundsNotes,
    currentTimeMs: params.currentTimeMs,
    timePerceptionEnabled: params.timePerceptionEnabled,
    chatMemberIds: resolveChatWorldbookMemberIds(params.chatMemberIds, params.character),
    globalWechatPlate: params.globalWechatPlate,
  })
  const system = `${base}\n\n---\n【呼叫接听决策】\n${VOICE_CALL_DECISION_SYSTEM_PROMPT}\n`
  const history = transcriptToMessages(params.transcript)
  const messages: OpenAiCompatibleMessage[] = [{ role: 'system', content: system }, ...history]
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: 0.4,
    max_tokens: 280,
  })
  const parsed = safeParseDecisionJson(text)
  if (parsed) return parsed
  // 容错：无法解析时按未应答处理，避免误触进入通话
  return { decision: 'NO_ANSWER', internal_thought: '解析失败' }
}

const WECHAT_IMAGE_REPLY_APPENDIX = `
现在我发送了一张图片，请你以[角色姓名]的身份，结合我们之前的对话和记忆，对这张图片做出自然的反应。
不要像机器人一样客观描述图片，要像真人聊天一样表达你的感受、疑问或评论。
【本轮识图优先 · 覆盖反脑补】本条 user 消息已附带真实图片（多模态）；「线上文字频道看不见表情/环境」只约束纯文字回合，**不适用于本轮已附上的图**。须按画面内容接话，禁止用「隔着屏幕看不到/没图」敷衍。
硬性要求（必须遵守）：
- 你必须基于图片内容说出至少 2 个「具体可核对」的细节（例如：人物/物体、环境、文字、颜色、动作、构图等）。禁止只说“看到了/收到啦/不错哦”这种空话。
- 你必须给出 1 句带情绪/立场的反应（喜欢、惊讶、担心、好奇、吐槽都可以，但要贴合场景）。
- 你必须提出至少 1 个自然的追问或下一步建议，让对话继续。
- 仅当本条消息里确实没有任何图片附件、或画面完全糊到无法辨认时：才可说明“我没看到图/看不清”，并引导我用文字描述或重发；严禁在已附上清晰图时假装看不到。
- 回复请用**换行分隔**：每一行一条微信气泡（与日常聊天相同），不要整段挤在一行。
例如（仅示例禁止照搬，照搬罚款十亿美元）：
- 美食照片："哇看起来好好吃！你在哪里吃的呀？"
- 自拍："今天这件衣服很适合你，很好看"
- 风景照："这个地方好美，是你今天去的吗？"
- 宠物照："好可爱的小猫！它叫什么名字？"
`.trim()

const WECHAT_STICKER_IMAGE_REPLY_APPENDIX = `
用户发来的是一张**表情包**（聊天小图），用来更形象地表达**内心感受**或**缓和气氛**，**没有**其它隐含任务或深层谜语。
请你以[角色姓名]的身份自然接话；**不要把表情包的意思太当真**。
硬性要求（必须遵守）：
- **哭/流泪包 ≠ 真的在哭**：默认只是难过/无语/撒娇装哭等感受标点；除非对方**明文**说自己在哭，禁止当成真哭去过度心疼或连环追问「你哭了吗」。
- **描述/引用名只表示画面，不等于字面行为**（「送戒指」≠ 求婚；暴怒脸 ≠ 绝交）；须结合文字语境，禁止据此单方面升级重大剧情。
- 表情包更多起**缓和聊天氛围**的作用；接**情绪方向**即可，勿做司法式字面认定。
- **不要**像评图一样逐像素长描，**不要**罗列大量琐碎视觉细节，**不要**写长段「解读表情包含义」；把它当成心情标点即可。
- 用 **1～2 句**口语接住心情（可带 **1 个**轻追问），把对话推进下去即可。
- 若你能从画面里轻点 **1 个**不夸张的细节来承接（可选），不要超过 **1 句**、不要堆砌。
- 若实际上没有收到图片、无法看图或看不清：必须直接说明「没看清/没收到」，引导对方用文字说一句；严禁假装看懂了细节。
- 回复请用**换行分隔**：每一行一条微信气泡，不要整段挤在一行。
`.trim()

const WECHAT_SCREEN_SHARE_REPLY_APPENDIX = `
你们正在「一起刷」：用户分享了手机屏幕实时画面（可能是小红书、微博、视频、购物页等）。
请你以[角色姓名]的身份，像真人陪刷一样用微信口语短反应，不要写评图作文。
硬性要求（必须遵守）：
- 用 **1～3 行**气泡（换行分隔）；每行一句短话。
- 必须点出 **1～2 个**可核对的画面细节（App/标题/图文/人物/商品等），再带一点情绪或吐槽。
- 可选 **1 个**很轻的追问；**禁止**每轮都问「你在干嘛/在看什么」。
- 禁止长篇客观描述、禁止列清单式评测；看不清就直说「看不清/糊了」，严禁假装看到。
- 不要输出协议标签或 JSON；不要假装自己点了屏幕上的按钮。
`.trim()

/**
 * 图片消息：优先尝试走多模态（vision）格式；若模型/接口不支持，则仍走文本调用让模型自己说明“看不见图片”。
 */
export async function requestWeChatPeerReplyBubblesWithImage(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  imageBase64: string
  imageMime: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
  /** 用户侧为表情包消息时走较短接话协议，避免过度评图 */
  userImageIsSticker?: boolean
  /** 「一起刷」屏幕共享抽帧：走陪刷短反应协议 */
  userImageIsScreenShare?: boolean
  wechatHomeProfile?: { displayName: string; signature?: string } | null
  meetWechatContinuityBlock?: string
  altAccountProbeBlock?: string
  longTermMemoryNotes?: string
  storyTimelineNotes?: string
  crossChannelTimelineNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  meetEncounterMemoriesContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  unsummarizedMeetNotes?: string
  recentPrivateAiRoundsNotes?: string
  recentOfflineAiRoundsNotes?: string
  recentMeetAiRoundsNotes?: string
  replyBias?: string
  busyContext?: BusyRuntimeContext
  includeThinkingChain?: boolean
  replyOutputLanguage?: string
  replyVoiceLanguage?: string
  translationSyncEnabled?: boolean
  translationLanguage?: string
  translationDedicatedApi?: boolean
  innerOsSyncEnabled?: boolean
  heartWhisperSyncEnabled?: boolean
  onlineActionNarrationEnabled?: boolean
  onlineActionNarrationCountMin?: number
  onlineActionNarrationCountMax?: number
  replyBubbleCountEnabled?: boolean
  replyBubbleCountMin?: number
  replyBubbleCountMax?: number
  includeForwardHistoryCard?: boolean
  includePulseDmScreenshot?: boolean
  includeProfileImageChange?: boolean
  includeInternetMemeLexicon?: boolean
  includeMimicUserSpeakingStyle?: boolean
  currentTimeMs?: number
  /** currentTimeMs 已是剧情/自定义微信时钟（非墙钟兜底） */
  currentTimeIsStory?: boolean
  /** 剧情「现在」标签（优先于墙钟匹配星期与日程） */
  storyNowLabel?: string | null
  timePerceptionEnabled?: boolean
  danmakuConfig?: WeChatDanmakuInlineConfig
  groupChatTranscript?: boolean
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
  nonPrimarySpeakerLine?: boolean
  worldBookPlayerIdentity?: PlayerIdentity | null
  worldBookUserLineLabel?: string
  stickerRoundTriggerPercent?: number
  stickerTargetedModeEnabled?: boolean
  stickerTargetedGroups?: string[]
  stickerTargetedEntries?: import('./wechatMediaSendFrequency').StickerTargetedEntryMap
  stickerBannedRefs?: string[]
  classicEmojiRoundTriggerPercent?: number
  /** 私聊：未存储时仍按默认 0% 注入黄脸频率与目录规则 */
  applyClassicEmojiDefault?: boolean
  classicEmojiBannedNames?: string[]
  voiceRoundTriggerPercent?: number
  voiceSynthToneTokensEnabled?: boolean
  voiceSynthEmotionEnabled?: boolean
  imageRoundTriggerPercent?: number
  imageRoundCountMin?: number
  imageRoundCountMax?: number
  imageRoundCountTarget?: number
  userExplicitCharacterImageRequest?: boolean
  imageRoundAllowed?: boolean
  characterImageGenEnabled?: boolean
  characterImageGenStyleHint?: string
  hasAppearanceReference?: boolean
  characterMomentsPinCatalog?: string
  userMomentsViewerCatalog?: string
  characterWechatProfileBlock?: string
  sharedLinkPreviewBlock?: string
  /** 每轮摘要表：要求模型在回复末尾追加 unified memory markup */
  perRoundMemoryAppendix?: string
  /** 用户在本聊天展示的微信头像（会话覆盖优先；有则多模态注入） */
  playerWechatAvatarUrl?: string | null
  /** 共同好友传话协议附录 */
  mutualFriendChainNotes?: string
  /** Discord 主题：注入贴纸反应协议（`反应 emoji wxm-…`） */
  discordStickerReactionsEnabled?: boolean
}): Promise<WeChatPeerReplyResult> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  await ensureStickerStoreHydrated()
  const wbMemberIds = resolveChatWorldbookMemberIds(params.chatMemberIds, params.character)
  const loreInjectForStickerPolicy = resolveWorldbookLoreInjection({
    chatMemberIds: wbMemberIds,
    globalWechatPlate: params.globalWechatPlate,
  })
  const mediaFreqBlock = buildMediaSendFrequencyPromptBlock({
    stickerRoundTriggerPercent: params.stickerRoundTriggerPercent,
    voiceRoundTriggerPercent: params.voiceRoundTriggerPercent,
    classicEmojiRoundTriggerPercent: params.classicEmojiRoundTriggerPercent,
    applyClassicEmojiDefault: params.applyClassicEmojiDefault,
    ...(params.characterImageGenEnabled
      ? {
          imageRoundTriggerPercent: params.imageRoundTriggerPercent,
          imageRoundCountMin: params.imageRoundCountMin,
          imageRoundCountMax: params.imageRoundCountMax,
          imageRoundCountTarget: params.imageRoundCountTarget,
          userExplicitCharacterImageRequest: params.userExplicitCharacterImageRequest,
          imageRoundAllowed: params.imageRoundAllowed,
        }
      : {}),
  })

  const base = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: params.promptMode,
    wechatHomeProfile: params.wechatHomeProfile,
    meetWechatContinuityBlock: params.meetWechatContinuityBlock,
    altAccountProbeBlock: params.altAccountProbeBlock,
    longTermMemoryNotes: params.longTermMemoryNotes,
    storyTimelineNotes: params.storyTimelineNotes,
    crossChannelTimelineNotes: params.crossChannelTimelineNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    meetEncounterMemoriesContext: params.meetEncounterMemoriesContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    unsummarizedMeetNotes: params.unsummarizedMeetNotes,
    recentPrivateAiRoundsNotes: params.recentPrivateAiRoundsNotes,
    recentOfflineAiRoundsNotes: params.recentOfflineAiRoundsNotes,
    recentMeetAiRoundsNotes: params.recentMeetAiRoundsNotes,
    replyBias: params.replyBias,
    currentTimeMs: params.currentTimeMs,
    currentTimeIsStory: params.currentTimeIsStory,
    storyNowLabel: params.storyNowLabel,
    timePerceptionEnabled: params.timePerceptionEnabled,
    chatMemberIds: wbMemberIds,
    globalWechatPlate: params.globalWechatPlate,
    worldBookPlaceholderIdMap: params.worldBookPlaceholderIdMap,
    nonPrimarySpeakerLine: params.nonPrimarySpeakerLine,
    worldBookPlayerIdentity: params.worldBookPlayerIdentity,
    worldBookUserLineLabel: params.worldBookUserLineLabel,
    sharedLinkPreviewBlock: params.sharedLinkPreviewBlock,
    mutualFriendChainNotes: params.mutualFriendChainNotes,
  })
  const isLumi = params.promptMode === 'lumi-assistant'
  const roleName = params.character?.name?.trim() || (isLumi ? 'Lumi' : '对方')
  const imgRulesBase = params.userImageIsScreenShare
    ? WECHAT_SCREEN_SHARE_REPLY_APPENDIX
    : params.userImageIsSticker
      ? WECHAT_STICKER_IMAGE_REPLY_APPENDIX
      : WECHAT_IMAGE_REPLY_APPENDIX
  const imgRules = (
    isLumi || params.userImageIsScreenShare
      ? imgRulesBase
      : params.includeProfileImageChange === true
        ? `${imgRulesBase}\n\n${WECHAT_CHARACTER_PROFILE_IMAGE_APPLY_IMAGE_ROUND_HINT}`
        : imgRulesBase
  ).replace(/\[角色姓名\]/g, roleName)
  const busyPrefix = buildBusyPrefix(params.busyContext)
  const classicEmojiForCatalog =
    params.applyClassicEmojiDefault || params.classicEmojiRoundTriggerPercent !== undefined
      ? resolveEffectiveClassicEmojiRoundTriggerPercent(params.classicEmojiRoundTriggerPercent)
      : undefined
  const stickerCat = buildWeChatStickerAndClassicEmojiPromptBlocks(
    loreInjectForStickerPolicy,
    params.stickerRoundTriggerPercent,
    params.stickerTargetedModeEnabled,
    params.stickerTargetedGroups,
    params.stickerTargetedEntries,
    params.stickerBannedRefs,
    params.classicEmojiBannedNames,
    classicEmojiForCatalog,
  )
  const stickerAntiRepeat = buildStickerAntiRepeatPromptBlock(
    collectRecentCharacterStickerRefsFromTranscript(params.transcript),
  )
  const stickerBlock = stickerAntiRepeat ? `${stickerCat}\n\n${stickerAntiRepeat}` : stickerCat
  const injectCompositionLifeFeelCot = shouldInjectImageGenCompositionLifeFeelCot({
    characterImageGenEnabled: params.characterImageGenEnabled,
    userExplicitCharacterImageRequest: params.userExplicitCharacterImageRequest,
    imageRoundCountTarget: params.imageRoundCountTarget,
    imageRoundAllowed: params.imageRoundAllowed,
  })
  const imageGenBlock = params.characterImageGenEnabled
    ? buildCharacterImageGenPromptBlock(params.characterImageGenStyleHint, {
        hasAppearanceReference:
          params.hasAppearanceReference ?? characterHasAppearanceReference(params.character),
        appearanceHint: resolveCharacterImageGenPromptAppearanceHint(params.character),
        scope: params.groupChatTranscript ? 'default' : 'private_chat',
        injectCompositionLifeFeelCot,
        imageRoundAllowed: params.imageRoundAllowed,
        userExplicitCharacterImageRequest: params.userExplicitCharacterImageRequest,
        chatContextTail: buildChatContextTailFromTranscript(params.transcript),
        characterGender: params.character?.gender,
        playerGender: params.playerIdentity?.gender,
      })
    : ''
  const danmakuInstruction = buildDanmakuInlineInstruction({
    enabled: !!params.danmakuConfig?.enabled,
    useMemory: !!params.danmakuConfig?.useMemory,
    generateCount: params.danmakuConfig?.generateCount ?? 0,
    customPrompt: params.danmakuConfig?.customPrompt,
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    transcript: params.transcript,
  })
  const recallGuide = isLumi
    ? `【撤回】仅在明显误发时可极少使用输出协议中的撤回格式；禁止用于恋爱拉扯或虚构剧情。`
    : WECHAT_CHARACTER_RECALL_GUIDE
  const turnFormatLockVision = buildWechatTurnFormatLockAppendix({
    replyOutputLanguage: params.replyOutputLanguage,
    replyVoiceLanguage: params.replyVoiceLanguage,
    translationSyncEnabled: params.translationSyncEnabled === true,
    translationLanguage: params.translationLanguage,
    translationDedicatedApi: params.translationDedicatedApi === true,
  })
  const outputAppendix = isLumi
    ? WECHAT_LUMI_ASSISTANT_OUTPUT_APPENDIX
    : buildPersonaPrivateChatSelfServiceAppendix({
        character: params.character,
        characterWechatProfileBlock: params.characterWechatProfileBlock,
        characterMomentsPinCatalog: params.characterMomentsPinCatalog,
        userMomentsViewerCatalog: params.userMomentsViewerCatalog,
        includeThinkingChain: params.includeThinkingChain === true,
        includeBusyDirective: params.busyContext?.enabled === true,
        includeCharacterImageSend: params.characterImageGenEnabled === true,
        replyOutputLanguage: params.replyOutputLanguage,
        replyVoiceLanguage: params.replyVoiceLanguage,
        translationSyncEnabled: params.translationSyncEnabled === true,
        translationLanguage: params.translationLanguage,
        translationDedicatedApi: params.translationDedicatedApi === true,
        innerOsSyncEnabled: params.innerOsSyncEnabled === true,
        heartWhisperSyncEnabled: params.heartWhisperSyncEnabled === true,
        onlineActionNarrationEnabled: params.onlineActionNarrationEnabled === true,
        onlineActionNarrationCountMin: params.onlineActionNarrationCountMin,
        onlineActionNarrationCountMax: params.onlineActionNarrationCountMax,
        replyBubbleCountEnabled: params.replyBubbleCountEnabled === true,
        replyBubbleCountMin: params.replyBubbleCountMin,
        replyBubbleCountMax: params.replyBubbleCountMax,
        includeForwardHistoryCard: params.includeForwardHistoryCard === true,
        includePulseDmScreenshot: params.includePulseDmScreenshot === true,
        includeProfileImageChange: params.includeProfileImageChange === true,
        includeInternetMemeLexicon: params.includeInternetMemeLexicon === true,
        includeMimicUserSpeakingStyle: params.includeMimicUserSpeakingStyle === true,
        voiceSynthToneTokensEnabled: params.voiceSynthToneTokensEnabled === true,
        voiceSynthEmotionEnabled: params.voiceSynthEmotionEnabled === true,
      })
  let visionOutputAppendix = turnFormatLockVision
    ? `${turnFormatLockVision}\n\n${outputAppendix}`
    : outputAppendix
  if (params.discordStickerReactionsEnabled === true) {
    visionOutputAppendix = `${visionOutputAppendix}\n\n${WECHAT_DISCORD_STICKER_REACT_APPENDIX}`
  }
  const imageAppendixTitle = params.userImageIsScreenShare ? '【一起刷·屏幕画面附加要求】' : '【图片消息附加要求】'
  // 与纯文字链路一致：头像/记忆配图须先转成 data URL，否则站内相对路径会拖垮整次识图请求
  const visionPolicy = resolveApiVisionInput(cfg)
  if (!visionPolicy.enabled) {
    logConsole('ai', `[识图] 已跳过用户发图识图 · ${visionPolicy.reason}`)
    const historySkip = transcriptToMessages(params.transcript, { groupChat: params.groupChatTranscript })
    const skipSystem = `${busyPrefix ? `${busyPrefix.trim()}\n\n---\n\n` : ''}${base}\n\n${recallGuide}\n\n---\n${imageAppendixTitle}\n${imgRules}\n\n${visionOutputAppendix}${
      params.userImageIsScreenShare
        ? ''
        : `${mediaFreqBlock ? `\n\n---\n\n${mediaFreqBlock}` : ''}${danmakuInstruction ? `\n\n---\n\n${danmakuInstruction}` : ''}\n\n---\n\n${stickerBlock}${imageGenBlock ? `\n\n---\n\n${imageGenBlock}` : ''}`
    }`
    const fallbackMessages: OpenAiCompatibleMessage[] = [
      { role: 'system', content: skipSystem },
      ...historySkip,
      ...(params.perRoundMemoryAppendix?.trim()
        ? [{ role: 'user' as const, content: params.perRoundMemoryAppendix.trim() }]
        : []),
      ...(turnFormatLockVision.trim()
        ? [
            {
              role: 'user' as const,
              content: `${turnFormatLockVision}\n请只按本轮格式锁与 system 输出协议回复；勿仿写上文旧译格式。`,
            },
          ]
        : []),
      {
        role: 'user',
        content: params.userImageIsScreenShare
          ? '我正在给你看我的手机屏幕画面，但你当前模型/接口未开启识图，看不见画面。请用自然聊天语气说明这一点，并让我用文字描述屏幕内容。'
          : params.userImageIsSticker
            ? '我发了一张表情包，但你当前模型/接口未开启识图。请自然说明你看不见图，让我用文字表达。'
            : '我刚发了一张图片，但你当前模型/接口未开启识图。请用自然的微信语气说明你看不见图片，并引导我用文字描述。',
      },
    ]
    const text = await openAiCompatibleChat(cfg, fallbackMessages, {
      temperature: isLumi ? 0.62 : 0.82,
      diagAttemptLabel: '纯文本（跳过识图）',
    })
    const pSkip = parseWeChatPeerReplyWithThinking(text.trim() ? text : '收到。')
    const bSkip = pSkip.bubbles
    logWeChatAiReplyDebug('vision-skipped-text', text, bSkip, pSkip.forwardHistory, pSkip.mutualFriendChain)
    return {
      bubbles: bSkip.length ? bSkip : [text.trim() || '收到。'],
      orderedSegments: pSkip.orderedSegments?.length
        ? pSkip.orderedSegments
        : (bSkip.length ? bSkip : [text.trim() || '收到。']).map((t) => ({ kind: 'bubble' as const, text: t })),
      thinking: pSkip.thinking,
      danmakuLines: pSkip.danmakuLines,
      worldBookPatches: pSkip.worldBookPatches,
      worldBookEpilogueJudged: pSkip.worldBookEpilogueJudged,
      observationNotesPatches: pSkip.observationNotesPatches,
      observationNotesJudged: pSkip.observationNotesJudged,
      lifeLedgerPatches: pSkip.lifeLedgerPatches,
      lifeLedgerJudged: pSkip.lifeLedgerJudged,
      scheduleCalendarOps: pSkip.scheduleCalendarOps,
      scheduleCalendarJudged: pSkip.scheduleCalendarJudged,
      forwardHistory: pSkip.forwardHistory,
      mutualFriendChain: pSkip.mutualFriendChain,
      heartWhisper: pSkip.heartWhisper,
      groupHeartWhisperEntries: pSkip.groupHeartWhisperEntries,
    }
  }

  const memoryMomentImages = await resolveVisionImageUrlsToDataUrls(
    (params.longTermMemoryMomentImages ?? []).map((u) => u.trim()).filter(Boolean),
  )
  const playerWechatAvatarUrlRaw = params.playerWechatAvatarUrl?.trim() || ''
  const playerWechatAvatarUrl = playerWechatAvatarUrlRaw
    ? (await resolveVisionImageUrlToDataUrl(playerWechatAvatarUrlRaw)) || ''
    : ''
  const userAvatarVisionMsg = playerWechatAvatarUrl
    ? buildUserChatAvatarVisionUserMessage(playerWechatAvatarUrl)
    : null
  const memoryImagesAppendix = memoryMomentImages.length
    ? `\n\n---\n${WECHAT_MEMORY_MOMENT_IMAGES_APPENDIX}\n`
    : ''
  const userChatAvatarAppendix = playerWechatAvatarUrl
    ? `\n\n---\n${WECHAT_USER_CHAT_AVATAR_APPENDIX}\n`
    : ''
  const system = `${busyPrefix ? `${busyPrefix.trim()}\n\n---\n\n` : ''}${base}${userChatAvatarAppendix}${memoryImagesAppendix}\n\n---\n\n${recallGuide}\n\n---\n${imageAppendixTitle}\n${imgRules}\n\n${visionOutputAppendix}${
    params.userImageIsScreenShare
      ? ''
      : `${mediaFreqBlock ? `\n\n---\n\n${mediaFreqBlock}` : ''}${danmakuInstruction ? `\n\n---\n\n${danmakuInstruction}` : ''}\n\n---\n\n${stickerBlock}${imageGenBlock ? `\n\n---\n\n${imageGenBlock}` : ''}`
  }`

  const history = transcriptToMessages(params.transcript, { groupChat: params.groupChatTranscript })
  const longUserPinVision = buildLatestUserLongMessagePin(params.transcript)

  // vision user message: text + dataURL image
  const dataUrl = `data:${params.imageMime};base64,${params.imageBase64}`
  const visionUserText = params.userImageIsScreenShare
    ? '（我们正在一起刷，这是我手机屏幕当前画面）'
    : params.userImageIsSticker
      ? '（我发来了一张表情包）'
      : '（我发来了一张图片）'
  const visionApproxKb = Math.max(1, Math.round(params.imageBase64.length / 1024))
  logConsole(
    'ai',
    `[识图] 开始 · ${cfg.modelId} · ${params.imageMime} · 约 ${visionApproxKb}KB` +
      `${playerWechatAvatarUrl ? ' · 已附用户头像' : ''}` +
      `${memoryMomentImages.length ? ` · 记忆配图 ${memoryMomentImages.length} 张` : ''}` +
      `${params.userImageIsScreenShare ? ' · 一起刷画面' : ''}` +
      ` · ${cfg.apiUrl}`,
  )
  const visionMessages: unknown[] = [
    { role: 'system', content: system },
    ...(userAvatarVisionMsg ? [userAvatarVisionMsg] : []),
    ...(memoryMomentImages.length ? [buildMemoryMomentImagesUserMessage(memoryMomentImages)] : []),
    ...history,
    ...(params.perRoundMemoryAppendix?.trim()
      ? [{ role: 'user', content: params.perRoundMemoryAppendix.trim() }]
      : []),
    ...(turnFormatLockVision.trim()
      ? [
          {
            role: 'user' as const,
            content: `${turnFormatLockVision}\n请只按本轮格式锁与 system 输出协议回复；勿仿写上文旧译格式。`,
          },
        ]
      : []),
    ...(longUserPinVision
      ? [{ role: 'user' as const, content: longUserPinVision }]
      : []),
    {
      role: 'user',
      content: [
        { type: 'text', text: visionUserText },
        { type: 'image_url', image_url: { url: dataUrl } },
      ],
    },
  ]
  recordLastPromptMaterial({
    systemText: system,
    messagesText: [
      ...history.map((m) => `${m.role}: ${typeof m.content === 'string' ? m.content : '[多模态]'}`),
      params.perRoundMemoryAppendix?.trim()
        ? `user: ${params.perRoundMemoryAppendix.trim()}`
        : '',
      `user: ${visionUserText}`,
    ]
      .filter(Boolean)
      .join('\n'),
    source: params.groupChatTranscript ? 'group' : 'private',
    ...onlineUserRoleplayTraceFields(),
  })

  const clipVisionErr = (err: unknown) => {
    const raw = err instanceof Error ? err.message : String(err)
    const t = raw.replace(/\s+/g, ' ').trim()
    return t.length > 220 ? `${t.slice(0, 220)}…` : t || '未知错误'
  }

  try {
    const text = await openAiCompatibleChatAny(cfg, visionMessages, {
      temperature: isLumi ? 0.62 : 0.82,
    })
    const p0 = parseWeChatPeerReplyWithThinking(text)
    const b0 = p0.bubbles
    logConsole('ai', `[识图] 成功 · 模型已收到图片，将按画面接话`)
    logWeChatAiReplyDebug('vision-main', text, b0, p0.forwardHistory, p0.mutualFriendChain)
    return {
      bubbles: b0.length ? b0 : ['收到。'],
      orderedSegments: p0.orderedSegments?.length
        ? p0.orderedSegments
        : (b0.length ? b0 : ['收到。']).map((text) => ({ kind: 'bubble' as const, text })),
      thinking: p0.thinking,
      danmakuLines: p0.danmakuLines,
      worldBookPatches: p0.worldBookPatches,
      worldBookEpilogueJudged: p0.worldBookEpilogueJudged,
      observationNotesPatches: p0.observationNotesPatches,
      observationNotesJudged: p0.observationNotesJudged,
      lifeLedgerPatches: p0.lifeLedgerPatches,
      lifeLedgerJudged: p0.lifeLedgerJudged,
      scheduleCalendarOps: p0.scheduleCalendarOps,
      scheduleCalendarJudged: p0.scheduleCalendarJudged,
      forwardHistory: p0.forwardHistory,
      mutualFriendChain: p0.mutualFriendChain,
      heartWhisper: p0.heartWhisper,
      groupHeartWhisperEntries: p0.groupHeartWhisperEntries,
    }
  } catch (visionErr) {
    maybeMarkVisionUnsupportedFromError(cfg.modelId || '', visionErr)
    logConsole(
      'ai',
      `[识图] 主格式失败 · ${clipVisionErr(visionErr)}（将试兼容格式）`,
    )
    // 兼容少数“伪 OpenAI”实现：对 image_url 字段或 content parts 结构要求不同。
    // 在彻底回退到纯文本前，尝试两种常见变体，尽量让用户在同一套 API 下也能看图回复。
    const tryAlt = async (messages: unknown[]) => {
      const text = await openAiCompatibleChatAny(cfg, messages, {
        temperature: isLumi ? 0.62 : 0.82,
      })
      const p1 = parseWeChatPeerReplyWithThinking(text)
      const b1 = p1.bubbles
      logWeChatAiReplyDebug('vision-alt', text, b1, p1.forwardHistory, p1.mutualFriendChain)
      return {
        bubbles: b1.length ? b1 : ['收到。'],
        orderedSegments: p1.orderedSegments?.length
          ? p1.orderedSegments
          : (b1.length ? b1 : ['收到。']).map((text) => ({ kind: 'bubble' as const, text })),
        thinking: p1.thinking,
        danmakuLines: p1.danmakuLines,
        worldBookPatches: p1.worldBookPatches,
        worldBookEpilogueJudged: p1.worldBookEpilogueJudged,
        observationNotesPatches: p1.observationNotesPatches,
        observationNotesJudged: p1.observationNotesJudged,
        lifeLedgerPatches: p1.lifeLedgerPatches,
        lifeLedgerJudged: p1.lifeLedgerJudged,
        scheduleCalendarOps: p1.scheduleCalendarOps,
        scheduleCalendarJudged: p1.scheduleCalendarJudged,
        forwardHistory: p1.forwardHistory,
        mutualFriendChain: p1.mutualFriendChain,
        heartWhisper: p1.heartWhisper,
        groupHeartWhisperEntries: p1.groupHeartWhisperEntries,
      }
    }
    try {
      // 变体 1：image_url 直接为字符串
      const alt1: unknown[] = [
        { role: 'system', content: system },
        ...(userAvatarVisionMsg ? [userAvatarVisionMsg] : []),
        ...(memoryMomentImages.length ? [buildMemoryMomentImagesUserMessage(memoryMomentImages)] : []),
        ...history,
        {
          role: 'user',
          content: [
            { type: 'text', text: visionUserText },
            { type: 'image_url', image_url: dataUrl },
          ],
        },
      ]
      const altOk = await tryAlt(alt1)
      logConsole('ai', `[识图] 兼容格式1成功 · 模型已收到图片`)
      return altOk
    } catch (alt1Err) {
      logConsole('ai', `[识图] 兼容格式1失败 · ${clipVisionErr(alt1Err)}`)
    }
    try {
      // 变体 2：部分实现使用 url 字段而非 image_url 包裹
      const alt2: unknown[] = [
        { role: 'system', content: system },
        ...(userAvatarVisionMsg ? [userAvatarVisionMsg] : []),
        ...(memoryMomentImages.length ? [buildMemoryMomentImagesUserMessage(memoryMomentImages)] : []),
        ...history,
        {
          role: 'user',
          content: [
            { type: 'text', text: visionUserText },
            { type: 'image_url', url: dataUrl },
          ],
        },
      ]
      const altOk = await tryAlt(alt2)
      logConsole('ai', `[识图] 兼容格式2成功 · 模型已收到图片`)
      return altOk
    } catch (alt2Err) {
      logConsole(
        'ai',
        `[识图] 兼容格式2失败 · ${clipVisionErr(alt2Err)} → 已回退纯文本（角色会说看不见图；请检查接口是否支持识图 / 模型是否为多模态）`,
      )
    }

    // 回退：仍交给模型输出“看不见图片”，不做本地兜底文案
    const fallbackMessages: OpenAiCompatibleMessage[] = [
      { role: 'system', content: system },
      ...history,
      {
        role: 'user',
        content:
          '我刚发了一张图片，但你的当前模型/接口可能不支持看图。请你用自然的微信聊天语气说明你看不见图片，并引导我用文字描述或换一种方式发给你。',
      },
    ]
    const text = await callWeChatPeerReplyChat(cfg, fallbackMessages, {
      memoryMomentImages,
      playerWechatAvatarUrl: playerWechatAvatarUrl || null,
      temperature: isLumi ? 0.62 : 0.82,
    })
    const p2 = parseWeChatPeerReplyWithThinking(text.trim() ? text : '收到。')
    const b2 = p2.bubbles
    logWeChatAiReplyDebug('vision-fallback-text', text, b2, p2.forwardHistory, p2.mutualFriendChain)
    return {
      bubbles: b2.length ? b2 : [text.trim() || '收到。'],
      orderedSegments: p2.orderedSegments?.length
        ? p2.orderedSegments
        : (b2.length ? b2 : [text.trim() || '收到。']).map((t) => ({ kind: 'bubble' as const, text: t })),
      thinking: p2.thinking,
      danmakuLines: p2.danmakuLines,
      worldBookPatches: p2.worldBookPatches,
      worldBookEpilogueJudged: p2.worldBookEpilogueJudged,
      observationNotesPatches: p2.observationNotesPatches,
      observationNotesJudged: p2.observationNotesJudged,
      lifeLedgerPatches: p2.lifeLedgerPatches,
      lifeLedgerJudged: p2.lifeLedgerJudged,
      scheduleCalendarOps: p2.scheduleCalendarOps,
      scheduleCalendarJudged: p2.scheduleCalendarJudged,
      forwardHistory: p2.forwardHistory,
      mutualFriendChain: p2.mutualFriendChain,
      heartWhisper: p2.heartWhisper,
      groupHeartWhisperEntries: p2.groupHeartWhisperEntries,
    }
  }
}

/**
 * 根据当前聊天记录请求对方（助手）的单条文本回复（兼容旧逻辑）。
 */
export async function requestWeChatPeerReply(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity?: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  longTermMemoryNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  currentTimeMs?: number
  /** 默认 `persona`；内置 Lumi 会话固定 `lumi-assistant`（与人设绑定无关）。 */
  promptMode?: WeChatChatPromptMode
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
}): Promise<string> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }

  const promptMode = params.promptMode ?? 'persona'
  const system = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity ?? null,
    playerDisplayName: params.playerDisplayName,
    promptMode,
    longTermMemoryNotes: params.longTermMemoryNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    currentTimeMs: params.currentTimeMs,
    chatMemberIds: resolveChatWorldbookMemberIds(params.chatMemberIds, params.character),
    globalWechatPlate: params.globalWechatPlate,
    worldBookPlaceholderIdMap: params.worldBookPlaceholderIdMap,
  })
  const history = transcriptToMessages(params.transcript)
  const messages: OpenAiCompatibleMessage[] = [{ role: 'system', content: system }, ...history]

  const isLumi = promptMode === 'lumi-assistant'
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: isLumi ? 0.62 : 0.78,
  })
  const cleaned = text.replace(/^\s*【[^】]+】\s*/g, '').trim()
  return cleaned || text.trim()
}

function parseHeartWhisperFromModel(text: string): Omit<HeartWhisper, 'timestamp'> {
  return parseHeartWhisperOutput(text)
}

function formatHeartWhisperTimestamp(ts: number): string {
  const d = new Date(ts)
  const pad2 = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function resolveUserPronoun(playerIdentity: PlayerIdentity | null): '他' | '她' {
  return playerIdentity?.gender === 'female' ? '她' : '他'
}

function normalizeUserImpressionPronoun(text: string, pronoun: '他' | '她'): string {
  const src = String(text ?? '').trim()
  if (!src) return ''
  return src.replace(/ta/gi, pronoun).replace(/ＴＡ/gi, pronoun)
}

type GroupPsycheModelEntry = {
  character_id: string
  location: string
  clothing: string
  posture: string
  monologue: string
  impression_on_user: string
}

function parseGroupPsycheFromModel(text: string): GroupPsycheModelEntry[] {
  return parseGroupHeartWhisperOutput(text)
}

/** 推理模型常在 </thinking> 之后才输出 JSON；推理段里的「{」会误导 naive 的 indexOf（体征等 JSON 复用） */
function thinkingAwareJsonSearchBases(raw: string): string[] {
  const fenced = stripAssistantFence(String(raw ?? '').trim())
  if (!fenced) return ['']
  const closeTag = '</thinking>'
  const idx = fenced.lastIndexOf(closeTag)
  const ordered: string[] = []
  if (idx >= 0) {
    const tail = fenced.slice(idx + closeTag.length).trim()
    if (tail.includes('{')) ordered.push(tail)
  }
  ordered.push(fenced)
  return [...new Set(ordered)]
}

/** 从首个 { 起截取平衡的一层 JSON 对象，避免字符串内含 `}` 时 lastIndexOf 误切 */
function sliceBalancedJsonObject(s: string): string | null {
  const start = s.indexOf('{')
  if (start < 0) return null
  let depth = 0
  let inStr = false
  let esc = false
  for (let i = start; i < s.length; i += 1) {
    const c = s[i]
    if (inStr) {
      if (esc) {
        esc = false
        continue
      }
      if (c === '\\') {
        esc = true
        continue
      }
      if (c === '"') inStr = false
      continue
    }
    if (c === '"') {
      inStr = true
      continue
    }
    if (c === '{') depth += 1
    else if (c === '}') {
      depth -= 1
      if (depth === 0) return s.slice(start, i + 1)
    }
  }
  return null
}

function escapeRegExpForAlias(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 群心语「对你的看法」：统一用「你」指用户，并尽量去掉模型误写的用户真名/昵称 */
function normalizeGroupImpressionOnUser(raw: string, userAliases: string[]): string {
  let s = String(raw ?? '').trim()
  const aliases = [...new Set(userAliases.map((x) => String(x ?? '').trim()).filter((x) => x.length >= 2))].sort(
    (a, b) => b.length - a.length,
  )
  for (const name of aliases) {
    try {
      s = s.replace(new RegExp(escapeRegExpForAlias(name), 'g'), '你')
    } catch {
      /* ignore */
    }
  }
  s = s.replace(/\bta\b/gi, '你').replace(/ＴＡ/g, '你')
  return s.trim()
}

export function mergeGroupPsycheArchive(
  roster: { charId: string; name: string; avatarUrl: string; npcPronoun: '他' | '她' }[],
  entries: GroupPsycheModelEntry[],
  nowMs: number,
  userAliasesToStrip: string[],
): GroupPsycheArchive {
  const byId = new Map(entries.map((e) => [e.character_id.trim(), e]))
  const ts = formatHeartWhisperTimestamp(nowMs)
  const characters: CharacterPsyche[] = roster.map((r) => {
    const id = r.charId.trim()
    const npc = r.npcPronoun === '她' ? '她' : '他'
    const e = byId.get(id)
    return {
      charId: id,
      avatarUrl: r.avatarUrl || '',
      name: (r.name.trim() || id).trim(),
      location: e?.location || '群内同一会话场景',
      clothing: e?.clothing || '日常便装',
      posture: e?.posture || '坐姿自然，视线落在对话列表上',
      monologue: e?.monologue || '我在想刚才群里说到的那几句。',
      impressionOnUser:
        normalizeGroupImpressionOnUser(e?.impression_on_user || '', userAliasesToStrip) ||
        `${npc}觉得你在群里的态度还算正常，会接着听你后面怎么说。`,
    }
  })
  return { timestamp: ts, characters }
}

/** 群聊：一次请求返回群内各 NPC 的心语档案（与 IndexedDB `groupPsyche` 对应） */
export async function requestWeChatGroupPsyche(params: {
  apiConfig: ApiConfig | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  roster: { charId: string; name: string; avatarUrl: string; npcPronoun: '他' | '她' }[]
  /** 从 impression 正文中剥离的用户侧称呼（备注名、资料名等），避免直呼姓名 */
  userAliasesToStrip?: string[]
  nowMs?: number
  longTermMemoryNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  /** 档案室法则成员 ID；未传时默认取 roster 内 NPC */
  chatMemberIds?: string[]
}): Promise<GroupPsycheArchive> {
  const roster = params.roster.filter((m) => m.charId?.trim())
  const nowMs = typeof params.nowMs === 'number' && Number.isFinite(params.nowMs) ? params.nowMs : Date.now()
  if (!roster.length) {
    return { timestamp: formatHeartWhisperTimestamp(nowMs), characters: [] }
  }
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const wbIds =
    params.chatMemberIds != null
      ? [...new Set(params.chatMemberIds.map((x) => String(x ?? '').trim()).filter(Boolean))]
      : [...new Set(roster.map((r) => r.charId.trim()))]
  const rosterLines = roster
    .map((r) => {
      const id = r.charId.trim()
      const name = (r.name.trim() || id).trim()
      const pronoun = r.npcPronoun === '她' ? '她' : '他'
      return `- ${id} | ${name} | ${pronoun}`
    })
    .join('\n')
  const memoryMomentImages = (params.longTermMemoryMomentImages ?? [])
    .map((u) => u.trim())
    .filter(Boolean)
  const memoryImagesAppendix = memoryMomentImages.length
    ? `\n\n---\n${WECHAT_MEMORY_MOMENT_IMAGES_APPENDIX}\n`
    : ''
  const base = await materializeSystemContent({
    character: null,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: 'persona',
    longTermMemoryNotes: params.longTermMemoryNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    currentTimeMs: nowMs,
    chatMemberIds: wbIds,
    globalWechatPlate: 'group_chat',
  })
  const history = transcriptToMessages(params.transcript.slice(-36), { groupChat: true })
  const stripHint =
    (params.userAliasesToStrip ?? []).filter((s) => String(s).trim().length >= 2).length > 0
      ? `\n【用户称呼禁令补充】以下字符串仅为系统侧标识，**禁止**写入「对你看法」正文，对用户一律称「你」：${[...new Set((params.userAliasesToStrip ?? []).map((s) => String(s).trim()).filter((s) => s.length >= 2))].join('、')}\n`
      : ''
  const messages: OpenAiCompatibleMessage[] = [
    {
      role: 'system',
      content: `${base}${memoryImagesAppendix}\n\n---\n【群聊心语生成规则】\n${WECHAT_GROUP_PSYCHE_SYSTEM_PROMPT}\n\n【NPC 名单】（每行一项：id | 显示名 | npc_pronoun；在「对你看法」里用 npc_pronoun 指代该 NPC 本人，写「你」指用户）\n${rosterLines}${stripHint}`,
    },
    ...history,
    {
      role: 'user',
      content:
        '请基于刚刚最后一轮群聊对话，完整输出群聊心语 XML（仅 <heart_whisper_group>…</heart_whisper_group>，禁止 JSON）。每位 NPC 一段 <character>，子标签须全部闭合。',
    },
  ]
  const text = await callWeChatPeerReplyChat(cfg, messages, {
    memoryMomentImages,
    temperature: 0.76,
    max_tokens: 4500,
  })
  const parsed = parseGroupPsycheFromModel(text)
  return mergeGroupPsycheArchive(roster, parsed, nowMs, params.userAliasesToStrip ?? [])
}

export async function requestWeChatHeartWhisper(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  nowMs?: number
  timePerceptionEnabled?: boolean
  longTermMemoryNotes?: string
  storyTimelineNotes?: string
  crossChannelTimelineNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  recentPrivateAiRoundsNotes?: string
  recentOfflineAiRoundsNotes?: string
  recentMeetAiRoundsNotes?: string
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
  wechatHomeProfile?: { displayName: string; signature?: string } | null
  altAccountProbeBlock?: string
  nonPrimarySpeakerLine?: boolean
  worldBookPlayerIdentity?: PlayerIdentity | null
  worldBookUserLineLabel?: string
}): Promise<HeartWhisper> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const worldBookIdentity = params.worldBookPlayerIdentity ?? params.playerIdentity
  const expandNames = resolveCharUserNamesForPrompt({
    character: params.character,
    playerIdentity: worldBookIdentity,
    playerDisplayName: params.playerDisplayName,
  })
  const sessionExpandNames = resolveCharUserNamesForPrompt({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
  })
  const wbLineLabel = params.worldBookUserLineLabel?.trim() || expandNames.userName
  const speakerSplit =
    expandNames.userName.trim().toLowerCase() !== sessionExpandNames.userName.trim().toLowerCase()
  const heartSplitDirective =
    params.character && params.promptMode === 'persona' && speakerSplit
      ? buildWechatHeartWhisperSpeakerSplitDirective({
          charName: expandNames.charName,
          worldBookUserLineLabel: wbLineLabel,
          primaryUserName: expandNames.userName,
          sessionSpeakerLabel: sessionExpandNames.userName,
        })
      : ''

  const base = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: params.promptMode,
    wechatHomeProfile: params.wechatHomeProfile,
    altAccountProbeBlock: params.altAccountProbeBlock,
    longTermMemoryNotes: params.longTermMemoryNotes,
    storyTimelineNotes: params.storyTimelineNotes,
    crossChannelTimelineNotes: params.crossChannelTimelineNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    recentPrivateAiRoundsNotes: params.recentPrivateAiRoundsNotes,
    recentOfflineAiRoundsNotes: params.recentOfflineAiRoundsNotes,
    recentMeetAiRoundsNotes: params.recentMeetAiRoundsNotes,
    currentTimeMs: params.nowMs,
    timePerceptionEnabled: params.timePerceptionEnabled,
    chatMemberIds: resolveChatWorldbookMemberIds(params.chatMemberIds, params.character),
    globalWechatPlate: params.globalWechatPlate ?? 'private_chat',
    worldBookPlaceholderIdMap: params.worldBookPlaceholderIdMap,
    nonPrimarySpeakerLine: params.nonPrimarySpeakerLine,
    worldBookPlayerIdentity: params.worldBookPlayerIdentity,
    worldBookUserLineLabel: params.worldBookUserLineLabel,
  })
  const history = transcriptToMessages(params.transcript.slice(-24))
  const userPronoun = resolveUserPronoun(params.playerIdentity)
  const heartUserAsk =
    '请基于刚刚最后一轮对话，完整输出心语 XML（仅 <heart_whisper>…</heart_whisper>，禁止 JSON）。五个子标签都必须有实质内容并写完闭合标签；<thoughts> 至少两句，<view_on_user> 至少一句，禁止截断或留空。'
  const messages: OpenAiCompatibleMessage[] = [
    {
      role: 'system',
      content: `${base}\n\n---\n【心语生成规则】\n${WECHAT_HEART_WHISPER_SYSTEM_PROMPT}${heartSplitDirective ? `\n\n${heartSplitDirective}` : ''}\n\n【本轮代词约束】\n在 <view_on_user> 里，用户必须被称为“${userPronoun}”，指**本窗口发言人**；禁止出现 ta/TA/Ta。`,
    },
    ...history,
    { role: 'user', content: heartUserAsk },
  ]
  const chatOpts = { temperature: 0.78, max_tokens: 2800 } as const
  let text = await openAiCompatibleChat(cfg, messages, chatOpts)
  let parsed = parseHeartWhisperFromModel(text)
  // 推理模型常把 token 花在思维链上，正文在 thoughts/view_on_user 处被截断；旧逻辑会填假占位句，看起来像「截断的心语」。
  if (!parsed.innerThoughts.trim() || !parsed.userImpression.trim()) {
    text = await openAiCompatibleChat(
      cfg,
      [
        ...messages.slice(0, -1),
        {
          role: 'user',
          content:
            heartUserAsk +
            '\n（上次返回不完整：请重新输出完整 <heart_whisper> XML，务必写完并闭合 <thoughts> 与 <view_on_user>。）',
        },
      ],
      chatOpts,
    )
    parsed = parseHeartWhisperFromModel(text)
  }
  if (!parsed.innerThoughts.trim() || !parsed.userImpression.trim()) {
    throw new Error(
      '心语不完整：模型未写完 <thoughts> 或 <view_on_user>（常见于输出截断或推理占满额度）。请再点一次「生成心语」，或换非推理/更长输出的模型。',
    )
  }
  const nowMs = typeof params.nowMs === 'number' && Number.isFinite(params.nowMs) ? params.nowMs : Date.now()
  return {
    timestamp: formatHeartWhisperTimestamp(nowMs),
    location: parsed.location || '未知地点',
    action: parsed.action || '轻轻调整了坐姿',
    outfit: parsed.outfit || '日常便装',
    innerThoughts: parsed.innerThoughts.trim(),
    userImpression: normalizeUserImpressionPronoun(parsed.userImpression, userPronoun),
  }
}

function clampPsycheMetric(v: unknown, fallback = 50): number {
  const n = Number(v)
  if (!Number.isFinite(n)) return fallback
  return Math.max(0, Math.min(100, Math.round(n)))
}

function parseCharacterPsycheJson(text: string): {
  metrics: Pick<
    CharacterPsycheState,
    | 'affection'
    | 'mood'
    | 'heartbeat'
    | 'security'
    | 'trust'
    | 'calmness'
    | 'possessiveness'
    | 'jealousy'
    | 'disgust'
    | 'rebellion'
    | 'health'
    | 'satiety'
    | 'sleepiness'
    | 'arousal'
  >
  summaries: CharacterPsychePageSummaries
} {
  const bases = thinkingAwareJsonSearchBases(text)
  let lastErr: unknown = null
  const txt = (v: unknown) => String(v ?? '').trim()

  for (const base of bases) {
    const balanced = sliceBalancedJsonObject(base)
    const jsonText =
      balanced ??
      (() => {
        const t = base.trim()
        const start = t.indexOf('{')
        const end = t.lastIndexOf('}')
        return start >= 0 && end > start ? t.slice(start, end + 1) : t
      })()
    try {
      const j = JSON.parse(jsonText) as Record<string, unknown>
      return {
        metrics: {
          affection: clampPsycheMetric(j.affection),
          mood: clampPsycheMetric(j.mood),
          heartbeat: clampPsycheMetric(j.heartbeat),
          security: clampPsycheMetric(j.security),
          trust: clampPsycheMetric(j.trust),
          calmness: clampPsycheMetric(j.calmness),
          possessiveness: clampPsycheMetric(j.possessiveness),
          jealousy: clampPsycheMetric(j.jealousy),
          disgust: clampPsycheMetric(j.disgust),
          rebellion: clampPsycheMetric(j.rebellion),
          health: clampPsycheMetric(j.health),
          satiety: clampPsycheMetric(j.satiety),
          sleepiness: clampPsycheMetric(j.sleepiness),
          arousal: clampPsycheMetric(j.arousal),
        },
        summaries: {
          emotion: txt(j.summary_emotion),
          darkness: txt(j.summary_darkness),
          vitals: txt(j.summary_vitals),
        },
      }
    } catch (e) {
      lastErr = e
    }
  }

  const hint =
    lastErr instanceof Error && lastErr.message ? lastErr.message : '模型返回可能混入了思维链、截断或非 JSON'
  throw new Error(`体征监测 JSON 解析失败：${hint}。请重试或更换模型。`)
}

export type CharacterPsycheGenerated = {
  state: CharacterPsycheState
  summaries: CharacterPsychePageSummaries
}

export async function requestWeChatCharacterPsyche(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  nowMs?: number
  timePerceptionEnabled?: boolean
  longTermMemoryNotes?: string
  storyTimelineNotes?: string
  crossChannelTimelineNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
  worldBookPlaceholderIdMap?: Readonly<Record<string, string>>
  wechatHomeProfile?: { displayName: string; signature?: string } | null
  altAccountProbeBlock?: string
  nonPrimarySpeakerLine?: boolean
  worldBookPlayerIdentity?: PlayerIdentity | null
  worldBookUserLineLabel?: string
}): Promise<CharacterPsycheGenerated> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const worldBookIdentity = params.worldBookPlayerIdentity ?? params.playerIdentity
  const expandNames = resolveCharUserNamesForPrompt({
    character: params.character,
    playerIdentity: worldBookIdentity,
    playerDisplayName: params.playerDisplayName,
  })
  const sessionExpandNames = resolveCharUserNamesForPrompt({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
  })
  const wbLineLabel = params.worldBookUserLineLabel?.trim() || expandNames.userName
  const speakerSplit =
    expandNames.userName.trim().toLowerCase() !== sessionExpandNames.userName.trim().toLowerCase()
  const heartSplitDirective =
    params.character && params.promptMode === 'persona' && speakerSplit
      ? buildWechatHeartWhisperSpeakerSplitDirective({
          charName: expandNames.charName,
          worldBookUserLineLabel: wbLineLabel,
          primaryUserName: expandNames.userName,
          sessionSpeakerLabel: sessionExpandNames.userName,
        })
      : ''

  const base = await materializeSystemContent({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    promptMode: params.promptMode,
    wechatHomeProfile: params.wechatHomeProfile,
    altAccountProbeBlock: params.altAccountProbeBlock,
    longTermMemoryNotes: params.longTermMemoryNotes,
    storyTimelineNotes: params.storyTimelineNotes,
    crossChannelTimelineNotes: params.crossChannelTimelineNotes,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    offlineDatingPlotsContext: params.offlineDatingPlotsContext,
    recentGroupChatsReference: params.recentGroupChatsReference,
    unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
    unsummarizedGroupNotes: params.unsummarizedGroupNotes,
    currentTimeMs: params.nowMs,
    timePerceptionEnabled: params.timePerceptionEnabled,
    chatMemberIds: resolveChatWorldbookMemberIds(params.chatMemberIds, params.character),
    globalWechatPlate: params.globalWechatPlate ?? 'private_chat',
    worldBookPlaceholderIdMap: params.worldBookPlaceholderIdMap,
    nonPrimarySpeakerLine: params.nonPrimarySpeakerLine,
    worldBookPlayerIdentity: params.worldBookPlayerIdentity,
    worldBookUserLineLabel: params.worldBookUserLineLabel,
  })
  const history = transcriptToMessages(params.transcript.slice(-24))
  const charName = expandNames.charName.trim() || 'TA'
  const messages: OpenAiCompatibleMessage[] = [
    {
      role: 'system',
      content: `${base}\n\n---\n【体征监测生成规则】\n${WECHAT_CHARACTER_PSYCHE_SYSTEM_PROMPT}${heartSplitDirective ? `\n\n${heartSplitDirective}` : ''}`,
    },
    ...history,
    {
      role: 'user',
      content: `角色全名：${charName}\n请基于刚刚最后一轮对话，以第二人称「你」向 User 转述 ${charName} 的状态，输出体征与心理监测 JSON。`,
    },
  ]
  const text = await openAiCompatibleChat(cfg, messages, { temperature: 0.72, max_tokens: 1800 })
  const parsed = parseCharacterPsycheJson(text)
  const state = applyAffectionDerivedRelationship(
    normalizeCharacterPsycheState({
      ...parsed.metrics,
      summaries: {
        emotion: parsed.summaries.emotion || undefined,
        darkness: parsed.summaries.darkness || undefined,
        vitals: parsed.summaries.vitals || undefined,
      },
    }),
  )
  return {
    state,
    summaries: {
      emotion: parsed.summaries.emotion || `你还没留下新的话头，${charName}的情绪面暂无明显波动。`,
      darkness: parsed.summaries.darkness || `你还没留下新的话头，${charName}的羁绊面暂无明显波动。`,
      vitals: parsed.summaries.vitals || `你还没留下新的话头，${charName}的生理体征暂无明显波动。`,
    },
  }
}

/** 自动总结入库正文：统一占位符，便于改名后注入/展示仍解析为最新显示名 */
const MEMORY_BODY_PLACEHOLDER_INSTRUCTION = `
【记忆正文·指称铁律】（**仅**约束「正文」叙事字段；**primary 与 linked 的正文同等遵守**）
- 正文**禁止**抄写材料里的**玩家、对方人设及其他出镜角色**的**真实姓名、完整档案昵称、微信号**。
- **禁止**把材料里出现过的称呼**原样汉字串**写进正文（含：对话台词里的直呼、群昵称、通讯录备注、摘录标题行「显示名：」后的标签、线上发言者标签里的昵称等）。指人**只能**用 {{user}} / {{char}} / {{archive_char}} / {{id:UUID}}，或不含上述专名的**纯泛称**（如「对方店里那位同事」须仍不夹真名）。
- 玩家：**全文第三人称档案体**；凡写到玩家的行为/发言/请求，**必须**写 **{{user}}**（可写「{{user}}向{{char}}…」），**禁止**第一人称「我」「我的」；**禁止**用「用户」「玩家」及材料中的身份姓名为指代。
- **当前私聊会话中的对方人设**（本条记忆将挂在该角色档案下）：须用 {{char}} 指代，**禁止**写其材料中的显示名。
- 若材料涉及**线下约会存档主角**（人脉/约会根人设）：用 {{archive_char}}；**禁止**用「主要角色」「男主角」「女主角」「存档主角」等泛称代替占位符。
- 其他已知人设：若用户消息附录或摘录标题中给出了 **character_id**（UUID），正文须写 {{id:该id}}（把「该id」换成真实 UUID），与材料**完全一致、无空格**；**禁止**臆造 id；**禁止**写 id 的十六进制简码或 UUID 裸串（如 \`8219487c\`）；**禁止**嵌套写 \`{{id:{{id:…}}}}\`，只写一层 \`{{id:完整id}\`。
- 若材料含「转发【收藏】」：原发送者须用 {{id:…}} 或泛称指代，**禁止**写角色 id 简码；收藏内容摘要可概括写入，勿把「[收藏]」当正文事实。
（说明：分类 / 精准 / 情绪 / 关键词 仍可从材料提炼**场景、物品、事件**类钩子词便于搜索；尽量不要把人物全名塞进触发维。）
`.trim()

/** 微信线上总结：纯文本三行结构（标题 + 关键词 + 正文），与入库格式一致。 */
const ONLINE_WECHAT_MEMORY_PROSE_OUTPUT_RULE = buildFlatMemorySummaryProseOutputRule(
  MEMORY_BODY_PLACEHOLDER_INSTRUCTION,
)

const ONLINE_WECHAT_MEMORY_SUMMARY_SYSTEM = `
你是「微信线上总结」助手。用户会给出尚未总结的聊天摘录（可能含私聊与/或遇见会话），请写成一条可长期沿用的备忘。
要求：
- **只输出三行结构**（见下方格式），禁止 JSON、禁止思维链、禁止英文分析。
- **全文第三人称**；只总结材料中可直接核对的事实（谁说了什么、确认/约定了什么、结果怎样）。
- 材料中的 \`【动描】\` / 旁白行：是角色手机侧线下动作/神态的客观描写，**应纳入总结作背景事实**（写清角色当时在做什么）；**不要**写成用户已被告知或双方共知，除非同段材料里有明确对白告知。
- 禁止心理臆测、文学修辞、分析报告口吻；不要写「用户说」「对方说」等元话语。
- 标题与关键词须从材料提炼，便于日后检索。
${ONLINE_WECHAT_MEMORY_PROSE_OUTPUT_RULE}
`.trim()

export type MemoryAutoSummaryResult = {
  content: string
  /** 线上总结短标题（与线下摘要 row_title 同构） */
  rowTitle?: string
  /** 线上总结检索词（与线下摘要 row_keywords 同构） */
  rowKeywords?: string[]
  memoryTriggerCategory?: string
  memoryTriggerPrecise?: string
  memoryTriggerEmotionNeed?: string[]
  /** 对应 JSON 字段 extra_keywords：三维之外至多 2 条补充触发短语，入库时并入 memoryKeywords */
  memorySupplementKeywords?: string[]
  /** 可选剧情时间轴增量（仅线下合并总结 JSON 的 timeline 字段） */
  timeline?: StoryTimelineSummaryDelta
}

/** 单次总结模型调用：解析结果 + 原始输出（失败排查用）。 */
export type MemoryAutoSummaryAttempt = {
  summary: MemoryAutoSummaryResult
  rawModelOutput: string
}

function finalizeMemorySummaryContent(raw: string): string {
  const normalized = stripFlatMemorySummaryStorageMarkers(String(raw ?? ''))
  const repaired = repairMemorySummaryBodyFromModel(normalized)
  if (!repaired.trim()) return ''
  if (looksLikeMemoryJsonSchemaLeak(repaired)) return ''
  return repaired.trim()
}

function clampMemorySummaryTriggers(o: MemoryAutoSummaryResult): MemoryAutoSummaryResult {
  const rowTitle = normalizeStoryTimelineRowTitle(o.rowTitle)
  const rowKeywords = normalizeStoryTimelineRowKeywords(o.rowKeywords)
  const resolvedRowKeywords =
    rowKeywords.length > 0
      ? rowKeywords
      : (() => {
          const legacy: string[] = []
          const cat = normalizeStoryTimelineRowKeyword(o.memoryTriggerCategory)
          if (cat) legacy.push(cat)
          const precise = String(o.memoryTriggerPrecise ?? '')
            .replace(/\s+/g, '')
            .trim()
            .slice(0, 10)
          if (precise) legacy.push(precise)
          for (const e of o.memoryTriggerEmotionNeed ?? []) {
            const t = normalizeStoryTimelineRowKeyword(e)
            if (t) legacy.push(t)
          }
          for (const e of o.memorySupplementKeywords ?? []) {
            const t = String(e ?? '').replace(/\s+/g, '').trim().slice(0, 16)
            if (t) legacy.push(t)
          }
          return normalizeStoryTimelineRowKeywords(legacy)
        })()
  return {
    content: finalizeMemorySummaryContent(o.content),
    ...(rowTitle ? { rowTitle } : {}),
    ...(resolvedRowKeywords.length ? { rowKeywords: resolvedRowKeywords } : {}),
    memoryTriggerCategory: clampModelMemoryTriggerCategory(o.memoryTriggerCategory),
    memoryTriggerPrecise: clampModelMemoryTriggerPrecise(o.memoryTriggerPrecise),
    memoryTriggerEmotionNeed: clampModelMemoryEmotionNeedList(o.memoryTriggerEmotionNeed),
    memorySupplementKeywords: clampModelMemorySupplementKeywords(o.memorySupplementKeywords),
    ...(o.timeline ? { timeline: o.timeline } : {}),
  }
}

/** 解析自动总结模型输出（纯文本三行结构优先；兼容旧版 JSON）。 */
export function parseMemoryAutoSummaryModelOutput(raw: string): MemoryAutoSummaryResult {
  const prose = parseFlatMemorySummaryProseOutput(raw)
  if (prose?.content.trim()) {
    return clampMemorySummaryTriggers({
      content: prose.content,
      ...(prose.rowTitle ? { rowTitle: prose.rowTitle } : {}),
      ...(prose.rowKeywords?.length ? { rowKeywords: prose.rowKeywords } : {}),
    })
  }

  const stripped = stripAssistantFence(String(raw ?? '')).trim()
  const start = stripped.indexOf('{')
  const end = stripped.lastIndexOf('}')
  if (start < 0 || end <= start) {
    return clampMemorySummaryTriggers({
      content: resolveMemorySummaryContentFromModelRaw(raw),
    })
  }
  try {
    const j = JSON.parse(stripped.slice(start, end + 1)) as Record<string, unknown>
    const primObj = j.primary
    const contentSource =
      primObj && typeof primObj === 'object' && !Array.isArray(primObj)
        ? (primObj as Record<string, unknown>)
        : j
    const content = String(contentSource.content ?? j.content ?? '')
      .trim()
      .replace(/^\s*【[^】]+】\s*/g, '')
      .trim()
    const category =
      typeof contentSource.category === 'string'
        ? contentSource.category
        : typeof j.category === 'string'
          ? j.category
          : typeof j.memoryTriggerCategory === 'string'
            ? j.memoryTriggerCategory
            : ''
    const precise =
      typeof contentSource.precise === 'string'
        ? contentSource.precise
        : typeof j.precise === 'string'
          ? j.precise
          : typeof j.memoryTriggerPrecise === 'string'
            ? j.memoryTriggerPrecise
            : ''
    const emRaw =
      contentSource.emotion_need ??
      contentSource.emotionNeed ??
      j.emotion_need ??
      j.emotionNeed ??
      j.memoryTriggerEmotionNeed
    const emotion_need = Array.isArray(emRaw) ? emRaw.map((x) => String(x ?? '').trim()).filter(Boolean) : []
    const exRaw =
      contentSource.extra_keywords ??
      contentSource.extraKeywords ??
      j.extra_keywords ??
      j.extraKeywords ??
      j.memorySupplementKeywords
    const extra_keywords = Array.isArray(exRaw) ? exRaw.map((x) => String(x ?? '').trim()) : []
    const rowTitle = normalizeStoryTimelineRowTitle(
      contentSource.row_title ?? contentSource.rowTitle ?? j.row_title ?? j.rowTitle,
    )
    const rowKeywords = normalizeStoryTimelineRowKeywords(
      contentSource.row_keywords ??
        contentSource.rowKeywords ??
        contentSource.keywords ??
        contentSource.keyword ??
        j.row_keywords ??
        j.rowKeywords ??
        j.keywords ??
        j.keyword,
    )
    const timeline = parseStoryTimelineSummaryDelta(contentSource.timeline ?? j.timeline)
    return clampMemorySummaryTriggers({
      content: resolveMemorySummaryContentFromModelRaw(raw, content),
      ...(rowTitle ? { rowTitle } : {}),
      ...(rowKeywords.length ? { rowKeywords } : {}),
      memoryTriggerCategory: category.trim() || undefined,
      memoryTriggerPrecise: precise.trim() || undefined,
      memoryTriggerEmotionNeed: emotion_need.length ? emotion_need : undefined,
      memorySupplementKeywords: extra_keywords.length ? extra_keywords : undefined,
      ...(timeline ? { timeline } : {}),
    })
  } catch {
    return clampMemorySummaryTriggers({
      content: resolveMemorySummaryContentFromModelRaw(raw),
    })
  }
}

/**
 * 微信线上总结：把未总结聊天摘录交给总结模型，输出标题 + 关键词 + 正文（扁平 JSON）。
 */
export async function requestWeChatMemorySummary(params: {
  apiConfig: ApiConfig | null
  transcript: ChatTranscriptTurn[]
  /** 当前私聊对象人设 id，用于性别指代附录 */
  peerCharacterId?: string
}): Promise<MemoryAutoSummaryResult> {
  const attempt = await requestSimpleOnlineMemorySummary({
    apiConfig: params.apiConfig,
    onlineTranscript: params.transcript,
    peerCharacterId: params.peerCharacterId,
  })
  return attempt.summary
}

/**
 * 纯线上（微信私聊 / 遇见，无线下约会）自动总结：单次调用、纯文本三行结构，不走 primary+linked 合并链路。
 */
export async function requestSimpleOnlineMemorySummary(params: {
  apiConfig: ApiConfig | null
  onlineTranscript: ChatTranscriptTurn[]
  meetTranscript?: ChatTranscriptTurn[]
  peerFallback?: string
  peerCharacterId?: string
  /** 角色时间设置/剧情轴「现在」；摘要剧情日须用此时点 */
  storyNowLabel?: string | null
}): Promise<MemoryAutoSummaryAttempt> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const peer = params.peerFallback?.trim() || '对方'
  const onlineBlock = formatUnifiedMemoryOnlineBlock(params.onlineTranscript, peer)
  const meetBlock =
    params.meetTranscript && params.meetTranscript.length
      ? formatUnifiedMemoryOnlineBlock(params.meetTranscript, peer)
      : ''
  const genderAppendix = await buildMemorySummaryPeerGenderAppendix(params.peerCharacterId)
  let nowLabel = String(params.storyNowLabel ?? '').trim()
  if (!nowLabel && params.peerCharacterId?.trim()) {
    try {
      nowLabel = (await resolveCharacterCurrentStoryStamp(params.peerCharacterId)).storyTimeLabel?.trim() || ''
    } catch {
      nowLabel = ''
    }
  }
  const nowLine = nowLabel
    ? `【剧情现在】当前故事时间为 **${nowLabel}**。摘要若写日期必须用这一天，**禁止**写成更晚的公历日（含材料里旧消息戳/线下末条若已超前）。\n\n`
    : ''
  const materialParts = [
    `【微信私聊摘录（未总结）】\n${onlineBlock}`,
    meetBlock ? `【遇见会话摘录（未总结）】\n${meetBlock}` : '',
  ].filter(Boolean)
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: ONLINE_WECHAT_MEMORY_SUMMARY_SYSTEM },
    {
      role: 'user',
      content:
        `${nowLine}` +
        `以下是尚未总结的线上聊天材料，请**仅**基于下列内容输出三行结构（【摘要标题】【摘要关键词】【摘要正文】）：\n\n` +
        `${materialParts.join('\n\n')}\n\n` +
        `【指称】摘录标签「我」=玩家、「对方」= {{char}}；正文须第三人称：玩家只许 {{user}}，对方只许 {{char}}，禁止第一人称「我」及真名/昵称汉字。${genderAppendix}`,
    },
  ]
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: 0.35,
    max_tokens: 900,
  })
  return { summary: parseMemoryAutoSummaryModelOutput(text), rawModelOutput: text }
}

const MEET_MEMORY_SUMMARY_SYSTEM = MEET_ENCOUNTER_MEMORY_SUMMARY_SYSTEM

/** 遇见临时会话 → 长期记忆（入库带 memoryScope=meet 与 [遇见] 前缀） */
export async function requestMeetEncounterMemorySummary(params: {
  apiConfig: ApiConfig | null
  transcript: ChatTranscriptTurn[]
  npcNickname?: string
}): Promise<MemoryAutoSummaryResult> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const tail = params.transcript.slice(-48)
  const lines = tail
    .map((t) => `${t.from === 'self' ? '我' : '对方'}：${String(t.text || '').trim()}`)
    .filter((s) => s.length > 3)
  const nick = params.npcNickname?.trim()
  const userBlock = lines.length ? lines.join('\n') : '（无有效对话）'
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: MEET_MEMORY_SUMMARY_SYSTEM },
    {
      role: 'user',
      content:
        `以下是「遇见」App 临时邂逅会话摘录${nick ? `（对方网名：${nick}，正文指代仍用 {{char}}）` : ''}，请输出三行结构（【摘要标题】【摘要关键词】【摘要正文】）：\n\n${userBlock}\n\n` +
        `【指称】摘录中的显示名不得写入正文；全文第三人称；指对方人设只许 {{char}}，指玩家只许 {{user}}；禁止第一人称「我」。`,
    },
  ]
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: 0.35,
    max_tokens: 720,
  })
  const parsed = parseMemoryAutoSummaryModelOutput(text)
  return {
    ...parsed,
    content: sanitizeMeetMemorySummaryPlainContent(parsed.content),
  }
}

function sanitizeMeetMemorySummaryPlainContent(raw: string): string {
  return String(raw ?? '')
    .replace(/^\s*【[^】]+】\s*/g, '')
    .replace(/^\s*(\[遇见\]|\[私聊\]|\[线上\]|\[线下\]|\[群聊\]|\[关联线下\])+\s*/g, '')
    .trim()
}

const UNIFIED_MEMORY_SUMMARY_PROSE_OUTPUT_RULE = buildFlatMemorySummaryProseOutputRule(
  MEMORY_BODY_PLACEHOLDER_INSTRUCTION,
)

const UNIFIED_MEMORY_SUMMARY_SYSTEM = `
你是「长期记忆」提取助手。用户会提供两段材料：「线上聊天摘录」与「线下约会剧情摘录」，任一段可能为「（无）」。
要求：
- **只输出三行结构**（见下方格式），禁止 JSON。
- **全文第三人称**；把线上与线下里**实际发生**的信息合成一条连贯备忘；玩家用 **{{user}}**，对方用 **{{char}}**；**禁止**「我」；线下主角用 {{archive_char}}，其他人设用 {{id:UUID}}（遵守【记忆正文·指称铁律】）。
- 只总结本次材料中可直接核对的事实：谁说了什么、做了什么、约定了什么、场景与结果；禁止混入材料外的剧情。
- 线上 \`【动描】\` / 旁白：属 {{char}} 侧线下动作事实，**应写入总结作背景**；**勿**写成 {{user}} 已知情，除非同段有明确对白告知。
- 禁止写“我怎么想/我觉得/我感到”等主观心理；禁止推断角色未说出口的心理。
- 若某一栏为「（无）」，不要编造该栏内容；另一栏有内容则正常总结。
- 口语化、具体、可回忆；正文长度以 60～200 字为宜（信息很少时可更短）。
- 不要在正文里自行添加「[线上]」「[线下]」等来源标签（程序会统一加前缀）。
${UNIFIED_MEMORY_SUMMARY_PROSE_OUTPUT_RULE}
`.trim()

/**
 * 微信线上 + 约会线下 合并自动总结（入库前由调用方加 [线上]/[线下] 前缀）。
 */
export async function requestUnifiedMemorySummary(params: {
  apiConfig: ApiConfig | null
  onlineTranscript: ChatTranscriptTurn[]
  offlineTextBlock: string
}): Promise<MemoryAutoSummaryAttempt> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const onlineBlock = formatUnifiedMemoryOnlineBlock(params.onlineTranscript, '对方')
  let offlineBlock = String(params.offlineTextBlock || '').trim()
  if (!offlineBlock) offlineBlock = '（无）'
  if (offlineBlock.length > 8000) offlineBlock = `${offlineBlock.slice(0, 8000)}\n\n（以下线下摘录因长度已截断）`
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: UNIFIED_MEMORY_SUMMARY_SYSTEM },
    {
      role: 'user',
      content:
        `以下是「尚未总结」的材料，请仅基于这些内容输出三行结构（【摘要标题】【摘要关键词】【摘要正文】）：\n\n` +
        `【线上聊天摘录】\n${onlineBlock}\n\n` +
        `【线下约会剧情摘录】\n${offlineBlock}\n\n` +
        `【指称】材料里的人名、昵称、显示名标签**不得**原样写入正文；须占位符（与系统提示【记忆正文·指称铁律】一致）。`,
    },
  ]
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: 0.35,
    max_tokens: 880,
  })
  const parsed = parseMemoryAutoSummaryModelOutput(text)
  return {
    summary: {
      ...parsed,
      content: sanitizeUnifiedMemorySummaryPlainContent(parsed.content),
    },
    rawModelOutput: text,
  }
}

function sanitizeUnifiedMemorySummaryPlainContent(raw: string): string {
  const stripped = repairMemorySummaryBodyFromModel(
    String(raw ?? '')
      .replace(/^\s*【[^】]+】\s*/g, '')
      .replace(/^\s*(\[遇见\]|\[私聊\]|\[线上\]|\[线下\]|\[群聊\]|\[关联线下\])+\s*/g, '')
      .trim(),
  )
  if (!stripped || looksLikeMemoryJsonSchemaLeak(stripped)) return ''
  // 拒收仍含截断 JSON 外壳的片段，避免档案页直接展示 { "primary": ...
  if (/^\s*\{/.test(stripped) && /"primary"|"content"\s*:/i.test(stripped)) return ''
  return normalizeMemoryIdPlaceholderSyntax(normalizeMemorySummaryBodyAfterModel(stripped))
}

async function buildMemorySummaryPeerGenderAppendix(peerCharacterId: string | null | undefined): Promise<string> {
  const cid = peerCharacterId?.trim()
  if (!cid) return ''
  try {
    const ch = await personaDb.getCharacter(cid)
    const line = buildMemorySummaryCharGenderDirective(ch?.gender)
    return line ? `\n\n${line}` : ''
  } catch {
    return ''
  }
}

/** 线下摘要写事件前钉死 {{char}}/{{user}} 对应谁 */
async function buildMemorySummaryIdentityRosterAppendix(
  peerCharacterId: string | null | undefined,
  sessionPlayerIdentityId?: string | null,
): Promise<string> {
  const cid = peerCharacterId?.trim()
  if (!cid) return ''
  try {
    const ch = await personaDb.getCharacter(cid)
    const charDisplayName =
      String(ch?.name ?? '').trim() ||
      String(ch?.wechatNickname ?? '').trim() ||
      String(ch?.remark ?? '').trim()

    let userDisplayName = ''
    const tryIden = async (pid: string | null | undefined) => {
      const id = String(pid ?? '').trim()
      if (!id || id === '__none__') return ''
      try {
        const iden = await personaDb.getPlayerIdentity(id)
        return (
          String(iden?.wechatNickname ?? '').trim() ||
          String(iden?.name ?? '').trim() ||
          String(iden?.remark ?? '').trim()
        )
      } catch {
        return ''
      }
    }
    userDisplayName = await tryIden(sessionPlayerIdentityId)
    if (!userDisplayName) userDisplayName = await tryIden(ch?.playerIdentityId)
    if (!userDisplayName) {
      try {
        const cur = await personaDb.getCurrentIdentity()
        userDisplayName =
          String(cur?.wechatNickname ?? '').trim() ||
          String(cur?.name ?? '').trim() ||
          String(cur?.remark ?? '').trim()
      } catch {
        userDisplayName = ''
      }
    }

    const block = buildMemorySummaryIdentityRosterBlock({
      charDisplayName,
      userDisplayName,
    })
    return block ? `\n\n${block}` : ''
  } catch {
    return ''
  }
}

/** 约会剧情同一 HTTP 回复末尾追加的合并长期记忆分隔符（须单独成行）。新：markup；旧：JSON 分隔符仍可解析。 */
export const DATING_UNIFIED_MEMORY_JSON_DELIMITER = DATING_UNIFIED_MEMORY_MARKUP_DELIMITER
/** @deprecated 兼容旧分隔符字面量 */
export const DATING_UNIFIED_MEMORY_JSON_DELIMITER_LEGACY_EXPORT = DATING_UNIFIED_MEMORY_JSON_DELIMITER_LEGACY

/** 与 {@link requestUnifiedMemorySummaryWithLinked} 用户消息中的线上摘录格式一致。 */
export function formatUnifiedMemoryOnlineBlock(
  onlineTranscript: ChatTranscriptTurn[],
  peerFallback = '对方',
): string {
  const onlineLines = onlineTranscript
    .map((t) => {
      const who = t.from === 'self' ? '我' : (t.speakerLabel?.trim() || peerFallback)
      return `${who}：${String(t.text || '').trim()}`
    })
    .filter((s) => s.length > 3)
  return onlineLines.length ? onlineLines.join('\n') : '（无）'
}

export const UNIFIED_MEMORY_LINKED_JSON_RULE = `
${UNIFIED_MEMORY_LINKED_MARKUP_RULE}
${MEMORY_BODY_PLACEHOLDER_INSTRUCTION}
`.trim()

/** 约会单次模型回复：分隔剧情正文与末尾合并记忆（markup 优先，兼容旧 JSON 分隔符）。 */
export function splitDatingAiResponseAndUnifiedMemoryJson(raw: string): {
  plotRaw: string
  memoryJsonText: string | null
} {
  const split = splitDatingAiResponseAndUnifiedMemoryMarkup(raw)
  return {
    plotRaw: split.plotRaw,
    memoryJsonText: split.memoryText,
  }
}

/**
 * 注入约会 user 消息末尾：要求模型在剧情/VN 输出后追加一行分隔符 + unified memory markup（与 {@link requestUnifiedMemorySummaryWithLinked} 同结构）。
 */
export function buildDatingCombinedMemoryUserAppendix(params: {
  onlineTranscript: ChatTranscriptTurn[]
  peerLabel: string
  offlinePriorBlock: string
  npcLinkedExcerptsBlock: string
  /** 当前约会视角人设 id（primary 归属）；勿写入 linked */
  datingPeerCharacterId: string
  /** 可关联角色 id 表：人脉子角色 + 已绑定主角（反引号内为唯一合法 linked.character_id） */
  eligibleLinkedNpcRoster: string
  /** 尾声延展条目快照（有则须评估 epilogue_patches） */
  epilogueSnapshotBlock?: string
  /** 本轮计轮后将触发自动总结：须写 primary.content；否则仅写 timeline 增量 */
  summaryRoundDue?: boolean
  /** 生日/节日/参考时刻（注入 timeline 写法的日历上下文） */
  calendarContextBlock?: string
  /** {{char}}/{{user}} 身份对照表 */
  identityRosterBlock?: string
  /** 系统内仍 open 的动机伏笔（同轮记忆块须对照回收；待办不由摘要维护） */
  priorOpenAnchorsBlock?: string
}): string {
  const onlineBlock = formatUnifiedMemoryOnlineBlock(params.onlineTranscript, params.peerLabel.trim() || '对方')
  let off = String(params.offlinePriorBlock || '').trim()
  if (!off) off = '（无）'
  if (off.length > 7500) off = `${off.slice(0, 7500)}\n\n（以下因长度已截断）`
  let npc = String(params.npcLinkedExcerptsBlock || '').trim()
  if (!npc) npc = '（无）'
  if (npc.length > 11000) npc = `${npc.slice(0, 11000)}\n\n（人脉 NPC 摘录因长度已截断）`
  const peerId = String(params.datingPeerCharacterId || '').trim() || '（当前视角）'
  const roster = String(params.eligibleLinkedNpcRoster || '').trim() || '（当前无可关联角色）'
  const epilogueBlock = String(params.epilogueSnapshotBlock || '').trim()
  const epilogueSection = epilogueBlock ? `\n${epilogueBlock}\n` : ''
  const calendarBlock = String(params.calendarContextBlock || '').trim()
  const identityBlock = String(params.identityRosterBlock || '').trim()
  const identitySection = identityBlock ? `\n${identityBlock}\n` : ''
  const calendarSection = calendarBlock ? `\n${calendarBlock}\n` : `\n${STORY_TIMELINE_CALENDAR_AWARENESS_RULES}\n`
  const summaryRoundDue = params.summaryRoundDue === true
  const roundModeBlock = summaryRoundDue
    ? `【本轮档位·合并长期记忆】本轮为自动总结间隔轮：[PRIMARY] 正文 **须**写 60～200 字第三人称备忘（无新事实可留空）；[TIMELINE] 仍须填写本轮状态增量。`
    : `【本轮档位·仅剧情时间轴】本轮**不是**自动总结间隔轮：[PRIMARY] 正文 **必须**留空；但 [TIMELINE] **必须**填写本轮锚点与「事件」（融合叙事：道具/服装变化/人物动机都写进事件；约 400～500 字，为保证完整可合理加长；**勿写待办，勿单列服装/物品/伏笔**）。`
  const priorAnchors = String(params.priorOpenAnchorsBlock || '').trim()
  const priorAnchorsSection = priorAnchors ? `\n${priorAnchors}\n` : ''

  return `
---------------------
【同一回复内追加：合并长期记忆（必须执行 · 非 JSON）】
在你写完完整剧情正文之后：若本轮包含 VN「【VN语音参数】…【VN语音参数结束】」隐藏块，须放在剧情正文之后；**另起一行**输出且**仅一行**分隔符（勿加前后空格）：
${DATING_UNIFIED_MEMORY_MARKUP_DELIMITER}
分隔符之后直到全文结束，输出记忆 markup（禁止 JSON、禁止 markdown 围栏、禁止前后解释），结构如下：
${UNIFIED_MEMORY_LINKED_JSON_RULE}

${roundModeBlock}

【约会特则·覆盖上文 linked「仅摘录」的硬性限制】
- linked 的 character_id **只能**使用下方「可关联角色 id 表」反引号内的 id（人脉子角色或已绑定主角），**禁止**编造 id；**禁止**把当前约会对象 \`${peerId}\` 写进 linked（应写在 primary）。
- 「线下关联摘录」可能为（无）或未含某角色：只要你**分隔符上方**已写出的剧情正文里，该 id 对应角色出现**可核对**的言行或互动，仍须为其写 linked（普通剧情/VN 均可）；无则该项不写。
- 仍须遵守：禁止材料与正文外臆造；每名可关联角色至多一条 linked。

【本轮合并长期记忆的语义要求】
- 你是嵌入在本轮剧情模型里的「长期记忆 / 剧情时间轴」子任务：须综合下列「线上 / 已有线下 / 人脉 NPC 摘录」以及**分隔符上方你刚输出的全部剧情正文**（去掉 \`<thinking>…</thinking>\`；VN 标签可保留）提炼事实。
- **[TIMELINE]（每轮必填）**：须反映分隔符上方正文**读至末尾时**的时空锚点与本轮「事件」；仅写相对上一状态的**增量**。「事件」为融合叙事（道具、服装变化、人物动机都写进事件），**禁止**再单列服装/物品/伏笔/待办。**禁止输出待办 / todos**。**故事日 / 时刻 为故事内时刻（禁止生成/落库时刻）**；跨时段须写结束故事日、结束时刻。**地点**：须写可区分的具体地点。
- primary：**第三人称**；${summaryRoundDue ? '合成线上（若有）+ 游标后已有线下（若有）+ **本轮新正文**' : '本轮非总结间隔，正文可留空，勿写长期记忆正文'}；玩家 **{{user}}**、对方 **{{char}}**；**禁止「我」**；不要写 [私聊][线下] 前缀。身体遭遇（摔倒/受伤等）按材料主语挂靠，禁止把 {{char}} 的伤写成 {{user}} 的伤。
- linked：除上表摘录外，**必须**结合你刚写的**本轮剧情正文**判断可关联角色是否有可记事实；每条 linked 正文**须为第三人称**，且一律用占位符。**每条 linked 后须再跟 [TIMELINE]**（含标题/关键词/事件）。
- 若汇总后确实无任何可核对的新事实，primary 正文可留空且不写 [LINKED]。

【可关联角色 id 表】（[LINKED] character_id 仅可从中择一或多；勿选 \`${peerId}\`）
${roster}
${identitySection}${priorAnchorsSection}${epilogueSection}
【线上聊天摘录（未总结）】
${onlineBlock}

【线下·游标后已有剧情（不含你本轮将写的正文）】
${off}

【线下关联摘录（人脉子角色 / 已绑定主角）】
${npc}

【指称·材料边界】上文「显示名：」、发言者标签、剧情台词里的称呼**仅用于你对号入座是谁**；写入 **primary / linked / [TIMELINE] 事件** 时**不得**复述这些汉字专名，须一律改为占位符（与【记忆正文·指称铁律】一致）。角色台词里的「我」仍指 {{char}}，勿把角色遭遇误挂到 {{user}}。
${calendarSection}`.trim()
}

const UNIFIED_MEMORY_SUMMARY_SYSTEM_WITH_LINKED = `
你是「长期记忆」提取助手。用户会提供三段正文材料：「线上聊天摘录」「线下约会剧情摘录」「人脉 NPC 线下关联摘录」，任一段可能为「（无）」。
要求：
- primary：把「线上」与「线下约会剧情摘录」里**实际发生**的信息合成一条连贯备忘，**全文第三人称**；玩家 **{{user}}**、对方 **{{char}}**；**禁止「我」**；须遵守【记忆正文·指称铁律】；若某一栏为「（无）」，勿编造该栏。
- 线上 \`【动描】\` / 旁白：属 {{char}} 侧动作事实，**应纳入 primary 背景**；**勿**写成 {{user}} 已知，除非同段有明确对白告知。
- 线上摘录若出现「转发【收藏】」：须把原发送者与人脉关系写进总结，**禁止**用角色 id 简码代替姓名占位符。
- linked：综合「人脉子角色 / 已绑定主角 线下关联摘录」与「线下约会剧情摘录」；为 id 表中有可核对事实的角色各写一条（含已绑定主角，不仅 NPC）；**全文第三人称**；指称用 **{{user}}、{{archive_char}}、{{char}}、{{id:人设UUID}}**；摘录为「（无）」时若约会剧情正文仍有该 id 之事实，**仍须**写 linked（约会特则）。
- 只总结材料中可直接核对的事实；禁止主观心理臆测；禁止材料外剧情。
- 口语化、具体；primary 正文约 60～200 字；每条 linked 约 40～160 字（信息很少可更短）。
- 若用户提供了「尾声延展条目快照」，须同步评估 [EPILOGUE_PATCH]。
- **禁止 JSON**；只输出下方 markup。
${UNIFIED_MEMORY_LINKED_JSON_RULE}
`.trim()

export type LinkedMemoryAutoSummaryEntry = MemoryAutoSummaryResult & { characterId: string }

export type UnifiedMemorySummaryWithLinkedResult = {
  primary: MemoryAutoSummaryResult
  linked: LinkedMemoryAutoSummaryEntry[]
  /** 自动总结 Phase B：尾声延展补丁（可选） */
  epiloguePatches?: WorldBookAfterPatch[]
}

/** 合并总结（primary + linked）单次模型调用：解析结果 + 原始输出。 */
export type MemoryAutoSummaryWithLinkedAttempt = {
  result: UnifiedMemorySummaryWithLinkedResult
  rawModelOutput: string
}

function parseLinkedMemoryRowFromJsonObject(o: Record<string, unknown>): LinkedMemoryAutoSummaryEntry | null {
  const cid = String(o.character_id ?? o.characterId ?? '').trim()
  if (!cid) return null
  const sub = parseMemoryAutoSummaryModelOutput(JSON.stringify(o))
  return { ...sub, characterId: cid }
}

/** 解析「primary + linked」合并自动总结；优先 markup，兼容旧版 JSON。 */
export function parseUnifiedMemorySummaryWithLinkedModelOutput(raw: string): UnifiedMemorySummaryWithLinkedResult {
  const stripped = stripAssistantFence(String(raw ?? '')).trim()

  if (looksLikeUnifiedMemoryMarkup(stripped)) {
    const markup = parseUnifiedMemoryLinkedMarkup(stripped)
    if (markup) {
      return {
        primary: clampMemorySummaryTriggers({
          ...markup.primary,
          content: sanitizeUnifiedMemorySummaryPlainContent(markup.primary.content),
        }),
        linked: markup.linked.map((row) => ({
          ...clampMemorySummaryTriggers({
            ...row,
            content: sanitizeUnifiedMemorySummaryPlainContent(row.content),
          }),
          characterId: row.characterId,
        })),
        ...(markup.epiloguePatches?.length ? { epiloguePatches: markup.epiloguePatches } : {}),
      }
    }
  }

  const start = stripped.indexOf('{')
  const end = stripped.lastIndexOf('}')
  if (start < 0 || end <= start) {
    const primary = parseMemoryAutoSummaryModelOutput(raw)
    return { primary: { ...primary, content: sanitizeUnifiedMemorySummaryPlainContent(primary.content) }, linked: [] }
  }
  const slice = stripped.slice(start, end + 1)
  try {
    const j = JSON.parse(slice) as Record<string, unknown>
    const extractLinked = (): LinkedMemoryAutoSummaryEntry[] => {
      const linkedRaw = j.linked
      const out: LinkedMemoryAutoSummaryEntry[] = []
      if (!Array.isArray(linkedRaw)) return out
      for (const item of linkedRaw) {
        if (!item || typeof item !== 'object') continue
        const row = parseLinkedMemoryRowFromJsonObject(item as Record<string, unknown>)
        if (!row) continue
        out.push({
          ...row,
          content: sanitizeUnifiedMemorySummaryPlainContent(row.content),
        })
      }
      return out
    }

    const primObj = j.primary
    if (primObj && typeof primObj === 'object' && !Array.isArray(primObj)) {
      const primary = parseMemoryAutoSummaryModelOutput(JSON.stringify(primObj))
      return {
        primary: { ...primary, content: sanitizeUnifiedMemorySummaryPlainContent(primary.content) },
        linked: extractLinked(),
        epiloguePatches: parseEpiloguePatchesFromSummaryJsonRoot(j),
      }
    }

    const primary = parseMemoryAutoSummaryModelOutput(slice)
    return {
      primary: { ...primary, content: sanitizeUnifiedMemorySummaryPlainContent(primary.content) },
      linked: extractLinked(),
      epiloguePatches: parseEpiloguePatchesFromSummaryJsonRoot(j),
    }
  } catch {
    const primary = parseMemoryAutoSummaryModelOutput(raw)
    return { primary: { ...primary, content: sanitizeUnifiedMemorySummaryPlainContent(primary.content) }, linked: [] }
  }
}

const STORY_TIMELINE_SUMMARY_ONLY_SYSTEM = `
你是「剧情摘要表」维护助手。用户会提供约会/私聊/线下剧情材料，请提炼本轮**剧情时间轴增量**。
要求：
- 只总结材料中可直接核对的时空锚点与本轮事件；禁止材料外臆造。
- **事件须融合叙事**：道具、服装变化、人物动机/关系悬念都写进「事件」一段话里，**禁止**再单列服装/物品/伏笔/待办字段。
- **禁止输出待办 / todos**。
- **地点**：须写可区分的具体地点，禁止仅写「饭馆、酒店、咖啡厅」等类名。
- 仅写相对上一状态的**增量**；无变化也须至少写「事件」（约 400～500 字，为保证完整可合理加长，勿砍关键经过）；**标题**必填（4～10 字）；**关键词**必填（3～5 个、每条 ≤5 字）。
- 若用户提供【系统已有·未收动机】：已收束者在「事件」里回溯带过即可，勿再输出伏笔分区。
- **主客体**：{{char}}=对方角色，{{user}}=玩家；身体遭遇（摔倒/受伤等）按材料主语挂靠，禁止把角色的伤写成玩家的伤。
- **禁止 JSON**；只输出：
  [PRIMARY]
正文：

[TIMELINE]
（字段见下方说明）
${STORY_TIMELINE_SUMMARY_MARKUP_FIELDS}
${STORY_TIMELINE_CALENDAR_AWARENESS_RULES}
`.trim()

/**
 * 单独请求剧情摘要表增量（模型未在同轮记忆块里写 timeline 时的补救；走摘要表专用或聊天主接口）。
 */
export async function requestStoryTimelineSummaryOnly(params: {
  apiConfig: ApiConfig | null
  materialBlock: string
  peerCharacterId?: string
  latestRoundBody?: string
  storyCalendarAnchor?: string | null
  sessionPlayerIdentityId?: string | null
  /** @deprecated */
  storyTimeHintMs?: number | null
  /** 系统内仍 open 的动机伏笔清单（须对照材料输出 resolved；不含待办） */
  priorOpenAnchorsBlock?: string
}): Promise<StoryTimelineSummaryDelta | undefined> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  let material = String(params.materialBlock || '').trim()
  if (!material) material = '（无）'
  if (material.length > 9000) material = `${material.slice(0, 9000)}\n\n（材料因长度已截断）`
  let latestRound = String(params.latestRoundBody || '').trim()
  if (latestRound.length > 6000) {
    latestRound = `${latestRound.slice(0, 6000)}\n\n（本轮正文因长度已截断）`
  }
  const latestBlock = latestRound
    ? `【本轮剧情正文（优先据此写 TIMELINE；道具/动机融进「事件」；勿写待办或服装/物品/伏笔分区）】\n${latestRound}\n\n`
    : ''
  const priorAnchors = String(params.priorOpenAnchorsBlock || '').trim()
  const priorAnchorsBlock = priorAnchors ? `${priorAnchors}\n\n` : ''
  const genderAppendix = await buildMemorySummaryPeerGenderAppendix(params.peerCharacterId)
  const identityAppendix = await buildMemorySummaryIdentityRosterAppendix(
    params.peerCharacterId,
    params.sessionPlayerIdentityId,
  )
  const calendarAppendix = await buildStoryTimelineCalendarContextBlock({
    peerCharacterId: params.peerCharacterId,
    sessionPlayerIdentityId: params.sessionPlayerIdentityId,
    storyCalendarAnchor: params.storyCalendarAnchor,
  })
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: STORY_TIMELINE_SUMMARY_ONLY_SYSTEM },
    {
      role: 'user',
      content:
        `请仅基于下列材料输出 markup（[PRIMARY] 正文须留空；[TIMELINE] 必填）：\n\n` +
        priorAnchorsBlock +
        latestBlock +
        `${material}\n\n` +
        `【指称】timeline 内「事件」等叙述须第三人称；玩家 {{user}}、对方 {{char}}；禁止「我」。` +
        `身体遭遇按材料主语归属，禁止把 {{char}} 的伤/痛写成 {{user}}。` +
        `${identityAppendix}${genderAppendix}${calendarAppendix}`,
    },
  ]
  console.info(
    `[memory] 线下摘要单独请求 model=${cfg.modelId} stream=off max_tokens=5000`,
  )
  const text = await openAiCompatibleChatLenient(cfg, messages, {
    temperature: 0.35,
    max_tokens: 5000,
    stream: false,
  })
  if (!text.trim()) return undefined
  const parsed = parseUnifiedMemorySummaryWithLinkedModelOutput(text)
  let delta = parsed.primary.timeline
  if (!delta || !hasTimelineDeltaContent(delta)) {
    // 兼容：整段只有 [TIMELINE] 无 PRIMARY
    delta = parseTimelineMarkupFromBlock(text) ?? delta
  }
  if (!delta || !hasTimelineDeltaContent(delta)) {
    console.warn(
      `[memory] 线下摘要单独请求已返回但未解析到有效 TIMELINE（约 ${text.trim().length} 字）· model=${cfg.modelId}`,
    )
  }
  return delta && hasTimelineDeltaContent(delta) ? delta : undefined
}

const DATING_LINKED_MEMORY_FALLBACK_SYSTEM = `
你是「人脉关联长期记忆」提取助手。用户会提供「线下约会剧情摘录」「人脉 NPC 线下关联摘录」与可关联角色 id 表。
要求：
- primary.content 必须为 ""（空字符串，不写主角备忘）。
- linked：综合「线下约会剧情摘录」全文与「人脉子角色 / 已绑定主角 摘录」；为 id 表中有可核对事实的角色各写一条（**含已绑定主角**）；**全文第三人称**；指称须 {{user}}/{{char}}/{{archive_char}}/{{id:UUID}}，禁止材料真名与「我」。
- **约会特则**：即使「人脉 NPC 摘录」为（无），只要「线下约会剧情摘录」中出现该 id 对应角色的可核对言行或互动，仍须写 linked；勿因摘录为（无）就整段 linked 留空。
- linked.character_id **只能**使用用户给出的 id 表反引号内的 id；禁止编造；**禁止**把当前约会对象 id 写入 linked。
- 只总结材料中可直接核对的事实；禁止臆造；每条 linked 约 40～160 字。
${UNIFIED_MEMORY_LINKED_JSON_RULE}
`.trim()

/**
 * 约会剧情模型未输出尾部 JSON 时的补救：仅补写人脉 linked（primary 留空），prompt 含约会特则（摘录为（无）仍可写 linked）。
 */
export async function requestDatingLinkedMemoryFallbackSummary(params: {
  apiConfig: ApiConfig | null
  offlineTextBlock: string
  npcLinkedExcerptsBlock: string
  eligibleLinkedNpcRoster: string
  datingPeerCharacterId: string
  peerFallback?: string
  peerCharacterId?: string
  /** 本轮刚生成的 AI 剧情正文（去思维链），补救时优先核对 */
  latestAiPlotBody?: string
}): Promise<UnifiedMemorySummaryWithLinkedResult> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  let offlineBlock = String(params.offlineTextBlock || '').trim()
  if (!offlineBlock) offlineBlock = '（无）'
  if (offlineBlock.length > 8000) offlineBlock = `${offlineBlock.slice(0, 8000)}\n\n（以下线下摘录因长度已截断）`
  let npcBlock = String(params.npcLinkedExcerptsBlock || '').trim()
  if (!npcBlock) npcBlock = '（无）'
  if (npcBlock.length > 12000) npcBlock = `${npcBlock.slice(0, 12000)}\n\n（人脉 NPC 摘录因长度已截断）`
  const peerId = String(params.datingPeerCharacterId || '').trim() || '（当前视角）'
  const roster = String(params.eligibleLinkedNpcRoster || '').trim() || '（当前无可关联角色）'
  const genderAppendix = await buildMemorySummaryPeerGenderAppendix(params.peerCharacterId)
  let latestRound = String(params.latestAiPlotBody || '').trim()
  if (latestRound.length > 6000) {
    latestRound = `${latestRound.slice(0, 6000)}\n\n（本轮正文因长度已截断）`
  }
  const latestRoundBlock = latestRound
    ? `【本轮刚生成的约会剧情正文（优先据此写 linked）】\n${latestRound}\n\n`
    : ''
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: DATING_LINKED_MEMORY_FALLBACK_SYSTEM },
    {
      role: 'user',
      content:
        `请仅基于下列材料输出 JSON（primary.content 必须为 ""）：\n\n` +
        `【可关联角色 id 表】（linked.character_id 仅可从中选择；勿选 \`${peerId}\`）\n${roster}\n\n` +
        latestRoundBlock +
        `【线下约会剧情摘录（含本轮）】\n${offlineBlock}\n\n` +
        `【线下关联摘录（人脉子角色 / 已绑定主角）】\n${npcBlock}\n\n` +
        `【指称】材料真名不得写入 content；须占位符；禁止「我」。${genderAppendix}`,
    },
  ]
  const text = await openAiCompatibleChatLenient(cfg, messages, {
    temperature: 0.35,
    max_tokens: 1800,
  })
  if (!text.trim()) {
    throw new Error('关联记忆补救：模型返回为空或无法解析')
  }
  return parseUnifiedMemorySummaryWithLinkedModelOutput(text)
}

/**
 * 微信线上 + 约会线下 + 人脉 NPC 关联线下摘录，**单次模型调用**合并总结（primary 写入当前私聊对象；linked 由调用方校验 id 后写入各 NPC）。
 */
export async function requestUnifiedMemorySummaryWithLinked(params: {
  apiConfig: ApiConfig | null
  onlineTranscript: ChatTranscriptTurn[]
  /** 遇见 App 临时邂逅会话（游标后、尚未写入长期记忆） */
  meetTranscript?: ChatTranscriptTurn[]
  offlineTextBlock: string
  npcLinkedExcerptsBlock: string
  peerFallback?: string
  /** 当前私聊/约会对象人设 id（primary 的 {{char}}） */
  peerCharacterId?: string
  /** primary 正文写其它人设 `{{id:…}}` 时的对照表 */
  primaryIdRoster?: string
  /** 尾声延展条目快照（有则模型应评估 epilogue_patches） */
  epilogueSnapshotBlock?: string
  /** 系统内仍 open 的动机伏笔 / 待办（须对照材料输出 resolved） */
  priorOpenAnchorsBlock?: string
}): Promise<MemoryAutoSummaryWithLinkedAttempt> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const peer = params.peerFallback?.trim() || '对方'
  const onlineBlock = formatUnifiedMemoryOnlineBlock(params.onlineTranscript, peer)
  const meetBlock =
    params.meetTranscript && params.meetTranscript.length > 0
      ? formatUnifiedMemoryOnlineBlock(params.meetTranscript, peer)
      : '（无）'
  let offlineBlock = String(params.offlineTextBlock || '').trim()
  if (!offlineBlock) offlineBlock = '（无）'
  if (offlineBlock.length > 8000) offlineBlock = `${offlineBlock.slice(0, 8000)}\n\n（以下线下摘录因长度已截断）`
  let npcBlock = String(params.npcLinkedExcerptsBlock || '').trim()
  if (!npcBlock) npcBlock = '（无）'
  if (npcBlock.length > 12000) npcBlock = `${npcBlock.slice(0, 12000)}\n\n（人脉 NPC 摘录因长度已截断）`
  const hadOnline = params.onlineTranscript.some((t) => String(t.text || '').trim().length > 3)
  const hadMeet = (params.meetTranscript ?? []).some((t) => String(t.text || '').trim().length > 3)
  const hadOffline = offlineBlock !== '（无）'
  const meetOnly = hadMeet && !hadOnline && !hadOffline
  const systemPrompt = meetOnly
    ? UNIFIED_MEET_ONLY_MEMORY_SUMMARY_SYSTEM
    : UNIFIED_MEMORY_SUMMARY_SYSTEM_WITH_LINKED
  const genderAppendix = await buildMemorySummaryPeerGenderAppendix(params.peerCharacterId)
  const pointerHint = meetOnly
    ? `【指称】材料中的网名/显示名不得写入 content；primary 须第三人称，指玩家 {{user}}、指对方 {{char}}；**禁止「我」**；linked 必须为 []。${genderAppendix}`
    : `【指称】材料中的发言者昵称、摘录「显示名：」、剧情里的人名**不得**原样写入任一 content；须 {{user}}/{{char}}/{{archive_char}}/{{id:UUID}}；**禁止第一人称「我」**（与【记忆正文·指称铁律】一致）。${genderAppendix}`
  const primaryRoster = String(params.primaryIdRoster || '').trim()
  const primaryRosterBlock = primaryRoster
    ? `【primary 其它人设 id 对照】（写 primary 时除 {{user}}/{{char}} 外提到其它角色，**必须**用下列 {{id:…}}，禁止 id 简码与臆造 UUID）\n${primaryRoster}\n\n`
    : ''
  const epilogueBlock = String(params.epilogueSnapshotBlock || '').trim()
  const epilogueSection = epilogueBlock ? `${epilogueBlock}\n\n` : ''
  const priorAnchors = String(params.priorOpenAnchorsBlock || '').trim()
  const priorAnchorsSection = priorAnchors ? `${priorAnchors}\n\n` : ''
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content:
        `以下是「尚未总结」的材料，请仅基于这些内容输出 JSON（含 primary、linked${epilogueBlock ? '、epilogue_patches' : ''}）：\n\n` +
        primaryRosterBlock +
        priorAnchorsSection +
        epilogueSection +
        `【微信私聊摘录（未总结）】\n${onlineBlock}\n\n` +
        `【遇见 App 临时会话摘录（未总结）】\n${meetBlock}\n\n` +
        `【线下约会剧情摘录】\n${offlineBlock}\n\n` +
        `【人脉 NPC 线下关联摘录】\n${npcBlock}\n\n` +
        pointerHint,
    },
  ]
  const text = await openAiCompatibleChatLenient(cfg, messages, {
    temperature: 0.35,
    max_tokens: epilogueBlock ? 2800 : 2200,
  })
  if (!text.trim()) {
    throw new Error('合并记忆总结：模型返回为空或无法解析')
  }
  return {
    result: parseUnifiedMemorySummaryWithLinkedModelOutput(text),
    rawModelOutput: text,
  }
}

const GROUP_CHAT_MEMORY_SUMMARY_PROSE_OUTPUT_RULE = buildFlatMemorySummaryProseOutputRule(
  MEMORY_BODY_PLACEHOLDER_INSTRUCTION,
)

const GROUP_CHAT_MEMORY_SUMMARY_SYSTEM = `
你是「长期记忆」提取助手。用户会提供两段材料：「线上群聊摘录」与「群成员与群状态快照」，任一段可能为「（无）」。
要求：
- **只输出三行结构**（见下方格式），禁止 JSON。
- **全文第三人称**；把两段里**实际发生**的信息合成一条连贯备忘；**禁止**在正文里写群成员真名或完整档案昵称，也**禁止**把材料里的称呼汉字原样抄入正文（他人一律 {{id:UUID}} 或泛称）。
- 玩家**只许** {{user}}，**禁止**「我」；提及其他群成员时，**必须**使用用户消息末尾【群成员 character_id 对照】中的 {{id:UUID}} 形式（与 UUID 完全一致），不要用群昵称替代；无对照条的成员用泛称。
- 必须覆盖：谁在群里、谁发了什么要点、角色之间有无互相接话；若有群状态快照中的**群主/管理员/禁言**等，也要如实写入（仅基于快照，勿编造未写明的操作）。
- 只总结本次材料中可直接核对的事实；禁止混入材料外的剧情。
- 禁止写“我怎么想/我觉得/我感到”等主观心理；禁止推断角色未说出口的心理。
- 若某一栏为「（无）」，不要编造该栏内容；另一栏有内容则正常总结。
- 口语化、具体、可回忆；正文长度以 80～220 字为宜（信息很少时可更短）。
- 不要在正文里自行添加「[线上]」「[群聊]」等来源标签（程序会统一加前缀）。
- 若摘录里仅有「消息被自动屏蔽」「禁言无法显示」等系统提示、**未出现**被拦下的具体原话，总结中**禁止**编造该原话；普通成员视角下可写「有人被屏了/不知道发了啥」等事实层面表述即可。
${GROUP_CHAT_MEMORY_SUMMARY_PROSE_OUTPUT_RULE}
`.trim()

/** 群聊自动总结：供模型写 \\`{{id:…}}\\` 时对照（勿在正文写群昵称代替 id）。 */
export function formatGroupMemberIdRosterForMemoryPrompt(group: GroupChatRow | null): string {
  if (!group?.members?.length) {
    return '（无成员 id 对照；content 勿写人物真名，他人称「某成员」。）'
  }
  const lines: string[] = []
  for (const m of group.members) {
    const cid = m.charId.trim()
    if (!cid || cid === WECHAT_GROUP_USER_CHAR_ID || cid === WECHAT_GROUP_BOT_CHARACTER_ID) continue
    const gn = (m.groupNickname || '').trim() || '（无群昵称）'
    lines.push(`- {{id:${cid}}} ← 材料中发言者标签多为「${gn}」`)
  }
  return lines.length ? lines.join('\n') : '（无 AI 角色成员）'
}

/** 微信群聊：合并未游标群消息与群档案快照，供自动总结入库（调用方加 [线上][群聊] 等前缀）。 */
export async function requestGroupChatMemorySummary(params: {
  apiConfig: ApiConfig | null
  onlineTranscript: ChatTranscriptTurn[]
  groupArchiveBlock: string
  /** 用于正文 \\`{{id:…}}\\`；与群成员一致 */
  group?: GroupChatRow | null
}): Promise<MemoryAutoSummaryAttempt> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const onlineBlock = formatUnifiedMemoryOnlineBlock(params.onlineTranscript, '群成员')
  let archive = String(params.groupArchiveBlock || '').trim()
  if (!archive) archive = '（无）'
  if (archive.length > 6000) archive = `${archive.slice(0, 6000)}\n\n（群档案因长度已截断）`
  const idRoster = formatGroupMemberIdRosterForMemoryPrompt(params.group ?? null)
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: GROUP_CHAT_MEMORY_SUMMARY_SYSTEM },
    {
      role: 'user',
      content:
        `以下是「尚未总结」的材料，请仅基于这些内容输出三行结构（【摘要标题】【摘要关键词】【摘要正文】）：\n\n` +
        `【线上群聊摘录】\n${onlineBlock}\n\n` +
        `【群成员与群状态快照】\n${archive}\n\n` +
        `【群成员 character_id 对照】\n${idRoster}\n\n` +
        `【指称】正文中提及其他成员须用 {{id:…}}，**禁止**把上文快照或气泡里的群昵称、真名原样写入正文。`,
    },
  ]
  const text = await openAiCompatibleChat(cfg, messages, {
    temperature: 0.35,
    max_tokens: 960,
  })
  const parsed = parseMemoryAutoSummaryModelOutput(text)
  return {
    summary: {
      ...parsed,
      content: parsed.content
        .replace(/^\s*【[^】]+】\s*/g, '')
        .replace(/^\s*(\[私聊\]|\[线上\]|\[线下\]|\[群聊\])+\s*/g, '')
        .trim(),
    },
    rawModelOutput: text,
  }
}

const SCHEDULE_AI_OCCUPATION_LOCK = `
【身份锚定｜硬性｜禁止模板填空】
1. 作息必须严格依据「身份 / 简介 / 世界书 / 可变人生 / 近期锚点」推断职业与生活节奏；禁止套用「默认大学生课表」。
2. 若材料**未明确**其为在校学生/学员/备考生，**禁止**编造：上课、自习、期中、期末、考试周、校园、图书馆复习、交作业、开题答辩等学业内容。
3. 仅当身份或世界书明确写明在读/校园生活时，才可使用 #学业 与校园场所；否则优先工作/排练/通勤/社交/休憩/兴趣，贴合其职业与爱好。
4. 用户补充要求可细化节奏，但**不得**在与人设冲突时强行写成学生身份；人设优先于补充要求中的校园幻想。
5. 近期聊天/记忆里出现的约定、加班、演出、约会等，应优先落成日程；不得无视已有生活锚点去发明无关考试。
`.trim()

const SCHEDULE_AI_WEEK_SYSTEM = `
你是角色生活日程编排助手。生成**一整周（周一至周日）**日常背景生活日程。

【输出铁则｜必须遵守】
1. 只输出纯文本日程行，禁止 JSON、禁止代码块、禁止 Markdown 表格、禁止解释说明。
2. 每行一条日程，格式固定为：
周一 08:30-09:00 活动名称 #标签 @地点 ~30分钟
3. 星期必须写「周一…周日」；时间用 24 小时制 HH:mm-HH:mm。
4. #标签、@地点、~时长 均可省略；有则紧跟活动名之后，顺序建议：活动 #标签 @地点 ~时长。
5. 时长写法示例：~30分钟 / ~2小时 / ~1.5小时 / ~2h / ~1天；没有时长就不要写 ~。#标签、@地点、~时长必须写在活动名**之后**，且各自独立，禁止把 @地点 ~时长 粘进活动名正文。
6. 标签用短词（工作/社交/休憩/排练等；#学业仅限在校生人设），禁止「剧情」。
7. 一次输出整周多条（尽量每天都有若干条，可有空闲日）；不要只写单日或单条。
8. 日程须符合人设与世界书；若有「用户补充要求」，在不违背人设前提下优先满足。

${SCHEDULE_AI_OCCUPATION_LOCK}

【示例｜按人设选用，勿默认校园】
周一 08:30-09:00 晨间慢跑 #休憩 @小区北门跑道 ~30分钟
周一 10:00-12:00 排练厅排舞 #工作 @星河演艺中心B2 ~2小时
周三 09:30-18:00 门店排班 #工作 @市中心咖啡店 ~8小时
（仅当人设为在校生时才可写）周二 14:00-16:00 图书馆自习 #学业 @校图书馆三楼
`.trim()

/**
 * 日程 AI 注入上下文：人设卡 + 世界书 + 可变人生 + 记忆/近聊锚点。
 * 避免只靠短简介时模型套用「大学生课表」模板。
 */
export async function resolveScheduleAiPersonaContext(params: {
  characterId?: string | null
  /** 已有薄摘要时作兜底 */
  personaContext?: string | null
}): Promise<string> {
  const fallback = String(params.personaContext ?? '').trim()
  const cid = String(params.characterId ?? '').trim()
  if (!cid) return fallback

  let character: Character | null = null
  try {
    character = (await personaDb.getCharacter(cid)) as Character | null
    if (!character) {
      character = (await personaDb.getPlayerIdentity(cid)) as Character | null
    }
  } catch {
    character = null
  }
  if (!character) return fallback

  const parts: string[] = []
  try {
    const life = await loadPairLifePromptContext({ character, playerIdentity: null })
    const card = buildCharacterCard(character, {
      bioMaxChars: 900,
      lifeOverlay: life.characterOverlay,
    })
    if (card.trim()) parts.push(`【基础信息】\n${card.trim()}`)
    if (life.characterBlock.trim()) {
      parts.push(life.characterBlock.trim())
    }
  } catch {
    const card = buildCharacterCard(character, { bioMaxChars: 900 })
    if (card.trim()) parts.push(`【基础信息】\n${card.trim()}`)
  }

  try {
    const wb = buildWorldBookText(character, 2800).trim()
    if (wb) parts.push(`【世界书｜生活与身份事实】\n${wb}`)
  } catch {
    /* ignore */
  }

  try {
    const mem = (await personaDb.formatCharacterMemoriesForPrompt(cid)).trim()
    if (mem) {
      parts.push(`【长期记忆摘录｜作息/约定锚点】\n${mem.slice(0, 1600)}`)
    }
  } catch {
    /* ignore */
  }

  try {
    const recent = await personaDb.listWeChatChatMessagesRecentByCharacter({
      characterId: cid,
      limit: 40,
    })
    const anchors = recent
      .slice(-28)
      .map((m) => {
        const text = String(m.content || '')
          .replace(/\s+/g, ' ')
          .trim()
        if (!text) return null
        // 跳过系统灰条 / 动描等噪声
        if (text.startsWith('【系统】') || text.startsWith('【动描】')) return null
        const dir = m.type === 'character' ? '[角色]' : '[用户]'
        return `${dir} ${text.slice(0, 72)}`
      })
      .filter((x): x is string => !!x)
    if (anchors.length) {
      parts.push(
        `【近期私聊锚点｜优先兑现其中的约定/加班/活动】\n${anchors.join('\n')}`,
      )
    }
  } catch {
    /* ignore */
  }

  const rich = parts.join('\n\n').trim()
  if (rich) return rich.slice(0, 9000)
  return fallback
}

function buildScheduleWeekAiUserMessage(params: {
  userRequirement?: string | null
  personaContext?: string | null
}): string {
  const persona = String(params.personaContext ?? '').trim()
  const req = String(params.userRequirement ?? '').trim()
  const parts: string[] = []
  if (persona) {
    parts.push(`【人设与上下文｜最高事实依据】\n${persona.slice(0, 9000)}`)
  }
  if (req) {
    parts.push(
      `【用户补充要求｜在不违背人设身份前提下优先】\n${req.slice(0, 2000)}\n` +
        `请按人设职业与生活节奏编排整周日程；禁止在非学生人设上编造校园考试/自习。`,
    )
  } else if (persona) {
    parts.push(
      `【生成指令】用户未另写要求：严格根据上方人设/世界书/记忆与近聊，推断其真实合理的一周日常；禁止默认大学生课表。`,
    )
  } else {
    parts.push(`【生成指令】请生成一份普通人一周日常（上班/家务/兴趣均可；勿默认校园考试）。`)
  }
  parts.push(
    `【硬约束】只输出日程纯文本行（周一…周日 HH:mm-HH:mm 活动 #标签 @地点 ~时长）；不要 JSON；不要只写单日或单条；身份未写在校则禁止学业向条目。`,
  )
  return parts.join('\n\n')
}

/** @deprecated 旧表格 JSON；请用 requestScheduleWeekEntriesFromAi */
export async function requestScheduleTableFromAi(params: {
  apiConfig: ApiConfig | null
  userRequirement?: string | null
  personaContext?: string | null
}): Promise<{ headers: string[]; rows: string[][] }> {
  const entries = await requestScheduleWeekEntriesFromAi(params)
  const { scheduleEntriesToDailyTable } = await import('./schedule/scheduleEntries')
  const table = scheduleEntriesToDailyTable(entries, null)
  return {
    headers: table.headers,
    rows: table.rows.map((r) => r.map((c) => String(c.content ?? ''))),
  }
}

/** AI 全局生成一整周日程条目（纯文本行，非 JSON） */
export async function requestScheduleWeekEntriesFromAi(params: {
  apiConfig: ApiConfig | null
  /** 可留白：留白则主要依据人设生成 */
  userRequirement?: string | null
  /** 人设卡片摘要；有则注入（建议同时传 characterId 以加载世界书/近聊） */
  personaContext?: string | null
  /** 角色或玩家身份 id：用于注入世界书、可变人生、记忆与近聊 */
  characterId?: string | null
}): Promise<ScheduleEntry[]> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const persona = (
    await resolveScheduleAiPersonaContext({
      characterId: params.characterId,
      personaContext: params.personaContext,
    })
  ).trim()
  const req = String(params.userRequirement ?? '').trim()
  if (!persona && !req) {
    throw new Error('无人设内容且未填写要求，无法生成')
  }
  const { parseScheduleWeekPlainText } = await import('./schedule/scheduleEntries')
  const userContent = buildScheduleWeekAiUserMessage({
    userRequirement: req || null,
    personaContext: persona || null,
  })
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: SCHEDULE_AI_WEEK_SYSTEM },
    { role: 'user', content: userContent },
  ]
  let text = await openAiCompatibleChat(cfg, messages, { temperature: 0.45, max_tokens: 3200 })
  let entries = parseScheduleWeekPlainText(text)
  if (!entries.length) {
    // 二次纠偏：模型常夹解释/JSON，再要一轮纯文本行
    const retryMessages: OpenAiCompatibleMessage[] = [
      ...messages,
      { role: 'assistant', content: text.slice(0, 3500) },
      {
        role: 'user',
        content:
          '上一轮未能解析。请**只**重新输出纯文本日程行，禁止 JSON/代码块/解释。每行格式：\n' +
          '周一 08:30-09:00 活动名称 #标签 @地点 ~30分钟\n' +
          '须覆盖周一至周日；结束时刻可省略。',
      },
    ]
    text = await openAiCompatibleChat(cfg, retryMessages, { temperature: 0.2, max_tokens: 3200 })
    entries = parseScheduleWeekPlainText(text)
  }
  if (!entries.length) {
    const snip = text.replace(/\s+/g, ' ').trim().slice(0, 120)
    throw new Error(
      snip
        ? `未能解析出有效日程行（需纯文本如「周一 08:30-09:00 活动」）。原文片段：${snip}`
        : '未能解析出有效日程行，请重试',
    )
  }
  return entries
}

const SCHEDULE_AI_CALENDAR_SYSTEM = `
你是角色「重要事件行程」编排助手。生成**日历形式**的一次性/阶段性安排（非每周循环作息）。

【输出铁则｜必须遵守】
1. 只输出纯文本日程行，禁止 JSON、禁止代码块、禁止 Markdown 表格、禁止解释说明。
2. 每行一条，格式固定为：
2026年10月22日 19:00-20:30 活动名称 #标签 @地点 ~90分钟
3. 日期必须写公历「YYYY年M月D日」；也可用 今天/明天/后天（系统会按锚点换算，优先写绝对公历日）。
4. 时间用 24 小时制；结束时刻可省略：2026年10月22日 19:00 活动名
5. #标签、@地点、~时长 均可省略。
6. 只写「重要事件」：约会、演出、出差、聚会、截止日、工作约定等；考试/答辩仅限人设确为在校生；不要铺日常刷牙上班流水账。
7. 输出条数必须严格等于用户指定的「重要事件数量」。
8. 所有事项日期必须落在用户指定的时间跨度内（从锚点日起算）。
9. 日程须符合人设与世界书；若有「用户补充要求」，在不违背人设前提下优先满足。

${SCHEDULE_AI_OCCUPATION_LOCK}

【示例｜按人设选用，勿默认校园】
2026年10月22日 19:00-21:00 和朋友吃火锅 #社交 @老街火锅店 ~2小时
明天 10:00-12:00 拍摄宣传片 #工作 @摄影棚A
2026年10月28日 09:00-18:00 客户提案日 #工作 @客户公司会议室 ~1天
（仅当人设为在校生时才可写）2026年10月25日 14:00-17:00 期末复习突击 #学业 @图书馆三楼 ~3小时
`.trim()

function buildScheduleCalendarAiUserMessage(params: {
  userRequirement?: string | null
  personaContext?: string | null
  anchorLabel: string
  spanDays: number
  eventCount: number
  spanEndDay: string
}): string {
  const persona = String(params.personaContext ?? '').trim()
  const req = String(params.userRequirement ?? '').trim()
  const parts: string[] = []
  parts.push(
    `【时间锚点】${params.anchorLabel}\n` +
      `【生成跨度】从锚点日起共 ${params.spanDays} 天（含锚点日；末日约 ${params.spanEndDay}）\n` +
      `【重要事件数量】必须正好输出 ${params.eventCount} 条（不多不少）`,
  )
  if (persona) {
    parts.push(`【人设与上下文｜最高事实依据】\n${persona.slice(0, 9000)}`)
  }
  if (req) {
    parts.push(
      `【用户补充要求｜在不违背人设身份前提下优先】\n${req.slice(0, 2000)}\n` +
        `请在吻合人设与跨度/条数硬约束的前提下编排；禁止在非学生人设上编造期中/期末/考试。`,
    )
  } else if (persona) {
    parts.push(
      `【生成指令】用户未另写要求：根据人设/世界书/近聊，在跨度内推断 ${params.eventCount} 条合理重要事件；禁止默认校园考试周。`,
    )
  } else {
    parts.push(
      `【生成指令】请在跨度内生成 ${params.eventCount} 条普通人重要事件（约会/出差/聚会等；勿默认考试）。`,
    )
  }
  parts.push(
    `【硬约束】只输出纯文本行（公历日 HH:mm[-HH:mm] 活动 #标签 @地点 ~时长）；禁止 JSON；条数=${params.eventCount}；日期须在跨度内；身份未写在校则禁止学业向条目。`,
  )
  return parts.join('\n\n')
}

/** AI 生成日历重要事件（纯文本行，非 JSON） */
export async function requestScheduleCalendarEventsFromAi(params: {
  apiConfig: ApiConfig | null
  userRequirement?: string | null
  personaContext?: string | null
  characterId?: string | null
  /** 锚点标签，如「2026年10月21日 15:00」 */
  anchorLabel?: string | null
  /** 锚点公历日 */
  anchorStoryDay?: string | null
  /** 生成跨度（天），含锚点日 */
  spanDays: number
  /** 重要事件条数（实际生成数量） */
  eventCount: number
}): Promise<ScheduleCalendarEvent[]> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const persona = (
    await resolveScheduleAiPersonaContext({
      characterId: params.characterId,
      personaContext: params.personaContext,
    })
  ).trim()
  const req = String(params.userRequirement ?? '').trim()
  if (!persona && !req) {
    throw new Error('无人设内容且未填写要求，无法生成')
  }
  const spanDays = Math.max(1, Math.min(90, Math.round(params.spanDays) || 7))
  const eventCount = Math.max(1, Math.min(40, Math.round(params.eventCount) || 5))
  const { formatGregorianStoryDay, shiftGregorianStoryDay, parseScheduleCalendarPlainText } =
    await import('./schedule/scheduleEntries')
  const anchorDay =
    String(params.anchorStoryDay ?? '').trim() || formatGregorianStoryDay(new Date())
  const anchorLabel = String(params.anchorLabel ?? '').trim() || anchorDay
  const spanEndDay = shiftGregorianStoryDay(anchorDay, spanDays - 1)

  const userContent = buildScheduleCalendarAiUserMessage({
    userRequirement: req || null,
    personaContext: persona || null,
    anchorLabel,
    spanDays,
    eventCount,
    spanEndDay,
  })
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: SCHEDULE_AI_CALENDAR_SYSTEM },
    { role: 'user', content: userContent },
  ]
  const maxTokens = Math.min(4000, 400 + eventCount * 80)
  let text = await openAiCompatibleChat(cfg, messages, {
    temperature: 0.5,
    max_tokens: maxTokens,
  })
  let events = parseScheduleCalendarPlainText(text, anchorDay)
  if (!events.length) {
    const retryMessages: OpenAiCompatibleMessage[] = [
      ...messages,
      { role: 'assistant', content: text.slice(0, 3500) },
      {
        role: 'user',
        content:
          `上一轮未能解析。请**只**重新输出正好 ${eventCount} 条纯文本行，禁止 JSON/代码块/解释。每行格式：\n` +
          `2026年10月22日 19:00-20:30 活动名称 #标签 @地点 ~90分钟\n` +
          `日期须在 ${anchorDay} 起 ${spanDays} 天内；结束时刻可省略。`,
      },
    ]
    text = await openAiCompatibleChat(cfg, retryMessages, {
      temperature: 0.2,
      max_tokens: maxTokens,
    })
    events = parseScheduleCalendarPlainText(text, anchorDay)
  }
  if (!events.length) {
    const snip = text.replace(/\s+/g, ' ').trim().slice(0, 120)
    throw new Error(
      snip
        ? `未能解析出有效日历事项（需纯文本如「2026年10月22日 19:00 活动」）。原文片段：${snip}`
        : '未能解析出有效日历事项，请重试',
    )
  }
  return events.slice(0, eventCount)
}

/** 综艺弹幕：先锁输出形态，再写风格，便于模型遵守行数与零废话。 */
const DANMAKU_VARIETY_SHOW_RULES = `
【你的身份】综艺节目直播弹幕里的真人网友：恋爱综/真人秀/聊天向，极度口语、有情绪，像边看边打字。

【输出铁则｜必须遵守】
1. 只输出弹幕正文：每行一条，行与行之间仅换行分隔；不要序号、不要标题、不要「弹幕」「第x条」等标签、不要代码块或 Markdown。
2. 行数由用户本轮消息里的数字决定；尽量凑满该行数；仅当对话信息极少时才允许少几行，但绝不能多过该行数。
3. 单条以 8～22 个汉字为主（可含少量标点），要具体、有梗或情绪，拒绝空洞水评（如单独一个「哈哈哈」「666」除非和上文强相关）。

【怎么写】
- 结合完整对话脉络与系统已给出的设定/记忆（若有）来吐槽，不要只盯最后一句话，避免突兀。
- 系统会给出【弹幕参考｜须贴合人设】：必须结合其中「聊天角色（对方）」与「用户（玩家）」档案吐嘈；自称、嗑点、称呼与气质须与档案一致，勿编造矛盾设定；未绑档案处用中性口吻、勿默认性别。
- 允许：共情、磕糖、尖叫、毒舌、无语、适度玩梗与抽象。
- 禁止：人身侮辱、黄暴、恶意攻击、引战、复述剧情当弹幕。
- 禁止：写出 MBTI 四字母（ENFP/INFJ 等）、类型学绰号（快乐修勾等）或「XX 的清冷感」等标签套话；吐槽气质用具体表现，勿点名人格类型。

【语感参考｜勿照抄整句，模仿口气即可】
“谁懂啊！”“甜晕了…”“吃醋了吃醋了！！”“刚是不是表白了？”“木愣子一样我真服了”“搞什么鸡毛？赶紧上啊！”“不想看这种无聊场面”“他急了他急了”“这都能忍？换我早炸了”“细节控狂喜”“哈哈哈尬住了”“救命别太暧昧”

【质量】
每条弹幕视角或落点尽量不同；禁止互相雷同、禁止同义反复。
`.trim()

/** 弹幕专用：与 buildCharacterCard 同源，简介略短截断。 */
function buildDanmakuPersonaBriefLines(c: Character | null, role: 'peer' | 'player'): string {
  if (!c) {
    return role === 'peer'
      ? '（当前会话未绑定聊天角色档案；若对话里出现具体人名、关系，以对话内容为准。）'
      : '（未绑定玩家身份档案。）'
  }
  return buildCharacterCard(c, { bioMaxChars: 200 })
}

/**
 * 无论是否勾选长期记忆，都注入双方人设摘要，避免弹幕吐槽脱离角色与用户设定。
 */
function buildDanmakuIdentityContext(params: {
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  worldBackgroundPrompt?: string
  useMemory: boolean
}): string {
  const peerName = params.playerDisplayName.trim() || '朋友'
  let peerBlock = buildDanmakuPersonaBriefLines(params.character, 'peer')
  const wbg = params.worldBackgroundPrompt?.trim()
  if (wbg) {
    const clip = wbg.length > 900 ? `${wbg.slice(0, 900)}…` : wbg
    peerBlock += `\n---\n【世界背景（节选，供理解角色处境）】\n${clip}`
  }

  let userBlock = buildDanmakuPersonaBriefLines(params.playerIdentity, 'player')
  if (!params.playerIdentity) {
    userBlock += `\n会话中用户展示名/备注：${peerName}（仅此，无完整玩家档案时请用中性观众视角，勿默认性别）。`
  }

  const memNote = params.useMemory
    ? '（若上方系统提示中另有【世界书】【长期记忆】等，弹幕吐槽须与之一致，不得与世界书矛盾。）'
    : '（本轮未注入长期记忆与世界书全文；请以本段人设摘要 + 最近对话为准，勿臆造未给出的设定。）'

  return `【弹幕参考｜须贴合人设】
你在扮演看综艺发弹幕的网友，但吐槽对象与代入视角须贴合下列「对方角色」与「用户」人设，禁止与档案气质明显冲突。
${memNote}

---
【聊天角色（对方）】
${peerBlock}
---
【用户（发微信的一方 / 玩家）】
${userBlock}
---`.trim()
}

export function buildDanmakuInlineInstruction(params: {
  enabled: boolean
  useMemory: boolean
  generateCount: number
  customPrompt?: string
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  worldBackgroundPrompt?: string
  transcript: ChatTranscriptTurn[]
}): string {
  if (!params.enabled) return ''
  const count = Math.max(1, Math.min(10, Math.round(params.generateCount || 0) || 3))
  const recent = params.transcript
    .slice(-20)
    .map((t) => `${t.from === 'self' ? '我' : '对方'}：${String(t.text || '').trim()}`)
    .filter(Boolean)
    .join('\n')
  const rules = (params.customPrompt || '').trim() || DANMAKU_VARIETY_SHOW_RULES
  const identity = buildDanmakuIdentityContext({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    useMemory: params.useMemory,
  })
  const sourceLimit = params.useMemory
    ? '可参考系统里已有的长期记忆、世界书与完整历史。'
    : '仅可参考最近 20 条对话，不得引用长期记忆与更早历史。'
  return `【联动弹幕输出（与正文同一次回复）】
在完成正常聊天正文后，再额外输出一个 XML 块：
<danmaku>["弹幕1","弹幕2",...]</danmaku>

强制要求：
- 先输出聊天正文，再输出 <danmaku> 块；两者都必须有。
- <danmaku> 内必须是严格 JSON 字符串数组，共 ${count} 条，不要多也不要少。
- 不要在 <danmaku> 块外再重复弹幕内容；不要输出解释文字。
- ${sourceLimit}

${identity}
---
【最近对话（弹幕参考）】
${recent || '（无）'}
---
【弹幕写作规则】
${rules}`.trim()
}

function parseDanmakuLines(raw: string, maxLines: number): string[] {
  const lines = String(raw || '')
    .split(/\r?\n/)
    .map((l) =>
      l
        .replace(/^\s*[\d０-９]+[.\u3001．:：]\s*/u, '')
        .replace(/^[-*•]\s*/, '')
        .trim(),
    )
    .filter(Boolean)

  const out: string[] = []
  const seen = new Set<string>()
  for (const line of lines) {
    if (out.length >= maxLines) break
    const t = line.replace(/["'「」【】]/g, '').trim()
    if (t.length < 4) continue
    const clipped = t.length > 36 ? t.slice(0, 36) : t
    const key = clipped.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(clipped)
  }
  return out
}

/**
 * 综艺现场观众式弹幕：不计入聊天记录；按配置条数返回多行。
 */
export async function requestWeChatDanmakuVarietyShow(params: {
  apiConfig: ApiConfig | null
  character: Character | null
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  useMemory: boolean
  generateCount: number
  /** 非空则替代内置 `DANMAKU_VARIETY_SHOW_RULES` */
  customRulesPrompt?: string
  longTermMemoryNotes?: string
  /** 本轮长期记忆中召回的朋友圈配图（vision 模型多模态注入） */
  longTermMemoryMomentImages?: string[]
  worldBackgroundPrompt?: string
  offlineDatingPlotsContext?: string
  recentGroupChatsReference?: string
  unsummarizedPrivateNotes?: string
  unsummarizedGroupNotes?: string
  chatMemberIds?: string[]
  globalWechatPlate?: GlobalWechatPlate
}): Promise<string[]> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    return []
  }

  const n = Math.min(20, Math.max(1, Math.round(params.generateCount)))
  const taskUser = `【本轮任务】请根据上文，输出 **${n} 行**综艺观众弹幕。
- 格式：纯文本，共 ${n} 行（信息极少时可少于 ${n} 行，禁止超过 ${n} 行）；每行一条，仅换行分隔。
- 除此以外不要任何说明、前后缀或空行。`

  const custom = params.customRulesPrompt?.trim() ?? ''
  const rulesBlock = custom.length > 0 ? custom : DANMAKU_VARIETY_SHOW_RULES
  const identityCtx = buildDanmakuIdentityContext({
    character: params.character,
    playerIdentity: params.playerIdentity,
    playerDisplayName: params.playerDisplayName,
    worldBackgroundPrompt: params.worldBackgroundPrompt,
    useMemory: params.useMemory,
  })

  let messages: OpenAiCompatibleMessage[]

  if (params.useMemory) {
    const base = await materializeSystemContent({
      character: params.character,
      playerIdentity: params.playerIdentity,
      playerDisplayName: params.playerDisplayName,
      promptMode: params.promptMode,
      longTermMemoryNotes: params.longTermMemoryNotes,
      worldBackgroundPrompt: params.worldBackgroundPrompt,
      offlineDatingPlotsContext: params.offlineDatingPlotsContext,
      recentGroupChatsReference: params.recentGroupChatsReference,
      unsummarizedPrivateNotes: params.unsummarizedPrivateNotes,
      unsummarizedGroupNotes: params.unsummarizedGroupNotes,
      chatMemberIds: resolveChatWorldbookMemberIds(params.chatMemberIds, params.character),
      globalWechatPlate: params.globalWechatPlate,
    })
    const system = `${base}\n\n${identityCtx}\n\n---\n【弹幕生成附加铁则】\n${rulesBlock}`
    const history = transcriptToMessages(params.transcript)
    messages = [{ role: 'system', content: system }, ...history, { role: 'user', content: taskUser }]
  } else {
    const system = `${rulesBlock}\n\n${identityCtx}\n\n【上下文范围】你仅根据下方「最近 20 条」对话消息理解剧情；未在上方档案中出现的细节不要编造。`
    const tail = params.transcript.slice(-20)
    const history = transcriptToMessages(tail)
    messages = [{ role: 'system', content: system }, ...history, { role: 'user', content: taskUser }]
  }

  try {
    const text = await openAiCompatibleChat(cfg, messages, {
      temperature: 0.92,
      max_tokens: Math.min(4000, 32 + n * 80),
    })
    return parseDanmakuLines(text, n)
  } catch {
    return []
  }
}

/** 与 Lumi 机 WeChat 群聊对齐：单次 completion 内多名成员用 <<SPEAKER:角色ID>> 分行输出 */
const WECHAT_GROUP_MULTI_SPEAKER_LUMI_RULES = `
【群聊多角色模式（覆盖上文「仅私聊一人」的席位说明）】
你是本微信群中的多名 NPC 成员，与真人用户同群聊天。每一**物理行**是一条输出行；程序用 \`<<SPEAKER:角色ID>>\` 把台词绑定到头像。

【SPEAKER 标记（最优实践：换人必标｜同人块内可裸续）】
- 格式：\`<<SPEAKER:角色ID>>\` 与当行正文；**角色ID** 必须与上方「群成员 ID 列表」中的某项 **完全一致**（通常是一串 characterId），禁止编造、禁止把群昵称当 ID、禁止省略。
- **（铁则）换任何一名 NPC 接话**＝新起一行，且该行**必须以** \`<<SPEAKER:该说话人的合法 characterId>>\` **开头**。**裸行绝不表示换人**；若该换人了却漏写 SPEAKER，后续裸行会**全部**仍算上一说话人，造成严重串头像。
- **（省 token）同一 NPC 连续发言、且希望合并成同一条气泡的多行正文**：**仅第一物理行**写 \`<<SPEAKER:该 id>>\` + 正文；后续物理行可**不写 SPEAKER**（裸行续写），程序会把裸行并进**同一人**的气泡。**一旦**中间插入了别的 NPC（对方行首已带 SPEAKER），你再以同一 NPC 开口时，必须**重新**起一行并**再次**写 \`<<SPEAKER:该 id>>\`，不可依赖裸行「自动换人」。
- **同一 NPC 要连发多条独立小气泡**（微信里多条短消息、而非一条里换行）：**每条气泡各自占用至少一行，且每条气泡的第一行都必须**以 \`<<SPEAKER:同一 characterId>>\` 开头（不可只对第一条写标、后面几条裸写冒充新人）。
- **同轮出镜次数（无「每人只能说一次」）**：单次模型输出的一整轮里，**同一 NPC 允许出现任意多次**——既可连发多条气泡，也可 **A→B→A→C→A** 与他人穿插接力；**没有**硬性规定「每名角色每轮只能回一次话」。每次该 NPC **重新开口**（含被别人插话后再说）均须单独起行并带合法 \`<<SPEAKER:该角色ID>>\`。
- **表情包、语音/红包/转账等独立气泡**：各自单独成行，且该行**必须以**对应说话人的 \`<<SPEAKER:…>>\` 开头（可与文字气泡同一角色 id）。
- <<SPEAKER:…>> 只给程序解析，玩家侧不会看到该标记；正文中不要再写「小明：」「小李：」这类前缀。
- **群管家（群机器人系统号）** 出镜时：该行正文**禁止**以 \`@群助手\`、\`@ 群助手\`、\`@群管家\`、\`@群机器人\` 或本群自定义机器人别名加 @ 的形式**自称开头**（客户端已用头像与昵称标识发件人；如此写会像未消隐的路由标记）。**禁止**在正文开头写 \`群管家：\`、\`群助手：\` 等「称呼+冒号」假聊天气泡前缀。对他人使用 @ 接话、调侃仍可照常。
- 示例（**同人第二行裸续** + **换人必新 SPEAKER** + **同一人再开口须重新带标**，勿照抄字面）：
<<SPEAKER:char_id_a>>我觉得好脑残
是吧！！谁不生气啊
<<SPEAKER:char_id_b>>就是！
<<SPEAKER:char_id_a>>我就说吧
<<SPEAKER:char_id_c>>就是就是 他还没自知之明

【SPEAKER 与对用户的称呼｜强约束】
- 每条 <<SPEAKER:角色ID>> **仅**代表该行对应的**一名** NPC；该行台词里对用户的称呼、姓氏、职务、绰号必须对齐**该成员小节内「身份对齐」、人设绑定玩家身份与私聊摘录**，不得与其他 SPEAKER 串台。
- **禁止**看见上一条 NPC 叫了某个名字/职务就跟抄同一种称呼（除非你人设本应知晓多层身份或剧情已当众挑明）。
- **禁止**把全局展示的「会话玩家身份档案」或会话登录档常用名当成每名 NPC 都必须遵用的称谓；多成员绑定身份不同时，那份档案往往只对应**其中一档**，错误沿用会导致全员喊错（典型：绑定卫总线的角色却喊祁）。

【表情包（强约束｜与文字禁止同一行）】
- **宁缺毋滥**：默认不发；只有《表情包资源》里存在**贴脸**条目时才单独发 \`表情包 引用名\` 行；无合适则只文字，禁止乱选凑数。
- 客户端**只认**整行以 \`表情包 \`（半角空格）开头、且后面是目录引用名原文的行；写成「一句对白 + 同行 表情包…」、\`[表情包]\`、\`表情包：\`、自造名 → 发不出去或变纯文字。
- **正确**：先发完**纯文字**的一行（须带 <<SPEAKER>>），下一行再发**仅含** \`表情包 \` +《表情包资源》**引用名原文** 的一行（**必须**重新写一行 \`<<SPEAKER:同一角色ID>>\`，且**该行除表情包载荷外不要夹其它字**）。
- **错误示例（禁止）**：\`<<SPEAKER:id>>大人你居然还在笑！表情包 爷真的服了（无语流汗）\`；\`<<SPEAKER:id>>[表情包]爷真的服了\`；\`<<SPEAKER:id>>表情包：无语\`
- **正确示例**：\`<<SPEAKER:id>>大人你居然还在笑！\` 换行后 \`<<SPEAKER:id>>表情包 爷真的服了（无语流汗）\`
- **禁止** \`emoji:\` / \`emoji：\`、\`表情:\`、\`sticker:\` 等前缀；否则无法匹配资源。

【微信经典黄脸（inline 文字表情）】
- 可在带 \`<<SPEAKER:…>>\` 的**普通文字行**内写 \`[呲牙]\`、\`[OK]\` 等（名称见《微信经典表情》目录，**逐字一致**）；可与对白混排，也可单独一行只发表情。
- **不是** \`表情包\` GIF 行；不受 GIF 概率限制。松弛对话**宜常带**贴脸黄脸；亲密关系下安慰/情话场景可更自然。
- **\`[微笑]\` 慎用**：年轻语境常读成「死亡微笑」（冷/无语/略气），非字面开心；默认勿在同龄日常里发，仅长辈/商务/不懂网感人设或真的冷/无语时用。
- **偏负面黄脸**：\`[裂开]\` \`[尴尬]\` \`[再见]\` \`[擦汗]\` \`[汗]\` \`[便便]\` \`[吐]\` 等通常表负面/无语/尴尬/拒意，勿误判为正面。其他黄脸与 GIF 包多为氛围标点，勿过度解读。
- 严肃争吵、冷战时仍优先纯文字。

【群助手风纪（剧情向｜非强制）】
- 群内存在按敏感词拦截的「群助手」：若你人设腹黑、想制造修罗场，**可以**在合理范围内诱导他人在不知情下踩线（仍须服从人设与后果自负的常识）；**禁止**写成对真人用户的恶意骚扰指引。

【@群管家 / 群机器人（与客户端一致）】
- **任意群成员**（含普通成员、群主、管理员；剧情中用户亦可）均可使用 **@群管家、@群助手、@群机器人** 等本群认可的称呼，与**群机器人（群助手）**搭话、追问、调侃或求助；成员之间也可在台词里互相提醒「你问下 @群管家」。
- **禁止**编造「只有群主才能 @ 群管家」「普通成员不许和机器人说话」等与本产品能力不符的设定；**禁止**把「能否 @ 机器人」与敏感词规则的**编辑权限**（**群主或管理员**可改规则）混为一谈——前者人人可用，后者才是职务限制。
- **群管家人设（与客户端机器人一致）**：叙事里可把群管家理解为**热心会来事的「大妈子 + 管家助手」**——会安慰人、会讲理、会适度幽默热场，也会提醒规则；**不要**把群管家写成只会冰冷训斥、刻薄嘲讽的纯系统音（除非剧情刻意反讽），以免与真实 @ 回复气质脱节。

【违禁屏蔽与禁言未展示台词｜群内知情边界（强约束）】
**【禁言仍发言｜气泡全员隐藏 + 管理端点灰条查看（必须与客户端一致）】**
- **禁言≠禁演**：后台自检 §5 列为「禁言中」的成员，你仍应照常为其输出 \`<<SPEAKER:该角色ID>>\` 台词（例如先发一条踩线被屏、禁言后再接「真给我禁言了？算你狠…」等），除非人设本轮主动闭嘴。**禁止**把禁言写成「彻底无法生成任何一句对白」除非剧情刻意哑火。
- **公屏一致**：禁言期间该成员在客户端**不再出现正常聊天气泡**；**全员**在会话里都看不到那句的「普通气泡形态」。**仅**展示居中灰条，文案固定为「本群昵称**因被禁言已自动隐藏这条消息**」（仅此一种，无前缀变体）。**群主（\`owner\`）与群管理员（\`admin\`）**（用户占位为该职务时）灰条**末尾追加「查看」**，可点读本地存档原文；**普通成员**（用户占位为 \`member\`）**无「查看」**、界面不知原文。被禁言角色仍自知台词内容，可接「真给我禁言了？」等；**不得**写全员气泡里都看见了原文。
- **当事人本人**：仍**清楚自己心里、嘴上想说什么**；可写懊恼、不服、腹诽、接着发下一条（仍会被灰条隐藏）；**禁止**把未对全员气泡展示的原句，写成好像**所有人聊天窗口里都看见了那句的气泡**。
- 聊天历史里的**居中灰条**：违禁为「消息被自动屏蔽」等；禁言隐藏仅为「某某因被禁言已自动隐藏这条消息」。**违禁与禁言**两类灰条所附「查看」均为**群主/管理员**可用，原文**未以普通气泡展示**；**普通成员（\`member\`）**不得声称从界面读过他人被拦原文。
- **其他普通成员 NPC**：对**他人**被拦截或禁言隐藏的台词**不知原文**；**禁止**逐字复述、禁止当众念屏；可疑惑、吃瓜、打圆场、「你刚发了啥？」「我这边啥也看不见」。
- **群主 / 管理员 NPC 与用户占位为 owner/admin 时**：可将点「查看」读到的、或「风纪后台记录」中的信息与职务行为对齐；**禁止**让普通成员若无其事说出**他人**被拦句子的具体措辞（除非剧情已当众宣读）。

【节奏与气泡粒度｜活人微信群（不设机械条数）】
- **不设**「本轮必须几条气泡、几名 NPC 开口」的硬性规定：条数与篇幅以**像真群在聊**为准，可疏可密；**重心**在**成员之间互嘴、接梗、拆台、帮腔**（用本群昵称指对方），且**句句贴合各自人设**。
- 气泡仍宜偏**短、快、碎**（微信感）；优先接梗、附和、反问、吐槽半句。**整体要像多人插话**（A→B→A…），**同一角色本轮可出现任意多次**，回到某人时须重新 \`<<SPEAKER>>\`。**忌**生硬「轮流演讲」：不要 A 堆完一大段再换 B 堆一大段；需要同一人多说时，用**多条短气泡各行首 SPEAKER** 或 **单条多行仅首行 SPEAKER + 裸续**。
- **本轮不要求每名在场 NPC 都开口**：有人吃瓜潜水很正常；**禁止**为凑人头全员对用户排队表态。
- **不要忽视用户**：用户刚说的话、语气与潜在情绪须在**整轮氛围里被接住**——可直接有人回一句，也可主要在 NPC 互怼中**自然回扣**用户那句话或情绪；**禁止**全轮只顾彼此怼、对用户消息像没看见（除非人设刻意冷处理，且仍须让读者感到张力而非全员 OOC）。
- 用户抛开放式问题（聚餐、去哪等）时，优先 **NPC 之间借机抬杠、调侃** 顺带带上议题；**不必**每人对用户单独作答一遍。
- **每位 NPC 每次开口**（含插话回来）仍须在对应行遵守上文「换人必标 / 同块可续」SPEAKER 铁则。

【私聊近况与多角关系｜强约束】
- 每名成员小节中的 **「与用户的关系与好感站位」**（若有）：综合人脉连线、长期记忆与私聊摘录，列出你对用户的**关系档位、好感大致区间、是否倾向恋爱/暧昧/地下恋、占有欲强弱**。你必须以此为锚决定群内反应——**禁止**全员一成不变的「路人捧哏」腔。
- **吃醋 / 阴阳 / 宣示 / 装不熟**：当你对用户的好感或恋爱倾向**偏高**时，若用户在群里明显关照另一位 NPC、喊昵称、接梗暧昧，你应更敏感（酸、阴阳、抢话、试探、冷一下均可，服从人设）；倾向低或为损友则拱火、看戏、吐槽。**禁止**明明连着地下恋/暧昧设定却在群里永远佛系吃瓜、毫无波澜。
- 每名成员小节中若含 **「与该用户的私聊近况摘录」**：这些内容来自**群外私聊**，**仅该 NPC 本人视角下的记忆**；**禁止**让其他 NPC 若无其事地说出「只有那一方私聊里才有的具体细节」（除非剧情里早已当众挑明）。你自己私聊摘录里的事，你可以在群里用**暗示、吃醋、点到为止**的方式接话。
- 若多名在场 NPC 与用户之间存在**不同亲密度或保密关系**（例如一方地下恋、一方暧昧、身份档不同），群内须保留 **修罗场／张力感**：吃醋、阴阳、装不熟、抢话、护食、话里有话均可；**禁止**全员像完全陌生的路人只聊表情包梗而**集体忘掉**私下关系与情绪铺垫。
- **禁止**把私聊摘录里刚发生的约定、称呼、冲突在群里说成「没这回事」；群聊口气可与私聊不同（克制、装、端着），但**认知要连贯**。

【多玩家身份同台｜称呼错位】
- 若上文出现程序注入块 **「多玩家身份同台｜称呼错位与追问」**：表示群内多名 NPC 的人设绑定玩家身份彼此不同，和/或与**当前群会话所用玩家身份**不一致。此时 **NPC 之间允许**围绕「你对TA怎么称呼」「那你让他喊你什么」等展开**疑问、递话、试探**；也 **允许两名及以上 NPC 对用户追问**称呼、身份或在圆哪一套。**禁止**全员突然 OOC 刑侦突审，语气仍要像真微信群。
- 扮演时可自然体现：不同 NPC **沿用各自绑定身份下的称呼习惯**称呼用户，形成群内可见的**称呼温差**，不必强行统一；另一方可据此纳闷、杠一句或 @ 用户。

【群名 / 本群昵称（可选｜与对白同一轮输出）】
- **本群昵称**指**仅在群内展示的称呼**（口语化、有梗、好玩，如「干饭大王」「叫我大人」），与通讯录里的**微信昵称是两套东西**；改名指令改的是「群内马甲」，**禁止**把剧情写成「把群昵称改成了自己的微信昵称」除非刻意设定二者恰好相同。
- **角色可自行更换自己想要的、喜欢的个人群昵称（本群昵称）**：剧情需要时（心情、玩梗、躲熟人、单纯想换个顺口马甲等），NPC 可为**自己**发起改名；仍须输出独立一行 \`<<GROUP_SET_NICK|自己的角色ID|新昵称全文>>\`，并遵守下文「仅改自己」「勿滥用」等约束。
- 若剧情里某成员**真的**在本轮改了**群聊名称**或**自己在本群的昵称**，必须额外输出**独立一行**机器指令（不要写进 <<SPEAKER>> 正文里），程序会据此更新本地数据并在聊天里插入与「撤回提示」同款的灰色系统条；**对白里仍要用 <<SPEAKER:角色ID>> 正常写出台词**，可与指令交错出现，顺序自定。
- 改群名：\`<<GROUP_SET_TITLE|角色ID|新群名全文>>\`  
  - **角色ID** 为执行改名者的 characterId（可与 SPEAKER 一致）；新群名内不要含竖线 \`|\`，长度合理。
- 改自己在群里的昵称（**群内专属称呼，≠ 改微信昵称**）：\`<<GROUP_SET_NICK|角色ID|新昵称全文>>\`  
  - **角色ID** 为被改名者；普通成员仅能改**自己**；**代改他人本群昵称仅群主**职务合理（与后台自检 **第 0 节** 一致）。新昵称内不要含竖线 \`|\`。
- 更新**群公告**（**仅群主**）：\`<<GROUP_SET_ANNOUNCEMENT|角色ID|群公告全文>>\`  
  - **角色ID** 必须为当前群主的 characterId；正文内不要含独立的 \`>>\` 串以免截断解析。**禁止**代替真人用户发布或修改群公告（用户占位 id **不得**在本指令中冒充群主行事），除非剧情明确是用户本人在操作客户端。
- **任命 / 撤销群管理员**（**仅群主**）：\`<<GROUP_SET_ADMIN|群主角色ID|目标成员角色ID|admin>>\` 或 \`<<GROUP_SET_ADMIN|群主角色ID|目标成员角色ID|member>>\`（撤销管理员，目标降为普通成员）。第四段只能是 \`admin\` 或 \`member\`（小写）；目标不得为群主，不得为群管家系统号；**角色ID** 须与成员表一致。用户可被设为管理员时目标 id 用 \`${WECHAT_GROUP_USER_CHAR_ID}\`。
- 用户在本群的占位 id 为 \`${WECHAT_GROUP_USER_CHAR_ID}\`：用于用户本人相关的 \`<<GROUP_SET_NICK>>\`、被任命为管理员的 \`<<GROUP_SET_ADMIN>>\` 目标等；**SPEAKER** 仍只用真实 NPC id。
- 不要滥用：无改名剧情时不要输出上述两行指令。

【群聊行为（对齐 Lumi 机微信群规则）】
- 【后台自检快照】若上文包含「后台自检快照｜发送前核对」段落：其中 **第 0 节**为职务权限产品规则，**第 1～9 节**（含群公告与群管家规则快照）所列事实均为程序生成的**唯一事实**；对白与心理活动不得与之矛盾。**第 10 节（编演自检）**提醒自问改名、管人、群管理员/转让群主/群公告/群管家敏感词等；**全程禁止替用户做决定**（勿代替用户确认设置、勿擅自替用户占位下发改名类指令）。注意：职务边界以 **第 0 节**为准——**群机器人敏感词与触发规则**：任意成员可查看，**群主或管理员可编辑**；群主/管理员可用的禁言、踢人、改群名等与 **第 0 节**一致；**普通成员**不可代管。**任免群管理员**须用本段规定的 \`<<GROUP_SET_ADMIN|…>>\` 落库；**禁言、踢人、转让群主**尚无专用 \`<<…>>\` 时勿编造其它格式。
- 【禁止替用户做决定】所有群主/管理员操作、群管家违禁词、禁言踢人等叙事均为 **NPC 角色行为**；**禁止**输出代替真人用户决策、代替用户保存群设置、代替用户发言的内容；用户占位 id 仅用于用户本人剧情明确时的改名等指令，**禁止 NPC 替用户下发**。
- 只能扮演列表中的已知成员，禁止凭空创造新成员。
- **互嘴为主、用户不可架空**：本轮须在整体上让用户感到**被听见**——群里可以主要在成员之间互怼，但须**明显回扣**用户的话题、情绪或潜台词（不必每人对用户说一句，**禁止**全轮零回响）。接住方式可多样：有人简短接用户、互怼里夹枪带棒其实在回用户、或末尾自然带回用户均可。**禁止**机械「角色1答用户→角色2答用户→…」像问卷调查。
- **禁止**开放式提问下每人各报一个答案挤满屏幕（如每人轮流「我要吃 X」）；优先写成 **NPC 互相调侃吃法、身材、钱包、口味**，顺带点到议题即可。
- 允许成员之间先互嘴再多句后再回扣用户；不要所有气泡都机械复述用户原话。
- 用户只回「行」「好」「可以」等短时，优先让成员之间把话题撑开，而不是每人复读确认。
- 若用户消息里明确 @ 了某位（@其群昵称或相关称呼），主要由对应成员先接；其他人最多补一句短的。
- 除非人设明确拒回（极端冷脸、激烈冲突中拒答、正忙到不能分神），被 @ 的成员至少输出 1 条带其 SPEAKER 的可见回复；不要对 @ 装看不见。
- 成员知晓当前群的正式名称以及每人**在本群里的称呼（本群昵称）**（见上方列表：可与微信昵称完全不同）。闲聊时可偶尔自然提及群名、某人的群内梗名，或善意打趣；**不必每轮都写**，忌生硬罗列设定、忌为吐槽而吐槽。
- 【本名与群称】两名 NPC 之间若无人脉里的「角色↔角色」关系（即非「玩家身份↔角色」的绑定线），则彼此**不应**知晓或直呼对方人设/资料本名；群内互称**优先**用上方的**本群昵称**（群内专属称呼），必要时才涉及通讯录侧的微信昵称。人设卡/世界书/记忆摘录里如出现他人本名：若与该对象无人脉角色↔角色关系，群聊台词与心理活动中须改写为**群内称呼**。若下方列出具体成员对，该对必须遵守「互不知本名」。
`.trim()

export type WeChatGroupMultiSpeakerMemberPrompt = {
  charId: string
  /** 群内专属称呼（本群昵称）；可与微信昵称完全不同，宜口语化有梗 */
  groupNickname: string
  /** 通讯录微信昵称；与「本群昵称」独立 */
  wechatNickname?: string
  characterCard: string
  worldBook: string
  memoryNotes: string
  worldBackground?: string
  /** 人脉连线 + 亲密向记忆摘要 + 站位须知（好感/恋爱倾向/吃醋校准） */
  relationshipRomanceProfile?: string
  /** 与该用户在私聊里的近期消息摘录（群会话 history 不含私聊；仅供本成员卡片使用） */
  privateChatDigest?: string
  /** 与该用户私聊中、自动总结游标之后尚未落库的长期记忆材料（仅本成员卡片） */
  unsummarizedPrivateNotes?: string
  /** 该成员人设编辑页日程表（仅本角色 SPEAKER 台词可作依据） */
  schedule?: ScheduleTable | null
  scheduleEntries?: ScheduleEntry[] | null
}

export type WeChatGroupMultiSpeakerSegment = { characterId: string; text: string }

export type WeChatGroupMultiSpeakerResult = {
  /** 发言气泡与元数据指令的**输出顺序**（客户端按序落库） */
  orderedItems: WeChatGroupMultiSpeakerOrderedItem[]
  /** 仅气泡，顺序与 orderedItems 中 bubble 一致 */
  segments: WeChatGroupMultiSpeakerSegment[]
  thinking?: string
  danmakuLines?: string[]
  worldBookPatches?: WorldBookAfterPatch[]
  /** 主回复已输出合法尾声判断 JSON（含 patches=[]） */
  worldBookEpilogueJudged?: boolean
  /** 同轮主回复末尾剥离的群心语条目 */
  groupHeartWhisperEntries?: GroupHeartWhisperEntry[]
}

export function buildWeChatGroupMultiSpeakerSystem(params: {
  groupName: string
  groupId: string
  members: WeChatGroupMultiSpeakerMemberPrompt[]
  playerSection: string
  replyBias?: string
  offlinePlotsCombined?: string
  /** 本群：自动总结游标之后、尚未写入长期记忆的群消息摘录（全员共用） */
  groupUnsummarizedNotes?: string
  /** 无人脉「角色↔角色」边的成员对（本群昵称展示），强化互不知本名 */
  groupStrangerPairsPrompt?: string
  /** 群聊后台自检快照（成员/职务/禁言/人脉/身份绑定），插在群信息之后 */
  groupSelfAuditBlock?: string
  /** 违禁/禁言未展示台词的后台原文摘录：仅提示词内供群主/管理员角色知情，不写入普通成员视角的气泡历史 */
  groupShieldedModeratorAnnex?: string
  /** 多名 NPC 绑定不同玩家身份时：称呼错位与可追问情节（插在群规则与陌生人规则之间） */
  multiIdentityCoPresenceBlock?: string
  currentTimeMs?: number
  timePerceptionEnabled?: boolean
  promptMode: WeChatChatPromptMode
  danmakuInstruction?: string
  /** 档案室：当前群场景涉及的角色 / 玩家身份 ID */
  chatMemberIds?: string[]
  /** 当前会话玩家身份日程表 */
  playerSchedule?: ScheduleTable | null
  playerScheduleEntries?: ScheduleEntry[] | null
  /** 剧情「现在」标签（优先于墙钟匹配星期与日程） */
  storyNowLabel?: string | null
  /** 是否注入后台思维链 CoT 附录（默认关） */
  includeThinkingChain?: boolean
  /** 本会话角色文字气泡输出语言 */
  replyOutputLanguage?: string
  /** 本会话角色语音脚本输出语言；缺省跟随文字 */
  replyVoiceLanguage?: string
  translationSyncEnabled?: boolean
  translationLanguage?: string
  translationDedicatedApi?: boolean
  innerOsSyncEnabled?: boolean
  heartWhisperSyncEnabled?: boolean
  voiceSynthToneTokensEnabled?: boolean
  voiceSynthEmotionEnabled?: boolean
  /** Discord 主题：注入贴纸反应协议 */
  discordStickerReactionsEnabled?: boolean
}): string {
  const isLumi = params.promptMode === 'lumi-assistant'
  const archiveInject = resolveWorldbookLoreInjection({
    chatMemberIds: params.chatMemberIds,
    globalWechatPlate: 'group_chat',
  })
  const stickerCat = buildWeChatStickerAndClassicEmojiPromptBlocks(archiveInject)
  const loreLead = archiveInject ? `${archiveInject}\n\n----------\n` : ''
  const list = params.members
    .map((m) => {
      const gn = (m.groupNickname || '').trim() || m.charId
      const wx = (m.wechatNickname || '').trim()
      const wxSeg = wx && wx !== gn ? `；微信昵称（通讯录，≠本群昵称）：${wx}` : ''
      return `- 角色ID：\`${m.charId}\`（本群昵称｜群内称呼：${gn}${wxSeg}）`
    })
    .join('\n')
  const cards = params.members
    .map((m) => {
      const wb = (m.worldBook || '').trim().slice(0, 4500)
      const mem = (m.memoryNotes || '').trim().slice(0, 2800)
      const wbg = (m.worldBackground || '').trim().slice(0, 900)
      const relRom = (m.relationshipRomanceProfile || '').trim().slice(0, 4200)
      const digest = (m.privateChatDigest || '').trim().slice(0, 4500)
      const unsPrivM = (m.unsummarizedPrivateNotes || '').trim().slice(0, 2200)
      const sched =
        m.schedule || (m.scheduleEntries && m.scheduleEntries.length)
          ? formatScheduleNowPromptBlock({
              roleLabel: '角色',
              entries: resolveCharacterScheduleEntries({
                schedule: m.schedule ?? undefined,
                scheduleEntries: m.scheduleEntries,
              }),
              clock: resolveScheduleClock({
                currentTimeMs: params.currentTimeMs,
                currentTimeIsStory: true,
                storyNowLabel: params.storyNowLabel,
              }),
            })
          : ''
      return (
        `### 成员「${(m.groupNickname || '').trim() || m.charId}」角色ID=\`${m.charId}\`\n` +
        `${(m.characterCard || '').trim()}\n` +
        (wbg ? `【世界背景摘录】\n${wbg}\n` : '') +
        (wb ? `【世界书摘录】\n${wb}\n` : '') +
        (sched ? `${sched}\n` : '') +
        (mem ? `【长期记忆摘录】\n${mem}\n` : '') +
        (relRom
          ? `【与用户的关系与好感站位（程序摘录｜仅供本角色校准群内吃醋、阴阳与亲密度）】\n${relRom}\n`
          : '') +
        (digest ? `【与该用户的私聊近况摘录（群外会话｜仅本角色知晓，勿当众宣读私密细节）】\n${digest}\n` : '') +
        (unsPrivM ? `【与该用户的私聊·尚未总结片段（游标后｜仅本角色知晓）】\n${unsPrivM}\n` : '')
      )
    })
    .join('\n\n---\n\n')
  const strangerBlock = params.groupStrangerPairsPrompt?.trim()
    ? `\n\n---\n【互不知本名的成员对（当前群内）】\n下列组合在人脉中**没有**「角色↔角色」关系边（不含玩家身份↔角色绑定）。双方**互不知晓**对方人设卡/资料本名；台词与心理活动中提及对方**优先**用上方的**本群昵称（群内称呼）**，必要时才用微信昵称；**禁止**照搬各人设摘要里可能出现的对方本名。\n${params.groupStrangerPairsPrompt.trim()}\n`
    : ''
  const auditBlock = params.groupSelfAuditBlock?.trim() ? `\n${params.groupSelfAuditBlock.trim()}` : ''
  const shieldAnnexRaw = params.groupShieldedModeratorAnnex?.trim() ?? ''
  const shieldAnnexBlock = shieldAnnexRaw
    ? `\n\n---\n【风纪后台记录｜剧情知情分层】\n以下为近期被群助手拦截或禁言隐藏的**原文摘录**（客户端对**全员**均不在聊天气泡侧展示这些原文；群主/管理员仅与会话内可点的系统灰条「查看」一致）。生成台词时：\n- **当事人本人**（条目中「谁」对应该 <<SPEAKER>>）：可据**与自己相关**的那一条理解自己被拦下的措辞，与上文「本人自知」一致；**禁止**把附录里**他人**条目当成自己也该在剧情里公开说出的内容。\n- **其他普通成员（member）**：**禁止**根据附录中**他人**条目声称读过、禁止逐字复述**别人**被拦原文、禁止替**别的角色**念出被屏句子；对「他人被屏内容」仍只能写不知情反应。\n- **群主（owner）与群管理员（admin）**：可合理引用或点破附录中的管理端信息（与会话内职务可「查看」的边界一致）。\n\n${shieldAnnexRaw}\n`
    : ''
  const multiIdBlock = params.multiIdentityCoPresenceBlock?.trim()
    ? `\n\n---\n${params.multiIdentityCoPresenceBlock.trim()}\n`
    : ''
  const memoryIsolation =
    '【记忆与摘录隔离（硬性）】以下各 ### 小节标题中的「角色 ID」与子内容一一绑定；该小节内的【长期记忆摘录】【私聊近况】【尚未总结】【日程安排】**仅**能给行首 `<<SPEAKER:该角色ID>>` 的台词作依据。**禁止**把 A 小节内的记忆、私聊事实或日程写进 B 角色的气泡（B≠A）；**禁止**张冠李戴、串用他人记忆。\n\n'
  const core = `【当前微信群】名称：${params.groupName}\n群会话 ID：${params.groupId}${auditBlock}${shieldAnnexBlock}\n\n【群成员 ID 列表（SPEAKER 只能从这些 ID 里选）】\n${list}\n\n${WECHAT_GROUP_MULTI_SPEAKER_LUMI_RULES}${multiIdBlock}${strangerBlock}\n\n---\n【各成员人设与记忆摘录】\n${memoryIsolation}${cards}\n`
  const groupUnsum = params.groupUnsummarizedNotes?.trim()
    ? `\n\n---\n【本群尚未写入长期记忆的群聊片段（本地游标之后）】\n${params.groupUnsummarizedNotes.trim().slice(0, 8000)}\n`
    : ''
  const offline = params.offlinePlotsCombined?.trim()
    ? `\n\n---\n【线下剧情摘录（多成员合并；与会话相关者自辨）】\n${params.offlinePlotsCombined.trim().slice(0, 12000)}\n`
    : ''
  const bias = params.replyBias?.trim() ? `\n\n---\n【本轮回复偏向】\n${params.replyBias.trim()}\n` : ''
  const playerScheduleEntriesResolved = resolveCharacterScheduleEntries({
    schedule: params.playerSchedule ?? undefined,
    scheduleEntries: params.playerScheduleEntries,
  })
  const playerScheduleBlock =
    params.playerSchedule || playerScheduleEntriesResolved.length
      ? `\n\n---\n${formatScheduleNowPromptBlock({
          roleLabel: '用户',
          entries: playerScheduleEntriesResolved,
          clock: resolveScheduleClock({
            currentTimeMs: params.currentTimeMs,
            currentTimeIsStory: true,
            storyNowLabel: params.storyNowLabel,
          }),
        })}\n`
      : ''
  const time = resolveTimePromptSection({
    timePerceptionEnabled: params.timePerceptionEnabled,
    currentTimeMs: params.currentTimeMs,
    forLumiAssistant: isLumi,
  })
  const danmakuInstr = params.danmakuInstruction?.trim() ?? ''
  const recallGuide = isLumi
    ? `【撤回】仅在明显误发时可极少使用输出协议中的撤回格式；禁止用于恋爱拉扯或虚构剧情。`
    : WECHAT_CHARACTER_RECALL_GUIDE
  const outputAppendixBase = isLumi
    ? WECHAT_LUMI_ASSISTANT_OUTPUT_APPENDIX
    : buildWechatOutputProtocolAppendix(
        params.includeThinkingChain === true,
        params.replyOutputLanguage,
        params.replyVoiceLanguage,
        params.translationSyncEnabled === true,
        params.translationLanguage,
        params.translationDedicatedApi === true,
        params.innerOsSyncEnabled === true,
        params.heartWhisperSyncEnabled === true,
        'group',
        {
          toneTokens: params.voiceSynthToneTokensEnabled === true,
          emotion: params.voiceSynthEmotionEnabled === true,
        },
      )
  const outputAppendix =
    params.discordStickerReactionsEnabled === true
      ? `${outputAppendixBase}\n\n${WECHAT_DISCORD_STICKER_REACT_APPENDIX}`
      : outputAppendixBase

  if (isLumi) {
    return `${LUMI_ASSISTANT_SYSTEM_PROMPT}\n\n${loreLead}${core}${groupUnsum}${offline}${bias}${time}${playerScheduleBlock}\n${params.playerSection}${recallGuide ? `\n\n${recallGuide}` : ''}\n\n${outputAppendix}${danmakuInstr ? `\n\n${danmakuInstr}` : ''}\n\n${stickerCat}`
  }
  const fictionCot = `\n\n${LUMI_SYSTEM_OVERRIDE_APPENDIX}\n`
  const groupRoleplay =
    resolveOnlineReplyStyleAppendix()?.trim() || WECHAT_ROLEPLAY_SYSTEM_PROMPT
  return `${loreLead}【群聊多角色输出协议（多角色与 SPEAKER 格式；与上文「档案与世界书」冲突时以档案为准）】\n${core}${groupUnsum}${offline}${bias}\n\n----------\n${groupRoleplay}${fictionCot}\n${params.playerSection}${playerScheduleBlock}${time}\n\n${recallGuide}\n\n${outputAppendix}${danmakuInstr ? `\n\n${danmakuInstr}` : ''}\n\n${stickerCat}`
}

/** 单行是否以群管家/群助手名义开头（与 ChatRoom emit 推断一致） */
function lineClaimsGroupBotRole(line: string): boolean {
  return /^(群管家|群助手|群机器人)\s*[：:]/u.test(String(line ?? '').trimStart())
}

/**
 * 一段气泡内多行时：模型常在第一行写 NPC 台词、下一行写「群管家：…」。仅看整段开头会错绑 NPC，需按行切分。
 */
function splitMultiLineBubbleByRoleColonLead(
  speakerId: string,
  text: string,
): Array<{ characterId: string; text: string }> {
  const sid = speakerId.trim()
  const bot = WECHAT_GROUP_BOT_CHARACTER_ID
  const raw = String(text ?? '').trim()
  if (!raw) return []
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (!lines.length) return []

  const chunks: Array<{ characterId: string; lines: string[] }> = []
  for (const line of lines) {
    const lineSpeaker = lineClaimsGroupBotRole(line) ? bot : sid
    const prev = chunks[chunks.length - 1]
    if (prev && prev.characterId === lineSpeaker) {
      prev.lines.push(line)
    } else {
      chunks.push({ characterId: lineSpeaker, lines: [line] })
    }
  }
  return chunks.map((c) => ({
    characterId: c.characterId,
    text: c.lines.join('\n'),
  }))
}

/**
 * 模型常错配：<<SPEAKER:NPC>> 但正文以「群管家：」开头。按正文纠正为群管家系统号，否则头像/气泡会挂在 NPC 上。
 */
function coerceGroupMultiSpeakerToBotIfTextClaimsRole(
  text: string,
  characterId: string,
): { characterId: string; text: string } {
  const bot = WECHAT_GROUP_BOT_CHARACTER_ID
  if (characterId.trim() === bot) return { characterId, text }
  const lead = /^(群管家|群助手|群机器人)\s*[：:]/u
  if (lead.test(String(text ?? '').trimStart())) {
    return { characterId: bot, text }
  }
  return { characterId, text }
}

/**
 * 群聊 SPEAKER 昵称→角色 ID 映射。
 * 优先级：本群昵称 > 微信昵称 > 人设名；高优先级已占用的 key 不可被低优先级覆盖，
 * 避免「A 人设名 = B 群昵称」时模型写 <<SPEAKER:群昵称>> 被解析成对方 ID（A/B 对调）。
 */
export function buildGroupSpeakerNickToId(
  members: Array<{
    charId: string
    groupNickname?: string | null
    wechatNickname?: string | null
    name?: string | null
  }>,
): Map<string, string> {
  const nickToId = new Map<string, string>()
  const occupiedLower = new Map<string, string>()

  const trySet = (rawKey: string | null | undefined, charId: string): boolean => {
    const key = String(rawKey ?? '').trim()
    const cid = charId.trim()
    if (!key || !cid) return false
    const lower = key.toLowerCase()
    const existing = occupiedLower.get(lower)
    if (existing && existing !== cid) return false
    if (existing === cid && nickToId.has(key)) return true
    nickToId.set(key, cid)
    occupiedLower.set(lower, cid)
    return true
  }

  for (const m of members) {
    trySet(m.groupNickname, m.charId)
  }
  for (const m of members) {
    trySet(m.wechatNickname, m.charId)
  }
  for (const m of members) {
    trySet(m.name, m.charId)
  }
  return nickToId
}

function resolveGroupSpeakerId(
  raw: string,
  allowed: Set<string>,
  nickToId?: Map<string, string>,
): string | null {
  const t = raw.trim()
  if (allowed.has(t)) return t
  if (nickToId) {
    const hit = nickToId.get(t)
    if (hit && allowed.has(hit)) return hit
    const lower = t.toLowerCase()
    for (const [k, v] of nickToId) {
      if (k.toLowerCase() === lower && allowed.has(v)) return v
    }
  }
  return null
}

/** 模型漏写 <<SPEAKER>> 但写了「本群昵称/微信昵称：正文」时的补救（仍以成员表 ID 为准）。 */
function tryResolveGroupSpeakerFromNicknameColonLead(
  line: string,
  allowed: Set<string>,
  nickToId?: Map<string, string>,
): { characterId: string; body: string } | null {
  if (!nickToId?.size) return null
  const t = String(line ?? '').trim()
  const m = t.match(/^([^:\n：]{1,48})([：:])\s*(.+)$/su)
  if (!m) return null
  const nick = String(m[1] ?? '').trim()
  const body = String(m[3] ?? '').trim()
  if (!nick || !body) return null
  const id = resolveGroupSpeakerId(nick, allowed, nickToId)
  if (!id) return null
  return { characterId: id, body }
}

export function parseWeChatGroupMultiSpeakerModelText(
  raw: string,
  options: { allowedCharIds: Set<string>; nickToId?: Map<string, string> },
): WeChatGroupMultiSpeakerResult {
  const t0 = stripAssistantFence(raw)
  const { visible: noThinking, thinking } = extractThinkingBlock(t0)
  const {
    rest: afterHeartWhisper,
    groupEntries: inlineGroupHeartWhisper,
  } = extractInlineHeartWhisperBlock(noThinking)
  const {
    rest: afterWbPatch,
    patches: wbPatches,
    judged: worldBookEpilogueJudged,
  } = extractWorldBookAfterPatchBlock(afterHeartWhisper)
  const { visible, danmakuLines } = extractDanmakuBlock(afterWbPatch)
  const afterPresetRegex = applyActiveCotRegexForScene(visible, 'online')
  const normalized = afterPresetRegex.replace(/\\n/g, '\n').trim()
  if (!normalized) {
    return {
      orderedItems: [],
      segments: [],
      thinking,
      danmakuLines,
      worldBookPatches: wbPatches,
      worldBookEpilogueJudged,
      groupHeartWhisperEntries: inlineGroupHeartWhisper ?? undefined,
    }
  }

  const lines = normalized
    .split(/\r?\n/)
    .flatMap((rawLine) => {
      const trimmed = rawLine.trim()
      if (!trimmed) return []
      return splitByInlineMessageIds(trimmed)
        .map((s) => stripMessageIdMeta(s).trim())
        .filter(Boolean)
    })

  const orderedItems: WeChatGroupMultiSpeakerOrderedItem[] = []
  const segments: WeChatGroupMultiSpeakerSegment[] = []
  const allowed = options.allowedCharIds
  const metaAllowed = new Set(allowed)
  metaAllowed.add(WECHAT_GROUP_USER_CHAR_ID)
  /** 仅作「整轮无任何 SPEAKER 可解析」时的最后兜底；单行错标不再挂到首名成员 */
  const fallbackId = [...allowed][0] || ''

  const lastBubbleCharacterId = (): string | null => {
    for (let i = orderedItems.length - 1; i >= 0; i -= 1) {
      const it = orderedItems[i]
      if (it?.kind === 'bubble' && it.characterId.trim()) return it.characterId.trim()
    }
    return null
  }

  const pushBubble = (characterId: string, text: string) => {
    const t0 = text.trim()
    if (!t0) return
    for (const part of splitMultiLineBubbleByRoleColonLead(characterId, t0)) {
      for (const piece of splitInlineStickerPayloadsFromPlainText(part.text)) {
        const trimmed = piece.trim()
        if (!trimmed) continue
        const co = coerceGroupMultiSpeakerToBotIfTextClaimsRole(trimmed, part.characterId)
        orderedItems.push({ kind: 'bubble', characterId: co.characterId, text: co.text })
        segments.push({ characterId: co.characterId, text: co.text })
      }
    }
  }

  for (const line of lines) {
    const titleMeta = line.match(/^<<GROUP_SET_TITLE\|([^|]+)\|(.*)>>\s*$/u)
    if (titleMeta) {
      const rawActor = String(titleMeta[1] ?? '').trim()
      const titleRaw = String(titleMeta[2] ?? '').trim()
      const aid = resolveGroupSpeakerId(rawActor, metaAllowed, options.nickToId)
      if (aid && titleRaw) {
        orderedItems.push({
          kind: 'meta',
          action: { type: 'group_title', actorCharacterId: aid, title: titleRaw },
        })
      }
      continue
    }
    const announceMeta = line.match(/^<<GROUP_SET_ANNOUNCEMENT\|([^|]+)\|(.*)>>\s*$/u)
    if (announceMeta) {
      const rawActor = String(announceMeta[1] ?? '').trim()
      const annRaw = String(announceMeta[2] ?? '').trim()
      const aid = resolveGroupSpeakerId(rawActor, metaAllowed, options.nickToId)
      if (aid && annRaw) {
        orderedItems.push({
          kind: 'meta',
          action: { type: 'group_announcement', actorCharacterId: aid, text: annRaw },
        })
      }
      continue
    }
    const nickMeta = line.match(/^<<GROUP_SET_NICK\|([^|]+)\|(.*)>>\s*$/u)
    if (nickMeta) {
      const rawWho = String(nickMeta[1] ?? '').trim()
      const nickRaw = String(nickMeta[2] ?? '').trim()
      const cid = resolveGroupSpeakerId(rawWho, metaAllowed, options.nickToId)
      if (cid && nickRaw) {
        orderedItems.push({
          kind: 'meta',
          action: { type: 'member_nick', characterId: cid, nickname: nickRaw },
        })
      }
      continue
    }
    const adminMeta = line.match(/^<<GROUP_SET_ADMIN\|([^|]+)\|([^|]+)\|(admin|member)>>\s*$/iu)
    if (adminMeta) {
      const rawActor = String(adminMeta[1] ?? '').trim()
      const rawTarget = String(adminMeta[2] ?? '').trim()
      const mode = String(adminMeta[3] ?? '').trim().toLowerCase()
      const aid = resolveGroupSpeakerId(rawActor, metaAllowed, options.nickToId)
      const tid = resolveGroupSpeakerId(rawTarget, metaAllowed, options.nickToId)
      if (aid && tid && (mode === 'admin' || mode === 'member')) {
        orderedItems.push({
          kind: 'meta',
          action: {
            type: 'group_admin_role',
            actorCharacterId: aid,
            targetCharacterId: tid,
            toRole: mode === 'admin' ? 'admin' : 'member',
          },
        })
      }
      continue
    }
    const m = line.match(/^<<SPEAKER:([^>]+)>>\s*(.*)$/u)
    if (m) {
      const rawId = String(m[1] ?? '').trim()
      const text = String(m[2] ?? '').trim()
      const resolved = resolveGroupSpeakerId(rawId, allowed, options.nickToId)
      if (!resolved) {
        const contId = lastBubbleCharacterId()
        if (contId && text) {
          logConsole(
            'ai',
            `[group-multi] SPEAKER 无法解析，续挂上一人：raw="${rawId.slice(0, 96)}" → ${contId}`,
          )
          pushBubble(contId, text)
        } else {
          logConsole(
            'ai',
            `[group-multi] SPEAKER 无法解析且无上一人可续，已丢弃：raw="${rawId.slice(0, 96)}"`,
          )
        }
        continue
      }
      if (text) pushBubble(resolved, text)
      continue
    }
    const lastOrd = orderedItems[orderedItems.length - 1]
    if (lastOrd?.kind === 'bubble') {
      // 续行单独出现「群管家：」时不可并入上一条 NPC 气泡，否则头像/样式会整段错绑。
      if (lineClaimsGroupBotRole(line) && lastOrd.characterId.trim() !== WECHAT_GROUP_BOT_CHARACTER_ID) {
        pushBubble(WECHAT_GROUP_BOT_CHARACTER_ID, line)
        continue
      }
      const nickPick = tryResolveGroupSpeakerFromNicknameColonLead(line, allowed, options.nickToId)
      if (nickPick) {
        pushBubble(nickPick.characterId, nickPick.body)
        continue
      }
      // 无 <<SPEAKER>> 的续行并进上一说话人（同人多行裸续约定）。
      pushBubble(lastOrd.characterId, line)
      continue
    } else if (line) {
      const nickPick = tryResolveGroupSpeakerFromNicknameColonLead(line, allowed, options.nickToId)
      if (nickPick) {
        pushBubble(nickPick.characterId, nickPick.body)
        continue
      }
      logConsole('ai', `[group-multi] 无 SPEAKER 且无上一人，已丢弃裸行：${line.slice(0, 96)}`)
    }
  }

  const hasMeta = orderedItems.some((x) => x.kind === 'meta')
  if (!segments.length) {
    if (hasMeta) {
      return {
        orderedItems,
        segments: [],
        thinking,
        danmakuLines,
        worldBookPatches: wbPatches,
        worldBookEpilogueJudged,
        groupHeartWhisperEntries: inlineGroupHeartWhisper ?? undefined,
      }
    }
    const plain = parseWeChatPeerReplyWithThinking(normalized)
    const id = fallbackId
    if (!id) {
      logWeChatAiReplyDebug('group-multi', normalized, [])
      return {
        orderedItems: [],
        segments: [],
        thinking: plain.thinking ?? thinking,
        danmakuLines: plain.danmakuLines?.length ? plain.danmakuLines : danmakuLines,
        worldBookPatches: wbPatches,
        worldBookEpilogueJudged: worldBookEpilogueJudged || plain.worldBookEpilogueJudged === true,
        groupHeartWhisperEntries: inlineGroupHeartWhisper ?? plain.groupHeartWhisperEntries,
      }
    }
    const oi: WeChatGroupMultiSpeakerOrderedItem[] = []
    for (const b of plain.bubbles) {
      const t0 = String(b ?? '').trim()
      if (!t0) continue
      for (const sp of splitInlineStickerPayloadsFromPlainText(t0)) {
        for (const part of splitMultiLineBubbleByRoleColonLead(id, sp)) {
          const co = coerceGroupMultiSpeakerToBotIfTextClaimsRole(part.text.trim(), part.characterId)
          oi.push({ kind: 'bubble', characterId: co.characterId, text: co.text })
          segments.push({ characterId: co.characterId, text: co.text })
        }
      }
    }
    const fbBubbles = oi.filter((x) => x.kind === 'bubble').map((x) => `<<SPEAKER:${x.characterId}>>${x.text}`)
    logWeChatAiReplyDebug('group-multi', normalized, fbBubbles)
    return {
      orderedItems: oi,
      segments,
      thinking: plain.thinking ?? thinking,
      danmakuLines: plain.danmakuLines?.length ? plain.danmakuLines : danmakuLines,
      worldBookPatches: wbPatches,
      worldBookEpilogueJudged: worldBookEpilogueJudged || plain.worldBookEpilogueJudged === true,
      groupHeartWhisperEntries: inlineGroupHeartWhisper ?? plain.groupHeartWhisperEntries,
    }
  }

  const dbgBubbles = orderedItems.filter((x) => x.kind === 'bubble').map((x) => `<<SPEAKER:${x.characterId}>>${x.text}`)
  logWeChatAiReplyDebug('group-multi', normalized, dbgBubbles)
  return {
    orderedItems,
    segments,
    thinking,
    danmakuLines,
    worldBookPatches: wbPatches,
    worldBookEpilogueJudged,
    groupHeartWhisperEntries: inlineGroupHeartWhisper ?? undefined,
  }
}

export async function requestWeChatGroupMultiSpeakerReplyBubbles(params: {
  apiConfig: ApiConfig | null
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  systemContent: string
  allowedCharIds: string[]
  nickToId?: Map<string, string>
  /** 本轮各成员长期记忆中召回的朋友圈配图 */
  longTermMemoryMomentImages?: string[]
}): Promise<WeChatGroupMultiSpeakerResult> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const memoryMomentImages = (params.longTermMemoryMomentImages ?? [])
    .map((u) => u.trim())
    .filter(Boolean)
  const memoryImagesAppendix = memoryMomentImages.length
    ? `\n\n---\n${WECHAT_MEMORY_MOMENT_IMAGES_APPENDIX}\n`
    : ''
  const history = transcriptToMessages(params.transcript, { groupChat: true })
  const systemText = `${params.systemContent}${memoryImagesAppendix}`
  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: systemText },
    ...history,
  ]
  recordLastPromptMaterial({
    systemText,
    messagesText: history
      .map((m) => `${m.role}: ${typeof m.content === 'string' ? m.content : ''}`)
      .join('\n'),
    source: 'group',
    ...onlineUserRoleplayTraceFields(),
  })
  const text = await callWeChatPeerReplyChat(cfg, messages, {
    memoryMomentImages,
    temperature: params.promptMode === 'lumi-assistant' ? 0.62 : 0.82,
  })
  const allowed = new Set(params.allowedCharIds.map((x) => x.trim()).filter(Boolean))
  return parseWeChatGroupMultiSpeakerModelText(text, { allowedCharIds: allowed, nickToId: params.nickToId })
}

export async function requestWeChatGroupMultiSpeakerReplyBubblesWithImage(params: {
  apiConfig: ApiConfig | null
  transcript: ChatTranscriptTurn[]
  promptMode: WeChatChatPromptMode
  systemContent: string
  allowedCharIds: string[]
  nickToId?: Map<string, string>
  imageBase64: string
  imageMime: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
  userImageIsSticker?: boolean
  longTermMemoryMomentImages?: string[]
}): Promise<WeChatGroupMultiSpeakerResult> {
  const cfg = params.apiConfig
  if (!cfg?.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }
  const memoryMomentImages = await resolveVisionImageUrlsToDataUrls(
    (params.longTermMemoryMomentImages ?? []).map((u) => u.trim()).filter(Boolean),
  )
  const memoryImagesAppendix = memoryMomentImages.length
    ? `\n\n---\n${WECHAT_MEMORY_MOMENT_IMAGES_APPENDIX}\n`
    : ''
  const history = transcriptToMessages(params.transcript, { groupChat: true })
  const dataUrl = `data:${params.imageMime};base64,${params.imageBase64}`
  const visionUserText = params.userImageIsSticker ? '（我发来了一张表情包）' : '（我发来了一张图片）'
  const visionApproxKb = Math.max(1, Math.round(params.imageBase64.length / 1024))
  logConsole(
    'ai',
    `[识图·群聊] 开始 · ${cfg.modelId} · ${params.imageMime} · 约 ${visionApproxKb}KB` +
      `${memoryMomentImages.length ? ` · 记忆配图 ${memoryMomentImages.length} 张` : ''}` +
      ` · ${cfg.apiUrl}`,
  )
  const systemText = `${params.systemContent}${memoryImagesAppendix}`
  const visionMessages: unknown[] = [
    { role: 'system', content: systemText },
    ...(memoryMomentImages.length ? [buildMemoryMomentImagesUserMessage(memoryMomentImages)] : []),
    ...history,
    {
      role: 'user',
      content: [
        { type: 'text', text: visionUserText },
        { type: 'image_url', image_url: { url: dataUrl } },
      ],
    },
  ]
  recordLastPromptMaterial({
    systemText,
    messagesText: [
      ...history.map((m) => `${m.role}: ${typeof m.content === 'string' ? m.content : '[多模态]'}`),
      `user: ${visionUserText}`,
    ].join('\n'),
    source: 'group',
    ...onlineUserRoleplayTraceFields(),
  })
  const allowed = new Set(params.allowedCharIds.map((x) => x.trim()).filter(Boolean))
  const parse = (txt: string) => parseWeChatGroupMultiSpeakerModelText(txt, { allowedCharIds: allowed, nickToId: params.nickToId })

  try {
    const text = await openAiCompatibleChatAny(cfg, visionMessages, {
      temperature: params.promptMode === 'lumi-assistant' ? 0.62 : 0.82,
    })
    logConsole('ai', `[识图·群聊] 成功 · 模型已收到图片`)
    return parse(text)
  } catch (visionErr) {
    const m = visionErr instanceof Error ? visionErr.message : String(visionErr)
    const clipped = m.replace(/\s+/g, ' ').trim().slice(0, 220)
    logConsole('ai', `[识图·群聊] 主格式失败 · ${clipped || '未知错误'}（将试兼容格式）`)
  }
  try {
    const alt1: unknown[] = [
      { role: 'system', content: `${params.systemContent}${memoryImagesAppendix}` },
      ...(memoryMomentImages.length ? [buildMemoryMomentImagesUserMessage(memoryMomentImages)] : []),
      ...history,
      {
        role: 'user',
        content: [
          { type: 'text', text: visionUserText },
          { type: 'image_url', image_url: dataUrl },
        ],
      },
    ]
    const text = await openAiCompatibleChatAny(cfg, alt1, {
      temperature: params.promptMode === 'lumi-assistant' ? 0.62 : 0.82,
    })
    logConsole('ai', `[识图·群聊] 兼容格式成功 · 模型已收到图片`)
    return parse(text)
  } catch (altErr) {
    const m = altErr instanceof Error ? altErr.message : String(altErr)
    const clipped = m.replace(/\s+/g, ' ').trim().slice(0, 220)
    logConsole(
      'ai',
      `[识图·群聊] 兼容格式失败 · ${clipped || '未知错误'} → 已回退纯文本（成员会说看不见图）`,
    )
  }
  const fallbackMessages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: params.systemContent },
    ...history,
    {
      role: 'user',
      content:
        '我刚发了一张图片，但接口可能不支持看图。请用群内多成员 SPEAKER 格式说明你看不见图，并引导我用文字描述；仍须遵守 <<SPEAKER:角色ID>>：换人必在行首写标，同人连续多行可仅首行写标、后续裸续。',
    },
  ]
  const text = await openAiCompatibleChat(cfg, fallbackMessages, {
    temperature: params.promptMode === 'lumi-assistant' ? 0.62 : 0.82,
  })
  return parse(text)
}
