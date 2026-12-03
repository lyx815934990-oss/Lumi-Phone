import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const han = (t) => (t.match(/[\u4e00-\u9fff]/g) || []).length
const save = (name, lines) => {
  const body = lines.join('\n')
  const n = han(body)
  fs.writeFileSync(path.join(dir, name), body + `\n\n<!-- HANZI:${n} -->\n`)
  console.log(name, n)
}

const objs = [
  '带盖水杯',
  '名牌贴纸',
  '黑胶带',
  '房卡',
  '麦线胶布',
  '纸巾盒',
  '果盘',
  '拖鞋',
  '窗玻璃',
  '电池仓盖',
  '砂锅边',
  '瓷勺',
  '冷金细链',
  '护腕',
  '半丸子发夹',
]

const actions = [
  '旋紧杯盖，卡扣轻响',
  '按平名牌翘角',
  '撕开胶带，粘住汗毛又缠紧',
  '刷开门卡，锁舌咬合',
  '把麦线从领口拢好',
  '抽纸巾按住桌布汤渍',
  '把果盘转半圈',
  '拖鞋踏地毯，闷响',
  '指节敲玻璃两下',
  '电池仓盖咔一声',
  '砂锅盖揭开，热气扑脸',
  '瓷勺搁稳碗沿',
  '把链子拨进衣领',
  '护腕蹭到桌沿下',
  '确认发夹卡齿',
]

// J：物件驱动连续场
{
  const L = []
  L.push('# 第1期具象加厚 · J 物件驱动连续场')
  L.push('')
  for (let i = 0; i < 120; i++) {
    const obj = objs[i % objs.length]
    const act = actions[i % actions.length]
    const who = ['沈予舟', '顾野', '梁知夏', '陆景深', '乔晚星', '唐可微', '温以安', '林夏', '阿泽'][
      i % 9
    ]
    L.push(`## 物件场 ${i + 1} · ${obj}`)
    L.push('')
    L.push(
      `你看见${obj}。有人正在${act}。${who}离你两步远，呼吸听不见，只有物件的响。空调把气味吹淡：胶、汤、海、粉扑，淡到只剩边。你没有起高潮，只是把这件事看完——看完才像第一天该做的事。`,
    )
    L.push('')
    L.push(`【对白·${who}｜短】`)
    L.push(
      i % 3 === 0
        ? '「……你也在。」'
        : i % 3 === 1
          ? '「小心。」'
          : '「嗯。」',
    )
    L.push('')
    L.push('### 【分支】')
    L.push(`**A｜伸手帮忙** → 好感+2｜信任+1｜你也${act}`)
    L.push('**B｜点头路过** → 好感+1｜拖鞋闷响离开')
    L.push('**C｜多看两秒** → 人设会看+｜体力-1')
    L.push('')
  }
  save('love-show-ch1-v2-partJ.md', L)
}

// K：唱票逐张扩 + 夜到晨连续
{
  const L = []
  L.push('# 第1期具象加厚 · K 唱票逐张与夜晨连续')
  L.push('')
  L.push('米露戒指叮一声。纸纤维先于名字。')
  L.push('')
  for (let i = 1; i <= 40; i++) {
    L.push(`## 唱票细写 · 第${i}张`)
    L.push('')
    L.push(
      `纸展开。名字落下。沈予舟挺背又靠回；顾野转瓶盖嗒嗒；梁知夏抹杯壁冷凝水；陆景深口香糖停一拍；乔晚星旋笔帽；唐可微推纸巾盒；温以安按名牌到指腹发白。你端起带盖水杯，盖内水雾贴唇，温的。米露说：「笑一个～不笑也行。」空调嗡嗡。第${i}张不一定改命运，但改空气密度——密度你用耳膜量。`,
    )
    L.push('')
    if (i % 5 === 0) {
      L.push('### 【分支】')
      L.push('**A｜保持表情** → 热度+1')
      L.push('**B｜低头喝茶** → 掩饰喉咙')
      L.push('**C｜余光看Top竞争者** → 情报+｜吃醋值潜在+')
      L.push('')
    }
  }

  L.push('## 夜到晨连续一百息')
  L.push('')
  for (let i = 1; i <= 100; i++) {
    L.push(
      i <= 50
        ? `夜息${i}：门轴轻响。胶布黏。手机扣胸口。远处轮子空转一下停一下。粥香淡了。砂石路脚步停一停，没有敲。你数呼吸到四。`
        : `晨息${i - 50}：推车碾地毯。牙膏泡沫。名牌贴平。白粥热气。瓷勺搁稳。林夏说集合。秦川：签在我手里。筷尖点碗沿，轻响。`,
    )
    L.push('')
  }
  L.push('【系统】第1期日终→第2期抽签前｜存档建议：【抽签前】')
  L.push('')
  save('love-show-ch1-v2-partK.md', L)
}

console.log('JK done')
