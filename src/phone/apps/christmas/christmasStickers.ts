/**
 * 圣诞手账贴纸：正文内嵌标记 ※贴纸·雪花※ ，预览与导出共用
 */

export const CHRISTMAS_STICKER_KINDS = [
  '雪花',
  '冬青',
  '拐杖糖',
  '小礼物',
  '星星',
  '袜子',
  '铃铛',
  '姜饼',
] as const

export type ChristmasStickerKind = (typeof CHRISTMAS_STICKER_KINDS)[number]

export type ChristmasLetterSegment =
  | { type: 'text'; text: string }
  | { type: 'sticker'; kind: ChristmasStickerKind }

/**
 * 正文内贴纸标记。兼容模型常见变体：
 * - ※贴纸·雪花※ / ※贴纸:雪花※
 * - ※貼紙・雪花※（日文/繁体 + 全角中点）
 * - ※ステッカー・雪花※ / ※sticker·snow※
 */
export const CHRISTMAS_STICKER_MARK_RE =
  /※\s*(?:贴纸|貼紙|ステッカー|sticker)\s*[·•・‧.:：\-、]?\s*([^※\n]{1,16})\s*※/gi

/** 更宽的「像贴纸但名字认不出」标记，用于清掉残渣，避免原文印在信纸上 */
const CHRISTMAS_STICKER_LOOSE_MARK_RE =
  /※\s*(?:贴纸|貼紙|ステッカー|sticker)?\s*[·•・‧.:：\-、]?\s*[^\s※\n]{0,16}\s*※/gi

const KIND_ALIASES: Record<string, ChristmasStickerKind> = {
  雪花: '雪花',
  雪: '雪花',
  雪の結晶: '雪花',
  ゆき: '雪花',
  スノー: '雪花',
  スノーフレーク: '雪花',
  snow: '雪花',
  snowflake: '雪花',
  冬青: '冬青',
  槲寄生: '冬青',
  ホーリー: '冬青',
  holly: '冬青',
  拐杖糖: '拐杖糖',
  キャンディケイン: '拐杖糖',
  糖果: '拐杖糖',
  cane: '拐杖糖',
  candycane: '拐杖糖',
  小礼物: '小礼物',
  小禮物: '小礼物',
  礼物: '小礼物',
  禮物: '小礼物',
  プレゼント: '小礼物',
  gift: '小礼物',
  present: '小礼物',
  星星: '星星',
  星: '星星',
  スター: '星星',
  star: '星星',
  袜子: '袜子',
  襪子: '袜子',
  ソックス: '袜子',
  sock: '袜子',
  铃铛: '铃铛',
  鈴鐺: '铃铛',
  鈴: '铃铛',
  铃: '铃铛',
  ベル: '铃铛',
  bell: '铃铛',
  姜饼: '姜饼',
  薑餅: '姜饼',
  ジンジャー: '姜饼',
  饼干: '姜饼',
  cookie: '姜饼',
  gingerbread: '姜饼',
}

export function normalizeChristmasStickerKind(raw: string): ChristmasStickerKind | null {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed) return null
  if ((CHRISTMAS_STICKER_KINDS as readonly string[]).includes(trimmed)) {
    return trimmed as ChristmasStickerKind
  }
  const key = trimmed
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[ー−–—]/g, '')
  return KIND_ALIASES[key] ?? KIND_ALIASES[trimmed] ?? null
}

export function stickerMark(kind: ChristmasStickerKind): string {
  return `※贴纸·${kind}※`
}

export function parseChristmasLetterSegments(body: string): ChristmasLetterSegment[] {
  const src = String(body ?? '')
  if (!src) return []
  const out: ChristmasLetterSegment[] = []
  const re = new RegExp(CHRISTMAS_STICKER_MARK_RE.source, 'gi')
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    if (m.index > last) {
      out.push({ type: 'text', text: src.slice(last, m.index) })
    }
    const kind = normalizeChristmasStickerKind(m[1] ?? '')
    if (kind) out.push({ type: 'sticker', kind })
    // 认不出名字的贴纸标记直接丢掉，不要把 ※貼紙・…※ 原文印在信纸上
    last = m.index + m[0].length
  }
  if (last < src.length) out.push({ type: 'text', text: src.slice(last) })
  return out
}

export function countChristmasStickersInBody(body: string): number {
  return parseChristmasLetterSegments(body).filter((s) => s.type === 'sticker').length
}

export function stripChristmasStickerMarks(body: string): string {
  return String(body ?? '')
    .replace(CHRISTMAS_STICKER_MARK_RE, '')
    .replace(CHRISTMAS_STICKER_LOOSE_MARK_RE, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** 在段落中部插入贴纸标记，便于文字环绕（不单独占行） */
function insertStickerIntoParagraph(para: string, mark: string): string {
  const t = para.trim()
  if (!t) return mark
  // 优先在句读后插入，保证环绕在正文中间（中日韩标点）
  const punct = /[。！？；…、．!?]/g
  let cut = -1
  let m: RegExpExecArray | null
  while ((m = punct.exec(t))) {
    if (m.index >= Math.floor(t.length * 0.28) && m.index <= Math.floor(t.length * 0.72)) {
      cut = m.index + 1
      break
    }
  }
  if (cut < 0) cut = Math.max(1, Math.floor(t.length / 2))
  return `${t.slice(0, cut)}${mark}${t.slice(cut)}`
}

/** 若正文没有贴纸，在段落中随手贴 2～3 枚；已有则规范化为统一简体标记 */
export function ensureChristmasStickersInBody(body: string): string {
  // 先按宽松规则清掉无法识别的 ※…※ 残渣，再解析正式贴纸
  const preCleaned = String(body ?? '')
    .replace(CHRISTMAS_STICKER_MARK_RE, (_full, name: string) => {
      const kind = normalizeChristmasStickerKind(name)
      return kind ? stickerMark(kind) : ''
    })
    .replace(CHRISTMAS_STICKER_LOOSE_MARK_RE, '')

  const segments = parseChristmasLetterSegments(preCleaned)
  const has = segments.some((s) => s.type === 'sticker')
  if (has) {
    return segments
      .map((s) => (s.type === 'sticker' ? stickerMark(s.kind) : s.text))
      .join('')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  const plain = stripChristmasStickerMarks(preCleaned)
  const paras = plain
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (paras.length === 0) return plain

  const pool = [...CHRISTMAS_STICKER_KINDS]
  const pick = () => {
    const i = Math.floor(Math.random() * pool.length)
    return pool.splice(i, 1)[0]!
  }

  const n = Math.min(3, Math.max(2, Math.ceil(paras.length / 2)))
  const slots = new Set<number>()
  if (paras.length === 1) {
    slots.add(0)
  } else {
    slots.add(0)
    if (n >= 2) slots.add(Math.floor((paras.length - 1) / 2))
    if (n >= 3) slots.add(paras.length - 1)
  }

  return paras
    .map((p, i) => (slots.has(i) && pool.length ? insertStickerIntoParagraph(p, stickerMark(pick())) : p))
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function christmasStickerLabel(kind: ChristmasStickerKind): string {
  return kind
}

export function christmasStickerAccent(kind: ChristmasStickerKind): { bg: string; ink: string; border: string } {
  switch (kind) {
    case '雪花':
      return { bg: '#eef6fb', ink: '#3a6a88', border: '#8eb6d0' }
    case '冬青':
      return { bg: '#e8f2ea', ink: '#1e4a35', border: '#5a8f6e' }
    case '拐杖糖':
      return { bg: '#fceeee', ink: '#8a2e2e', border: '#d48a8a' }
    case '小礼物':
      return { bg: '#f7f0e0', ink: '#6a5420', border: '#c9a227' }
    case '星星':
      return { bg: '#fbf6e4', ink: '#8a6f1a', border: '#e0c56a' }
    case '袜子':
      return { bg: '#f8ecec', ink: '#7a3030', border: '#c07070' }
    case '铃铛':
      return { bg: '#f4efe2', ink: '#6a5a28', border: '#c9a227' }
    case '姜饼':
      return { bg: '#f3e6d6', ink: '#6b4a2e', border: '#c4a07a' }
  }
}
