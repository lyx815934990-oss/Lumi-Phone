/**
 * 将酒馆「砚台预设 2.0」转为 Lumi「文心」线下提示词预设（可导入文心 App）。
 *
 * 输出：kind = lumi-prompt-cot，preset.kind = replyStyle，scope = offline
 *
 * 用法：
 *   node scripts/convert-yantai-to-lumi-dating-writing.mjs [源json] [输出json]
 */
import fs from 'node:fs'
import path from 'node:path'

const src =
  process.argv[2] ||
  'c:/Users/Administrator/.cursor/projects/d-1/attachments/efba58bf-a3e3-4db0-be9f-de96126808bd/_11.8_______V2.0_______________2.json'
const outFile =
  process.argv[3] || path.resolve('presets/yantai-v2-lumi-wenxin-offline-replyStyle.json')

const j = JSON.parse(fs.readFileSync(src, 'utf8'))

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function expandRandomMacros(text) {
  return String(text).replace(/\{\{random::([\s\S]*?)\}\}/g, (_, inner) => {
    const opts = String(inner)
      .split('::')
      .map((s) => s.trim())
      .filter(Boolean)
    return opts[0] || ''
  })
}

function stripStInvisibleComments(text) {
  return String(text).replace(/\{\{\/\/[\s\S]*?\}\}/g, '')
}

function adaptForLumi(name, content) {
  let t = stripStInvisibleComments(expandRandomMacros(content)).trim()

  t = t.replace(
    /3\.\s*双层标签包裹契约（<content> 与 <prose>）：[\s\S]*$/m,
    `3. 输出格式（Lumi 文心 / 线下适配）：
本轮只输出可读剧情正文（或按 Lumi 场控：开思维链时先完整 <thinking>…</thinking> 再写正文；VN 模式用【旁白】/【对白】/【内心】等标签）。
- 禁止使用酒馆专用的 <content> / <prose> 包裹。
- 禁止输出状态栏 HTML、小剧场面板、三选一选项串（Lumi 场控另有评论/小剧场开关时从其规则）。
- 正文内对白用弯引号或半角直引号；不要用日式直角引号「」。`,
  )

  t = t
    .replace(/本轮\s*<prose>\.\.\.<\/prose>\s*标签内的纯故事正文/g, '本轮纯故事正文')
    .replace(
      /控制在中文\s*900—1500\s*字之间（仅计算纯故事正文，不计入顶部场记、底部状态栏、小剧场或选项）/g,
      '字数优先服从 Lumi 线下场控「目标字数」；本条仅作文风向参考区间约 900—1500 字（场控有更高目标时以场控为准）',
    )
    .replace(
      /纯故事正文包裹在\s*<prose>\.\.\.<\/prose>\s*内，顶部\/底部状态栏与已启用的附加组件置于\s*<prose>\s*之外，所有可见输出统一包裹在最外层的\s*<content>\.\.\.<\/content>\s*内。/g,
      '直接输出纯故事正文；不要使用 <content>/<prose>；不要另写酒馆状态栏。',
    )
    .replace(
      /请按以下顺序组织最外层\s*<content>\.\.\.<\/content>\s*内的输出：[\s\S]*$/m,
      `请按以下顺序组织本轮输出（Lumi 线下）：
1. 若场控开启思维链：先输出完整 <thinking>…</thinking>。
2. 【纯故事正文（必含）】：直接写可见剧情，不混入状态栏、HTML、选项串；严格执行已选定的叙事视角、扮演方式与文风防重协议。
3. 不要输出酒馆底部状态栏 / <content> / <prose>；评论或小剧场仅在 Lumi 场控要求时按场控格式附加。`,
    )

  t = t
    .replace(
      /使用\s*<prose>\.\.\.<\/prose>\s*标签单独包裹可见故事正文（不混入任何状态栏、HTML代码或附加面板），/g,
      '直接输出可见故事正文（不混入任何状态栏、HTML 或附加面板），',
    )
    .replace(
      /在闭合\s*<\/prose>\s*之后，[\s\S]*?最后闭合\s*<\/content>\s*结束本轮输出。/g,
      '不要追加酒馆状态栏或 </content>。',
    )

  t = t.replace(
    /Persona Description 槽中的文字属于 \{\{user\}\} 的长期背景资料，不是本轮已说出的台词或已做出的决定。/g,
    'Lumi 人设/身份卡中关于 {{user}} 的长期资料，不是本轮已说出的台词或已做出的决定。',
  )

  if (name.includes('历史窗口')) {
    t = t.replace(
      /下方聊天历史为最近五轮的即时现场交锋。/g,
      '下方由 Lumi 注入的近期剧情/聊天历史为即时现场交锋。',
    )
  }

  return t.replace(/\n{3,}/g, '\n\n').trim()
}

const PRIORITY_NAMES = [
  '🔒固定｜片场边界',
  '🔒固定｜片场开机',
  '🔒固定｜核心导演',
  '🔒固定｜现场演员',
  '✅智能扩写｜省力推荐',
  '✅严禁抢话｜严格对戏',
  '✅第二人称｜默认',
  '✅第一人称｜可选',
  '✅第三人称｜可选',
  '✅正文长度｜可改字数',
  '✅中文输出｜默认',
  '🟠标准推进｜默认',
  '🟠快速推进｜爽快干脆',
  '🟠舒缓推进｜细腻日常',
  '🟠小步推进｜慢放拉扯',
  '🔒固定｜历史窗口说明',
  '🔒固定｜接收本轮输入',
  '✨留白手写感｜默认基底',
  '💘现言苏感｜暧昧拉丝',
  '🌇微醺通感｜留白文艺',
  '🌌重度通感｜意识溶解',
  '🔞成人PO风｜直球色气',
  '🌾酸涩余温｜宿命刀糖',
  '🥂轻喜机锋｜反差托底',
  '🔥野性本能｜粗粝直球',
  '🏛️权欲暗流｜冷调正剧',
  '🎀凝视嬷U｜娇软偏爱',
  '⛓️凝视男色｜失控训狗',
  '🔄句式与意象防重｜默认常驻',
  '🟠强推主导｜强势侵略',
  '🟠阴湿鬼气｜恶劣把玩',
  '🟠温存护短｜体贴入微',
  '🟠纯爱守序｜君子克制',
  '✅Claude安全协议｜玩克开',
  '✅抗超雄禁油｜3.1-3.8开',
  '🟠万能缝合槽①｜XP·忌口·自定义',
  '🟠文风缝合槽②｜外部文风',
  '🔒固定｜最终交接',
  '🔒固定｜进入场景',
  '🟠本轮起浪｜卡文手控',
]

const STITCH_PLACEHOLDERS = {
  '🟠万能缝合槽①｜XP·忌口·自定义':
    '【场外自定义制作要求与设定补充】\n把个人雷点、忌口、专属 XP、关系规则粘贴到本条并打开开关。本条开启后与其它已开条目一并注入。',
  '🟠文风缝合槽②｜外部文风':
    '【外部自定义文风滤镜】\n把其它预设/作家文风正文粘贴到本条并打开开关。勿再要求酒馆 <content>/<prose> 格式。',
}

const byName = new Map()
for (const x of j.prompts || []) {
  const content = String(x.content || '').trim()
  if (!content) continue
  byName.set(x.name, x)
}

const entries = []
let order = 1

entries.push({
  id: uid('cte'),
  order: order++,
  title: '⚠️ Lumi文心·线下适配说明',
  content: `【本预设由「砚台预设 2.0」转换为 Lumi 文心「提示词」·线下专用】
- 导入位置：文心 App → 导入 JSON（或线下约会旁「文心」面板导入）。
- 类型：提示词（replyStyle）· 作用范围：线下专用（offline）。
- 启用后会替换线下内置扮演/文风层（输出壳与思维链壳仍可由场控保留）。
- 已去掉酒馆 <content>/<prose>；人设与记忆由 Lumi 注入，未收录角色卡宏条目。
- 文风/关系张力/人称等可在本预设条目里开关；字数以场控「目标字数」为准。`,
  enabled: true,
  tags: ['说明'],
})

for (const name of PRIORITY_NAMES) {
  const x = byName.get(name)
  if (!x) continue
  let content = adaptForLumi(name, String(x.content || ''))
  if ((!content || content.length < 24) && STITCH_PLACEHOLDERS[name]) {
    content = STITCH_PLACEHOLDERS[name]
  }
  if (!content) continue
  entries.push({
    id: uid('cte'),
    order: order++,
    title: String(name).slice(0, 64),
    content: content.slice(0, 100_000),
    enabled: x.enabled !== false,
    tags: [],
  })
}

/** 顺带迁移酒馆正则（若有） */
function convertRegexScripts(rawList) {
  if (!Array.isArray(rawList)) return []
  const out = []
  let i = 0
  for (const row of rawList) {
    if (!row || typeof row !== 'object') continue
    const o = row
    let find = String(o.findRegex ?? o.find ?? o.pattern ?? '').trim()
    if (!find) continue
    const replace = String(o.replaceString ?? o.replace ?? o.replacement ?? '')
    const name =
      String(o.scriptName ?? o.name ?? '').trim().slice(0, 40) || `规则 ${i + 1}`
    const enabled = o.disabled !== true && o.enabled !== false
    out.push({
      id: uid('ctr'),
      order: i + 1,
      name,
      find: find.slice(0, 4000),
      replace: replace.slice(0, 120_000),
      enabled,
      ...(o.markdownOnly === true || (o.applyOnDisplay === true && o.applyOnPrompt === false)
        ? { markdownOnly: true }
        : {}),
      ...(o.promptOnly === true || (o.applyOnPrompt === true && o.applyOnDisplay === false)
        ? { promptOnly: true }
        : {}),
    })
    i++
    if (out.length >= 64) break
  }
  return out
}

const regexRules = convertRegexScripts(
  j.regex_scripts ||
    j.regexScripts ||
    j.regexRules ||
    j.extensions?.regex_scripts ||
    j.extensions?.regexScripts ||
    [],
)

const presetId = uid('cot')
const preset = {
  id: presetId,
  name: '砚台2.0·线下提示词',
  entries,
  regexRules,
  scope: 'offline',
  kind: 'replyStyle',
  tags: ['砚台', '线下', '文心'],
  updatedAt: Date.now(),
}

const payload = {
  version: 2,
  kind: 'lumi-prompt-cot',
  exportedAt: Date.now(),
  activeReplyStyleOnlineId: 'system',
  activeReplyStyleOfflineId: presetId,
  activeThinkingOnlineId: 'system',
  activeThinkingOfflineId: 'system',
  source: '砚台预设 2.0 → Lumi 文心线下提示词（replyStyle / offline）',
  note: '导入：文心 → 导入 JSON；导入后在「提示词 · 线下」选用「砚台2.0·线下提示词」。',
  presets: [preset],
}

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8')
console.log('wrote', outFile)
console.log(
  'entries',
  entries.length,
  'enabled',
  entries.filter((e) => e.enabled).length,
  'regex',
  regexRules.length,
)
for (const [i, e] of entries.entries()) {
  console.log(String(i + 1).padStart(2), e.enabled ? 'ON ' : 'off', e.title, e.content.length)
}
