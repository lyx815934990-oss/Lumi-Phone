export type NodeStatus = 'draft' | 'writing' | 'done'

export type OutlineNode = {
  id: string
  title: string
  status: NodeStatus
  goal: string
  conflict: string
  outcome: string
  bodyMd: string
  characterIds: string[]
  children: OutlineNode[]
}

/** 织章 OC 档案：写作用人设圣经（全字段可选填） */
export type Character = {
  id: string

  // —— 名片 / 硬指标 ——
  name: string
  nameAlt: string
  blurb: string
  tags: string[]
  gender: string
  age: string
  height: string
  weight: string
  birthday: string
  zodiac: string
  mbti: string
  orientation: string
  identity: string
  education: string
  wealth: string
  roleInStory: string

  // —— 外貌 ——
  face: string
  hair: string
  body: string
  fashion: string
  lookPrompt: string
  aura: string

  // —— 声音 ——
  voiceNote: string
  voiceStyle: string
  voiceSample: string

  // —— 性格核心 ——
  archetype: string
  surfacePersona: string
  innerSelf: string
  strengths: string
  flaws: string
  fears: string
  habits: string

  // —— 口语 ——
  speechStyle: string
  catchphrases: string
  addressHabits: string

  // —— 背景动机 ——
  backstory: string
  publicGoal: string
  privateGoal: string
  family: string
  wounds: string

  // —— 理想型 / 好感 ——
  idealType: string
  likeTriggers: string
  dislikeTriggers: string

  // —— 反差与关系 ——
  contrastWhenInLove: string
  relationshipNotes: string

  // —— 弧线 ——
  arcStart: string
  arcMid: string
  arcEnd: string

  // —— 日常与能力 ——
  dailyLife: string
  hobbies: string
  abilities: string

  // —— 成人向（写作备注，可选） ——
  intimacyNotes: string
  taboos: string
  aftercare: string

  // —— 补笔 ——
  freeNotes: string

  updatedAt: number
}

export type Project = {
  id: string
  title: string
  summary: string
  createdAt: number
  updatedAt: number
  characters: Character[]
  tree: OutlineNode[]
}

export type AppData = {
  version: 1
  projects: Project[]
}

export const STATUS_LABEL: Record<NodeStatus, string> = {
  draft: '草稿',
  writing: '写作中',
  done: '定稿',
}

export type DossierTabId =
  | 'card'
  | 'look'
  | 'voice'
  | 'psyche'
  | 'speech'
  | 'backstory'
  | 'affinity'
  | 'contrast'
  | 'arc'
  | 'adult'
  | 'notes'

export const DOSSIER_TABS: { id: DossierTabId; label: string }[] = [
  { id: 'card', label: '名片' },
  { id: 'look', label: '外貌' },
  { id: 'voice', label: '声音' },
  { id: 'psyche', label: '性格' },
  { id: 'speech', label: '口语' },
  { id: 'backstory', label: '背景' },
  { id: 'affinity', label: '好感' },
  { id: 'contrast', label: '反差·关系' },
  { id: 'arc', label: '弧线·日常' },
  { id: 'adult', label: '成人向' },
  { id: 'notes', label: '补笔' },
]
