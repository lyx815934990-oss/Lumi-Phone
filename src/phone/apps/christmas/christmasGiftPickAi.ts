/**
 * 圣诞彩蛋 · 先根据人设与相处挑选 5 件实体礼物，再进入手写信生成
 */

import type { ApiConfig } from '../api/types'
import {
  isOpenAiEmptyAssistantParseError,
  openAiCompatibleChat,
  type OpenAiCompatibleMessage,
} from '../wechat/newFriendsPersona/ai'
import type { Character, PlayerIdentity } from '../wechat/newFriendsPersona/types'
import { formatPlayerIdentityDisplayName } from '../wechat/wechatCharacterPlayerIdentity'
import { buildWorldBookTextForPrompt } from '../wechat/wechatChatAi'
import { expandCharUserPlaceholders } from '../wechat/charUserPlaceholders'
import {
  formatRecentAiRoundsPrivateChatByCharacter,
  formatRecentOfflinePlotsAiRoundsReference,
} from '../wechat/memory/recentAiRoundsReferencePrompt'
import { logChristmasConsole } from './christmasConsoleLogger'
import {
  CHRISTMAS_PHYSICAL_GIFT_CATALOG,
  CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT,
  christmasPhysicalGiftCatalogPickPrompt,
  pickRandomChristmasPhysicalGifts,
  resolveChristmasPhysicalGiftsByIds,
  type ChristmasPhysicalGift,
  type ChristmasPhysicalGiftId,
} from './christmasPhysicalGifts'

const CONTEXT_AI_ROUNDS = 6

function isContentSafetyBlockMessage(msg: string): boolean {
  return /内容安全|安全政策|安全过滤|content[_\s-]?filter|content policy|safety|moderation|blocked|审核|违规|responsible.?ai/i.test(
    msg,
  )
}

function isEmptyAssistantMessage(msg: string): boolean {
  return isOpenAiEmptyAssistantParseError(msg) || /模型没有返回可用正文|message\.content长度=0/i.test(msg)
}

function stripFence(s: string): string {
  const t = String(s ?? '').trim()
  const fence = t.match(/```(?:[\w-]*)?\s*([\s\S]*?)```/i)
  if (fence?.[1]) return fence[1].trim()
  return t
    .replace(/^```(?:[\w-]*)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

/** 从模型输出解析恰好 N 个合法礼物 id */
export function parseChristmasGiftPickIds(
  raw: string,
  count: number = CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT,
): ChristmasPhysicalGiftId[] {
  const t = stripFence(raw)
  if (!t) return []

  const valid = new Set(CHRISTMAS_PHYSICAL_GIFT_CATALOG.map((g) => g.id))
  const found: string[] = []
  const push = (id: string) => {
    const cleaned = id.trim().replace(/^[`"'「『]|[`"'」』]$/g, '')
    if (!valid.has(cleaned as ChristmasPhysicalGiftId)) return
    if (found.includes(cleaned)) return
    found.push(cleaned)
  }

  // JSON 数组优先
  const jsonMatch = t.match(/\[[\s\S]*?\]/)
  if (jsonMatch) {
    try {
      const arr = JSON.parse(jsonMatch[0]) as unknown
      if (Array.isArray(arr)) {
        for (const item of arr) {
          if (typeof item === 'string') push(item)
          else if (item && typeof item === 'object' && 'id' in item) {
            push(String((item as { id: unknown }).id ?? ''))
          }
        }
      }
    } catch {
      /* fall through */
    }
  }

  if (found.length < count) {
    const tagged = t.match(/【\s*礼物\s*】\s*([\s\S]*?)(?=\n\s*【|$)/u)?.[1] ?? t
    for (const m of tagged.matchAll(/\b(hairpins|amulet|rings|bouquet|mug|apple|nightLight|chocolates|musicBox|snowGlobe|aroma|cake|wishBottle)\b/g)) {
      push(m[1]!)
      if (found.length >= count) break
    }
  }

  return found.slice(0, count) as ChristmasPhysicalGiftId[]
}

function ensurePickCount(
  ids: readonly string[],
  count: number = CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT,
): ChristmasPhysicalGift[] {
  const resolved = resolveChristmasPhysicalGiftsByIds(ids)
  if (resolved.length >= count) return resolved.slice(0, count)
  const have = new Set(resolved.map((g) => g.id))
  const filler = pickRandomChristmasPhysicalGifts(count).filter((g) => !have.has(g.id))
  return [...resolved, ...filler].slice(0, count)
}

/**
 * 注入人设 / 线上 / 线下上下文，让模型为该角色挑选恰好 5 件礼物。
 * 失败时随机兜底，保证后续写信流程可继续。
 */
export async function selectChristmasPhysicalGiftsForCharacter(params: {
  character: Character
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  apiConfig: ApiConfig
}): Promise<ChristmasPhysicalGift[]> {
  const cfg = params.apiConfig
  const character = params.character
  const cid = character.id.trim()
  const charName = character.name?.trim() || character.wechatNickname?.trim() || 'TA'
  const userName =
    params.playerDisplayName.trim() ||
    (params.playerIdentity
      ? formatPlayerIdentityDisplayName(params.playerIdentity, params.playerIdentity.id)
      : '你')

  const [worldBookRaw, onlineBlock, offlineBlock] = await Promise.all([
    buildWorldBookTextForPrompt(character),
    formatRecentAiRoundsPrivateChatByCharacter({
      characterId: cid,
      retainAiRounds: CONTEXT_AI_ROUNDS,
    }),
    formatRecentOfflinePlotsAiRoundsReference(cid, userName, undefined, null, CONTEXT_AI_ROUNDS),
  ])

  const worldBookText = expandCharUserPlaceholders(worldBookRaw || '', {
    charName,
    userName,
  }).trim()

  const catalogBlock = christmasPhysicalGiftCatalogPickPrompt()
  const softContext = [
    worldBookText
      ? `【人设世界书】\n${worldBookText.slice(0, 6000)}`
      : `【人设】角色：${charName}；对方：${userName}`,
    onlineBlock.trim()
      ? onlineBlock.trim().slice(0, 4500)
      : `【最近线上私聊】\n（暂无）`,
    offlineBlock.trim()
      ? offlineBlock.trim().slice(0, 4500)
      : `【最近线下剧情】\n（暂无）`,
  ].join('\n\n')

  logChristmasConsole(
    'info',
    `[圣诞挑礼物] 角色=${charName} · 池=${CHRISTMAS_PHYSICAL_GIFT_CATALOG.length} · 目标=${CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT} · 模型=${cfg.modelId}`,
  )

  const system = `
你是礼物挑选助手。根据「${charName}」的人设与和「${userName}」的相处情况，从下列圣诞礼物素材库中挑选 **恰好 ${CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT} 件**。
要求：
- 贴合人设气质、关系阶段与近期相处（高冷别挑太油腻的；恋人可更亲昵；普通朋友偏克制祝福）。
- 五件之间有层次（可实用 / 可纪念 / 可甜一点），不要全是同一类。
- 可带一点合理的随机感，但禁止脱离人设乱选。
- 只能使用素材库里的 id；禁止编造新 id。
- 只输出结果，不要解释。

【素材库】
${catalogBlock}

【输出格式 · 硬项】
【礼物】
["id1","id2","id3","id4","id5"]
`.trim()

  const user = `请为「${charName}」送给「${userName}」的圣诞礼物挑出恰好 ${CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT} 件。\n\n${softContext}`

  const messages: OpenAiCompatibleMessage[] = [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ]

  const tryOnce = async (label: string) => {
    logChristmasConsole('ai', `[挑礼物请求·${label}] system≈${system.length} · user≈${user.length}`)
    const started = Date.now()
    const raw = await openAiCompatibleChat(cfg, messages, {
      temperature: 0.85,
      stream: false,
      max_tokens: 400,
    })
    logChristmasConsole(
      'ai',
      `[挑礼物返回·${label}] ${Date.now() - started}ms · 长度=${String(raw ?? '').length} · 预览=${String(raw ?? '').slice(0, 120)}`,
    )
    const ids = parseChristmasGiftPickIds(String(raw ?? ''))
    if (ids.length < Math.min(3, CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT)) {
      throw new Error(`挑礼物解析不足：仅 ${ids.length} 个有效 id`)
    }
    return ensurePickCount(ids)
  }

  try {
    const picked = await tryOnce('首次')
    logChristmasConsole(
      'info',
      `[挑礼物成功] ${picked.map((g) => g.id).join(',')} · ${picked.map((g) => g.name).join('、')}`,
    )
    return picked
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    logChristmasConsole('error', `[挑礼物失败·首次] ${msg}`)
    if (!isContentSafetyBlockMessage(msg) && !isEmptyAssistantMessage(msg)) {
      try {
        const picked = await tryOnce('重试')
        logChristmasConsole(
          'info',
          `[挑礼物成功·重试] ${picked.map((g) => g.id).join(',')} · ${picked.map((g) => g.name).join('、')}`,
        )
        return picked
      } catch (e2) {
        logChristmasConsole(
          'error',
          `[挑礼物失败·重试] ${e2 instanceof Error ? e2.message : String(e2)}`,
        )
      }
    }
    const fallback = pickRandomChristmasPhysicalGifts()
    logChristmasConsole(
      'info',
      `[挑礼物·随机兜底] ${fallback.map((g) => g.id).join(',')} · ${fallback.map((g) => g.name).join('、')}`,
    )
    return fallback
  }
}
