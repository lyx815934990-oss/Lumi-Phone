import type { Character, OutlineNode, Project } from '../types'
import { STATUS_LABEL } from '../types'

function depthLabel(depth: number): string {
  return '#'.repeat(Math.min(depth + 1, 6))
}

function line(label: string, value: string): string[] {
  const v = value.trim()
  if (!v) return []
  return [`**${label}**`, '', v, '']
}

function renderCharacterDossier(c: Character): string {
  const head = [
    `### ${c.name}${c.nameAlt.trim() ? `（${c.nameAlt.trim()}）` : ''}`,
    '',
    c.blurb.trim() || '_（暂无一句话人设）_',
    '',
  ]
  if (c.tags.length) head.push(`标签：${c.tags.join(' · ')}`, '')

  const blocks: string[] = [
    ...line(
      '硬指标',
      [
        c.gender && `性别：${c.gender}`,
        c.age && `年龄：${c.age}`,
        c.height && `身高：${c.height}`,
        c.weight && `体重：${c.weight}`,
        c.birthday && `生日：${c.birthday}`,
        c.zodiac && `星座：${c.zodiac}`,
        c.mbti && `MBTI：${c.mbti}`,
        c.orientation && `取向：${c.orientation}`,
        c.identity && `身份：${c.identity}`,
        c.education && `学历：${c.education}`,
        c.wealth && `经济：${c.wealth}`,
        c.roleInStory && `剧中角色：${c.roleInStory}`,
      ]
        .filter(Boolean)
        .join('\n'),
    ),
    ...line('脸', c.face),
    ...line('发', c.hair),
    ...line('体态', c.body),
    ...line('常服', c.fashion),
    ...line('气质', c.aura),
    ...line('外貌提示词', c.lookPrompt ? '```\n' + c.lookPrompt.trim() + '\n```' : ''),
    ...line('音色', c.voiceNote),
    ...line('声音风格', c.voiceStyle),
    ...line('试听句', c.voiceSample),
    ...line('侧写', c.archetype),
    ...line('表面', c.surfacePersona),
    ...line('内在', c.innerSelf),
    ...line('闪光点', c.strengths),
    ...line('矛盾点', c.flaws),
    ...line('恐惧', c.fears),
    ...line('行为习惯', c.habits),
    ...line('口语风格', c.speechStyle),
    ...line('口头禅 / 金句', c.catchphrases),
    ...line('称呼习惯', c.addressHabits),
    ...line('背景', c.backstory),
    ...line('对外目的', c.publicGoal),
    ...line('真实目的', c.privateGoal),
    ...line('家庭', c.family),
    ...line('心结', c.wounds),
    ...line('理想型', c.idealType),
    ...line('好感触发', c.likeTriggers),
    ...line('减分项', c.dislikeTriggers),
    ...line('喜欢时的反差', c.contrastWhenInLove),
    ...line('与其他角色', c.relationshipNotes),
    ...line('弧线·起点', c.arcStart),
    ...line('弧线·中点', c.arcMid),
    ...line('弧线·终点', c.arcEnd),
    ...line('日常', c.dailyLife),
    ...line('爱好', c.hobbies),
    ...line('能力', c.abilities),
    ...line('成人向', c.intimacyNotes),
    ...line('禁忌', c.taboos),
    ...line('事后', c.aftercare),
    ...line('补笔', c.freeNotes),
  ]

  return [...head, ...blocks].join('\n').trim() + '\n'
}

function renderNode(node: OutlineNode, depth: number, chars: Map<string, Character>): string {
  const names = node.characterIds
    .map((id) => chars.get(id)?.name)
    .filter(Boolean)
    .join('、')
  const lines: string[] = [
    `${depthLabel(depth)} ${node.title}`,
    '',
    `> 状态：${STATUS_LABEL[node.status]}`,
  ]
  if (names) lines.push(`> 出场：${names}`)
  if (node.goal) lines.push('', `**目标** ${node.goal}`)
  if (node.conflict) lines.push('', `**冲突** ${node.conflict}`)
  if (node.outcome) lines.push('', `**结果** ${node.outcome}`)
  if (node.bodyMd.trim()) lines.push('', node.bodyMd.trim())
  lines.push('')
  for (const child of node.children) {
    lines.push(renderNode(child, depth + 1, chars))
  }
  return lines.join('\n')
}

export function projectToMarkdown(project: Project): string {
  const charMap = new Map(project.characters.map((c) => [c.id, c]))
  const parts: string[] = [
    `# ${project.title}`,
    '',
    project.summary.trim() || '_（暂无简介）_',
    '',
    '## OC 档案',
    '',
  ]
  if (project.characters.length === 0) {
    parts.push('_暂无角色_', '')
  } else {
    for (const c of project.characters) {
      parts.push(renderCharacterDossier(c), '')
    }
  }
  parts.push('## 大纲', '')
  for (const n of project.tree) {
    parts.push(renderNode(n, 1, charMap))
  }
  return parts.join('\n').trim() + '\n'
}
