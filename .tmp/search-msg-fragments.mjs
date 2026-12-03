import fs from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'

function skipWs(t, i) {
  while (i < t.length) {
    const c = t.charCodeAt(i)
    if (c === 32 || c === 9 || c === 10 || c === 13) i++
    else break
  }
  return i
}
function scanEnd(t, s) {
  let i = skipWs(t, s)
  const ch = t[i]
  if (ch === '"') {
    i++
    while (i < t.length) {
      const c = t[i]
      if (c === '\\') {
        i += 2
        continue
      }
      if (c === '"') return i + 1
      i++
    }
    throw new Error('str')
  }
  if (ch === '{' || ch === '[') {
    const o = ch
    const c = ch === '{' ? '}' : ']'
    let d = 1
    i++
    while (i < t.length && d > 0) {
      const x = t[i]
      if (x === '"') {
        i++
        while (i < t.length) {
          const s2 = t[i]
          if (s2 === '\\') {
            i += 2
            continue
          }
          if (s2 === '"') {
            i++
            break
          }
          i++
        }
        continue
      }
      if (x === o) d++
      else if (x === c) d--
      i++
    }
    return i
  }
  while (i < t.length) {
    const c = t.charCodeAt(i)
    if (
      (c >= 48 && c <= 57) ||
      c === 45 ||
      c === 43 ||
      c === 46 ||
      c === 101 ||
      c === 69 ||
      c === 110 ||
      c === 117 ||
      c === 108 ||
      c === 116 ||
      c === 114 ||
      c === 102 ||
      c === 97 ||
      c === 115
    ) {
      i++
      continue
    }
    break
  }
  return i
}
function findKey(t, obj, key) {
  const end = scanEnd(t, obj)
  let i = skipWs(t, obj + 1)
  const needle = `"${key}"`
  while (i < end) {
    if (t[i] === '}') break
    if (t[i] !== '"') {
      const n = t.indexOf('"', i)
      if (n < 0 || n >= end) return -1
      i = n
      continue
    }
    const ke = scanEnd(t, i)
    const kr = t.slice(i, ke)
    i = skipWs(t, ke)
    if (t[i] !== ':') return -1
    i = skipWs(t, i + 1)
    if (kr === needle) return i
    i = scanEnd(t, i)
    i = skipWs(t, i)
    if (t[i] === ',') i = skipWs(t, i + 1)
  }
  return -1
}

const frags = [
  '是我愿意的',
  '愿意的',
  '糟蹋',
  '亲个够',
  '好喜欢你',
  '我也超喜欢',
  '零点下线',
  '有些反差的',
  '嫌我太吵',
  '贴贴',
]

console.log('scanning raw json file for fragments…')
const src = fs.readFileSync('D:/示例1/雪花冷.json', 'utf8')
for (const f of frags) {
  let count = 0
  let idx = 0
  const positions = []
  while ((idx = src.indexOf(f, idx)) >= 0) {
    count++
    if (positions.length < 3) positions.push(idx)
    idx += f.length
  }
  console.log(JSON.stringify(f), 'hits', count)
  for (const p of positions) {
    console.log('  ctx:', JSON.stringify(src.slice(Math.max(0, p - 30), p + f.length + 40)))
  }
}

// latest 冷清晏 messages from source
const root = skipWs(src, 0)
const idb = findKey(src, root, 'wechatIndexedDb')
const stores = findKey(src, idb, 'stores')
const cm = findKey(src, stores, 'chatMessages')
const cid = 'ch-1795666126398-k9gwyo'
const msgs = []
const end = scanEnd(src, skipWs(src, cm))
let i = skipWs(src, skipWs(src, cm) + 1)
while (i < end) {
  i = skipWs(src, i)
  if (src[i] === ']') break
  const a = i
  const b = scanEnd(src, a)
  const raw = src.slice(a, b)
  if (raw.includes(cid)) {
    try {
      const m = JSON.parse(raw)
      if (m.characterId === cid) msgs.push(m)
    } catch {
      /* */
    }
  }
  i = skipWs(src, b)
  if (src[i] === ',') i = skipWs(src, i + 1)
}
msgs.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
console.log('\n冷清晏 total msgs', msgs.length)
console.log('LAST 12:')
for (const m of msgs.slice(-12)) {
  console.log(m.timestamp, m.type, String(m.content || '').slice(0, 60))
}

// character avatar / remark for 冷清晏
const chStore = findKey(src, stores, 'characters')
const chEnd = scanEnd(src, skipWs(src, chStore))
i = skipWs(src, skipWs(src, chStore) + 1)
while (i < chEnd) {
  i = skipWs(src, i)
  if (src[i] === ']') break
  const a = i
  const b = scanEnd(src, a)
  const raw = src.slice(a, b)
  if (raw.includes(cid)) {
    const c = JSON.parse(raw)
    if (c.id === cid) {
      console.log('\n冷清晏 character fields:', {
        name: c.name,
        remark: c.remark,
        wechatNickname: c.wechatNickname,
        avatarUrl: typeof c.avatarUrl === 'string' ? c.avatarUrl.slice(0, 80) : c.avatarUrl,
      })
    }
  }
  i = skipWs(src, b)
  if (src[i] === ',') i = skipWs(src, i + 1)
}

// personaContacts remark 零点下线
const pkStart = findKey(src, stores, 'phoneKv')
let foundContact = false
i = skipWs(src, skipWs(src, pkStart) + 1)
const pkEnd = scanEnd(src, skipWs(src, pkStart))
while (i < pkEnd) {
  i = skipWs(src, i)
  if (src[i] === ']') break
  const a = i
  const b = scanEnd(src, a)
  const raw = src.slice(a, b)
  if (raw.includes('零点下线')) {
    foundContact = true
    try {
      const row = JSON.parse(raw)
      console.log('\nphoneKv row with 零点下线 key=', row.key)
      const v = typeof row.value === 'string' ? row.value : JSON.stringify(row.value)
      const idx = v.indexOf('零点下线')
      console.log(' ctx', v.slice(Math.max(0, idx - 80), idx + 120))
    } catch {
      console.log(' raw hit len', raw.length)
    }
  }
  i = skipWs(src, b)
  if (src[i] === ',') i = skipWs(src, i + 1)
}
if (!foundContact) console.log('\nno phoneKv 零点下线 (check localStorage)')

const ls = findKey(src, root, 'localStorage')
// just indexOf in ls region
const lsEnd = scanEnd(src, ls)
const lsSlice = src.slice(ls, lsEnd)
for (const f of ['零点下线', '是我愿意的', '糟蹋']) {
  console.log('in localStorage region', f, lsSlice.includes(f))
}
