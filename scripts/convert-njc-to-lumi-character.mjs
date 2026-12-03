/**
 * NJC1 角色包 → Lumi 人设角色卡（character-bundle）
 *
 * NJC1 正文段为高熵密文（约 24B nonce + ciphertext），公开工具无法解密。
 * 本脚本会：
 * 1) 解析明文 meta（标题 / 备注 / 摘录）
 * 2) 若同目录存在同名 .json / .txt 明文，则优先用其填 bio / 世界书
 * 3) 输出可直接导入 Lumi「人设」的角色卡骨架
 *
 * 用法: node convert-njc-to-lumi-character.mjs <src.njc> [out.json]
 */
import fs from 'fs'
import path from 'path'

const SRC = process.argv[2]
const OUT_ARG = process.argv[3]

if (!SRC) {
  console.error('用法: node convert-njc-to-lumi-character.mjs <src.njc> [out.json]')
  process.exit(1)
}

function b64url(p) {
  let x = String(p || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  while (x.length % 4) x += '='
  return Buffer.from(x, 'base64')
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const raw = fs.readFileSync(SRC)
const text = raw.toString('utf8')
if (!text.startsWith('NJC1.')) {
  console.error('不是 NJC1 文件（文件头应为 NJC1.）')
  process.exit(1)
}

const parts = text.slice(5).split('.')
if (parts.length < 4) {
  console.error(`NJC1 分段异常：期望 ≥4 段，实际 ${parts.length}`)
  process.exit(1)
}

let meta
try {
  meta = JSON.parse(b64url(parts[0]).toString('utf8'))
} catch (e) {
  console.error('无法解析 NJC meta：', e instanceof Error ? e.message : e)
  process.exit(1)
}

const nonce = b64url(parts[2])
const cipher = b64url(parts[3])
const title = String(meta.title || meta.cards?.[0]?.name || '未命名').trim() || '未命名'
const note = String(meta.note || '').trim()
const excerpt = String(meta.excerpt || '').trim()

const dir = path.dirname(SRC)
const stem = path.basename(SRC, path.extname(SRC))
const companionCandidates = [
  path.join(dir, `${stem}.json`),
  path.join(dir, `${stem}.txt`),
  path.join(dir, `${title}.json`),
  path.join(dir, `${title}.txt`),
]

let companionText = ''
let companionPath = ''
for (const p of companionCandidates) {
  if (!fs.existsSync(p)) continue
  try {
    const t = fs.readFileSync(p, 'utf8')
    if (t.trim().length > 40) {
      companionText = t
      companionPath = p
      break
    }
  } catch {
    /* ignore */
  }
}

let bio = ''
let worldBooks = []
let parsedCompanion = null

if (companionText) {
  try {
    parsedCompanion = JSON.parse(companionText)
  } catch {
    parsedCompanion = null
  }
}

if (parsedCompanion && typeof parsedCompanion === 'object') {
  // 常见明文：description / bio / first_mes / character_book
  const desc =
    parsedCompanion.data?.description ||
    parsedCompanion.description ||
    parsedCompanion.bio ||
    parsedCompanion.mes_example ||
    ''
  if (typeof desc === 'string' && desc.trim()) bio = desc.trim()
  const book = parsedCompanion.data?.character_book || parsedCompanion.character_book
  if (book?.entries && Array.isArray(book.entries)) {
    const items = book.entries.map((e, i) => ({
      id: uid('wbi'),
      name: String(e.name || e.comment || `条目 ${i + 1}`).slice(0, 80),
      enabled: e.enabled !== false,
      priority: e.constant ? 'before' : 'after',
      keywords: Array.isArray(e.keys) ? e.keys.join('，') : '',
      content: String(e.content || ''),
      updatedAt: Date.now(),
      collapsed: false,
    }))
    if (items.length) {
      worldBooks = [
        {
          id: uid('wb'),
          name: `${title}·角色书`,
          enabled: true,
          items,
          collapsed: false,
        },
      ]
    }
  }
} else if (companionText.trim()) {
  bio = companionText.trim()
}

if (!bio) {
  bio = [
    `【来源】NJC1 角色包「${note || title}」`,
    `【说明】正文段已加密（nonce=${nonce.length}B · cipher=${cipher.length}B · 熵≈8.0），当前无法从 .njc 直接还原完整人设。`,
    `请在原应用中导出未加密的 JSON / 文本后，与本卡合并；或把明文放到同目录「${stem}.json / .txt」再重新运行本脚本。`,
    excerpt ? `\n【包内摘录】\n${excerpt}${excerpt.length >= 118 ? '…' : ''}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

const now = Date.now()
const id = uid('ch')
const mainCharacter = {
  id,
  createdAt: now,
  updatedAt: now,
  name: title,
  gender: 'other',
  age: null,
  height: '',
  weight: '',
  birthdayMD: '',
  zodiac: '',
  identity: note || 'NJC 导入',
  mbti: '',
  bio,
  openingLines: '',
  avatarUrl: '',
  wechatNickname: title,
  wechatId: '',
  wechatSignature: '',
  wechatRegion: '',
  momentsCoverUrl: '',
  worldBooks,
  worldBackgroundId: 'wb-preset-modern-urban',
  worldBackgroundEnabled: true,
}

const OUT =
  OUT_ARG ||
  path.join(
    path.dirname(SRC),
    `【Lumi Phone】-人设-${title.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 40)}.json`,
  )

const payload = {
  kind: 'lumi-phone-character-bundle',
  version: 5,
  exportedAt: now,
  rootCharacterId: id,
  mainCharacter,
  npcs: [],
  relationships: [],
  worldBackground: null,
  networkGraphViews: [],
  playerNetworkLinks: [],
  _njcMeta: {
    title,
    note,
    charCount: meta.charCount,
    bookCount: meta.bookCount,
    encrypted: true,
    nonceBytes: nonce.length,
    cipherBytes: cipher.length,
    companionPath: companionPath || null,
    warning:
      'NJC1 payload is encrypted; full persona requires plaintext companion or export from source app.',
  },
}

fs.writeFileSync(OUT, JSON.stringify(payload, null, 2), 'utf8')
console.log(
  JSON.stringify(
    {
      out: OUT,
      title,
      note,
      encrypted: true,
      companionUsed: companionPath || null,
      bioChars: bio.length,
      worldBookItems: worldBooks[0]?.items?.length ?? 0,
      excerptChars: excerpt.length,
    },
    null,
    2,
  ),
)
