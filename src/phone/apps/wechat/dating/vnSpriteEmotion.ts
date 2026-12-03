/** VN 内置立绘表情键（与语音 emotion 对齐并扩展视觉向） */
export const VN_SPRITE_EMOTIONS = [
  'calm',
  'happy',
  'sad',
  'angry',
  'surprised',
  'fearful',
  'shy',
  'thoughtful',
] as const

export type VnSpriteEmotion = (typeof VN_SPRITE_EMOTIONS)[number]

/** 表情键：内置或用户自定义 id/名称 */
export type SpriteEmotionKey = string

export const VN_SPRITE_EMOTION_LABELS: Record<VnSpriteEmotion, string> = {
  calm: '平静',
  happy: '开心',
  sad: '难过',
  angry: '生气',
  surprised: '惊讶',
  fearful: '害怕',
  shy: '害羞',
  thoughtful: '沉思',
}

export type SpriteCustomEmotionDef = {
  id: string
  /** 展示名 / 模型控制行用名，如「咬唇」 */
  name: string
  /** 告诉模型何时用这张立绘 */
  description: string
}

const ALIAS_TO_EMOTION: Record<string, VnSpriteEmotion> = {
  calm: 'calm',
  neutral: 'calm',
  default: 'calm',
  normal: 'calm',
  fluent: 'calm',
  平静: 'calm',
  默认: 'calm',
  冷静: 'calm',
  淡定: 'calm',
  happy: 'happy',
  joy: 'happy',
  smile: 'happy',
  开心: 'happy',
  高兴: 'happy',
  快乐: 'happy',
  欢喜: 'happy',
  sad: 'sad',
  sorrow: 'sad',
  cry: 'sad',
  难过: 'sad',
  伤心: 'sad',
  悲伤: 'sad',
  哭: 'sad',
  angry: 'angry',
  mad: 'angry',
  disgusted: 'angry',
  生气: 'angry',
  愤怒: 'angry',
  恼火: 'angry',
  surprised: 'surprised',
  shock: 'surprised',
  惊讶: 'surprised',
  吃惊: 'surprised',
  错愕: 'surprised',
  fearful: 'fearful',
  fear: 'fearful',
  scared: 'fearful',
  害怕: 'fearful',
  恐惧: 'fearful',
  shy: 'shy',
  embarrassed: 'shy',
  blush: 'shy',
  害羞: 'shy',
  羞涩: 'shy',
  脸红: 'shy',
  thoughtful: 'thoughtful',
  whisper: 'thoughtful',
  serious: 'thoughtful',
  沉思: 'thoughtful',
  认真: 'thoughtful',
  思索: 'thoughtful',
  低语: 'thoughtful',
}

function normToken(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
}

export function isPresetSpriteEmotion(key: string | null | undefined): key is VnSpriteEmotion {
  return (VN_SPRITE_EMOTIONS as readonly string[]).includes(String(key || '').trim())
}

/** 语音 emotion → 立绘内置键 */
export function mapVoiceEmotionToSprite(emotion: string | null | undefined): SpriteEmotionKey {
  return normalizeVnSpriteEmotion(emotion)
}

/** 仅解析内置别名；未知则回退 calm（兼容旧调用） */
export function normalizeVnSpriteEmotion(raw: string | null | undefined): VnSpriteEmotion {
  const t = normToken(String(raw || ''))
  if (!t) return 'calm'
  if (isPresetSpriteEmotion(t)) return t
  const zh = String(raw || '')
    .trim()
    .replace(/\s+/g, '')
  return ALIAS_TO_EMOTION[t] || ALIAS_TO_EMOTION[zh] || 'calm'
}

/**
 * 解析表情键：先内置别名，再匹配自定义（按 id / 名称），否则保留原文作为临时键。
 */
export function resolveSpriteEmotionKey(
  raw: string | null | undefined,
  customEmotions?: SpriteCustomEmotionDef[] | null,
): SpriteEmotionKey {
  const original = String(raw || '').trim()
  if (!original) return 'calm'
  const preset = (() => {
    const t = normToken(original)
    if (isPresetSpriteEmotion(t)) return t
    const zh = original.replace(/\s+/g, '')
    return ALIAS_TO_EMOTION[t] || ALIAS_TO_EMOTION[zh] || null
  })()
  if (preset) return preset
  const list = customEmotions || []
  const want = normToken(original)
  for (const c of list) {
    if (String(c.id || '').trim() === original.trim()) return c.id
    if (normToken(c.name) === want) return c.id
  }
  for (const c of list) {
    const n = normToken(c.name)
    if (n && (n.includes(want) || want.includes(n))) return c.id
  }
  // 未登记的自定义名：仍作键，便于模型先写控制行、用户后补图
  return original
}

export function spriteEmotionLabel(
  key: SpriteEmotionKey,
  customEmotions?: SpriteCustomEmotionDef[] | null,
): string {
  if (isPresetSpriteEmotion(key)) return VN_SPRITE_EMOTION_LABELS[key]
  const hit = (customEmotions || []).find((c) => c.id === key || normToken(c.name) === normToken(key))
  return hit?.name || key
}

export type VnSpriteLookCue = {
  /** 衣柜套装名；null 表示本行不改服装 */
  outfitName: string | null
  /** 表情原文 token（尚未 resolve 到 id） */
  emotionToken: string | null
}

function splitOutfitEmotionBody(body: string): { outfitName: string | null; emotionToken: string | null } {
  const raw = String(body || '').trim()
  if (!raw) return { outfitName: null, emotionToken: null }
  const parts = raw.split(/[｜|/]/u).map((x) => x.trim()).filter(Boolean)
  if (parts.length >= 2) {
    return { outfitName: parts[0] || null, emotionToken: parts[1] || null }
  }
  const t = normToken(raw)
  const zh = raw.replace(/\s+/g, '')
  if (ALIAS_TO_EMOTION[t] || ALIAS_TO_EMOTION[zh] || isPresetSpriteEmotion(t)) {
    return { outfitName: null, emotionToken: raw }
  }
  // 单 token：可能是服装名，也可能是自定义表情名——留给上层结合衣柜/自定义表判断
  return { outfitName: raw, emotionToken: null }
}

/**
 * 解析立绘控制行：
 * - 【立绘服装】日常校服
 * - 【立绘换装】睡衣｜咬唇
 * - 【立绘表情】开心 / 【立绘表情】咬唇
 * - 【立绘】睡衣｜开心
 */
export function extractVnSpriteLookCue(line: string): VnSpriteLookCue | null {
  const t = String(line || '').trim()
  if (!t) return null

  const outfitM =
    t.match(/^【\s*(?:立绘服装|立绘换装|换装|服装)\s*】\s*(.+)$/u) ||
    t.match(/^(?:立绘服装|立绘换装|换装)\s*[：:]\s*(.+)$/u)
  if (outfitM) {
    return splitOutfitEmotionBody(String(outfitM[1] || ''))
  }

  const emotionM =
    t.match(/^【\s*(?:立绘表情|表情)\s*】\s*(.+)$/u) ||
    t.match(/^立绘表情\s*[：:]\s*(.+)$/u)
  if (emotionM) {
    const token = String(emotionM[1] || '')
      .trim()
      .split(/[，,。！？\s|/｜]/u)[0]
      ?.trim()
    if (!token) return null
    return { outfitName: null, emotionToken: token }
  }

  const lookM = t.match(/^【\s*立绘\s*】\s*(.+)$/u) || t.match(/^立绘\s*[：:]\s*(.+)$/u)
  if (lookM) {
    const split = splitOutfitEmotionBody(String(lookM[1] || ''))
    if (!split.outfitName && !split.emotionToken) return null
    return split
  }

  return null
}

/** 在已知衣柜名与自定义表情下，消歧「【立绘】xxx」单 token */
export function disambiguateLookToken(
  token: string,
  outfitNames: string[],
  customEmotions: SpriteCustomEmotionDef[],
): VnSpriteLookCue {
  const raw = String(token || '').trim()
  if (!raw) return { outfitName: null, emotionToken: null }
  const want = normToken(raw)
  const outfitHit = outfitNames.find((n) => normToken(n) === want)
  if (outfitHit) return { outfitName: outfitHit, emotionToken: null }
  const customHit = customEmotions.find((c) => normToken(c.name) === want || c.id === raw)
  if (customHit) return { outfitName: null, emotionToken: customHit.name }
  const preset = ALIAS_TO_EMOTION[want] || ALIAS_TO_EMOTION[raw.replace(/\s+/g, '')]
  if (preset) return { outfitName: null, emotionToken: raw }
  // 默认当作服装名（换装更稀有、更需显式）；自定义表情请用【立绘表情】
  return { outfitName: raw, emotionToken: null }
}

export function isVnSpriteLookControlLine(line: string): boolean {
  const t = String(line || '').trim()
  if (!t) return false
  if (/^【\s*(?:立绘服装|立绘换装|换装|服装|立绘表情|表情|立绘)\s*】/u.test(t)) {
    return extractVnSpriteLookCue(t) != null
  }
  return false
}

/** @deprecated */
export function extractVnSpriteEmotionCue(line: string): VnSpriteEmotion | null {
  const cue = extractVnSpriteLookCue(line)
  if (!cue?.emotionToken) return null
  return normalizeVnSpriteEmotion(cue.emotionToken)
}

/** @deprecated */
export function isVnSpriteEmotionControlLine(line: string): boolean {
  return isVnSpriteLookControlLine(line)
}

export function matchOutfitName(candidates: string[], rawName: string | null | undefined): string | null {
  const want = normToken(String(rawName || ''))
  if (!want || !candidates.length) return null
  for (const c of candidates) {
    const n = normToken(c)
    if (n && n === want) return c
  }
  for (const c of candidates) {
    const n = normToken(c)
    if (n && (n.includes(want) || want.includes(n))) return c
  }
  return null
}

export function newCustomEmotionId(): string {
  return `ce-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}
