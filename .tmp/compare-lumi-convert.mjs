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

function countArr(t, arrStart) {
  const end = scanEnd(t, arrStart)
  let i = skipWs(t, arrStart + 1)
  let n = 0
  while (i < end) {
    i = skipWs(t, i)
    if (t[i] === ']') break
    i = scanEnd(t, i)
    n++
    i = skipWs(t, i)
    if (t[i] === ',') i = skipWs(t, i + 1)
  }
  return n
}

function ndjsonCount(s) {
  let n = 0
  let start = 0
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) === 10) {
      if (i > start && s.slice(start, i).trim()) n++
      start = i + 1
    }
  }
  if (start < s.length && s.slice(start).trim()) n++
  return n
}

function iterArrRaw(t, arrStart, onRaw) {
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

console.log('reading source…')
const src = fs.readFileSync('D:/示例1/雪花冷.json', 'utf8')
const root = skipWs(src, 0)
const idb = findKey(src, root, 'wechatIndexedDb')
const stores = findKey(src, idb, 'stores')
const srcMeta = {}
let i = skipWs(src, stores + 1)
const storesEnd = scanEnd(src, stores)
while (i < storesEnd) {
  i = skipWs(src, i)
  if (src[i] === '}') break
  if (src[i] !== '"') break
  const ke = scanEnd(src, i)
  const name = JSON.parse(src.slice(i, ke))
  i = skipWs(src, ke)
  i = skipWs(src, i + 1)
  const vs = i
  const ve = scanEnd(src, vs)
  const arrAt = skipWs(src, vs)
  srcMeta[name] = src[arrAt] === '[' ? countArr(src, arrAt) : -1
  i = skipWs(src, ve)
  if (src[i] === ',') i = skipWs(src, i + 1)
}

console.log('reading lumi…')
const z = unzipSync(fs.readFileSync('D:/示例1/雪花冷.slim.lumi'))
const man = JSON.parse(strFromU8(z['manifest.json']))

const diffs = []
for (const [name, cnt] of Object.entries(srcMeta)) {
  const path = `idb/${name}.ndjson`
  const out = z[path] ? ndjsonCount(strFromU8(z[path])) : -1
  const manRows = man.stores?.[name]?.rows
  // phoneKv slim drops some
  if (name === 'phoneKv') {
    diffs.push({ name, src: cnt, lumi: out, man: manRows, note: 'slim may drop' })
    continue
  }
  if (cnt !== out || (manRows != null && manRows !== out)) {
    diffs.push({ name, src: cnt, lumi: out, man: manRows })
  }
}
console.log('non-phoneKv mismatches:', diffs.filter((d) => d.name !== 'phoneKv'))
console.log('phoneKv:', diffs.find((d) => d.name === 'phoneKv'))

// character ids from characters store
function sampleIds(store, fields) {
  const path = `idb/${store}.ndjson`
  if (!z[path]) return []
  const text = strFromU8(z[path])
  const out = []
  let start = 0
  for (let p = 0; p <= text.length; p++) {
    if (p === text.length || text.charCodeAt(p) === 10) {
      const line = text.slice(start, p).trim()
      start = p + 1
      if (!line) continue
      try {
        const o = JSON.parse(line)
        const row = {}
        for (const f of fields) row[f] = o[f]
        out.push(row)
        if (out.length >= 5) break
      } catch {
        /* */
      }
    }
  }
  return out
}

console.log('characters sample', sampleIds('characters', ['id', 'name', 'nickname']))
console.log('chatMessages sample', sampleIds('chatMessages', ['id', 'characterId', 'conversationId', 'role', 'type']))

// dating archives presence
const pk = strFromU8(z['idb/phoneKv.ndjson'])
let datingLine = null
const datingKeys = []
let start = 0
for (let p = 0; p <= pk.length; p++) {
  if (p === pk.length || pk.charCodeAt(p) === 10) {
    const line = pk.slice(start, p).trim()
    start = p + 1
    if (!line) continue
    try {
      const o = JSON.parse(line)
      const k = typeof o.key === 'string' ? o.key : ''
      if (k.includes('dating') || k.includes('plot') || k.includes('archive')) {
        datingKeys.push(k.slice(0, 100))
      }
      if (k === 'wechat-dating-archives-v1') datingLine = o
    } catch {
      /* */
    }
  }
}
console.log('dating-related phoneKv keys count', datingKeys.length)
console.log('dating keys sample', datingKeys.slice(0, 20))
if (datingLine) {
  const v = datingLine.value
  let parsed = v
  if (typeof v === 'string') {
    try {
      parsed = JSON.parse(v)
    } catch {
      parsed = v
    }
  }
  if (parsed && typeof parsed === 'object') {
    const keys = Object.keys(parsed)
    console.log('dating archives top keys', keys.slice(0, 20), 'total', keys.length)
    const first = keys[0]
    if (first) {
      const entry = parsed[first]
      console.log('first archive char', first, 'type', typeof entry, Array.isArray(entry) ? `arr ${entry.length}` : entry && typeof entry === 'object' ? Object.keys(entry).slice(0, 15) : entry)
    }
  } else {
    console.log('dating value typeof', typeof v, typeof v === 'string' ? `len ${v.length}` : '')
  }
} else {
  console.log('NO wechat-dating-archives-v1 in converted phoneKv')
}

// check source for dating archives
const pkStart = findKey(src, stores, 'phoneKv')
let srcHasDating = false
let srcDatingKeys = 0
if (pkStart >= 0 && src[skipWs(src, pkStart)] === '[') {
  iterArrRaw(src, skipWs(src, pkStart), (raw) => {
    if (raw.includes('"wechat-dating-archives-v1"')) srcHasDating = true
    if (raw.includes('dating')) srcDatingKeys++
  })
}
console.log('source has dating archives kv', srcHasDating, 'source phoneKv rows mentioning dating', srcDatingKeys)

// localStorage dating
const ls = strFromU8(z['localStorage.ndjson'])
const lsDating = []
start = 0
for (let p = 0; p <= ls.length; p++) {
  if (p === ls.length || ls.charCodeAt(p) === 10) {
    const line = ls.slice(start, p).trim()
    start = p + 1
    if (!line) continue
    try {
      const o = JSON.parse(line)
      if (String(o.k).includes('dating') || String(o.k).includes('plot')) {
        lsDating.push({ k: o.k, vtype: typeof o.v, vlen: typeof o.v === 'string' ? o.v.length : 0 })
      }
    } catch {
      /* */
    }
  }
}
console.log('localStorage dating-ish', lsDating)
