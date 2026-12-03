/**
 * Compare source 雪花冷.json vs re-exported 雪花冷2.lumi
 * Focus: chat message presence, timestamps, per-character latest message.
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

function iterArr(t, arrStart, onRaw) {
  const end = scanEnd(t, arrStart)
  let i = skipWs(t, arrStart + 1)
  while (i < end) {
    i = skipWs(t, i)
    if (t[i] === ']') break
    const a = i
    const b = scanEnd(t, a)
    onRaw(t.slice(a, b))
    i = skipWs(t, b)
    if (t[i] === ',') i = skipWs(t, i + 1)
  }
}

function parseNdjson(text) {
  const out = []
  let s = 0
  for (let i = 0; i <= text.length; i++) {
    if (i === text.length || text.charCodeAt(i) === 10) {
      const line = text.slice(s, i).trim()
      s = i + 1
      if (!line) continue
      try {
        out.push(JSON.parse(line))
      } catch {
        /* */
      }
    }
  }
  return out
}

function msgText(m) {
  return String(m.content ?? m.text ?? m.body ?? '')
}

function coerceTs(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.floor(raw)
  if (typeof raw === 'string' && raw.trim()) {
    const n = Number(raw.trim())
    if (Number.isFinite(n)) return Math.floor(n)
  }
  return 0
}

console.log('load source json…')
const src = fs.readFileSync('D:/示例1/雪花冷.json', 'utf8')
const root = skipWs(src, 0)
const idb = findKey(src, root, 'wechatIndexedDb')
const stores = findKey(src, idb, 'stores')
const cmStart = findKey(src, stores, 'chatMessages')
const chStart = findKey(src, stores, 'characters')

const srcMsgs = []
iterArr(src, skipWs(src, cmStart), (raw) => {
  try {
    srcMsgs.push(JSON.parse(raw))
  } catch {
    /* */
  }
})
const srcChars = []
iterArr(src, skipWs(src, chStart), (raw) => {
  try {
    srcChars.push(JSON.parse(raw))
  } catch {
    /* */
  }
})
const nameById = Object.fromEntries(srcChars.map((c) => [c.id, c.name]))

console.log('load reexport lumi…')
const z = unzipSync(fs.readFileSync('D:/示例1/雪花冷2.lumi'))
const lumiMsgs = parseNdjson(strFromU8(z['idb/chatMessages.ndjson']))
const lumiChars = z['idb/characters.ndjson']
  ? parseNdjson(strFromU8(z['idb/characters.ndjson']))
  : []
const lumiName = Object.fromEntries(lumiChars.map((c) => [c.id, c.name]))

console.log('counts src', srcMsgs.length, 'lumi', lumiMsgs.length, 'chars', srcChars.length, lumiChars.length)

const needles = ['是我愿意的', '到时候嫌我太吵', '好喜欢你怎么办', '刚在书桌前发了会儿呆']
for (const n of needles) {
  const a = srcMsgs.filter((m) => msgText(m).includes(n))
  const b = lumiMsgs.filter((m) => msgText(m).includes(n))
  console.log('\n=== needle', JSON.stringify(n), 'src', a.length, 'lumi', b.length)
  for (const m of a.slice(0, 3)) {
    console.log(' SRC', {
      id: m.id,
      cid: m.characterId,
      name: nameById[m.characterId],
      type: m.type,
      ts: m.timestamp,
      tsType: typeof m.timestamp,
      ck: m.conversationKey,
      text: msgText(m).slice(0, 40),
    })
  }
  for (const m of b.slice(0, 3)) {
    console.log(' LUMI', {
      id: m.id,
      cid: m.characterId,
      name: lumiName[m.characterId] || nameById[m.characterId],
      type: m.type,
      ts: m.timestamp,
      tsType: typeof m.timestamp,
      ck: m.conversationKey,
      text: msgText(m).slice(0, 40),
    })
  }
}

// per character: latest message src vs lumi
function latestByChar(msgs) {
  const map = new Map()
  for (const m of msgs) {
    const cid = m.characterId || '?'
    const ts = coerceTs(m.timestamp)
    const prev = map.get(cid)
    if (!prev || ts > prev.ts) map.set(cid, { ts, text: msgText(m).slice(0, 50), id: m.id, ck: m.conversationKey, type: m.type })
  }
  return map
}

const srcLatest = latestByChar(srcMsgs)
const lumiLatest = latestByChar(lumiMsgs)

console.log('\n=== per-character LATEST message ===')
const allCids = new Set([...srcLatest.keys(), ...lumiLatest.keys()])
let mismatch = 0
for (const cid of allCids) {
  const a = srcLatest.get(cid)
  const b = lumiLatest.get(cid)
  const same = a && b && a.id === b.id && a.text === b.text
  if (!same) {
    mismatch++
    console.log({
      name: nameById[cid] || lumiName[cid] || cid,
      cid: String(cid).slice(-14),
      src: a,
      lumi: b,
    })
  }
}
console.log('latest mismatches', mismatch, '/', allCids.size)

// conversationKey sets
const srcCks = new Set(srcMsgs.map((m) => m.conversationKey).filter(Boolean))
const lumiCks = new Set(lumiMsgs.map((m) => m.conversationKey).filter(Boolean))
console.log('\nconversationKeys src', srcCks.size, 'lumi', lumiCks.size)
const onlySrc = [...srcCks].filter((k) => !lumiCks.has(k))
const onlyLumi = [...lumiCks].filter((k) => !srcCks.has(k))
console.log('ck only in src', onlySrc.length, onlySrc.slice(0, 8))
console.log('ck only in lumi', onlyLumi.length, onlyLumi.slice(0, 8))

// for character that has 是我愿意的 — dump top 5 latest from both
const willing = srcMsgs.find((m) => msgText(m).includes('是我愿意的'))
if (willing) {
  const cid = willing.characterId
  console.log('\n=== tail for character with 是我愿意的:', nameById[cid], cid)
  const srcTail = srcMsgs
    .filter((m) => m.characterId === cid)
    .sort((a, b) => coerceTs(a.timestamp) - coerceTs(b.timestamp))
    .slice(-8)
  const lumiTail = lumiMsgs
    .filter((m) => m.characterId === cid)
    .sort((a, b) => coerceTs(a.timestamp) - coerceTs(b.timestamp))
    .slice(-8)
  console.log('SRC tail:')
  for (const m of srcTail) console.log(coerceTs(m.timestamp), m.type, msgText(m).slice(0, 40), 'ck=', String(m.conversationKey || '').slice(-40))
  console.log('LUMI tail:')
  for (const m of lumiTail) console.log(coerceTs(m.timestamp), m.type, msgText(m).slice(0, 40), 'ck=', String(m.conversationKey || '').slice(-40))

  // also group by conversationKey for this char
  const srcByCk = new Map()
  for (const m of srcMsgs.filter((x) => x.characterId === cid)) {
    const k = m.conversationKey || '(none)'
    const arr = srcByCk.get(k) || []
    arr.push(m)
    srcByCk.set(k, arr)
  }
  const lumiByCk = new Map()
  for (const m of lumiMsgs.filter((x) => x.characterId === cid)) {
    const k = m.conversationKey || '(none)'
    const arr = lumiByCk.get(k) || []
    arr.push(m)
    lumiByCk.set(k, arr)
  }
  console.log('\nSRC buckets for this char:')
  for (const [k, arr] of srcByCk) {
    arr.sort((a, b) => coerceTs(a.timestamp) - coerceTs(b.timestamp))
    const last = arr[arr.length - 1]
    console.log(arr.length, 'last=', msgText(last).slice(0, 30), 'ck=', k.slice(-50))
  }
  console.log('LUMI buckets for this char:')
  for (const [k, arr] of lumiByCk) {
    arr.sort((a, b) => coerceTs(a.timestamp) - coerceTs(b.timestamp))
    const last = arr[arr.length - 1]
    console.log(arr.length, 'last=', msgText(last).slice(0, 30), 'ck=', k.slice(-50))
  }
}

// id set diff
const srcIds = new Set(srcMsgs.map((m) => m.id))
const lumiIds = new Set(lumiMsgs.map((m) => m.id))
const missingInLumi = [...srcIds].filter((id) => !lumiIds.has(id))
const extraInLumi = [...lumiIds].filter((id) => !srcIds.has(id))
console.log('\nmsg id missing in lumi', missingInLumi.length, 'extra in lumi', extraInLumi.length)
if (missingInLumi.length) {
  const samples = missingInLumi.slice(0, 5).map((id) => srcMsgs.find((m) => m.id === id))
  for (const m of samples) {
    console.log(' missing sample', m?.id, nameById[m?.characterId], msgText(m || {}).slice(0, 40), m?.timestamp)
  }
}
if (extraInLumi.length) {
  const samples = extraInLumi.slice(0, 5).map((id) => lumiMsgs.find((m) => m.id === id))
  for (const m of samples) {
    console.log(' extra sample', m?.id, lumiName[m?.characterId], msgText(m || {}).slice(0, 40), m?.timestamp)
  }
}
