import fs from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'

const z = unzipSync(fs.readFileSync('D:/示例1/雪花冷.slim.lumi'))

function parse(path) {
  return strFromU8(z[path])
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l)
      } catch {
        return null
      }
    })
    .filter(Boolean)
}

const chars = parse('idb/characters.ndjson')
const msgs = parse('idb/chatMessages.ndjson')

console.log('characters:')
for (const c of chars) {
  console.log({
    id: c.id,
    name: c.name,
    remark: c.remark,
    wechatName: c.wechatName,
    displayName: c.displayName,
    nickname: c.nickname,
  })
}

const needles = [
  '好喜欢你怎么办',
  '我也超喜欢你',
  '明天让你亲个够',
  '刚在书桌前发了会儿呆',
  '到时候嫌我太吵可不准反悔',
  '有些反差的',
  '零点下线',
]

for (const n of needles) {
  const hits = msgs.filter((m) => {
    const t = String(m.content ?? m.text ?? m.body ?? m.caption ?? '')
    return t.includes(n)
  })
  console.log('\nneedle', n, 'hits', hits.length)
  for (const m of hits.slice(0, 5)) {
    const c = chars.find((x) => x.id === m.characterId)
    console.log({
      characterId: m.characterId,
      charName: c?.name,
      type: m.type,
      isSelf: m.isSelf,
      sender: m.sender,
      conversationId: m.conversationId,
      accountId: m.accountId || m.wechatAccountId,
      text: String(m.content ?? m.text ?? '').slice(0, 40),
      createdAt: m.createdAt || m.timestamp,
    })
  }
}

// find character whose name/remark contains 零点
const zero = chars.filter((c) =>
  [c.name, c.remark, c.wechatName, c.displayName, c.nickname]
    .filter(Boolean)
    .some((s) => String(s).includes('零点') || String(s).includes('下线')),
)
console.log('\nname match 零点', zero)

// phoneKv / ls contact names
const pk = parse('idb/phoneKv.ndjson')
for (const row of pk) {
  const raw = JSON.stringify(row.value ?? '')
  if (raw.includes('零点下线') || (typeof row.key === 'string' && row.key.includes('零点'))) {
    console.log('phoneKv hit', row.key, typeof row.value, raw.slice(0, 120))
  }
}

const ls = parse('localStorage.ndjson')
for (const row of ls) {
  const raw = JSON.stringify(row.v ?? '')
  if (String(row.k).includes('零点') || raw.includes('零点下线')) {
    console.log('ls hit', row.k, raw.slice(0, 160))
  }
}
