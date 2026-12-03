import type { AppData, Project } from '../types'
import { uid } from './id'
import { createEmptyNode } from './outline'
import { createEmptyCharacter, normalizeCharacters } from './character'

const KEY = 'zhizhang.outline.v2'

export function createDemoProject(): Project {
  const now = Date.now()
  const a = createEmptyCharacter('沈予舟')
  Object.assign(a, {
    nameAlt: 'しん・よしゅう',
    blurb: '快乐小狗型精英：表面人来疯，内里怕只是气氛组。',
    tags: ['可攻略', 'ENFP', '男'],
    gender: '男',
    age: '28',
    height: '186cm',
    weight: '74kg',
    mbti: 'ENFP',
    orientation: '双性恋',
    identity: '品牌体验顾问 / 前咨询',
    education: '国内顶尖高校本科 · 商科',
    wealth: '流动存款约 80–120 万；租住品牌短租',
    roleInStory: '可攻略男嘉宾',
    face: '干净暖男感；暖深棕虹膜（琥珀棕）；笑时眼尾弯；皮肤暖白。',
    hair: '深棕偏黑「小狗乱毛」短中发，头顶蓬松微乱。',
    body: '186cm 肩宽，站姿微微前倾；手指修长。',
    fashion: '常服撞色：米白针织 + 克莱因蓝短西装 + 深卡其锥形裤。',
    lookPrompt: '2D anime standing CG, warm brown eyes, messy soft dark-brown hair, tall warm-smile young man, casual blue blazer over cream knit, khaki trousers, soft studio light, white background',
    aura: '快乐小狗式亲近感，镜头前先亮后真。',
    voiceNote: '中偏低暖男声，笑时上扬；认真时忽然压低变黏。',
    voiceStyle: '男性の声。中低めの温かく甘い青年の声で、楽しげに少し早口で話し、本気の時は低く甘く。',
    voiceSample: '会社からは親しみやすい顔を出せって。……でも本音は、この番組で数字にならない好きを、ちゃんとやってみたかったんです。',
    archetype: '快乐小狗 · 偏爱外放 · 黏人 · 怕只是气氛组',
    surfacePersona: '人来疯、爱起哄、会读空气，肢体语言大。',
    innerSelf: '怕被当成气氛组吉祥物，渴望被认真选中；喜欢时要把偏爱做得明显。',
    strengths: '共情、点燃场合、愿意把「正确」换成「让人愿意靠近」。',
    flaws: '太会照顾场面，曾被说「你是不是对谁都这么好」。',
    fears: '只被当气氛组；偏爱不被看见。',
    habits: '给人起过分热情的昵称；路过就绕一圈；任务失败先检讨自己。',
    speechStyle: '欢快略快，认真时压低变黏。',
    catchphrases: '「我来我来！」\n「正确」\n「你是不是对谁都这么好」\n「气氛组吉祥物」',
    addressHabits: '热情昵称；被阻止就改成悄悄的。',
    backstory: '沿海二线长大，用成绩换过安全感；咨询三年后跳槽做品牌体验。父母体面情感淡，不爱卖惨。',
    publicGoal: '公司要亲和形象。',
    privateGoal: '谈一段不被 KPI 量化的喜欢。',
    family: '父母体面，情感淡。',
    wounds: '前对象说「你是不是对谁都这么好」。',
    idealType: '能接住他的热、又不把他当吉祥物的人；有主见，允许他黏。',
    likeTriggers: '①当众认真选他\n②夸「你这次不是闹着玩」\n③分享脆弱\n④拒绝也说清楚原因\n⑤一起出丑',
    dislikeTriggers: '当吉祥物、只接梗不接心、亲密当素材、玩暧昧不给结论。',
    contrastWhenInLove: '亮度偏心：只给你加餐、站你侧；变黏；吃醋先笑闹，关镜头后小声问「我是不是太吵了」。认真时忽然不笑。',
    relationshipNotes: '对陆景深：互怼像追着狐狸跑的狗。',
    arcStart: '气氛组高个子，先亮后真。',
    arcMid: '学会把偏爱做得明显，也怕被看穿。',
    arcEnd: '被认真选中，或学会不表演式地靠近。',
    dailyLife: '活动顾问节奏；出差酒店与短租。',
    hobbies: '跟唱流行歌（跑调也开心）；黑胶换成能跟唱的歌。',
    abilities: '读空气、起哄、把场合点燃。',
    intimacyNotes: '情感热烈；在意对方感受；话多爱笑；主导可切换。',
    taboos: '当众羞辱、把亲密当玩笑素材。',
    aftercare: '抱、喂水、说喜欢，黏到对方说先睡。',
    freeNotes: '可继续补：与其他嘉宾的具体互动画。',
    updatedAt: now,
  })

  const b = createEmptyCharacter('乔晚星')
  Object.assign(b, {
    nameAlt: '',
    blurb: '明亮外放，擅长破冰；闪光点与刺并存。',
    tags: ['可攻略', 'ENFP', '女'],
    gender: '女',
    age: '26',
    mbti: 'ENFP',
    roleInStory: '可攻略女嘉宾',
    archetype: '破冰手 · 明亮 · 有锋',
    surfacePersona: '外放、会带节奏。',
    strengths: '破冰、带动气氛。',
    flaws: '锋利时可能伤人。',
    updatedAt: now,
  })

  const beat1 = createEmptyNode('别墅初见')
  beat1.status = 'writing'
  beat1.goal = '让观众记住每位嘉宾的第一印象'
  beat1.conflict = '互相试探，话里有刺'
  beat1.outcome = '互选名单埋下伏笔'
  beat1.bodyMd = '夜色里大门打开。灯一条条亮起——\n\n先写谁进门、谁先开口。'
  beat1.characterIds = [a.id, b.id]

  const ch1 = createEmptyNode('第1期 · 互选初见')
  ch1.children = [beat1]

  const arc = createEmptyNode('第一弧 · 入局')
  arc.children = [ch1]

  return {
    id: uid('proj'),
    title: '示例：幻境恋综',
    summary: '可删可改。用章节树搭骨架；右侧可挂出场，完整人设请打开「OC档案」。',
    createdAt: now,
    updatedAt: now,
    characters: [a, b],
    tree: [arc],
  }
}

export function emptyAppData(): AppData {
  return { version: 1, projects: [createDemoProject()] }
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyAppData()
    const parsed = JSON.parse(raw) as AppData
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.projects)) {
      return emptyAppData()
    }
    return {
      version: 1,
      projects: parsed.projects.map((p) => ({
        ...p,
        characters: normalizeCharacters(p.characters),
        tree: Array.isArray(p.tree) ? p.tree : [],
      })),
    }
  } catch {
    return emptyAppData()
  }
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function downloadText(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
