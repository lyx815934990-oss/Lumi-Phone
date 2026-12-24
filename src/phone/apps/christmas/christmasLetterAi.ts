/**
 * 圣诞手写信 · AI 生成
 * 上下文：人设世界书 + 线上/线下最近剧情原文；强调「第一个一起过的圣诞节」。
 * 语言：优先会话「回复输出语言」→ 人设推断 → 简体中文；非简中时同步产出中文译本。
 */

import type { ApiConfig } from '../api/types'
import {
  isOpenAiEmptyAssistantParseError,
  openAiCompatibleChat,
  type OpenAiCompatibleMessage,
} from '../wechat/newFriendsPersona/ai'
import { personaDb } from '../wechat/newFriendsPersona/idb'
import type { Character, PlayerIdentity } from '../wechat/newFriendsPersona/types'
import { formatPlayerIdentityDisplayName } from '../wechat/wechatCharacterPlayerIdentity'
import { buildWorldBookTextForPrompt } from '../wechat/wechatChatAi'
import { expandCharUserPlaceholders } from '../wechat/charUserPlaceholders'
import {
  formatRecentAiRoundsPrivateChatByCharacter,
  formatRecentOfflinePlotsAiRoundsReference,
} from '../wechat/memory/recentAiRoundsReferencePrompt'
import {
  normalizeWeChatChatLanguageCode,
  weChatChatLanguageLabel,
  weChatChatLanguageNativeName,
  type WeChatChatLanguageCode,
} from '../wechat/wechatChatLanguage'
import {
  resolvePrivateWeChatStorageConversationKey,
  wechatConversationKey,
} from '../wechat/wechatConversationKey'
import { logChristmasConsole } from './christmasConsoleLogger'
import { selectChristmasPhysicalGiftsForCharacter } from './christmasGiftPickAi'
import {
  CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT,
  christmasPhysicalGiftsPromptBlock,
  resolveSelectedChristmasPhysicalGifts,
  type ChristmasPhysicalGift,
  type ChristmasPhysicalGiftId,
} from './christmasPhysicalGifts'
import { CHRISTMAS_STICKER_KINDS, ensureChristmasStickersInBody } from './christmasStickers'

export const CHRISTMAS_LETTER_MIN_CHARS = 900
export const CHRISTMAS_LETTER_TARGET_CHARS = 1400
const CONTEXT_AI_ROUNDS = 6
/** @deprecated 安全重试亦不再截人设；保留 Infinity 供旧调用兼容 */
const SOFT_WORLDBOOK_MAX_CHARS = Number.POSITIVE_INFINITY

function isContentSafetyBlockMessage(msg: string): boolean {
  return /内容安全|安全政策|安全过滤|content[_\s-]?filter|content policy|safety|moderation|blocked|审核|违规|responsible.?ai/i.test(
    msg,
  )
}

function isEmptyAssistantMessage(msg: string): boolean {
  return isOpenAiEmptyAssistantParseError(msg) || /模型没有返回可用正文|message\.content长度=0/i.test(msg)
}

function truncateText(s: string, max: number): string {
  const t = s.trim()
  if (!Number.isFinite(max) || max <= 0 || t.length <= max) return t
  return `${t.slice(0, Math.max(0, max - 12)).trim()}…（已截断）`
}

export const CHRISTMAS_LETTER_BODY_FONT_DEFAULT = 15
export const CHRISTMAS_LETTER_BODY_FONT_MIN = 12
export const CHRISTMAS_LETTER_BODY_FONT_MAX = 22

export type ChristmasLetterLocaleFields = {
  title: string
  greeting: string
  body: string
  signature: string
}

/** 单封信字段（节日主信 / 礼物心思信共用） */
export type ChristmasLetterFields = {
  title: string
  greeting: string
  body: string
  closing: string
  signature: string
  signedAt: string
  charCount: number
  /** @deprecated 已改为正文内嵌手账贴纸；保留空串兼容旧存档 */
  giftNote?: string
  /** 手写信正文预览 / 导出图字号（px） */
  bodyFontPx?: number
  /** 原语言（WECHAT_CHAT_LANGUAGE_OPTIONS.code） */
  languageCode?: WeChatChatLanguageCode | string
  /** 原语言中文标签，如「日语」 */
  languageLabel?: string
  /** 简体中文译本；原语言已是简中时通常为空 */
  zh?: ChristmasLetterLocaleFields | null
}

export type ChristmasLetterResult = ChristmasLetterFields & {
  /**
   * 第二封：拆完实体小礼物后的「礼物心思信」。
   * 与主信同一次 API 生成；旧存档可能缺失。
   */
  giftThoughtsLetter?: ChristmasLetterFields | null
  /**
   * 已完成首次「拆小礼物 → 读礼物信」；之后再打开走纪念馆导航，不再重拆。
   */
  archiveReady?: boolean
  /** 圣诞小剧场正文；与信件分开、另一次 API 生成（结构见 christmasTheaterAi） */
  theater?: {
    title: string
    body: string
    targetChars: number
    charCount: number
    signedAt: string
    languageCode?: string
    languageLabel?: string
    genOptions?: {
      targetChars: number
      perspective: 'first' | 'second' | 'third'
      allowNpc: boolean
      returnGiftEnabled?: boolean
      returnGift?: string
      customRequest: string
    }
  } | null
  /** 用户在首次询问时选择「暂不」 */
  theaterOfferDismissed?: boolean
  /**
   * 本轮角色送给对方的实体礼物 id（恰好 5 件）。
   * 先于手写信由挑选 API 决定；拆礼 / 展馆 / 小剧场共用。
   */
  physicalGiftIds?: ChristmasPhysicalGiftId[]
}

export type ChristmasLetterViewMode = 'original' | 'zh'

export function clampChristmasLetterBodyFontPx(n: unknown): number {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : CHRISTMAS_LETTER_BODY_FONT_DEFAULT
  return Math.min(
    CHRISTMAS_LETTER_BODY_FONT_MAX,
    Math.max(CHRISTMAS_LETTER_BODY_FONT_MIN, Math.round(v)),
  )
}

export function formatChristmasSignedAt(d = new Date()): string {
  const y = d.getFullYear()
  const m = d.getMonth() + 1
  const day = d.getDate()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${y}年${m}月${day}日 ${hh}:${mm}`
}

export function isChristmasLetterSimplifiedChinese(code: string | null | undefined): boolean {
  return normalizeWeChatChatLanguageCode(code) === 'zh-CN'
}

export function christmasLetterHasZhTranslation(
  letter: ChristmasLetterFields | null | undefined,
): boolean {
  return Boolean(letter?.zh?.body?.trim())
}

/** 页面是否展示「转换成中文」：有中文译本且原文不是简体中文 */
export function christmasLetterCanConvertToZh(
  letter: ChristmasLetterFields | null | undefined,
): boolean {
  if (!letter || !christmasLetterHasZhTranslation(letter)) return false
  return !isChristmasLetterSimplifiedChinese(letter.languageCode)
}

/** 按视图取出展示用字段（字号 / 日期等仍跟原 letter） */
export function pickChristmasLetterDisplay(
  letter: ChristmasLetterFields,
  view: ChristmasLetterViewMode,
): ChristmasLetterFields {
  if (view === 'zh' && letter.zh?.body?.trim()) {
    const zh = letter.zh
    return {
      ...letter,
      title: zh.title || letter.title,
      greeting: zh.greeting || letter.greeting,
      body: zh.body,
      signature: zh.signature || letter.signature,
    }
  }
  return letter
}

function looksLikeConfirmedLovers(hay: string): boolean {
  return /已确认恋人|已确认恋爱|恋爱后|情侣|男女朋友|女朋友|男朋友|恋人关系|我们在一起|确认交往|正式交往/.test(
    hay,
  )
}

function intimateSignName(charName: string): string {
  const n = charName.trim()
  if (!n) return '我'
  if (/^[\u4e00-\u9fff]+$/.test(n) && n.length >= 3) return n.slice(-2)
  return n
}

function intimateCallName(userName: string): string {
  const n = userName.trim()
  if (!n) return '你'
  if (/^[\u4e00-\u9fff]+$/.test(n) && n.length >= 3) return n.slice(-2)
  return n
}

function ensureLetterColon(s: string): string {
  const t = s.trim().replace(/[：:]\s*$/, '')
  return t ? `${t}：` : t
}

function countCjk(text: string): number {
  const m = String(text ?? '').match(/[\u4e00-\u9fff]/g)
  return m ? m.length : 0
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

const SECTION_LABELS = {
  title: '标题',
  greeting: '抬头',
  content: '正文',
  signature: '落款',
} as const

const ZH_SECTION_LABELS = {
  title: '中文标题',
  greeting: '中文抬头',
  content: '中文正文',
  signature: '中文落款',
} as const

/** 第二封：礼物心思信 */
const GIFT_SECTION_LABELS = {
  title: '礼物信标题',
  greeting: '礼物信抬头',
  content: '礼物信正文',
  signature: '礼物信落款',
} as const

const ZH_GIFT_SECTION_LABELS = {
  title: '中文礼物信标题',
  greeting: '中文礼物信抬头',
  content: '中文礼物信正文',
  signature: '中文礼物信落款',
} as const

export const CHRISTMAS_GIFT_THOUGHTS_MIN_CHARS = 420
export const CHRISTMAS_GIFT_THOUGHTS_TARGET_CHARS = 720

const ALL_SECTION_LABEL_PATTERN = [
  ...Object.values(SECTION_LABELS),
  ...Object.values(ZH_SECTION_LABELS),
  ...Object.values(GIFT_SECTION_LABELS),
  ...Object.values(ZH_GIFT_SECTION_LABELS),
  '便签',
].join('|')

function extractTaggedSection(text: string, label: string): string {
  const re = new RegExp(
    `【\\s*${label}\\s*】\\s*([\\s\\S]*?)(?=\\n\\s*【\\s*(?:${ALL_SECTION_LABEL_PATTERN})\\s*】|$)`,
    'u',
  )
  const m = text.match(re)
  return m?.[1]?.trim() ?? ''
}

function extractOriginalSections(text: string): {
  title: string
  greeting: string
  content: string
  signature: string
} {
  return {
    title: extractTaggedSection(text, SECTION_LABELS.title),
    greeting: extractTaggedSection(text, SECTION_LABELS.greeting),
    content: extractTaggedSection(text, SECTION_LABELS.content),
    signature: extractTaggedSection(text, SECTION_LABELS.signature),
  }
}

function extractZhSections(text: string): ChristmasLetterLocaleFields | null {
  const title = extractTaggedSection(text, ZH_SECTION_LABELS.title)
  const greeting = extractTaggedSection(text, ZH_SECTION_LABELS.greeting)
  const content = extractTaggedSection(text, ZH_SECTION_LABELS.content)
  const signature = extractTaggedSection(text, ZH_SECTION_LABELS.signature)
  if (!content.trim()) return null
  return {
    title: title && !/^\d+(\.\d+)?$/.test(title) ? title : '写给你的圣诞节',
    greeting,
    body: ensureChristmasStickersInBody(content),
    signature,
  }
}

function extractGiftOriginalSections(text: string): {
  title: string
  greeting: string
  content: string
  signature: string
} {
  return {
    title: extractTaggedSection(text, GIFT_SECTION_LABELS.title),
    greeting: extractTaggedSection(text, GIFT_SECTION_LABELS.greeting),
    content: extractTaggedSection(text, GIFT_SECTION_LABELS.content),
    signature: extractTaggedSection(text, GIFT_SECTION_LABELS.signature),
  }
}

function extractGiftZhSections(text: string): ChristmasLetterLocaleFields | null {
  const title = extractTaggedSection(text, ZH_GIFT_SECTION_LABELS.title)
  const greeting = extractTaggedSection(text, ZH_GIFT_SECTION_LABELS.greeting)
  const content = extractTaggedSection(text, ZH_GIFT_SECTION_LABELS.content)
  const signature = extractTaggedSection(text, ZH_GIFT_SECTION_LABELS.signature)
  if (!content.trim()) return null
  return {
    title: title && !/^\d+(\.\d+)?$/.test(title) ? title : '这些小礼物',
    greeting,
    body: content.trim(),
    signature,
  }
}

const SECTION_TAG_LINE_RE =
  /^【\s*(?:标题|抬头|正文|落款|中文标题|中文抬头|中文正文|中文落款|礼物信标题|礼物信抬头|礼物信正文|礼物信落款|中文礼物信标题|中文礼物信抬头|中文礼物信正文|中文礼物信落款|便签)\s*】/

function stripGreetingEcho(content: string, greeting: string): string {
  if (!greeting) return content
  const g = greeting.replace(/[：:]\s*$/, '')
  const re = new RegExp(`^${g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[：:]?\\s*\\n*`, 'u')
  return content.replace(re, '').trim()
}

/** 纯文本分节解析；兼容模型偶尔仍塞 JSON 的情况 */
function parseChristmasLetterModelText(raw: string): {
  title: string
  greeting: string
  content: string
  signature: string
  zh: ChristmasLetterLocaleFields | null
  gift: {
    title: string
    greeting: string
    content: string
    signature: string
    zh: ChristmasLetterLocaleFields | null
  } | null
} {
  const t = stripFence(raw)
  if (!t) throw new Error('模型没有返回手写信内容')

  let { title, greeting, content, signature } = extractOriginalSections(t)
  const zh = extractZhSections(t)
  const giftRaw = extractGiftOriginalSections(t)
  const giftZh = extractGiftZhSections(t)

  // 兼容旧 JSON（若模型仍回了花括号）
  if (!content) {
    const start = t.indexOf('{')
    const end = t.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        const obj = JSON.parse(t.slice(start, end + 1)) as Record<string, unknown>
        title = title || String(obj.title ?? '').trim()
        greeting = greeting || String(obj.greeting ?? '').trim()
        content = String(obj.content ?? obj.body ?? '').trim()
        signature = signature || String(obj.signature ?? '').trim()
      } catch {
        /* 非 JSON，走下方整信兜底 */
      }
    }
  }

  // 再兜底：整段当正文，首行当抬头、末行当落款
  if (!content) {
    const lines = t
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((l) => !SECTION_TAG_LINE_RE.test(l))
    if (lines.length === 0) throw new Error('模型没有返回手写信正文')
    if (lines.length === 1) {
      content = lines[0]!
    } else {
      const first = lines[0]!
      const last = lines[lines.length - 1]!
      const firstLooksGreeting = /[：:]$/.test(first) || first.length <= 16
      const lastLooksSign = last.length <= 24 && !/[。！？…]$/.test(last)
      greeting = greeting || (firstLooksGreeting ? first : '')
      signature = signature || (lastLooksSign ? last : '')
      content = lines
        .slice(firstLooksGreeting ? 1 : 0, lastLooksSign ? -1 : undefined)
        .join('\n\n')
        .trim()
    }
  }

  if (!content) throw new Error('模型没有返回手写信正文')

  content = stripGreetingEcho(content, greeting)

  const titleClean = title && !/^\d+(\.\d+)?$/.test(title) ? title : '写给你的圣诞节'

  let gift: {
    title: string
    greeting: string
    content: string
    signature: string
    zh: ChristmasLetterLocaleFields | null
  } | null = null
  if (giftRaw.content.trim()) {
    const giftContent = stripGreetingEcho(giftRaw.content.trim(), giftRaw.greeting)
    gift = {
      title:
        giftRaw.title && !/^\d+(\.\d+)?$/.test(giftRaw.title)
          ? giftRaw.title
          : '这些小礼物',
      greeting: giftRaw.greeting,
      content: giftContent,
      signature: giftRaw.signature,
      zh: giftZh,
    }
  }

  return {
    title: titleClean,
    greeting,
    content: ensureChristmasStickersInBody(content),
    signature,
    zh,
    gift,
  }
}

function softenGreeting(raw: string, userName: string, _charName: string, lovers: boolean): string {
  const t = raw.trim()
  if (!lovers) return t ? ensureLetterColon(t) : ensureLetterColon(userName)
  const userPet = intimateCallName(userName)
  const fallback = `亲爱的${userPet}`
  if (!t) return ensureLetterColon(fallback)
  const core = t.replace(/[：:]\s*$/, '').trim()
  if (/亲爱的|我的|最爱|宝贝|宝宝/.test(core) && core.length >= 3) return ensureLetterColon(core)
  if (core === userName || core === userPet) return ensureLetterColon(fallback)
  return ensureLetterColon(core.includes(userPet) || core.includes(userName) ? core : `亲爱的${core}`)
}

function softenSignature(raw: string, charName: string, lovers: boolean): string {
  const t = raw.trim()
  const short = intimateSignName(charName)
  if (!t) return lovers ? `想陪你过很多个圣诞节的${short}` : charName
  if (!lovers) return t
  if (t === charName || t === short) return `想陪你过很多个圣诞节的${short}`
  return t
}

/** 非中文抬头：尽量保留模型原样，仅补冒号 */
function softenGreetingForForeign(raw: string, userName: string): string {
  const t = raw.trim()
  if (!t) return ensureLetterColon(userName)
  return /[：:]\s*$/.test(t) ? t : ensureLetterColon(t)
}

function softenSignatureForForeign(raw: string, charName: string): string {
  const t = raw.trim()
  return t || charName
}

/**
 * 从人设 / 世界书文本启发式推断常用语言。
 * 优先匹配「明确会说某语」的表述，再退到国籍弱线索。
 */
export function inferChristmasLetterLanguageFromPersona(hay: string): WeChatChatLanguageCode | null {
  const t = String(hay ?? '')
  if (!t.trim()) return null

  const rules: Array<{ code: WeChatChatLanguageCode; re: RegExp }> = [
    {
      code: 'ja',
      re: /回复语言\s*[:：]\s*日语|输出语言\s*[:：]\s*日语|母语\s*[:：]\s*日语|说日语|用日语|日语(?:回复|聊天|交流)|日本語|日本人|日籍|东京|大阪|京都/,
    },
    {
      code: 'ko',
      re: /回复语言\s*[:：]\s*韩语|输出语言\s*[:：]\s*韩语|母语\s*[:：]\s*韩语|说韩语|用韩语|韩语(?:回复|聊天|交流)|한국어|韩国人|韩籍|首尔|釜山/,
    },
    {
      code: 'en',
      re: /回复语言\s*[:：]\s*英语|输出语言\s*[:：]\s*英语|母语\s*[:：]\s*英语|说英语|用英语|英语(?:回复|聊天|交流)|native\s*english|american|british|美国人|英国人|英籍|美籍/,
    },
    {
      code: 'fr',
      re: /回复语言\s*[:：]\s*法语|输出语言\s*[:：]\s*法语|母语\s*[:：]\s*法语|说法语|用法语|法语(?:回复|聊天)|français|法国人|法籍|巴黎/,
    },
    {
      code: 'de',
      re: /回复语言\s*[:：]\s*德语|输出语言\s*[:：]\s*德语|母语\s*[:：]\s*德语|说德语|用德语|德语(?:回复|聊天)|deutsch|德国人|德籍|柏林/,
    },
    {
      code: 'es',
      re: /回复语言\s*[:：]\s*西班牙语|输出语言\s*[:：]\s*西班牙语|母语\s*[:：]\s*西班牙语|说西班牙语|用西班牙语|español|西班牙人|西语/,
    },
    {
      code: 'ru',
      re: /回复语言\s*[:：]\s*俄语|输出语言\s*[:：]\s*俄语|母语\s*[:：]\s*俄语|说俄语|用俄语|русский|俄罗斯人|俄籍|莫斯科/,
    },
    {
      code: 'th',
      re: /回复语言\s*[:：]\s*泰语|输出语言\s*[:：]\s*泰语|母语\s*[:：]\s*泰语|说泰语|用泰语|ไทย|泰国人|泰籍|曼谷/,
    },
    {
      code: 'vi',
      re: /回复语言\s*[:：]\s*越南语|输出语言\s*[:：]\s*越南语|母语\s*[:：]\s*越南语|说越南语|用越南语|tiếng\s*việt|越南人|越籍|河内/,
    },
    {
      code: 'zh-TW',
      re: /回复语言\s*[:：]\s*繁體|输出语言\s*[:：]\s*繁體|繁体中文|台灣|台湾|香港|粵語|粤语/,
    },
  ]

  for (const rule of rules) {
    if (rule.re.test(t)) return rule.code
  }
  return null
}

/** 会话设置优先，其次人设推断，默认简体中文 */
export async function resolveChristmasLetterLanguage(params: {
  character: Character
  playerIdentityId: string | null | undefined
  wechatAccountId: string | null | undefined
  personaHaystack?: string
}): Promise<WeChatChatLanguageCode> {
  const cid = params.character.id.trim()
  const pid = params.playerIdentityId?.trim() || '__none__'
  const keys = [
    resolvePrivateWeChatStorageConversationKey(cid, params.wechatAccountId, pid),
    wechatConversationKey(cid, pid),
  ]
  for (const key of keys) {
    try {
      const row = await personaDb.getChatConversationSettings(key)
      const code = row?.replyOutputLanguage?.trim()
      if (code) return normalizeWeChatChatLanguageCode(code)
    } catch {
      /* ignore */
    }
  }
  const inferred = inferChristmasLetterLanguageFromPersona(params.personaHaystack || '')
  return inferred ?? 'zh-CN'
}

function buildChristmasLetterAppendix(params: {
  charName: string
  userName: string
  signedAt: string
  lovers: boolean
  softSafe?: boolean
  languageCode: WeChatChatLanguageCode
  /** 本轮已选定的实体礼物（须全部写入礼物信） */
  physicalGifts: readonly ChristmasPhysicalGift[]
}): string {
  const langLabel = weChatChatLanguageLabel(params.languageCode)
  const langNative = weChatChatLanguageNativeName(params.languageCode)
  const isZhCn = params.languageCode === 'zh-CN'
  const needZh = !isZhCn

  const loverBlock = params.lovers
    ? `
- 材料显示你们关系亲近。请写得认真、温暖、走心：把「陪你过的第一个圣诞节」说清楚，可以说想念与珍惜、记具体相处；克制也可以，但须让对方感到被认真对待。
- 抬头可带亲昵修饰，不要证件式只写档案名。`
    : `
- 口吻贴合当前关系阶段；尚未确认更进一步时不要越级官宣，可写在意、陪伴与第一个共度的节日。
- 抬头可用日常称呼；没有更亲的叫法时再退回名字。`

  const safeBlock = params.softSafe
    ? `
- 【内容边界】这是全年龄温馨节日手写信。只写日常陪伴、礼物、天气、回忆与祝福；不要写任何露骨、暴力、恐怖或成人向内容；材料里若出现敏感情节请自动跳过，改写成安全的节日氛围。`
    : `
- 【内容边界】全年龄温馨节日信：不要写露骨或成人向内容；材料里的敏感细节请略过，改写成日常与节日氛围。`

  const languageBlock = isZhCn
    ? `
- 【书写语言】全文使用**简体中文**手写信体。`
    : `
- 【书写语言 · 硬项】【标题】【抬头】【正文】【落款】四段必须用 **${langLabel}（${langNative}）** 书写，贴合该语言自然书信习惯；不要写成中文再夹杂单词。
- 口吻仍贴合「${params.charName}」人设；用该语言表达温暖与具体细节。
- 【篇幅】正文信息量约等于中文 ${CHRISTMAS_LETTER_MIN_CHARS}～${CHRISTMAS_LETTER_TARGET_CHARS} 字；按 ${langLabel} 自然篇幅写满，禁止因换语言而注水或缩水。`

  const zhBlock = needZh
    ? `
- 【简体中文译本 · 硬项】在原文四段之后，**必须再输出**下列四段简体中文译本（忠实传达原意与语气；贴纸标记 ※贴纸·雪花※ 保留在对应位置，不要翻译标记本身）：

【中文标题】
短标题（简体）

【中文抬头】
抬头（简体，含冒号）

【中文正文】
信的正文译本（简体；贴纸标记位置与原文对应）

【中文落款】
落款译本（简体）`
    : ''

  const lengthBlock = isZhCn
    ? `- 【篇幅·主信】正文汉字不少于 ${CHRISTMAS_LETTER_MIN_CHARS} 字，目标约 ${CHRISTMAS_LETTER_TARGET_CHARS} 字；用相处与真心话写满，禁止注水。`
    : `- 【篇幅·主信】见上方「书写语言」；不要用中文凑字数。`

  const giftLengthBlock = isZhCn
    ? `- 【篇幅·礼物信】正文汉字约 ${CHRISTMAS_GIFT_THOUGHTS_MIN_CHARS}～${CHRISTMAS_GIFT_THOUGHTS_TARGET_CHARS} 字；逐样点到礼物，勿流水账清单。`
    : `- 【篇幅·礼物信】信息量约等于中文 ${CHRISTMAS_GIFT_THOUGHTS_MIN_CHARS}～${CHRISTMAS_GIFT_THOUGHTS_TARGET_CHARS} 字；按 ${langLabel} 自然写满。`

  const giftListBlock = christmasPhysicalGiftsPromptBlock(params.physicalGifts)

  const giftZhBlock = needZh
    ? `
【中文礼物信标题】
短标题（简体）

【中文礼物信抬头】
抬头（简体，含冒号）

【中文礼物信正文】
礼物信正文译本（简体）

【中文礼物信落款】
落款译本（简体）`
    : ''

  const outputBlock = needZh
    ? `- 禁止 JSON、禁止代码块、禁止解释。本次**一次输出两封信**（共十六段），标签必须原样保留：

【标题】
短标题（${langLabel}）

【抬头】
抬头（${langLabel}，含冒号）

【正文】
主信正文（${langLabel}；不要再写抬头；句子中间可夹 ※贴纸·雪花※）

【落款】
有感情的落款（${langLabel}）

【中文标题】
短标题（简体）

【中文抬头】
抬头（简体，含冒号）

【中文正文】
主信正文译本（简体；贴纸标记与原文对应）

【中文落款】
落款译本（简体）

【礼物信标题】
短标题（${langLabel}）

【礼物信抬头】
抬头（${langLabel}，含冒号）

【礼物信正文】
礼物心思信正文（${langLabel}；**不要**插入贴纸标记）

【礼物信落款】
有感情的落款（${langLabel}）
${giftZhBlock}`
    : `- 禁止 JSON、禁止代码块、禁止解释。本次**一次输出两封信**（共八段），标签必须原样保留：

【标题】
短标题

【抬头】
抬头（含冒号）

【正文】
主信正文（不要再写抬头；句子中间可夹 ※贴纸·雪花※）

【落款】
有感情的落款

【礼物信标题】
短标题

【礼物信抬头】
抬头（含冒号）

【礼物信正文】
礼物心思信正文（**不要**插入贴纸标记）

【礼物信落款】
有感情的落款`

  return `
---
【系统任务：圣诞双封手写信 · 一次写完】
今天是圣诞节。你是「${params.charName}」，以第一人称写给对方**两封**认真、温暖、有仪式感的节日手写信（对方档案名「${params.userName}」仅作身份对照）。两封在同一次回复里全部写完，不要只写一封。

【第一封 · 节日主信】
这是你们一起过的第一个圣诞节——信里要自然点出这份「第一次」的郑重，但不要口号堆砌。
请依据下方材料把握人设、关系与近况；可点染聊过的小事或共同记忆，禁止编造与材料矛盾的设定。

【第二封 · 礼物心思信】
对方稍后会逐个拆开你准备的实体小礼物（本轮已为「${params.charName}」选定 **${params.physicalGifts.length || CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT} 件**，见下方清单）。请另写一封更短、更贴物的信，真诚说明你为什么准备这些、每一件想传达什么；口吻仍是「${params.charName}」，走心、克制可以，但不要写成商品说明书或冰冷清单。
**本轮礼物清单（须全部自然写到，禁止换成未列出的礼物，顺序可按情感编排，勿漏件）**：
${giftListBlock}
- 可写准备时的犹豫、不好意思、小心思；可点一句「信先给你，小东西也想亲手交给你」。
- 礼物信**不要**使用 ※贴纸·…※ 标记。
${loverBlock}
${safeBlock}
${languageBlock}
${zhBlock}

要求：
- 语气贴合「${params.charName}」的人设口吻（高冷就别忽然油腻；话少就写得干净有分量）。
- 温暖靠具体细节与真心话，不要空喊节日口号凑字。
- 两封正文各自完整收束，段与段之间空一行。
${lengthBlock}
${giftLengthBlock}
- 正文不要重复抬头，也不要写落款日期（系统会另加）。
- 【结尾】可写对往后许多个冬天的盼望；不要写马上见面、开门、在楼下等着等当场行程。
- 【手账贴纸 · 仅主信硬项】在**第一封【正文】**句子中间插入 2～3 处贴纸标记（不要单独占一行）。标记必须**原样**使用简体中文格式 ※贴纸·雪花※（中间用间隔号「·」）；禁止写成 ※貼紙・雪花※ / ※ステッカー・…※ / 其他语言变体。可选名称仅限：${CHRISTMAS_STICKER_KINDS.join('、')}。界面只会显示图形贴纸并由文字环绕，标记本身不会印在纸上。不要另开【便签】段。第二封禁止贴纸标记。
${outputBlock}
`.trim()
}

export async function generateChristmasHandLetter(params: {
  character: Character
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  wechatAccountId: string | null
  apiConfig: ApiConfig
  /** 可选覆盖；缺省按会话设置 / 人设推断 */
  languageCode?: WeChatChatLanguageCode | string | null
  /**
   * 若已有展馆解锁的礼物组合：跳过挑选，沿用这些 id 写信，避免展柜与信文错位。
   */
  preferPhysicalGiftIds?: readonly ChristmasPhysicalGiftId[] | null
}): Promise<ChristmasLetterResult> {
  const cfg = params.apiConfig
  if (!cfg.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }

  const character = params.character
  const cid = character.id.trim()
  const charName = character.name?.trim() || character.wechatNickname?.trim() || '我'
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

  const lovers = looksLikeConfirmedLovers(`${worldBookText}\n${onlineBlock}\n${offlineBlock}`)
  const signedAt = formatChristmasSignedAt()

  const languageCode = params.languageCode
    ? normalizeWeChatChatLanguageCode(params.languageCode)
    : await resolveChristmasLetterLanguage({
        character,
        playerIdentityId: params.playerIdentity?.id ?? null,
        wechatAccountId: params.wechatAccountId,
        personaHaystack: worldBookText,
      })
  const languageLabel = weChatChatLanguageLabel(languageCode)
  const isZhCn = languageCode === 'zh-CN'
  const needZh = !isZhCn

  logChristmasConsole(
    'info',
    `[圣诞手写信] 角色=${charName} · 语言=${languageLabel}(${languageCode}) · 需中文译本=${needZh ? '是' : '否'} · 模型=${cfg.modelId} · maxTokens=${
      typeof cfg.maxTokens === 'number' && Number.isFinite(cfg.maxTokens) ? cfg.maxTokens : '跟随API默认'
    }`,
  )

  // 先注入上下文挑礼物，再写信（礼物清单写入第二封与后续小剧场）
  const preferred = resolveSelectedChristmasPhysicalGifts(params.preferPhysicalGiftIds)
  const reusePreferred =
    Boolean(params.preferPhysicalGiftIds?.length) &&
    preferred.length >= Math.min(3, CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT)
  const physicalGifts = reusePreferred
    ? preferred.slice(0, CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT)
    : await selectChristmasPhysicalGiftsForCharacter({
        character,
        playerIdentity: params.playerIdentity,
        playerDisplayName: userName,
        apiConfig: cfg,
      })
  const physicalGiftIds = physicalGifts.map((g) => g.id)
  const giftNames = physicalGifts.map((g) => g.name).join('、')
  logChristmasConsole(
    'info',
    `[圣诞手写信·已选礼物] ${reusePreferred ? '沿用' : '新挑'} · ${physicalGiftIds.join(',')} · ${giftNames}`,
  )

  const buildMessages = (softSafe: boolean): OpenAiCompatibleMessage[] => {
    const appendix = buildChristmasLetterAppendix({
      charName,
      userName,
      signedAt,
      lovers,
      softSafe,
      languageCode,
      physicalGifts,
    })
    const system = `你正在扮演「${charName}」写信给「${userName}」。\n\n${appendix}`
    const contextParts = softSafe
      ? [
          truncateText(worldBookText, SOFT_WORLDBOOK_MAX_CHARS)
            ? `【人设摘要（已过滤敏感细节，仅供口吻参考）】\n${truncateText(worldBookText, SOFT_WORLDBOOK_MAX_CHARS)}`
            : `【人设】\n角色名：${charName}。请按温和节日口吻写信。`,
          '【近期相处】\n（安全重试：不附带聊天原文，请写普世温馨的第一个圣诞节祝福与陪伴。）',
          `【本轮已选实体礼物 · 须全部写入礼物信】\n${christmasPhysicalGiftsPromptBlock(physicalGifts)}`,
        ]
      : [
          worldBookText
            ? `【人设世界书（含序言介入 / 尾声延展）】\n${worldBookText}`
            : '【人设世界书】\n（暂无启用条目）',
          onlineBlock.trim() ||
            `【最近线上私聊原文（最近 ${CONTEXT_AI_ROUNDS} 轮）】\n（暂无）`,
          offlineBlock.trim() ||
            `【最近线下剧情原文（最近 ${CONTEXT_AI_ROUNDS} 轮）】\n（暂无）`,
          `【本轮已选实体礼物 · 须全部写入礼物信】\n${christmasPhysicalGiftsPromptBlock(physicalGifts)}`,
        ]
    const langHint = isZhCn
      ? '请用简体中文写。'
      : `请用${languageLabel}（${weChatChatLanguageNativeName(languageCode)}）写两封信的原文段落，并必须附带对应的中文译本标签段。`
    const userTask = softSafe
      ? `请一次写完两封全年龄、温馨的圣诞手写信（节日主信 + 礼物心思信）。这是你们一起过的第一个圣诞节。只写祝福、陪伴、礼物心意与日常细节，不要任何成人向内容。主信句子中间插入 2～3 处 ※贴纸·雪花※；礼物信须写到本轮已选的 ${physicalGifts.length} 件礼物且不要贴纸。${langHint}按系统要求的标签纯文本输出（含全部礼物信段落）。\n\n${contextParts.join('\n\n')}`
      : `请根据下列材料一次写完两封圣诞手写信（节日主信 + 礼物心思信）。这是你们一起过的第一个圣诞节。${
          lovers
            ? '请认真、温暖、走心地写，把第一个圣诞节的郑重感写出来。'
            : '落款可贴合你们当前关系，不要硬套过度亲昵。'
        } 信末只写对未来的期望。主信插入 2～3 处 ※贴纸·雪花※；礼物信须写到本轮已选小礼物（${giftNames}）的心思且不要贴纸、勿换成未列出的礼物。${langHint}不要 JSON。\n\n${contextParts.join('\n\n')}`
    return [
      { role: 'system', content: system },
      { role: 'user', content: userTask },
    ]
  }

  const callOnce = async (softSafe: boolean, attemptLabel: string) => {
    const messages = buildMessages(softSafe)
    const sysLen = messages[0]?.content?.length ?? 0
    const userLen = messages[1]?.content?.length ?? 0
    const maxTokLog =
      typeof cfg.maxTokens === 'number' && Number.isFinite(cfg.maxTokens)
        ? String(cfg.maxTokens)
        : 'API默认'
    logChristmasConsole(
      'ai',
      `[请求·${attemptLabel}] softSafe=${softSafe} · stream=false · maxTokens=${maxTokLog} · system≈${sysLen}字 · user≈${userLen}字`,
    )
    const started = Date.now()
    try {
      // maxTokens 完全跟随用户 API 设置，此处不另设上限
      const raw = await openAiCompatibleChat(cfg, messages, {
        temperature: softSafe ? 0.7 : 0.76,
        // 手写信要整封落盘；流式在部分中转上会 HTTP 200 却解析不到正文
        stream: false,
      })
      const preview = String(raw ?? '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 220)
      logChristmasConsole(
        'ai',
        `[返回·${attemptLabel}] ${Date.now() - started}ms · 长度=${String(raw ?? '').length} · 预览=${preview || '（空）'}`,
      )
      if (!String(raw ?? '').trim()) {
        throw new Error('模型没有返回可用正文。（content预览=（空））')
      }
      return raw
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      logChristmasConsole('error', `[失败·${attemptLabel}] ${Date.now() - started}ms · ${msg}`)
      throw err
    }
  }

  /** 空正文 / 安全拦截 / 解析失败都会按队列再试，避免「偶发空包就直接挂」 */
  const attempts: Array<{ softSafe: boolean; label: string }> = [
    { softSafe: false, label: '首次' },
    { softSafe: false, label: '空正文重试1' },
    { softSafe: true, label: '精简上下文重试' },
    { softSafe: false, label: '空正文重试2' },
  ]

  let raw = ''
  let lastErr: unknown = null
  let sawSafety = false

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i]!
    // 已确认安全拦截时，优先走精简上下文
    const softSafe = sawSafety ? true : attempt.softSafe
    const label = sawSafety && !attempt.softSafe ? `${attempt.label}+安全精简` : attempt.label
    try {
      raw = await callOnce(softSafe, label)
      break
    } catch (e) {
      lastErr = e
      const msg = e instanceof Error ? e.message : String(e)
      if (isContentSafetyBlockMessage(msg)) {
        sawSafety = true
        logChristmasConsole('info', `[重试] 内容安全拦截，后续改用精简上下文（${label}）`)
        continue
      }
      if (isEmptyAssistantMessage(msg)) {
        logChristmasConsole('info', `[重试] 模型空正文，准备再试（已完成：${label}）`)
        continue
      }
      throw e
    }
  }

  if (!String(raw ?? '').trim()) {
    if (sawSafety) {
      throw new Error(
        '当前 API 线路的内容安全策略拦截了圣诞手写信。多半是人设或近期聊天里有敏感内容。可换一条过滤较松的模型后再试，或稍后再点重试。',
      )
    }
    const detail = lastErr instanceof Error ? lastErr.message : String(lastErr ?? '')
    throw new Error(
      detail ||
        '这次模型多次没有写出信的正文（接口通了，但内容是空的）。请换普通聊天模型，或稍后再试。可打开控制台查看每次返回摘要。',
    )
  }

  let parsed
  try {
    parsed = parseChristmasLetterModelText(raw)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    logChristmasConsole('error', `[解析失败] ${msg}`)
    logChristmasConsole('info', '[重试] 解析失败，再请求一次')
    raw = await callOnce(sawSafety, '解析失败重试')
    parsed = parseChristmasLetterModelText(raw)
  }
  const body = parsed.content
  logChristmasConsole(
    'info',
    `[解析成功] 标题=${parsed.title.slice(0, 40)} · 正文≈${body.length}字 · 中文译本=${parsed.zh?.body ? `有(≈${parsed.zh.body.length}字)` : '无'} · 礼物信=${parsed.gift?.content ? `有(≈${parsed.gift.content.length}字)` : '无'}`,
  )

  let greeting: string
  let signature: string
  if (isZhCn) {
    greeting = softenGreeting(parsed.greeting, userName, charName, lovers)
    signature = softenSignature(parsed.signature, charName, lovers)
  } else {
    greeting = softenGreetingForForeign(parsed.greeting, userName)
    signature = softenSignatureForForeign(parsed.signature, charName)
  }

  let zh: ChristmasLetterLocaleFields | null = null
  if (needZh) {
    if (parsed.zh?.body?.trim()) {
      zh = {
        title: parsed.zh.title,
        greeting: softenGreeting(parsed.zh.greeting, userName, charName, lovers),
        body: parsed.zh.body,
        signature: softenSignature(parsed.zh.signature, charName, lovers),
      }
    } else {
      // 模型漏了译本：至少把结构占位留空，由 UI 隐藏转换按钮；不阻断原文
      zh = null
    }
  }

  let giftThoughtsLetter: ChristmasLetterFields | null = null
  if (parsed.gift?.content?.trim()) {
    const gBody = parsed.gift.content.trim()
    let gGreeting: string
    let gSignature: string
    if (isZhCn) {
      gGreeting = softenGreeting(parsed.gift.greeting, userName, charName, lovers)
      gSignature = softenSignature(parsed.gift.signature, charName, lovers)
    } else {
      gGreeting = softenGreetingForForeign(parsed.gift.greeting, userName)
      gSignature = softenSignatureForForeign(parsed.gift.signature, charName)
    }
    let gZh: ChristmasLetterLocaleFields | null = null
    if (needZh && parsed.gift.zh?.body?.trim()) {
      gZh = {
        title: parsed.gift.zh.title,
        greeting: softenGreeting(parsed.gift.zh.greeting, userName, charName, lovers),
        body: parsed.gift.zh.body,
        signature: softenSignature(parsed.gift.zh.signature, charName, lovers),
      }
    }
    giftThoughtsLetter = {
      title: parsed.gift.title,
      greeting: gGreeting,
      body: gBody,
      closing: '',
      signature: gSignature,
      signedAt,
      charCount: isZhCn
        ? countCjk(gBody)
        : Math.max(countCjk(gBody), gBody.replace(/\s/g, '').length),
      giftNote: '',
      bodyFontPx: CHRISTMAS_LETTER_BODY_FONT_DEFAULT,
      languageCode,
      languageLabel,
      zh: gZh,
    }
  } else {
    logChristmasConsole('info', '[解析] 模型未返回礼物心思信段落（将无法进入第二封信）')
  }

  return {
    title: parsed.title,
    greeting,
    body,
    closing: '',
    signature,
    signedAt,
    charCount: isZhCn ? countCjk(body) : Math.max(countCjk(body), body.replace(/\s/g, '').length),
    giftNote: '',
    bodyFontPx: CHRISTMAS_LETTER_BODY_FONT_DEFAULT,
    languageCode,
    languageLabel,
    zh,
    giftThoughtsLetter,
    physicalGiftIds,
  }
}

export function christmasLetterHasGiftThoughts(
  letter: ChristmasLetterResult | null | undefined,
): boolean {
  return Boolean(letter?.giftThoughtsLetter?.body?.trim())
}

/** 可直接进入「手信 / 展馆 / 礼物信」导航（不再走拆礼流程） */
export function christmasLetterArchiveReady(
  letter: ChristmasLetterResult | null | undefined,
): boolean {
  return Boolean(letter?.archiveReady && letter.body?.trim())
}

export async function listChristmasGiftCharacters(): Promise<Character[]> {
  const all = await personaDb.listCharacters()
  return all
    .filter((c) => !c.generatedForCharacterId && !c.isPlayerIdentity)
    .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
}
