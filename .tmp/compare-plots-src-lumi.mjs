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

function extractPhoneKvRow(src, keyExact) {
  const root = skipWs(src, 0)
  const idb = findKey(src, root, 'wechatIndexedDb')
  const stores = findKey(src, idb, 'stores')
  const pk = findKey(src, stores, 'phoneKv')
  const arr = skipWs(src, pk)
  const end = scanEnd(src, arr)
  let i = skipWs(src, arr + 1)
  const needle = `"key":"${keyExact}"`
  const needle2 = `"key": "${keyExact}"`
  while (i < end) {
    i = skipWs(src, i)
    if (src[i] === ']') break
    const a = i
    const b = scanEnd(src, a)
    const raw = src.slice(a, b)
    if (raw.includes(needle) || raw.includes(needle2)) return JSON.parse(raw)
    i = skipWs(src, b)
    if (src[i] === ',') i = skipWs(src, i + 1)
  }
  return null
}

function summarizeArchives(val) {
  let obj = val
  if (typeof val === 'string') obj = JSON.parse(val)
  const out = {}
  for (const [id, a] of Object.entries(obj || {})) {
    const plots = Array.isArray(a?.plots) ? a.plots.length : 0
    out[id] = {
      plots,
      progress: a?.currentProgress,
      plotIds: Array.isArray(a?.plots) ? a.plots.slice(0, 3).map((p) => p?.id || p?.plotId || '?') : [],
    }
  }
  return out
}

console.log('load src archives…')
const src = fs.readFileSync('D:/示例1/雪花冷.json', 'utf8')
const srcRow = extractPhoneKvRow(src, 'wechat-dating-archives-v1')
const srcSum = summarizeArchives(srcRow.value)

const z = unzipSync(fs.readFileSync('D:/示例1/雪花冷.slim.lumi'))
const pkLines = strFromU8(z['idb/phoneKv.ndjson']).split('\n').filter(Boolean)
const lumiRow = pkLines.map((l) => JSON.parse(l)).find((r) => r.key === 'wechat-dating-archives-v1')
const lumiSum = summarizeArchives(lumiRow.value)

const ids = new Set([...Object.keys(srcSum), ...Object.keys(lumiSum)])
let mismatch = 0
for (const id of ids) {
  const s = srcSum[id]
  const l = lumiSum[id]
  if (!s || !l || s.plots !== l.plots || JSON.stringify(s.progress) !== JSON.stringify(l.progress)) {
    mismatch++
    if (mismatch <= 12) console.log('DIFF', id, { src: s, lumi: l })
  }
}
console.log('archive char diffs', mismatch, '/', ids.size)

// deep equality hash of full archives JSON
const srcJson = JSON.stringify(typeof srcRow.value === 'string' ? JSON.parse(srcRow.value) : srcRow.value)
const lumiJson = JSON.stringify(typeof lumiRow.value === 'string' ? JSON.parse(lumiRow.value) : lumiRow.value)
console.log('archives JSON identical?', srcJson === lumiJson, 'srcLen', srcJson.length, 'lumiLen', lumiJson.length)

// chat message counts by character from source vs lumi
function countChat(srcText) {
  const root = skipWs(srcText, 0)
  const idb = findKey(srcText, root, 'wechatIndexedDb')
  const stores = findKey(srcText, idb, 'stores')
  const cm = findKey(srcText, stores, 'chatMessages')
  const arr = skipWs(srcText, cm)
  const end = scanEnd(srcText, arr)
  let i = skipWs(srcText, arr + 1)
  const map = new Map()
  let n = 0
  while (i < end) {
    i = skipWs(srcText, i)
    if (srcText[i] === ']') break
    const a = i
    const b = scanEnd(srcText, a)
    const raw = srcText.slice(a, b)
    const m = raw.match(/"characterId"\s*:\s*"([^"]+)"/)
    const id = m ? m[1] : '?'
    map.set(id, (map.get(id) || 0) + 1)
    n++
    i = skipWs(srcText, b)
    if (srcText[i] === ',') i = skipWs(srcText, i + 1)
  }
  return { n, map }
}

console.log('count src chats…')
const srcChat = countChat(src)
const lumiChatLines = strFromU8(z['idb/chatMessages.ndjson']).split('\n').filter(Boolean)
const lumiMap = new Map()
for (const line of lumiChatLines) {
  const o = JSON.parse(line)
  const id = o.characterId || '?'
  lumiMap.set(id, (lumiMap.get(id) || 0) + 1)
}
console.log('chat total src', srcChat.n, 'lumi', lumiChatLines.length)
let chatDiff = 0
const allChatIds = new Set([...srcChat.map.keys(), ...lumiMap.keys()])
for (const id of allChatIds) {
  const a = srcChat.map.get(id) || 0
  const b = lumiMap.get(id) || 0
  if (a !== b) {
    chatDiff++
    if (chatDiff <= 10) console.log('chat DIFF', id, a, b)
  }
}
console.log('chat per-char diffs', chatDiff)
