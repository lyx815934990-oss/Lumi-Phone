import type { Character } from '../types'
import { uid } from './id'

const EMPTY_STRING_KEYS = [
  'nameAlt',
  'blurb',
  'gender',
  'age',
  'height',
  'weight',
  'birthday',
  'zodiac',
  'mbti',
  'orientation',
  'identity',
  'education',
  'wealth',
  'roleInStory',
  'face',
  'hair',
  'body',
  'fashion',
  'lookPrompt',
  'aura',
  'voiceNote',
  'voiceStyle',
  'voiceSample',
  'archetype',
  'surfacePersona',
  'innerSelf',
  'strengths',
  'flaws',
  'fears',
  'habits',
  'speechStyle',
  'catchphrases',
  'addressHabits',
  'backstory',
  'publicGoal',
  'privateGoal',
  'family',
  'wounds',
  'idealType',
  'likeTriggers',
  'dislikeTriggers',
  'contrastWhenInLove',
  'relationshipNotes',
  'arcStart',
  'arcMid',
  'arcEnd',
  'dailyLife',
  'hobbies',
  'abilities',
  'intimacyNotes',
  'taboos',
  'aftercare',
  'freeNotes',
] as const

type StringKey = (typeof EMPTY_STRING_KEYS)[number]

export function createEmptyCharacter(name = '新角色'): Character {
  const base = Object.fromEntries(EMPTY_STRING_KEYS.map((k) => [k, ''])) as Record<
    StringKey,
    string
  >
  return {
    id: uid('ch'),
    name,
    tags: [],
    updatedAt: Date.now(),
    ...base,
  }
}

/** 兼容旧版仅含 name/blurb/tags 的角色数据 */
export function normalizeCharacter(raw: Partial<Character> & { id?: string; name?: string }): Character {
  const empty = createEmptyCharacter(raw.name?.trim() || '未命名')
  const merged: Character = {
    ...empty,
    ...raw,
    id: raw.id || empty.id,
    name: raw.name?.trim() || empty.name,
    tags: Array.isArray(raw.tags) ? raw.tags.filter(Boolean) : [],
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  }
  for (const key of EMPTY_STRING_KEYS) {
    const v = merged[key]
    if (typeof v !== 'string') (merged as Record<string, unknown>)[key] = ''
  }
  return merged
}

export function normalizeCharacters(list: unknown): Character[] {
  if (!Array.isArray(list)) return []
  return list.map((item) => normalizeCharacter((item ?? {}) as Partial<Character>))
}

/** 粗略完整度：已填字段占比 */
export function characterCompleteness(c: Character): number {
  const keys: (keyof Character)[] = [
    'name',
    'blurb',
    'gender',
    'age',
    'height',
    'mbti',
    'identity',
    'roleInStory',
    'face',
    'hair',
    'lookPrompt',
    'aura',
    'voiceNote',
    'archetype',
    'surfacePersona',
    'innerSelf',
    'strengths',
    'flaws',
    'catchphrases',
    'backstory',
    'publicGoal',
    'privateGoal',
    'idealType',
    'likeTriggers',
    'contrastWhenInLove',
    'arcStart',
    'hobbies',
  ]
  let filled = 0
  for (const k of keys) {
    const v = c[k]
    if (typeof v === 'string' && v.trim()) filled++
  }
  if (c.tags.length > 0) filled++
  const total = keys.length + 1
  return Math.round((filled / total) * 100)
}
