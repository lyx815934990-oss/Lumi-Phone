import type { StoryTimelineSummaryDelta } from '../memory/storyTimelineTypes'
import type { DatingPlotPaceSettings } from './datingPlotPace'

export type { DatingPlotPaceSettings, DatingPlotPacePreset, DatingPlotPaceUnit } from './datingPlotPace'

export type DateMode = 'normal' | 'vn'
export type NarrativePerspective = 'first' | 'second' | 'third'
/** 剧情 AI 目标正文字数（汉字）：与 DatingStoryPage、generateDatingAi 共用 */
export const DATING_AI_LENGTH_TARGET_MIN = 60
/** UI 可设上限；模型正文约落在目标的 88%～118%（不含思维链 / VN 语音参数） */
export const DATING_AI_LENGTH_TARGET_MAX = 10_000

export function clampDatingLengthTargetChars(raw: number): number {
  const n = Number(raw)
  if (!Number.isFinite(n)) return 500
  return Math.max(
    DATING_AI_LENGTH_TARGET_MIN,
    Math.min(DATING_AI_LENGTH_TARGET_MAX, Math.round(n)),
  )
}

/** IF 线 / 平行事件：允许比主线更高的目标字数（完整故事、双视角等） */
export const DATING_PLOT_DIMENSION_LENGTH_MAX = 20_000

/** 平行事件 / IF 线面板：允许 1～上限任意整数，编辑时不强制 60 下限 */
export function parsePlotDimensionLengthTarget(raw: number | string, fallback = 500): number {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim())
  if (!Number.isFinite(n)) return fallback
  return Math.max(1, Math.min(DATING_PLOT_DIMENSION_LENGTH_MAX, Math.round(n)))
}

/**
 * IF / 平行请求的输出 max_tokens。
 * 必须显式写入：中转在缺省时常套过小默认，导致 finish_reason=length 截断。
 * 预算偏松：中文约 1.5～2 token/字，再叠加推理模型思考占用与中转硬砍余量。
 */
export function datingPlotDimensionOutputMaxTokens(
  targetChars: number,
  opts?: { html?: boolean },
): number {
  if (opts?.html) return 48_000
  const chars = Math.max(1, Math.round(Number(targetChars) || 500))
  const estimated = Math.floor(chars * 4) + 8192
  return Math.max(16_384, Math.min(65_535, estimated))
}
/** 送入约会剧情模型的上下文预算上限（词符/token；仍受 API/模型实际上限） */
export const DATING_AI_MAX_CONTEXT_TOKENS = 200_000
/** 滑杆下限：过小会导致几乎无记忆可注入 */
export const DATING_AI_MIN_CONTEXT_TOKENS = 8_000
/** 默认拉满上限（与历史硬编码预算对齐） */
export const DATING_AI_DEFAULT_CONTEXT_TOKENS = DATING_AI_MAX_CONTEXT_TOKENS

export function clampDatingMaxContextTokens(raw: number): number {
  const n = Number(raw)
  if (!Number.isFinite(n)) return DATING_AI_DEFAULT_CONTEXT_TOKENS
  return Math.max(
    DATING_AI_MIN_CONTEXT_TOKENS,
    Math.min(DATING_AI_MAX_CONTEXT_TOKENS, Math.round(n)),
  )
}

/** 线下「最近剧情」注入方式：上下文原文（按 token 预算）或近端摘要行 */
export type DatingPlotContextInjectMode = 'full_text' | 'summary'

export const DATING_PLOT_CONTEXT_INJECT_MODE_DEFAULT: DatingPlotContextInjectMode = 'full_text'

export const DATING_PLOT_SUMMARY_INJECT_ROUNDS_MIN = 1
export const DATING_PLOT_SUMMARY_INJECT_ROUNDS_MAX = 30
export const DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT = 5

export function normalizeDatingPlotContextInjectMode(raw: unknown): DatingPlotContextInjectMode {
  return raw === 'summary' ? 'summary' : DATING_PLOT_CONTEXT_INJECT_MODE_DEFAULT
}

export function clampDatingPlotSummaryInjectRounds(raw: number): number {
  const n = Number(raw)
  if (!Number.isFinite(n)) return DATING_PLOT_SUMMARY_INJECT_ROUNDS_DEFAULT
  return Math.max(
    DATING_PLOT_SUMMARY_INJECT_ROUNDS_MIN,
    Math.min(DATING_PLOT_SUMMARY_INJECT_ROUNDS_MAX, Math.round(n)),
  )
}

/**
 * 线下场控「SSE」存档位（兼容旧数据 / UI 胶囊）。
 * 实际请求是否流式只跟 API 设置页 `streamEnabled`，本函数不决定请求。
 */
export function isDatingPlotSseEnabled(raw: unknown): boolean {
  return raw === true
}

/**
 * 剧情 completion 等待上限（毫秒）。
 * `0` = 不设客户端超时，一直等到接口返回（仍可能被浏览器/中转链路断开）。
 * 输出 token 上限改由 API 设置页「最大 Token」控制（留空则系统默认 12800）。
 */
export const DATING_PLOT_COMPLETION_TIMEOUT_MS = 0

/** 发剧情前：记忆注入 / 时钟同步等准备步骤上限（毫秒） */
export const DATING_PLOT_PREPARE_TIMEOUT_MS = 90_000

/**
 * 参考资料汉字总预算（按 {@link DATING_AI_MAX_CONTEXT_TOKENS} 估算，预留 system/思维链指令）。
 * 各段独立裁剪，合计可接近该预算。
 */
export const DATING_AI_REFERENCE_TOTAL_CHAR_BUDGET = 150_000

/**
 * 长期记忆 / 尚未总结·私聊 / 群聊 等按段软上限。
 */
export const DATING_AI_REFERENCE_SECTION_CHAR_CAP = 30_000

/** 「尚未总结·线下剧情」正文摘录软上限（游标后全文） */
export const DATING_AI_OFFLINE_UNSUMMARIZED_CHAR_CAP = 80_000

/** 「最近剧情」「场景人物线索」注入软上限 */
export const DATING_AI_HISTORY_PROMPT_MAX = 60_000

export const DATING_AI_SCENE_HINTS_PROMPT_MAX = 20_000

/**
 * 按用户设定的最大上下文 token，等比缩放各段汉字注入上限。
 * 满档（200k）= 现有硬编码预算；调低则各段同步收紧。
 */
export function datingContextCharBudgetsFromTokens(rawTokens: number): {
  tokens: number
  referenceSection: number
  offlineUnsummarized: number
  historyPrompt: number
  sceneHints: number
  referenceTotal: number
} {
  const tokens = clampDatingMaxContextTokens(rawTokens)
  const ratio = tokens / DATING_AI_MAX_CONTEXT_TOKENS
  const scale = (base: number, floor: number) =>
    Math.max(floor, Math.round(base * ratio))
  return {
    tokens,
    referenceSection: scale(DATING_AI_REFERENCE_SECTION_CHAR_CAP, 2_000),
    offlineUnsummarized: scale(DATING_AI_OFFLINE_UNSUMMARIZED_CHAR_CAP, 4_000),
    historyPrompt: scale(DATING_AI_HISTORY_PROMPT_MAX, 3_000),
    sceneHints: scale(DATING_AI_SCENE_HINTS_PROMPT_MAX, 1_000),
    referenceTotal: scale(DATING_AI_REFERENCE_TOTAL_CHAR_BUDGET, 8_000),
  }
}
export type NarrativeGenOptions = {
  /** 期望字数（大概值，非硬性） */
  lengthTargetChars?: number
  /** 本轮上下文注入最大 token（覆盖存档默认） */
  maxContextTokens?: number
  /** 近端剧情注入：上下文原文 / 近端摘要 */
  plotContextInjectMode?: DatingPlotContextInjectMode
  /** summary 模式：近端摘要轮数 */
  plotSummaryInjectRounds?: number
  autoUserReaction?: boolean
  /** 文风描述，与 referenceSnippet 一并注入 system 侧补充（见 datingStylePrompt） */
  stylePrompt?: string
  /** 参考片段，模仿句式与节奏 */
  referenceSnippet?: string
  /** 剧情分支：选中卡片后的续写执导（仅当轮注入 user 侧一次） */
  branchContinuationHint?: string
  /** 导演模式：玩家输入为下一段生成指引（尚未发生），须当场展开演出；关闭则视为既成事实 */
  directorMode?: boolean
  /** 本轮玩家指定出场的人脉角色 id（输入框展示姓名，模型侧按 id 注入） */
  presentNetworkCharacterIds?: string[]
  /** 本轮发送时同轮生成平行事件（覆盖 archive 默认时可传） */
  generateParallelOnSend?: boolean
  /** 本轮发送时同轮生成 IF 线 */
  generateIfLineOnSend?: boolean
  /** 本轮剧情故事时间推进跨度（慢/中/快/自定义） */
  plotPace?: DatingPlotPaceSettings
  /**
   * 是否要求模型先输出 `<thinking>` 思维链再写正文。
   * 关闭则直出剧情正文（更快、更省 token）。默认开启。
   */
  thinkingChainEnabled?: boolean
  /**
   * 线下场控「SSE」存档位（UI/兼容）。实际是否流式只跟 API 设置页 `streamEnabled`。
   */
  plotSseEnabled?: boolean
  /**
   * 场控提示词总开关。缺省 true。
   * false：不注入人称 / 字数 / 时间推进 / 抢话 / 评论 / 小剧场 / 输出语言 / 直出壳 / 思维链壳 / 导演 / 上帝 / 侧幕，改由线下预设决定。
   * 【本节梗概】、剧情时间轴当前状态、尾声延展判断仍为客户端固定注入，不受本开关与预设覆盖。
   */
  consolePromptsEnabled?: boolean
  /**
   * 读者评论模式：同轮在正文后输出【读者评论】块（不另发请求）。
   * 缺省 false（需用户在高级场控中自行开启）。
   */
  commentModeEnabled?: boolean
  /**
   * 小剧场：同轮在正文后输出 HTML 可视化块（预设库）。
   * 缺省 false（需用户在高级场控中自行开启）。
   */
  plotArtifactVisualEnabled?: boolean
  /**
   * 小剧场类型：`random`（默认随机）或预设 id（如 `14`）。
   */
  plotArtifactVisualPresetId?: string
}

export type PlotItemType = 'player' | 'ai'

export type PlotImageItem = {
  id: string
  prompt: string
  url: string
  addedAt: number
}

export type DatingCardBgMode = 'solid' | 'gradient' | 'image'

export type DatingCardStyle = {
  /** 是否显示卡片内容（不影响返回/菜单键） */
  showContent: boolean
  /** 字体颜色（同时用于返回/菜单图标） */
  textColor: string
  /** 背景模式 */
  bgMode: DatingCardBgMode
  /** 纯色 */
  solidColor: string
  /** 渐变 */
  gradientFrom: string
  gradientTo: string
  gradientAngle: number
  /** 图片（URL 或 dataURL） */
  imageUrl: string
  /** 毛玻璃 */
  glass: boolean
  /** 毛玻璃强度（px） */
  glassBlur: number
  /** 背景不透明度 0-1（只影响背景层） */
  bgOpacity: number
  /** 标签样式 */
  tagBgMode: DatingCardBgMode
  tagSolidColor: string
  tagGradientFrom: string
  tagGradientTo: string
  tagGradientAngle: number
  tagImageUrl: string
  tagBgOpacity: number
  tagTextColor: string
  /** 圆角（px），999 表示胶囊 */
  tagRadius: number
}

export type CharacterInfo = {
  id: string
  avatarUrl: string
  realName: string
  pinyin: string
  age: number
  heightCm: number
  weightKg: number
  zodiac: string
  /** 生日：月+日，如 3-14 / 03-14 */
  birthdayMD: string
  /** 座右铭 */
  motto: string
  /** 顶部身份卡样式 */
  cardStyle?: Partial<DatingCardStyle>
  identityTags: string[]
  signature: string
  prompt: string
}

/** 本段 AI 剧情曾成功写入的「尾声延展」补丁：重新生成时用于把人设条目恢复为补丁前正文，避免新稿被当轮覆写牵着走 */
export type WorldBookAfterRevertEntry = {
  worldBookId: string
  itemId: string
  /** 应用该轮补丁前该条目的正文（空串表示当时为空） */
  contentBefore: string
  /**
   * 该轮补丁成功写入后的正文（与模型 newContent 对齐）。
   * 重新生成时：若人设里当前正文与此不一致，视为用户已手改或后续剧情已覆盖，**跳过**本条回滚，以当前库为准。
   */
  contentAfterPatch?: string
}

/** 角色对白句的同步译文（与正文中对白出现顺序对齐） */
export type PlotDialogueTranslation = {
  source: string
  translatedText: string
}

export type PlotItem = {
  id: string
  type: PlotItemType
  content: string
  /**
   * 系统落库墙钟（后台时序 / 游标；不对用户展示）。
   * 与剧情时间字段分离。
   */
  timestamp: number
  /** 显式系统落库时间；缺省回退 timestamp */
  systemRecordedAt?: number
  /** 剧情日（故事内，用户可见） */
  storyDay?: string
  /** 剧情时段/时刻（用户可见） */
  storyTime?: string
  /** 剧情时间展示文案 */
  storyTimeLabel?: string
  highlightText?: string
  /** 剧情配图（穿插在剧情卡片中展示） */
  plotImages?: PlotImageItem[]
  /** 完整思维链（`<thinking>...</thinking>` 内原文；兼容旧存档 `<logicpass>`，供折叠查看） */
  logicPass?: string
  /** 旧版：仅一行规划摘要，兼容历史存档 */
  planSummary?: string
  /** 仅 AI 条：每次「重新回复」追加一条，不覆盖旧稿 */
  versions?: string[]
  /** 与 `versions` 等长时，各版对应的思维链文本 */
  versionLogicPasses?: (string | undefined)[]
  /** 与 `versions` 等长时，各版对应的剧情时间轴 JSON 增量展示文本 */
  versionTimelineSnapshots?: (string | undefined)[]
  /** 与 `versions` 等长时，各版对应的 timeline JSON 增量（重建 IndexedDB 行表用） */
  versionTimelineDeltas?: (StoryTimelineSummaryDelta | undefined)[]
  /** 与 `versions` 等长：各版对白同步译文 */
  versionDialogueTranslations?: (PlotDialogueTranslation[] | undefined)[]
  /** 当前展示版本的对白同步译文（与 versionDialogueTranslations[current] 同步） */
  dialogueTranslations?: PlotDialogueTranslation[]
  /** 与 `versions` 等长：各版内心 OS 同步译文 */
  versionInnerOsTranslations?: (PlotDialogueTranslation[] | undefined)[]
  /** 当前展示版本的内心 OS 同步译文 */
  innerOsTranslations?: PlotDialogueTranslation[]
  /** 当前展示版本对应的剧情时间轴表（折叠面板） */
  timelineSnapshot?: string
  /** 当前展示版本对应的 timeline JSON 增量 */
  timelineDelta?: StoryTimelineSummaryDelta
  /** 当前展示版本下标，默认指向最新 */
  currentVersionIndex?: number
  /**
   * 本条 AI 最近一次**成功落库**的尾声延展补丁所对应的「补丁前」快照；仅用于重新生成时恢复人设。
   * 若最近一次完成本条时模型未提交补丁，则为 undefined。
   */
  worldBookAfterRevertEntries?: WorldBookAfterRevertEntry[]
  /**
   * 本条 AI 最近一次成功落库的私藏侧写补丁回滚信息；删剧情 / 重生前用于恢复。
   */
  observationNotesRevert?: import('../observationNotes/plotRevert').ObservationNotesPlotRevert
  /**
   * 本条 AI 最近一次成功落库的人生账本补丁回滚信息；删剧情 / 重生前用于恢复。
   */
  lifeLedgerRevert?: import('../lifeMutable/plotRevert').LifeLedgerPlotRevert
  /**
   * @deprecated 待办台账已下线；旧档可能仍有此字段，读写时忽略。
   */
  todoLedgerBefore?: import('../memory/storyTimelineTypes').StoryTimelineTodoEntry[]
  /** 平行事件：与锚点同刻、异场景的切片（不影响主线 canon） */
  parallelEvent?: PlotDimensionArtifact
  /** IF 线：从锚点分歧的假设分支（不影响主线 canon） */
  ifLine?: PlotDimensionArtifact
  /**
   * 读者评论（与剧情同轮生成；当前展示版）。
   * 正文可含多处「【读者讨论位】」；评论按 slot 穿插在对应锚点，只点评锚点前刚发生的情节。
   */
  readerComments?: import('./datingReaderComments').PlotReaderComment[]
  /** 与 `versions` 等长：各版读者评论 */
  versionReaderComments?: (import('./datingReaderComments').PlotReaderComment[] | undefined)[]
  /**
   * 剧情 HTML 可视化（车票/清单/手机屏等；与正文同轮生成）。
   */
  plotHtmlVisual?: import('./datingPlotHtmlVisual').PlotHtmlVisual
  /** 与 `versions` 等长：各版 HTML 可视化 */
  versionPlotHtmlVisuals?: (import('./datingPlotHtmlVisual').PlotHtmlVisual | undefined)[]
  /**
   * 仅玩家条：发送时生效、且会注入/改写提示词的场控标签（顶行展示）。
   */
  activeControlTags?: import('./datingPlayerControlTags').DatingPlayerControlTag[]
  /**
   * 仅 AI 条：本轮叙事镜头。用于「最近剧情」知情红行——
   * - `side`：主角色未在场，后续当面注入须 redact
   * - `god`：玩家未在场，当面续写禁止玩家开天眼
   * 缺省视为当面/混合主镜头。
   */
  narrativeLens?: 'god' | 'side'
  /**
   * 仅 AI 条：本轮模型生成耗时（毫秒；从发起 completion 到正文可落盘）。
   * 重新生成时覆盖为最新一轮。
   */
  generationDurationMs?: number
  /**
   * 互动模式产出的拍：普通页 / 互动页均按互动气泡样式渲染，不走普通剧情卡解析。
   */
  fromInteractive?: boolean
  /**
   * 互动气泡结构化数据（优先于从 content 反解）。
   */
  interactiveBubbles?: Array<{
    id: string
    kind: 'action' | 'dialogue' | 'thought'
    text: string
  }>
}

/** 剧情卡片「平行事件 / IF 线」生成结果 */
export type PlotDimensionKind = 'parallel' | 'if'

/** IF 线输出形态：纯文本剧情 / 完整 HTML 网页 */
export type PlotDimensionOutputFormat = 'prose' | 'html'

/** IF 线下近端剧情：注入原文或摘要 */
export type DatingIfOfflineRecentMode = 'full_text' | 'summary'

/**
 * IF 线可选上下文（面板勾选；固定注入不含在此）。
 * 轮数均只计 **AI 输出轮**，不含用户输入轮。
 */
export type DatingIfInjectOptions = {
  /** 参考最近线上私聊（AI 轮） */
  onlineRecentEnabled?: boolean
  /** 线上 AI 轮数 1～30，默认 3 */
  onlineRecentAiRounds?: number
  /** 参考最近线下剧情（AI 轮） */
  offlineRecentEnabled?: boolean
  /** 线下 AI 轮数 1～30，默认 3 */
  offlineRecentAiRounds?: number
  /** 线下：原文 / 摘要 */
  offlineRecentMode?: DatingIfOfflineRecentMode
  /** 注入 NPC 人脉完整人设 */
  npcNetworkEnabled?: boolean
}

export const DATING_IF_RECENT_AI_ROUNDS_MIN = 1
export const DATING_IF_RECENT_AI_ROUNDS_MAX = 30
export const DATING_IF_RECENT_AI_ROUNDS_DEFAULT = 3

export function clampDatingIfRecentAiRounds(raw: unknown, fallback = DATING_IF_RECENT_AI_ROUNDS_DEFAULT): number {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim())
  if (!Number.isFinite(n)) return fallback
  return Math.max(
    DATING_IF_RECENT_AI_ROUNDS_MIN,
    Math.min(DATING_IF_RECENT_AI_ROUNDS_MAX, Math.round(n)),
  )
}

export function normalizeDatingIfInjectOptions(
  raw: unknown,
): Required<DatingIfInjectOptions> {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    onlineRecentEnabled: o.onlineRecentEnabled === true,
    onlineRecentAiRounds: clampDatingIfRecentAiRounds(o.onlineRecentAiRounds),
    offlineRecentEnabled: o.offlineRecentEnabled === true,
    offlineRecentAiRounds: clampDatingIfRecentAiRounds(o.offlineRecentAiRounds),
    offlineRecentMode: o.offlineRecentMode === 'summary' ? 'summary' : 'full_text',
    npcNetworkEnabled: o.npcNetworkEnabled === true,
  }
}

export function defaultDatingIfInjectOptions(): Required<DatingIfInjectOptions> {
  return normalizeDatingIfInjectOptions(null)
}

export type PlotDimensionArtifact = {
  content: string
  writingGuide: string
  lengthTargetChars: number
  updatedAt: number
  /** IF：生成时选择的输出格式；缺省按正文推断或 prose */
  outputFormat?: PlotDimensionOutputFormat
  /** 生成时旁白语言（如 zh-CN / ja）；缺省跟随档案旁白语言 */
  outputLanguage?: string
  /** 生成时对白语言；缺省跟随档案对白语言 */
  dialogueLanguage?: string
  /** 生成时内心 OS 语言；缺省跟随档案内心 OS 语言 */
  innerOsLanguage?: string
  /** 对白同步译文（与主线剧情相同逻辑） */
  dialogueTranslations?: PlotDialogueTranslation[]
  /** 内心 OS 同步译文 */
  innerOsTranslations?: PlotDialogueTranslation[]
  /** 平行事件写入剧情摘要表时的结构化 delta（非原文） */
  timelineDelta?: import('../memory/storyTimelineTypes').StoryTimelineSummaryDelta
  /** 本段生成耗时（毫秒；从发起模型请求到正文可落盘，含同步译） */
  generationDurationMs?: number
}

/** 平行 / IF 生成时的旁白·对白·内心 OS 语言（与主线分设一致） */
export type PlotDimensionLanguageBundle = {
  plotOutputLanguage: string
  dialogueLanguage: string
  innerOsLanguage: string
}

export type BranchOption = {
  id: string
  content: string
  nextPrompt: string
  /** 模型分支风格：顺水推舟 / 趣味性 / 转折性 / 恶搞性 */
  styleLabel?: string
}

export type CharacterArchive = {
  characterId: string
  plots: PlotItem[]
  currentProgress: number
  modePreference: DateMode
  /** 上帝视角：勾选后本轮全篇屏外旁白，不直接对「你」说话、玩家不得同场；未勾选时与侧幕均可由模型短切混用 */
  godPerspective: boolean
  /**
   * 侧幕叙写（主角色不在场）：勾选后本轮全篇只写玩家与 NPC/人脉，约会主角色不得出场。
   * 与上帝视角互斥（开启其一会自动关闭另一）；二者皆未勾选时允许混合视角续写。
   */
  mainCharacterOffstage?: boolean
  branchEnabled: boolean
  /** 线下普通模式：是否在每轮 AI 剧情后生成弹幕（走弹幕接口与全局/角色弹幕配置） */
  offlineDanmakuEnabled?: boolean
  /** VN 模式：禁用语音合成/播放（省 token + 省请求） */
  vnVoiceDisabled?: boolean
  /** 导演模式：输入为下一段剧情指引（尚未发生）；关闭则视为既成事实。普通模式与 VN 共用 */
  directorMode?: boolean
  /**
   * 剧情推进速度：本轮故事内时间跨度（慢=数小时～一天；中=数天～约一月；快=数月～数年；可自定义）。
   * 与目标字数无关。
   */
  plotPace?: DatingPlotPaceSettings
  /** 抢话：允许 AI 代写玩家当轮言行；关闭则不抢话。普通模式与 VN 共用 */
  autoUserReaction?: boolean
  /**
   * 是否走 Lumi 思维链输出（`<thinking>` + 正文）。
   * 关闭则模型直出正文。默认 true；普通模式与 VN 共用。
   */
  thinkingChainEnabled?: boolean
  /**
   * 线下场控「SSE」存档位（UI/兼容）。实际是否流式只跟 API 设置页 `streamEnabled`。
   */
  plotSseEnabled?: boolean
  /**
   * 场控提示词总开关。缺省开：人称、字数、时间推进、抢话、评论、小剧场、输出语言、直出/思维链壳、导演、上帝、侧幕仍由场控注入。
   * 关闭后这些不注入，只保留线下预设提示词；【本节梗概】、剧情时间轴、尾声判断仍固定注入。
   */
  consolePromptsEnabled?: boolean
  /** 读者评论模式（小说随笔式折叠条，同轮生成）；缺省关 */
  commentModeEnabled?: boolean
  /** 小剧场：剧情相关 HTML 可视化（同轮生成）；缺省关 */
  plotArtifactVisualEnabled?: boolean
  /**
   * 评论/小剧场默认改为关后的迁移标记。
   * 缺省：加载时强制两者为关，并写回 true，避免旧档里的默认 true 继续生效。
   */
  commentTheaterDefaultsOffMigrated?: boolean
  /** 小剧场类型：`random` 或预设 id；缺省 random */
  plotArtifactVisualPresetId?: string
  /** 发送剧情时同轮一并生成平行事件（写入卡片 + 时间轴摘要） */
  generateParallelOnSend?: boolean
  /** 发送剧情时同轮一并生成 IF 线（仅卡片阅读，不进 prompt） */
  generateIfLineOnSend?: boolean
  lastDateAt: number | null
  pendingBranches: BranchOption[]
  branchNodeHistory: number[]
  /** 选中分支卡片后、待发送时注入续写执导（发送后清空） */
  branchContinuationHint?: string
  /** 线下/VN 剧情生成：目标正文字数（汉字），与界面「目标字数」同步落盘，避免切换角色后仍用默认 500 */
  datingLengthTargetChars?: number
  /** IF 线面板「目标字数」；与主线 datingLengthTargetChars 独立 */
  datingIfLengthTargetChars?: number
  /** IF 线面板输出格式：纯文本 / HTML（HTML 不限字数） */
  datingIfOutputFormat?: PlotDimensionOutputFormat
  /** IF 线可选上下文勾选（最近剧情 / NPC 人脉等） */
  datingIfInjectOptions?: DatingIfInjectOptions
  /** 平行事件面板「目标字数」；与主线独立 */
  datingParallelLengthTargetChars?: number
  /**
   * 线下剧情注入上下文的最大 token 预算（8k～200k）。
   * `full_text` 模式下「最近剧情」按预算自最新往历史装填；记忆/未总结段同比缩放；缺省等同满档 200k。
   */
  datingMaxContextTokens?: number
  /**
   * 线下近端剧情注入方式：
   * - `full_text`：按最大上下文装填剧情原文（默认）
   * - `summary`：注入近端 N 轮剧情摘要行
   */
  datingPlotContextInjectMode?: DatingPlotContextInjectMode
  /** `summary` 模式下注入的近端摘要轮数（1～30，默认 5） */
  datingPlotSummaryInjectRounds?: number
  /** 剧情生成后是否穿插剧情配图 */
  plotImageGenEnabled?: boolean
  /** 每轮剧情配图张数范围 */
  plotImageCountMin?: number
  plotImageCountMax?: number
  /** 旁白（叙述）输出语言，默认简体中文；内心 OS 见 innerOsLanguage */
  plotOutputLanguage?: string
  /** 角色对白语言；空则跟随旁白语言 */
  dialogueLanguage?: string
  /** 内心 OS（**…**）语言；空则跟随旁白语言 */
  innerOsLanguage?: string
  /** 是否随生成同步产出对白译文 */
  dialogueTranslationSyncEnabled?: boolean
  /** 是否随生成同步产出内心 OS 译文 */
  innerOsTranslationSyncEnabled?: boolean
  /** 对白 / 内心 OS 同步翻译的目标语言 */
  dialogueTranslationLanguage?: string
  /**
   * 自定义剧情字体（元数据 + 作用区域勾选）。
   * 字体文件 dataUrl 存侧 KV，不塞进存档大 JSON。
   */
  plotFonts?: import('./datingPlotFontSettings').DatingPlotFontSettings
  /** 剧情页色卡 + 昼夜（随角色存档） */
  storyAppearance?: import('./datingStoryAppearance').DatingStoryAppearance
  /**
   * 互动模式：每轮角色侧气泡「至少」条数（可多于该值，如设 3 则可出 3～7+）。
   * 缺省 4。
   */
  interactiveMinBubbles?: number
}

export type ArchivesStore = Record<string, CharacterArchive>

