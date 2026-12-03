/**
 * IF 线上下文注入：
 * 固定 — char/user 完整人设+世界书、全局档案室、人生账本、文心线下提示词（或系统默认）
 * 可选 — 最近线上/线下 AI 轮、NPC 人脉完整人设
 */
import { buildWorldbookContext } from '../../../worldbook/buildWorldbookContext'
import { getWorldbookLoreEntriesSnapshot } from '../../../worldbook/worldbookLoreStore'
import { resolveOfflineReplyStyleAppendix } from '../../thinkingChain/cotAssemble'
import { personaDb } from '../newFriendsPersona/idb'
import type { Character, PlayerIdentity } from '../newFriendsPersona/types'
import { loadPairLifePromptContext } from '../lifeMutable/load'
import { buildCharacterCard, buildWorldBookText } from '../wechatChatAi'
import { buildDatingWechatBlockRelationAppendix } from '../wechatBlock'
import { formatRecentAiRoundsPrivateChatByCharacter } from '../memory/recentAiRoundsReferencePrompt'
import { selectRecentDatingPlotsAiRoundWindow } from '../memory/memorySummaryRetention'
import { loadDatingPlotsFromKv } from '../unifiedMemoryAutoSummary'
import {
  buildOfflineDatingSlimMustInjectBody,
} from './offlineDatingMustInjectPrompts'
import { getActiveCustomWritingInjectBody } from './datingWritingPresetStore'
import { loadDatingNpcNetworkPromptBlock } from './datingNpcNetworkPrompt'
import { resolveOfflineDatingArchiveContext } from './offlineDatingArchiveResolve'
import { buildRecentOfflinePlotInjectBody } from './loadOfflineDatingPlotsForWechatPrompt'
import { resolvePlotSummaryTitle } from './plotSummaryTitle'
import { listAllLinkedMemoryEligibleCharacters } from '../memory/linkedMemoryEligiblePeers'
import {
  normalizeDatingIfInjectOptions,
  type CharacterInfo,
  type DatingIfInjectOptions,
} from './types'

const CHAR_BIO_MAX = 4000
const CHAR_WB_MAX = 12_000
const PLAYER_BIO_MAX = 4000
const PLAYER_WB_MAX = 12_000
const ONLINE_RECENT_CHAR_CAP = 14_000
const OFFLINE_RECENT_CHAR_CAP = 16_000
const OFFLINE_SUMMARY_LINE_MAX = 120

export type DatingIfWritingSource = 'wenxin' | 'dating_custom' | 'default'

export type DatingIfInjectContext = {
  characterPersonaBlock: string
  playerPersonaBlock: string
  archiveWorldbookBlock: string
  lifeLedgerBlock: string
  writingPromptBlock: string
  writingSource: DatingIfWritingSource
  onlineRecentBlock: string
  offlineRecentBlock: string
  npcNetworkBlock: string
  options: Required<DatingIfInjectOptions>
}

function buildPlayerPersonaBlock(
  identity: PlayerIdentity | null,
  datingCharacterName: string,
  lifeOverlay?: {
    name?: string
    age?: number
    gender?: PlayerIdentity['gender']
    identity?: string
  } | null,
): string {
  const deixisRule =
    `指代规则：玩家台词里的「你/你的」默认指向约会对象（${datingCharacterName}）一方；「我/我的」指玩家本人。` +
    '禁止把「你的经纪人/你的同事」误写成玩家职业。'
  if (!identity) {
    return (
      `【用户身份卡】未绑定。称呼玩家时默认用「你」，不要编造姓名、职业或头衔。` +
      `亦**禁止**臆造 {{user}} 的体质/忌口/口味；无明文依据时勿写成永久设定。${deixisRule}`
    )
  }
  const name = lifeOverlay?.name?.trim() || identity.name?.trim()
  const role = lifeOverlay?.identity?.trim() || identity.identity?.trim()
  const head = name ? `称呼参考（供对白称呼，非旁白代词硬性规定）：${name}；` : ''
  const occ = role ? `职业/身份：${role}；` : ''
  const detailCard = `\n【用户身份档案·细节】\n${buildCharacterCard(identity, {
    bioMaxChars: PLAYER_BIO_MAX,
    lifeOverlay: lifeOverlay ?? undefined,
  })}`
  const wbBlock = (() => {
    const t = buildWorldBookText(identity, PLAYER_WB_MAX, { voice: 'player_identity' }).trim()
    return t ? `\n【用户身份·世界书】\n${t}` : ''
  })()
  const occupationIronRule = role
    ? `【玩家身份铁律·最高优先级】凡描写**玩家本人（{{user}}）**的社会身份、职业、称谓，**必须以本卡「职业/身份：${role}」及下方【用户身份·世界书】/可变人生为准**。\n`
    : `【玩家身份铁律】凡涉及**玩家本人（{{user}}）**的身份与职业，须以本卡与【用户身份·世界书】/可变人生为准；无写明的职务**禁止**臆造。\n`
  const playerFactIronRule =
    `【玩家事实铁律·最高优先级】{{user}} 的体质/健康、忌口与口味、习惯癖好、家庭/过往细节：` +
    `**仅可**使用本卡、【用户身份·世界书】、可变人生、本轮玩家输入、或近期剧情中**明文已出现**的内容。` +
    `**禁止**套模板臆造上述设定。\n`
  return (
    `【用户身份卡 · 须完整参考（高于约会对象档案中对玩家的模糊猜测）】` +
    `身份与**玩家侧**世界书条目均描述**玩家本人**；与约会对象「${datingCharacterName}」的人设、世界书勿混写。${head}${occ}\n` +
    `${occupationIronRule}` +
    `${playerFactIronRule}` +
    `${deixisRule}` +
    detailCard +
    wbBlock
  )
}

async function buildCharacterPersonaBlock(
  character: CharacterInfo,
  lifeOverlay: {
    name?: string
    age?: number
    gender?: Character['gender']
    identity?: string
  } | null,
): Promise<{ profileCore: string; worldBook: string; blockAppendix: string }> {
  const mainCharRow = await personaDb.getCharacter(character.id).catch(() => null)
  const profileCore = mainCharRow
    ? buildCharacterCard(mainCharRow, {
        bioMaxChars: CHAR_BIO_MAX,
        lifeOverlay,
      })
    : [
        `姓名/常用称呼：${lifeOverlay?.name?.trim() || character.realName}`,
        typeof lifeOverlay?.age === 'number' ? `年龄：${lifeOverlay.age}` : `年龄：${character.age}`,
        `标签：${character.identityTags.join('、') || '无'}`,
        `设定摘要：${character.prompt}`,
      ]
        .filter(Boolean)
        .join('\n')
  const worldBook = mainCharRow
    ? buildWorldBookText(mainCharRow, CHAR_WB_MAX).trim()
    : ''
  const blockAppendix = buildDatingWechatBlockRelationAppendix(mainCharRow)
  return { profileCore, worldBook, blockAppendix }
}

function resolveIfWritingPrompt(macro?: {
  userName?: string
  charName?: string
}): { block: string; source: DatingIfWritingSource } {
  const datingCustom = getActiveCustomWritingInjectBody()
  if (typeof datingCustom === 'string' && datingCustom.trim()) {
    return {
      block: buildOfflineDatingSlimMustInjectBody({ customWritingPrompt: datingCustom }),
      source: 'dating_custom',
    }
  }
  const wenxin = resolveOfflineReplyStyleAppendix({
    userName: macro?.userName,
    charName: macro?.charName,
    expandNames: true,
  })
  if (wenxin?.trim()) {
    return {
      block: buildOfflineDatingSlimMustInjectBody({ replyStyleOverride: wenxin }),
      source: 'wenxin',
    }
  }
  return {
    block: buildOfflineDatingSlimMustInjectBody({}),
    source: 'default',
  }
}

async function buildOfflineRecentSummaryBlock(
  characterId: string,
  peerDisplayName: string | null | undefined,
  retainAiRounds: number,
): Promise<string> {
  const cid = characterId.trim()
  if (!cid || retainAiRounds <= 0) return ''
  try {
    const ctx = await resolveOfflineDatingArchiveContext(cid)
    if (!ctx) return ''
    const plots = await loadDatingPlotsFromKv(ctx.archiveCharacterId)
    if (!plots.length) return ''
    const window = selectRecentDatingPlotsAiRoundWindow(plots, retainAiRounds)
    const peerLabel =
      peerDisplayName?.trim() || (ctx.perspective?.name ?? '').trim() || '对方'
    const lines: string[] = []
    for (const p of window) {
      if (p.type === 'player') {
        const body = String(p.content ?? '').replace(/\s+/g, ' ').trim()
        if (!body) continue
        lines.push(
          `- [玩家] ${body.slice(0, OFFLINE_SUMMARY_LINE_MAX)}${body.length > OFFLINE_SUMMARY_LINE_MAX ? '…' : ''}`,
        )
        continue
      }
      if (p.type !== 'ai') continue
      const title = resolvePlotSummaryTitle(p as import('./types').PlotItem).trim()
      const fallback = String(p.content ?? '')
        .replace(/<thinking>[\s\S]*?<\/thinking>/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
      const text =
        title ||
        (fallback
          ? `${fallback.slice(0, OFFLINE_SUMMARY_LINE_MAX)}${fallback.length > OFFLINE_SUMMARY_LINE_MAX ? '…' : ''}`
          : '')
      if (!text) continue
      const when = [p.storyDay, p.storyTime].filter(Boolean).join(' ')
      lines.push(`- [${peerLabel}${when ? ` · ${when}` : ''}] ${text}`)
    }
    if (!lines.length) return ''
    return (
      `【最近线下剧情摘要参考（最近 ${retainAiRounds} 轮 AI 剧情及其间玩家输入；仅供承接口吻，勿整段复述）】\n` +
      lines.join('\n')
    )
  } catch {
    return ''
  }
}

/**
 * 装载 IF 线固定 + 可选注入块。
 * 可选块仅在对应勾选开启时填充。
 */
export async function loadDatingIfInjectContext(params: {
  character: CharacterInfo
  playerIdentity: PlayerIdentity | null
  injectOptions?: DatingIfInjectOptions | null
  isVnMode?: boolean
}): Promise<DatingIfInjectContext> {
  const options = normalizeDatingIfInjectOptions(params.injectOptions)
  const charName = params.character.realName.trim() || '对方'
  const userName =
    params.playerIdentity?.wechatNickname?.trim() ||
    params.playerIdentity?.name?.trim() ||
    '用户'

  const mainCharRow = await personaDb.getCharacter(params.character.id).catch(() => null)
  const lifeCharForClock: Character =
    mainCharRow ??
    ({
      id: params.character.id,
      createdAt: 0,
      updatedAt: 0,
      name: params.character.realName,
      gender: 'other',
      age: params.character.age,
      birthdayMD: params.character.birthdayMD,
      zodiac: params.character.zodiac,
      identity: params.character.identityTags.join('、'),
      worldBooks: [],
    } satisfies Character)

  const lifePair = await loadPairLifePromptContext({
    character: lifeCharForClock,
    playerIdentity: params.playerIdentity,
  }).catch(() => ({
    characterOverlay: null,
    playerOverlay: null,
    characterBlock: '',
    playerBlock: '',
  }))

  const { profileCore, worldBook, blockAppendix } = await buildCharacterPersonaBlock(
    params.character,
    lifePair.characterOverlay,
  )
  const characterPersonaBlock = [
    `【约会对象·完整人设】\n${profileCore}`,
    worldBook ? `【约会对象·人设世界书】\n${worldBook}` : '',
    blockAppendix,
  ]
    .map((x) => String(x ?? '').trim())
    .filter(Boolean)
    .join('\n\n')

  const playerPersonaBlock = buildPlayerPersonaBlock(
    params.playerIdentity,
    charName,
    lifePair.playerOverlay,
  )

  const datingWbIds = [params.character.id].map((x) => String(x ?? '').trim()).filter(Boolean)
  const plate = params.isVnMode ? ('vn' as const) : ('offline_plot' as const)
  const archiveWorldbookBlock = datingWbIds.length
    ? buildWorldbookContext(datingWbIds, getWorldbookLoreEntriesSnapshot(), plate).trim()
    : buildWorldbookContext([], getWorldbookLoreEntriesSnapshot(), plate).trim()

  const lifeLedgerBlock = [lifePair.characterBlock, lifePair.playerBlock]
    .map((b) => String(b ?? '').trim())
    .filter(Boolean)
    .join('\n\n')

  const writing = resolveIfWritingPrompt({ userName, charName })

  let onlineRecentBlock = ''
  if (options.onlineRecentEnabled) {
    onlineRecentBlock = await formatRecentAiRoundsPrivateChatByCharacter({
      characterId: params.character.id,
      retainAiRounds: options.onlineRecentAiRounds,
      maxChars: ONLINE_RECENT_CHAR_CAP,
    }).catch(() => '')
  }

  let offlineRecentBlock = ''
  if (options.offlineRecentEnabled) {
    if (options.offlineRecentMode === 'summary') {
      offlineRecentBlock = await buildOfflineRecentSummaryBlock(
        params.character.id,
        charName,
        options.offlineRecentAiRounds,
      )
    } else {
      const body = await buildRecentOfflinePlotInjectBody(
        params.character.id,
        charName,
        options.offlineRecentAiRounds,
        OFFLINE_RECENT_CHAR_CAP,
      ).catch(() => '')
      offlineRecentBlock = body.trim()
        ? `【最近线下剧情原文参考（最近 ${options.offlineRecentAiRounds} 轮 AI 剧情及其间玩家输入；仅供承接口吻，勿整段复述）】\n${body.trim()}`
        : ''
    }
  }

  let npcNetworkBlock = ''
  if (options.npcNetworkEnabled) {
    try {
      const archCtx = await resolveOfflineDatingArchiveContext(params.character.id)
      const rootId = archCtx?.archiveCharacterId?.trim() || params.character.id
      const { all: linkedRows } = await listAllLinkedMemoryEligibleCharacters(rootId)
      const peerIds = linkedRows
        .map((c) => c.id.trim())
        .filter((id) => id && id !== params.character.id.trim())
      npcNetworkBlock = await loadDatingNpcNetworkPromptBlock({
        mainCharacterId: params.character.id,
        mainRealName: charName,
        presentPeerIds: peerIds,
      })
    } catch {
      npcNetworkBlock = ''
    }
  }

  return {
    characterPersonaBlock,
    playerPersonaBlock,
    archiveWorldbookBlock,
    lifeLedgerBlock,
    writingPromptBlock: writing.block,
    writingSource: writing.source,
    onlineRecentBlock: onlineRecentBlock.trim(),
    offlineRecentBlock: offlineRecentBlock.trim(),
    npcNetworkBlock: npcNetworkBlock.trim(),
    options,
  }
}

/** 拼进 IF system 的固定 + 可选人格层 */
export function formatDatingIfInjectSystemPersona(ctx: DatingIfInjectContext): string {
  const lifeDuty = ctx.lifeLedgerBlock
    ? `【可变人生账本·同等效力】下方记录本线**当前**姓名、年龄、职业、资产等事实，与角色档案、人设世界书、全局档案室**同级**；冲突时当前生理/资产/学历以账本为准，**禁止**再写建档卡旧年龄/旧身份。\n`
    : ''
  const worldbookDuty = ctx.archiveWorldbookBlock
    ? `【档案室效力】上列世界书/档案室规范对本段 IF 番外**同样生效**；不得因是假设线而绕过。档案室档1高于人设、档2同级冲突跟全局、档3次于人设。\n`
    : ''
  const writingLabel =
    ctx.writingSource === 'wenxin'
      ? '【文心·线下提示词（已启用条目）】'
      : ctx.writingSource === 'dating_custom'
        ? '【约会自定义写作提示词】'
        : '【系统默认·线下写作提示词】'

  const writingBlock = ctx.writingPromptBlock.trim()
    ? `${writingLabel}\n${ctx.writingPromptBlock.trim()}`
    : ''

  return [
    ctx.archiveWorldbookBlock ? `${ctx.archiveWorldbookBlock}\n\n${worldbookDuty}` : '',
    lifeDuty,
    ctx.lifeLedgerBlock,
    ctx.characterPersonaBlock,
    ctx.playerPersonaBlock,
    writingBlock,
    ctx.npcNetworkBlock,
  ]
    .map((x) => String(x ?? '').trim())
    .filter(Boolean)
    .join('\n\n')
}

/** 拼进 IF user 的可选近端参考 */
export function formatDatingIfInjectOptionalRecent(ctx: DatingIfInjectContext): string {
  return [ctx.onlineRecentBlock, ctx.offlineRecentBlock]
    .map((x) => String(x ?? '').trim())
    .filter(Boolean)
    .join('\n\n')
}
