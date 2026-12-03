import fs from 'node:fs'

const p = new URL('../src/phone/apps/wechat/dating/vnBgmCatalog.ts', import.meta.url)
let file = fs.readFileSync(p, 'utf8')

// Insert shuffle helper after moodBucketIdForName if missing
if (!file.includes('function shuffleNames(')) {
  file = file.replace(
    `function moodBucketIdForName(name: string): string {`,
    `/** 打乱曲名顺序，避免模型总按列表第一条选 */
function shuffleNames(names: string[]): string[] {
  const a = names.slice()
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = a[i]!
    a[i] = a[j]!
    a[j] = t
  }
  return a
}

function moodBucketIdForName(name: string): string {`,
  )
}

const start = file.indexOf('/**\n * 把曲库完整曲名交给模型')
const end = file.indexOf('/** 按模型输出的完整曲名精确匹配')
if (start < 0 || end < 0) {
  console.error('anchor not found', { start, end })
  process.exit(1)
}

const next = `/**
 * 把曲库完整曲名交给模型；附带情绪分桶 + 近期已用提示。
 * 列表每次打乱：选曲由模型按剧情氛围随机挑，无顺位。
 */
export function buildVnBgmPromptBlock(recentlyUsedNames: string[] = []): string {
  if (!VN_BGM_ASSETS.length) return ''
  const total = VN_BGM_ASSETS.length
  const groups = listAssetsByMood()
  const libraryLines = groups
    .map((g) => \`〔\${g.label}〕\\n\${shuffleNames(g.names).map((x) => \`- \${x}\`).join('\\n')}\`)
    .join('\\n')

  const recentClean = recentlyUsedNames
    .map((x) => String(x || '').trim())
    .filter(Boolean)
  const recentUnique: string[] = []
  const recentSeen = new Set<string>()
  for (const n of recentClean) {
    const k = normalizeBgmKey(n)
    if (!k || recentSeen.has(k)) continue
    recentSeen.add(k)
    // 尽量用曲库规范名
    const hit = resolveVnBgmByName(n)
    recentUnique.push(hit?.name || n)
  }
  const recentBlock = recentUnique.length
    ? \`【近期已用】以下曲目刚在最近剧情出现过；换曲时**尽量不要立刻重复**这几首，但同桶内其余曲目仍须**完全随机**挑选，无先后顺位：\\n\${recentUnique.map((x) => \`- \${x}\`).join('\\n')}\\n\`
    : ''

  return (
    \`【VN背景音乐库·共\${total}首】BGM**只为剧情服务**：什么样的剧情氛围，就配什么样的BGM；先读剧情情绪，再进对应情绪桶选曲。\\n\` +
    \`\${libraryLines}\\n\` +
    recentBlock +
    \`【BGM输出规则·剧情氛围配乐（禁止按字数瞎换；≠换背景；选曲完全随机）】\\n\` +
    \`1) 需要切换时，在对应气泡前单独一行：\\\`【BGM】完整曲名\\\`；曲名必须从列表**原样复制一整条**，禁止缩写/改写/自造。\\n\` +
    \`2) **BGM为剧情服务**：欢快就选搞笑/日常桶，心动暧昧就选甜蜜/暧昧桶，心碎就选伤感桶——曲名语义必须贴合**当前这段剧情内容**，禁止氛围对不上的硬套。\\n\` +
    \`3) **换曲看剧情氛围转折，不是【背景】换图/换地点**：同一地点、同一张背景图下，只要剧情节点氛围变了，就必须换曲。例：同一教室先嘻嘻哈哈打闹 → 下一拍突然心动对视，就要另选更贴「心动/暧昧」的【BGM】。\\n\` +
    \`4) **触发换曲的剧情节点**包括（不限于）：搞笑→正经、日常→心动/暧昧、暧昧→伤感、冲突升级或缓和、告白/误会揭晓、闪回进出、以及真正换场换地点。氛围未变 → **禁止**为凑次数换歌。\\n\` +
    \`5) **选曲完全随机**：列表顺序**毫无意义**，禁止总是选每桶第1/2条，禁止按排列、出现先后、文件名、近期顺位「轮着点」；在贴合当前剧情的情绪桶内，对候选曲**任意随机**挑一首即可。\\n\` +
    \`6) **禁止**按字数、气泡数或「隔一段就换」机械轮换；一万字若始终同一氛围，可以一直用同一首；氛围一变就必须换到更贴切的另一首——即使地点/背景没变。\\n\` +
    \`7) 一旦输出新的【BGM】行，曲名必须与上一首不同，且须能说清「相对上一拍，剧情氛围哪里变了」（可同场不同氛围）。\`
  )
}

`

fs.writeFileSync(p, file.slice(0, start) + next + file.slice(end))
console.log('patched ok')
