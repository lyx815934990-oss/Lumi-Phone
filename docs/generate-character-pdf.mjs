/**
 * 每人约 1000 字人设 → 分点扫读版 HTML + markdown + 可打 PDF
 * Run: node docs/generate-character-pdf.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { romance, romanceF, guests, npcs } from './love-show-char-bodies.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outHtml = path.join(__dirname, 'love-show-characters-full.html')
const outMd = path.join(__dirname, 'love-show-characters-detailed.md')
const ttsVoices = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'love-show-tts-voices.json'), 'utf8'),
)

/** Resolve TTS entry for a character card name (含括号别名 / _alias) */
function resolveTts(name) {
  if (!name) return null
  const aliasMap = ttsVoices._alias || {}
  const tryKeys = [name]
  const bare = name.replace(/（[^）]+）/g, '').trim()
  if (bare && bare !== name) tryKeys.push(bare)
  const inner = (name.match(/（([^）]+)）/) || [])[1]
  if (inner) tryKeys.push(inner)
  if (aliasMap[name]) tryKeys.push(aliasMap[name])
  if (aliasMap[bare]) tryKeys.push(aliasMap[bare])
  for (const k of tryKeys) {
    const hit = ttsVoices[k]
    if (!hit || typeof hit !== 'object') continue
    if (hit._aliasOf && ttsVoices[hit._aliasOf]) return ttsVoices[hit._aliasOf]
    return hit
  }
  return null
}

function ttsBoxHtml(tts, isNpc = false) {
  if (!tts) return ''
  const styleJa = tts.style_ja || ''
  const prompt = tts.ttsPrompt || tts.style_text || ''
  const emotion = tts.emotion_text || ''
  const previewJa = tts.preview_text_ja || ''
  const preview = tts.preview_text || ''
  const reg = tts.ja_register || ''
  const regNote = tts.ja_register_note || ''
  const previewLab = isNpc
    ? '试听日语 · 现场/演播短句（含 {{user}}）'
    : '试听日语 · PD采访「为什么来参加」'
  if (!styleJa && !prompt) return ''
  return `<div class="tts-box">
        ${reg ? `<div class="lab">日语语气 ja_register</div><p class="tts-preview" style="font-style:normal;margin:0 0 4px"><strong>${esc(reg)}</strong>${regNote ? ` · ${esc(regNote)}` : ''}</p>` : ''}
        ${styleJa ? `<div class="lab mint">风格描述 style（合成只贴日语）</div><p class="tts-prompt">${esc(styleJa)}</p>` : ''}
        ${prompt ? `<div class="lab sky" style="margin-top:5px">风格对照（日＋中）</div><p class="tts-preview">${esc(prompt)}</p>` : ''}
        ${emotion ? `<div class="lab sky" style="margin-top:5px">本句情感微调（可选）</div><p class="tts-preview">${esc(emotion)}</p>` : ''}
        ${previewJa ? `<div class="lab sky" style="margin-top:5px">${previewLab}</div><p class="tts-preview">${esc(previewJa)}</p>` : ''}
        ${preview ? `<div class="lab sky" style="margin-top:5px">试听对照（日＋中）</div><p class="tts-preview">${esc(preview)}</p>` : ''}
      </div>`
}

function stripHtml(s) {
  return s.replace(/<[^>]+>/g, '')
}
function countZi(s) {
  return [...stripHtml(s).replace(/\s+/g, '')].length
}
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function extractQuotes(text) {
  const set = new Set()
  const re = /「([^」]{1,28})」/g
  let m
  while ((m = re.exec(text))) {
    const q = m[1].trim()
    if (q.length >= 2 && !/^(男|女|还好|没事)$/.test(q)) set.add(q)
  }
  return [...set].slice(0, 6)
}

function extractSide(text) {
  const m = text.match(/侧写(?:关键词)?[：:]\s*([^\n。]+)/)
  if (!m) return []
  return m[1]
    .split(/[、，,/｜|·]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8)
}

function metaChips(meta) {
  return meta
    .split(/\s*[·|｜]\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 长段 → 短句条目，方便扫读 */
function toBullets(text, max = 7) {
  const cleaned = text
    .replace(/侧写(?:关键词)?[：:][^\n。]+[。]?/g, '')
    .replace(/\s+/g, '')
  const parts = cleaned
    .split(/(?<=[。！？；])|(?=①|②|③|④|⑤|减分：)/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 8)
  const out = []
  let buf = ''
  for (const p of parts) {
    if ((buf + p).length < 36) {
      buf += p
      continue
    }
    if (buf) out.push(buf)
    buf = p
    if (out.length >= max - 1) break
  }
  if (buf && out.length < max) out.push(buf)
  // 若切太碎失败，按逗号粗切
  if (out.length <= 1 && cleaned.length > 80) {
    return cleaned
      .split(/[，；]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 10)
      .slice(0, max)
      .map((s) => (s.endsWith('。') ? s : s + '…'))
  }
  return out
    .map((s) => s.replace(/[；，、…]+$/g, '').trim())
    .filter((s) => s.length >= 8)
    .map((s) => (/[。！？]$/.test(s) ? s : s + '。'))
}

function splitBlocks(body) {
  return body
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

function paraLabel(p, i, total, hasAdult) {
  if (/^硬指标：/.test(p)) return null // 用 c.vitals 卡片展示，正文不再拆段
  if (/侧写/.test(p) && countZi(p) < 60) return null
  if (/口语|常说|口头禅/.test(p) && i <= 2) return '场上 · 口语'
  if (/身高|外貌|穿|公分|cm/.test(p) && !/^硬指标/.test(p)) return '外貌气质'
  if (i === 0) return '背景动机'
  if (/理想型：|好感获取关键点/.test(p)) return '理想型 · 好感点'
  if (/反差面|对有好感\/喜欢的人|反差面（对有好感/.test(p)) return '反差面 · 喜欢时'
  if (/玩家|支线|攻略|长线|每集|门卡|数据后门/.test(p)) return '玩法钩子'
  if (/习惯|穿衣|爱好|背包|口袋|笔记本|平板|保温杯|工牌/.test(p)) return '细节癖好'
  if (i === 1) return hasAdult ? '性格关系' : '性格功能'
  if (i === total - 1) return '补笔'
  return '补笔'
}

function classifyBlocks(c) {
  const blocks = splitBlocks(c.body)
  const bags = {
    bg: [],
    look: [],
    trait: [],
    detail: [],
    play: [],
    ideal: [],
    vitals: [],
    other: [],
  }
  blocks.forEach((p, i) => {
    const lab = paraLabel(p, i, blocks.length, !!c.adult)
    if (!lab) return
    const bullets = toBullets(p, lab === '背景动机' ? 6 : 5)
    const item = { lab, bullets, raw: p }
    if (lab === '硬指标') bags.vitals.push(item)
    else if (lab === '背景动机') bags.bg.push(item)
    else if (lab === '外貌气质') bags.look.push(item)
    else if (lab === '性格关系' || lab === '性格功能' || lab === '场上 · 口语') bags.trait.push(item)
    else if (lab === '理想型 · 好感点') bags.ideal.push(item)
    else if (lab === '反差面 · 喜欢时') bags.play.push(item)
    else if (lab === '细节癖好' || lab === '补笔') bags.detail.push(item)
    else if (lab === '玩法钩子') bags.play.push(item)
    else bags.other.push(item)
  })
  return bags
}

function bulletsHtml(bullets) {
  return `<ul class="bul">${bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
}

function card(title, labCls, bullets) {
  if (!bullets?.length) return ''
  return `<div class="mini"><div class="lab ${labCls || ''}">${esc(title)}</div>${bulletsHtml(bullets)}</div>`
}

function buildMarkdown() {
  const all = [
    ['一、可攻略男嘉宾', romance],
    ['二、可攻略女嘉宾', romanceF],
    ['三、演播室吐槽嘉宾 ×5', guests],
    ['四、制作组 NPC ×3', npcs],
  ]
  let i = 1
  let md = `# 恋综角色人设集（除 User）· 扫读分点版

> 每人约一千字；排版按背景 / 外貌 / 性格 / 口语 / 侧写 / 玩法分块。

---

`
  for (const [sec, list] of all) {
    md += `## ${sec}\n\n`
    for (const c of list) {
      const n = countZi(c.body + (c.adult || ''))
      const quotes = extractQuotes(c.body)
      const side = extractSide(c.body)
      const bags = classifyBlocks(c)
      md += `### ${i++}. ${c.name}${c.nameJa ? `（${c.nameJa}）` : ''}\n\n> ${c.meta}　·　约 ${n} 字\n\n`
      if (c.vitals) {
        const v = c.vitals
        md += `**硬指标**\n- 身高体重：${v.height} / ${v.weight}\n- 学历：${v.edu}\n- 存款：${v.money}\n- 音色速记：${v.voice}\n\n`
        if (c.lookPrompt) md += `**外貌提示词（可直接粘贴生图）**\n\n\`\`\`\n${c.lookPrompt}\n\`\`\`\n\n`
        if (v.ttsPrompt) {
          if (v.ttsStyleJa) md += `**风格描述 style（合成只贴这段日语）**\n\n\`\`\`\n${v.ttsStyleJa}\n\`\`\`\n\n`
          md += `**风格对照（日语＋括号中文）**\n\n\`\`\`\n${v.ttsPrompt}\n\`\`\`\n\n`
          if (v.ttsEmotion) md += `**本句情感微调（可选）**\n\n\`\`\`\n${v.ttsEmotion}\n\`\`\`\n\n`
          if (v.ttsPreviewJa) md += `**试听日语 · PD采访「为什么来参加」（合成只贴这段）**\n\n> ${v.ttsPreviewJa}\n\n`
          if (v.ttsPreview) md += `**试听对照（日语＋中文）**\n\n> ${v.ttsPreview}\n\n`
        }
      }
      if (side.length) md += `**侧写：** ${side.join(' · ')}\n\n`
      if (quotes.length) md += `**口语：** ${quotes.map((q) => `「${q}」`).join(' ')}\n\n`
      for (const key of ['bg', 'look', 'trait', 'ideal', 'detail', 'play', 'other']) {
        for (const item of bags[key]) {
          md += `#### ${item.lab}\n\n`
          for (const b of item.bullets) md += `- ${b}\n`
          md += `\n`
        }
      }
      if (c.adult) md += `#### 成人向（恋爱线）\n\n${c.adult}\n\n`
      else md += `> SFW · 不进入恋爱结局池\n\n`
      md += `---\n\n`
    }
  }
  md += `## 五、互攻速查

| 组合 | 味道 |
|------|------|
| 沈予舟 ↔ 陆景深 | 快乐小狗 vs 狐狸，最强互攻 |
| 顾野 ↔ 唐可微 | 活力被御姐收纳 / 高糖 |
| 梁知夏 ↔ 温以安 | 一静一甜对照 |
| 乔晚星 ↔ 陆景深 | 高压对手 |
| 乔晚星 ↔ 唐可微 | 锋利御姐 vs 温厚御姐 |
| 陆景深 ↔ 制作组 | 拆台主线 |
`
  return md
}

const css = `
:root{
  --ink:#1f1a24;--muted:#5f5664;--soft:#8a7f8e;
  --line:#eadfe4;--coral:#d4566a;--deep:#b13a52;--navy:#243044;
  --blush:#fbf0f2;--mint:#2f6f68;--sand:#f7f1e8;--sky:#eef3f8;
}
*{box-sizing:border-box}
body{margin:0;font-family:"Noto Sans SC",system-ui,sans-serif;color:var(--ink);background:#d5ccd2;
  -webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{
  width:297mm;min-height:210mm;margin:10px auto;padding:6.5mm 8mm 5mm;
  position:relative;overflow:visible;
  background:
    radial-gradient(900px 420px at -10% -20%,#ffe6eb,transparent 55%),
    radial-gradient(800px 400px at 110% 120%,#e7eef7,transparent 50%),
    linear-gradient(160deg,#fffaf8 0%,#f7eef3 55%,#f3eef6 100%);
  box-shadow:0 10px 28px rgba(26,20,32,.08);
  page-break-after:always;break-after:page;
  display:flex;flex-direction:column;
}
.page:last-child{page-break-after:auto}
.page::before{content:"";position:absolute;inset:4mm;border:1px solid rgba(212,86,106,.16);pointer-events:none}
h1,h2,h3{font-family:"Noto Serif SC",serif;margin:0}
.ey{font-size:9px;letter-spacing:.16em;color:var(--deep);font-weight:700}
.title{margin-top:1px;font-size:24px;color:var(--navy)}
.name-ja{margin-top:2px;font-size:12px;color:var(--soft);font-family:"Noto Sans SC",sans-serif;letter-spacing:.04em}
.sub{margin-top:5px;font-size:11.5px;color:var(--muted);line-height:1.5;max-width:72%}
.head{display:flex;justify-content:space-between;gap:10px;align-items:flex-end;margin-bottom:5px;flex:0 0 auto}
.meta{text-align:right;font-size:9.5px;color:var(--soft);line-height:1.4}
.chips{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 6px;flex:0 0 auto}
.chip{
  display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;
  font-size:9px;font-weight:700;background:var(--blush);color:var(--deep);border:1px solid #f0d8de;
}
.chip.n{background:var(--sky);color:var(--navy);border-color:#d8e3ef}
.chip.m{background:#e7f3f1;color:var(--mint);border-color:#cfe4df}
.chip.g{background:var(--sand);color:#8a6238;border-color:#eadcc8}
.vitals{
  display:grid;grid-template-columns:1.1fr 1.1fr 1.6fr 1.6fr 2fr;gap:5px;margin:0 0 7px;flex:0 0 auto;
}
.vital{
  background:rgba(255,255,255,.94);border:1px solid var(--line);border-radius:10px;padding:5px 7px;
}
.vital b{display:block;font-size:8px;letter-spacing:.08em;color:var(--deep);margin-bottom:2px}
.vital span{display:block;font-size:9.5px;color:var(--muted);line-height:1.35}
.tts-box{
  background:linear-gradient(135deg,#f3faf8,#fff8f9);border:1px solid #d5e8e3;border-radius:12px;
  padding:7px 9px;margin:0 0 7px;flex:0 0 auto;
}
.tts-prompt{margin:0;font-size:10px;color:#355a54;line-height:1.5;text-align:justify}
.tts-preview{margin:2px 0 0;font-size:10px;color:#6a3d4a;line-height:1.45;font-style:italic}
.look-box{
  background:linear-gradient(135deg,#fff7f0,#f4f8ff);border:2px solid #e8b89a;border-radius:12px;
  padding:8px 10px;margin:0 0 8px;flex:0 0 auto;
}
.look-title{font-size:11px;font-weight:800;color:#9a4d2e;letter-spacing:.06em;margin:0 0 6px}
.look-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.look-card{
  background:rgba(255,255,255,.95);border:1px solid #ecd7c8;border-radius:10px;padding:6px 8px;
}
.look-card.full{grid-column:1/-1}
.look-card b{display:block;font-size:9px;color:#9a4d2e;margin-bottom:3px;letter-spacing:.05em}
.look-card p{margin:0;font-size:9.5px;color:#4a3a36;line-height:1.45;white-space:pre-wrap}
.expr-row{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.expr-chip{
  font-size:8.5px;padding:2px 7px;border-radius:999px;background:#fff;border:1px solid #e8c9b8;color:#7a4a36;font-weight:700;
}
.scan{
  display:grid;grid-template-columns:1.2fr .8fr;gap:7px;margin-bottom:7px;flex:0 0 auto;
}
.scan-box{
  background:rgba(255,255,255,.92);border:1px solid var(--line);border-radius:12px;padding:8px 9px;
}
.lab{
  display:inline-flex;align-items:center;gap:5px;
  font-size:8.5px;letter-spacing:.1em;font-weight:800;color:var(--deep);margin:0 0 4px;
}
.lab::before{content:"";width:5px;height:5px;border-radius:2px;background:var(--coral)}
.lab.sky{color:#35506e}.lab.sky::before{background:#5b7fa3}
.lab.mint{color:var(--mint)}.lab.mint::before{background:var(--mint)}
.lab.sand{color:#8a6238}.lab.sand::before{background:#c49a63}
.quote-box{display:flex;flex-wrap:wrap;gap:4px}
.quote{
  padding:4px 7px;border-radius:9px;background:#fff;border:1px solid #efd6dc;
  font-size:10px;color:#6a3d4a;line-height:1.35;
}
.quote::before{content:"「";color:var(--coral);font-weight:700}
.quote::after{content:"」";color:var(--coral);font-weight:700}
.side-row{display:flex;flex-wrap:wrap;gap:4px}
.side{
  padding:3px 7px;border-radius:8px;font-size:9.5px;font-weight:700;
  background:#eef6f4;color:var(--mint);border:1px dashed #bdd9d2;
}
.grid{
  flex:1 1 auto;min-height:0;
  display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:7px;
}
.mini{
  background:rgba(255,255,255,.94);border:1px solid var(--line);border-radius:12px;
  padding:8px 9px;overflow:hidden;display:flex;flex-direction:column;
}
.mini.wide{grid-column:span 2}
.mini.tall{grid-row:span 2}
.bul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px;overflow:hidden}
.bul li{
  position:relative;padding:3px 0 3px 11px;font-size:10px;color:var(--muted);line-height:1.45;
  border-bottom:1px dotted #efe4e8;
}
.bul li:last-child{border-bottom:0}
.bul li::before{
  content:"";position:absolute;left:0;top:.55em;width:5px;height:5px;border-radius:50%;
  background:linear-gradient(135deg,var(--coral),#e8a0ad);
}
.hook{
  padding:6px 8px;border-radius:9px;background:linear-gradient(135deg,#fff6f7,#f3f8fc);
  border:1px solid #ead8de;font-size:10px;color:#5c4a55;line-height:1.45;
}
.adult{
  padding:6px 8px;border-radius:9px;background:#faf4f6;border:1px dashed #e0c8d0;
  font-size:9.5px;color:#6a4a55;line-height:1.45;
}
.badge-sfw{
  display:inline-block;padding:3px 8px;border-radius:999px;font-size:9px;font-weight:700;
  color:var(--mint);background:#e8f4f1;border:1px solid #cfe4df;
}
.foot{margin-top:5px;padding-top:3px;border-top:1px dashed #dcc8cf;display:flex;justify-content:space-between;font-size:8.5px;color:var(--soft);flex:0 0 auto}
.brand{font-family:"Noto Serif SC",serif;font-weight:700;color:var(--navy)}
.cover-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px}
.cover-card{background:rgba(255,255,255,.94);border:1px solid var(--line);border-radius:14px;padding:12px}
.cover-card h3{font-size:15px;color:var(--navy);margin-bottom:4px}
.cover-card p{margin:0;font-size:11px;color:var(--muted);line-height:1.5}
.rel-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rel-item{padding:8px 10px;border-radius:12px;background:#fff;border:1px solid var(--line)}
.rel-item b{display:block;font-size:12px;color:var(--navy);margin-bottom:2px}
.rel-item span{font-size:11px;color:var(--muted)}
@page{size:A4 landscape;margin:0}
@media print{body{background:#fff}.page{margin:0;box-shadow:none}}
`

const EXPR_SUFFIX = [
  ['normal', '默认平静：眉眼放松，嘴角自然'],
  ['smile', '开心笑：眼尾弯，露浅笑'],
  ['soft', '温柔：眼神柔，嘴角轻软'],
  ['shy', '害羞：耳尖微红，视线略躲'],
  ['serious', '认真：眉微蹙，眼神定'],
  ['sad', '难过：眉眼下垂，唇抿'],
  ['angry', '怒/冷：眉压，目光锋利'],
  ['surprise', '惊讶：眉抬，眼睁大'],
]

function parseLookPrompt(text) {
  if (!text) return null
  const keys = ['通用', '脸', '发', '常服A', '常服B', '常服C', '体态', '气质', '穿搭', '色板']
  const out = {}
  let cur = null
  for (const line of String(text).split(/\n/)) {
    const m = line.match(/^([^：:]+)[：:](.*)$/)
    if (m && keys.some((k) => m[1].trim().startsWith(k) || m[1].trim() === k)) {
      cur = m[1].trim()
      out[cur] = (m[2] || '').trim()
    } else if (cur) {
      out[cur] = `${out[cur]} ${line.trim()}`.trim()
    }
  }
  return out
}

function lookHtml(c) {
  const parts = parseLookPrompt(c.lookPrompt)
  if (!parts) return ''
  const card = (k, full) =>
    parts[k]
      ? `<div class="look-card${full ? ' full' : ''}"><b>${esc(k)}</b><p>${esc(parts[k])}</p></div>`
      : ''
  const expr = EXPR_SUFFIX.map(
    ([id, tip]) => `<span class="expr-chip">${esc(id)} · ${esc(tip)}</span>`,
  ).join('')
  return `<div class="look-box">
    <div class="look-title">立绘生图专用 · 3套常服 · 双手空着 · 选一套常服 + 一个表情后缀</div>
    <div class="look-grid">
      ${card('通用', true)}
      ${card('脸')}
      ${card('发')}
      ${card('常服A')}
      ${card('常服B')}
      ${card('常服C')}
      ${card('体态')}
      ${card('气质')}
      ${card('穿搭', true)}
      ${card('色板', true)}
    </div>
    <div class="lab sky" style="margin-top:7px">表情后缀（同一套脸发衣服，只改表情）</div>
    <div class="expr-row">${expr}</div>
    <p class="tts-preview" style="margin-top:6px;font-style:normal">完整原文（可整段复制）</p>
    <p class="tts-prompt" style="white-space:pre-wrap;margin-top:2px">${esc(c.lookPrompt)}</p>
  </div>`
}

function page(title, ey, meta, body, nameJa) {
  const ja = nameJa ? `<div class="name-ja">${esc(nameJa)}</div>` : ''
  return `<section class="page"><div class="head"><div><div class="ey">${esc(ey)}</div><h1 class="title">${esc(title)}</h1>${ja}</div><div class="meta">${esc(meta)}</div></div>${body}<div class="foot"><span class="brand">幻境引擎 · Love Show</span><span>${esc(meta)}</span></div></section>`
}

function mergeBullets(items, max = 6) {
  const all = []
  for (const it of items) {
    for (const b of it.bullets) {
      all.push(b)
      if (all.length >= max) return all
    }
  }
  return all
}

function charPage(c, pageNo) {
  const n = countZi(c.body + (c.adult || ''))
  const chips = metaChips(c.meta)
  const quotes = extractQuotes(c.body)
  const side = extractSide(c.body)
  const bags = classifyBlocks(c)

  const chipHtml = chips
    .map((t, i) => {
      const cls = i === 0 ? '' : /\d+|INT|ENT|ESF|ISF|INF|IST|ENF|ESF/.test(t) ? 'n' : /恋|向/.test(t) ? 'g' : 'm'
      return `<span class="chip ${cls}">${esc(t)}</span>`
    })
    .join('')

  const v = c.vitals || {}
  const tts = resolveTts(c.name)
  const isNpc = /嘉宾|制作组|NPC|吐槽|主持|导演|场控|PD/.test(c.title || '')
  const voiceShort = v.voice || tts?.voiceShort || ''
  const hasPhys = v.height || v.weight || v.edu || v.money
  const vitalRows = []
  if (v.height) vitalRows.push(`<div class="vital"><b>身高</b><span>${esc(v.height)}</span></div>`)
  if (v.weight) vitalRows.push(`<div class="vital"><b>体重</b><span>${esc(v.weight)}</span></div>`)
  if (v.edu) vitalRows.push(`<div class="vital"><b>学历</b><span>${esc(v.edu)}</span></div>`)
  if (v.money) vitalRows.push(`<div class="vital"><b>存款</b><span>${esc(v.money)}</span></div>`)
  if (voiceShort) vitalRows.push(`<div class="vital"><b>音色速记</b><span>${esc(voiceShort)}</span></div>`)
  if (tts?.ja_register) {
    vitalRows.push(
      `<div class="vital"><b>日语语气</b><span>${esc(tts.ja_register)}${tts.ja_register_note ? ` · ${esc(tts.ja_register_note)}` : ''}</span></div>`,
    )
  }

  // Prefer JSON TTS; fall back to vitals embedded fields for older romance cards
  const ttsMerged = tts
    ? tts
    : v.ttsPrompt
      ? {
          style_ja: v.ttsStyleJa,
          ttsPrompt: v.ttsPrompt,
          emotion_text: v.ttsEmotion,
          preview_text_ja: v.ttsPreviewJa,
          preview_text: v.ttsPreview,
          ja_register: v.ja_register,
          ja_register_note: v.ja_register_note,
        }
      : null

  const vitalsHtml =
    vitalRows.length || ttsMerged
      ? `${
          vitalRows.length
            ? `<div class="vitals">${vitalRows.join('\n        ')}</div>`
            : hasPhys
              ? ''
              : voiceShort
                ? ''
                : ''
        }${lookHtml(c)}${ttsBoxHtml(ttsMerged, isNpc)}`
      : ''

  const quoteHtml = quotes.length
    ? `<div class="scan-box"><div class="lab">口语速查</div><div class="quote-box">${quotes
        .map((q) => `<span class="quote">${esc(q)}</span>`)
        .join('')}</div></div>`
    : `<div class="scan-box"><div class="lab">一句话</div><p class="hook" style="margin:0">${esc(
        toBullets(splitBlocks(c.body)[0] || c.body, 1)[0] || c.meta,
      )}</p></div>`

  const sideHtml = `<div class="scan-box"><div class="lab mint">侧写关键词</div><div class="side-row">${
    side.length
      ? side.map((s) => `<span class="side">${esc(s)}</span>`).join('')
      : `<span class="side">${esc(c.title.split('·')[0].trim())}</span>`
  }</div></div>`

  const bg = mergeBullets(bags.bg, 4)
  const look = mergeBullets(bags.look, 3)
  const trait = mergeBullets([...bags.trait, ...bags.other], 4)
  const detail = mergeBullets(bags.detail, 3)
  const ideal = mergeBullets(bags.ideal, 6)
  const fallback = toBullets(c.body, 5)
  const contrastBullets = mergeBullets(
    bags.play.filter((x) => /反差/.test(x.lab + x.raw)),
    4,
  )

  // 理想型段落：尽量保留「理想型」与「好感点」两条主信息
  let idealHtml = ''
  if (bags.ideal.length) {
    const raw = bags.ideal.map((x) => x.raw).join('\n')
    const idealLine = (raw.match(/理想型：([^\n]+)/) || [])[1]
    const likeLine = (raw.match(/好感获取关键点：([^\n]+)/) || [])[1]
    const downLine = (raw.match(/减分：([^\n]+)/) || [])[1]
    idealHtml = `<div class="mini wide"><div class="lab mint">理想型 · 好感关键点</div>
      ${idealLine ? `<div class="hook" style="margin-bottom:5px"><strong>理想型：</strong>${esc(idealLine.trim())}</div>` : ''}
      ${likeLine ? `<div class="hook" style="margin-bottom:5px"><strong>加分：</strong>${esc(likeLine.trim())}</div>` : ''}
      ${downLine ? `<div class="hook"><strong>减分：</strong>${esc(downLine.trim())}</div>` : ''}
      ${!idealLine && !likeLine ? bulletsHtml(ideal) : ''}
    </div>`
  }

  const contrastHtml = contrastBullets.length
    ? `<div class="mini"><div class="lab">反差面 · 喜欢时</div>${bulletsHtml(contrastBullets)}${
        c.adult ? `<div class="adult" style="margin-top:5px">${esc(c.adult)}</div>` : ''
      }</div>`
    : c.adult
      ? `<div class="mini"><div class="lab">成人向</div><div class="adult">${esc(c.adult)}</div></div>`
      : `<div class="mini"><div class="lab mint">定位</div><span class="badge-sfw">SFW · 非恋爱池</span>${card('', 'sand', detail.length ? detail : fallback.slice(-2)).replace('mini', 'mini').replace(/<div class="lab[^"]*"><\/div>/, '')}</div>`

  const gridMain = c.adult
    ? `${card('背景动机', '', bg.length ? bg : fallback.slice(0, 3))}
      ${card('外貌 / 性格', 'sky', [...look, ...trait].slice(0, 4))}
      ${contrastHtml}
      ${idealHtml || card('细节补笔', 'sand', detail.length ? detail : fallback.slice(-3))}
      ${idealHtml ? card('细节 / 关系', 'sand', [...detail, ...trait].slice(0, 4)) : card('关系印象', 'sky', trait.slice(0, 4))}`
    : `${card('背景动机', '', bg.length ? bg : fallback.slice(0, 4))}
      ${card('外貌 / 性格', 'sky', [...look, ...trait].slice(0, 5))}
      ${contrastHtml}
      ${card('细节补笔', 'sand', detail.length ? detail : fallback.slice(-3))}
      ${card('关系印象', 'sky', trait.slice(0, 4))}`

  return page(
    c.name,
    c.title,
    `P${String(pageNo).padStart(2, '0')} · ${n}字`,
    `<div class="chips">${chipHtml}${v ? `<span class="chip n">${esc(v.height)}</span><span class="chip n">${esc(v.weight)}</span>` : ''}<span class="chip m">约${n}字</span></div>
    ${vitalsHtml}
    <div class="scan">${quoteHtml}${sideHtml}</div>
    <div class="grid">${gridMain}</div>`,
    c.nameJa,
  )
}

const md = buildMarkdown()
fs.writeFileSync(outMd, md, 'utf8')

let html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"/><title>恋综人设集·扫读分点版</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;600;700&family=Noto+Serif+SC:wght@600;700&display=swap" rel="stylesheet"/>
<style>${css}</style></head><body>`

html += page(
  '恋综角色人设集',
  'Character Bible · Bullet Scan',
  '封面',
  `<p class="sub">除 User 外全员。每人约一千字，但改成「标签 + 口语条 + 关键词 + 短句分点」扫读，不再整页长文墙。</p>
  <div class="cover-grid">
    <div class="cover-card"><h3>可攻略男×4</h3><p>沈予舟 · 顾野 · 梁知夏 · 陆景深</p></div>
    <div class="cover-card"><h3>可攻略女×3</h3><p>乔晚星 · 唐可微 · 温以安</p></div>
    <div class="cover-card"><h3>演播室 / 制作组</h3><p>谢纸 · 韩棠 · 周衡 · 米露 · 容叔<br/>秦川 · 林夏 · 阿泽</p></div>
  </div>`,
)

let pn = 1
for (const c of [...romance, ...romanceF, ...guests, ...npcs]) {
  html += charPage(c, pn++)
}

html += page(
  '互攻与配对速查',
  'Relation Matrix',
  `P${String(pn).padStart(2, '0')}`,
  `<div class="rel-grid">
    <div class="rel-item"><b>沈予舟 ↔ 陆景深</b><span>最强互撕 / 互攻</span></div>
    <div class="rel-item"><b>顾野 ↔ 唐可微</b><span>热闹高糖或高炸</span></div>
    <div class="rel-item"><b>梁知夏 ↔ 温以安</b><span>一静一甜对照</span></div>
    <div class="rel-item"><b>乔晚星 ↔ 沈 / 陆</b><span>高压棋逢对手</span></div>
    <div class="rel-item"><b>乔晚星 ↔ 唐可微</b><span>雌竞或破冰结盟</span></div>
    <div class="rel-item"><b>陆景深 ↔ 制作组</b><span>选手侧拆台主线</span></div>
  </div>
  <div class="scan-box" style="margin-top:8px"><p style="margin:0;font-size:11px;color:var(--muted);line-height:1.5"><strong style="color:var(--navy)">8 人凑对：</strong>User + 7 可攻略。　<strong style="color:var(--navy)">难度：</strong>易热沈予舟(小狗)/顾野/温以安(甜美) · 中唐可微/梁知夏 · 难陆景深/乔晚星<br/><strong style="color:var(--navy)">MBTI：</strong>男 ENFP·ESFP·INFP·ENTJ（仅留景深一个强T）· 女 ENTP·ENFJ·ESFJ</p></div>`,
)

html += `</body></html>`
fs.writeFileSync(outHtml, html, 'utf8')
console.log('Wrote', outMd)
console.log('Wrote', outHtml)
