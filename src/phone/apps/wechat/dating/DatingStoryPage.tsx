import {
  ChevronDown,
  Loader2,
  MoreHorizontal,
  Pause,
  PenLine,
  Play,
  RefreshCw,
  SkipForward,
  Undo2,
} from 'lucide-react'
import {
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useAnimation } from 'framer-motion'
import { useCurrentApiConfig } from '../../api/ApiSettingsContext'
import { useImageGenSettings } from '../../api/useImageGenSettings'
import { personaDb } from '../newFriendsPersona/idb'
import type { Character, CharacterDanmakuSettingsRow, PlayerIdentity, WeChatGlobalSettingsRow } from '../newFriendsPersona/types'
import { formatWorldBackgroundForPrompt } from '../newFriendsPersona/worldBackgroundFormat'
import { loadOfflineDatingPlotsPromptBlock } from './loadOfflineDatingPlotsForWechatPrompt'
import { formatCharacterMemoriesForPromptInjection } from '../memory/formatCharacterMemoriesForPromptInjection'
import { requestWeChatHeartWhisper, type ChatTranscriptTurn } from '../wechatChatAi'
import { buildMemoryRelevanceHaystack } from '../wechatMemoryPromptBlocks'
import { formatHeartWhisperGenerateError, HeartWhisperModal } from '../HeartWhisperModal'
import { resolveCharacterAvatarUrl } from '../../../utils/characterAvatarUrl'
import { useDating, vnRollbackJumpStorageKey } from './DatingContext'
import {
  DatingLanguageSettingsButton,
  normalizeDatingLanguageSettings,
} from './DatingLanguageSettingsPanel'
import { DatingPlotFontSettingsButton } from './DatingPlotFontSettingsPanel'
import {
  buildDatingPlotFontCssVars,
  ensureDatingPlotFontsLoaded,
  normalizeDatingPlotFontSettings,
} from './datingPlotFontSettings'
import { hydrateDatingPlotFontDataUrls } from './datingPlotFontPersist'
import {
  DatingPlotPaceSettingsFields,
} from './DatingPlotPaceSettingsPanel'
import { normalizeDatingPlotPaceSettings } from './datingPlotPace'
import {
  isDatingPlotContentHintActive,
  subscribeDatingPlotContentHint,
} from './datingPlotGenerationEvents'
import {
  getDatingPlotStreamDraft,
  subscribeDatingPlotStreamDraft,
} from './datingPlotStreamDraft'
import { looksLikeMetaReasoningLeak, splitDatingAssistantOutput } from './plotCoT'
import { extractVnVoiceParamsBlock } from './vnVoiceParamsStrip'
import { StyleSettingsDrawer } from './StyleSettingsDrawer'
import { DatingArchiveWorldbookSheet } from './DatingArchiveWorldbookSheet'
import { DatingWritingPresetsSheet } from './DatingWritingPresetsSheet'
import { loadDatingStyleTuning, type DatingStyleTuning } from './styleTuningStorage'
import {
  clampDatingLengthTargetChars,
  clampDatingMaxContextTokens,
  clampDatingPlotSummaryInjectRounds,
  DATING_AI_DEFAULT_CONTEXT_TOKENS,
  DATING_AI_LENGTH_TARGET_MAX,
  DATING_AI_LENGTH_TARGET_MIN,
  DATING_AI_MAX_CONTEXT_TOKENS,
  DATING_AI_MIN_CONTEXT_TOKENS,
  DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
  DATING_PLOT_SUMMARY_INJECT_ROUNDS_MAX,
  DATING_PLOT_SUMMARY_INJECT_ROUNDS_MIN,
  normalizeDatingPlotContextInjectMode,
} from './types'
import type { BranchOption, DatingCardStyle, NarrativePerspective } from './types'
import { DirectorModeHelpButton, DirectorModeHelpPanel } from './DirectorModeHelp'
import { DatingContinueProbeSheet } from './DatingContinueProbeSheet'
import type { DatingStoryNormalActions } from './datingStoryNormalActions'
import { normalizeDatingStoryAppearance } from './datingStoryAppearance'
import { buildStoryRpgThemeStyle } from '../../../../storyRpg/theme/storyRpgThemeBridge'
import { StoryModeSwitch } from '../../../../storyRpg/components/header/StoryModeSwitch'
import {
  loadDatingComposerCollapsed,
  saveDatingComposerCollapsed,
} from './datingComposerDockStorage'
import { DatingNum } from './DatingNum'
import { DatingNetworkMentionControls } from './DatingNetworkMentionControls'
import { DatingPlotImageSettingsSheet } from './DatingPlotImageSettingsSheet'
import { DatingCapsuleSwitch } from './DatingCapsuleSwitch'
import { WxSwitch } from '../../../components/WxSwitch'
import { DatingStoryNormalLayout } from './DatingStoryNormalLayout'
import {
  parseDatingPlotImageCountRange,
} from './datingPlotImageCount'
import {
  collectDatingNetworkMentionIds,
  handleDatingNetworkMentionKeyDown,
  stripDatingNetworkMentionMarkers,
} from './datingNetworkMentionInput'
import type { HeartWhisper } from '../newFriendsPersona/types'
import { VNDialogBox } from './VNDialogBox'
import { VNBottomControls } from './VNBottomControls'
import { WeChatCenterToast } from '../WeChatCenterToast'
import { resolveSpriteImageUrl, VNStoreProvider, useActiveSprite, useVNStore } from './useVNStore'
import { SpriteEditorPage } from './SpriteEditorPage'
import {
  disambiguateLookToken,
  extractVnSpriteLookCue,
  isPresetSpriteEmotion,
  isVnSpriteLookControlLine,
  mapVoiceEmotionToSprite,
  resolveSpriteEmotionKey,
  type SpriteEmotionKey,
} from './vnSpriteEmotion'
import { getVnSpriteConfigCache, listCustomEmotionsForChar, listOutfitNamesForChar } from './vnSpriteWardrobeCatalog'
import { ChromaKeyRenderer } from './ChromaKeyRenderer'
import {
  extractVnBackgroundCue,
  isVnIndoorSceneBackground,
  resolveVnBackgroundByName,
  VN_BACKGROUND_ASSETS,
} from './vnBackgroundCatalog'
import { extractVnBgmCueName, resolveVnBgmByName } from './vnBgmCatalog'
import { VnRainOverlay } from './vnAtmosphereEffects'
import {
  readMiniMaxCredentialsFromLocalStorage,
  readMiniMaxSpeechModelFromLocalStorage,
  synthesizeMiniMaxVoiceAudioBlob,
} from '../../voiceprint/services/minimaxApi'
import { lookupBoundVoiceIdForCharacter } from '../../voiceprint/characterVoiceMapStorage'
import { densityToTrackCount, hexAndOpacityToRgba, resolveEffectiveDanmakuVisuals } from '../danmakuResolve'
import type { DanmakuOverlayBullet } from '../DanmakuOverlay'
import { registerDatingOfflineDanmakuSink } from './datingOfflineDanmakuBridge'
import {
  clearDatingOfflineDmSnapshot,
  loadDatingOfflineDmSnapshot,
  saveDatingOfflineDmSnapshot,
  staggerDatingOfflineDmAfterRestore,
} from './datingOfflineDanmakuStorage'
import { isIOSWebKit } from '../../../utils/platform'
import { useEditableKeyboardLift } from '../../../hooks/useEditableKeyboardLift'
import {
  computeWeChatStyleKeyboardInset,
  measureComposerOverlapPx,
} from '../../../hooks/keyboardInset'

function randomBetweenInclusive(min: number, max: number) {
  return Math.floor(min + Math.random() * (max - min + 1))
}

type Props = {
  onBackToSelect: () => void
}

const DATING_HEART_WHISPER_KV_PREFIX = 'wechat-dating-heart-whisper-v1:'
const VN_LINE_VOICE_CACHE_KV_PREFIX = 'wechat-dating-vn-line-voice-cache-v1:'
const VN_LINE_TTS_REQ_KV_PREFIX = 'wechat-dating-vn-line-tts-req-v1:'

function datingHeartWhisperKvKey(characterId: string) {
  return `${DATING_HEART_WHISPER_KV_PREFIX}${String(characterId || '').trim()}`
}

function vnLineVoiceCacheKvKey(characterId: string) {
  return `${VN_LINE_VOICE_CACHE_KV_PREFIX}${String(characterId || '').trim()}`
}

function vnLineTtsReqKvKey(characterId: string) {
  return `${VN_LINE_TTS_REQ_KV_PREFIX}${String(characterId || '').trim()}`
}

function parseIdentityTag(tag: string): { text: string; isPainPoint: boolean } {
  const raw = String(tag || '').trim()
  if (!raw) return { text: '', isPainPoint: false }
  if (/^雷点[·:：]/.test(raw)) {
    return { text: raw.replace(/^雷点[·:：]\s*/, '').trim(), isPainPoint: true }
  }
  return { text: raw, isPainPoint: false }
}

function stripSpeechQuotes(text: string): string {
  return text.replace(/[“”"「」『』]/g, '')
}

function parseVnBubble(raw: string, defaultSpeaker: string): { text: string; speaker: string | null } {
  const firstLine = String(raw || '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .find((x) => x.length > 0) || ''
  if (!firstLine) return { text: '', speaker: null }

  const noQuotes = stripSpeechQuotes(firstLine).replace(/^[-*•\d.)\s]+/, '').trim()
  const speakerMatch = noQuotes.match(/^([^：:]{1,24}(?:（\s*你\s*）|\(\s*你\s*\))?)[：:]\s*(.+)$/su)
  if (speakerMatch) {
    let speaker = speakerMatch[1]!.trim()
    let content = speakerMatch[2]!.trim()
    if (!content) return { text: '', speaker: null }
    // 模型误把两行压成一行，例如「纪旌：祁昀澈（你）：雨小了」——界面只认第一个冒号，会把玩家对白挂到 NPC 气泡。若冒号后仍以「某某（你）：」开头，则以内层说话人为准。
    const innerYou = content.match(
      /^([^：\n]{1,24}(?:（\s*你\s*）|\(\s*你\s*\)))[：:]\s*([\s\S]+)$/u,
    )
    if (
      innerYou &&
      innerYou[1] &&
      innerYou[2] &&
      /（\s*你\s*）|\(\s*你\s*\)/u.test(innerYou[1]) &&
      innerYou[1].trim() !== speaker
    ) {
      speaker = innerYou[1].trim()
      content = innerYou[2].trim()
    }
    if (/^(旁白|叙述|系统|narrator)$/i.test(speaker)) {
      return { text: content, speaker: null }
    }
    return { text: content, speaker: speaker || defaultSpeaker }
  }

  // 未命中「姓名：内容」时一律按旁白处理，避免误显示姓名框。
  const text = noQuotes
  return { text, speaker: null }
}

function sanitizeDanglingThoughtMarker(text: string): string {
  let t = String(text || '').trim()
  if (!t) return ''
  // 避免换行拆条后出现孤立单个 *（例如句尾只剩一个 *）。
  if (t.endsWith('*') && !t.endsWith('**')) t = t.slice(0, -1).trimEnd()
  if (t.startsWith('*') && !t.startsWith('**')) t = t.slice(1).trimStart()
  return t
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 「（你）」仅用于玩家行首标签；NPC/旁白正文中误写的「玩家名（你）」去掉后缀，避免穿帮 */
function stripMisplacedYouInDialogueBody(text: string, userDisplayName: string, speaker: string | null): string {
  const u = String(userDisplayName || '').trim()
  if (!u) return text
  const sp = String(speaker || '').trim()
  const norm = (x: string) => x.replace(/\s+/g, '')
  const isPlayerSpeaker =
    !!sp &&
    (/（\s*你\s*）|\(\s*你\s*\)/u.test(sp) || norm(sp) === norm(u) || norm(sp) === norm(`${u}（你）`))
  if (isPlayerSpeaker) return text
  try {
    const re = new RegExp(`${escapeRegExp(u)}（\\s*你\\s*）`, 'g')
    return String(text || '').replace(re, u)
  } catch {
    return text
  }
}

function extractVnFlashbackCue(rawLine: string): { kind: 'start' | 'end' | null; rest: string } {
  const t = String(rawLine || '').trim()
  if (!t) return { kind: null, rest: '' }
  const startMatch = t.match(/^【\s*(?:插叙|闪回|回忆|插叙闪回)(?:\s*开始)?\s*】\s*(.*)$/u)
  if (startMatch) return { kind: 'start', rest: String(startMatch[1] || '').trim() }
  const endMatch = t.match(/^【\s*(?:插叙|闪回|回忆|插叙闪回)\s*结束\s*】\s*(.*)$/u)
  if (endMatch) return { kind: 'end', rest: String(endMatch[1] || '').trim() }
  const normalMatch = t.match(/^【\s*(?:正常剧情|主线剧情|现实线)\s*】\s*(.*)$/u)
  if (normalMatch) return { kind: 'end', rest: String(normalMatch[1] || '').trim() }
  return { kind: null, rest: t }
}

function extractVnBackgroundCueName(rawLine: string): { backgroundName: string | null; rest: string } {
  const t = String(rawLine || '').trim()
  if (!t) return { backgroundName: null, rest: '' }
  const m1 = t.match(/^【\s*背景\s*】\s*(.+)$/u)
  if (m1?.[1]) return { backgroundName: String(m1[1] || '').trim(), rest: '' }
  const m2 = t.match(/^背景[：:]\s*(.+)$/u)
  if (m2?.[1]) return { backgroundName: String(m2[1] || '').trim(), rest: '' }
  const viaParser = extractVnBackgroundCue(t)
  if (viaParser.backgroundName) {
    return { backgroundName: viaParser.backgroundName, rest: String(viaParser.cleanedText || '').trim() }
  }
  return { backgroundName: null, rest: t }
}

function stripInnerThoughtDecorators(text: string): string {
  let t = String(text || '').trim()
  if (!t) return ''
  t = t.replace(/^(?:\(|（|\[|【)?\s*(?:内心|心声|OS|os)\s*(?:\)|）|\]|】)?[：:]\s*/u, '')
  const ellipsisWrap = t.match(/^(?:……|…|\.\.\.)([\s\S]+?)(?:……|…|\.\.\.)$/u)
  if (ellipsisWrap?.[1]) t = ellipsisWrap[1].trim()
  const wrapMatch = t.match(/^\*{1,2}([\s\S]+)\*{1,2}$/u)
  if (wrapMatch?.[1]) t = wrapMatch[1].trim()
  return t
}

type SplitTaggedVnLineResult =
  | { mode: 'tagged-narration'; body: string }
  | { mode: 'tagged-inner'; body: string; innerSpeaker: string | null }
  | { mode: 'tagged-dialogue'; body: string }
  | { mode: 'legacy'; body: string }

/**
 * 行首标签为唯一气泡类型来源（与提示词一致）；不做正文语义推断。
 * 无标签行：若符合「姓名：」语法则视为**兼容旧稿的对白**，否则整行视为旁白。
 * 【内心｜姓名】先于 【内心】 匹配，用于姓名条与剧情日志展示「谁的内心」。
 */
function splitTaggedVnLine(raw: string): SplitTaggedVnLineResult {
  const t = String(raw || '').trim()
  if (!t) return { mode: 'legacy', body: '' }
  const nar = t.match(/^【\s*旁白\s*】\s*(.*)$/su)
  if (nar) return { mode: 'tagged-narration', body: String(nar[1] || '').trim() }
  const innNamed = t.match(/^【\s*(?:内心|心声|OS|os)\s*[｜|]\s*([^】]+?)\s*】\s*(.*)$/su)
  if (innNamed) {
    const innerSpeaker = String(innNamed[1] || '').trim()
    return {
      mode: 'tagged-inner',
      body: String(innNamed[2] || '').trim(),
      innerSpeaker: innerSpeaker.length ? innerSpeaker : null,
    }
  }
  const inn = t.match(/^【\s*(?:内心|心声|OS|os)\s*】\s*(.*)$/su)
  if (inn) return { mode: 'tagged-inner', body: String(inn[1] || '').trim(), innerSpeaker: null }
  const dia = t.match(/^【\s*对白\s*】\s*(.*)$/su)
  if (dia) return { mode: 'tagged-dialogue', body: String(dia[1] || '').trim() }
  return { mode: 'legacy', body: t }
}

type VnSplitBubble = {
  text: string
  speaker: string | null
  isInnerThought: boolean
  /** 可同步翻译的角色对白（非旁白/内心） */
  isSpokenDialogue: boolean
  bgmCueName: string | null
  backgroundCueName: string | null
  isFlashback: boolean
  shouldShake: boolean
  /** 本条对应立绘情绪键（内置或自定义 id/名）；旁白可为空（沿用上场） */
  spriteEmotion: SpriteEmotionKey | null
  /** 衣柜套装名；旁白可为空（沿用上场，禁止无故跳变） */
  spriteOutfitName: string | null
}

/**
 * VN 气泡少字多句：旁白/对白目标约 18～26 字；内心 OS 略放宽（约 40～52），仍须塞进单框可见区。
 * 只在 。！？ 与 ，、； 等完整句读处断开；禁止在字/词中间硬切（避免「1-7 在 3 中间断」）。
 */
const VN_PROSE_BUBBLE_SOFT_MAX = 26
/** 内心 OS 单条常 ≥40 字：软上限略高，约两行，避免一长段 OS 塞进单框被截断 */
const VN_INNER_OS_BUBBLE_SOFT_MAX = 52
/** 单逗号分句仍超长时允许略放宽，仍不硬切字中 */
const VN_PROSE_BUBBLE_HARD_CAP = 40

function vnProseGraphemeLen(s: string): number {
  return Array.from(String(s || '')).length
}

/** 句末收尾引号/括号：拆句后若单独成段，须粘回上一句（否则会出现只剩 「”」 的气泡） */
const VN_CLOSING_PUNCT_ONLY_RE = /^[”’"」』】）)\]]+$/u

/** 把「。” / ！”」等收尾符粘在句号后一起切，避免 `。` 后孤儿引号 */
function splitVnSentencesKeepingClosers(text: string): string[] {
  const raw = String(text || '')
  if (!raw) return []
  // 先把「。\n”」这类换行收尾引号贴回句末，再按句读切
  const glued = raw.replace(/([。！？!?…])\s*\n+\s*([”’"」』】）)\]]+)/gu, '$1$2')
  const parts = glued
    .split(/(?<=[。！？!?…][”’"」』】）)\]]*)/u)
    .map((x) => x.trim())
    .filter(Boolean)
  return glueVnOrphanClosers(parts)
}

/** 将仅含收尾引号/括号的碎片并回前一段 */
function glueVnOrphanClosers(parts: string[]): string[] {
  const out: string[] = []
  for (const p of parts) {
    const t = String(p || '').trim()
    if (!t) continue
    if (VN_CLOSING_PUNCT_ONLY_RE.test(t) && out.length) {
      out[out.length - 1] = `${out[out.length - 1]}${t}`
      continue
    }
    out.push(t)
  }
  return out
}

/** 将旁白/对白/内心正文拆成多条短气泡：句号优先 → 逗号 → 整段保留（不字中硬切） */
function splitVnProseBodyIntoBubbleChunks(body: string, softMax = VN_PROSE_BUBBLE_SOFT_MAX): string[] {
  const raw = String(body || '').trim()
  if (!raw) return []
  const SOFT = Math.max(12, softMax)
  if (vnProseGraphemeLen(raw) <= SOFT) return [raw]

  const segs = (() => {
    const sentences = splitVnSentencesKeepingClosers(raw)
    return sentences.length ? sentences : [raw]
  })()

  const packOversizedSegment = (text: string): string[] => {
    if (vnProseGraphemeLen(text) <= SOFT) return [text]
    const commaParts = glueVnOrphanClosers(
      text.split(/(?<=[，、,；;：:])/u).map((x) => x.trim()).filter(Boolean),
    )
    if (commaParts.length <= 1) {
      // 无句读可切：整段保留，避免字中截断（对话框用滚动/限高兜底）
      return [text]
    }
    const packed: string[] = []
    let buf = ''
    const flush = () => {
      const t = buf.trim()
      if (t) packed.push(t)
      buf = ''
    }
    for (const p of commaParts) {
      const next = buf ? buf + p : p
      if (vnProseGraphemeLen(next) <= SOFT) {
        buf = next
      } else if (!buf) {
        // 单段逗号分句本身已超 soft：若未超 hard cap 整段保留，否则仍整段（绝不字中切）
        packed.push(p)
        buf = ''
      } else {
        flush()
        if (vnProseGraphemeLen(p) <= SOFT) buf = p
        else {
          packed.push(p)
          buf = ''
        }
      }
    }
    flush()
    // 若拼完仍有一条巨长且无内部分隔，保持原样
    return glueVnOrphanClosers(packed.length ? packed : [text])
  }

  const chunks: string[] = []
  let buf = ''
  const flushBuf = () => {
    const t = buf.trim()
    if (t) chunks.push(t)
    buf = ''
  }

  for (const seg of segs) {
    if (vnProseGraphemeLen(seg) <= SOFT) {
      const merged = buf ? buf + seg : seg
      if (vnProseGraphemeLen(merged) <= SOFT) buf = merged
      else {
        flushBuf()
        buf = seg
      }
    } else {
      flushBuf()
      chunks.push(...packOversizedSegment(seg))
    }
  }
  flushBuf()
  // 极端：单句无句读且超 hard cap 仍保持完整一句，不拆字
  return glueVnOrphanClosers(chunks.length ? chunks : [raw]).map((c) => {
    if (vnProseGraphemeLen(c) <= VN_PROSE_BUBBLE_HARD_CAP) return c
    return c
  })
}

/**
 * 模型一行一条气泡；旁白/对白/内心过长时按句读拆成多条短气泡（句完整，不字中断）。
 * 【内心】与旁白/对白一样拆条，避免长 OS 塞进单框被截断。
 */
function splitVnContentToBubbles(
  raw: string,
  defaultSpeaker: string,
  userDisplayName?: string,
): { bubbles: VnSplitBubble[]; rainDirective: boolean | null } {
  const source = String(raw || '').trim()
  if (!source) return { bubbles: [], rainDirective: null }
  const lines = source
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const blocks = lines.length ? lines : [source]
  const out: VnSplitBubble[] = []
  let pendingBgmCue: string | null = null
  let pendingBgCue: string | null = null
  let flashbackMode = false
  let rainDirective: boolean | null = null
  let pendingShakeNext = false
  let pendingSpriteEmotion: SpriteEmotionKey | null = null
  /** 粘性服装：只在【立绘服装】时变更，禁止句间无故跳装 */
  let pendingSpriteOutfitName: string | null = null
  const wardrobeCache = getVnSpriteConfigCache()
  const allOutfitNames: string[] = []
  const allCustomEmotions = [] as ReturnType<typeof listCustomEmotionsForChar>
  for (const cid of Object.keys(wardrobeCache)) {
    for (const n of listOutfitNamesForChar(cid)) {
      if (!allOutfitNames.includes(n)) allOutfitNames.push(n)
    }
    for (const c of listCustomEmotionsForChar(cid)) {
      if (!allCustomEmotions.some((x) => x.id === c.id)) allCustomEmotions.push(c)
    }
  }
  for (const block of blocks) {
    const flashbackCue = extractVnFlashbackCue(block)
    if (flashbackCue.kind === 'start') {
      flashbackMode = true
    }
    if (flashbackCue.kind === 'end') {
      flashbackMode = false
    }
    const coreLine = flashbackCue.rest.trim()
    if (!coreLine) continue
    // 英文场记 / 规划句不当气泡（即使提到【对白】标签名）
    if (looksLikeMetaReasoningLeak(coreLine)) continue
    if (isVnSpriteLookControlLine(coreLine)) {
      let look = extractVnSpriteLookCue(coreLine)
      // 【立绘】单 token：结合衣柜名 / 自定义表情消歧
      if (look?.outfitName && !look.emotionToken) {
        const only = look.outfitName
        const dis = disambiguateLookToken(only, allOutfitNames, allCustomEmotions)
        look = { outfitName: dis.outfitName, emotionToken: dis.emotionToken }
      }
      if (look?.outfitName) pendingSpriteOutfitName = look.outfitName
      if (look?.emotionToken) {
        pendingSpriteEmotion = resolveSpriteEmotionKey(look.emotionToken, allCustomEmotions)
      }
      continue
    }
    const rainM = coreLine.match(/^【\s*VN雨\s*】\s*(.+)\s*$/u)
    if (rainM) {
      const v = String(rainM[1] || '').trim().toLowerCase()
      if (['开', '开启', 'on', 'true', '1', 'yes'].includes(v)) rainDirective = true
      else if (['关', '关闭', 'off', 'false', '0', 'no'].includes(v)) rainDirective = false
      continue
    }
    if (/^【\s*VN抖\s*】\s*$/u.test(coreLine)) {
      pendingShakeNext = true
      continue
    }
    const bgmCueName = extractVnBgmCueName(coreLine)
    if (bgmCueName) {
      pendingBgmCue = bgmCueName
      continue
    }
    const bgCue = extractVnBackgroundCueName(coreLine)
    if (bgCue.backgroundName) pendingBgCue = bgCue.backgroundName
    const lineForBubble = String(bgCue.rest || '').trim()
    if (!lineForBubble) continue
    const tagged = splitTaggedVnLine(lineForBubble)
    let speaker: string | null = null
    let isInnerThoughtLine = false
    let isSpokenDialogue = false
    let clean = ''
    if (tagged.mode === 'tagged-narration') {
      clean = sanitizeDanglingThoughtMarker(String(tagged.body || '').replace(/\*\*/g, ''))
      if (userDisplayName?.trim()) {
        clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), null)
      }
    } else if (tagged.mode === 'tagged-inner') {
      isInnerThoughtLine = true
      speaker = tagged.innerSpeaker?.trim() ? tagged.innerSpeaker.trim() : null
      const stripped = stripInnerThoughtDecorators(tagged.body)
      clean = sanitizeDanglingThoughtMarker(String(stripped || '').replace(/\*\*/g, ''))
      if (userDisplayName?.trim()) {
        clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), speaker)
      }
    } else if (tagged.mode === 'tagged-dialogue') {
      // 模型偶发单独一行「【对白】」无姓名：内容；若走 legacy 会把整行当旁白，日志里露出标签。
      if (!String(tagged.body || '').trim()) continue
      const parsed = parseVnBubble(tagged.body, defaultSpeaker)
      if (!parsed.text) continue
      speaker = String(parsed.speaker || '').trim() || null
      isSpokenDialogue = true
      clean = sanitizeDanglingThoughtMarker(String(parsed.text || '').replace(/\*\*/g, ''))
      if (userDisplayName?.trim()) {
        clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), speaker)
      }
    } else {
      const parsed = parseVnBubble(lineForBubble, defaultSpeaker)
      if (parsed.speaker && parsed.text) {
        speaker = String(parsed.speaker || '').trim() || null
        isSpokenDialogue = true
        clean = sanitizeDanglingThoughtMarker(String(parsed.text || '').replace(/\*\*/g, ''))
        if (userDisplayName?.trim()) {
          clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), speaker)
        }
      } else {
        clean = sanitizeDanglingThoughtMarker(String(parsed.text || lineForBubble || '').replace(/\*\*/g, ''))
        if (userDisplayName?.trim()) {
          clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), null)
        }
      }
    }
    if (!clean) continue

    // 旁白 / 对白 / 内心：少字多句、只在句读处拆（内心软上限略宽）
    const shouldChunkProse =
      isInnerThoughtLine ||
      isSpokenDialogue ||
      tagged.mode === 'tagged-narration' ||
      tagged.mode === 'tagged-dialogue' ||
      (tagged.mode === 'legacy' && !speaker)
    const textChunks = shouldChunkProse
      ? splitVnProseBodyIntoBubbleChunks(
          clean,
          isInnerThoughtLine ? VN_INNER_OS_BUBBLE_SOFT_MAX : VN_PROSE_BUBBLE_SOFT_MAX,
        )
      : [clean]

    textChunks.forEach((chunk, chunkIdx) => {
      const t = chunk.trim()
      if (!t) return
      // 兜底：万一仍拆出单独收尾引号，粘到上一条同说话人气泡，避免「掉格式」空框只剩 ”
      if (VN_CLOSING_PUNCT_ONLY_RE.test(t) && out.length) {
        const prev = out[out.length - 1]!
        prev.text = `${prev.text}${t}`
        return
      }
      // 有说话人时挂上当前粘性服装+情绪；旁白不改装，只可能沿用情绪标记
      const hasSpeaker = !!(speaker || isSpokenDialogue || isInnerThoughtLine)
      const spriteEmotion = hasSpeaker ? pendingSpriteEmotion || 'calm' : pendingSpriteEmotion
      const spriteOutfitName = hasSpeaker ? pendingSpriteOutfitName : null
      out.push({
        text: t,
        speaker,
        isInnerThought: isInnerThoughtLine,
        isSpokenDialogue: isSpokenDialogue && !isInnerThoughtLine,
        bgmCueName: chunkIdx === 0 ? pendingBgmCue : null,
        backgroundCueName: chunkIdx === 0 ? pendingBgCue : null,
        isFlashback: flashbackMode,
        shouldShake: chunkIdx === 0 ? pendingShakeNext : false,
        spriteEmotion,
        spriteOutfitName,
      })
    })
    pendingShakeNext = false
    pendingBgmCue = null
    pendingBgCue = null
  }
  return { bubbles: out, rainDirective }
}

/** 流式末行：纯控制/隐藏行 / 英文场记不进对话框 */
function isVnStreamNonBubbleLine(line: string): boolean {
  const t = String(line || '').trim()
  if (!t) return true
  if (/^【\s*背景\s*】/u.test(t)) return true
  if (/^背景[：:]/u.test(t)) return true
  if (extractVnBgmCueName(t)) return true
  if (/^【\s*VN雨\s*】/u.test(t)) return true
  if (/^【\s*VN抖\s*】\s*$/u.test(t)) return true
  if (/^【\s*VN语音参数/u.test(t)) return true
  if (isVnSpriteLookControlLine(t)) return true
  if (/^【\s*(?:插叙|闪回|回忆|插叙闪回)(?:\s*开始)?\s*】\s*$/u.test(t)) return true
  if (/^【\s*(?:插叙|闪回|回忆|插叙闪回)\s*结束\s*】\s*$/u.test(t)) return true
  if (/^【\s*(?:正常剧情|主线剧情|现实线)\s*】\s*$/u.test(t)) return true
  if (looksLikeMetaReasoningLeak(t)) return true
  return false
}

/**
 * 流式未换行末行 → 生长中气泡；标签未闭合或纯控制行返回 null。
 */
function parseVnGrowingLine(
  rawLine: string,
  defaultSpeaker: string,
  userDisplayName?: string,
): VnSplitBubble | null {
  let core = String(rawLine || '')
  if (!core.trim()) return null
  const trimmedStart = core.trimStart()
  if (/^【/.test(trimmedStart) && !trimmedStart.includes('】')) return null

  const flashbackCue = extractVnFlashbackCue(core.trim())
  const inFlashback = flashbackCue.kind === 'start'
  if (flashbackCue.kind) {
    core = flashbackCue.rest
    if (!core.trim()) return null
  }
  if (isVnStreamNonBubbleLine(core.trim())) return null

  const bgCue = extractVnBackgroundCueName(core.trim())
  if (bgCue.backgroundName && !String(bgCue.rest || '').trim()) return null
  const lineForBubble = String(bgCue.rest || core).trim()
  if (!lineForBubble) return null
  if (/^【/.test(lineForBubble) && !lineForBubble.includes('】')) return null

  const tagged = splitTaggedVnLine(lineForBubble)
  let speaker: string | null = null
  let isInnerThoughtLine = false
  let isSpokenDialogue = false
  let clean = ''

  if (tagged.mode === 'tagged-narration') {
    clean = sanitizeDanglingThoughtMarker(String(tagged.body || '').replace(/\*\*/g, ''))
    if (userDisplayName?.trim()) {
      clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), null)
    }
  } else if (tagged.mode === 'tagged-inner') {
    isInnerThoughtLine = true
    speaker = tagged.innerSpeaker?.trim() ? tagged.innerSpeaker.trim() : null
    const stripped = stripInnerThoughtDecorators(tagged.body)
    clean = sanitizeDanglingThoughtMarker(String(stripped || '').replace(/\*\*/g, ''))
    if (userDisplayName?.trim()) {
      clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), speaker)
    }
  } else if (tagged.mode === 'tagged-dialogue') {
    if (!String(tagged.body || '').trim()) {
      // 「【对白】」已出、正文还在流：先占位空气泡，避免对话框空白闪回旧句
      return {
        text: '',
        speaker: null,
        isInnerThought: false,
        isSpokenDialogue: true,
        bgmCueName: null,
        backgroundCueName: null,
        isFlashback: inFlashback,
        shouldShake: false,
        spriteEmotion: 'calm',
        spriteOutfitName: null,
      }
    }
    const parsed = parseVnBubble(tagged.body, defaultSpeaker)
    speaker = String(parsed.speaker || '').trim() || null
    isSpokenDialogue = true
    clean = sanitizeDanglingThoughtMarker(String(parsed.text || tagged.body || '').replace(/\*\*/g, ''))
    if (userDisplayName?.trim()) {
      clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), speaker)
    }
  } else {
    const parsed = parseVnBubble(lineForBubble, defaultSpeaker)
    if (parsed.speaker && parsed.text) {
      speaker = String(parsed.speaker || '').trim() || null
      isSpokenDialogue = true
      clean = sanitizeDanglingThoughtMarker(String(parsed.text || '').replace(/\*\*/g, ''))
      if (userDisplayName?.trim()) {
        clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), speaker)
      }
    } else if (parsed.speaker && !parsed.text) {
      // 「姓名：」已出、台词还在流
      return {
        text: '',
        speaker: String(parsed.speaker || '').trim() || defaultSpeaker,
        isInnerThought: false,
        isSpokenDialogue: true,
        bgmCueName: null,
        backgroundCueName: null,
        isFlashback: inFlashback,
        shouldShake: false,
        spriteEmotion: 'calm',
        spriteOutfitName: null,
      }
    } else {
      clean = sanitizeDanglingThoughtMarker(String(parsed.text || lineForBubble || '').replace(/\*\*/g, ''))
      if (userDisplayName?.trim()) {
        clean = stripMisplacedYouInDialogueBody(clean, userDisplayName.trim(), null)
      }
    }
  }

  // 标签已识别但正文尚空：仍展示名条/旁白框，字随后续 token 长出
  if (!clean && tagged.mode === 'legacy' && !speaker) return null

  return {
    text: clean,
    speaker,
    isInnerThought: isInnerThoughtLine,
    isSpokenDialogue: isSpokenDialogue && !isInnerThoughtLine,
    bgmCueName: null,
    backgroundCueName: null,
    isFlashback: inFlashback,
    shouldShake: false,
    spriteEmotion: speaker || isSpokenDialogue || isInnerThoughtLine ? 'calm' : null,
    spriteOutfitName: null,
  }
}

/**
 * 流式：完整行走正式拆条；末行未换行作生长中气泡。
 * 非流式：等同 splitVnContentToBubbles。
 */
function buildVnBubblesFromStreamSource(
  source: string,
  defaultSpeaker: string,
  userDisplayName: string | undefined,
  streaming: boolean,
): { bubbles: VnSplitBubble[]; streamGrowing: boolean; rainDirective: boolean | null } {
  const raw = String(source || '')
  if (!raw.trim()) return { bubbles: [], streamGrowing: false, rainDirective: null }
  if (!streaming) {
    const pack = splitVnContentToBubbles(raw, defaultSpeaker, userDisplayName)
    return { bubbles: pack.bubbles, streamGrowing: false, rainDirective: pack.rainDirective }
  }
  const lines = raw.split(/\r?\n/)
  const incomplete = lines.length ? (lines[lines.length - 1] ?? '') : ''
  const completeText = lines.length > 1 ? lines.slice(0, -1).join('\n') : ''
  const pack = splitVnContentToBubbles(completeText, defaultSpeaker, userDisplayName)
  const growing = parseVnGrowingLine(incomplete, defaultSpeaker, userDisplayName)
  if (growing) {
    // 流式末行已写出完整句读时，先拆出前段气泡，仅保留末段继续生长，避免长内心单框溢出
    const softMax = growing.isInnerThought ? VN_INNER_OS_BUBBLE_SOFT_MAX : VN_PROSE_BUBBLE_SOFT_MAX
    const growingChunks =
      growing.text.trim().length > softMax
        ? splitVnProseBodyIntoBubbleChunks(growing.text, softMax)
        : [growing.text]
    if (growingChunks.length > 1) {
      const sealed = growingChunks.slice(0, -1).map((chunk) => ({
        ...growing,
        text: chunk,
        bgmCueName: null as string | null,
        backgroundCueName: null as string | null,
        shouldShake: false,
      }))
      const tail = {
        ...growing,
        text: growingChunks[growingChunks.length - 1] || growing.text,
      }
      return {
        bubbles: [...pack.bubbles, ...sealed, tail],
        streamGrowing: true,
        rainDirective: pack.rainDirective,
      }
    }
    return {
      bubbles: [...pack.bubbles, growing],
      streamGrowing: true,
      rainDirective: pack.rainDirective,
    }
  }
  return {
    bubbles: pack.bubbles,
    streamGrowing: incomplete.trim().length > 0,
    rainDirective: pack.rainDirective,
  }
}

function vnProgressLsKey(characterId: string): string {
  return `wechat-dating-vn-progress:${String(characterId || '').trim()}`
}
const VN_PROGRESS_GLOBAL_KEY = 'wechat-dating-vn-progress:global'

function buildVnAiProgressSignature(rawAiContent: string): string {
  return splitDatingAssistantOutput(String(rawAiContent || '')).content.trim().slice(0, 140)
}

type VnLogEntryKind = 'dialogue' | 'narration' | 'innerThought'
type VnLogEntry = {
  id: string
  kind: VnLogEntryKind
  name: string | null
  text: string
  isUser?: boolean
  speakerId?: string | null
  voiceCacheKey?: string
  order?: number
}

function VnLogItemRenderer({
  item,
  canPlayVoice = false,
  playing = false,
  generating = false,
  onPlayVoice,
}: {
  item: VnLogEntry
  canPlayVoice?: boolean
  playing?: boolean
  generating?: boolean
  onPlayVoice?: () => void
}) {
  if (item.kind === 'narration') {
    return (
      <div
        className="px-8 py-1.5 text-center text-[13px] font-light leading-relaxed text-gray-500"
        style={{ fontFamily: 'var(--dating-font-narrative)' }}
      >
        {item.text}
      </div>
    )
  }
  if (item.kind === 'innerThought') {
    return (
      <div className="rounded-xl border border-[#E8DDC8]/65 bg-white/70 px-4 py-3">
        <p className="mb-1 text-[11px] tracking-[0.12em] text-[#8B7B62]/80">
          [{item.name || '未署名'}] 的内心
        </p>
        <p
          className="font-serif italic leading-relaxed text-[#C5A880]"
          style={{
            fontFamily: 'var(--dating-font-inner-os)',
            fontSize: 'var(--dating-font-size, 15px)',
          }}
        >
          “{item.text}”
        </p>
      </div>
    )
  }
  return (
    <div
      className="rounded-xl border px-4 py-3"
      style={
        item.isUser
          ? {
              borderColor: '#B9C9E6',
              background: '#EDF4FF',
            }
          : {
              borderColor: '#E7EAEE',
              background: '#FFFFFF',
            }
      }
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <p
          className="text-xs font-semibold tracking-[0.04em]"
          style={{ color: item.isUser ? '#2F5F9A' : '#1C1C1E' }}
        >
          {item.name || '未署名'}
        </p>
        {canPlayVoice ? (
          <button
            type="button"
            onClick={onPlayVoice}
            className="inline-flex items-center justify-center rounded-full border border-[#E2E8F0] bg-white p-1 text-[#4B5563] transition hover:bg-[#F8FAFC]"
            title="播放对白语音"
            aria-label="播放对白语音"
          >
            {generating ? (
              <Loader2 className="size-3.5 animate-spin" strokeWidth={1.8} />
            ) : playing ? (
              <Pause className="size-3.5" strokeWidth={1.8} />
            ) : (
              <Play className="size-3.5" strokeWidth={1.8} />
            )}
          </button>
        ) : null}
      </div>
      <p
        className="leading-relaxed text-[#2B313B]"
        style={{
          fontFamily: 'var(--dating-font-dialogue)',
          fontSize: 'var(--dating-font-size, 15px)',
        }}
      >
        {item.text}
      </p>
    </div>
  )
}

export function DatingStoryPage(props: Props) {
  return (
    <VNStoreProvider>
      <DatingStoryPageInner {...props} />
    </VNStoreProvider>
  )
}

export default DatingStoryPage
function DatingStoryPageInner({ onBackToSelect }: Props) {
  const VN_BG_FALLBACK =
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80'
  const apiConfig = useCurrentApiConfig('chatCard')
  const {
    currentCharacter,
    currentArchive,
    characters,
    loading,
    setCurrentCharacterId,
    updateCharacter,
    setMode,
    setBranchEnabled,
    setOfflineDanmakuEnabled,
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
    setDatingLengthTargetChars,
    setDatingMaxContextTokens,
    setDatingPlotContextInjectMode,
    setDatingPlotSummaryInjectRounds,
    patchPlotImageSettings,
    patchDatingLanguageSettings,
    patchDatingPlotFontSettings,
    setConsolePromptsEnabled,
    setCommentModeEnabled,
    setPlotArtifactVisualEnabled,
    setPlotArtifactVisualPresetId,
    patchStoryAppearance,
    sendPlayerInput,
    stageBranchChoice,
    branchesLoading,
    resetCurrentArchive,
    regeneratingPlotId,
    updatePlotItem,
    updatePlotStoryTime,
    generatePlotDimension,
    persistPlotDimensionLengthTarget,
    persistIfOutputFormat,
    persistIfInjectOptions,
    setPlotVersionIndex,
    deletePlotItem,
    saveEditedPlotBody,
    regenerateAiPlot,
    stopPlotGeneration,
    vnRollbackLastRound,
  } = useDating()
  const [input, setInput] = useState('')
  const vnCustomInputRef = useRef<HTMLTextAreaElement | null>(null)
  const [iosKeyboardPad, setIosKeyboardPad] = useState(0)
  const [viewportOffsetTop, setViewportOffsetTop] = useState(0)
  const iosKeyboardBaselineRef = useRef(0)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const composerRef = useRef<HTMLDivElement | null>(null)
  const androidKeyboardInsetPx = useEditableKeyboardLift(composerRef, inputRef)
  const keyboardInsetPx = isIOSWebKit()
    ? iosKeyboardPad
    : Math.max(androidKeyboardInsetPx.liftPx, androidKeyboardInsetPx.padPx)
  const keyboardPadPx = isIOSWebKit()
    ? iosKeyboardPad
    : Math.max(androidKeyboardInsetPx.padPx, androidKeyboardInsetPx.liftPx)
  const [menuOpen, setMenuOpen] = useState(false)
  const [portraitSetupOpen, setPortraitSetupOpen] = useState(false)
  const [bgmConfigOpen, setBgmConfigOpen] = useState(false)
  const [, setSwitchOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [perspective, setPerspective] = useState<NarrativePerspective>('second')
  const [lengthTargetChars, setLengthTargetChars] = useState('500')
  const maxContextTokens = clampDatingMaxContextTokens(
    currentArchive.datingMaxContextTokens ?? DATING_AI_DEFAULT_CONTEXT_TOKENS,
  )
  const setMaxContextTokens = useCallback(
    (tokens: number) => {
      setDatingMaxContextTokens(clampDatingMaxContextTokens(tokens))
    },
    [setDatingMaxContextTokens],
  )
  const plotContextInjectMode = normalizeDatingPlotContextInjectMode(
    currentArchive.datingPlotContextInjectMode,
  )
  const plotSummaryInjectRounds = clampDatingPlotSummaryInjectRounds(
    Number(
      currentArchive.datingPlotSummaryInjectRounds ?? DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT,
    ),
  )
  const setPlotContextInjectMode = useCallback(
    (mode: Parameters<typeof setDatingPlotContextInjectMode>[0]) => {
      setDatingPlotContextInjectMode(mode)
    },
    [setDatingPlotContextInjectMode],
  )
  const setPlotSummaryInjectRounds = useCallback(
    (rounds: number) => {
      setDatingPlotSummaryInjectRounds(clampDatingPlotSummaryInjectRounds(rounds))
    },
    [setDatingPlotSummaryInjectRounds],
  )

  const plotPace = useMemo(
    () => normalizeDatingPlotPaceSettings(currentArchive.plotPace),
    [currentArchive.plotPace],
  )

  const plotsForStoryFeed = currentArchive.plots

  useEffect(() => {
    const v = currentArchive.datingLengthTargetChars
    if (typeof v === 'number' && Number.isFinite(v)) {
      const c = clampDatingLengthTargetChars(v)
      setLengthTargetChars(String(c))
    } else {
      setLengthTargetChars('500')
    }
  }, [currentCharacter.id])

  /** 可传入刚改的字数；勿在 setLengthTargetChars 之后立刻无参调用（会读到闭包旧值并盖回 500） */
  const blurPersistLengthTarget = useCallback(
    (override?: string | number) => {
      const raw = override !== undefined ? Number(override) : Number(lengthTargetChars)
      const clamped = clampDatingLengthTargetChars(Number.isFinite(raw) ? raw : 500)
      setLengthTargetChars(String(clamped))
      setDatingLengthTargetChars(clamped)
    },
    [lengthTargetChars, setDatingLengthTargetChars],
  )
  const godLocksNoInterrupt = currentArchive.godPerspective
  const autoUserReaction = !!currentArchive.autoUserReaction
  const thinkingChainEnabled = currentArchive.thinkingChainEnabled !== false
  /** 展示用：实际请求流式只跟 API 设置，不再用场控默认开 */
  const plotSseEnabled = apiConfig?.streamEnabled === true
  const plotImageGenEnabled = !!currentArchive.plotImageGenEnabled
  const plotImageCountNode = useMemo(() => {
    const range = parseDatingPlotImageCountRange(
      currentArchive.plotImageCountMin,
      currentArchive.plotImageCountMax,
    )
    if (range.min === range.max) {
      return (
        <>
          <DatingNum>{range.min}</DatingNum>
          {' 张'}
        </>
      )
    }
    return (
      <>
        <DatingNum>{range.min}</DatingNum>
        ～
        <DatingNum>{range.max}</DatingNum>
        {' 张'}
      </>
    )
  }, [currentArchive.plotImageCountMin, currentArchive.plotImageCountMax])
  const [playerIdentityIdForRefs, setPlayerIdentityIdForRefs] = useState('')

  useEffect(() => {
    const cid = currentCharacter.id.trim()
    if (!cid) {
      setPlayerIdentityIdForRefs('')
      return
    }
    void (async () => {
      const ch = (await personaDb.getCharacter(cid)) as Character | null
      setPlayerIdentityIdForRefs(ch?.playerIdentityId?.trim() ?? '')
    })()
  }, [currentCharacter.id])
  const [retryBiasOpen, setRetryBiasOpen] = useState(false)
  const [retryBiasText, setRetryBiasText] = useState('')
  const [retryTargetPlotId, setRetryTargetPlotId] = useState<string | null>(null)
  const [vnRollbackConfirmOpen, setVnRollbackConfirmOpen] = useState(false)
  const [vnRegenerateConfirmOpen, setVnRegenerateConfirmOpen] = useState(false)
  const [resetArchiveConfirmOpen, setResetArchiveConfirmOpen] = useState(false)
  const [styleDrawerOpen, setStyleDrawerOpen] = useState(false)
  const [archiveWbSheetOpen, setArchiveWbSheetOpen] = useState(false)
  const [writingPresetsSheetOpen, setWritingPresetsSheetOpen] = useState(false)
  const [plotImageSettingsOpen, setPlotImageSettingsOpen] = useState(false)
  const { configured: imageGenConfigured } = useImageGenSettings()
  const [styleTuning, setStyleTuning] = useState<DatingStyleTuning>(() => ({ stylePrompt: '', referenceSnippet: '' }))

  const [heartWhisperOpen, setHeartWhisperOpen] = useState(false)
  const [heartWhisperLoading, setHeartWhisperLoading] = useState(false)
  const [heartWhisperData, setHeartWhisperData] = useState<HeartWhisper | null>(null)
  const [heartWhisperGenerateError, setHeartWhisperGenerateError] = useState<string | null>(null)
  const [heartWhisperToast, setHeartWhisperToast] = useState<string | null>(null)
  const heartWhisperToastTimerRef = useRef<number | null>(null)
  const showHeartWhisperToast = useCallback((msg: string) => {
    setHeartWhisperToast(msg)
    if (heartWhisperToastTimerRef.current != null) window.clearTimeout(heartWhisperToastTimerRef.current)
    heartWhisperToastTimerRef.current = window.setTimeout(() => setHeartWhisperToast(null), 2600)
  }, [])
  const [thinkingChainToast, setThinkingChainToast] = useState<string | null>(null)
  const thinkingChainToastTimerRef = useRef<number | null>(null)
  const showThinkingChainToast = useCallback((msg: string) => {
    setThinkingChainToast(msg)
    if (thinkingChainToastTimerRef.current != null) window.clearTimeout(thinkingChainToastTimerRef.current)
    thinkingChainToastTimerRef.current = window.setTimeout(() => setThinkingChainToast(null), 1800)
  }, [])
  const toggleThinkingChain = useCallback(() => {
    const next = !thinkingChainEnabled
    setThinkingChainEnabled(next)
    showThinkingChainToast(next ? '已开启思维链' : '已关闭思维链，将直接输出正文')
  }, [setThinkingChainEnabled, showThinkingChainToast, thinkingChainEnabled])
  useEffect(() => {
    return () => {
      if (heartWhisperToastTimerRef.current != null) window.clearTimeout(heartWhisperToastTimerRef.current)
      if (thinkingChainToastTimerRef.current != null) window.clearTimeout(thinkingChainToastTimerRef.current)
    }
  }, [])
  const [vnCustomInput, setVnCustomInput] = useState('')
  const [vnCustomInputModalOpen, setVnCustomInputModalOpen] = useState(false)
  const [directorModeHelpOpen, setDirectorModeHelpOpen] = useState(false)
  const [continueProbeOpen, setContinueProbeOpen] = useState(false)
  const [continueProbeTarget, setContinueProbeTarget] = useState<'normal' | 'vn'>('normal')
  const [composerCollapsed, setComposerCollapsed] = useState(loadDatingComposerCollapsed)
  const persistComposerCollapsed = useCallback((collapsed: boolean) => {
    setComposerCollapsed(collapsed)
    saveDatingComposerCollapsed(collapsed)
  }, [])
  const [plotFontDataUrls, setPlotFontDataUrls] = useState<Record<string, string>>({})
  /** FontFace 注册成功后递增，迫使 CSS 变量作用域刷新，避免一直停在系统黑体回退 */
  const [plotFontReadyTick, setPlotFontReadyTick] = useState(0)
  const [vnUserDisplayName, setVnUserDisplayName] = useState('用户')

  const plotFontSettings = useMemo(
    () => normalizeDatingPlotFontSettings(currentArchive.plotFonts),
    [currentArchive.plotFonts],
  )

  useEffect(() => {
    let cancelled = false
    const cid = currentCharacter.id.trim()
    if (!cid) {
      setPlotFontDataUrls({})
      return
    }
    void (async () => {
      const map = await hydrateDatingPlotFontDataUrls(cid, currentArchive.plotFonts)
      if (cancelled) return
      setPlotFontDataUrls(map)
      const ok = await ensureDatingPlotFontsLoaded(
        normalizeDatingPlotFontSettings(currentArchive.plotFonts),
        map,
      )
      if (!cancelled && ok) setPlotFontReadyTick((n) => n + 1)
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id, currentArchive.plotFonts])

  const plotFontCssVars = useMemo(
    () => buildDatingPlotFontCssVars(plotFontSettings, plotFontDataUrls) as CSSProperties,
    [plotFontSettings, plotFontDataUrls, plotFontReadyTick],
  )

  const storyAppearance = useMemo(
    () => normalizeDatingStoryAppearance(currentArchive.storyAppearance),
    [currentArchive.storyAppearance],
  )

  const languageSettingsValue = useMemo(
    () =>
      normalizeDatingLanguageSettings({
        plotOutputLanguage: currentArchive.plotOutputLanguage,
        dialogueLanguage: currentArchive.dialogueLanguage,
        innerOsLanguage: currentArchive.innerOsLanguage,
        dialogueTranslationSyncEnabled: currentArchive.dialogueTranslationSyncEnabled,
        innerOsTranslationSyncEnabled: currentArchive.innerOsTranslationSyncEnabled,
        dialogueTranslationLanguage: currentArchive.dialogueTranslationLanguage,
      }),
    [
      currentArchive.dialogueLanguage,
      currentArchive.dialogueTranslationLanguage,
      currentArchive.dialogueTranslationSyncEnabled,
      currentArchive.innerOsLanguage,
      currentArchive.innerOsTranslationSyncEnabled,
      currentArchive.plotOutputLanguage,
    ],
  )

  const jumpToPlot = useCallback((plotId: string) => {
    requestAnimationFrame(() => {
      document.getElementById(`dating-plot-${plotId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const composerPlaceholder = currentArchive.mainCharacterOffstage
    ? '输入你与 NPC/人脉的场景、对白或动作…'
    : currentArchive.directorMode
      ? '输入下一段剧情走向 / 导演指令…'
      : '输入你想说的话或动作，推进约会剧情…'

  useEffect(() => {
    let cancelled = false
    void ensureDatingPlotFontsLoaded(plotFontSettings, plotFontDataUrls).then((ok) => {
      if (!cancelled && ok) setPlotFontReadyTick((n) => n + 1)
    })
    return () => {
      cancelled = true
    }
  }, [plotFontSettings, plotFontDataUrls])
  const [vnDanmakuModelOn, setVnDanmakuModelOn] = useState(false)
  const VN_BGM_BASE_VOLUME = 0.45
  const VN_BGM_VOLUME_SCALE_LS_KEY = 'wechat-dating-vn-bgm-volume-scale'
  const VN_BGM_BALANCE_MIN = -100
  const VN_BGM_BALANCE_MAX = 100
  const toVnBgmVolumeScale = (balance: number) => 1 + balance / 100
  const toVnBgmBalance = (scale: number) => (scale - 1) * 100
  const clampVnBgmBalance = (balance: number) => Math.max(VN_BGM_BALANCE_MIN, Math.min(VN_BGM_BALANCE_MAX, balance))
  const [vnBgmVolumeScale, setVnBgmVolumeScale] = useState<number>(() => {
    try {
      const stored = localStorage.getItem(VN_BGM_VOLUME_SCALE_LS_KEY)
      // Number('')===0 会把「未存过」误判成静音；未配置时必须默认 1（持平）
      if (stored == null || String(stored).trim() === '') return 1
      const raw = Number(stored)
      if (!Number.isFinite(raw)) return 1
      return Math.max(0, Math.min(2, raw))
    } catch {
      return 1
    }
  })
  const vnBgmVolumeBalance = clampVnBgmBalance(toVnBgmBalance(vnBgmVolumeScale))
  const vnBgmVolume = Math.max(0, Math.min(1, VN_BGM_BASE_VOLUME * vnBgmVolumeScale))

  const PLOT_TAIL_LS = (id: string) => `wechat-dating-plot-tail:${id.trim()}`
  const PLOT_TAIL_DEFAULT = 24
  const [plotTailVisible, setPlotTailVisible] = useState(PLOT_TAIL_DEFAULT)
  const floorsMax = Math.min(80, Math.max(3, currentArchive.plots.length || 3))

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PLOT_TAIL_LS(currentCharacter.id))
      if (raw == null) {
        setPlotTailVisible(PLOT_TAIL_DEFAULT)
        return
      }
      const n = Number(raw)
      if (Number.isFinite(n)) setPlotTailVisible(Math.max(3, Math.min(80, Math.round(n))))
    } catch {
      setPlotTailVisible(PLOT_TAIL_DEFAULT)
    }
  }, [currentCharacter.id])

  const persistPlotTail = useCallback(
    (n: number) => {
      const v = Math.max(3, Math.min(80, Math.round(n)))
      setPlotTailVisible(v)
      try {
        localStorage.setItem(PLOT_TAIL_LS(currentCharacter.id), String(v))
      } catch {
        /* ignore */
      }
    },
    [currentCharacter.id],
  )

  const buildTranscriptFromDatingPlots = useCallback((): ChatTranscriptTurn[] => {
    const out: ChatTranscriptTurn[] = []
    for (const p of currentArchive.plots.slice(-24)) {
      const raw = String(p.content || '').trim()
      if (!raw) continue
      const text = p.type === 'ai' ? extractVnVoiceParamsBlock(splitDatingAssistantOutput(raw).content).cleanedText.trim() : raw
      if (!text) continue
      out.push({
        id: p.id,
        from: p.type === 'player' ? ('self' as const) : ('other' as const),
        text,
      })
    }
    return out
  }, [currentArchive.plots])

  const generateHeartWhisper = useCallback(async () => {
    if (heartWhisperLoading) return
    const cid = currentCharacter.id.trim()
    if (!cid) return
    setHeartWhisperGenerateError(null)
    setHeartWhisperLoading(true)
    try {
      const character = (await personaDb.getCharacter(cid)) as Character | null
      const playerIdentityId = character?.playerIdentityId?.trim() || '__none__'
      const playerIdentity =
        playerIdentityId && playerIdentityId !== '__none__'
          ? ((await personaDb.getPlayerIdentity(playerIdentityId)) as PlayerIdentity | null)
          : null
      const transcript = buildTranscriptFromDatingPlots()
      const hay = buildMemoryRelevanceHaystack(transcript.map((t) => t.text))
      const memoryNotes = (
        await formatCharacterMemoriesForPromptInjection(cid, hay, {
          apiConfig: apiConfig?.apiUrl?.trim() && apiConfig?.apiKey?.trim() ? apiConfig : null,
        })
      ).trim() || undefined
      let worldBackgroundPrompt: string | undefined
      if (character?.worldBackgroundEnabled !== false && character?.worldBackgroundId?.trim()) {
        const wbg = await personaDb.getWorldBackground(character.worldBackgroundId.trim())
        const block = formatWorldBackgroundForPrompt(wbg)
        if (block.trim()) worldBackgroundPrompt = block
      }
      const offlineDatingPlotsContext =
        character ? await loadOfflineDatingPlotsPromptBlock(cid, character?.name ?? null) : ''
      // 线下剧情模式心语：严格基于当前剧情流生成，优先参考最新一轮 AI 剧情回复。
      const wbDatingHeartIds = [cid].filter(Boolean)
      const whisper = await requestWeChatHeartWhisper({
        apiConfig,
        character,
        playerIdentity,
        playerDisplayName: playerIdentity?.wechatNickname?.trim() || '朋友',
        transcript,
        promptMode: 'persona',
        nowMs: Date.now(),
        longTermMemoryNotes: memoryNotes,
        worldBackgroundPrompt,
        offlineDatingPlotsContext: offlineDatingPlotsContext || undefined,
        chatMemberIds: wbDatingHeartIds,
        globalWechatPlate: 'offline_plot',
      })
      // 线下剧情心语独立存储，避免与聊天室心语串数据。
      await personaDb.setPhoneKv(datingHeartWhisperKvKey(cid), {
        data: whisper,
        updatedAt: Date.now(),
      })
      setHeartWhisperData(whisper)
      setHeartWhisperGenerateError(null)
      showHeartWhisperToast('心语已更新')
    } catch (err) {
      setHeartWhisperGenerateError(formatHeartWhisperGenerateError(err))
    } finally {
      setHeartWhisperLoading(false)
    }
  }, [apiConfig, buildTranscriptFromDatingPlots, currentCharacter.id, heartWhisperLoading, showHeartWhisperToast])

  const openContinueProbeSheet = useCallback((target: 'normal' | 'vn') => {
    setContinueProbeTarget(target)
    setContinueProbeOpen(true)
  }, [])

  const applyContinueProbeToInput = useCallback(
    (text: string) => {
      const t = text.trim()
      if (!t) {
        showHeartWhisperToast('内容为空')
        return
      }
      setDirectorMode(true)
      if (continueProbeTarget === 'vn') {
        setVnCustomInput(t)
        setVnCustomInputModalOpen(true)
      } else {
        persistComposerCollapsed(false)
        setInput(t)
        window.setTimeout(() => {
          inputRef.current?.focus()
          composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }, 40)
      }
      setContinueProbeOpen(false)
      showHeartWhisperToast('已填入输入框（已开导演模式）')
    },
    [continueProbeTarget, persistComposerCollapsed, setDirectorMode, showHeartWhisperToast],
  )

  useEffect(() => {
    if (!heartWhisperOpen) return
    let cancelled = false
    void (async () => {
      const raw = await personaDb.getPhoneKv(datingHeartWhisperKvKey(currentCharacter.id))
      const row =
        raw && typeof raw === 'object' && typeof (raw as any).data === 'object'
          ? ((raw as any).data as HeartWhisper)
          : null
      if (cancelled) return
      setHeartWhisperData(row ?? null)
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id, heartWhisperOpen])

  useEffect(() => {
    setStyleTuning(loadDatingStyleTuning(currentCharacter.id))
  }, [currentCharacter.id])
  useEffect(() => {
    let cancelled = false
    vnVoiceStyleCacheRef.current.clear()
    void (async () => {
      const cid = String(currentCharacter.id || '').trim()
      if (!cid) {
        if (!cancelled) setVnUserDisplayName('用户')
        return
      }
      try {
        const character = await personaDb.getCharacter(cid)
        const pid = character?.playerIdentityId?.trim()
        if (!pid) {
          if (!cancelled) setVnUserDisplayName('用户')
          return
        }
        const identity = await personaDb.getPlayerIdentity(pid)
        if (!cancelled) {
          setVnUserDisplayName(identity?.name?.trim() || identity?.wechatNickname?.trim() || '用户')
        }
      } catch {
        if (!cancelled) setVnUserDisplayName('用户')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id])
  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const raw = await personaDb.getPhoneKv(vnLineTtsReqKvKey(currentCharacter.id))
        if (cancelled) return
        if (!raw || typeof raw !== 'object') {
          vnLineTtsReqCacheRef.current = new Map()
          return
        }
        const entries = Object.entries(raw as Record<string, unknown>)
          .map(([k, v]) => [String(k || ''), v] as const)
          .filter(([k, v]) => !!k && !!v && typeof v === 'object')
          .map(([k, v]) => {
            const rec = v as Record<string, unknown>
            return [
              k,
              {
                voiceId: String(rec.voiceId || '').trim(),
                model: String(rec.model || '').trim(),
                emotion: normalizeVnEmotion(String(rec.emotion || 'calm')),
                tone: normalizeVnToneToken(String(rec.tone || 'breath')),
                ttsText: String(rec.ttsText || '').trim(),
              },
            ] as const
          })
          .filter(([, v]) => !!v.voiceId && !!v.ttsText)
        vnLineTtsReqCacheRef.current = new Map(entries)
      } catch {
        if (!cancelled) vnLineTtsReqCacheRef.current = new Map()
      }
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id])
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const cid = String(currentCharacter.id || '').trim()
      if (!cid) {
        if (!cancelled) setVnDanmakuModelOn(false)
        return
      }
      try {
        const row = await personaDb.getCharacterDanmakuSettings(cid)
        if (!cancelled) setVnDanmakuModelOn(!!row?.useMemory)
      } catch {
        if (!cancelled) setVnDanmakuModelOn(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id])
  const toggleVnDanmakuModel = useCallback(async () => {
    const cid = String(currentCharacter.id || '').trim()
    if (!cid) return
    const next = !vnDanmakuModelOn
    setVnDanmakuModelOn(next)
    try {
      await personaDb.putCharacterDanmakuSettings({ characterId: cid, useMemory: next })
    } catch {
      setVnDanmakuModelOn(!next)
    }
  }, [currentCharacter.id, vnDanmakuModelOn])
  const defaultCardStyle: DatingCardStyle = useMemo(
    () => ({
      showContent: true,
      textColor: '#262626',
      bgMode: 'solid',
      solidColor: '#ffffff',
      gradientFrom: '#ffffff',
      gradientTo: '#f5f5f4',
      gradientAngle: 135,
      imageUrl: '',
      glass: false,
      glassBlur: 18,
      bgOpacity: 1,
      tagBgMode: 'solid',
      tagSolidColor: '#111827',
      tagGradientFrom: '#111827',
      tagGradientTo: '#0f172a',
      tagGradientAngle: 135,
      tagImageUrl: '',
      tagBgOpacity: 1,
      tagTextColor: '#ffffff',
      tagRadius: 999,
    }),
    [],
  )

  const displayAvatarUrl = useMemo(
    () => resolveCharacterAvatarUrl({ avatarUrl: currentCharacter.avatarUrl }),
    [currentCharacter.avatarUrl],
  )

  const [editDraft, setEditDraft] = useState(() => ({
    avatarUrl: '',
    cardStyle: defaultCardStyle,
  }))

  useEffect(() => {
    if (!editOpen) return
    setEditDraft({
      avatarUrl: currentCharacter.avatarUrl ?? '',
      cardStyle: { ...defaultCardStyle, ...(currentCharacter.cardStyle ?? {}) },
    })
  }, [currentCharacter, editOpen])

  const onPickCardImageFile = async (file: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : ''
      if (!src) return
      setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, bgMode: 'image', imageUrl: src } }))
    }
    reader.readAsDataURL(file)
  }

  const onPickTagImageFile = async (file: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : ''
      if (!src) return
      setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagBgMode: 'image', tagImageUrl: src } }))
    }
    reader.readAsDataURL(file)
  }

  const [vnTyping, setVnTyping] = useState(false)
  const [vnSubmitting, setVnSubmitting] = useState(false)
  const [vnBubbleIndex, setVnBubbleIndex] = useState(0)
  const [vnFabPos, setVnFabPos] = useState({ x: 0, y: 80 })
  const normalScrollRef = useRef<HTMLDivElement | null>(null)
  const vnRootRef = useRef<HTMLDivElement | null>(null)
  const vnLogScrollRef = useRef<HTMLDivElement | null>(null)
  const vnProgressRestoreReadyRef = useRef(false)
  const vnPendingRestoreIndexRef = useRef<number | null>(null)
  const vnWasStreamingRef = useRef(false)
  const vnJumpStartAfterStreamRef = useRef(false)
  const vnSkipTypingFnRef = useRef<(() => void) | null>(null)
  const vnLatestAiIdRef = useRef('')
  const vnLatestAiSigRef = useRef('')
  const vnCurrentCharIdRef = useRef('')
  const vnAutoTimerRef = useRef<number | null>(null)
  const vnDragRef = useRef<{ pointerId: number; startX: number; startY: number; moved: boolean } | null>(null)
  const vnAutoAdvanceRef = useRef<() => void>(() => {})
  const {
    isAutoPlay,
    playSpeed,
    logOpen,
    toggleAutoPlay,
    cyclePlaySpeed,
    openLog,
    closeLog,
  } = useVNStore()
  const [spriteActors, setSpriteActors] = useState<Array<{ id: string; name: string; avatarUrl?: string }>>([
    { id: '__user__', name: '你' },
  ])
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const rootId = String(currentCharacter.id || '').trim()
      if (!rootId) {
        if (!cancelled) setSpriteActors([{ id: '__user__', name: '你' }])
        return
      }
      try {
        const [rootRow, npcRows] = await Promise.all([personaDb.getCharacter(rootId), personaDb.listNpcsFor(rootId)])
        if (cancelled) return
        const mainActor = {
          id: rootId,
          name: rootRow?.name?.trim() || currentCharacter.realName,
          avatarUrl: rootRow?.avatarUrl?.trim() || currentCharacter.avatarUrl,
        }
        const npcActors = (npcRows || [])
          .map((n) => ({
            id: n.id,
            name: String(n.name || '').trim() || '未命名NPC',
            avatarUrl: String(n.avatarUrl || '').trim(),
          }))
          .filter((n) => n.id && n.id !== rootId)
        const dedup = new Map<string, { id: string; name: string; avatarUrl?: string }>()
        dedup.set('__user__', { id: '__user__', name: '你' })
        dedup.set(mainActor.id, mainActor)
        for (const n of npcActors) dedup.set(n.id, n)
        setSpriteActors(Array.from(dedup.values()))
      } catch {
        if (cancelled) return
        setSpriteActors([
          { id: '__user__', name: '你' },
          { id: rootId, name: currentCharacter.realName, avatarUrl: currentCharacter.avatarUrl },
        ])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.avatarUrl, currentCharacter.id, currentCharacter.realName])
  const VN_FAB_SIZE = 44
  const VN_EDGE = 8
  const VN_MENU_W = 220
  const VN_MENU_H = 400
  /** 跳到内容最后等：该气泡索引直接铺全文，不打字 */
  const vnInstantBubbleIndexRef = useRef<number | null>(null)

  const isVn = currentArchive.modePreference === 'vn'

  const plotContentHintActive = useSyncExternalStore(
    subscribeDatingPlotContentHint,
    () => isDatingPlotContentHintActive(currentCharacter.id),
    () => false,
  )
  const plotGenBackgroundHint = plotContentHintActive && !isVn
  const offlinePlotGenBlocking = !isVn && branchesLoading
  const offlinePlotGenCaption = useMemo(() => {
    if (!offlinePlotGenBlocking) return ''
    return '正在准备分支选项…'
  }, [offlinePlotGenBlocking])

  useEffect(() => {
    if (!offlinePlotGenBlocking) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [offlinePlotGenBlocking])

  const [storyGlobalDm, setStoryGlobalDm] = useState<WeChatGlobalSettingsRow | null>(null)
  const [storyPeerDmRow, setStoryPeerDmRow] = useState<CharacterDanmakuSettingsRow | null>(null)
  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const g = await personaDb.getGlobalSettings()
        if (cancelled) return
        setStoryGlobalDm(g)
        const cid = currentCharacter.id.trim()
        if (g.danmakuScopeMode === 'character' && cid) {
          const row = await personaDb.getCharacterDanmakuSettings(cid)
          if (!cancelled) setStoryPeerDmRow(row)
        } else if (!cancelled) setStoryPeerDmRow(null)
      } catch {
        if (!cancelled) {
          setStoryGlobalDm(null)
          setStoryPeerDmRow(null)
        }
      }
    })()
    const onStorage = () => {
      void (async () => {
        try {
          const g = await personaDb.getGlobalSettings()
          setStoryGlobalDm(g)
          const cid = currentCharacter.id.trim()
          if (g.danmakuScopeMode === 'character' && cid) {
            const row = await personaDb.getCharacterDanmakuSettings(cid)
            setStoryPeerDmRow(row)
          } else setStoryPeerDmRow(null)
        } catch {
          /* ignore */
        }
      })()
    }
    window.addEventListener('wechat-storage-changed', onStorage)
    return () => {
      cancelled = true
      window.removeEventListener('wechat-storage-changed', onStorage)
    }
  }, [currentCharacter.id])

  const effectiveStoryDm = useMemo(() => {
    if (!storyGlobalDm) return null
    const pid = currentCharacter.id.trim()
    return resolveEffectiveDanmakuVisuals(storyGlobalDm, pid, storyPeerDmRow)
  }, [storyGlobalDm, currentCharacter.id, storyPeerDmRow])

  const [offlineDmBullets, setOfflineDmBullets] = useState<DanmakuOverlayBullet[]>([])
  const offlineDmBulletsRef = useRef<DanmakuOverlayBullet[]>([])
  offlineDmBulletsRef.current = offlineDmBullets
  const offlineDmLaneBusyUntilRef = useRef<number[]>([])
  const offlineDmEnqueueGenRef = useRef(0)
  const offlineDmAnchorPlotCountRef = useRef(0)

  /** 切换角色 / 重新进入约会页：从 KV 恢复「当前轮」弹幕；若期间已生成新 AI 回合则作废缓存 */
  useEffect(() => {
    offlineDmEnqueueGenRef.current += 1
    setOfflineDmBullets([])
    offlineDmLaneBusyUntilRef.current = []
    let cancelled = false
    const cid = currentCharacter.id.trim()
    if (!cid || isVn || !currentArchive.offlineDanmakuEnabled) {
      offlineDmAnchorPlotCountRef.current = 0
      return () => {
        cancelled = true
      }
    }
    void (async () => {
      try {
        const snap = await loadDatingOfflineDmSnapshot(cid, currentArchive.plots)
        if (cancelled) return
        if (!snap?.bullets.length) {
          offlineDmAnchorPlotCountRef.current = 0
          return
        }
        let parsed = snap.bullets
        try {
          const g = await personaDb.getGlobalSettings()
          const row = await personaDb.getCharacterDanmakuSettings(cid)
          const eff = resolveEffectiveDanmakuVisuals(g, cid, row)
          if (eff && !eff.skipCharacter) {
            parsed = staggerDatingOfflineDmAfterRestore(parsed, densityToTrackCount(eff.density))
          }
        } catch {
          /* 设置读失败时仍展示未错开列表 */
        }
        if (cancelled) return
        offlineDmAnchorPlotCountRef.current = snap.anchorPlotCount
        setOfflineDmBullets(parsed)
      } catch {
        if (!cancelled) offlineDmAnchorPlotCountRef.current = 0
      }
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id, currentArchive.offlineDanmakuEnabled, isVn])

  /** 有弹幕时 debounce 落库；不在 length===0 时写入，避免切页瞬间用空数组盖掉缓存 */
  useEffect(() => {
    if (isVn || !currentArchive.offlineDanmakuEnabled) return
    if (offlineDmBulletsRef.current.length === 0) return
    const cid = currentCharacter.id.trim()
    if (!cid) return
    const anchor = offlineDmAnchorPlotCountRef.current
    const t = window.setTimeout(() => {
      const snap = offlineDmBulletsRef.current.slice(-180)
      if (snap.length === 0) return
      void saveDatingOfflineDmSnapshot(cid, anchor, snap)
    }, 320)
    return () => window.clearTimeout(t)
  }, [offlineDmBullets, currentCharacter.id, currentArchive.offlineDanmakuEnabled, isVn])

  const enqueueOfflineStoryDanmakuLines = useCallback(
    async (lines: string[]) => {
      if (!lines.length || isVn || !currentArchive.offlineDanmakuEnabled) return
      const cid = currentCharacter.id.trim()
      offlineDmEnqueueGenRef.current += 1
      const gen = offlineDmEnqueueGenRef.current
      offlineDmAnchorPlotCountRef.current = currentArchive.plots.length
      setOfflineDmBullets([])
      offlineDmLaneBusyUntilRef.current = []
      if (cid) void clearDatingOfflineDmSnapshot(cid)
      let eff = effectiveStoryDm
      if (!eff) {
        try {
          const g = await personaDb.getGlobalSettings()
          const pid = currentCharacter.id.trim()
          const row = pid ? await personaDb.getCharacterDanmakuSettings(pid) : null
          eff = resolveEffectiveDanmakuVisuals(g, pid, row)
        } catch {
          return
        }
      }
      if (!eff || eff.skipCharacter) return
      const trackCount = densityToTrackCount(eff.density)
      const durationSec = eff.scrollDurationSec
      const fontPx = eff.fontSize
      const colorRgba = hexAndOpacityToRgba(eff.color, eff.opacity)
      if (offlineDmLaneBusyUntilRef.current.length !== trackCount) {
        offlineDmLaneBusyUntilRef.current = Array.from({ length: trackCount }, () => 0)
      }
      let waveAccumMs = 0
      lines.forEach((line, i) => {
        const stepMs = i === 0 ? randomBetweenInclusive(140, 520) : randomBetweenInclusive(400, 980)
        waveAccumMs += stepMs
        const scheduleDelay = waveAccumMs
        window.setTimeout(() => {
          if (gen !== offlineDmEnqueueGenRef.current) return
          const pickTrackWithGap = () => {
            const now = Date.now()
            const busy = offlineDmLaneBusyUntilRef.current
            let best = 0
            let bestWait = Number.POSITIVE_INFINITY
            for (let t = 0; t < trackCount; t += 1) {
              const wait = Math.max(0, (busy[t] ?? 0) - now)
              if (wait <= 0) return { track: t, waitMs: 0 }
              if (wait < bestWait) {
                bestWait = wait
                best = t
              }
            }
            return { track: best, waitMs: Math.max(0, bestWait) }
          }
          const place = () => {
            if (gen !== offlineDmEnqueueGenRef.current) return
            const { track, waitMs } = pickTrackWithGap()
            if (waitMs > 0) {
              window.setTimeout(place, waitMs)
              return
            }
            const id = `dm-story-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`
            const durationJitter = (Math.random() - 0.5) * 2.2
            const realDuration = Math.max(3, durationSec + durationJitter)
            const safeGapMs = Math.max(1400, realDuration * 1000 * 0.92)
            offlineDmLaneBusyUntilRef.current[track] = Date.now() + safeGapMs
            const topPct =
              eff.position === 'random'
                ? Math.min(92, Math.max(2, (track / Math.max(1, trackCount - 1)) * 72 + Math.random() * 6))
                : undefined
            setOfflineDmBullets((prev) => {
              if (gen !== offlineDmEnqueueGenRef.current) return prev
              const next: DanmakuOverlayBullet[] = [
                ...prev,
                {
                  id,
                  text: line,
                  track,
                  durationSec: realDuration,
                  startDelaySec: Math.random() * 0.35 + Math.min(i * 0.1, 1.8),
                  fontPx,
                  colorRgba,
                  style: eff.style,
                  topPct,
                },
              ]
              return next.slice(-180)
            })
          }
          place()
        }, scheduleDelay)
      })
    },
    [currentArchive.offlineDanmakuEnabled, currentArchive.plots.length, currentCharacter.id, effectiveStoryDm, isVn],
  )

  useEffect(() => {
    if (isVn) {
      registerDatingOfflineDanmakuSink(null)
      setOfflineDmBullets([])
      return () => {
        registerDatingOfflineDanmakuSink(null)
      }
    }
    registerDatingOfflineDanmakuSink((lineList) => {
      void enqueueOfflineStoryDanmakuLines(lineList)
    })
    return () => {
      registerDatingOfflineDanmakuSink(null)
    }
  }, [enqueueOfflineStoryDanmakuLines, isVn])

  const [vnBgCurrentUrl, setVnBgCurrentUrl] = useState<string>(VN_BACKGROUND_ASSETS[0]?.url || VN_BG_FALLBACK)
  const [vnBgPrevUrl, setVnBgPrevUrl] = useState<string | null>(null)
  const [vnBgFlashOn, setVnBgFlashOn] = useState(false)
  const [vnShakeTick, setVnShakeTick] = useState(0)
  /** 由模型 `【VN雨】开/关` 控制；本段未输出雨指令时为 null，不改动此项（见 vnSplitPack.rainDirective）。 */
  const [vnModelRainOn, setVnModelRainOn] = useState(false)
  const vnLastShakeSigRef = useRef('')
  const vnViewportShake = useAnimation()
  const [vnBgmCurrentName, setVnBgmCurrentName] = useState('')
  const [vnBgmAwaitingGesture, setVnBgmAwaitingGesture] = useState(false)
  const [vnLineVoicePlaying, setVnLineVoicePlaying] = useState(false)
  const [vnLineVoiceGenerating, setVnLineVoiceGenerating] = useState(false)
  const [vnAutoVoicePlay, setVnAutoVoicePlay] = useState(false)
  const [vnToast, setVnToast] = useState<string | null>(null)
  const vnToastTimerRef = useRef<number | null>(null)
  const [vnLogPlayingId, setVnLogPlayingId] = useState<string | null>(null)
  const [vnLogGeneratingId, setVnLogGeneratingId] = useState<string | null>(null)
  const vnBgFadeTimerRef = useRef<number | null>(null)
  const vnBgFlashTimerRef = useRef<number | null>(null)
  const vnBgmAudioRef = useRef<HTMLAudioElement | null>(null)
  const vnBgmCurrentUrlRef = useRef('')
  const vnBgmPendingUrlRef = useRef('')
  const vnBgmPendingNameRef = useRef('')
  const vnBgmRequestedUrlRef = useRef('')
  const vnBgmRequestTokenRef = useRef(0)
  const didAutoScrollBottomRef = useRef<string>('')
  const vnLineAudioRef = useRef<HTMLAudioElement | null>(null)
  const vnLineSpeechRef = useRef<SpeechSynthesisUtterance | null>(null)
  const vnLineVoiceCacheRef = useRef(new Map<string, string>())
  const vnLastAutoVoiceKeyRef = useRef('')
  const vnVoicePlayTokenRef = useRef(0)
  const vnCurrentVoiceKeyRef = useRef('')
  const vnVoiceDoneKeyRef = useRef('')
  const vnVoiceDoneAtRef = useRef(0)
  const vnVoiceStyleCacheRef = useRef(new Map<string, { emotion: 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'calm' | 'fluent' | 'whisper'; tone: string }>())
  const vnLineTtsReqCacheRef = useRef(
    new Map<
      string,
      {
        voiceId: string
        model: string
        emotion: 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'calm' | 'fluent' | 'whisper'
        tone: string
        ttsText: string
      }
    >(),
  )

  const lengthLabelNode = (
    <>
      <DatingNum>{lengthTargetChars || '500'}</DatingNum>
      字
    </>
  )

  useEffect(() => {
    if (isVn) {
      setIosKeyboardPad(0)
      setViewportOffsetTop(0)
      return
    }
    const vv = window.visualViewport
    if (!vv) return

    let rafId: number | null = null
    const measureAndCommit = () => {
      rafId = null
      const offsetTop = Math.max(0, Math.round(vv.offsetTop || 0))
      setViewportOffsetTop(offsetTop)

      if (!isIOSWebKit()) {
        // Android：抬升量由 useEditableKeyboardLift 负责；仍同步 offsetTop 钉顶栏
        return
      }

      const fromVv = computeWeChatStyleKeyboardInset(iosKeyboardBaselineRef)
      const overlap = measureComposerOverlapPx(composerRef.current)
      const next = Math.max(0, Math.round(Math.max(fromVv, overlap)))
      setIosKeyboardPad((prev) => {
        if (Math.abs(prev - next) < 4 && !(prev <= 0 && next > 0)) return prev
        // 键盘刚弹起时再补测一两次，吃掉 accessory bar / 动画滞后
        if (next > 40 && prev <= 40) {
          window.setTimeout(schedule, 120)
          window.setTimeout(schedule, 280)
        }
        return next
      })
    }

    const schedule = () => {
      if (rafId != null) return
      rafId = window.requestAnimationFrame(measureAndCommit)
    }

    measureAndCommit()
    vv.addEventListener('resize', schedule)
    vv.addEventListener('scroll', schedule)
    window.addEventListener('orientationchange', schedule)
    const nav = navigator as Navigator & {
      virtualKeyboard?: {
        addEventListener?: (type: 'geometrychange', listener: () => void) => void
        removeEventListener?: (type: 'geometrychange', listener: () => void) => void
      }
    }
    nav.virtualKeyboard?.addEventListener?.('geometrychange', schedule)

    return () => {
      if (rafId != null) window.cancelAnimationFrame(rafId)
      vv.removeEventListener('resize', schedule)
      vv.removeEventListener('scroll', schedule)
      window.removeEventListener('orientationchange', schedule)
      nav.virtualKeyboard?.removeEventListener?.('geometrychange', schedule)
    }
  }, [isVn])

  // 键盘顶起 / loading 结束时不要强行滚到底：用户可能停在本轮输入卡往下读；
  // 尤其生成结束 loading→false 时若再滚，会把刚锚定的位置拽到文末剧透。

  // 进入线下剧情页：滚到最新进度（底部），不要停在顶部；
  // 本轮「钉住用户输入卡」由 StoryFeed 在发送后单独处理，不会在冷启动时把 scrollTop=0 锁死。
  useEffect(() => {
    if (isVn) return
    const key = `${currentCharacter.id}:${currentArchive.modePreference}`
    if (didAutoScrollBottomRef.current === key) return
    didAutoScrollBottomRef.current = key
    const el = normalScrollRef.current
    if (!el) return
    const scrollBottom = () => {
      const node = normalScrollRef.current
      if (!node) return
      node.scrollTo({ top: node.scrollHeight, behavior: 'auto' })
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollBottom()
        // 布局偶发晚一拍（字体/图片），再补一次，避免停在顶部
        window.setTimeout(scrollBottom, 80)
      })
    })
  }, [currentArchive.modePreference, currentCharacter.id, isVn])

  /** 聚焦输入：只展开底栏，不拽动剧情列表（保持当前阅读位置） */
  const onComposerFocus = useCallback(() => {
    persistComposerCollapsed(false)
  }, [persistComposerCollapsed])

  useEffect(() => {
    if (isVn || keyboardInsetPx <= 0 || !composerCollapsed) return
    persistComposerCollapsed(false)
  }, [composerCollapsed, isVn, keyboardInsetPx, persistComposerCollapsed])

  const stopVnLineVoice = useCallback((opts?: { invalidatePending?: boolean }) => {
    const invalidatePending = opts?.invalidatePending !== false
    const audio = vnLineAudioRef.current
    if (audio) {
      audio.pause()
      audio.onended = null
      audio.onerror = null
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
      vnLineSpeechRef.current = null
    }
    // 默认使历史异步合成请求失效；但同一次播放链路内部切换音频时可选择不失效。
    if (invalidatePending) vnVoicePlayTokenRef.current += 1
    setVnLineVoicePlaying(false)
    setVnLogPlayingId(null)
  }, [])
  useEffect(() => {
    let cancelled = false
    vnVoiceStyleCacheRef.current.clear()
    void (async () => {
      try {
        const raw = await personaDb.getPhoneKv(vnLineVoiceCacheKvKey(currentCharacter.id))
        if (cancelled) return
        if (!raw || typeof raw !== 'object') {
          vnLineVoiceCacheRef.current = new Map()
          return
        }
        const entries = Object.entries(raw as Record<string, unknown>)
          .map(([k, v]) => [String(k || ''), String(v || '').trim()] as const)
          .filter(([k, v]) => !!k && !!v)
        vnLineVoiceCacheRef.current = new Map(entries)
      } catch {
        if (!cancelled) vnLineVoiceCacheRef.current = new Map()
      }
    })()
    return () => {
      cancelled = true
    }
  }, [currentCharacter.id])

  const decorateVnTtsText = useCallback((text: string, tone: string) => {
    const base = String(text || '').trim().replace(/\s+/g, ' ')
    if (!base) return ''
    return `(${tone}) ${base}`
      .replace(/(\.\.\.|…+)/g, `<#0.45#>$1<#0.45#>`)
      .replace(/([，,])/g, `$1<#0.28#>`)
      .replace(/([。；;])/g, `$1<#0.42#>`)
      .replace(/([！？!?])/g, `$1<#0.52#>`)
      .replace(/\s+/g, ' ')
      .trim()
  }, [])
  const normalizeVnToneToken = useCallback((raw: string) => {
    const t = String(raw || '').trim().toLowerCase()
    const allow = new Set([
      'clear-throat', 'laughs', 'chuckle', 'coughs', 'groans', 'breath', 'pant', 'inhale', 'exhale', 'gasps',
      'sniffs', 'sighs', 'snorts', 'burps', 'lip-smacking', 'humming', 'hissing', 'emm', 'sneezes',
    ])
    return allow.has(t) ? t : 'breath'
  }, [])
  const normalizeVnEmotion = useCallback((raw: string) => {
    const t = String(raw || '').trim().toLowerCase()
    const allow = new Set(['happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised', 'calm', 'fluent', 'whisper'])
    return (allow.has(t) ? t : 'calm') as 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'calm' | 'fluent' | 'whisper'
  }, [])
  const blobToDataUrl = useCallback((blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const r = new FileReader()
      r.onload = () => resolve(typeof r.result === 'string' ? r.result : '')
      r.onerror = () => reject(r.error)
      r.readAsDataURL(blob)
    })
  }, [])
  const persistVnVoiceCache = useCallback(
    async (key: string, value: string) => {
      const map = vnLineVoiceCacheRef.current
      map.set(key, value)
      // 控制缓存体量，避免 kv 无限增长
      const entries = Array.from(map.entries())
      const sliced = entries.slice(Math.max(0, entries.length - 220))
      vnLineVoiceCacheRef.current = new Map(sliced)
      try {
        await personaDb.setPhoneKv(vnLineVoiceCacheKvKey(currentCharacter.id), Object.fromEntries(sliced))
      } catch {
        // ignore cache persistence failure
      }
    },
    [currentCharacter.id],
  )
  const persistVnLineTtsReq = useCallback(
    async (
      key: string,
      value: {
        voiceId: string
        model: string
        emotion: 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'calm' | 'fluent' | 'whisper'
        tone: string
        ttsText: string
      },
    ) => {
      const map = vnLineTtsReqCacheRef.current
      map.set(key, value)
      const entries = Array.from(map.entries())
      const sliced = entries.slice(Math.max(0, entries.length - 260))
      vnLineTtsReqCacheRef.current = new Map(sliced)
      try {
        await personaDb.setPhoneKv(vnLineTtsReqKvKey(currentCharacter.id), Object.fromEntries(sliced))
      } catch {
        // ignore cache persistence failure
      }
    },
    [currentCharacter.id],
  )
  const stopVnBgm = useCallback(() => {
    const current = vnBgmAudioRef.current
    if (current) {
      current.pause()
      current.src = ''
      vnBgmAudioRef.current = null
    }
    vnBgmCurrentUrlRef.current = ''
    vnBgmPendingUrlRef.current = ''
    vnBgmPendingNameRef.current = ''
    vnBgmRequestedUrlRef.current = ''
    vnBgmRequestTokenRef.current += 1
    setVnBgmCurrentName('')
    setVnBgmAwaitingGesture(false)
  }, [])

  const updateVnBgmVolumeScale = useCallback((nextRaw: number) => {
    const next = Math.max(0, Math.min(2, nextRaw))
    setVnBgmVolumeScale(next)
    try {
      localStorage.setItem(VN_BGM_VOLUME_SCALE_LS_KEY, String(next))
    } catch {
      // ignore persistence failure
    }
  }, [])

  /** 音量滑杆须同步到「当前正在用的」Audio；仅靠在 update 里写 ref 会在 play() 尚未 resolve 时写到旧节点。 */
  useEffect(() => {
    const el = vnBgmAudioRef.current
    if (!el) return
    el.volume = vnBgmVolume
  }, [vnBgmVolume])

  const fadeVnBgmVolume = useCallback((el: HTMLAudioElement, from: number, to: number, ms: number) => {
    return new Promise<void>((resolve) => {
      const steps = Math.max(8, Math.round(ms / 50))
      let i = 0
      const tick = () => {
        i += 1
        const t = Math.min(1, i / steps)
        el.volume = Math.max(0, Math.min(1, from + (to - from) * t))
        if (t >= 1) {
          resolve()
          return
        }
        window.setTimeout(tick, Math.max(16, Math.round(ms / steps)))
      }
      el.volume = Math.max(0, Math.min(1, from))
      tick()
    })
  }, [])

  const switchVnBgmByName = useCallback(
    (rawName: string | null | undefined) => {
      const name = String(rawName || '').trim()
      if (!name) return
      // 模型写的完整曲名 → 原样查表播文件；无替歌、无模糊匹配
      const hit = resolveVnBgmByName(name)
      if (!hit?.url) return
      if (vnBgmCurrentUrlRef.current === hit.url) {
        setVnBgmCurrentName(hit.name)
        return
      }
      if (vnBgmRequestedUrlRef.current === hit.url) return
      vnBgmRequestedUrlRef.current = hit.url
      const token = ++vnBgmRequestTokenRef.current
      const targetVol = vnBgmVolume

      const prev = vnBgmAudioRef.current
      const next = new Audio(hit.url)
      next.preload = 'auto'
      next.loop = true
      next.volume = 0

      const finalizeStart = () => {
        if (vnBgmRequestTokenRef.current !== token) {
          next.pause()
          next.src = ''
          return
        }
        vnBgmAudioRef.current = next
        vnBgmCurrentUrlRef.current = hit.url
        vnBgmPendingUrlRef.current = ''
        vnBgmPendingNameRef.current = ''
        vnBgmRequestedUrlRef.current = ''
        setVnBgmCurrentName(hit.name)
        setVnBgmAwaitingGesture(false)
      }

      const crossfadeIn = async () => {
        if (vnBgmRequestTokenRef.current !== token) {
          next.pause()
          next.src = ''
          return
        }
        // 旧曲淡出 + 新曲淡入，避免「咔」一下硬切
        const fadeOutPromise =
          prev && prev !== next
            ? fadeVnBgmVolume(prev, prev.volume, 0, 1100).then(() => {
                if (vnBgmRequestTokenRef.current !== token) return
                try {
                  prev.pause()
                  prev.src = ''
                } catch {
                  // ignore
                }
              })
            : Promise.resolve()
        finalizeStart()
        await Promise.all([fadeOutPromise, fadeVnBgmVolume(next, 0, targetVol, 1100)])
        if (vnBgmRequestTokenRef.current === token && vnBgmAudioRef.current === next) {
          next.volume = targetVol
        }
      }

      void next
        .play()
        .then(() => {
          void crossfadeIn()
        })
        .catch(() => {
          if (vnBgmRequestTokenRef.current !== token) {
            next.pause()
            next.src = ''
            return
          }
          // 移动端常见：未发生用户手势时被自动播放策略拦截，等待下一次点击重试。
          if (prev) {
            // 保留旧曲继续播，别先掐死
            vnBgmAudioRef.current = prev
          }
          vnBgmPendingUrlRef.current = hit.url
          vnBgmPendingNameRef.current = hit.name
          setVnBgmAwaitingGesture(true)
        })
    },
    [fadeVnBgmVolume, vnBgmVolume],
  )

  useEffect(() => {
    if (!isVn || !vnBgmAwaitingGesture) return
    const onFirstGesture = () => {
      const url = vnBgmPendingUrlRef.current
      const name = vnBgmPendingNameRef.current
      if (!url || !name) return
      const token = ++vnBgmRequestTokenRef.current
      const targetVol = vnBgmVolume
      const next = new Audio(url)
      next.preload = 'auto'
      next.loop = true
      next.volume = 0
      void next
        .play()
        .then(async () => {
          if (vnBgmRequestTokenRef.current !== token) {
            next.pause()
            next.src = ''
            return
          }
          const prev = vnBgmAudioRef.current
          const fadeOut =
            prev && prev !== next
              ? fadeVnBgmVolume(prev, prev.volume, 0, 1100).then(() => {
                  try {
                    prev.pause()
                    prev.src = ''
                  } catch {
                    // ignore
                  }
                })
              : Promise.resolve()
          vnBgmAudioRef.current = next
          vnBgmCurrentUrlRef.current = url
          vnBgmPendingUrlRef.current = ''
          vnBgmPendingNameRef.current = ''
          vnBgmRequestedUrlRef.current = ''
          setVnBgmCurrentName(name)
          setVnBgmAwaitingGesture(false)
          await Promise.all([fadeOut, fadeVnBgmVolume(next, 0, targetVol, 1100)])
          if (vnBgmRequestTokenRef.current === token && vnBgmAudioRef.current === next) {
            next.volume = targetVol
          }
        })
        .catch(() => {})
    }
    window.addEventListener('pointerdown', onFirstGesture, { passive: true })
    window.addEventListener('keydown', onFirstGesture)
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
    }
  }, [fadeVnBgmVolume, isVn, vnBgmAwaitingGesture, vnBgmVolume])

  const latestAi = useMemo(() => {
    return [...currentArchive.plots].reverse().find((x) => x.type === 'ai') ?? null
  }, [currentArchive.plots])
  const latestPlayer = useMemo(() => {
    return [...currentArchive.plots].reverse().find((x) => x.type === 'player') ?? null
  }, [currentArchive.plots])

  const draftCharId = currentCharacter.id?.trim() || ''
  const streamDraft = useSyncExternalStore(
    subscribeDatingPlotStreamDraft,
    () => (draftCharId ? getDatingPlotStreamDraft(draftCharId) : null),
    () => null,
  )
  const vnStreaming = isVn && !!streamDraft

  const vnRawContent = useMemo(() => {
    if (vnStreaming && streamDraft) {
      // 思维链期只转圈，禁止把英文场记/规划原文塞进【旁白】当剧情气泡
      if (streamDraft.thinkingOnly) return ''
      // 保留换行边界，供末行生长拆条；勿对全文 trim
      return String(streamDraft.visibleContent ?? '')
    }
    return splitDatingAssistantOutput(latestAi?.content || '').content.trim()
  }, [latestAi?.content, streamDraft, vnStreaming])
  const vnVoiceParamsExtracted = useMemo(() => extractVnVoiceParamsBlock(vnRawContent), [vnRawContent])
  const vnVoiceParamsCue = useMemo(() => {
    // 禁用语音时仍须剥离隐藏参数块再拆气泡；TTS 用空 items，立绘情绪仍可读 extracted.items
    if (currentArchive.vnVoiceDisabled) {
      return {
        cleanedText: vnVoiceParamsExtracted.cleanedText,
        items: [] as Array<{ idx: number; emotion: string; tone: string }>,
      }
    }
    return vnVoiceParamsExtracted
  }, [currentArchive.vnVoiceDisabled, vnVoiceParamsExtracted])
  const vnBgCue = useMemo(
    () => extractVnBackgroundCue(vnVoiceParamsExtracted.cleanedText),
    [vnVoiceParamsExtracted.cleanedText],
  )
  const vnSplitPack = useMemo(
    () =>
      buildVnBubblesFromStreamSource(
        vnBgCue.cleanedText,
        currentCharacter.realName,
        vnUserDisplayName,
        vnStreaming,
      ),
    [currentCharacter.realName, vnBgCue.cleanedText, vnStreaming, vnUserDisplayName],
  )
  /** 用语音参数块覆盖内置立绘表情；自定义表情只认【立绘表情】控制行 */
  const vnBubbles = useMemo(() => {
    const base = vnSplitPack.bubbles
    const items = vnVoiceParamsExtracted.items || []
    if (!base.length) return base
    const emotionByIdx = new Map<number, SpriteEmotionKey>()
    for (const r of items) {
      const idx = Number(r.idx)
      if (!Number.isFinite(idx)) continue
      emotionByIdx.set(idx, mapVoiceEmotionToSprite(r.emotion))
    }
    if (!emotionByIdx.size) return base
    return base.map((b, idx) => {
      const fromVoice = emotionByIdx.get(idx)
      if (!fromVoice) return b
      const cur = String(b.spriteEmotion || '').trim()
      // 自定义键（非内置）不被语音 emotion 覆盖
      if (cur && !isPresetSpriteEmotion(resolveSpriteEmotionKey(cur))) return b
      return { ...b, spriteEmotion: fromVoice }
    })
  }, [vnSplitPack.bubbles, vnVoiceParamsExtracted.items])
  const vnStreamGrowing = vnSplitPack.streamGrowing
  const vnCurrentBubble = useMemo(
    () => vnBubbles[Math.max(0, Math.min(vnBubbles.length - 1, vnBubbleIndex))] ?? null,
    [vnBubbles, vnBubbleIndex],
  )
  const vnTargetText = useMemo(
    () => vnCurrentBubble?.text || '',
    [vnCurrentBubble],
  )
  const vnBubbleSpeaker = useMemo(() => {
    return vnCurrentBubble?.speaker ?? null
  }, [vnCurrentBubble])
  const vnBubbleIsInnerThought = useMemo(() => !!vnCurrentBubble?.isInnerThought, [vnCurrentBubble])
  const vnBubbleTranslationText = useMemo(() => {
    if (vnCurrentBubble?.isSpokenDialogue) {
      const list = latestAi?.dialogueTranslations
      if (!list?.length) return undefined
      const src = String(vnCurrentBubble.text || '').trim()
      if (!src) return undefined
      const byText = list.find((t) => t.source.trim() === src)?.translatedText?.trim()
      if (byText) return byText
      let spokenIdx = -1
      for (let i = 0; i <= vnBubbleIndex && i < vnBubbles.length; i += 1) {
        if (vnBubbles[i]?.isSpokenDialogue) spokenIdx += 1
      }
      if (spokenIdx < 0) return undefined
      return list[spokenIdx]?.translatedText?.trim() || undefined
    }
    if (vnCurrentBubble?.isInnerThought) {
      const list = latestAi?.innerOsTranslations
      if (!list?.length) return undefined
      const src = String(vnCurrentBubble.text || '').trim()
      if (!src) return undefined
      const byText = list.find((t) => t.source.trim() === src)?.translatedText?.trim()
      if (byText) return byText
      // 同源【内心】行被客户端拆条：译文挂在整行 source 上，按本片段在整行中的字占比切片
      const parent = list.find((t) => {
        const s = t.source.trim()
        return s.length > src.length && s.includes(src)
      })
      const parentTr = parent?.translatedText?.trim()
      if (parent && parentTr) {
        const full = parent.source.trim()
        const start = full.indexOf(src)
        if (start >= 0) {
          const fullChars = Array.from(full)
          const trChars = Array.from(parentTr)
          const beforeLen = Array.from(full.slice(0, start)).length
          const chunkLen = Array.from(src).length
          if (fullChars.length > 0 && trChars.length > 0) {
            const a = Math.floor((trChars.length * beforeLen) / fullChars.length)
            const b = Math.max(
              a + 1,
              Math.round((trChars.length * (beforeLen + chunkLen)) / fullChars.length),
            )
            const sliced = trChars.slice(a, Math.min(trChars.length, b)).join('').trim()
            if (sliced) return sliced
          }
        }
      }
      let osIdx = -1
      for (let i = 0; i <= vnBubbleIndex && i < vnBubbles.length; i += 1) {
        if (vnBubbles[i]?.isInnerThought) osIdx += 1
      }
      if (osIdx < 0) return undefined
      return list[osIdx]?.translatedText?.trim() || undefined
    }
    return undefined
  }, [
    latestAi?.dialogueTranslations,
    latestAi?.innerOsTranslations,
    vnBubbleIndex,
    vnBubbles,
    vnCurrentBubble,
  ])
  const vnFlashbackOn = useMemo(() => !!vnCurrentBubble?.isFlashback, [vnCurrentBubble])
  const vnEffectiveBackgroundCueName = useMemo(() => {
    // 背景指令应“持续生效”直到下一条背景指令出现，避免闪回中途回弹到旧背景。
    const base = String(vnBgCue.backgroundName || '').trim()
    if (!vnBubbles.length) return base
    const cap = Math.max(0, Math.min(vnBubbles.length - 1, vnBubbleIndex))
    let active = base
    for (let i = 0; i <= cap; i += 1) {
      const cue = String(vnBubbles[i]?.backgroundCueName || '').trim()
      if (cue) active = cue
    }
    return active
  }, [vnBgCue.backgroundName, vnBubbles, vnBubbleIndex])
  // 语音/日志用完整目标句；逐字只在 VNDialogBox 内改 DOM，避免父页每字重渲卡成翻页感
  const vnBubbleText = useMemo(() => String(vnTargetText || '').trim(), [vnTargetText])
  const showVnToast = useCallback((msg: string) => {
    setVnToast(msg)
    if (vnToastTimerRef.current != null) window.clearTimeout(vnToastTimerRef.current)
    vnToastTimerRef.current = window.setTimeout(() => setVnToast(null), 1400)
  }, [])
  const vnBubble = useMemo(
    () => ({ text: vnBubbleText, speaker: vnBubbleSpeaker }),
    [vnBubbleSpeaker, vnBubbleText],
  )

  useEffect(() => {
    vnLastShakeSigRef.current = ''
    setVnModelRainOn(false)
  }, [currentCharacter.id])

  useEffect(() => {
    if (!isVn) return
    const d = vnSplitPack.rainDirective
    if (d !== null) setVnModelRainOn(d)
  }, [isVn, vnSplitPack.rainDirective])

  const vnSuppressRainForIndoorScene = useMemo(
    () => isVnIndoorSceneBackground(vnEffectiveBackgroundCueName),
    [vnEffectiveBackgroundCueName],
  )
  const vnShowRainFx = isVn && vnModelRainOn && !vnSuppressRainForIndoorScene

  useEffect(() => {
    if (!isVn) return
    const bubble = vnCurrentBubble
    if (!bubble?.shouldShake) return
    const idx = vnBubbleIndex
    const aiId = String(latestAi?.id || '')
    const sig = `${aiId}:${idx}`
    if (vnLastShakeSigRef.current === sig) return
    vnLastShakeSigRef.current = sig
    setVnShakeTick((t) => t + 1)
  }, [isVn, latestAi?.id, vnBubbleIndex, vnCurrentBubble])

  useEffect(() => {
    if (!vnShakeTick) return
    void vnViewportShake.start({
      x: [0, -7, 7, -5, 5, -3, 3, 0],
      y: [0, 4, -4, 3, -2, 2, 0],
      transition: { duration: 0.38, ease: [0.22, 0.61, 0.36, 1] },
    })
  }, [vnShakeTick, vnViewportShake])

  useEffect(() => {
    if (!isVn) void vnViewportShake.set({ x: 0, y: 0 })
  }, [isVn, vnViewportShake])

  const getCharacterVoiceMap = useCallback((): Record<string, unknown> => {
    try {
      const raw = localStorage.getItem('minimax:characterVoiceMap') || '{}'
      const parsed = JSON.parse(raw)
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
    } catch {
      return {}
    }
  }, [])
  const hasBoundVoiceForSpeaker = useCallback(
    (speakerIdRaw: string | null | undefined): boolean => {
      const speakerId = String(speakerIdRaw || '').trim()
      if (!speakerId || speakerId === '__user__') return false
      const map = getCharacterVoiceMap()
      return !!String(map?.[speakerId] ?? '').trim()
    },
    [getCharacterVoiceMap],
  )
  const normalizeVnSpeaker = useCallback((v: string) => {
    return String(v || '')
      .replace(/[“”"「」『』]/g, '')
      .replace(/[（]/g, '(')
      .replace(/[）]/g, ')')
      .replace(/\s+/g, '')
      .trim()
  }, [])
  const resolveVnSpeakerId = useCallback(
    (speakerRaw: string | null | undefined) => {
      const speaker = String(speakerRaw || '').replace(/[“”"「」『』]/g, '').trim()
      if (!speaker) return null
      const normalized = normalizeVnSpeaker(speaker)
      if (/^(旁白|叙述|系统|narrator)$/i.test(normalized)) return null
      const userNameNorm = String(vnUserDisplayName || '').trim().replace(/\s+/g, '')
      const normalizedCompact = normalized
        .replace(/[（]/g, '(')
        .replace(/[）]/g, ')')
        .replace(/\s+/g, '')
      if (/^(我|你|用户|玩家|自己)$/.test(normalizedCompact)) return '__user__'
      if (/\(\s*你\s*\)$/.test(normalizedCompact)) return '__user__'
      if (/(^|\W)(玩家|用户)($|\W)/.test(normalizedCompact)) return '__user__'
      if (
        userNameNorm &&
        (normalizedCompact === userNameNorm ||
          normalizedCompact === `${userNameNorm}(你)` ||
          normalizedCompact === `${userNameNorm}（你）`)
      ) {
        return '__user__'
      }
      const byActor = spriteActors.find((x) => normalizeVnSpeaker(x.name) === normalized)
      if (byActor) return byActor.id
      if (speaker === currentCharacter.realName) return currentCharacter.id
      // 未知说话人不回落到主角色，避免旁白/脏文本误触发语音合成。
      return null
    },
    [currentCharacter.id, currentCharacter.realName, normalizeVnSpeaker, spriteActors, vnUserDisplayName],
  )

  useEffect(() => {
    if (!isVn) return
    if (!vnBubbles.length) return
    const current = vnBubbles[Math.max(0, Math.min(vnBubbles.length - 1, vnBubbleIndex))]
    const cueName = String(current?.bgmCueName || '').trim()
    if (cueName) switchVnBgmByName(cueName)
  }, [isVn, switchVnBgmByName, vnBubbleIndex, vnBubbles])
  useEffect(() => {
    vnLatestAiIdRef.current = String(latestAi?.id || '').trim()
    vnLatestAiSigRef.current = buildVnAiProgressSignature(String(latestAi?.content || ''))
    vnCurrentCharIdRef.current = String(currentCharacter.id || '').trim()
  }, [latestAi?.content, latestAi?.id, currentCharacter.id])
  useEffect(() => {
    if (!isVn) return
    const aiId = String(latestAi?.id || '').trim()
    if (!aiId) return
    const items = vnVoiceParamsCue.items
    if (!items.length) return

    const speechModel = String(localStorage.getItem('minimax:speechModel') || 'speech-2.8-hd').trim() || 'speech-2.8-hd'
    const rawMap = localStorage.getItem('minimax:characterVoiceMap') || '{}'
    const voiceMap = JSON.parse(rawMap) as Record<string, unknown>

    let cancelled = false
    void (async () => {
      // 将模型同一次输出的隐藏参数块写入缓存（不展示在 UI）
      const styleByIdx = new Map<number, { emotion: ReturnType<typeof normalizeVnEmotion>; tone: string }>()
      for (const r of items) {
        styleByIdx.set(Number(r.idx), { emotion: normalizeVnEmotion(r.emotion), tone: normalizeVnToneToken(r.tone) })
      }
      for (const [idx, b] of vnBubbles.entries()) {
        if (cancelled) return
        const speaker = String(b.speaker || '').trim()
        const text = String(b.text || '').trim()
        if (!speaker || !text) continue
        if (b.isInnerThought) continue
        const sid = String(resolveVnSpeakerId(speaker) || '').trim()
        if (!sid || sid === '__user__') continue
        const voiceId = String(voiceMap?.[sid] ?? '').trim()
        if (!voiceId) continue
        const style = styleByIdx.get(idx)
        if (!style) continue
        const ttsText = decorateVnTtsText(text, style.tone)
        if (!ttsText) continue
        const cacheKey = `${sid}::${aiId}::${idx}::${text}`
        if (vnLineTtsReqCacheRef.current.has(cacheKey)) continue
        await persistVnLineTtsReq(cacheKey, {
          voiceId,
          model: speechModel,
          emotion: style.emotion,
          tone: style.tone,
          ttsText,
        })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [decorateVnTtsText, isVn, latestAi?.id, normalizeVnEmotion, normalizeVnToneToken, persistVnLineTtsReq, resolveVnSpeakerId, vnBubbles, vnVoiceParamsCue.items])
  const vnLogEntries = useMemo(() => {
    const out: VnLogEntry[] = []
    for (const p of currentArchive.plots) {
      if (p.type === 'player') {
        const msg = String(p.content || '').trim()
        if (!msg) continue
        out.push({
          id: `${p.id}-player`,
          kind: 'dialogue',
          name: `${vnUserDisplayName}（你）`,
          text: msg,
          isUser: true,
          speakerId: '__user__',
          order: out.length,
        })
        continue
      }
      const aiRaw = splitDatingAssistantOutput(p.content).content.trim()
      const voiceStripped = extractVnVoiceParamsBlock(aiRaw).cleanedText
      const cleaned = extractVnBackgroundCue(voiceStripped).cleanedText
      if (!cleaned) continue
      const bubbles = splitVnContentToBubbles(cleaned, currentCharacter.realName, vnUserDisplayName).bubbles
      if (!bubbles.length) continue
      const isCurrentAi = latestAi?.id === p.id
      let shown = bubbles
      if (isCurrentAi) {
        const cap = Math.max(0, Math.min(bubbles.length - 1, vnBubbleIndex))
        shown = bubbles.slice(0, cap + 1)
      }
      for (let i = 0; i < shown.length; i += 1) {
        const b = shown[i]!
        const text = String(b.text || '').trim()
        if (!text) continue
        const kind: VnLogEntryKind = b.isInnerThought ? 'innerThought' : b.speaker ? 'dialogue' : 'narration'
        out.push({
          id: `${p.id}-ai-${i}`,
          kind,
          name: kind === 'narration' ? '旁白' : b.speaker?.trim() || currentCharacter.realName,
          text,
          isUser: (() => {
            const n = String(b.speaker || '').replace(/\s+/g, '')
            const userNorm = String(vnUserDisplayName || '').replace(/\s+/g, '')
            return /^(我|你|用户|自己)$/u.test(n) || /（你）$|\(你\)$/u.test(n) || (!!userNorm && n === userNorm)
          })(),
          speakerId: resolveVnSpeakerId(b.speaker),
          voiceCacheKey: `${String(resolveVnSpeakerId(b.speaker) || '')}::${String(p.id || '')}::${i}::${text}`,
          order: out.length,
        })
      }
    }
    return out
  }, [currentArchive.plots, currentCharacter.realName, latestAi?.id, resolveVnSpeakerId, vnBubbleIndex, vnUserDisplayName])
  const activeSpeakerId = useMemo(() => {
    return resolveVnSpeakerId(vnBubble.speaker)
  }, [resolveVnSpeakerId, vnBubble.speaker])
  const [activeSpeakerVoiceBound, setActiveSpeakerVoiceBound] = useState(false)
  useEffect(() => {
    let cancelled = false
    const sid = String(activeSpeakerId || '').trim()
    if (!sid || sid === '__user__') {
      setActiveSpeakerVoiceBound(false)
      return () => {
        cancelled = true
      }
    }
    void lookupBoundVoiceIdForCharacter(sid).then((voiceId) => {
      if (!cancelled) setActiveSpeakerVoiceBound(!!voiceId.trim())
    })
    return () => {
      cancelled = true
    }
  }, [activeSpeakerId])
  const vnDialogName = useMemo(() => {
    const speaker = String(vnBubbleSpeaker || '').trim()
    if (!speaker) {
      return vnBubbleIsInnerThought ? `${currentCharacter.realName}·内心` : currentCharacter.realName
    }
    const normalized = speaker.replace(/\s+/g, '')
    const userNameNorm = String(vnUserDisplayName || '').trim().replace(/\s+/g, '')
    if (
      /^(我|你|用户|自己)$/.test(normalized) ||
      /（你）$|\(你\)$/.test(normalized) ||
      (userNameNorm && (normalized === userNameNorm || normalized === `${userNameNorm}（你）` || normalized === `${userNameNorm}(你)`))
    ) {
      return vnBubbleIsInnerThought ? `${vnUserDisplayName}（你）·内心` : `${vnUserDisplayName}（你）`
    }
    return vnBubbleIsInnerThought ? `${speaker}·内心` : speaker
  }, [currentCharacter.realName, vnBubbleIsInnerThought, vnBubbleSpeaker, vnUserDisplayName])
  const vnCanPlayBubbleVoice = useMemo(() => {
    if (!isVn) return false
    if (vnStreaming) return false
    if (!vnBubbleSpeaker) return false
    if (vnBubbleIsInnerThought) return false
    const sid = String(activeSpeakerId || '').trim()
    if (!sid || sid === '__user__') return false
    // 允许「主角色 + NPC」对白语音；玩家/旁白/未知 speaker 一律禁播。
    if (!activeSpeakerVoiceBound && !hasBoundVoiceForSpeaker(sid)) return false
    return !!String(vnBubbleText || '').trim()
  }, [
    activeSpeakerId,
    activeSpeakerVoiceBound,
    hasBoundVoiceForSpeaker,
    isVn,
    vnBubbleIsInnerThought,
    vnBubbleSpeaker,
    vnBubbleText,
    vnStreaming,
  ])
  const vnVoiceCacheKey = useMemo(() => {
    const sid = String(activeSpeakerId || '').trim()
    const aiId = String(latestAi?.id || '')
    const text = String(vnBubbleText || '').trim()
    return `${sid}::${aiId}::${vnBubbleIndex}::${text}`
  }, [activeSpeakerId, latestAi?.id, vnBubbleIndex, vnBubbleText])
  useEffect(() => {
    vnCurrentVoiceKeyRef.current = String(vnVoiceCacheKey || '').trim()
    // 切到新气泡后清空“已完成语音”标记，等待本句语音完成再允许自动推进。
    vnVoiceDoneKeyRef.current = ''
    vnVoiceDoneAtRef.current = 0
  }, [vnVoiceCacheKey])
  const vnAutoPlayOnceKey = useMemo(() => {
    // 自动播放只跟“第几个气泡”有关，不能把文本拼进 key（逐字更新会导致循环触发）。
    const sid = String(activeSpeakerId || '').trim()
    const aiId = String(latestAi?.id || '')
    return `${sid}::${aiId}::${vnBubbleIndex}`
  }, [activeSpeakerId, latestAi?.id, vnBubbleIndex])
  const synthVnVoiceForLine = useCallback(
    async (params: { speakerId: string; text: string; cacheKey: string; contextTexts: string[] }) => {
      const cacheKey = String(params.cacheKey || '').trim()
      if (!cacheKey) return ''
      const cached = String(vnLineVoiceCacheRef.current.get(cacheKey) || '').trim()
      if (cached) return cached

      const text = String(params.text || '').trim()
      if (!text) return ''
      const speakerId = String(params.speakerId || '').trim()
      if (!speakerId || speakerId === '__user__') return ''

      const creds = readMiniMaxCredentialsFromLocalStorage()
      const speechModel = readMiniMaxSpeechModelFromLocalStorage()
      const voiceId = await lookupBoundVoiceIdForCharacter(speakerId)
      if (!creds.apiKey.trim() || !voiceId) return ''

      const cachedReq = vnLineTtsReqCacheRef.current.get(cacheKey)
      const req =
        cachedReq && cachedReq.voiceId === voiceId && cachedReq.ttsText
          ? cachedReq
          : (() => {
              return null
            })()
      let emotion: 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'calm' | 'fluent' | 'whisper'
      let tone: string
      let ttsText: string
      if (req) {
        emotion = req.emotion
        tone = req.tone
        ttsText = req.ttsText
      } else {
        // 没有同段隐藏参数块缓存时，降级为默认风格（避免额外再调用模型，确保“VN只调用一次模型生成内容”）
        emotion = 'calm'
        tone = 'breath'
        ttsText = decorateVnTtsText(text, tone)
        if (ttsText) await persistVnLineTtsReq(cacheKey, { voiceId, model: speechModel, emotion, tone, ttsText })
      }
      if (!ttsText) return ''

      const blob = await synthesizeMiniMaxVoiceAudioBlob(creds, {
        voice_id: voiceId,
        text: ttsText,
        model: speechModel,
        emotion,
      })
      const src = await blobToDataUrl(blob)
      if (!src) return ''
      await persistVnVoiceCache(cacheKey, src)
      return src
    },
    [blobToDataUrl, decorateVnTtsText, persistVnLineTtsReq, persistVnVoiceCache],
  )
  const playVnBubbleVoice = useCallback(async (): Promise<boolean> => {
    if (currentArchive.vnVoiceDisabled) {
      showVnToast('已禁用语音合成，可在 VN 菜单关闭后恢复')
      return false
    }
    if (!vnCanPlayBubbleVoice || vnLineVoiceGenerating) return false
    if (vnLineVoicePlaying) {
      stopVnLineVoice()
      return false
    }
    const text = String(vnBubbleText || '').trim()
    if (!text) return false
    const sid = String(activeSpeakerId || '').trim()
    if (!sid || sid === '__user__') return false
    if (!hasBoundVoiceForSpeaker(sid)) {
      showVnToast('该角色未绑定音色，无法播放语音')
      return false
    }
    const playToken = ++vnVoicePlayTokenRef.current
    const expectedKey = String(vnVoiceCacheKey || '').trim()
    vnVoiceDoneKeyRef.current = ''
    vnVoiceDoneAtRef.current = 0

    try {
      setVnLineVoiceGenerating(true)
      const currentIdx = vnLogEntries.findIndex((x) => String(x.voiceCacheKey || '') === vnVoiceCacheKey)
      const contextTexts = (currentIdx >= 0
        ? vnLogEntries.slice(Math.max(0, currentIdx - 5), currentIdx)
        : vnLogEntries.slice(-5)
      )
        .map((x) => String(x.text || '').trim())
        .filter(Boolean)
      let src = await synthVnVoiceForLine({ speakerId: sid, text, cacheKey: vnVoiceCacheKey, contextTexts })
      if (playToken !== vnVoicePlayTokenRef.current) return false
      if (expectedKey && expectedKey !== vnCurrentVoiceKeyRef.current) return false
      if (src) {
        stopVnLineVoice({ invalidatePending: false })
        if (playToken !== vnVoicePlayTokenRef.current) return false
        if (expectedKey && expectedKey !== vnCurrentVoiceKeyRef.current) return false
        const a = vnLineAudioRef.current ?? new Audio()
        a.preload = 'auto'
        a.src = src
        a.onended = () => {
          if (playToken !== vnVoicePlayTokenRef.current) return
          setVnLineVoicePlaying(false)
          vnVoiceDoneKeyRef.current = expectedKey
          vnVoiceDoneAtRef.current = Date.now()
        }
        a.onerror = () => {
          if (playToken !== vnVoicePlayTokenRef.current) return
          setVnLineVoicePlaying(false)
          vnVoiceDoneKeyRef.current = expectedKey
          vnVoiceDoneAtRef.current = Date.now()
        }
        vnLineAudioRef.current = a
        a.currentTime = 0
        await a.play()
        if (playToken !== vnVoicePlayTokenRef.current) {
          a.pause()
          return false
        }
        setVnLineVoicePlaying(true)
        return true
      }
      // 没有可播音频时也视作“本句语音流程结束”，避免自动播放卡死。
      vnVoiceDoneKeyRef.current = expectedKey
      vnVoiceDoneAtRef.current = Date.now()
      showVnToast('该角色未绑定音色或合成失败，请检查音色绑定')
      return false
    } catch {
      setVnLineVoicePlaying(false)
      vnVoiceDoneKeyRef.current = expectedKey
      vnVoiceDoneAtRef.current = Date.now()
      showVnToast('语音已生成但浏览器拦截了自动播放，请点一下播放键继续')
      return false
    } finally {
      setVnLineVoiceGenerating(false)
    }
  }, [
    activeSpeakerId,
    synthVnVoiceForLine,
    stopVnLineVoice,
    currentArchive.vnVoiceDisabled,
    showVnToast,
    hasBoundVoiceForSpeaker,
    vnCanPlayBubbleVoice,
    vnLineVoiceGenerating,
    vnLineVoicePlaying,
    vnBubbleText,
    vnLogEntries,
    vnVoiceCacheKey,
  ])
  const playCachedLogVoice = useCallback(
    async (entry: VnLogEntry) => {
      if (currentArchive.vnVoiceDisabled) {
        showVnToast('已禁用语音合成，可在 VN 菜单关闭后恢复')
        return
      }
      const speakerId = String(entry.speakerId || '').trim()
      const key = String(entry.voiceCacheKey || '').trim()
      if (!key || !speakerId || speakerId === '__user__') return
      if (!hasBoundVoiceForSpeaker(speakerId)) {
        showVnToast('该角色未绑定音色，无法播放语音')
        return
      }
      if (vnLogPlayingId === entry.id && vnLineVoicePlaying) {
        stopVnLineVoice()
        setVnLogPlayingId(null)
        return
      }
      try {
        setVnLogGeneratingId(entry.id)
        let src = String(vnLineVoiceCacheRef.current.get(key) || '').trim()
        if (!src) {
          const idx = Math.max(0, Number(entry.order || 0))
          const contextTexts = vnLogEntries
            .slice(Math.max(0, idx - 5), idx)
            .map((x) => String(x.text || '').trim())
            .filter(Boolean)
          src = await synthVnVoiceForLine({
            speakerId,
            text: String(entry.text || '').trim(),
            cacheKey: key,
            contextTexts,
          })
        }
        if (!src) {
          showVnToast('该角色未绑定音色或合成失败，请检查音色绑定')
          return
        }
        stopVnLineVoice({ invalidatePending: false })
        const a = vnLineAudioRef.current ?? new Audio()
        a.preload = 'auto'
        a.src = src
        a.onended = () => {
          setVnLineVoicePlaying(false)
          setVnLogPlayingId(null)
        }
        a.onerror = () => {
          setVnLineVoicePlaying(false)
          setVnLogPlayingId(null)
        }
        vnLineAudioRef.current = a
        a.currentTime = 0
        await a.play()
        setVnLineVoicePlaying(true)
        setVnLogPlayingId(entry.id)
      } catch {
        setVnLineVoicePlaying(false)
        setVnLogPlayingId(null)
      } finally {
        setVnLogGeneratingId(null)
      }
    },
    [currentArchive.vnVoiceDisabled, hasBoundVoiceForSpeaker, showVnToast, stopVnLineVoice, synthVnVoiceForLine, vnLineVoicePlaying, vnLogEntries, vnLogPlayingId],
  )

  useEffect(() => {
    if (!isVn) return
    const cueName = vnEffectiveBackgroundCueName
    if (!cueName) return
    const hit = resolveVnBackgroundByName(cueName)
    if (!hit?.url || hit.url === vnBgCurrentUrl) return
    if (vnBgFadeTimerRef.current != null) {
      window.clearTimeout(vnBgFadeTimerRef.current)
      vnBgFadeTimerRef.current = null
    }
    if (vnBgFlashTimerRef.current != null) {
      window.clearTimeout(vnBgFlashTimerRef.current)
      vnBgFlashTimerRef.current = null
    }
    setVnBgPrevUrl(vnBgCurrentUrl)
    setVnBgCurrentUrl(hit.url)
    setVnBgFlashOn(true)
    vnBgFlashTimerRef.current = window.setTimeout(() => {
      setVnBgFlashOn(false)
      vnBgFlashTimerRef.current = null
    }, 140)
    vnBgFadeTimerRef.current = window.setTimeout(() => {
      setVnBgPrevUrl(null)
      vnBgFadeTimerRef.current = null
    }, 420)
  }, [isVn, vnBgCurrentUrl, vnEffectiveBackgroundCueName])

  useEffect(() => {
    return () => {
      if (vnBgFadeTimerRef.current != null) window.clearTimeout(vnBgFadeTimerRef.current)
      if (vnBgFlashTimerRef.current != null) window.clearTimeout(vnBgFlashTimerRef.current)
    }
  }, [])
  useEffect(() => {
    if (isVn) return
    stopVnBgm()
  }, [isVn, stopVnBgm])
  useEffect(() => stopVnBgm, [stopVnBgm])
  useEffect(() => {
    stopVnLineVoice()
  }, [vnBubbleIndex, latestAi?.id, stopVnLineVoice])
  useEffect(
    () => () => {
      stopVnLineVoice()
      for (const u of vnLineVoiceCacheRef.current.values()) {
        if (u.startsWith('blob:')) URL.revokeObjectURL(u)
      }
      vnLineVoiceCacheRef.current.clear()
    },
    [stopVnLineVoice],
  )
  useEffect(() => {
    if (!isVn || !regeneratingPlotId) return
    stopVnLineVoice()
    setVnTyping(false)
  }, [isVn, regeneratingPlotId, stopVnLineVoice])
  const activeSprite = useActiveSprite(activeSpeakerId)
  /** 当前气泡立绘情绪：本条标注 → 回溯上场有说话人的情绪 → calm */
  const activeSpriteEmotion = useMemo((): SpriteEmotionKey => {
    const customs = activeSprite?.customEmotions || []
    const cur = vnCurrentBubble?.spriteEmotion
    if (cur) return resolveSpriteEmotionKey(cur, customs)
    const cap = Math.max(0, Math.min(vnBubbles.length - 1, vnBubbleIndex))
    for (let i = cap; i >= 0; i -= 1) {
      const b = vnBubbles[i]
      if (!b) continue
      if (!(b.speaker || b.isSpokenDialogue || b.isInnerThought)) continue
      if (b.spriteEmotion) return resolveSpriteEmotionKey(b.spriteEmotion, customs)
    }
    return 'calm'
  }, [activeSprite?.customEmotions, vnBubbleIndex, vnBubbles, vnCurrentBubble?.spriteEmotion])
  /** 粘性服装：本条 → 回溯上场有套装名的说话人气泡 → 角色默认套 */
  const activeSpriteOutfitKey = useMemo((): string | null => {
    const cur = String(vnCurrentBubble?.spriteOutfitName || '').trim()
    if (cur) return cur
    const cap = Math.max(0, Math.min(vnBubbles.length - 1, vnBubbleIndex))
    for (let i = cap; i >= 0; i -= 1) {
      const b = vnBubbles[i]
      if (!b) continue
      if (!(b.speaker || b.isSpokenDialogue || b.isInnerThought)) continue
      const name = String(b.spriteOutfitName || '').trim()
      if (name) return name
    }
    return activeSprite?.defaultOutfitId || null
  }, [activeSprite?.defaultOutfitId, vnBubbleIndex, vnBubbles, vnCurrentBubble?.spriteOutfitName])
  const activeSpriteImageUrl = useMemo(
    () => resolveSpriteImageUrl(activeSprite, activeSpriteEmotion, activeSpriteOutfitKey),
    [activeSprite, activeSpriteEmotion, activeSpriteOutfitKey],
  )
  const hasNextVnBubble = vnBubbleIndex < vnBubbles.length - 1
  const vnUiLoading = loading || vnSubmitting
  const canVnRollback = useMemo(() => {
    if (!isVn || vnUiLoading) return false
    const plots = currentArchive.plots
    if (plots.length < 2) return false
    const last = plots[plots.length - 1]
    if (last?.type !== 'ai') return false
    const prev = plots[plots.length - 2]
    const nextLen = prev?.type === 'player' ? plots.length - 2 : plots.length - 1
    return nextLen >= 1
  }, [currentArchive.plots, isVn, vnUiLoading])
  /** 最后一条为已完成的 AI 回复时可重生本轮（不删用户输入，仅替换该条 AI 展示稿） */
  const canVnRegenerateRound = useMemo(() => {
    if (!isVn || vnUiLoading) return false
    const plots = currentArchive.plots
    const last = plots[plots.length - 1]
    if (last?.type !== 'ai') return false
    if (regeneratingPlotId) return false
    return true
  }, [currentArchive.plots, isVn, regeneratingPlotId, vnUiLoading])
  const isAwaitingVnAiReply =
    loading &&
    !!latestPlayer &&
    (!latestAi || Number(latestAi.timestamp || 0) < Number(latestPlayer.timestamp || 0))
  const vnBoxLoading = vnStreaming
    ? !String(vnTargetText || '').trim() || !!streamDraft?.thinkingOnly
    : vnUiLoading && !vnTargetText.trim()

  useEffect(() => {
    if (!isVn || !vnStreaming) return
    stopVnLineVoice()
  }, [isVn, stopVnLineVoice, vnStreaming])

  // 流式进行中：气泡索引跟到最新一条，边收边看
  useEffect(() => {
    if (!isVn || !vnStreaming) return
    if (!vnBubbles.length) return
    setVnBubbleIndex(vnBubbles.length - 1)
  }, [isVn, vnStreaming, vnBubbles.length, vnStreamGrowing, vnTargetText])

  // 流式收齐：从跟尾气泡跳回本轮第一句，方便从开头点读
  useLayoutEffect(() => {
    if (!isVn) {
      vnWasStreamingRef.current = false
      vnJumpStartAfterStreamRef.current = false
      return
    }
    const wasStreaming = vnWasStreamingRef.current
    vnWasStreamingRef.current = vnStreaming
    if (!wasStreaming || vnStreaming) return
    vnJumpStartAfterStreamRef.current = true
    vnInstantBubbleIndexRef.current = null
    vnPendingRestoreIndexRef.current = 0
    vnProgressRestoreReadyRef.current = true
    setVnBubbleIndex(0)
    stopVnLineVoice()
  }, [isVn, stopVnLineVoice, vnStreaming])

  useEffect(() => {
    if (!isVn || !vnAutoVoicePlay) return
    if (currentArchive.vnVoiceDisabled) return
    if (vnStreaming) return
    if (!vnCanPlayBubbleVoice) return
    if (vnTyping || vnBoxLoading) return
    if (vnLineVoicePlaying || vnLineVoiceGenerating) return
    if (vnLastAutoVoiceKeyRef.current === vnAutoPlayOnceKey) return
    const key = vnAutoPlayOnceKey
    vnLastAutoVoiceKeyRef.current = key
    void (async () => {
      const ok = await playVnBubbleVoice()
      // 只有真正开始播放才消费本句 key；失败则允许后续自动重试。
      if (!ok && vnLastAutoVoiceKeyRef.current === key) vnLastAutoVoiceKeyRef.current = ''
    })()
  }, [
    isVn,
    playVnBubbleVoice,
    vnAutoVoicePlay,
    vnBoxLoading,
    vnCanPlayBubbleVoice,
    vnLineVoiceGenerating,
    vnLineVoicePlaying,
    vnStreaming,
    vnTyping,
    vnAutoPlayOnceKey,
  ])
  useEffect(() => {
    if (!currentArchive.vnVoiceDisabled) return
    // 一键禁用后立刻停播 + 关闭自动播，避免继续占用资源
    stopVnLineVoice()
    if (vnAutoVoicePlay) setVnAutoVoicePlay(false)
  }, [currentArchive.vnVoiceDisabled, stopVnLineVoice, vnAutoVoicePlay])
  useEffect(() => {
    if (vnAutoVoicePlay) vnLastAutoVoiceKeyRef.current = ''
  }, [vnAutoVoicePlay])

  useLayoutEffect(() => {
    if (!isVn || !currentCharacter.id) return
    if (vnStreaming) return
    const rbKey = vnRollbackJumpStorageKey(currentCharacter.id)
    let ts = 0
    try {
      ts = Number(sessionStorage.getItem(rbKey))
    } catch {
      /* ignore */
    }
    if (!Number.isFinite(ts) || ts <= 0) return
    if (Date.now() - ts > 8000) {
      try {
        sessionStorage.removeItem(rbKey)
      } catch {
        /* ignore */
      }
      return
    }
    const aiId = String(latestAi?.id || '').trim()
    if (!aiId || vnBubbles.length === 0) return
    try {
      sessionStorage.removeItem(rbKey)
    } catch {
      /* ignore */
    }
    const lastIdx = Math.max(0, vnBubbles.length - 1)
    const aiSig = buildVnAiProgressSignature(String(latestAi?.content || ''))
    vnLatestAiIdRef.current = aiId
    vnLatestAiSigRef.current = aiSig
    vnCurrentCharIdRef.current = String(currentCharacter.id || '').trim()
    vnPendingRestoreIndexRef.current = lastIdx
    vnProgressRestoreReadyRef.current = true
    setVnBubbleIndex(lastIdx)
    try {
      const payload = {
        latestAiId: aiId,
        latestAiSig: aiSig,
        bubbleIndex: lastIdx,
        updatedAt: Date.now(),
      }
      localStorage.setItem(vnProgressLsKey(currentCharacter.id), JSON.stringify(payload))
      localStorage.setItem(VN_PROGRESS_GLOBAL_KEY, JSON.stringify(payload))
    } catch {
      /* ignore */
    }
    stopVnLineVoice()
    setVnTyping(false)
  }, [
    currentCharacter.id,
    isVn,
    latestAi?.content,
    latestAi?.id,
    stopVnLineVoice,
    vnBubbles.length,
    vnStreaming,
  ])

  useEffect(() => {
    if (!isVn) return
    if (vnStreaming) return
    // 刚结束流式：强制本轮第一句，勿被旧进度拉回末条
    if (vnJumpStartAfterStreamRef.current) {
      vnJumpStartAfterStreamRef.current = false
      vnPendingRestoreIndexRef.current = 0
      setVnBubbleIndex(0)
      vnProgressRestoreReadyRef.current = true
      const aiId = String(latestAi?.id || '').trim()
      if (aiId) {
        try {
          const payload = {
            latestAiId: aiId,
            latestAiSig: buildVnAiProgressSignature(String(latestAi?.content || '')),
            bubbleIndex: 0,
            updatedAt: Date.now(),
          }
          localStorage.setItem(vnProgressLsKey(currentCharacter.id), JSON.stringify(payload))
          localStorage.setItem(VN_PROGRESS_GLOBAL_KEY, JSON.stringify(payload))
        } catch {
          /* ignore */
        }
      }
      return
    }
    vnProgressRestoreReadyRef.current = false
    vnPendingRestoreIndexRef.current = null
    const key = vnProgressLsKey(currentCharacter.id)
    const aiId = String(latestAi?.id || '').trim()
    const aiSig = buildVnAiProgressSignature(String(latestAi?.content || ''))
    if (!aiId) {
      vnPendingRestoreIndexRef.current = 0
      setVnBubbleIndex(0)
      vnProgressRestoreReadyRef.current = true
      return
    }
    try {
      const raw = localStorage.getItem(key) || localStorage.getItem(VN_PROGRESS_GLOBAL_KEY)
      if (!raw) {
        setVnBubbleIndex(0)
        vnProgressRestoreReadyRef.current = true
        return
      }
      const parsed = JSON.parse(raw) as { latestAiId?: string; latestAiSig?: string; bubbleIndex?: number } | null
      const savedAiId = String(parsed?.latestAiId || '').trim()
      const savedAiSig = String(parsed?.latestAiSig || '').trim()
      const savedIdx = Number(parsed?.bubbleIndex)
      const hitById = !!savedAiId && savedAiId === aiId
      const hitBySig = !!savedAiSig && !!aiSig && savedAiSig === aiSig
      const hitLegacy = !savedAiId && !savedAiSig
      // 同 id 但正文签名与存档不一致（重新生成、编辑、或旧存档无签名→现已有签名）：从本轮首气泡开始
      if (hitById && savedAiSig !== aiSig) {
        vnPendingRestoreIndexRef.current = 0
        setVnBubbleIndex(0)
        vnProgressRestoreReadyRef.current = true
        return
      }
      if (Number.isFinite(savedIdx) && (hitById || hitBySig || hitLegacy)) {
        const restored = Math.max(0, Math.round(savedIdx))
        vnPendingRestoreIndexRef.current = restored
        // 关键：恢复时不依赖当前 bubbles 长度，避免初始化阶段被错误钳到 0
        setVnBubbleIndex(restored)
        vnProgressRestoreReadyRef.current = true
        return
      }
      vnPendingRestoreIndexRef.current = 0
      setVnBubbleIndex(0)
      vnProgressRestoreReadyRef.current = true
    } catch {
      vnPendingRestoreIndexRef.current = 0
      setVnBubbleIndex(0)
      vnProgressRestoreReadyRef.current = true
    }
  }, [isVn, currentCharacter.id, latestAi?.content, latestAi?.id, latestAi?.timestamp, vnBubbles.length, vnStreaming])

  useEffect(() => {
    if (!isVn) return
    if (vnStreaming) return
    if (!vnProgressRestoreReadyRef.current) return
    const pending = vnPendingRestoreIndexRef.current
    if (pending != null && Math.round(vnBubbleIndex) !== pending) return
    if (pending != null && Math.round(vnBubbleIndex) === pending) {
      vnPendingRestoreIndexRef.current = null
    }
    const aiId = String(latestAi?.id || '').trim()
    if (!aiId) return
    if (!vnBubbles.length) return
    const key = vnProgressLsKey(currentCharacter.id)
    const payload = {
      latestAiId: aiId,
      latestAiSig: buildVnAiProgressSignature(String(latestAi?.content || '')),
      // 关键：持久化当前 index 原值，避免在气泡短暂未就绪时覆盖为 0
      bubbleIndex: Math.max(0, Math.round(vnBubbleIndex)),
      updatedAt: Date.now(),
    }
    try {
      localStorage.setItem(key, JSON.stringify(payload))
      localStorage.setItem(VN_PROGRESS_GLOBAL_KEY, JSON.stringify(payload))
    } catch {
      // ignore persistence failures
    }
  }, [isVn, currentCharacter.id, latestAi?.content, latestAi?.id, vnBubbleIndex, vnBubbles.length, vnStreaming])

  const persistVnProgressNow = useCallback((nextIndex: number) => {
    const aiId = String(vnLatestAiIdRef.current || '').trim()
    const aiSig = String(vnLatestAiSigRef.current || '').trim()
    const charId = String(vnCurrentCharIdRef.current || '').trim()
    if (!aiId) return
    const payload = {
      latestAiId: aiId,
      latestAiSig: aiSig,
      bubbleIndex: Math.max(0, Math.round(nextIndex)),
      updatedAt: Date.now(),
    }
    try {
      if (charId) localStorage.setItem(vnProgressLsKey(charId), JSON.stringify(payload))
      localStorage.setItem(VN_PROGRESS_GLOBAL_KEY, JSON.stringify(payload))
    } catch {
      // ignore persistence failures
    }
  }, [])

  const handleVnContinue = useCallback(() => {
    if (vnStreaming) return
    if (vnTyping) {
      vnSkipTypingFnRef.current?.()
      return
    }
    if (hasNextVnBubble) {
      vnInstantBubbleIndexRef.current = null
      setVnBubbleIndex((v) => {
        const next = Math.min(v + 1, Math.max(0, vnBubbles.length - 1))
        persistVnProgressNow(next)
        return next
      })
    }
  }, [hasNextVnBubble, persistVnProgressNow, vnBubbles.length, vnStreaming, vnTyping])

  const canVnJumpToContentEnd = useMemo(() => {
    if (!isVn || vnStreaming || vnUiLoading) return false
    if (!vnBubbles.length) return false
    return vnBubbleIndex < vnBubbles.length - 1 || vnTyping
  }, [isVn, vnBubbleIndex, vnBubbles.length, vnStreaming, vnTyping, vnUiLoading])

  const jumpVnToContentEnd = useCallback(() => {
    if (!canVnJumpToContentEnd) return
    const lastIdx = Math.max(0, vnBubbles.length - 1)
    const aiId = String(latestAi?.id || '').trim()
    const aiSig = buildVnAiProgressSignature(String(latestAi?.content || ''))
    if (aiId) {
      vnLatestAiIdRef.current = aiId
      vnLatestAiSigRef.current = aiSig
      vnCurrentCharIdRef.current = String(currentCharacter.id || '').trim()
    }
    vnInstantBubbleIndexRef.current = lastIdx
    vnPendingRestoreIndexRef.current = lastIdx
    vnProgressRestoreReadyRef.current = true
    setVnBubbleIndex(lastIdx)
    persistVnProgressNow(lastIdx)
    stopVnLineVoice()
    setVnTyping(false)
  }, [
    canVnJumpToContentEnd,
    currentCharacter.id,
    latestAi?.content,
    latestAi?.id,
    persistVnProgressNow,
    stopVnLineVoice,
    vnBubbles,
  ])

  useEffect(() => {
    if (!isVn) return
    const root = vnRootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    const nextX = Math.max(VN_EDGE, rect.width - VN_FAB_SIZE - 16)
    const nextY = Math.max(VN_EDGE, 80)
    setVnFabPos((p) => (p.x === 0 ? { x: nextX, y: nextY } : p))
  }, [isVn])

  const onVnFabPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    vnDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    }
  }

  const onVnFabPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const st = vnDragRef.current
    if (!st || st.pointerId !== e.pointerId) return
    const dx = e.clientX - st.startX
    const dy = e.clientY - st.startY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) st.moved = true
    st.startX = e.clientX
    st.startY = e.clientY
    const rect = vnRootRef.current?.getBoundingClientRect()
    if (!rect) return
    setVnFabPos((p) => {
      const x = Math.max(VN_EDGE, Math.min(rect.width - VN_FAB_SIZE - VN_EDGE, p.x + dx))
      const y = Math.max(VN_EDGE, Math.min(rect.height - VN_FAB_SIZE - VN_EDGE, p.y + dy))
      return { x, y }
    })
  }

  const onVnFabPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const st = vnDragRef.current
    if (st && st.pointerId === e.pointerId && !st.moved) {
      setMenuOpen((v) => !v)
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    vnDragRef.current = null
  }
  const vnSpriteOffsetPx = useMemo(() => {
    if (!activeSprite) return { x: 0, y: 0 }
    const rect = vnRootRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return {
      x: (activeSprite.position.x / 100) * rect.width,
      y: (activeSprite.position.y / 100) * rect.height,
    }
  }, [activeSprite])

  const vnBranchOptions = useMemo(
    () => currentArchive.pendingBranches.slice(0, 3),
    [currentArchive.pendingBranches],
  )
  const branchListLoading = branchesLoading && currentArchive.pendingBranches.length === 0
  const isVnEmpty = vnBubbles.length === 0
  const isLastVnBubble = !isVnEmpty && !hasNextVnBubble
  const shouldShowVnFloatingOptions = isVnEmpty || isLastVnBubble
  const showVnBlockingGeneratingModal = isVn && (vnSubmitting || isAwaitingVnAiReply)
  const handleBranchPick = useCallback(async (x: BranchOption) => {
    stageBranchChoice(x)
    setInput(x.content)
  }, [stageBranchChoice])
  const vnMenuPos = useMemo(() => {
    const rect = vnRootRef.current?.getBoundingClientRect()
    const vw = rect?.width ?? 360
    const vh = rect?.height ?? 640
    let left = vnFabPos.x + VN_FAB_SIZE - VN_MENU_W
    left = Math.max(VN_EDGE, Math.min(vw - VN_MENU_W - VN_EDGE, left))
    let top = vnFabPos.y + VN_FAB_SIZE + 8
    if (top + VN_MENU_H > vh - VN_EDGE) {
      top = vnFabPos.y - VN_MENU_H - 8
    }
    top = Math.max(VN_EDGE, Math.min(vh - VN_MENU_H - VN_EDGE, top))
    return { left, top }
  }, [vnFabPos.x, vnFabPos.y])

  const applyMentionKeyDown = useCallback(
    (
      e: React.KeyboardEvent<HTMLTextAreaElement>,
      text: string,
      setValue: (v: string) => void,
    ) => {
      handleDatingNetworkMentionKeyDown(e, text, (nextText, cursor) => {
        setValue(nextText)
        requestAnimationFrame(() => {
          const el = e.currentTarget
          el.focus()
          el.setSelectionRange(cursor, cursor)
        })
      })
    },
    [],
  )

  const insertQuotePair = (open: string, close: string) => {
    const el = inputRef.current
    const v = input
    const start = el?.selectionStart ?? v.length
    const end = el?.selectionEnd ?? v.length
    const selected = v.slice(start, end)
    const next = v.slice(0, start) + open + selected + close + v.slice(end)
    setInput(next)
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      const pos = selected.length > 0 ? start + open.length + selected.length + close.length : start + open.length
      el.setSelectionRange(pos, pos)
    })
  }

  const lengthTargetNum = (() => {
    const n = Number(lengthTargetChars)
    if (!Number.isFinite(n)) return 500
    return clampDatingLengthTargetChars(n)
  })()

  const narrativeGenOptions = useMemo(
    () => ({
      lengthTargetChars: lengthTargetNum,
      maxContextTokens,
      plotContextInjectMode,
      plotSummaryInjectRounds,
      autoUserReaction: godLocksNoInterrupt ? false : autoUserReaction,
      directorMode: !!currentArchive.directorMode,
      generateParallelOnSend: !!currentArchive.generateParallelOnSend,
      generateIfLineOnSend: !!currentArchive.generateIfLineOnSend,
      thinkingChainEnabled: currentArchive.thinkingChainEnabled !== false,
      plotSseEnabled: apiConfig?.streamEnabled === true,
      consolePromptsEnabled: currentArchive.consolePromptsEnabled !== false,
      commentModeEnabled: currentArchive.commentModeEnabled === true,
      plotArtifactVisualEnabled: currentArchive.plotArtifactVisualEnabled === true,
      plotArtifactVisualPresetId: currentArchive.plotArtifactVisualPresetId?.trim() || 'random',
      plotPace,
      ...(styleTuning.stylePrompt.trim() ? { stylePrompt: styleTuning.stylePrompt.trim() } : {}),
      ...(styleTuning.referenceSnippet.trim() ? { referenceSnippet: styleTuning.referenceSnippet.trim() } : {}),
    }),
    [
      lengthTargetNum,
      maxContextTokens,
      plotContextInjectMode,
      plotSummaryInjectRounds,
      autoUserReaction,
      godLocksNoInterrupt,
      currentArchive.directorMode,
      currentArchive.generateParallelOnSend,
      currentArchive.generateIfLineOnSend,
      currentArchive.thinkingChainEnabled,
      apiConfig?.streamEnabled,
      currentArchive.consolePromptsEnabled,
      currentArchive.commentModeEnabled,
      currentArchive.plotArtifactVisualEnabled,
      currentArchive.plotArtifactVisualPresetId,
      plotPace,
      styleTuning.stylePrompt,
      styleTuning.referenceSnippet,
    ],
  )

  const handleNormalSend = useCallback(async () => {
    const raw = input.trim()
    if (!raw) return
    const ok = await sendPlayerInput(stripDatingNetworkMentionMarkers(raw), perspective, {
      ...narrativeGenOptions,
      presentNetworkCharacterIds: collectDatingNetworkMentionIds(raw),
    })
    if (ok) setInput('')
  }, [input, narrativeGenOptions, perspective, sendPlayerInput])

  const handleVnBranchPick = useCallback(
    async (x: BranchOption) => {
      setVnSubmitting(true)
      stageBranchChoice(x)
      try {
        const ok = await sendPlayerInput(
          stripDatingNetworkMentionMarkers(x.content),
          perspective,
          {
            ...narrativeGenOptions,
            branchContinuationHint: x.nextPrompt,
            presentNetworkCharacterIds: collectDatingNetworkMentionIds(x.content),
          },
        )
        if (ok) {
          setInput('')
        }
      } finally {
        setVnSubmitting(false)
      }
    },
    [narrativeGenOptions, perspective, sendPlayerInput, stageBranchChoice],
  )
  const handleVnCustomGenerate = useCallback(async () => {
    const raw = vnCustomInput.trim()
    if (!raw) return
    const plain = stripDatingNetworkMentionMarkers(raw)
    const mentionIds = collectDatingNetworkMentionIds(raw)
    setVnSubmitting(true)
    try {
      const ok = await sendPlayerInput(plain, perspective, {
        ...narrativeGenOptions,
        presentNetworkCharacterIds: mentionIds,
      })
      if (ok) {
        setVnCustomInput('')
        setInput('')
        setVnCustomInputModalOpen(false)
      }
    } finally {
      setVnSubmitting(false)
    }
  }, [narrativeGenOptions, perspective, sendPlayerInput, vnCustomInput])
  useEffect(() => {
    vnAutoAdvanceRef.current = () => {
      if (hasNextVnBubble) {
        setVnBubbleIndex((v) => {
          const next = Math.min(v + 1, Math.max(0, vnBubbles.length - 1))
          persistVnProgressNow(next)
          return next
        })
      }
    }
  }, [hasNextVnBubble, persistVnProgressNow, vnBubbles.length])

  const openRetryBiasPanel = useCallback((plotId: string) => {
    setRetryTargetPlotId(plotId)
    setRetryBiasOpen(true)
  }, [])

  const confirmRetryWithBias = useCallback(() => {
    const plotId = retryTargetPlotId?.trim()
    if (!plotId) {
      setRetryBiasOpen(false)
      return
    }
    const bias = retryBiasText
    setRetryBiasOpen(false)
    setRetryBiasText('')
    setRetryTargetPlotId(null)
    void regenerateAiPlot(plotId, perspective, narrativeGenOptions, bias)
  }, [narrativeGenOptions, perspective, regenerateAiPlot, retryBiasText, retryTargetPlotId])

  const confirmVnRollback = useCallback(() => {
    setVnRollbackConfirmOpen(false)
    const ok = vnRollbackLastRound()
    if (!ok) showVnToast('暂无上一轮可撤回')
  }, [showVnToast, vnRollbackLastRound])

  const confirmVnRegenerateRound = useCallback(() => {
    setVnRegenerateConfirmOpen(false)
    const plots = currentArchive.plots
    const last = plots[plots.length - 1]
    if (last?.type !== 'ai') return
    void regenerateAiPlot(last.id, perspective, narrativeGenOptions)
  }, [currentArchive.plots, narrativeGenOptions, perspective, regenerateAiPlot])

  const confirmResetArchive = useCallback(() => {
    setResetArchiveConfirmOpen(false)
    setMenuOpen(false)
    setSwitchOpen(false)
    resetCurrentArchive()
  }, [resetCurrentArchive])

  useEffect(() => {
    if (vnAutoTimerRef.current) {
      window.clearTimeout(vnAutoTimerRef.current)
      vnAutoTimerRef.current = null
    }
    if (!isVn || !isAutoPlay || loading || vnTyping || vnStreaming) return
    if (!vnTargetText.trim()) return
    const voiceSyncEnabled = vnAutoVoicePlay && !currentArchive.vnVoiceDisabled
    const audio = vnLineAudioRef.current
    const audioBusy = !!audio && !audio.paused && !audio.ended
    // 关键：只要开了自动语音，就必须等当前语音彻底结束，避免“语音还在播就切下一句”造成误判成旁白在念。
    if (voiceSyncEnabled && (vnLineVoiceGenerating || vnLineVoicePlaying || audioBusy)) return
    let delayMs = 1500
    if (voiceSyncEnabled && vnCanPlayBubbleVoice) {
      const currentKey = String(vnCurrentVoiceKeyRef.current || '').trim()
      if (!currentKey) return
      // 严格串行：必须是“当前句语音已完成”才允许进入 1s 缓冲后切下一句。
      if (vnVoiceDoneKeyRef.current !== currentKey) return
      const elapsed = Date.now() - Number(vnVoiceDoneAtRef.current || 0)
      delayMs = Math.max(0, 1000 - elapsed)
    }
    vnAutoTimerRef.current = window.setTimeout(() => {
      vnAutoAdvanceRef.current()
    }, delayMs)
    return () => {
      if (vnAutoTimerRef.current) {
        window.clearTimeout(vnAutoTimerRef.current)
        vnAutoTimerRef.current = null
      }
    }
  }, [
    currentArchive.vnVoiceDisabled,
    isAutoPlay,
    isVn,
    loading,
    vnAutoVoicePlay,
    vnCanPlayBubbleVoice,
    vnLineVoiceGenerating,
    vnLineVoicePlaying,
    vnStreaming,
    vnTargetText,
    vnTyping,
  ])

  useEffect(() => {
    if (!isVn || !logOpen) return
    requestAnimationFrame(() => {
      const el = vnLogScrollRef.current
      if (!el) return
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    })
  }, [isVn, logOpen, vnLogEntries.length])

  /** 普通剧情页业务动作（无布局 UI；重建布局时挂载此对象） */
  const normalActions = useMemo((): DatingStoryNormalActions => ({
    onBackToSelect,
    input,
    setInput,
    inputRef,
    composerRef,
    feedScrollRef: normalScrollRef,
    loading,
    placeholder: composerPlaceholder,
    onSend: handleNormalSend,
    onInputKeyDown: (e) => applyMentionKeyDown(e, input, setInput),
    onInputFocus: onComposerFocus,
    insertQuotePair,
    openContinueProbe: openContinueProbeSheet,
    handleBranchPick,
    openRetryBiasPanel,
    jumpToPlot,
    perspective,
    setPerspective,
    narrativeGenOptions,
    lengthTargetChars,
    setLengthTargetChars,
    blurPersistLengthTarget,
    maxContextTokens,
    setMaxContextTokens,
    plotContextInjectMode,
    setPlotContextInjectMode,
    plotSummaryInjectRounds,
    setPlotSummaryInjectRounds,
    plotPace,
    toggleThinkingChain,
    thinkingChainEnabled,
    setPlotSseEnabled,
    plotSseEnabled,
    godLocksNoInterrupt,
    autoUserReaction,
    composerCollapsed,
    persistComposerCollapsed,
    keyboardInsetPx,
    keyboardPadPx,
    viewportOffsetTop,
    plotTailVisible,
    persistPlotTail,
    floorsMax,
    currentCharacter,
    currentArchive,
    plots: plotsForStoryFeed,
    displayAvatarUrl,
    regeneratingPlotId,
    branchesLoading,
    languageSettingsValue,
    plotFontSettings,
    plotFontDataUrls,
    storyAppearance,
    setGodPerspective,
    setDirectorMode,
    setMainCharacterOffstage,
    setGenerateParallelOnSend,
    setGenerateIfLineOnSend,
    setConsolePromptsEnabled,
    setCommentModeEnabled,
    setPlotArtifactVisualEnabled,
    setPlotArtifactVisualPresetId,
    setAutoUserReaction,
    setPlotPaceSettings,
    patchDatingLanguageSettings,
    patchDatingPlotFontSettings,
    setPlotFontDataUrls,
    patchStoryAppearance,
    patchPlotImageSettings,
    setMenuOpen,
    setEditOpen,
    setSwitchOpen,
    setResetArchiveConfirmOpen,
    setMode,
    setBranchEnabled,
    setOfflineDanmakuEnabled,
    setCurrentCharacterId,
    characters,
    setHeartWhisperOpen,
    setArchiveWbSheetOpen,
    setWritingPresetsSheetOpen,
    setStyleDrawerOpen,
    setStyleTuning,
    setPlotImageSettingsOpen,
    setDirectorModeHelpOpen,
    updatePlotItem,
    updatePlotStoryTime,
    generatePlotDimension,
    persistPlotDimensionLengthTarget,
    persistIfOutputFormat,
    persistIfInjectOptions,
    setPlotVersionIndex,
    deletePlotItem,
    saveEditedPlotBody,
    regenerateAiPlot,
    plotImageGenEnabled,
    imageGenConfigured,
    plotImageCountNode,
  }), [
    applyMentionKeyDown,
    autoUserReaction,
    blurPersistLengthTarget,
    branchesLoading,
    characters,
    composerCollapsed,
    composerPlaceholder,
    currentArchive,
    currentCharacter,
    maxContextTokens,
    setMaxContextTokens,
    plotContextInjectMode,
    setPlotContextInjectMode,
    plotSummaryInjectRounds,
    setPlotSummaryInjectRounds,
    deletePlotItem,
    displayAvatarUrl,
    floorsMax,
    generatePlotDimension,
    persistPlotDimensionLengthTarget,
    persistIfOutputFormat,
    persistIfInjectOptions,
    godLocksNoInterrupt,
    handleBranchPick,
    handleNormalSend,
    imageGenConfigured,
    input,
    insertQuotePair,
    jumpToPlot,
    keyboardInsetPx,
    keyboardPadPx,
    viewportOffsetTop,
    languageSettingsValue,
    lengthTargetChars,
    loading,
    narrativeGenOptions,
    onBackToSelect,
    openContinueProbeSheet,
    openRetryBiasPanel,
    patchDatingLanguageSettings,
    patchDatingPlotFontSettings,
    patchPlotImageSettings,
    patchStoryAppearance,
    persistComposerCollapsed,
    persistPlotTail,
    perspective,
    plotFontDataUrls,
    plotFontSettings,
    plotImageCountNode,
    plotImageGenEnabled,
    plotPace,
    plotTailVisible,
    plotsForStoryFeed,
    regenerateAiPlot,
    regeneratingPlotId,
    saveEditedPlotBody,
    onComposerFocus,
    setArchiveWbSheetOpen,
    setWritingPresetsSheetOpen,
    setAutoUserReaction,
    setBranchEnabled,
    setCommentModeEnabled,
    setPlotArtifactVisualEnabled,
    setPlotArtifactVisualPresetId,
    setCurrentCharacterId,
    setDirectorMode,
    setDirectorModeHelpOpen,
    setEditOpen,
    setGenerateIfLineOnSend,
    setGenerateParallelOnSend,
    setGodPerspective,
    setHeartWhisperOpen,
    setLengthTargetChars,
    setMainCharacterOffstage,
    setMenuOpen,
    setMode,
    setOfflineDanmakuEnabled,
    setPerspective,
    setPlotFontDataUrls,
    setPlotImageSettingsOpen,
    setPlotPaceSettings,
    setPlotVersionIndex,
    setResetArchiveConfirmOpen,
    setStyleDrawerOpen,
    setStyleTuning,
    setSwitchOpen,
    storyAppearance,
    thinkingChainEnabled,
    toggleThinkingChain,
    plotSseEnabled,
    setPlotSseEnabled,
    updatePlotItem,
    updatePlotStoryTime,
  ])

  return (
    <div className="relative h-full min-h-0 overflow-hidden" style={plotFontCssVars}>
      {!isVn ? (
        <DatingStoryNormalLayout
          actions={normalActions}
          danmakuBullets={offlineDmBullets}
        />
      ) : (
        <motion.div ref={vnRootRef} className="relative h-full" animate={vnViewportShake} initial={false}>
          {vnToast ? (
            <div className="pointer-events-none absolute left-1/2 top-16 z-[80] -translate-x-1/2 rounded-xl bg-white/90 px-4 py-2 text-[13px] text-[#1f2937] shadow-[0_10px_22px_rgba(0,0,0,0.12)] backdrop-blur">
              {vnToast}
            </div>
          ) : null}
          <div className="absolute inset-x-0 top-0 z-[40] flex items-center justify-center gap-2 pt-[max(8px,env(safe-area-inset-top))]">
            <StoryModeSwitch
              mode="vn"
              variant="overlay"
              onModeChange={(next) => {
                if (next === 'normal') {
                  stopVnBgm()
                  setMode('normal')
                }
              }}
            />
          </div>
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-[420ms] ease-out"
            style={{
              backgroundImage: `url(${vnBgCurrentUrl})`,
            }}
          />
          {vnBgPrevUrl ? (
            <motion.div
              className="pointer-events-none absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${vnBgPrevUrl})` }}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
            />
          ) : null}
          <VnRainOverlay active={vnShowRainFx} />
          <div
            className="pointer-events-none absolute inset-0 z-[8] bg-white transition-opacity duration-150"
            style={{ opacity: vnBgFlashOn ? 0.72 : 0 }}
          />
          <motion.div
            className="pointer-events-none absolute inset-0 z-[9]"
            animate={{ opacity: vnFlashbackOn ? 1 : 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            style={{
              boxShadow: 'inset 0 0 120px rgba(255,255,255,0.48), inset 0 0 40px rgba(255,255,255,0.42)',
              background:
                'radial-gradient(ellipse at center, rgba(255,255,255,0.02) 32%, rgba(255,255,255,0.24) 78%, rgba(255,255,255,0.42) 100%)',
            }}
          />
          <div
            className="absolute z-30"
            style={{ left: vnFabPos.x, top: vnFabPos.y }}
          >
            <button
              type="button"
              className="rounded-full border border-stone-200 bg-white/88 p-2.5 text-[#262626] shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-xl"
              onPointerDown={onVnFabPointerDown}
              onPointerMove={onVnFabPointerMove}
              onPointerUp={onVnFabPointerUp}
              onPointerCancel={onVnFabPointerUp}
            >
              <MoreHorizontal className="size-5" />
            </button>
          </div>
          {menuOpen ? (
            <div
              className="absolute z-30 w-56 rounded-xl border border-stone-200 bg-white/92 p-1 shadow-[0_10px_28px_rgba(0,0,0,0.1)] backdrop-blur-xl"
              style={{ left: vnMenuPos.left, top: vnMenuPos.top }}
            >
              <button
                type="button"
                disabled={!canVnJumpToContentEnd}
                title={
                  canVnJumpToContentEnd
                    ? '跳到本轮最后一条气泡（普通转 VN 时可跳过重看）'
                    : '已在本轮末尾，或当前无可跳转内容'
                }
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] ${
                  canVnJumpToContentEnd
                    ? 'text-[#262626] hover:bg-stone-50'
                    : 'cursor-not-allowed text-[#a3a3a3]'
                }`}
                onClick={() => {
                  if (!canVnJumpToContentEnd) return
                  jumpVnToContentEnd()
                  setMenuOpen(false)
                }}
              >
                <SkipForward className="size-3.5 shrink-0 opacity-80" strokeWidth={1.75} />
                跳到内容最后
              </button>
              <button
                type="button"
                disabled={!canVnRollback}
                title={
                  canVnRollback
                    ? '删除本轮输入与生成，气泡回到上一轮最后一句'
                    : '至少经历一轮对话后才可撤回'
                }
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] ${
                  canVnRollback ? 'text-[#262626] hover:bg-stone-50' : 'cursor-not-allowed text-[#a3a3a3]'
                }`}
                onClick={() => {
                  setMenuOpen(false)
                  if (canVnRollback) setVnRollbackConfirmOpen(true)
                }}
              >
                <Undo2 className="size-3.5 shrink-0 opacity-80" strokeWidth={1.75} />
                撤回上一轮
              </button>
              <button
                type="button"
                disabled={!canVnRegenerateRound}
                title={
                  canVnRegenerateRound
                    ? '基于当前设定重新请求 AI，替换本轮最后一条回复'
                    : regeneratingPlotId
                      ? '正在重新生成中'
                      : '需先完成一轮 AI 回复（最后一条为对方发言）'
                }
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] ${
                  canVnRegenerateRound ? 'text-[#262626] hover:bg-stone-50' : 'cursor-not-allowed text-[#a3a3a3]'
                }`}
                onClick={() => {
                  setMenuOpen(false)
                  if (canVnRegenerateRound) setVnRegenerateConfirmOpen(true)
                }}
              >
                <RefreshCw className="size-3.5 shrink-0 opacity-80" strokeWidth={1.75} />
                重新生成此轮
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => {
                  onBackToSelect()
                  setMenuOpen(false)
                }}
              >
                返回约会列表
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => {
                  stopVnBgm()
                  setMode('normal')
                  setMenuOpen(false)
                }}
              >
                切回普通模式
              </button>
              <div className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-[#262626] hover:bg-stone-50">
                <div className="flex items-center gap-1">
                  <span>导演模式</span>
                  <DirectorModeHelpButton
                    onClick={() => {
                      setMenuOpen(false)
                      setDirectorModeHelpOpen(true)
                    }}
                  />
                </div>
                <DatingCapsuleSwitch
                  checked={!!currentArchive.directorMode}
                  onToggle={() => {
                    setDirectorMode(!currentArchive.directorMode)
                  }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] text-[#262626]">
                <div className="min-w-0">
                  <p>接收方式</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#8e8e8e]">
                    {plotSseEnabled
                      ? 'API 已开流式：请求走 SSE，正文边出边显。'
                      : 'API 未开流式：请求整包返回，收齐后一次显示。'}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    plotSseEnabled
                      ? 'bg-sky-50 text-sky-800'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {plotSseEnabled ? '流式' : '整包'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-[#262626] hover:bg-stone-50">
                <span>弹幕模型</span>
                <DatingCapsuleSwitch
                  checked={vnDanmakuModelOn}
                  onToggle={() => {
                    void toggleVnDanmakuModel()
                  }}
                />
              </div>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => {
                  setArchiveWbSheetOpen(true)
                  setMenuOpen(false)
                }}
              >
                档案室世界书
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => {
                  setWritingPresetsSheetOpen(true)
                  setMenuOpen(false)
                }}
              >
                写作预设
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => {
                  setPortraitSetupOpen(true)
                  setMenuOpen(false)
                }}
              >
                立绘设置
              </button>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => {
                  setBgmConfigOpen(true)
                  setMenuOpen(false)
                }}
              >
                BGM配置
              </button>
              <div className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-[#262626] hover:bg-stone-50">
                <span>自动语音播放</span>
                <DatingCapsuleSwitch
                  checked={vnAutoVoicePlay}
                  onToggle={() => {
                    setVnAutoVoicePlay((v) => !v)
                  }}
                />
              </div>
              <div
                className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-[#262626] hover:bg-stone-50"
                title="开启后将禁用 VN 语音合成/播放，并要求模型不输出隐藏语音参数块，以节省 token"
              >
                <span>禁用语音合成</span>
                <DatingCapsuleSwitch
                  checked={!!currentArchive.vnVoiceDisabled}
                  onToggle={() => {
                    const next = !currentArchive.vnVoiceDisabled
                    setVnVoiceDisabled(next)
                    if (next) {
                      stopVnLineVoice()
                      setVnAutoVoicePlay(false)
                    }
                  }}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-[#262626] hover:bg-stone-50">
                <span>剧情分支</span>
                <DatingCapsuleSwitch
                  checked={currentArchive.branchEnabled}
                  onToggle={() => {
                    setBranchEnabled(!currentArchive.branchEnabled)
                  }}
                />
              </div>
            </div>
          ) : null}

        {activeSpeakerId && activeSpriteImageUrl ? (
          // 锚回对话框上方原位（约 170px）；外层吃用户位移/缩放，内层只做入场，避免 animate.y 把位移清零
          <div className="pointer-events-none absolute inset-x-0 bottom-[calc(170px+max(10px,env(safe-area-inset-bottom,0px)))] z-[9] flex justify-center overflow-visible px-4">
            <div
              style={{
                transform: `translate(${vnSpriteOffsetPx.x}px, ${vnSpriteOffsetPx.y}px) scale(${activeSprite?.scale ?? 1})`,
                transformOrigin: 'center bottom',
              }}
            >
              <motion.div
                key={`vn-speaker-sprite-${activeSpeakerId}-${activeSpriteOutfitKey || 'default'}-${activeSpriteEmotion}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <ChromaKeyRenderer
                  imageUrl={activeSpriteImageUrl}
                  chromaKey={activeSprite?.chromaKey ?? { enabled: false, targetColor: '#00FF00', tolerance: 24, edgeSoftness: 18 }}
                  className="max-h-[50dvh] w-auto shadow-[0_12px_28px_rgba(0,0,0,0.12)]"
                />
              </motion.div>
            </div>
          </div>
        ) : null}

          <div className="relative z-10 flex h-full min-h-0 flex-col px-4 pb-[calc(64px+max(10px,env(safe-area-inset-bottom,0px)))]">
            <div className="basis-[65%] shrink-0" />
            <div className="relative">
              {shouldShowVnFloatingOptions ? (
                <div className="pointer-events-auto absolute inset-x-0 bottom-[calc(100%+8px)] z-20">
                  <div className="space-y-2.5">
                    {currentArchive.branchEnabled ? (
                      <>
                        {branchListLoading ? (
                          <div className="space-y-2.5">
                            {Array.from({ length: 3 }).map((_, idx) => (
                              <div
                                key={`vn-branch-loading-${idx}`}
                                className="animate-pulse rounded-xl border border-white/60 bg-white/70 px-3 py-2.5"
                              >
                                <div className="h-3 w-full rounded bg-stone-200/70" />
                              </div>
                            ))}
                          </div>
                        ) : (
                          vnBranchOptions.map((item, idx) => (
                            <button
                              key={item.id}
                              type="button"
                              disabled={vnUiLoading}
                              onClick={() => {
                                void handleVnBranchPick(item)
                              }}
                              className={`w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2.5 text-center text-[14px] leading-[1.75] text-[#1f2937] transition-all hover:bg-white ${
                                idx === 2 ? 'mt-5' : ''
                              }`}
                            >
                              {item.content}
                            </button>
                          ))
                        )}
                      </>
                    ) : null}
                    <button
                      type="button"
                      disabled={vnUiLoading}
                      onClick={() => setVnCustomInputModalOpen(true)}
                      className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2.5 text-center text-[14px] leading-[1.75] text-[#1f2937] transition-all hover:bg-white"
                    >
                      {currentArchive.directorMode ? '自定义输入（导演模式）' : '自定义输入'}
                    </button>
                    {vnUiLoading ? (
                      <div className="flex items-center justify-center gap-2 rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-[13px] text-[#4b5563]">
                        <span>剧情正在生成中...</span>
                        {loading ? (
                          <button
                            type="button"
                            className="rounded-lg border border-stone-300/80 bg-white/90 px-2 py-0.5 text-[12px] font-medium text-stone-700 hover:bg-white"
                            onClick={() => stopPlotGeneration()}
                          >
                            停止
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
              <VNDialogBox
                name={vnDialogName}
                loading={vnBoxLoading}
                fullText={vnBubbleText}
                instant={vnStreaming || vnInstantBubbleIndexRef.current === vnBubbleIndex}
                playSpeed={playSpeed}
                innerVoice={vnBubbleIsInnerThought}
                showNameTag={!!vnBubble.speaker || vnBubbleIsInnerThought}
                canPlayVoice={vnCanPlayBubbleVoice}
                voiceDisabled={!!currentArchive.vnVoiceDisabled}
                voiceGenerating={vnLineVoiceGenerating}
                voicePlaying={vnLineVoicePlaying}
                onToggleVoice={() => {
                  void playVnBubbleVoice()
                }}
                onDisabledVoiceClick={() => showVnToast('已禁用语音合成，可在 VN 菜单关闭后恢复')}
                onContinue={handleVnContinue}
                onTypingChange={setVnTyping}
                skipTypingRef={vnSkipTypingFnRef}
                showContinueHint={!vnBoxLoading && !vnStreaming}
                translationText={vnBubbleTranslationText}
              />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 px-4">
            <div className="mb-2 flex justify-end gap-2">
              <DatingLanguageSettingsButton
                dark
                value={normalizeDatingLanguageSettings({
                  plotOutputLanguage: currentArchive.plotOutputLanguage,
                  dialogueLanguage: currentArchive.dialogueLanguage,
                  innerOsLanguage: currentArchive.innerOsLanguage,
                  dialogueTranslationSyncEnabled: currentArchive.dialogueTranslationSyncEnabled,
                  innerOsTranslationSyncEnabled: currentArchive.innerOsTranslationSyncEnabled,
                  dialogueTranslationLanguage: currentArchive.dialogueTranslationLanguage,
                })}
                onPatch={patchDatingLanguageSettings}
              />
              <DatingPlotFontSettingsButton
                iconOnly
                characterId={currentCharacter.id}
                value={plotFontSettings}
                dataUrlById={plotFontDataUrls}
                onChange={patchDatingPlotFontSettings}
                onDataUrlChange={setPlotFontDataUrls}
                themeStyle={buildStoryRpgThemeStyle(storyAppearance)}
              />
            </div>
            <VNBottomControls
              isAutoPlay={isAutoPlay}
              playSpeed={playSpeed}
              onExit={() => {
                stopVnBgm()
                setMode('normal')
              }}
              onLog={openLog}
              onHeartWhisper={() => setHeartWhisperOpen(true)}
              onToggleAuto={toggleAutoPlay}
              onCycleSpeed={cyclePlaySpeed}
            />
          </div>

          {/* 开流式：不挡对话框，边收边显；未开流式：保留整屏等待弹窗 */}
          {regeneratingPlotId && plotSseEnabled && streamDraft ? (
            <div className="pointer-events-none absolute inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-[130] flex justify-center px-4">
              <div className="pointer-events-auto flex max-w-[min(92vw,360px)] items-center gap-2 rounded-full border border-white/30 bg-black/55 px-3 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur-md">
                <Loader2 className="size-3.5 shrink-0 animate-spin text-white/90" strokeWidth={2} />
                <span className="min-w-0 flex-1 truncate text-[12px] text-white/90">
                  {streamDraft.thinkingOnly
                    ? '思维链生成中…正文将逐字出现'
                    : vnTargetText.trim()
                      ? '重新生成中 · 边出边显'
                      : '重新生成中…'}
                </span>
                <button
                  type="button"
                  className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/25"
                  onClick={() => stopPlotGeneration()}
                >
                  停止
                </button>
              </div>
            </div>
          ) : regeneratingPlotId ? (
            <div
              className="absolute inset-0 z-[130] flex flex-col items-center justify-center gap-3 touch-none bg-black/50 px-6"
              aria-busy="true"
              aria-live="polite"
              role="alertdialog"
              aria-label="正在重新生成剧情"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex max-w-[300px] flex-col items-center rounded-2xl border border-white/25 bg-white/95 px-6 py-8 shadow-[0_16px_48px_rgba(0,0,0,0.22)] backdrop-blur-md">
                <Loader2 className="size-9 animate-spin text-neutral-700" strokeWidth={1.75} />
                <p className="mt-4 text-center text-[15px] font-semibold text-neutral-900">正在重新生成</p>
                <p className="mt-1.5 text-center text-[12px] leading-relaxed text-neutral-500">
                  请稍候，当前无法操作；完成后将从本轮<strong className="font-medium text-neutral-700">第一句对白</strong>开始显示。
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-xl border border-stone-200 bg-white px-4 py-2 text-[13px] font-medium text-stone-700 hover:bg-stone-50"
                  onClick={() => stopPlotGeneration()}
                >
                  停止生成
                </button>
              </div>
            </div>
          ) : null}
        </motion.div>
      )}

      <AnimatePresence>
        {isVn && logOpen ? (
          <motion.div
            className="absolute inset-0 z-[120] flex items-center justify-center bg-black/22 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <motion.div
              className="flex h-[78dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl border border-[#DCC9A6] bg-[#F8F8F6] shadow-[0_22px_60px_rgba(0,0,0,0.16)]"
              initial={{ y: 36, opacity: 0.78, scale: 0.985 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0.86, scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 240, damping: 30, mass: 0.92 }}
            >
              <div
                className="relative flex items-center justify-center border-b border-[#E6D9BF] bg-[#F3F1EC] px-4 py-3"
                style={{ paddingTop: 'max(12px, env(safe-area-inset-top, 0px))' }}
              >
                <p className="text-[12px] tracking-[0.45em] text-[#2F3540]">L O G</p>
                <button
                  type="button"
                  className="absolute right-3 rounded-full border border-[#E1D6BF] bg-[#FCFBF8] p-1.5 text-[#4B5563] transition hover:bg-white"
                  onClick={closeLog}
                  aria-label="关闭历史记录"
                >
                  <ChevronDown className="size-4" strokeWidth={1.5} />
                </button>
              </div>

              <div
                ref={vnLogScrollRef}
                className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5 py-4 [scrollbar-color:rgba(120,130,145,0.35)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#9CA3AF]/40 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5"
              >
                {vnLogEntries.length ? (
                  vnLogEntries.map((entry) => {
                    const canPlayVoice =
                      entry.kind === 'dialogue' &&
                      entry.isUser !== true &&
                      !!entry.speakerId &&
                      entry.speakerId !== '__user__'
                    return (
                      <VnLogItemRenderer
                        key={entry.id}
                        item={entry}
                        canPlayVoice={canPlayVoice}
                        playing={vnLogPlayingId === entry.id && vnLineVoicePlaying}
                        generating={vnLogGeneratingId === entry.id}
                        onPlayVoice={() => {
                          void playCachedLogVoice(entry)
                        }}
                      />
                    )
                  })
                ) : (
                  <p className="py-8 text-center text-[13px] font-light text-[#9CA3AF]">当前还没有可回顾的台词</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {isVn && vnCustomInputModalOpen ? (
        <div className="absolute inset-0 z-50 flex items-end justify-center overflow-hidden bg-black/35 p-3 sm:p-4">
          <div className="flex max-h-[min(92dvh,100%)] w-full min-w-0 max-w-[min(520px,100%)] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-lg">
            <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-4 py-3">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="text-[14px] font-semibold text-stone-900">自定义输入</p>
                <DirectorModeHelpButton onClick={() => setDirectorModeHelpOpen(true)} />
              </div>
              <button
                type="button"
                className="shrink-0 rounded-lg px-2 py-1 text-[13px] text-stone-500 hover:bg-stone-50 hover:text-stone-700"
                onClick={() => setVnCustomInputModalOpen(false)}
              >
                关闭
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-2 overflow-x-hidden overflow-y-auto px-4 py-4">
              <DatingLanguageSettingsButton
                value={normalizeDatingLanguageSettings({
                  plotOutputLanguage: currentArchive.plotOutputLanguage,
                  dialogueLanguage: currentArchive.dialogueLanguage,
                  innerOsLanguage: currentArchive.innerOsLanguage,
                  dialogueTranslationSyncEnabled: currentArchive.dialogueTranslationSyncEnabled,
                  innerOsTranslationSyncEnabled: currentArchive.innerOsTranslationSyncEnabled,
                  dialogueTranslationLanguage: currentArchive.dialogueTranslationLanguage,
                })}
                onPatch={patchDatingLanguageSettings}
                className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-2.5 text-[13px] text-[#262626]"
              />
              <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-1">
                  <p className="text-[13px] font-medium text-[#262626]">导演模式</p>
                </div>
                <WxSwitch
                  on={!!currentArchive.directorMode}
                  aria-label="导演模式"
                  onToggle={() => setDirectorMode(!currentArchive.directorMode)}
                />
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-2.5">
                <p className="mb-2 text-[13px] font-medium text-[#262626]">剧情推进速度</p>
                <DatingPlotPaceSettingsFields value={plotPace} onPatch={setPlotPaceSettings} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <p className="text-[13px] text-[#262626]">上帝视角</p>
                  <WxSwitch
                    on={currentArchive.godPerspective}
                    onToggle={() => setGodPerspective(!currentArchive.godPerspective)}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <p className="text-[13px] text-[#262626]">侧幕叙写</p>
                  <WxSwitch
                    on={!!currentArchive.mainCharacterOffstage}
                    onToggle={() => setMainCharacterOffstage(!currentArchive.mainCharacterOffstage)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <div className="min-w-0 pr-2">
                    <p className="text-[13px] text-[#262626]">思维链</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#8e8e8e]">
                      关闭后跳过自检分册，模型直出正文（更快）
                    </p>
                  </div>
                  <WxSwitch
                    on={thinkingChainEnabled}
                    aria-label="思维链"
                    onToggle={toggleThinkingChain}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <div className="min-w-0 pr-2">
                    <p className="text-[13px] text-[#262626]">接收方式</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#8e8e8e]">
                      {plotSseEnabled
                        ? 'API 已开流式：约会主线边出边显；IF / 平行同样走流式请求，收齐后展示。'
                        : 'API 未开流式：约会 / IF / 平行均为整包请求与整包展示。'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      plotSseEnabled
                        ? 'bg-sky-50 text-sky-800'
                        : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {plotSseEnabled ? '流式' : '整包'}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <p className={`text-[13px] ${godLocksNoInterrupt ? 'text-[#a3a3a3]' : 'text-[#262626]'}`}>抢话</p>
                  <WxSwitch
                    on={!godLocksNoInterrupt && autoUserReaction}
                    disabled={godLocksNoInterrupt}
                    offColor={godLocksNoInterrupt ? '#d6d6d6' : '#cccccc'}
                    onToggle={() => {
                      if (godLocksNoInterrupt) return
                      setAutoUserReaction(!autoUserReaction)
                    }}
                  />
                </div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-[12px] text-[#525252]">目标字数限制</p>
                  <span className="text-[11px] text-[#8e8e8e]">{lengthLabelNode}</span>
                </div>
                <input
                  type="number"
                  min={DATING_AI_LENGTH_TARGET_MIN}
                  max={DATING_AI_LENGTH_TARGET_MAX}
                  step={10}
                  value={lengthTargetChars}
                  onChange={(e) => setLengthTargetChars(e.target.value)}
                  onBlur={() => blurPersistLengthTarget()}
                  className="box-border w-full min-w-0 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[13px] text-[#262626] outline-none focus:border-stone-400"
                  placeholder="如 500"
                />
                <p className="mt-1 break-words text-[10px] leading-snug text-[#9a9a9a]">
                  范围 {DATING_AI_LENGTH_TARGET_MIN} - {DATING_AI_LENGTH_TARGET_MAX}；失焦后写入当前角色存档。VN 下「汉字」含各气泡标签后的对白与旁白，不含语音参数 JSON。
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[12px] text-[#525252]">近端剧情注入</p>
                </div>
                <div className="mb-2 flex min-w-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPlotContextInjectMode('full_text')}
                    className={`rounded-lg border px-2.5 py-1.5 text-[12px] ${
                      plotContextInjectMode === 'full_text'
                        ? 'border-stone-800 bg-stone-800 text-white'
                        : 'border-stone-200 bg-white text-[#525252]'
                    }`}
                  >
                    上下文原文
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlotContextInjectMode('summary')}
                    className={`rounded-lg border px-2.5 py-1.5 text-[12px] ${
                      plotContextInjectMode === 'summary'
                        ? 'border-stone-800 bg-stone-800 text-white'
                        : 'border-stone-200 bg-white text-[#525252]'
                    }`}
                  >
                    近端摘要
                  </button>
                </div>
                {plotContextInjectMode === 'summary' ? (
                  <>
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-[11px] text-[#8e8e8e]">摘要轮数</p>
                      <span className="text-[11px] tabular-nums text-[#8e8e8e]">
                        {plotSummaryInjectRounds}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={DATING_PLOT_SUMMARY_INJECT_ROUNDS_MIN}
                      max={DATING_PLOT_SUMMARY_INJECT_ROUNDS_MAX}
                      step={1}
                      value={plotSummaryInjectRounds}
                      onChange={(e) => setPlotSummaryInjectRounds(Number(e.target.value))}
                      className="box-border w-full min-w-0 accent-stone-700"
                      aria-label="近端摘要轮数"
                    />
                    <p className="mt-1 break-words text-[10px] leading-snug text-[#9a9a9a]">
                      思维溯源③显示「近端 · {plotSummaryInjectRounds} 轮线下摘要」。
                    </p>
                  </>
                ) : (
                  <>
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-[11px] text-[#8e8e8e]">最大上下文 Token</p>
                      <span className="text-[11px] tabular-nums text-[#8e8e8e]">
                        {maxContextTokens.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={DATING_AI_MIN_CONTEXT_TOKENS}
                      max={DATING_AI_MAX_CONTEXT_TOKENS}
                      step={1000}
                      value={maxContextTokens}
                      onChange={(e) => setMaxContextTokens(Number(e.target.value))}
                      className="box-border w-full min-w-0 accent-stone-700"
                      aria-label="最大上下文 Token"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-[#9a9a9a]">
                      <span>{DATING_AI_MIN_CONTEXT_TOKENS.toLocaleString()}</span>
                      <span>{DATING_AI_MAX_CONTEXT_TOKENS.toLocaleString()}</span>
                    </div>
                    <p className="mt-1 break-words text-[10px] leading-snug text-[#9a9a9a]">
                      自最新往历史装填原文；思维溯源③显示「剧情上下文」。
                    </p>
                  </>
                )}
              </div>
              <div className="mb-2 flex min-w-0 flex-wrap items-center gap-2">
                <DatingNetworkMentionControls
                  datingCharacterId={currentCharacter.id}
                  text={vnCustomInput}
                  onTextChange={setVnCustomInput}
                  inputRef={vnCustomInputRef}
                  disabled={loading}
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => openContinueProbeSheet('vn')}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[13px] text-[#262626] transition-all duration-200 hover:border-stone-400 disabled:opacity-50"
                  title="选择续写方向"
                >
                  <PenLine className="size-4" strokeWidth={1.75} />
                  续写方向
                </button>
                <DatingPlotFontSettingsButton
                  iconOnly
                  characterId={currentCharacter.id}
                  value={plotFontSettings}
                  dataUrlById={plotFontDataUrls}
                  onChange={patchDatingPlotFontSettings}
                  onDataUrlChange={setPlotFontDataUrls}
                  themeStyle={buildStoryRpgThemeStyle(storyAppearance)}
                />
              </div>
              <textarea
                ref={vnCustomInputRef}
                value={vnCustomInput}
                onChange={(e) => setVnCustomInput(e.target.value)}
                onKeyDown={(e) => applyMentionKeyDown(e, vnCustomInput, setVnCustomInput)}
                placeholder={
                  currentArchive.mainCharacterOffstage
                    ? '输入你与 NPC/人脉的场景…'
                    : currentArchive.directorMode
                      ? '输入剧情走向…'
                      : '输入已发生的剧情…'
                }
                rows={3}
                enterKeyHint="send"
                autoComplete="off"
                className="box-border max-h-[28vh] min-h-[72px] w-full min-w-0 resize-y rounded-xl border border-stone-200 bg-white px-3 py-2 text-[14px] text-stone-900 outline-none focus:border-stone-400"
              />
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-stone-100 px-4 py-3">
              <button
                type="button"
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-[13px] text-stone-700 hover:bg-stone-50"
                onClick={() => setVnCustomInputModalOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                disabled={loading || !vnCustomInput.trim()}
                className="rounded-xl bg-neutral-900 px-4 py-2 text-[13px] font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
                onClick={() => {
                  void handleVnCustomGenerate()
                }}
              >
                {loading ? '生成中…' : '生成剧情'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editOpen ? (
        <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/35 p-4">
          <div className="w-full max-w-[520px] rounded-2xl border border-stone-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
              <p className="text-[14px] font-semibold text-stone-900">编辑角色卡片</p>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-[13px] text-stone-500 hover:bg-stone-50 hover:text-stone-700"
                onClick={() => setEditOpen(false)}
              >
                关闭
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto px-4 py-4">
              <div className="space-y-2">
                <p className="text-[12px] font-medium text-stone-700">头像</p>
                <div className="grid grid-cols-1 gap-2">
                  <input
                    value={editDraft.avatarUrl}
                    onChange={(e) => setEditDraft((s) => ({ ...s, avatarUrl: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-[14px] text-stone-900 outline-none focus:border-stone-400"
                    placeholder="头像 URL（https://...）"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[12px] font-medium text-stone-700">身份卡外观</p>
                  <label className="flex cursor-pointer items-center gap-2 text-[12px] text-stone-600">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-stone-200 accent-neutral-900"
                      checked={editDraft.cardStyle.showContent}
                      onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, showContent: e.target.checked } }))}
                    />
                    显示内容（不影响返回/菜单）
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <p className="text-[12px] text-stone-500">字体颜色</p>
                    <input
                      type="color"
                      value={editDraft.cardStyle.textColor}
                      onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, textColor: e.target.value } }))}
                      className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                    />
                  </label>
                  <label className="space-y-1">
                    <p className="text-[12px] text-stone-500">背景透明度</p>
                    <input
                      type="range"
                      min={0.15}
                      max={1}
                      step={0.05}
                      value={editDraft.cardStyle.bgOpacity}
                      onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, bgOpacity: Number(e.target.value) } }))}
                      className="w-full accent-neutral-900"
                    />
                  </label>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-[12px] text-stone-600">
                  <input
                    type="checkbox"
                    className="size-4 rounded border-stone-200 accent-neutral-900"
                    checked={editDraft.cardStyle.glass}
                    onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, glass: e.target.checked } }))}
                  />
                  毛玻璃效果
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[12px] text-stone-500">毛玻璃强度</p>
                      <span className="text-[12px] tabular-nums text-stone-600">{Math.round(editDraft.cardStyle.glassBlur)}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      step={1}
                      value={editDraft.cardStyle.glassBlur}
                      onChange={(e) =>
                        setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, glassBlur: Number(e.target.value) } }))
                      }
                      className="w-full accent-neutral-900"
                      disabled={!editDraft.cardStyle.glass}
                    />
                  </label>
                  <div />
                </div>

                <div className="space-y-2">
                  <p className="text-[12px] text-stone-500">背景类型</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'solid' as const, label: '纯色' },
                        { id: 'gradient' as const, label: '渐变' },
                        { id: 'image' as const, label: '图片' },
                      ] as const
                    ).map((x) => (
                      <button
                        key={x.id}
                        type="button"
                        onClick={() => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, bgMode: x.id } }))}
                        className={`rounded-xl border px-3 py-2 text-[12px] transition-all ${
                          editDraft.cardStyle.bgMode === x.id ? 'border-stone-300 bg-stone-100 text-stone-900' : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        {x.label}
                      </button>
                    ))}
                  </div>

                  {editDraft.cardStyle.bgMode === 'solid' ? (
                    <label className="mt-2 block space-y-1">
                      <p className="text-[12px] text-stone-500">纯色</p>
                      <input
                        type="color"
                        value={editDraft.cardStyle.solidColor}
                        onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, solidColor: e.target.value } }))}
                        className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                      />
                    </label>
                  ) : null}

                  {editDraft.cardStyle.bgMode === 'gradient' ? (
                    <div className="mt-2 grid grid-cols-3 gap-3">
                      <label className="space-y-1">
                        <p className="text-[12px] text-stone-500">起</p>
                        <input
                          type="color"
                          value={editDraft.cardStyle.gradientFrom}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, gradientFrom: e.target.value } }))}
                          className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                        />
                      </label>
                      <label className="space-y-1">
                        <p className="text-[12px] text-stone-500">止</p>
                        <input
                          type="color"
                          value={editDraft.cardStyle.gradientTo}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, gradientTo: e.target.value } }))}
                          className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                        />
                      </label>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-[12px] text-stone-500">角度</p>
                          <span className="text-[12px] tabular-nums text-stone-600">{Math.round(editDraft.cardStyle.gradientAngle)}°</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={editDraft.cardStyle.gradientAngle}
                          onChange={(e) =>
                            setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, gradientAngle: Number(e.target.value) } }))
                          }
                          className="h-10 w-full accent-neutral-900"
                        />
                      </div>
                    </div>
                  ) : null}

                  {editDraft.cardStyle.bgMode === 'image' ? (
                    <div className="mt-2 space-y-2">
                      <label className="block space-y-1">
                        <p className="text-[12px] text-stone-500">图片 URL</p>
                        <input
                          value={editDraft.cardStyle.imageUrl}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, imageUrl: e.target.value } }))}
                          className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-[14px] text-stone-900 outline-none focus:border-stone-400"
                          placeholder="https://... 或 data:image/..."
                        />
                      </label>
                      <label className="block">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void onPickCardImageFile(e.target.files?.[0] ?? null)}
                          className="block w-full text-[12px] text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-200 file:bg-white file:px-3 file:py-2 file:text-[12px] file:text-stone-700 hover:file:bg-stone-50"
                        />
                      </label>
                    </div>
                  ) : null}
                </div>

                <div className="mt-2 rounded-2xl border border-stone-200 bg-stone-50 p-3">
                  <p className="mb-2 text-[12px] text-stone-500">预览</p>
                  <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-4" style={{ color: editDraft.cardStyle.textColor }}>
                    <div
                      className="absolute inset-0 rounded-2xl"
                      style={{
                        opacity: editDraft.cardStyle.bgOpacity,
                        backgroundColor: editDraft.cardStyle.bgMode === 'solid' ? editDraft.cardStyle.solidColor : undefined,
                        backgroundImage:
                          editDraft.cardStyle.bgMode === 'gradient'
                            ? `linear-gradient(${editDraft.cardStyle.gradientAngle}deg, ${editDraft.cardStyle.gradientFrom}, ${editDraft.cardStyle.gradientTo})`
                            : editDraft.cardStyle.bgMode === 'image' && editDraft.cardStyle.imageUrl
                              ? `url(${editDraft.cardStyle.imageUrl})`
                              : undefined,
                        backgroundSize: editDraft.cardStyle.bgMode === 'image' ? 'cover' : undefined,
                        backgroundPosition: editDraft.cardStyle.bgMode === 'image' ? 'center' : undefined,
                      }}
                    />
                    {editDraft.cardStyle.glass ? (
                      <div
                        className="absolute inset-0 rounded-2xl"
                        style={{
                          background: 'rgba(255,255,255,0.42)',
                          border: '1px solid rgba(231,229,228,0.75)',
                          backdropFilter: `blur(${Math.max(0, Math.min(40, editDraft.cardStyle.glassBlur))}px)`,
                          WebkitBackdropFilter: `blur(${Math.max(0, Math.min(40, editDraft.cardStyle.glassBlur))}px)`,
                        }}
                      />
                    ) : null}
                    <div className="relative">
                      <p className="text-[14px] font-semibold">{currentCharacter.realName}</p>
                      <p className="mt-1 text-[12px] opacity-70">{currentCharacter.motto}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-3">
                <p className="mb-2 text-[12px] font-medium text-stone-700">标签调试（最末尾）</p>
                <div className="space-y-2">
                  <p className="text-[12px] text-stone-500">标签背景类型</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'solid' as const, label: '纯色' },
                        { id: 'gradient' as const, label: '渐变' },
                        { id: 'image' as const, label: '图片' },
                      ] as const
                    ).map((x) => (
                      <button
                        key={x.id}
                        type="button"
                        onClick={() => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagBgMode: x.id } }))}
                        className={`rounded-xl border px-3 py-2 text-[12px] transition-all ${
                          editDraft.cardStyle.tagBgMode === x.id
                            ? 'border-stone-300 bg-stone-100 text-stone-900'
                            : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        {x.label}
                      </button>
                    ))}
                  </div>

                  {editDraft.cardStyle.tagBgMode === 'solid' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <p className="text-[12px] text-stone-500">背景色</p>
                        <input
                          type="color"
                          value={editDraft.cardStyle.tagSolidColor}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagSolidColor: e.target.value } }))}
                          className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                        />
                      </label>
                      <label className="space-y-1">
                        <p className="text-[12px] text-stone-500">文字色</p>
                        <input
                          type="color"
                          value={editDraft.cardStyle.tagTextColor}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagTextColor: e.target.value } }))}
                          className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                        />
                      </label>
                    </div>
                  ) : null}

                  {editDraft.cardStyle.tagBgMode === 'gradient' ? (
                    <div className="grid grid-cols-3 gap-3">
                      <label className="space-y-1">
                        <p className="text-[12px] text-stone-500">起</p>
                        <input
                          type="color"
                          value={editDraft.cardStyle.tagGradientFrom}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagGradientFrom: e.target.value } }))}
                          className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                        />
                      </label>
                      <label className="space-y-1">
                        <p className="text-[12px] text-stone-500">止</p>
                        <input
                          type="color"
                          value={editDraft.cardStyle.tagGradientTo}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagGradientTo: e.target.value } }))}
                          className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                        />
                      </label>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-[12px] text-stone-500">角度</p>
                          <span className="text-[12px] tabular-nums text-stone-600">{Math.round(editDraft.cardStyle.tagGradientAngle)}°</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={editDraft.cardStyle.tagGradientAngle}
                          onChange={(e) =>
                            setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagGradientAngle: Number(e.target.value) } }))
                          }
                          className="w-full accent-neutral-900"
                        />
                      </div>
                    </div>
                  ) : null}

                  {editDraft.cardStyle.tagBgMode === 'image' ? (
                    <div className="space-y-2">
                      <label className="block space-y-1">
                        <p className="text-[12px] text-stone-500">图片 URL</p>
                        <input
                          value={editDraft.cardStyle.tagImageUrl}
                          onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagImageUrl: e.target.value } }))}
                          className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-[14px] text-stone-900 outline-none focus:border-stone-400"
                          placeholder="https://... 或 data:image/..."
                        />
                      </label>
                      <label className="block">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void onPickTagImageFile(e.target.files?.[0] ?? null)}
                          className="block w-full text-[12px] text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-200 file:bg-white file:px-3 file:py-2 file:text-[12px] file:text-stone-700 hover:file:bg-stone-50"
                        />
                      </label>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <p className="text-[12px] text-stone-500">文字色</p>
                      <input
                        type="color"
                        value={editDraft.cardStyle.tagTextColor}
                        onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagTextColor: e.target.value } }))}
                        className="h-10 w-full rounded-xl border border-stone-200 bg-white px-2 py-1"
                      />
                    </label>
                    <label className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-[12px] text-stone-500">背景透明度</p>
                        <span className="text-[12px] tabular-nums text-stone-600">{Math.round(editDraft.cardStyle.tagBgOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={1}
                        step={0.05}
                        value={editDraft.cardStyle.tagBgOpacity}
                        onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagBgOpacity: Number(e.target.value) } }))}
                        className="w-full accent-neutral-900"
                      />
                    </label>
                  </div>
                </div>
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-stone-500">圆角</p>
                    <span className="text-[12px] tabular-nums text-stone-600">
                      {editDraft.cardStyle.tagRadius >= 999 ? '胶囊' : `${Math.round(editDraft.cardStyle.tagRadius)}px`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    step={1}
                    value={Math.min(15, editDraft.cardStyle.tagRadius)}
                    onChange={(e) => setEditDraft((s) => ({ ...s, cardStyle: { ...s.cardStyle, tagRadius: Number(e.target.value) } }))}
                    className="w-full accent-neutral-900"
                  />
                  <label className="mt-2 flex cursor-pointer items-center gap-2 text-[12px] text-stone-600">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-stone-200 accent-neutral-900"
                      checked={editDraft.cardStyle.tagRadius >= 999}
                      onChange={(e) =>
                        setEditDraft((s) => ({
                          ...s,
                          cardStyle: { ...s.cardStyle, tagRadius: e.target.checked ? 999 : Math.min(10, s.cardStyle.tagRadius) },
                        }))
                      }
                    />
                    胶囊
                  </label>
                </div>
                <div className="mt-3 rounded-2xl border border-stone-200 bg-stone-50 p-3">
                  <p className="mb-2 text-[12px] text-stone-500">标签预览</p>
                  <div className="flex flex-wrap gap-2">
                    {currentCharacter.identityTags.slice(0, 5).map((t) => {
                      const parsed = parseIdentityTag(t)
                      if (!parsed.text) return null
                      if (parsed.isPainPoint) {
                        return (
                          <span
                            key={t}
                            className="px-2.5 py-1 text-[11px] font-medium"
                            style={{
                              background: '#fee2e2',
                              border: '1px solid #fecaca',
                              color: '#b91c1c',
                              borderRadius: editDraft.cardStyle.tagRadius,
                            }}
                          >
                            {parsed.text}
                          </span>
                        )
                      }
                      return (
                        <span
                          key={t}
                          className="px-2.5 py-1 text-[11px] font-medium"
                          style={{
                            opacity: editDraft.cardStyle.tagBgOpacity,
                            backgroundColor: editDraft.cardStyle.tagBgMode === 'solid' ? editDraft.cardStyle.tagSolidColor : undefined,
                            backgroundImage:
                              editDraft.cardStyle.tagBgMode === 'gradient'
                                ? `linear-gradient(${editDraft.cardStyle.tagGradientAngle}deg, ${editDraft.cardStyle.tagGradientFrom}, ${editDraft.cardStyle.tagGradientTo})`
                                : editDraft.cardStyle.tagBgMode === 'image' && editDraft.cardStyle.tagImageUrl
                                  ? `url(${editDraft.cardStyle.tagImageUrl})`
                                  : undefined,
                            backgroundSize: editDraft.cardStyle.tagBgMode === 'image' ? 'cover' : undefined,
                            backgroundPosition: editDraft.cardStyle.tagBgMode === 'image' ? 'center' : undefined,
                            color: editDraft.cardStyle.tagTextColor,
                            borderRadius: editDraft.cardStyle.tagRadius,
                          }}
                        >
                          {parsed.text}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-stone-100 px-4 py-3">
              <button
                type="button"
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-[14px] text-stone-700 hover:bg-stone-50"
                onClick={() => setEditOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="rounded-xl bg-neutral-900 px-4 py-2 text-[14px] font-medium text-white hover:bg-neutral-800"
                onClick={() => {
                  updateCharacter(currentCharacter.id, {
                    avatarUrl: editDraft.avatarUrl.trim() || currentCharacter.avatarUrl,
                    cardStyle: editDraft.cardStyle,
                  })
                  setEditOpen(false)
                }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <SpriteEditorPage
        open={portraitSetupOpen}
        actors={spriteActors}
        onClose={() => setPortraitSetupOpen(false)}
      />
      {showVnBlockingGeneratingModal ? (
        <div className="absolute inset-0 z-[130] flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
          <div className="mx-6 w-full max-w-[320px] rounded-2xl border border-white/35 bg-white/85 px-5 py-4 text-center shadow-[0_18px_44px_rgba(0,0,0,0.22)]">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#c7ced9] border-t-[#111827]" />
            <p className="text-[15px] font-medium text-[#111827]">剧情正在生成中</p>
            <p className="mt-1 text-[12px] text-[#4b5563]">请稍候，生成完成后将自动继续</p>
            {loading ? (
              <button
                type="button"
                className="mt-3 rounded-xl border border-stone-200 bg-white px-4 py-2 text-[13px] font-medium text-stone-700 hover:bg-stone-50"
                onClick={() => stopPlotGeneration()}
              >
                停止生成
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {bgmConfigOpen ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-[420px] rounded-2xl border border-stone-200 bg-white p-4 shadow-lg">
            <p className="text-[15px] font-semibold text-stone-900">BGM配置</p>
            <p className="mt-2 text-[13px] leading-relaxed text-stone-600">
              当前已接入 VN 自动切歌。
              {vnBgmCurrentName ? `正在播放：${vnBgmCurrentName}。` : vnBgmAwaitingGesture ? '等待你的首次点击后播放 BGM。' : '当前暂无播放。'}
              你可以继续往 BGM 文件夹放歌；按剧情氛围节点切歌（不是跟背景图绑死），切换时会淡入淡出。
            </p>
            <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5">
              <div className="flex items-center justify-between text-[12px] text-stone-700">
                <span>BGM音量</span>
                <span>
                  {Math.round(vnBgmVolumeBalance) === 0
                    ? '持平'
                    : `${Math.round(vnBgmVolumeBalance) > 0 ? '+' : ''}${Math.round(vnBgmVolumeBalance)}%`}
                </span>
              </div>
              <input
                type="range"
                min={VN_BGM_BALANCE_MIN}
                max={VN_BGM_BALANCE_MAX}
                step={1}
                value={Math.round(vnBgmVolumeBalance)}
                onChange={(e) => {
                  const balance = clampVnBgmBalance(Number(e.target.value))
                  updateVnBgmVolumeScale(toVnBgmVolumeScale(balance))
                }}
                className="mt-2 w-full accent-neutral-900"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-stone-500">
                <span>更小</span>
                <span>居中=持平</span>
                <span>更大</span>
              </div>
              <p className="mt-1 text-[11px] text-stone-500">仅影响 VN 背景音乐，不影响对白语音音量。</p>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                className="rounded-lg bg-neutral-900 px-3 py-1.5 text-[12px] text-white"
                onClick={() => setBgmConfigOpen(false)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {vnRollbackConfirmOpen ? (
        <div
          className="absolute inset-0 z-[52] flex items-center justify-center bg-black/35 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vn-rollback-confirm-title"
          onClick={() => setVnRollbackConfirmOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl border border-stone-200 bg-white p-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <p id="vn-rollback-confirm-title" className="text-center text-[16px] font-semibold text-[#262626]">
              确认撤回上一轮？
            </p>
            <p className="mt-2 text-center text-[12px] leading-relaxed text-[#737373]">
              将删除你的最后一条输入与本轮 AI 回复，对话气泡回到上一轮末尾。此操作不可撤销。
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => setVnRollbackConfirmOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="rounded-xl bg-neutral-900 px-4 py-2 text-[13px] font-medium text-white hover:bg-neutral-800"
                onClick={confirmVnRollback}
              >
                确认撤回
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {vnRegenerateConfirmOpen ? (
        <div
          className="absolute inset-0 z-[52] flex items-center justify-center bg-black/35 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vn-regen-confirm-title"
          onClick={() => setVnRegenerateConfirmOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl border border-stone-200 bg-white p-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <p id="vn-regen-confirm-title" className="text-center text-[16px] font-semibold text-[#262626]">
              重新生成此轮内容？
            </p>
            <p className="mt-2 text-center text-[12px] leading-relaxed text-[#737373]">
              将按当前视角与长度等设定重新请求 AI，<span className="font-medium text-[#404040]">新生成结果会直接覆盖</span>
              当前可见的本轮对方回复；你的输入不会删除。若介意当前稿，请先自行复制备份。
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-[13px] text-[#262626] hover:bg-stone-50"
                onClick={() => setVnRegenerateConfirmOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="rounded-xl bg-neutral-900 px-4 py-2 text-[13px] font-medium text-white hover:bg-neutral-800"
                onClick={confirmVnRegenerateRound}
              >
                确认重新生成
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {resetArchiveConfirmOpen ? (
        <div
          className="absolute inset-0 z-[52] flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.32)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-archive-confirm-title"
          onClick={() => setResetArchiveConfirmOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-2xl border p-4 shadow-[0_16px_48px_rgba(0,0,0,0.18)]"
            style={{
              ...buildStoryRpgThemeStyle(storyAppearance),
              minHeight: 'auto',
              height: 'auto',
              background: 'var(--sr-panel-elevated)',
              color: 'var(--sr-text)',
              borderColor: 'var(--sr-border)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p
              id="reset-archive-confirm-title"
              className="text-center font-[family-name:var(--sr-font-serif)] text-[16px] font-semibold tracking-wide text-[var(--sr-text)]"
            >
              重置当前角色进度？
            </p>
            <p className="mt-2 text-center text-[12px] leading-relaxed text-[var(--sr-text-muted)]">
              将清空
              <span className="font-medium text-[var(--sr-text)]">
                {currentCharacter.realName?.trim() || '当前角色'}
              </span>
              的全部线下约会剧情、分支记录与相关进度，并恢复为初始状态。此操作不可撤销。
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                className="rounded-full border border-[var(--sr-border)] bg-[var(--sr-panel)] px-4 py-2 text-[13px] text-[var(--sr-text-soft)] transition hover:border-[var(--sr-gold)]/35 hover:text-[var(--sr-text)]"
                onClick={() => setResetArchiveConfirmOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="rounded-full bg-[var(--sr-gold)] px-4 py-2 text-[13px] font-medium text-[var(--sr-gold-on)] transition hover:opacity-90"
                onClick={confirmResetArchive}
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <DatingContinueProbeSheet
        open={continueProbeOpen}
        onClose={() => setContinueProbeOpen(false)}
        target={continueProbeTarget}
        onApply={applyContinueProbeToInput}
        showToast={showHeartWhisperToast}
        apiConfig={apiConfig}
        character={currentCharacter}
        plots={currentArchive.plots}
        playerDisplayName={vnUserDisplayName}
        godPerspective={!!currentArchive.godPerspective}
        mainCharacterOffstage={!!currentArchive.mainCharacterOffstage}
        isVnMode={currentArchive.modePreference === 'vn'}
        theme={!isVn ? 'story' : 'classic'}
        themeStyle={!isVn ? buildStoryRpgThemeStyle(storyAppearance) : undefined}
      />

      {retryBiasOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-[280] flex items-center justify-center px-4"
              style={{ background: 'rgba(0,0,0,0.28)' }}
              onClick={() => {
                setRetryBiasOpen(false)
                setRetryBiasText('')
                setRetryTargetPlotId(null)
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="dating-retry-bias-title"
                className="w-full max-w-[420px] overflow-hidden rounded-2xl border p-4 shadow-[0_16px_48px_rgba(0,0,0,0.18)]"
                style={{
                  ...buildStoryRpgThemeStyle(storyAppearance),
                  minHeight: 'auto',
                  height: 'auto',
                  background: 'var(--sr-panel-elevated)',
                  color: 'var(--sr-text)',
                  borderColor: 'var(--sr-border)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <p
                  id="dating-retry-bias-title"
                  className="text-center font-[family-name:var(--sr-font-serif)] text-[16px] font-semibold tracking-wide text-[var(--sr-text)]"
                >
                  重新回复偏向
                </p>
                <p className="mt-1.5 text-center text-[12px] leading-relaxed text-[var(--sr-text-muted)]">
                  选填本轮剧情方向；确认后将按该偏向重生回复。
                </p>
                <textarea
                  value={retryBiasText}
                  onChange={(e) => setRetryBiasText(e.target.value.slice(0, 320))}
                  rows={5}
                  maxLength={320}
                  placeholder="例：对白更直接一点，减少环境描写，先把冲突点说开。"
                  className="mt-3 w-full resize-y rounded-xl border border-[var(--sr-border)] bg-[var(--sr-panel)] px-3 py-3 text-[13px] leading-relaxed text-[var(--sr-text)] outline-none placeholder:text-[var(--sr-text-faint)] focus:border-[var(--sr-gold)]/45"
                />
                <p className="mt-1 text-right text-[11px] text-[var(--sr-text-muted)]">
                  {retryBiasText.length}/320
                </p>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-[var(--sr-border)] bg-[var(--sr-panel)] px-4 py-2 text-[13px] text-[var(--sr-text-soft)] transition hover:border-[var(--sr-gold)]/35 hover:text-[var(--sr-text)]"
                    onClick={() => {
                      setRetryBiasOpen(false)
                      setRetryBiasText('')
                      setRetryTargetPlotId(null)
                    }}
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-[var(--sr-gold)] px-4 py-2 text-[13px] font-medium text-[var(--sr-gold-on)] transition hover:opacity-90"
                    onClick={confirmRetryWithBias}
                  >
                    确认重试
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      <StyleSettingsDrawer
        open={styleDrawerOpen}
        characterId={currentCharacter.id}
        onClose={() => setStyleDrawerOpen(false)}
        onSaved={(v) => setStyleTuning(v)}
      />

      <DatingArchiveWorldbookSheet
        open={archiveWbSheetOpen}
        onClose={() => setArchiveWbSheetOpen(false)}
        themeStyle={buildStoryRpgThemeStyle(storyAppearance)}
      />

      <DatingWritingPresetsSheet
        open={writingPresetsSheetOpen}
        onClose={() => setWritingPresetsSheetOpen(false)}
        themeStyle={buildStoryRpgThemeStyle(storyAppearance)}
      />

      <DatingPlotImageSettingsSheet
        open={plotImageSettingsOpen}
        onClose={() => setPlotImageSettingsOpen(false)}
        characterId={currentCharacter.id}
        playerIdentityId={playerIdentityIdForRefs}
        plotImageGenEnabled={plotImageGenEnabled}
        plotImageCountMin={currentArchive.plotImageCountMin}
        plotImageCountMax={currentArchive.plotImageCountMax}
        onPatch={(patch) => patchPlotImageSettings(patch)}
      />

      {heartWhisperToast ? (
        <div className="pointer-events-none fixed left-1/2 top-[72px] z-[1350] max-w-[min(520px,calc(100vw-32px))] -translate-x-1/2 rounded-xl bg-white/95 px-4 py-2 text-center text-[13px] text-[#1f2937] shadow-[0_10px_22px_rgba(0,0,0,0.12)] backdrop-blur">
          {heartWhisperToast}
        </div>
      ) : null}

      {createPortal(<WeChatCenterToast message={thinkingChainToast} />, document.body)}

      <HeartWhisperModal
        open={heartWhisperOpen}
        loading={heartWhisperLoading}
        data={heartWhisperData}
        characterName={currentCharacter.realName?.trim() || undefined}
        generateError={heartWhisperGenerateError}
        onDismissGenerateError={() => setHeartWhisperGenerateError(null)}
        onClose={() => {
          setHeartWhisperOpen(false)
          setHeartWhisperGenerateError(null)
        }}
        onGenerate={() => {
          void generateHeartWhisper()
        }}
      />

      {plotGenBackgroundHint
        ? createPortal(
            <div
              className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[9400] flex -translate-x-1/2 items-center gap-2 rounded-full border border-stone-200/90 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-sm"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="size-4 shrink-0 animate-spin text-stone-600" strokeWidth={2} aria-hidden />
              <span className="text-[13px] font-medium text-stone-800">
                「{currentCharacter.realName}」剧情生成中…
              </span>
              <button
                type="button"
                className="ml-0.5 shrink-0 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[12px] font-medium text-stone-700 hover:bg-stone-100"
                onClick={() => stopPlotGeneration()}
              >
                停止
              </button>
            </div>,
            document.body,
          )
        : null}
      {offlinePlotGenBlocking
        ? createPortal(
            <div
              className="fixed inset-0 z-[9500] flex items-center justify-center bg-black/45 p-6 backdrop-blur-[2px]"
              role="alertdialog"
              aria-modal="true"
              aria-busy="true"
              aria-labelledby="offline-plot-gen-title"
            >
              <div className="w-full max-w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-stone-200/90 bg-white px-5 py-6 text-center shadow-2xl">
                <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-stone-100">
                  <Loader2 className="size-6 animate-spin text-stone-700" strokeWidth={1.75} aria-hidden />
                </div>
                <p id="offline-plot-gen-title" className="mt-4 text-[15px] font-semibold text-stone-900">
                  {offlinePlotGenCaption}
                </p>
                <p className="mt-2 text-[12px] leading-relaxed text-stone-500">分支生成中，请稍候</p>
              </div>
            </div>,
            document.body,
          )
        : null}
      <DirectorModeHelpPanel open={directorModeHelpOpen} onClose={() => setDirectorModeHelpOpen(false)} />
    </div>
  )
}

