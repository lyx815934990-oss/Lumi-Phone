import { VN_BGM_MANIFEST } from './vnBgmManifest.generated'

export type VnBgmAsset = {
  name: string
  fileName: string
  url: string
}

export const VN_BGM_ASSETS: VnBgmAsset[] = VN_BGM_MANIFEST.filter((x) => x.name && x.url)

/** 打乱选项顺序，避免模型总抄列表前几条 */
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

/** 从剧情正文里扫出已出现的【BGM】曲名（去重保序，末尾最新） */
export function extractVnBgmNamesFromText(text: string): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const line of String(text || '').split(/\r?\n/)) {
    const name = extractVnBgmCueName(line.trim())
    if (!name) continue
    const key = name.trim()
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(key)
  }
  return out
}

export function extractRecentVnBgmNamesFromPlots(
  plots: Array<{ content?: string } | null | undefined>,
  limit = 12,
): string[] {
  const chron: string[] = []
  for (const p of plots) {
    chron.push(...extractVnBgmNamesFromText(String(p?.content || '')))
  }
  if (chron.length <= limit) return chron
  return chron.slice(-limit)
}

/** VN 格式区顶部短硬约束（先于背景库出现，防止「换背景就塞歌」） */
export function buildVnBgmHardConstraintLine(): string {
  return (
    `【BGM硬约束·最高优先级】曲名=适用剧情场景；BGM只为剧情情绪服务，与【背景】地点图无关。` +
    `**默认不要输出【BGM】**。禁止「【背景】下一行立刻【BGM】」。` +
    `只有后面几句旁白/对白/内心的情绪相对上一拍明显转折时，才单独一行 \`【BGM】完整曲名\`（必须从曲库原样复制一整条）。` +
    `对不上就禁止：备考紧绷/早读默写≠欢快；路人闲聊≠遗憾；冷战误会≠失恋；和解道歉≠BE/凄美；戏还没到心动节点≠告白热恋。` +
    `换了地点但情绪仍是日常流水 → 不要换歌。`
  )
}

/**
 * 曲库选项 + 简短用法；选哪首完全由模型按剧情判断。
 * 客户端只按输出全名原样查表播放。
 */
export function buildVnBgmPromptBlock(recentlyUsedNames: string[] = []): string {
  if (!VN_BGM_ASSETS.length) return ''
  const total = VN_BGM_ASSETS.length
  const names = shuffleNames(VN_BGM_ASSETS.map((a) => a.name))
  const libraryLines = names.map((x) => `- ${x}`).join('\n')

  const recentUnique: string[] = []
  const recentSeen = new Set<string>()
  for (const n of recentlyUsedNames) {
    const t = String(n || '').trim()
    if (!t || recentSeen.has(t)) continue
    recentSeen.add(t)
    recentUnique.push(t)
  }
  const recentHint = recentUnique.length
    ? `【近期已出现曲名·仅供参考】\n${recentUnique.map((x) => `- ${x}`).join('\n')}\n`
    : ''

  return (
    `【VN曲库·共${total}首·完整曲名选项】曲名本身写明适用场景；读后面几句戏的情绪，挑对得上的原样输出。客户端按全名播文件，不替歌。\n` +
    `${libraryLines}\n` +
    recentHint +
    `【正确：同场因剧情情绪换歌】\n` +
    `【旁白】……（打闹）\n` +
    `【BGM】（原样复制欢快类完整曲名）\n` +
    `【对白】角色名：哈哈哈哈真的假的啊。\n` +
    `【对白】玩家名：骗你是小狗！\n` +
    `【旁白】……（突然试探/心动）\n` +
    `【BGM】（原样复制心动/告白类完整曲名）\n` +
    `【对白】角色名：那，我当你的小狗可以吗。\n` +
    `【错误：禁止再写】【背景】教室\\n【BGM】欢快……（备考紧绷却欢快）；【背景】小路\\n【BGM】遗憾……（闲聊却遗憾）；师生冷战配「失恋」；和解配「BE凄美」。`
  )
}

/** 仅按模型输出的完整曲名（或同名文件名）原样查找 */
export function resolveVnBgmByName(name: string): VnBgmAsset | null {
  const raw = String(name || '').trim()
  if (!raw) return null
  const noExt = raw.replace(/\.(mp3|wav|ogg|m4a|aac|flac)$/i, '')
  return (
    VN_BGM_ASSETS.find((x) => x.name === raw) ??
    VN_BGM_ASSETS.find((x) => x.name === noExt) ??
    VN_BGM_ASSETS.find((x) => x.fileName === raw) ??
    VN_BGM_ASSETS.find((x) => x.fileName === `${noExt}.mp3`) ??
    null
  )
}

export function extractVnBgmCueName(rawLine: string): string | null {
  const t = String(rawLine || '').trim()
  if (!t) return null
  const m1 = t.match(/^【\s*BGM\s*】\s*(.+)$/iu)
  if (m1?.[1]) return m1[1].trim()
  const m2 = t.match(/^BGM[：:]\s*(.+)$/iu)
  if (m2?.[1]) return m2[1].trim()
  return null
}
