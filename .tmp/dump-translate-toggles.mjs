import fs from 'fs'
import path from 'path'

const dir = 'src/phone/apps/wechat'
for (const f of fs.readdirSync(dir).filter((x) => x.startsWith('wechatBubble') && x.endsWith('.tsx'))) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8')
  const re = /export function (\w+TranslateToggle)\(/g
  let m
  while ((m = re.exec(s))) {
    const name = m[1]
    const fnStart = m.index
    // skip to end of type annotation / params: find ") {" or "){" after props type
    let i = m.index + m[0].length
    let depth = 1 // inside (
    let bodyStart = -1
    for (; i < s.length; i++) {
      const c = s[i]
      if (c === '(') depth++
      else if (c === ')') {
        depth--
        if (depth === 0) {
          // find next {
          const next = s.indexOf('{', i)
          bodyStart = next
          break
        }
      }
    }
    if (bodyStart < 0) continue
    let d = 0
    let end = -1
    for (let k = bodyStart; k < s.length; k++) {
      if (s[k] === '{') d++
      else if (s[k] === '}') {
        d--
        if (d === 0) {
          end = k
          break
        }
      }
    }
    console.log('\n===== ' + f + ' :: ' + name + ' =====')
    console.log(s.slice(fnStart, end + 1))
  }
}
