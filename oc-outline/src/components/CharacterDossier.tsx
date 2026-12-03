import { useState, type ReactNode } from 'react'
import type { Character, DossierTabId } from '../types'
import { DOSSIER_TABS } from '../types'
import { actions } from '../store'
import { characterCompleteness } from '../lib/character'

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="field">
      <label>
        {label}
        {hint ? <span className="field__hint"> · {hint}</span> : null}
      </label>
      {children}
    </div>
  )
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  )
}

function Area({
  value,
  onChange,
  placeholder,
  rows = 4,
  mono = false,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
  mono?: boolean
}) {
  return (
    <textarea
      className={mono ? 'mono' : undefined}
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export function CharacterDossier({
  projectId,
  character,
}: {
  projectId: string
  character: Character
}) {
  const [tab, setTab] = useState<DossierTabId>('card')
  const pct = characterCompleteness(character)

  const set = <K extends keyof Character>(key: K, value: Character[K]) => {
    actions.patchCharacter(projectId, character.id, { [key]: value } as Partial<Character>)
  }

  return (
    <div className="dossier">
      <header className="dossier__hero">
        <div className="dossier__hero-text">
          <div className="dossier__eyebrow">Character Bible</div>
          <h2 className="dossier__name">{character.name || '未命名角色'}</h2>
          <p className="dossier__blurb">
            {character.blurb || '写下一句话人设——闪光点与矛盾点最好同时出现。'}
          </p>
          <div className="dossier__meta-row">
            {character.roleInStory && <span className="tag-chip">{character.roleInStory}</span>}
            {character.mbti && <span className="tag-chip tag-chip--n">{character.mbti}</span>}
            {character.gender && <span className="tag-chip tag-chip--g">{character.gender}</span>}
            {character.tags.map((t) => (
              <span key={t} className="tag-chip">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="dossier__meter" title="档案完整度（粗略）">
          <div className="dossier__meter-ring" style={{ ['--p' as string]: `${pct}%` }}>
            <span>{pct}%</span>
          </div>
          <div className="dossier__meter-label">完整度</div>
        </div>
      </header>

      <nav className="dossier__tabs" aria-label="档案分栏">
        {DOSSIER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`dossier__tab${tab === t.id ? ' is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="dossier__body">
        {tab === 'card' && (
          <div className="dossier__grid">
            <Field label="姓名">
              <TextInput value={character.name} onChange={(v) => set('name', v)} placeholder="中文名" />
            </Field>
            <Field label="别名 / 外文名">
              <TextInput value={character.nameAlt} onChange={(v) => set('nameAlt', v)} placeholder="日文读音、英文名…" />
            </Field>
            <Field label="一句话人设" hint="扫读第一句">
              <Area value={character.blurb} onChange={(v) => set('blurb', v)} rows={2} placeholder="表面是…，其实是…" />
            </Field>
            <Field label="标签" hint="顿号分隔">
              <TextInput
                value={character.tags.join('、')}
                onChange={(v) =>
                  set(
                    'tags',
                    v
                      .split(/[、,，]/)
                      .map((t) => t.trim())
                      .filter(Boolean),
                  )
                }
                placeholder="可攻略、INTJ、制作组…"
              />
            </Field>
            <Field label="剧中定位">
              <TextInput value={character.roleInStory} onChange={(v) => set('roleInStory', v)} placeholder="可攻略 / NPC / 吐槽嘉宾…" />
            </Field>
            <Field label="性别">
              <TextInput value={character.gender} onChange={(v) => set('gender', v)} />
            </Field>
            <Field label="年龄">
              <TextInput value={character.age} onChange={(v) => set('age', v)} />
            </Field>
            <Field label="身高">
              <TextInput value={character.height} onChange={(v) => set('height', v)} placeholder="186cm" />
            </Field>
            <Field label="体重">
              <TextInput value={character.weight} onChange={(v) => set('weight', v)} placeholder="74kg" />
            </Field>
            <Field label="生日">
              <TextInput value={character.birthday} onChange={(v) => set('birthday', v)} placeholder="MM-DD" />
            </Field>
            <Field label="星座">
              <TextInput value={character.zodiac} onChange={(v) => set('zodiac', v)} />
            </Field>
            <Field label="MBTI">
              <TextInput value={character.mbti} onChange={(v) => set('mbti', v)} />
            </Field>
            <Field label="取向">
              <TextInput value={character.orientation} onChange={(v) => set('orientation', v)} />
            </Field>
            <Field label="身份 / 职业">
              <TextInput value={character.identity} onChange={(v) => set('identity', v)} />
            </Field>
            <Field label="学历">
              <TextInput value={character.education} onChange={(v) => set('education', v)} />
            </Field>
            <Field label="经济状况">
              <Area value={character.wealth} onChange={(v) => set('wealth', v)} rows={2} placeholder="存款、房贷、生活水平…" />
            </Field>
          </div>
        )}

        {tab === 'look' && (
          <div className="dossier__stack">
            <Field label="脸" hint="瞳色、妆感、表情习惯">
              <Area value={character.face} onChange={(v) => set('face', v)} rows={3} />
            </Field>
            <Field label="发型发色" hint="禁止项也可写上">
              <Area value={character.hair} onChange={(v) => set('hair', v)} rows={3} />
            </Field>
            <Field label="体态">
              <Area value={character.body} onChange={(v) => set('body', v)} rows={2} />
            </Field>
            <Field label="常服 A/B/C" hint="色板与配饰">
              <Area value={character.fashion} onChange={(v) => set('fashion', v)} rows={6} />
            </Field>
            <Field label="气质">
              <Area value={character.aura} onChange={(v) => set('aura', v)} rows={2} />
            </Field>
            <Field label="外貌提示词 / Look Prompt" hint="可直接粘贴生图">
              <Area
                value={character.lookPrompt}
                onChange={(v) => set('lookPrompt', v)}
                rows={8}
                mono
                placeholder="英文或中文提示词…"
              />
            </Field>
          </div>
        )}

        {tab === 'voice' && (
          <div className="dossier__stack">
            <Field label="音色速记">
              <Area value={character.voiceNote} onChange={(v) => set('voiceNote', v)} rows={3} placeholder="音高、语速、认真时的变化…" />
            </Field>
            <Field label="声音风格（合成/对照用）">
              <Area value={character.voiceStyle} onChange={(v) => set('voiceStyle', v)} rows={4} mono />
            </Field>
            <Field label="试听句 / 代表台词">
              <Area value={character.voiceSample} onChange={(v) => set('voiceSample', v)} rows={4} />
            </Field>
          </div>
        )}

        {tab === 'psyche' && (
          <div className="dossier__stack">
            <Field label="侧写标签" hint="用几个词钉住人设">
              <TextInput value={character.archetype} onChange={(v) => set('archetype', v)} placeholder="快乐小狗 · 黏人 · 怕气氛组" />
            </Field>
            <Field label="表面人设">
              <Area value={character.surfacePersona} onChange={(v) => set('surfacePersona', v)} rows={3} />
            </Field>
            <Field label="内在真实">
              <Area value={character.innerSelf} onChange={(v) => set('innerSelf', v)} rows={3} />
            </Field>
            <Field label="闪光点" hint="至少写一个">
              <Area value={character.strengths} onChange={(v) => set('strengths', v)} rows={3} />
            </Field>
            <Field label="矛盾点 / 会伤人的点" hint="至少写一个">
              <Area value={character.flaws} onChange={(v) => set('flaws', v)} rows={3} />
            </Field>
            <Field label="恐惧 / 雷区深层">
              <Area value={character.fears} onChange={(v) => set('fears', v)} rows={3} />
            </Field>
            <Field label="行为习惯" hint="自由阶段能被偶遇验证的">
              <Area value={character.habits} onChange={(v) => set('habits', v)} rows={4} />
            </Field>
          </div>
        )}

        {tab === 'speech' && (
          <div className="dossier__stack">
            <Field label="口语风格">
              <Area value={character.speechStyle} onChange={(v) => set('speechStyle', v)} rows={3} />
            </Field>
            <Field label="口头禅 / 可被模仿的金句" hint="一行一句">
              <Area value={character.catchphrases} onChange={(v) => set('catchphrases', v)} rows={6} />
            </Field>
            <Field label="称呼习惯">
              <Area value={character.addressHabits} onChange={(v) => set('addressHabits', v)} rows={3} />
            </Field>
          </div>
        )}

        {tab === 'backstory' && (
          <div className="dossier__stack">
            <Field label="背景故事">
              <Area value={character.backstory} onChange={(v) => set('backstory', v)} rows={8} />
            </Field>
            <div className="dossier__grid">
              <Field label="对外目的" hint="节目/他人看到的">
                <Area value={character.publicGoal} onChange={(v) => set('publicGoal', v)} rows={3} />
              </Field>
              <Field label="真实目的" hint="上节目真正想要的">
                <Area value={character.privateGoal} onChange={(v) => set('privateGoal', v)} rows={3} />
              </Field>
            </div>
            <Field label="家庭">
              <Area value={character.family} onChange={(v) => set('family', v)} rows={3} />
            </Field>
            <Field label="心结 / 旧伤">
              <Area value={character.wounds} onChange={(v) => set('wounds', v)} rows={3} />
            </Field>
          </div>
        )}

        {tab === 'affinity' && (
          <div className="dossier__stack">
            <Field label="理想型">
              <Area value={character.idealType} onChange={(v) => set('idealType', v)} rows={4} />
            </Field>
            <Field label="好感触发" hint="怎么加分">
              <Area value={character.likeTriggers} onChange={(v) => set('likeTriggers', v)} rows={6} />
            </Field>
            <Field label="减分 / 讨厌">
              <Area value={character.dislikeTriggers} onChange={(v) => set('dislikeTriggers', v)} rows={5} />
            </Field>
          </div>
        )}

        {tab === 'contrast' && (
          <div className="dossier__stack">
            <Field label="喜欢时的反差" hint="对有好感的人会怎样">
              <Area value={character.contrastWhenInLove} onChange={(v) => set('contrastWhenInLove', v)} rows={6} />
            </Field>
            <Field label="与其他角色的关系备注">
              <Area
                value={character.relationshipNotes}
                onChange={(v) => set('relationshipNotes', v)}
                rows={8}
                placeholder="对 A：…&#10;对 B：…"
              />
            </Field>
          </div>
        )}

        {tab === 'arc' && (
          <div className="dossier__stack">
            <div className="dossier__grid">
              <Field label="弧线 · 起点">
                <Area value={character.arcStart} onChange={(v) => set('arcStart', v)} rows={3} />
              </Field>
              <Field label="弧线 · 中点转折">
                <Area value={character.arcMid} onChange={(v) => set('arcMid', v)} rows={3} />
              </Field>
              <Field label="弧线 · 终点可能">
                <Area value={character.arcEnd} onChange={(v) => set('arcEnd', v)} rows={3} />
              </Field>
            </div>
            <Field label="日常生活">
              <Area value={character.dailyLife} onChange={(v) => set('dailyLife', v)} rows={4} />
            </Field>
            <Field label="爱好">
              <Area value={character.hobbies} onChange={(v) => set('hobbies', v)} rows={3} />
            </Field>
            <Field label="能力 / 专长">
              <Area value={character.abilities} onChange={(v) => set('abilities', v)} rows={3} />
            </Field>
          </div>
        )}

        {tab === 'adult' && (
          <div className="dossier__stack">
            <p className="hint" style={{ padding: '0 0 8px' }}>
              仅作写作备注，可整栏留空。导出 Markdown 时会一并带上。
            </p>
            <Field label="成人向 / 恋爱线备注">
              <Area value={character.intimacyNotes} onChange={(v) => set('intimacyNotes', v)} rows={5} />
            </Field>
            <Field label="禁忌">
              <Area value={character.taboos} onChange={(v) => set('taboos', v)} rows={3} />
            </Field>
            <Field label="事后 / aftercare">
              <Area value={character.aftercare} onChange={(v) => set('aftercare', v)} rows={3} />
            </Field>
          </div>
        )}

        {tab === 'notes' && (
          <div className="dossier__stack">
            <Field label="补笔 / 碎碎念 / 待补清单">
              <Area
                value={character.freeNotes}
                onChange={(v) => set('freeNotes', v)}
                rows={14}
                placeholder="任何放不进其他栏的东西…"
              />
            </Field>
          </div>
        )}
      </div>
    </div>
  )
}
