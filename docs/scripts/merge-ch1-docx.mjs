import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  convertInchesToTwip,
} from 'docx'

const dir = path.dirname(fileURLToPath(import.meta.url))
const partsDir = path.join(dir, 'ch1-parts')

const baseFiles = [
  'love-show-ch1.md',
  'love-show-ch1-expand.md',
  'love-show-ch1-prose.md',
].map((f) => path.join(dir, f))

const partFiles = fs.existsSync(partsDir)
  ? fs
      .readdirSync(partsDir)
      .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
      .sort()
      .map((f) => path.join(partsDir, f))
  : []

const chunks = []
for (const f of [...baseFiles, ...partFiles]) {
  if (!fs.existsSync(f)) continue
  chunks.push(`\n\n<!-- FILE:${path.basename(f)} -->\n\n`)
  chunks.push(fs.readFileSync(f, 'utf8'))
}
const raw = chunks.join('\n')
const hanCount = (raw.match(/[\u4e00-\u9fff]/g) || []).length

function styleForLine(line) {
  if (line.startsWith('# ')) return { heading: HeadingLevel.TITLE, text: line.slice(2), size: 36 }
  if (line.startsWith('## ')) return { heading: HeadingLevel.HEADING_1, text: line.slice(3), size: 28 }
  if (line.startsWith('### ')) return { heading: HeadingLevel.HEADING_2, text: line.slice(4), size: 24 }
  if (line.startsWith('#### ')) return { heading: HeadingLevel.HEADING_3, text: line.slice(5), size: 22 }
  if (line.startsWith('---')) return { hr: true }
  if (line.startsWith('<!--')) return { skip: true }
  if (line.startsWith('【分支') || line.startsWith('## 【分支'))
    return { text: line.replace(/^##\s+/, ''), bold: true, size: 22, color: 'B13A52' }
  if (line.startsWith('【系统')) return { text: line, bold: true, size: 20, color: '243044' }
  if (line.startsWith('【拉长线】')) return { text: line, italics: true, size: 20, color: '8A6238' }
  if (line.startsWith('【旁白】')) return { text: line, size: 21, color: '333333' }
  if (line.startsWith('【内心')) return { text: line, italics: true, size: 21, color: '5A4A60' }
  if (line.startsWith('【对白') || line.startsWith('【User'))
    return { text: line, bold: true, size: 21, color: '1A1420' }
  return { text: line, size: 21 }
}

const paragraphs = [
  new Paragraph({
    spacing: { after: 240 },
    children: [
      new TextRun({
        text: `恋综半养成 · 第一章 / 第1期「互选初见」完整加厚稿｜汉字约 ${hanCount}（目标单期 16–18 万）｜慢塑角色，不抢后期`,
        size: 18,
        color: '666666',
        italics: true,
        font: 'Microsoft YaHei',
      }),
    ],
  }),
]

let inCode = false
for (const line of raw.split(/\r?\n/)) {
  if (line.startsWith('```')) {
    inCode = !inCode
    continue
  }
  if (inCode) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: line || ' ', font: 'Consolas', size: 18, color: '243044' })],
      }),
    )
    continue
  }
  if (!line.trim()) {
    paragraphs.push(new Paragraph({ spacing: { after: 80 }, children: [] }))
    continue
  }
  const s = styleForLine(line)
  if (s.skip) continue
  if (s.hr) {
    paragraphs.push(
      new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D4566A', space: 8 } },
        spacing: { after: 200 },
        children: [],
      }),
    )
    continue
  }
  if (s.heading) {
    paragraphs.push(
      new Paragraph({
        heading: s.heading,
        spacing: { before: 260, after: 140 },
        children: [
          new TextRun({ text: s.text, bold: true, size: s.size, font: 'Microsoft YaHei', color: '243044' }),
        ],
      }),
    )
    continue
  }
  const indent =
    line.startsWith('### 选项') || line.startsWith('- **') || line.startsWith('#### ')
      ? { left: convertInchesToTwip(0.12) }
      : undefined
  paragraphs.push(
    new Paragraph({
      spacing: { after: 110, line: 360 },
      indent,
      children: [
        new TextRun({
          text: s.text,
          bold: !!s.bold,
          italics: !!s.italics,
          size: s.size || 21,
          font: 'Microsoft YaHei',
          color: s.color || '1A1420',
        }),
      ],
    }),
  )
}

const doc = new Document({
  creator: '幻境引擎',
  title: '恋综半养成·第一章剧本·第1期互选初见（加厚）',
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(0.85),
            bottom: convertInchesToTwip(0.85),
            left: convertInchesToTwip(0.95),
            right: convertInchesToTwip(0.95),
          },
        },
      },
      children: paragraphs,
    },
  ],
})

const out = path.join(dir, '恋综半养成-第一章剧本-第1期互选初见.docx')
fs.writeFileSync(out, await Packer.toBuffer(doc))
fs.writeFileSync(path.join(dir, 'ch1-hanzi-count.txt'), String(hanCount))
console.log('hanzi', hanCount)
console.log('files', baseFiles.length + partFiles.length)
console.log('Wrote', out)
