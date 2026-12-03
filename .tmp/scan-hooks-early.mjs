import fs from 'fs'
import path from 'path'

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === 'dist') continue
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p, acc)
    else if (/\.tsx$/.test(ent.name)) acc.push(p)
  }
  return acc
}

const hits = []
for (const f of walk('src/phone')) {
  const src = fs.readFileSync(f, 'utf8')
  // Find function components: export function Name( or function Name(
  const fnRe = /(?:export\s+)?(?:default\s+)?function\s+([A-Za-z0-9_]+)\s*\(/g
  let m
  while ((m = fnRe.exec(src))) {
    const name = m[1]
    // skip lowercase helpers somewhat
    if (!/^[A-Z]/.test(name) && name !== 'messengerTranscriptUi') continue
    let i = m.index + m[0].length
    // skip to opening brace of body
    const braceOpen = src.indexOf('{', i)
    if (braceOpen < 0) continue
    let depth = 1
    i = braceOpen + 1
    while (i < src.length && depth > 0) {
      const ch = src[i++]
      if (ch === '{') depth++
      else if (ch === '}') depth--
    }
    const body = src.slice(braceOpen + 1, i - 1)
    // Find positions of early returns that look like if (xxx) { return <... or if (xxx) return
    const earlyRe = /\bif\s*\(\s*(?:messengerStyle|layout|variant)\s*===[\s\S]{0,120}?\breturn\b/g
    const earlyMatches = [...body.matchAll(earlyRe)]
    if (!earlyMatches.length) continue
    const hooks = [...body.matchAll(/\buse(?:State|Ref|Effect|LayoutEffect|Memo|Callback|Context)\s*\(/g)]
    if (!hooks.length) continue
    for (const h of hooks) {
      const earlyBefore = earlyMatches.filter((e) => e.index < h.index)
      if (!earlyBefore.length) continue
      // Confirm there's a return statement between first early and hook
      const between = body.slice(earlyBefore[0].index, h.index)
      if (!/\breturn\b/.test(between)) continue
      const line = src.slice(0, braceOpen + 1 + h.index).split(/\n/).length
      hits.push(`${f}:${line} ${name} hook-after-early-return`)
      break
    }
  }
}
console.log(hits.join('\n') || 'none')
console.log('total', hits.length)
