import type { WorldBook, WorldBookItem, WorldBookPriority } from './types'
import { uid } from './utils'

export const LUMI_WORLDBOOKS_KIND = 'lumi-phone-worldbooks' as const
export const LUMI_WORLDBOOKS_VERSION = 1 as const

export type LumiWorldBooksExportV1 = {
  kind: typeof LUMI_WORLDBOOKS_KIND
  version: typeof LUMI_WORLDBOOKS_VERSION
  exportedAt: number
  name?: string
  note?: string
  worldBooks: WorldBook[]
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return x !== null && typeof x === 'object' && !Array.isArray(x)
}

function asPriority(v: unknown): WorldBookPriority {
  return v === 'after' ? 'after' : 'before'
}

function normalizeItem(raw: unknown, fallbackName: string): WorldBookItem | null {
  if (!isRecord(raw)) return null
  const content = typeof raw.content === 'string' ? raw.content : ''
  const name =
    (typeof raw.name === 'string' && raw.name.trim()) ||
    (typeof raw.comment === 'string' && raw.comment.trim()) ||
    (typeof raw.title === 'string' && raw.title.trim()) ||
    fallbackName
  const enabled =
    raw.enabled === true ||
    (raw.enabled !== false && raw.disable !== true && raw.disabled !== true)
  const keywords =
    typeof raw.keywords === 'string'
      ? raw.keywords
      : Array.isArray(raw.key)
        ? raw.key.map((k) => String(k ?? '').trim()).filter(Boolean).join('，')
        : Array.isArray(raw.keys)
          ? raw.keys.map((k) => String(k ?? '').trim()).filter(Boolean).join('，')
          : ''
  const now = Date.now()
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid('wbi')
  return {
    id,
    name: name.slice(0, 80) || '未命名条目',
    enabled,
    priority: asPriority(raw.priority),
    keywords,
    content,
    updatedAt: typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : now,
    collapsed: raw.collapsed === true,
  }
}

function normalizeBook(raw: unknown, index: number): WorldBook | null {
  if (!isRecord(raw)) return null
  const itemsRaw = Array.isArray(raw.items) ? raw.items : []
  const items = itemsRaw
    .map((it, i) => normalizeItem(it, `条目 ${i + 1}`))
    .filter((x): x is WorldBookItem => !!x)
  const name =
    (typeof raw.name === 'string' && raw.name.trim()) ||
    `世界书 ${index + 1}`
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid('wb'),
    name: name.slice(0, 64),
    enabled: raw.enabled !== false,
    items,
    collapsed: raw.collapsed === true,
  }
}

/** SillyTavern / 酒馆世界书：`{ entries: { "0": {...}, ... } }` */
function parseSillyTavernEntries(raw: Record<string, unknown>, bookName: string): WorldBook | null {
  const entries = raw.entries
  if (!isRecord(entries) && !Array.isArray(entries)) return null
  const list = Array.isArray(entries)
    ? entries
    : Object.keys(entries)
        .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
        .map((k) => (entries as Record<string, unknown>)[k])

  const items: WorldBookItem[] = []
  list.forEach((it, i) => {
    if (!isRecord(it)) return
    const content = typeof it.content === 'string' ? it.content : ''
    if (!content.trim() && it.disable === true) return
    const name =
      (typeof it.comment === 'string' && it.comment.trim()) ||
      (typeof it.name === 'string' && it.name.trim()) ||
      `条目 ${i + 1}`
    const keys = Array.isArray(it.key)
      ? it.key.map((k) => String(k ?? '').trim()).filter(Boolean)
      : []
    const keysecondary = Array.isArray(it.keysecondary)
      ? it.keysecondary.map((k) => String(k ?? '').trim()).filter(Boolean)
      : []
    const constant = it.constant === true
    items.push({
      id: uid('wbi'),
      name: name.slice(0, 80),
      enabled: it.disable !== true && it.disabled !== true,
      // 常驻条目 → 序言；关键词触发 → 尾声侧（聊天后亦可注入，由开关控制）
      priority: constant || keys.length === 0 ? 'before' : 'after',
      keywords: [...keys, ...keysecondary].join('，'),
      content,
      updatedAt: Date.now(),
      collapsed: false,
    })
  })
  if (!items.length) return null
  const originalName =
    isRecord(raw.originalData) && typeof raw.originalData.name === 'string'
      ? raw.originalData.name.trim()
      : ''
  return {
    id: uid('wb'),
    name: (bookName || originalName || '导入世界书').slice(0, 64),
    enabled: true,
    items,
    collapsed: false,
  }
}

export function buildWorldBooksExportPayload(
  worldBooks: WorldBook[],
  opts?: { name?: string; note?: string },
): LumiWorldBooksExportV1 {
  return {
    kind: LUMI_WORLDBOOKS_KIND,
    version: LUMI_WORLDBOOKS_VERSION,
    exportedAt: Date.now(),
    name: opts?.name?.trim() || undefined,
    note: opts?.note?.trim() || undefined,
    worldBooks: (worldBooks ?? []).map((wb) => ({
      ...wb,
      items: (wb.items ?? []).map((it) => ({ ...it })),
    })),
  }
}

export type ParseWorldBooksImportResult = {
  worldBooks: WorldBook[]
  source: 'lumi' | 'sillytavern' | 'books-array'
  label: string
}

/**
 * 解析世界书 JSON：
 * - Lumi：`{ kind: 'lumi-phone-worldbooks', worldBooks: [...] }`
 * - 酒馆：`{ entries: { ... } }`（可含 originalData.name）
 * - 裸数组：`WorldBook[]` 或条目数组包成一卷
 */
export function parseWorldBooksImportJson(rawText: string): ParseWorldBooksImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(String(rawText ?? '').replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('不是有效的 JSON 文件')
  }

  if (isRecord(parsed) && parsed.kind === LUMI_WORLDBOOKS_KIND) {
    const booksRaw = Array.isArray(parsed.worldBooks) ? parsed.worldBooks : []
    const worldBooks = booksRaw
      .map((b, i) => normalizeBook(b, i))
      .filter((x): x is WorldBook => !!x)
    if (!worldBooks.length) throw new Error('Lumi 世界书包里没有可用卷目')
    const label =
      (typeof parsed.name === 'string' && parsed.name.trim()) ||
      worldBooks.map((b) => b.name).join(' · ') ||
      'Lumi 世界书'
    return { worldBooks, source: 'lumi', label }
  }

  if (isRecord(parsed) && (isRecord(parsed.entries) || Array.isArray(parsed.entries))) {
    const nameHint =
      (isRecord(parsed.originalData) && typeof parsed.originalData.name === 'string'
        ? parsed.originalData.name
        : '') ||
      (typeof parsed.name === 'string' ? parsed.name : '') ||
      '酒馆世界书'
    const book = parseSillyTavernEntries(parsed, nameHint)
    if (!book) throw new Error('酒馆世界书 entries 为空或无法解析')
    return { worldBooks: [book], source: 'sillytavern', label: book.name }
  }

  if (Array.isArray(parsed)) {
    if (parsed.length && isRecord(parsed[0]) && Array.isArray(parsed[0].items)) {
      const worldBooks = parsed
        .map((b, i) => normalizeBook(b, i))
        .filter((x): x is WorldBook => !!x)
      if (!worldBooks.length) throw new Error('世界书数组为空')
      return {
        worldBooks,
        source: 'books-array',
        label: worldBooks.map((b) => b.name).join(' · '),
      }
    }
    // 当成单卷条目列表
    const items = parsed
      .map((it, i) => normalizeItem(it, `条目 ${i + 1}`))
      .filter((x): x is WorldBookItem => !!x)
    if (!items.length) throw new Error('条目数组为空')
    const book: WorldBook = {
      id: uid('wb'),
      name: '导入世界书',
      enabled: true,
      items,
      collapsed: false,
    }
    return { worldBooks: [book], source: 'books-array', label: book.name }
  }

  if (isRecord(parsed) && Array.isArray(parsed.items)) {
    const book = normalizeBook(parsed, 0)
    if (!book) throw new Error('无法解析单卷世界书')
    return { worldBooks: [book], source: 'books-array', label: book.name }
  }

  throw new Error('无法识别的世界书格式（需要 Lumi 包、酒馆 entries，或世界书数组）')
}

export function downloadWorldBooksJsonFile(payload: LumiWorldBooksExportV1, filename: string): void {
  const json = JSON.stringify(payload, null, 2)
  const name = filename.trim().endsWith('.json') ? filename.trim() : `${filename.trim()}.json`
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

/** 导入时重新分配 id，避免与现有卷/条目冲突 */
export function remintWorldBookIds(books: WorldBook[]): WorldBook[] {
  return books.map((wb) => ({
    ...wb,
    id: uid('wb'),
    items: (wb.items ?? []).map((it) => ({
      ...it,
      id: uid('wbi'),
      updatedAt: Date.now(),
    })),
  }))
}
