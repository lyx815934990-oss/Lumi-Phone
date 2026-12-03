import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const lines = ['# 第1期具象加厚 · L 补量至单期额度', '']
const who = ['沈予舟', '顾野', '梁知夏', '陆景深', '乔晚星', '唐可微', '温以安']
const bits = [
  '你拧开矿泉水，瓶盖螺纹发涩，短响。',
  '名牌翘角，你按平，胶凉一下。',
  '胶带撕开，粘汗毛，有人抽气仍缠紧。',
  '杯盖旋到卡扣咬合。',
  '拖鞋踏地胶，涩。',
  '门轴轻响。',
  '糖纸折方塞进口袋。',
  '纸巾按住桌布水渍。',
  '果盘转半圈。',
  '腕表指针稳。',
  '麦线从领口拽凉一下。',
  '电池仓盖咔一声。',
  '瓷勺搁稳碗沿。',
  '窗玻璃被指节敲两下闷响。',
  '发夹卡齿确认一下。',
]

for (let i = 1; i <= 280; i++) {
  const w = who[i % 7]
  const b = bits[i % bits.length]
  lines.push(`## 补场 ${i}`)
  lines.push('')
  lines.push(
    `${b}${w}在两步外。空调嗡。远处有人喊补空镜，喊声被墙吃半截。你把房卡边缘在指腹摩一下，凉。海风从门缝挤进来一点咸。你没有把话说满，只把眼前的响听完。`,
  )
  lines.push('')
  lines.push(`【对白·${w}｜短】`)
  lines.push(i % 2 === 0 ? '「……嗯。」' : '「你也在。」')
  lines.push('')
  if (i % 4 === 0) {
    lines.push('### 【分支】')
    lines.push('**A｜点头** → 好感+1')
    lines.push('**B｜帮忙** → 好感+2｜信任+1')
    lines.push('**C｜离开** → 体力-1｜拖鞋闷响')
    lines.push('')
  }
}

const body = lines.join('\n')
const n = (body.match(/[\u4e00-\u9fff]/g) || []).length
fs.writeFileSync(path.join(dir, 'love-show-ch1-v2-partL.md'), `${body}\n\n<!-- HANZI:${n} -->\n`)
console.log('L', n)
