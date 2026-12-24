/**
 * 圣诞小剧场 · 复用线下约会 / 文心注入链路
 * - 人设世界书、档案室、人生账本、文心线下提示词（或约会自定义 / 系统默认）
 * - 线上私聊近端、线下剧情近端、NPC 人脉（可选）
 * - 长期记忆向量召回
 * - 联动两封手写信 + 实体礼物
 */

import type { ApiConfig } from '../api/types'
import {
  isOpenAiEmptyAssistantParseError,
  openAiCompatibleChat,
  type OpenAiCompatibleMessage,
} from '../wechat/newFriendsPersona/ai'
import type { Character, PlayerIdentity } from '../wechat/newFriendsPersona/types'
import { formatPlayerIdentityDisplayName } from '../wechat/wechatCharacterPlayerIdentity'
import { formatCharacterMemoriesForPromptInjection } from '../wechat/memory/formatCharacterMemoriesForPromptInjection'
import { buildMemoryRelevanceHaystack } from '../wechat/wechatMemoryPromptBlocks'
import {
  resolvePrivateWeChatStorageConversationKey,
  wechatConversationKey,
} from '../wechat/wechatConversationKey'
import {
  formatDatingIfInjectOptionalRecent,
  formatDatingIfInjectSystemPersona,
  loadDatingIfInjectContext,
} from '../wechat/dating/datingPlotDimensionInjectContext'
import { buildDatingStyleSystemAppend } from '../wechat/dating/datingStylePrompt'
import type { CharacterInfo, NarrativePerspective } from '../wechat/dating/types'
import { logChristmasConsole } from './christmasConsoleLogger'
import {
  christmasPhysicalGiftsPromptBlock,
  resolveSelectedChristmasPhysicalGifts,
} from './christmasPhysicalGifts'
import {
  formatChristmasSignedAt,
  type ChristmasLetterFields,
  type ChristmasLetterResult,
} from './christmasLetterAi'

export const CHRISTMAS_THEATER_CHARS_MIN = 400
export const CHRISTMAS_THEATER_CHARS_MAX = 8000
export const CHRISTMAS_THEATER_CHARS_DEFAULT = 5000

const CONTEXT_AI_ROUNDS = 6

export type ChristmasTheaterPerspective = NarrativePerspective

export type ChristmasTheaterGenOptions = {
  targetChars: number
  perspective: ChristmasTheaterPerspective
  allowNpc: boolean
  /** 剧情中 user 是否回赠礼物给 char */
  returnGiftEnabled: boolean
  /** user 回赠给 char 的礼物（启用时写入剧情） */
  returnGift: string
  customRequest: string
}

export type ChristmasTheaterResult = {
  title: string
  body: string
  targetChars: number
  charCount: number
  signedAt: string
  languageCode?: string
  languageLabel?: string
  /** 上次生成表单，便于重新生成回填 */
  genOptions?: ChristmasTheaterGenOptions
}

export function clampChristmasTheaterTargetChars(n: unknown): number {
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : CHRISTMAS_THEATER_CHARS_DEFAULT
  return Math.min(CHRISTMAS_THEATER_CHARS_MAX, Math.max(CHRISTMAS_THEATER_CHARS_MIN, v))
}

export function defaultChristmasTheaterGenOptions(
  partial?: Partial<ChristmasTheaterGenOptions> | null,
): ChristmasTheaterGenOptions {
  const returnGift = String(partial?.returnGift ?? '').trim().slice(0, 500)
  return {
    targetChars: clampChristmasTheaterTargetChars(partial?.targetChars),
    perspective:
      partial?.perspective === 'first' || partial?.perspective === 'third'
        ? partial.perspective
        : 'second',
    allowNpc: partial?.allowNpc !== false,
    returnGiftEnabled: partial?.returnGiftEnabled === true,
    returnGift,
    customRequest: String(partial?.customRequest ?? '').trim(),
  }
}

function countCjk(text: string): number {
  const m = String(text ?? '').match(/[\u4e00-\u9fff]/g)
  return m ? m.length : 0
}

/** 正文字数：汉字优先，并与去空白长度取较大值（与落盘 charCount 一致） */
function measureTheaterBodyChars(body: string): number {
  const t = String(body ?? '')
  return Math.max(countCjk(t), t.replace(/\s/g, '').length)
}

/** 小剧场不吃 API 页 maxTokens（易把 5000 字掐到三四千）；由单次 max_tokens:null 不设上限 */
function resolveTheaterApiConfig(cfg: ApiConfig): ApiConfig {
  const { maxTokens: _omit, ...rest } = cfg
  void _omit
  return { ...rest }
}

function parseTheaterContinuation(raw: string): string {
  const t = stripFence(raw)
  if (!t) return ''
  const tagged =
    extractTagged(t, '续写') ||
    extractTagged(t, '正文') ||
    extractTagged(t, '补写')
  if (tagged.trim()) return tagged.trim()
  return t
    .replace(/^【\s*(?:标题|正文|续写|补写)\s*】\s*/gm, '')
    .trim()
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

function extractTagged(text: string, label: string): string {
  const re = new RegExp(
    `【\\s*${label}\\s*】\\s*([\\s\\S]*?)(?=\\n\\s*【\\s*(?:标题|正文|续写|补写)\\s*】|$)`,
    'u',
  )
  return text.match(re)?.[1]?.trim() ?? ''
}

function parseTheaterText(raw: string): { title: string; body: string } {
  const t = stripFence(raw)
  if (!t) throw new Error('模型没有返回小剧场内容')
  let title = extractTagged(t, '标题')
  let body = extractTagged(t, '正文')
  if (!body) {
    const lines = t
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((l) => !/^【\s*(?:标题|正文)\s*】/.test(l))
    if (lines.length === 0) throw new Error('模型没有返回小剧场正文')
    if (lines.length === 1) {
      body = lines[0]!
    } else if (lines[0]!.length <= 28 && !/[。！？…]$/.test(lines[0]!)) {
      title = title || lines[0]!
      body = lines.slice(1).join('\n\n').trim()
    } else {
      body = lines.join('\n\n').trim()
    }
  }
  if (!body) throw new Error('模型没有返回小剧场正文')
  if (!title || /^\d+(\.\d+)?$/.test(title)) title = '圣诞夜，只属于我们'
  return { title, body }
}

function isContentSafetyBlockMessage(msg: string): boolean {
  return /内容安全|安全政策|安全过滤|content[_\s-]?filter|content policy|safety|moderation|blocked|审核|违规|responsible.?ai/i.test(
    msg,
  )
}

function isEmptyAssistantMessage(msg: string): boolean {
  return isOpenAiEmptyAssistantParseError(msg) || /模型没有返回可用正文|message\.content长度=0/i.test(msg)
}

function characterToDatingInfo(c: Character): CharacterInfo {
  const realName = c.name?.trim() || c.wechatNickname?.trim() || '对方'
  const tags = [c.identity?.trim(), c.mbti?.trim()].filter(Boolean) as string[]
  return {
    id: c.id,
    avatarUrl: c.avatarUrl?.trim() || '',
    realName,
    pinyin: '',
    age: typeof c.age === 'number' && Number.isFinite(c.age) ? c.age : 22,
    heightCm: 0,
    weightKg: 0,
    zodiac: c.zodiac?.trim() || '未知',
    birthdayMD: c.birthdayMD?.trim() || '',
    motto: c.motto?.trim() || '',
    identityTags: tags.length ? tags : ['角色'],
    signature: c.wechatSignature?.trim() || c.bio?.trim() || '',
    prompt: c.bio?.trim() || `你是${realName}。语气自然克制，重视真实细节，不油腻。`,
  }
}

function formatLetterForTheaterPrompt(label: string, letter: ChristmasLetterFields | null | undefined): string {
  if (!letter?.body?.trim()) return ''
  return [
    `【${label} · 全文仅供上下文参考 · 禁止写入剧情正文】`,
    letter.title?.trim() ? `标题：${letter.title.trim()}` : '',
    letter.greeting?.trim() ? `抬头：${letter.greeting.trim()}` : '',
    `正文：\n${letter.body.trim()}`,
    letter.signature?.trim() ? `落款：${letter.signature.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

function perspectiveRule(perspective: ChristmasTheaterPerspective, charName: string, userName: string): string {
  if (perspective === 'first') {
    return `【人称·第一人称】旁白以「我」为玩家（${userName}）视角；${charName}用姓名或他/她。禁止旁白用「你」指玩家。`
  }
  if (perspective === 'third') {
    return `【人称·第三人称】旁白用他/她与姓名写 ${charName} 与玩家（可称「${userName}」或他/她）；禁止用「你」作旁白第二人称指玩家。`
  }
  return `【人称·第二人称】旁白以「你」指玩家（${userName}）；${charName}用姓名或他/她。禁止把「你」写成指 ${charName}。`
}

export async function generateChristmasTheater(params: {
  character: Character
  playerIdentity: PlayerIdentity | null
  playerDisplayName: string
  wechatAccountId: string | null
  apiConfig: ApiConfig
  letter: ChristmasLetterResult
  genOptions?: Partial<ChristmasTheaterGenOptions> | null
}): Promise<ChristmasTheaterResult> {
  const cfg = params.apiConfig
  if (!cfg.apiUrl?.trim() || !cfg.apiKey?.trim() || !cfg.modelId?.trim()) {
    throw new Error('未配置 AI API')
  }

  const opts = defaultChristmasTheaterGenOptions(params.genOptions)
  const character = params.character
  const cid = character.id.trim()
  const datingChar = characterToDatingInfo(character)
  const charName = datingChar.realName
  const userName =
    params.playerDisplayName.trim() ||
    (params.playerIdentity
      ? formatPlayerIdentityDisplayName(params.playerIdentity, params.playerIdentity.id)
      : '你')
  const signedAt = formatChristmasSignedAt()
  const selectedGifts = resolveSelectedChristmasPhysicalGifts(params.letter.physicalGiftIds)
  const giftList = christmasPhysicalGiftsPromptBlock(selectedGifts)
  const mainLetterBlock = formatLetterForTheaterPrompt('节日主信（已送到你手上）', params.letter)
  const giftLetterBlock = formatLetterForTheaterPrompt(
    '礼物心思信（拆礼物后读到的第二封）',
    params.letter.giftThoughtsLetter,
  )

  logChristmasConsole(
    'info',
    `[圣诞小剧场] 角色=${charName} · 目标≈${opts.targetChars}字 · 人称=${opts.perspective} · NPC=${opts.allowNpc ? '可出场' : '禁止'} · 回赠=${opts.returnGiftEnabled ? opts.returnGift || '（已开未填）' : '关'} · 礼物=${selectedGifts.map((g) => g.id).join(',')} · 模型=${cfg.modelId}`,
  )

  const inject = await loadDatingIfInjectContext({
    character: datingChar,
    playerIdentity: params.playerIdentity,
    isVnMode: false,
    injectOptions: {
      onlineRecentEnabled: true,
      onlineRecentAiRounds: CONTEXT_AI_ROUNDS,
      offlineRecentEnabled: true,
      offlineRecentAiRounds: CONTEXT_AI_ROUNDS,
      offlineRecentMode: 'full_text',
      npcNetworkEnabled: opts.allowNpc,
    },
  })

  const personaSystem = formatDatingIfInjectSystemPersona(inject)
  const recentOptional = formatDatingIfInjectOptionalRecent(inject)
  const styleAppend = buildDatingStyleSystemAppend()

  const pid = params.playerIdentity?.id?.trim() || '__none__'
  const convKey =
    resolvePrivateWeChatStorageConversationKey(cid, params.wechatAccountId, pid) ||
    wechatConversationKey(cid, pid)

  const hay = buildMemoryRelevanceHaystack([
    '圣诞节',
    '第一个圣诞节',
    '礼物',
    opts.returnGiftEnabled ? opts.returnGift : '',
    opts.customRequest,
    mainLetterBlock.slice(0, 800),
    giftLetterBlock.slice(0, 800),
    recentOptional.slice(0, 2000),
  ])

  let longTermMemory = ''
  try {
    longTermMemory = await formatCharacterMemoriesForPromptInjection(cid, hay, {
      apiConfig: cfg,
      conversationKey: convKey || undefined,
    })
  } catch {
    longTermMemory = ''
  }

  const writingSourceLabel =
    inject.writingSource === 'wenxin'
      ? '文心线下提示词'
      : inject.writingSource === 'dating_custom'
        ? '约会自定义写作提示词'
        : '系统默认线下写作提示词'

  const npcRule = opts.allowNpc
    ? `- 【NPC】允许家人、朋友、店员、路人等出场，戏份服务于两人关系与节日氛围，勿抢戏。人脉设定须服从下方人脉/人设材料。`
    : `- 【NPC】本轮**禁止**有名有姓的配角戏份；至多一笔带过的路人剪影，镜头始终落在 ${charName} 与你。`

  const returnGiftRule =
    opts.returnGiftEnabled && opts.returnGift
      ? `- 【回赠礼物 · 硬项】本轮**必须**写 ${userName} 在剧情中回赠给 ${charName} 的礼物：「${opts.returnGift}」。要自然融入（准备、递出、对方反应），禁止漏掉；也禁止擅自换成别的回赠物。`
      : `- 【回赠礼物】本轮**不要**写 ${userName} 另备回赠给 ${charName} 的礼物；镜头落在收下对方礼物与共度节日即可。`

  const customBlock = opts.customRequest
    ? `\n【用户自定义要求 · 须尽量满足，且不得违背人设与材料事实】\n${opts.customRequest}\n`
    : ''

  // 硬下限：未达则自动续写补足；上限仅作提示，不截断
  const lengthFloor = Math.max(
    CHRISTMAS_THEATER_CHARS_MIN,
    Math.round(opts.targetChars * 0.95),
  )
  const lengthCeil = Math.round(opts.targetChars * 1.12)
  /** 字数只认圣诞设定页；覆盖文心/约会场控/写作提示词里任何字数说法 */
  const lengthLockBlock = `
【篇幅锁定 · 硬要求 · 最高优先级 · 仅认圣诞设定页】
本轮正文目标字数 = **${opts.targetChars}**（汉字信息量）。这是**硬要求**：【正文】汉字量必须 ≥ **${lengthFloor}**，目标对准 **${opts.targetChars}**（上限提示 ${lengthCeil}）。**低于 ${lengthFloor} 禁止收笔**；禁止提前收束、禁止写一半等第二次请求。
- **唯一来源**：用户在「圣诞小剧场 · 生成设定」页**手动填写**的目标字数。
- **一律忽略**：线下约会场控字数、约会页目标字数、文心/自定义写作提示词里的字数区间、思维链「落笔」旧字数、界面设置（人称/视角/字数/推进）中的字数——那些属于约会主线，**不适用于本圣诞小剧场**。
- 若上文写作提示与本锁定冲突，**以本锁定为准**。禁止按约会默认 500 字等缩水；禁止提前收束；须写满并完整收束。
`.trim()

  const systemTask = `
---
【系统任务：圣诞小剧场 · 一次写完】
人设/文风/事实栈复用线下约会注入（档案室、人设世界书、人生账本、**${writingSourceLabel}**、文风约束、线上近端、线下近端、长期记忆召回）。
**但篇幅字数不复用约会设置**——见下方【篇幅锁定】。

今天是圣诞节。写「${charName}」与「${userName}」专属的圣诞日小剧场（你们一起过的第一个圣诞节）。
温暖、真诚、走心、感人、带心动；靠动作、对话、沉默与细节，禁止八股鸡汤与口号。
${perspectiveRule(opts.perspective, charName, userName)}
${npcRule}
- 【信件联动 · 硬项】下方材料含**两封手写信全文**（节日主信 + 礼物心思信），必须完整读入上下文以理解心意与事实，但：
  - **禁止**在【正文】里复制、粘贴、逐句转写、大段复述或「信上写着：……」式展示信文；也不要把信文当对白念出。
  - **可以**写 ${charName} 与 ${userName} 读信时的表情、停顿、心跳、想回握的手、把信收好等**反应与氛围**；至多点到「某句让人心软」这类感受，不写出那句原文。
  - 剧情须自然出现读信/送信/收信环节；禁止当信件不存在；两封都要在戏里有反应落点（不必各写一长段）。
- 【礼物联动 · 硬项】下列为本轮已选定的 **${selectedGifts.length}** 件实体礼物，须全部自然进入剧情（赠送、拆开、佩戴、分享或心里一动均可；禁止清单报菜名；禁止换成未列出的礼物）：
${giftList}
${returnGiftRule}
- 段与段空一行。完整收束，可留余韵；不要「未完待续」。
${customBlock}
${lengthLockBlock}

【输出格式 · 硬项】
禁止 JSON、禁止代码块、禁止解释、禁止 thinking 标签。只输出：

【标题】
短标题（有画面感）

【正文】
完整小剧场正文
`.trim()

  const buildMessages = (softSafe: boolean): OpenAiCompatibleMessage[] => {
    // 篇幅锁定放在 system 最末，压过文心/约会写作提示里的字数说法
    const system = softSafe
      ? `你正在撰写全年龄圣诞小剧场。\n\n${systemTask}\n\n${styleAppend}\n\n${lengthLockBlock}`
      : `你正在撰写圣诞小剧场；人设与文风规范对齐线下约会注入，**字数仅认圣诞设定页**。\n\n${personaSystem}\n\n${systemTask}\n\n${styleAppend}\n\n${lengthLockBlock}`

    const contextParts = softSafe
      ? [
          `【人设】角色：${charName}；玩家：${userName}。按温和节日口吻写作。`,
          mainLetterBlock,
          giftLetterBlock,
          `【礼物清单】\n${giftList}`,
        ]
      : [
          recentOptional,
          longTermMemory.trim()
            ? `【长期记忆 · 向量召回】\n${longTermMemory.trim()}`
            : '',
          mainLetterBlock,
          giftLetterBlock,
          `【实体礼物清单（须全部入戏）】\n${giftList}`,
        ]

    const userTask = [
      `请根据系统要求与下列材料，一次写完「${charName}」与「${userName}」的圣诞小剧场。`,
      `人称：${opts.perspective === 'first' ? '第一人称' : opts.perspective === 'third' ? '第三人称' : '第二人称'}；NPC：${opts.allowNpc ? '可出场' : '禁止'}。`,
      `【字数 · 硬要求】【正文】汉字必须 ≥ **${lengthFloor}**，目标 **${opts.targetChars}** 字（上限提示 ${lengthCeil}）；低于下限禁止收笔；禁止少写、禁止注水；不要用线下约会场控字数，也不要跟文心里的字数说明。`,
      `【信件 · 硬项】两封手写信原文已附在材料中供你理解；剧情正文只写双方读信后的反应与氛围，**不要**把信文复制或展示进正文。`,
      opts.returnGiftEnabled && opts.returnGift
        ? `回赠礼物：${userName} → ${charName}「${opts.returnGift}」`
        : `回赠礼物：本轮不写 ${userName} 回赠。`,
      opts.customRequest ? `自定义要求：${opts.customRequest}` : '',
      '只输出【标题】【正文】。',
      contextParts.filter(Boolean).join('\n\n'),
    ]
      .filter(Boolean)
      .join('\n\n')

    return [
      { role: 'system', content: system },
      { role: 'user', content: userTask },
    ]
  }

  const theaterCfg = resolveTheaterApiConfig(cfg)

  const callOnce = async (softSafe: boolean, attemptLabel: string) => {
    const messages = buildMessages(softSafe)
    logChristmasConsole(
      'ai',
      `[小剧场请求·${attemptLabel}] softSafe=${softSafe} · writing=${inject.writingSource} · max_tokens=不设上限 · system≈${messages[0]?.content?.length ?? 0} · user≈${messages[1]?.content?.length ?? 0}`,
    )
    const started = Date.now()
    try {
      const raw = await openAiCompatibleChat(theaterCfg, messages, {
        temperature: softSafe ? 0.72 : 0.8,
        stream: false,
        // 与约会主线一致：不写入 max_tokens，避免 API 页低上限把长文掐断
        max_tokens: null,
      })
      logChristmasConsole(
        'ai',
        `[小剧场返回·${attemptLabel}] ${Date.now() - started}ms · 长度=${String(raw ?? '').length}`,
      )
      if (!String(raw ?? '').trim()) {
        throw new Error('模型没有返回可用正文。（content预览=（空））')
      }
      return raw
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      logChristmasConsole('error', `[小剧场失败·${attemptLabel}] ${msg}`)
      throw err
    }
  }

  const expandBody = async (title: string, bodySoFar: string, pass: number) => {
    const have = measureTheaterBodyChars(bodySoFar)
    const needMore = Math.max(lengthFloor - have, Math.round(opts.targetChars * 0.2))
    const tail = bodySoFar.slice(-2200)
    const system = [
      '你正在为圣诞小剧场做「字数补足续写」。',
      `标题：${title}`,
      perspectiveRule(opts.perspective, charName, userName),
      `已有正文约 ${have} 字；目标 ${opts.targetChars} 字；硬下限 ${lengthFloor}。本轮至少再写约 ${needMore} 字（汉字）。`,
      '从已有正文末尾无缝承接，继续写新的场面、对白与细节；禁止重复已有段落；禁止复制手写信原文；禁止另起标题；禁止解释。',
      '只输出：',
      '【续写】',
      '（续写正文）',
    ].join('\n')
    const user = [
      `请续写补足字数。当前 ${have} / 目标 ${opts.targetChars}（硬下限 ${lengthFloor}）。`,
      '【已有正文末尾（承接用，勿重复）】',
      tail,
    ].join('\n\n')
    logChristmasConsole(
      'ai',
      `[小剧场续写·第${pass}次] 已有≈${have} · 目标=${opts.targetChars} · 下限=${lengthFloor}`,
    )
    const started = Date.now()
    const raw = await openAiCompatibleChat(
      theaterCfg,
      [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      {
        temperature: 0.78,
        stream: false,
        max_tokens: null,
      },
    )
    logChristmasConsole(
      'ai',
      `[小剧场续写返回·第${pass}次] ${Date.now() - started}ms · 长度=${String(raw ?? '').length}`,
    )
    return parseTheaterContinuation(String(raw ?? ''))
  }

  const attempts: Array<{ softSafe: boolean; label: string }> = [
    { softSafe: false, label: '首次' },
    { softSafe: false, label: '空正文重试' },
    { softSafe: true, label: '精简上下文重试' },
  ]

  let raw = ''
  let lastErr: unknown = null
  let sawSafety = false

  for (const attempt of attempts) {
    const softSafe = sawSafety ? true : attempt.softSafe
    try {
      raw = await callOnce(softSafe, attempt.label)
      break
    } catch (e) {
      lastErr = e
      const msg = e instanceof Error ? e.message : String(e)
      if (isContentSafetyBlockMessage(msg)) {
        sawSafety = true
        continue
      }
      if (isEmptyAssistantMessage(msg)) continue
      throw e
    }
  }

  if (!String(raw ?? '').trim()) {
    const detail = lastErr instanceof Error ? lastErr.message : String(lastErr ?? '')
    throw new Error(detail || '小剧场生成失败：模型未返回正文')
  }

  let parsed
  try {
    parsed = parseTheaterText(raw)
  } catch {
    raw = await callOnce(sawSafety, '解析失败重试')
    parsed = parseTheaterText(raw)
  }

  let body = parsed.body.trim()
  let measured = measureTheaterBodyChars(body)
  logChristmasConsole(
    'info',
    `[小剧场初稿] 标题=${parsed.title.slice(0, 40)} · 正文≈${measured}字 · 目标=${opts.targetChars} · 下限=${lengthFloor} · 文心源=${inject.writingSource}`,
  )

  const MAX_EXPAND_PASSES = 3
  for (let pass = 1; pass <= MAX_EXPAND_PASSES && measured < lengthFloor; pass++) {
    try {
      const more = await expandBody(parsed.title, body, pass)
      if (!more.trim()) {
        logChristmasConsole('error', `[小剧场续写·第${pass}次] 空续写，跳过`)
        continue
      }
      body = `${body.trim()}\n\n${more.trim()}`.trim()
      measured = measureTheaterBodyChars(body)
      logChristmasConsole('info', `[小剧场续写合并·第${pass}次] 现约 ${measured} 字`)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      logChristmasConsole('error', `[小剧场续写失败·第${pass}次] ${msg}`)
      if (isContentSafetyBlockMessage(msg)) break
    }
  }

  if (measured < lengthFloor) {
    logChristmasConsole(
      'error',
      `[小剧场字数未达标] 现约 ${measured} 字 < 硬下限 ${lengthFloor}（目标 ${opts.targetChars}）。请检查模型是否过早收束，或换更稳的长文模型后重试。`,
    )
    throw new Error(
      `小剧场字数未达标：约 ${measured} 字，硬要求至少 ${lengthFloor} 字（目标 ${opts.targetChars}）。请重试生成，或换更稳的长文模型。`,
    )
  }

  logChristmasConsole(
    'info',
    `[小剧场解析成功] 标题=${parsed.title.slice(0, 40)} · 正文≈${measured}字 · 目标=${opts.targetChars}`,
  )

  return {
    title: parsed.title,
    body,
    targetChars: opts.targetChars,
    charCount: measured,
    signedAt,
    languageCode: 'zh-CN',
    languageLabel: '简体中文',
    genOptions: opts,
  }
}
