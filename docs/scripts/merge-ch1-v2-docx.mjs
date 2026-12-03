import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  convertInchesToTwip,
} from 'docx'

const dir = path.dirname(fileURLToPath(import.meta.url))
const docsRoot = path.join(dir, '..')

const scriptFiles = [
  'love-show-ch1-v2.md',
  'love-show-ch1-v2-expand.md',
  'love-show-ch1-v2-partA.md',
  'love-show-ch1-v2-partB.md',
  'love-show-ch1-v2-partC.md',
  'love-show-ch1-v2-partD.md',
  'love-show-ch1-v2-partE.md',
  'love-show-ch1-v2-partF.md',
  'love-show-ch1-v2-partG.md',
  'love-show-ch1-v2-partH.md',
  'love-show-ch1-v2-partI.md',
  'love-show-ch1-v2-partJ.md',
  'love-show-ch1-v2-partK.md',
  'love-show-ch1-v2-partL.md',
].map((f) => path.join(dir, f))

function mdExists(p) {
  return fs.existsSync(p)
}

/** Build readable TTS appendix from JSON */
function buildTtsAppendix() {
  const jp = path.join(docsRoot, 'love-show-tts-voices.json')
  if (!mdExists(jp)) return '# 附录 · TTS 音色（文件缺失）\n'
  const data = JSON.parse(fs.readFileSync(jp, 'utf8'))
  const lines = []
  lines.push('# 附录 · 日语 TTS 音色提示词（可攻略 + NPC）')
  lines.push('')
  lines.push(`> ${String(data._用法说明 || '').replace(/\n/g, ' ')}`)
  lines.push('')
  lines.push('## 日语语气三档（ja_register）')
  lines.push('')
  const legend = data._ja_register_legend || {}
  for (const [k, v] of Object.entries(legend)) {
    lines.push(`- **${k}**：${v}`)
  }
  lines.push('')
  lines.push('## 剧本名映射')
  lines.push('')
  const map = data._script_name_map || data._alias || {}
  for (const [k, v] of Object.entries(map)) {
    lines.push(`- ${k} → ${typeof v === 'string' ? v : JSON.stringify(v)}`)
  }
  lines.push('')
  lines.push('> 台词姓名占位：`{{user}}`（日语常作 `{{user}}さん`），运行时替换为玩家自填姓名。')
  lines.push('')

  const skip = new Set(
    Object.keys(data).filter((k) => k.startsWith('_')),
  )
  // Prefer canonical keys; skip pure alias duplicates that only have _aliasOf? Still show aliases briefly
  const keys = Object.keys(data).filter((k) => !skip.has(k))
  const mains = ['沈予舟', '顾野', '梁知夏', '陆景深', '乔晚星', '唐可微', '温以安']
  const npcs = keys.filter((k) => !mains.includes(k) && !data[k]._aliasOf)
  const aliases = keys.filter((k) => data[k]._aliasOf)

  function dumpPerson(name) {
    const d = data[name]
    if (!d) return
    lines.push(`## ${name}${d._aliasOf ? `（→ ${d._aliasOf}）` : ''}`)
    lines.push('')
    if (d.meta) lines.push(`- 设定：${d.meta}`)
    if (d.role) lines.push(`- 职能：${d.role}`)
    if (d.gender) lines.push(`- 性别声线：${d.gender}`)
    if (d.ja_register) lines.push(`- **日语语气：${d.ja_register}**${d.ja_register_note ? `｜${d.ja_register_note}` : ''}`)
    if (d.voiceShort) lines.push(`- 中文声线：${d.voiceShort}`)
    if (d.name_ja) lines.push(`- 日文名：${d.name_ja}`)
    if (d.style_ja) {
      lines.push('- style_ja（贴风格框）：')
      lines.push(`「${d.style_ja}」`)
    }
    if (d.emotion_text) lines.push(`- 情绪：${d.emotion_text}`)
    if (d.preview_text_ja) {
      lines.push('- 试听台词 preview_text_ja（可含 {{user}}）：')
      lines.push(`「${d.preview_text_ja}」`)
    }
    if (d.address_sample_ja && typeof d.address_sample_ja === 'object') {
      lines.push('- 称呼样例 address_sample_ja：')
      for (const [reg, sample] of Object.entries(d.address_sample_ja)) {
        if (sample) lines.push(`  - ${reg}：${sample}`)
      }
    }
    lines.push('')
  }

  lines.push('# 可攻略角色音色')
  lines.push('')
  for (const n of mains) dumpPerson(n)

  lines.push('# NPC / 演播室 / 制作组音色')
  lines.push('')
  for (const n of npcs) dumpPerson(n)

  if (aliases.length) {
    lines.push('## 别名条目（与正名同音色）')
    lines.push('')
    for (const n of aliases) {
      lines.push(`- **${n}** → ${data[n]._aliasOf}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

const parts = []

// Front matter: stat sheet
const statMd = path.join(dir, 'love-show-stat-sheet.md')
if (mdExists(statMd)) {
  parts.push('# 附录前置 · 双轨属性数值表\n\n' + fs.readFileSync(statMd, 'utf8'))
}
const statJson = path.join(dir, 'love-show-stat-sheet.json')
if (mdExists(statJson)) {
  parts.push(
    '# 附录前置 · 数值表 JSON（程序导入用原文）\n\n```\n' +
      fs.readFileSync(statJson, 'utf8') +
      '\n```\n',
  )
}

// Main scripts
for (const f of scriptFiles) {
  if (mdExists(f)) {
    parts.push(`\n\n---\n\n<!-- FILE: ${path.basename(f)} -->\n\n` + fs.readFileSync(f, 'utf8'))
  }
}

// TTS appendix
parts.push('\n\n---\n\n' + buildTtsAppendix())

const raw = parts.join('\n\n')
const hanCount = (raw.match(/[\u4e00-\u9fff]/g) || []).length

function runsForLine(line, opts = {}) {
  const { bold, italics, size = 21, color = '1A1420' } = opts
  const font = 'Microsoft YaHei'
  // Highlight {{user}} placeholders
  const parts = String(line).split(/(\{\{user\}\})/g)
  return parts.filter(Boolean).map(
    (chunk) =>
      new TextRun({
        text: chunk,
        bold: bold || chunk === '{{user}}',
        italics: italics || chunk === '{{user}}',
        size,
        font,
        color: chunk === '{{user}}' ? 'C45C26' : color,
      }),
  )
}

const paragraphs = [
  new Paragraph({
    spacing: { after: 240 },
    children: [
      new TextRun({
        text: `恋综半养成 · 第一章「互选初见」整合版｜汉字约 ${hanCount}｜含：双轨数值表、主轨+加厚分册、NPC/可攻略日语 TTS（ja_register + {{user}}）`,
        size: 18,
        color: '666666',
        italics: true,
        font: 'Microsoft YaHei',
      }),
    ],
  }),
]

for (const line of raw.split(/\r?\n/)) {
  if (!line.trim()) {
    paragraphs.push(new Paragraph({ spacing: { after: 80 }, children: [] }))
    continue
  }
  if (line.startsWith('<!--')) continue
  if (line.startsWith('```')) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: line,
            size: 16,
            color: '666666',
            font: 'Consolas',
          }),
        ],
      }),
    )
    continue
  }
  if (line.startsWith('> ')) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 120 },
        children: runsForLine(line.slice(2), {
          italics: true,
          size: 18,
          color: '666666',
        }),
      }),
    )
    continue
  }
  if (line.startsWith('---')) {
    paragraphs.push(
      new Paragraph({
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D4566A', space: 8 },
        },
        spacing: { after: 200 },
        children: [],
      }),
    )
    continue
  }

  let heading
  let text = line
  if (line.startsWith('# ')) {
    heading = HeadingLevel.TITLE
    text = line.slice(2)
  } else if (line.startsWith('## ')) {
    heading = HeadingLevel.HEADING_1
    text = line.slice(3)
  } else if (line.startsWith('### ')) {
    heading = HeadingLevel.HEADING_2
    text = line.slice(4)
  }

  const isBranch =
    line.includes('【分支') ||
    line.startsWith('**A') ||
    line.startsWith('**B') ||
    line.startsWith('|')
  const isDialogue =
    line.startsWith('【对白') || line.startsWith('【User')
  const isInner = line.startsWith('【内心')
  const isSys = line.startsWith('【系统') || line.startsWith('【拉长线】')
  const isStat =
    line.startsWith('- 关系：') ||
    line.startsWith('- User：') ||
    line.startsWith('- 角色状态：') ||
    line.startsWith('- 旗标：')

  let color = '1A1420'
  if (isSys) color = '8A6238'
  else if (isDialogue) color = '1A1420'
  else if (line.startsWith('【分支')) color = 'B13A52'
  else if (isStat) color = '2F6F4E'

  paragraphs.push(
    new Paragraph({
      heading,
      spacing: { before: heading ? 240 : 0, after: 120, line: 360 },
      indent: isBranch || isStat ? { left: convertInchesToTwip(0.12) } : undefined,
      children: runsForLine(text, {
        bold: !!(heading || isDialogue || line.startsWith('【分支') || isStat),
        italics: isInner || line.startsWith('【拉长线】'),
        size: heading ? 28 : isStat ? 19 : 21,
        color,
      }),
    }),
  )
}

const doc = new Document({
  creator: '幻境引擎',
  title: '恋综半养成·第一章·互选初见（整合版）',
  description:
    '双轨数值 + 主轨/加厚分册 + 日语TTS音色（含NPC）+ {{user}} 占位',
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(0.9),
            bottom: convertInchesToTwip(0.9),
            left: convertInchesToTwip(1),
            right: convertInchesToTwip(1),
          },
        },
      },
      children: paragraphs,
    },
  ],
})

const out = path.join(dir, '恋综半养成-第一章剧本-第1期互选初见.docx')
const lock = path.join(dir, '~$半养成-第一章剧本-第1期互选初见.docx')
if (fs.existsSync(lock)) {
  console.warn(
    'WARN: Word 可能正在打开该文档（检测到锁文件）。若写入失败请先关闭 Word 再重跑。',
  )
}

const buf = await Packer.toBuffer(doc)
try {
  fs.writeFileSync(out, buf)
} catch (e) {
  const alt = path.join(
    dir,
    `恋综半养成-第一章剧本-第1期互选初见-整合版-${Date.now()}.docx`,
  )
  fs.writeFileSync(alt, buf)
  console.error('主文件写入失败，已写到备用名:', alt)
  console.error(String(e && e.message))
  fs.writeFileSync(path.join(dir, 'ch1-v2-hanzi.txt'), String(hanCount))
  console.log('hanzi', hanCount)
  process.exit(0)
}

fs.writeFileSync(path.join(dir, 'ch1-v2-hanzi.txt'), String(hanCount))
console.log('hanzi', hanCount)
console.log('Wrote', out)
console.log(
  'includes: stat-sheet + ch1-v2 + partA-L + tts-voices appendix',
)
