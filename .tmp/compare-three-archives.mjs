/**
 * Compare 雪花冷111.json (new export) vs 雪花冷.json vs 雪花冷2.lumi
 */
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
function loadChatMessagesFromJson(path) {
  console.log('read', path, '…')
  const text = fs.readFileSync(path, 'utf8')
  const root = skipWs(text, 0)
  const idb = findKey(text, root, 'wechatIndexedDb')
  if (idb < 0) throw new Error('no wechatIndexedDb: ' + path)
  const stores = findKey(text, idb, 'stores')
  const cm = findKey(text, stores, 'chatMessages')
  const ch = findKey(text, stores, 'characters')
  const msgs = []
  const chars = []
  const loadArr = (start, into) => {
    const at = skipWs(text, start)
    const end = scanEnd(text, at)
    let i = skipWs(text, at + 1)
    while (i < end) {
      i = skipWs(text, i)
      if (text[i] === ']') break
      const a = i
      const b = scanEnd(text, a)
      try {
        into.push(JSON.parse(text.slice(a, b)))
      } catch {
        /* */
      }
      i = skipWs(text, b)
      if (text[i] === ',') i = skipWs(text, i + 1)
    }
  }
  loadArr(cm, msgs)
  loadArr(ch, chars)
  return { msgs, chars, text, size: text.length }
}
function loadChatMessagesFromLumi(path) {
  console.log('read', path, '…')
  const z = unzipSync(fs.readFileSync(path))
  const parse = (p) =>
    strFromU8(z[p] || new Uint8Array())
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
  return { msgs: parse('idb/chatMessages.ndjson'), chars: parse('idb/characters.ndjson') }
}

function txt(m) {
  return String(m?.content ?? '')
}
function ts(m) {
  return typeof m.timestamp === 'number' ? m.timestamp : Number(m.timestamp) || 0
}

const a = loadChatMessagesFromJson('D:/示例1/雪花冷.json')
const b = loadChatMessagesFromJson('D:/示例1/雪花冷111.json')
const c = loadChatMessagesFromLumi('D:/示例1/雪花冷2.lumi')

console.log('\n=== sizes / counts ===')
console.log({
  '雪花冷.json': { bytes: fs.statSync('D:/示例1/雪花冷.json').size, msgs: a.msgs.length, chars: a.chars.length },
  '雪花冷111.json': { bytes: fs.statSync('D:/示例1/雪花冷111.json').size, msgs: b.msgs.length, chars: b.chars.length },
  '雪花冷2.lumi': { bytes: fs.statSync('D:/示例1/雪花冷2.lumi').size, msgs: c.msgs.length, chars: c.chars.length },
})

const frags = ['是我愿意的', '好喜欢你怎么办', '到时候嫌我太吵', '刚在书桌前发了会儿呆', '有些反差的', '零点下线']
console.log('\n=== fragment hits in file text / chatMsgs ===')
for (const f of frags) {
  const inA = a.text.includes(f)
  const inB = b.text.includes(f)
  const msgA = a.msgs.filter((m) => txt(m).includes(f)).length
  const msgB = b.msgs.filter((m) => txt(m).includes(f)).length
  const msgC = c.msgs.filter((m) => txt(m).includes(f)).length
  console.log(f, { rawOld: inA, raw111: inB, msgOld: msgA, msg111: msgB, msgLumi2: msgC })
}

const name = (bag, id) => bag.chars.find((x) => x.id === id)?.name || id

function latestFor(msgs, chars) {
  const map = new Map()
  for (const m of msgs) {
    const cid = m.characterId || '?'
    const t = ts(m)
    const prev = map.get(cid)
    if (!prev || t > prev.t) map.set(cid, { t, text: txt(m).slice(0, 48), id: m.id, type: m.type })
  }
  return [...map.entries()].map(([cid, v]) => ({
    name: name({ chars }, cid),
    cid: cid.slice(-12),
    ...v,
  }))
}

console.log('\n=== latest per character: 雪花冷.json ===')
console.log(latestFor(a.msgs, a.chars))
console.log('\n=== latest per character: 雪花冷111.json ===')
console.log(latestFor(b.msgs, b.chars))
console.log('\n=== latest per character: 雪花冷2.lumi ===')
console.log(latestFor(c.msgs, c.chars))

// 冷清晏 / 零点下线 id from nickname
function findZero(chars) {
  return chars.find((c) => c.wechatNickname === '零点下线' || c.name === '冷清晏')
}
const zA = findZero(a.chars)
const zB = findZero(b.chars)
console.log('\n零点下线 char', { old: zA?.id, name: zA?.name, nick: zA?.wechatNickname })
console.log('零点下线 char 111', { id: zB?.id, name: zB?.name, nick: zB?.wechatNickname })

function tail(msgs, cid, n = 10) {
  return msgs
    .filter((m) => m.characterId === cid)
    .sort((x, y) => ts(x) - ts(y))
    .slice(-n)
    .map((m) => ({ ts: ts(m), type: m.type, text: txt(m).slice(0, 50) }))
}

if (zA) {
  console.log('\n=== 冷清晏 tail OLD ===')
  console.log(tail(a.msgs, zA.id))
}
if (zB) {
  console.log('\n=== 冷清晏 tail 111 ===')
  console.log(tail(b.msgs, zB.id))
}
const zC = findZero(c.chars)
if (zC) {
  console.log('\n=== 冷清晏 tail LUMI2 ===')
  console.log(tail(c.msgs, zC.id))
}

// id overlap
const idsA = new Set(a.msgs.map((m) => m.id))
const idsB = new Set(b.msgs.map((m) => m.id))
const idsC = new Set(c.msgs.map((m) => m.id))
console.log('\n=== msg id overlap ===')
console.log({
  old_vs_111_same: [...idsA].filter((id) => idsB.has(id)).length,
  only_old: [...idsA].filter((id) => !idsB.has(id)).length,
  only_111: [...idsB].filter((id) => !idsA.has(id)).length,
  old_vs_lumi2_same: [...idsA].filter((id) => idsC.has(id)).length,
  '111_vs_lumi2_same': [...idsB].filter((id) => idsC.has(id)).length,
})

// if 111 has 是我愿意的, show it
const willing = b.msgs.filter((m) => txt(m).includes('是我愿意的'))
console.log('\n111 是我愿意的 msgs', willing.length)
for (const m of willing.slice(0, 5)) {
  console.log({
    id: m.id,
    cid: m.characterId,
    name: name(b, m.characterId),
    ts: m.timestamp,
    text: txt(m),
  })
}
