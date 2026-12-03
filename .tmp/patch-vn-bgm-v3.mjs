import fs from 'node:fs'

const p = new URL('../src/phone/apps/wechat/dating/vnBgmCatalog.ts', import.meta.url)
let file = fs.readFileSync(p, 'utf8')

const start = file.indexOf('/**\n * 把曲库完整曲名交给模型')
const end = file.indexOf('/** 按模型输出的完整曲名精确匹配')
if (start < 0 || end < 0) {
  console.error('anchor not found', { start, end })
  process.exit(1)
}

const next = `/**
 * 把曲库完整曲名交给模型；附带情绪分桶 + 近期硬禁用。
 * 列表每次打乱：选曲按剧情氛围随机挑，禁止跟【背景】绑死、禁止顺位轮播。
 */
export function buildVnBgmPromptBlock(recentlyUsedNames: string[] = []): string {
  if (!VN_BGM_ASSETS.length) return ''
  const total = VN_BGM_ASSETS.length
  const groups = listAssetsByMood()
  const libraryLines = shuffleNames(groups.map((g) => g.label))
    .map((label) => {
      const g = groups.find((x) => x.label === label)!
      return \`〔\${g.label}〕\\n\${shuffleNames(g.names).map((x) => \`- \${x}\`).join('\\n')}\`
    })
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
    const hit = resolveVnBgmByName(n)
    recentUnique.push(hit?.name || n)
  }
  const bannedBlock = recentUnique.length
    ? \`【本轮禁用·硬禁止】以下曲目刚在近期剧情出现过，本轮输出【BGM】时**绝对禁止**再写这些全名（连同义改写也不行）；必须从曲库其余曲目里按氛围随机另选：\\n\${recentUnique.map((x) => \`- \${x}\`).join('\\n')}\\n\`
    : ''

  return (
    \`【VN背景音乐库·共\${total}首】BGM**只为剧情内容服务**：什么氛围的剧情，就配什么氛围的BGM。先判断这段戏的情绪，再进对应情绪桶**随机**选一首。\\n\` +
    \`\${libraryLines}\\n\` +
    bannedBlock +
    \`【BGM铁律·读完再写】\\n\` +
    \`A) **BGM ≠ 背景图**：输出 \`【背景】\` **绝不是**换 BGM 的理由。地点换了、背景图换了，但剧情氛围没变（还是日常闲聊/还是暧昧拉扯）→ **禁止**顺手再塞一行【BGM】。\\n\` +
    \`B) **禁止「背景一切就切歌」**：常见傻逼写法是「【背景】xxx」下一行立刻「【BGM】yyy」——除非这一拍剧情情绪也同步转折，否则一律禁止这种绑死输出。\\n\` +
    \`C) **只在剧情氛围节点换曲**：搞笑→正经、日常→心动/暧昧、暧昧→伤感、冲突升级/缓和、告白/误会揭晓、闪回进出等。同一场戏里嘻嘻哈哈突然变心动，即使背景没换，也要换曲；反过来背景换了氛围没变，就**不要**换。\\n\` +
    \`D) **选曲完全随机、禁止复读机**：列表顺序无意义；禁止总点每桶前几条；禁止整段剧情反复那同一二三首。贴合氛围的桶里有多首就随机挑，且必须躲开「本轮禁用」名单。\\n\` +
    \`E) **禁止按字数/气泡数机械换歌**；氛围一直没变可以一首用到底。\\n\` +
    \`F) 需要换时单独一行 \\\`【BGM】完整曲名\\\`（原样复制列表一整条）；新曲名必须与上一首不同，并在心里能说清「剧情氛围哪里变了」（不是「背景图哪里变了」）。\`
  )
}

`

fs.writeFileSync(p, file.slice(0, start) + next + file.slice(end))
console.log('catalog prompt patched')
