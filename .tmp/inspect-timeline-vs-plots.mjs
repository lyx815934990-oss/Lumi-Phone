import fs from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'

const z = unzipSync(fs.readFileSync('D:/示例1/雪花冷.slim.lumi'))
function parse(path) {
  return strFromU8(z[path])
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l))
}

const chars = parse('idb/characters.ndjson')
const nameById = Object.fromEntries(chars.map((c) => [c.id, c.name]))
const archives = parse('idb/phoneKv.ndjson').find((r) => r.key === 'wechat-dating-archives-v1')?.value
const arch = typeof archives === 'string' ? JSON.parse(archives) : archives

const plotIdsByChar = {}
for (const [cid, a] of Object.entries(arch || {})) {
  const ids = new Set((Array.isArray(a.plots) ? a.plots : []).map((p) => p?.id).filter(Boolean))
  plotIdsByChar[cid] = ids
}

const rows = parse('idb/storyTimelineRows.ndjson')
console.log('timeline rows', rows.length)

const byChar = new Map()
let orphanPlotRefs = 0
let sampleOrphans = []
for (const r of rows) {
  const cid = r.characterId
  if (!byChar.has(cid)) byChar.set(cid, { total: 0, plotHit: 0, plotMiss: 0, noPlotId: 0 })
  const b = byChar.get(cid)
  b.total++
  if (!r.plotId) {
    b.noPlotId++
    continue
  }
  const set = plotIdsByChar[cid]
  if (set && set.has(r.plotId)) b.plotHit++
  else {
    b.plotMiss++
    orphanPlotRefs++
    if (sampleOrphans.length < 8) {
      sampleOrphans.push({
        name: nameById[cid] || cid.slice(-8),
        plotId: String(r.plotId).slice(0, 40),
        text: String(r.rowText || r.rowTitle || '').slice(0, 40),
      })
    }
  }
}

console.log('timeline plotId missing from that char dating plots:', orphanPlotRefs)
console.log('samples', sampleOrphans)
for (const [cid, b] of byChar) {
  console.log(nameById[cid] || cid.slice(-10), b)
}

// chat last message preview vs last plot title for chars with both
const msgs = parse('idb/chatMessages.ndjson')
for (const c of chars) {
  const mine = msgs.filter((m) => m.characterId === c.id)
  if (!mine.length) continue
  mine.sort((a, b) => (a.createdAt || a.timestamp || 0) - (b.createdAt || b.timestamp || 0))
  const last = mine[mine.length - 1]
  const a = arch[c.id]
  const plots = Array.isArray(a?.plots) ? a.plots : []
  const lastPlot = plots[plots.length - 1]
  console.log('---', c.name, 'chats', mine.length, 'plots', plots.length)
  console.log(
    '  lastChat',
    String(last?.content || last?.text || last?.body || '').slice(0, 60),
  )
  console.log('  lastPlot', String(lastPlot?.title || lastPlot?.name || lastPlot?.id || '').slice(0, 60))
}
