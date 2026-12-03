const VN_CLOSING_PUNCT_ONLY_RE = /^[\u201d\u2019"\u300d\u300f\u3011\uff09)\]]+$/u

function glueVnOrphanClosers(parts) {
  const out = []
  for (const p of parts) {
    const t = String(p || '').trim()
    if (!t) continue
    if (VN_CLOSING_PUNCT_ONLY_RE.test(t) && out.length) {
      out[out.length - 1] = `${out[out.length - 1]}${t}`
      continue
    }
    out.push(t)
  }
  return out
}

function splitVnSentencesKeepingClosers(text) {
  const glued = String(text || '').replace(
    /([\u3002\uff01\uff1f!?…])\s*\n+\s*([\u201d\u2019"\u300d\u300f\u3011\uff09)\]]+)/gu,
    '$1$2',
  )
  const parts = glued
    .split(/(?<=[\u3002\uff01\uff1f!?…][\u201d\u2019"\u300d\u300f\u3011\uff09)\]]*)/u)
    .map((x) => x.trim())
    .filter(Boolean)
  return glueVnOrphanClosers(parts)
}

const samples = [
  '顺手把调好的一碗麻酱料推到他面前：“不知道你习惯吃什么口味，按清淡点的调的，不够再加。”',
  '推到他面前：\n“不够再加。\n”',
  '他说：“走吧！”然后离开。',
  '旧逻辑对照：不够再加。”'.replace(/^旧逻辑对照：/, ''),
]

for (const s of samples) {
  console.log('IN :', JSON.stringify(s))
  console.log('OUT:', JSON.stringify(splitVnSentencesKeepingClosers(s)))
  console.log('---')
}

// old vs new for the bug case
const bug = '你拿起公筷夹了一盘手切鲜羊肉下进锅里，顺手把调好的一碗麻酱料推到他面前：“不知道你习惯吃什么口味，按清淡点的调的，不够再加。”'
const old = bug.split(/(?<=[。！？!?…])/u).map((x) => x.trim()).filter(Boolean)
console.log('OLD:', JSON.stringify(old))
console.log('NEW:', JSON.stringify(splitVnSentencesKeepingClosers(bug)))
