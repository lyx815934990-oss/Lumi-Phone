/**
 * 酒馆世界书（entries）→ Lumi 世界书导入 JSON
 * 用法: node convert-st-worldbook-to-lumi.mjs <src.json> [out.json] [显示名]
 */
import fs from 'fs'
import path from 'path'

const SRC = process.argv[2]
const OUT_ARG = process.argv[3]
const LABEL_ARG = process.argv[4]

if (!SRC) {
  console.error('用法: node convert-st-worldbook-to-lumi.mjs <src.json> [out.json] [显示名]')
  process.exit(1)
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const j = JSON.parse(fs.readFileSync(SRC, 'utf8'))
const entries = j?.entries
if (!entries || (typeof entries !== 'object' && !Array.isArray(entries))) {
  console.error('不是酒馆世界书（缺少 entries）')
  process.exit(1)
}

const list = Array.isArray(entries)
  ? entries
  : Object.keys(entries)
      .sort((a, b) => Number(a) - Number(b) || String(a).localeCompare(String(b)))
      .map((k) => entries[k])

const originalName =
  (j.originalData && typeof j.originalData.name === 'string' && j.originalData.name.trim()) ||
  (typeof j.name === 'string' && j.name.trim()) ||
  ''
const baseName = path.basename(SRC, path.extname(SRC))
const LABEL = (LABEL_ARG || originalName || baseName).trim().slice(0, 64)

const items = []
for (let i = 0; i < list.length; i++) {
  const it = list[i]
  if (!it || typeof it !== 'object') continue
  const content = typeof it.content === 'string' ? it.content : ''
  if (!content.trim() && it.disable === true) continue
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
    priority: constant || keys.length === 0 ? 'before' : 'after',
    keywords: [...keys, ...keysecondary].join('，'),
    content,
    updatedAt: Date.now(),
    collapsed: false,
  })
}

if (!items.length) {
  console.error('entries 为空')
  process.exit(1)
}

const payload = {
  kind: 'lumi-phone-worldbooks',
  version: 1,
  exportedAt: Date.now(),
  name: LABEL,
  note: `由酒馆世界书转换 · 源文件 ${path.basename(SRC)}`,
  worldBooks: [
    {
      id: uid('wb'),
      name: LABEL,
      enabled: true,
      items,
      collapsed: false,
    },
  ],
}

const OUT =
  OUT_ARG ||
  path.join(
    path.dirname(SRC),
    `【Lumi】世界书-${LABEL.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 48)}.json`,
  )

fs.writeFileSync(OUT, JSON.stringify(payload, null, 2), 'utf8')
console.log(
  JSON.stringify(
    {
      out: OUT,
      label: LABEL,
      books: 1,
      items: items.length,
      enabled: items.filter((x) => x.enabled).length,
      fileKB: +(fs.statSync(OUT).size / 1024).toFixed(1),
    },
    null,
    2,
  ),
)
