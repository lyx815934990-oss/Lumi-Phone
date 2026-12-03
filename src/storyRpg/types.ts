/** H5 AI 剧情互动 · 核心数据模型 */

import type { DatingPlotContextInjectMode } from '../phone/apps/wechat/dating/types'

export type StoryDisplayMode = 'normal' | 'vn'

export type NarrativePerspective = 'first' | 'second' | 'third'

export type DirectorActionId =
    | 'god'
    | 'director'
    | 'side'
    | 'parallel'
    | 'if-line'
    | 'sse'
    | 'continue'
    | 'npc'

export type DirectorAction = {
  id: DirectorActionId
  label: string
  description?: string
}

export type StoryImage = {
  id: string
  url: string
  alt?: string
  caption?: string
}

export type StoryComment = {
  id: string
  nick: string
  avatarHue: number
  text: string
  likes: number
  /** 针对高光瞬间的评论 */
  highlight?: boolean
  /** 对应第几个讨论位（从 0 起） */
  slot?: number
}

export type StoryHtmlVisual = {
  title: string
  html: string
  emoji?: string
}

export type StoryNodeKind = 'player' | 'ai'

export type StoryNode = {
  id: string
  kind: StoryNodeKind
  /** Markdown 正文 */
  content: string
  /** 剧情时间胶囊文案，如 "19:30 PM, 雨" */
  storyTimeLabel: string
  /** 本段摘要大标题（与记忆管理页线下摘要 rowTitle 同源） */
  summary?: string
  /** 完整摘要正文（折叠展开；与记忆管理页展开区同源） */
  summaryBody?: string
  /** 是否已有平行事件正文 */
  hasParallelEvent?: boolean
  /** 是否已有 IF 线正文 */
  hasIfLine?: boolean
  /** IF 线纯文本（复制用） */
  ifLineContent?: string
  /** 平行事件纯文本（复制用） */
  parallelEventContent?: string
  /** 是否为高光节点 */
  isHighlight?: boolean
  /** Lumi / CoT 思维链原文 */
  chainOfThought?: string
  images?: StoryImage[]
  comments?: StoryComment[]
  /** 剧情相关 HTML 可视化（折叠预览） */
  htmlVisual?: StoryHtmlVisual
  /** AI 多版本：版本总数（≥2 时可切换回退） */
  versionCount?: number
  /** AI 多版本：当前展示下标（0-based） */
  currentVersionIndex?: number
  /** AI：本轮模型生成耗时（毫秒） */
  generationDurationMs?: number
  createdAt: number
  /** 玩家输入条：当轮生效场控标签 */
  activeControlTags?: Array<{ id: string; label: string }>
  /** 互动模式拍：正文按互动气泡样式渲染 */
  fromInteractive?: boolean
  interactiveBubbles?: Array<{
    id: string
    kind: 'action' | 'dialogue' | 'thought'
    text: string
  }>
  /** API 开流式时的打字机半成品节点（未落库） */
  isStreamingDraft?: boolean
}

export type DanmakuBullet = {
  id: string
  text: string
  top: number
  durationSec: number
  hue: number
  /** 优先于 hue 的具体颜色（rgba / hex） */
  color?: string
  /** 开场延迟秒 */
  startDelaySec?: number
}

export type StoryRpgSettings = {
  mode: StoryDisplayMode
  danmakuEnabled: boolean
  thinkingChainEnabled: boolean
  /** 与 API「流式输出」同步：开=流式请求+边出边显；关=整包请求+整包显示 */
  plotSseEnabled: boolean
  autoUserReaction: boolean
  commentModeEnabled: boolean
  /** 小剧场：HTML 剧情可视化 */
  plotArtifactVisualEnabled: boolean
  /** 小剧场类型：random 或预设 id */
  plotArtifactVisualPresetId: string
  perspective: NarrativePerspective
  /**
   * 场控提示词总开关。缺省开。
   * 关闭后人称、字数、时间推进、抢话、评论、小剧场、输出语言、直出/思维链壳、导演、上帝、侧幕不注入，只保留线下预设。
   * 【本节梗概】、剧情时间轴、尾声判断仍为客户端固定注入。
   */
  consolePromptsEnabled?: boolean
  lengthTargetChars: number
  /** 上下文注入最大 token（8k～200k）；仅 full_text 模式主控「最近剧情」 */
  maxContextTokens: number
  /** 近端剧情：上下文原文 vs 近端摘要 */
  plotContextInjectMode: DatingPlotContextInjectMode
  /** summary 模式：近端摘要轮数 */
  plotSummaryInjectRounds: number
  /** 内容页显示「注入」快捷浮层（可拖动，与楼层按钮同类） */
  plotInjectRailEnabled: boolean
  heartWhisperMode: boolean
  translateEnabled: boolean
  outputLanguage: string
}

export type StoryRpgSession = {
  characterId: string
  characterName: string
  characterAvatarUrl?: string
  floor: number
  worldBookLabel?: string
  nodes: StoryNode[]
  settings: StoryRpgSettings
}

export const DIRECTOR_ACTIONS: DirectorAction[] = [
  { id: 'god', label: '上帝视角', description: '屏外旁白，主角色不可同场' },
  { id: 'director', label: '导演模式', description: '输入为下一段演出指引' },
  { id: 'side', label: '侧面叙写', description: '主角色不在场的侧幕' },
  { id: 'parallel', label: '平行事件', description: '同刻异场景切片' },
  { id: 'if-line', label: 'IF线', description: '从锚点分歧的假设分支' },
  { id: 'sse', label: 'SSE流式', description: '跟 API「流式输出」：开=流式请求；关=整包请求' },
  { id: 'continue', label: '续写方向', description: '指定剧情推进走向' },
  { id: 'npc', label: '人脉NPC插入', description: '@ 指定人脉角色出场' },
]

export const DEFAULT_STORY_RPG_SETTINGS: StoryRpgSettings = {
  mode: 'normal',
  danmakuEnabled: false,
  thinkingChainEnabled: true,
  plotSseEnabled: true,
  autoUserReaction: false,
  commentModeEnabled: false,
  /** 小剧场：HTML 剧情可视化 */
  plotArtifactVisualEnabled: false,
  plotArtifactVisualPresetId: 'random',
  perspective: 'second',
  consolePromptsEnabled: true,
  lengthTargetChars: 500,
  maxContextTokens: 200_000,
  plotContextInjectMode: 'full_text',
  plotSummaryInjectRounds: 5,
  plotInjectRailEnabled: false,
  heartWhisperMode: false,
  translateEnabled: false,
  outputLanguage: 'zh-CN',
}
