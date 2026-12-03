import fs from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'

const z = unzipSync(fs.readFileSync('D:/示例1/雪花冷.slim.lumi'))

function lines(path) {
  const t = strFromU8(z[path])
  const out = []
  let s = 0
  for (let i = 0; i <= t.length; i++) {
    if (i === t.length || t.charCodeAt(i) === 10) {
      const line = t.slice(s, i).trim()
      s = i + 1
      if (line) out.push(line)
    }
  }
  return out
}

function parseLines(path) {
  return lines(path).map((l) => JSON.parse(l))
}

const chars = parseLines('idb/characters.ndjson')
const charIds = new Set(chars.map((c) => c.id).filter(Boolean))
console.log('characters', chars.length)

const msgs = parseLines('idb/chatMessages.ndjson')
const msgByChar = new Map()
for (const m of msgs) {
  const id = m.characterId || m.conversationId || '?'
  msgByChar.set(id, (msgByChar.get(id) || 0) + 1)
}
console.log('chatMessages', msgs.length, 'distinct characterId', msgByChar.size)

const pk = parseLines('idb/phoneKv.ndjson')
const archivesRow = pk.find((r) => r.key === 'wechat-dating-archives-v1')
const datingCharsRow = pk.find((r) => r.key === 'wechat-dating-characters-v1')

function asObj(v) {
  if (v == null) return null
  if (typeof v === 'object') return v
  if (typeof v === 'string') {
    try {
      return JSON.parse(v)
    } catch {
      return null
    }
  }
  return null
}

const archives = asObj(archivesRow?.value)
const datingChars = asObj(datingCharsRow?.value)
const archiveIds = archives ? Object.keys(archives) : []
console.log('dating archive chars', archiveIds.length)
console.log('dating chars kv type', Array.isArray(datingChars) ? `array ${datingChars.length}` : typeof datingChars)

const archiveNotInChars = archiveIds.filter((id) => !charIds.has(id))
const charsWithoutArchive = [...charIds].filter((id) => !archiveIds.includes(id))
const charsWithoutChat = [...charIds].filter((id) => !msgByChar.has(id))
const chatNotInChars = [...msgByChar.keys()].filter((id) => id !== '?' && !charIds.has(id))

console.log('archive ids NOT in characters', archiveNotInChars.length, archiveNotInChars.slice(0, 10))
console.log('characters WITHOUT archive', charsWithoutArchive.length, charsWithoutArchive.slice(0, 10))
console.log('characters WITHOUT chat', charsWithoutChat.length)
console.log('chat characterIds NOT in characters', chatNotInChars.length, chatNotInChars.slice(0, 10))

// plot counts vs chat counts for overlapping ids
const overlap = archiveIds.filter((id) => charIds.has(id))
console.log('\\nper-character chat vs plots (first 15 with archive):')
for (const id of overlap.slice(0, 15)) {
  const a = archives[id]
  const plots = Array.isArray(a?.plots) ? a.plots.length : a?.plots ? Object.keys(a.plots).length : 0
  const progress = a?.currentProgress
  const name = chars.find((c) => c.id === id)?.name
  console.log({
    id: id.slice(-12),
    name,
    chats: msgByChar.get(id) || 0,
    plots,
    progress: typeof progress === 'number' ? progress : progress?.index ?? progress,
  })
}

// LS dating characters vs IDB
const ls = parseLines('localStorage.ndjson')
const lsDatingChars = ls.find((r) => r.k === 'wechat-dating-characters-v1')
if (lsDatingChars) {
  const v = asObj(lsDatingChars.v)
  console.log('\\nLS wechat-dating-characters-v1', Array.isArray(v) ? `array ${v.length}` : typeof v)
  if (Array.isArray(v)) {
    const lsIds = v.map((x) => x?.id).filter(Boolean)
    const onlyLs = lsIds.filter((id) => !charIds.has(id))
    const onlyIdbChars = [...charIds].filter((id) => !lsIds.includes(id))
    console.log('LS dating char ids', lsIds.length, 'only in LS', onlyLs.length, 'in IDB chars not LS dating', onlyIdbChars.length)
    console.log('LS-only sample', onlyLs.slice(0, 8))
  } else if (v && typeof v === 'object') {
    const lsIds = Object.keys(v)
    console.log('LS dating chars object keys', lsIds.length)
  }
}

// story timeline
if (z['idb/storyTimelineRows.ndjson']) {
  const rows = parseLines('idb/storyTimelineRows.ndjson')
  console.log('\\nstoryTimelineRows', rows.length, 'sample keys', Object.keys(rows[0] || {}))
  const stChars = new Set(rows.map((r) => r.characterId || r.charId || r.ownerId).filter(Boolean))
  console.log('timeline character refs', stChars.size, 'missing from characters', [...stChars].filter((id) => !charIds.has(id)).length)
}

// Check if value double-encoded in phoneKv dating archives
if (archivesRow) {
  console.log('\\narchives value typeof', typeof archivesRow.value)
  if (typeof archivesRow.value === 'string') {
    console.log('archives was string length', archivesRow.value.length)
  }
}
