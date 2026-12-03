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
const md = fs.readFileSync(path.join(dir, 'love-show-ch1.md'), 'utf8')
const expand = fs.readFileSync(path.join(dir, 'love-show-ch1-expand.md'), 'utf8')
const prose = fs.readFileSync(path.join(dir, 'love-show-ch1-prose.md'), 'utf8')
const raw = `${md}\n\n${expand}\n\n${prose}\n`

const hanCount = (raw.match(/[\u4e00-\u9fff]/g) || []).length

function styleForLine(line) {
  if (line.startsWith('# ')) {
    return { heading: HeadingLevel.TITLE, text: line.replace(/^#\s+/, ''), bold: true, size: 36 }
  }
  if (line.startsWith('## ')) {
    return { heading: HeadingLevel.HEADING_1, text: line.replace(/^##\s+/, ''), bold: true, size: 28 }
  }
  if (line.startsWith('### ')) {
    return { heading: HeadingLevel.HEADING_2, text: line.replace(/^###\s+/, ''), bold: true, size: 24 }
  }
  if (line.startsWith('#### ')) {
    return { heading: HeadingLevel.HEADING_3, text: line.replace(/^####\s+/, ''), bold: true, size: 22 }
  }
  if (line.startsWith('---')) {
    return { hr: true }
  }
  if (line.startsWith('|') && line.includes('|')) {
    return { mono: true, text: line, size: 18, color: '444444' }
  }
  if (line.startsWith('【分支') || line.startsWith('## 【分支')) {
    return { text: line.replace(/^##\s+/, ''), bold: true, size: 22, color: 'B13A52' }
  }
  if (line.startsWith('【系统')) {
    return { text: line, bold: true, size: 20, color: '243044' }
  }
  if (line.startsWith('【拉长线】')) {
    return { text: line, italics: true, size: 20, color: '8A6238' }
  }
  if (line.startsWith('【旁白】')) {
    return { text: line, size: 21, color: '333333' }
  }
  if (line.startsWith('【内心')) {
    return { text: line, italics: true, size: 21, color: '5A4A60' }
  }
  if (line.startsWith('【对白') || line.startsWith('【User')) {
    return { text: line, bold: true, size: 21, color: '1A1420' }
  }
  if (line.startsWith('>') || line.startsWith('- ') || line.startsWith('* ')) {
    return { text: line, size: 20, color: '333333' }
  }
  if (line.startsWith('```')) {
    return { skip: true }
  }
  return { text: line, size: 21 }
}

const paragraphs = []
paragraphs.push(
  new Paragraph({
    spacing: { after: 200 },
    children: [
      new TextRun({
        text: `（汉字约 ${hanCount} 字｜第1期规划额度约 16–18 万，本稿为完整可玩主轨+关键分支+沉浸补厚；演播室句库与未选差分可继续加厚）`,
        size: 18,
        color: '666666',
        italics: true,
      }),
    ],
  }),
)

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
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D4566A', space: 8 },
        },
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
        spacing: { before: 280, after: 160 },
        children: [
          new TextRun({
            text: s.text,
            bold: true,
            size: s.size,
            font: 'Microsoft YaHei',
            color: '243044',
          }),
        ],
      }),
    )
    continue
  }
  const isBranchBlock =
    line.startsWith('### 选项') ||
    line.startsWith('**走向**') ||
    line.startsWith('- **') ||
    line.startsWith('#### 票')
  paragraphs.push(
    new Paragraph({
      spacing: { after: 120, line: 360 },
      indent: isBranchBlock ? { left: convertInchesToTwip(0.15) } : undefined,
      children: [
        new TextRun({
          text: s.text,
          bold: !!s.bold,
          italics: !!s.italics,
          size: s.size || 21,
          font: s.mono ? 'Consolas' : 'Microsoft YaHei',
          color: s.color || '1A1420',
        }),
      ],
    }),
  )
}

const doc = new Document({
  creator: '幻境引擎',
  title: '恋综半养成·第一章剧本·第1期互选初见',
  description: '含语气标注、User可选配音、分支与数值',
  styles: {
    default: {
      document: {
        styles: [
          {
            id: 'Normal',
            run: { font: 'Microsoft YaHei', size: 21 },
          },
        ],
      },
    },
  },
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
const buf = await Packer.toBuffer(doc)
fs.writeFileSync(out, buf)
console.log('Wrote', out)
console.log('hanzi', hanCount)
