import fs from 'node:fs'

const p = new URL('../src/phone/apps/wechat/dating/vnBgmCatalog.ts', import.meta.url)
const file = fs.readFileSync(p, 'utf8')

const start = file.indexOf('  const recentBlock = recentUnique.length')
const end = file.indexOf('/** 按模型输出的完整曲名精确匹配', start)
if (start < 0 || end < 0) {
  console.error('anchor not found', { start, end })
  process.exit(1)
}

const next = `  const recentBlock = recentUnique.length
    ? \`【近期已用】以下曲目刚在最近剧情出现过；**剧情氛围再次转折需要换曲时**，优先选同桶其它未用曲，不要又退回这几首：\\n\${recentUnique.map((x) => \`- \${x}\`).join('\\n')}\\n\`
    : ''

  return (
    \`【VN背景音乐库·共\${total}首】曲名含情绪/氛围语义；按**当下剧情氛围与情绪节点**选曲，不要整段剧情死磕同一两首。\\n\` +
    \`\${libraryLines}\\n\` +
    recentBlock +
    \`【BGM输出规则·按剧情氛围节点切换（禁止按字数瞎换；≠换背景）】\\n\` +
    \`1) 需要切换时，在对应气泡前单独一行：\\\`【BGM】完整曲名\\\`；曲名必须从列表**原样复制一整条**，禁止缩写/改写/自造。\\n\` +
    \`2) **换曲看的是剧情内容的氛围转折，不是【背景】换图/换地点**：同一地点、同一张背景图下，只要剧情节点氛围变了，就必须换曲。例：同一教室里先嘻嘻哈哈打闹 → 下一拍突然心动对视/安静暧昧，就要输出第2首更贴「心动/暧昧」的【BGM】；同一咖啡厅从轻松闲聊转入误会冷战，也要换曲。\\n\` +
    \`3) **触发换曲的剧情节点**包括（不限于）：搞笑→正经、日常→心动/暧昧、暧昧→伤感、冲突升级或缓和、告白/误会揭晓、闪回进出、以及真正换场换地点。氛围未变 → **禁止**为凑次数换歌。\\n\` +
    \`4) **禁止**按字数、气泡数或「隔一段就换」机械轮换；一万字若始终同一氛围同一情绪，可以一直用同一首；一旦氛围节点变了，就必须换到更贴切的另一首——即使地点/背景没变。\\n\` +
    \`5) 选曲看曲名语义是否贴合**当前这段剧情氛围**；同一种氛围反复出现时，优先换同桶里**还没用过**的曲，避免「心动/暧昧/失恋」各只认死一首。\\n\` +
    \`6) 一旦输出新的【BGM】行，曲名必须与上一首不同，且须能说清「相对上一拍，剧情氛围哪里变了」（可同场不同氛围）。\`
  )
}

`

const out = file.slice(0, start) + next + file.slice(end)
fs.writeFileSync(p, out)
console.log('patched ok')
