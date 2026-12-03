import type { Project } from '../types'
import { actions } from '../store'
import { characterCompleteness } from '../lib/character'
import { CharacterDossier } from './CharacterDossier'

export function CharacterArchive({
  project,
  archiveCharId,
}: {
  project: Project
  archiveCharId: string | null
}) {
  const current =
    project.characters.find((c) => c.id === archiveCharId) ?? project.characters[0] ?? null

  return (
    <div className="archive">
      <aside className="archive__roster panel">
        <div className="panel__head">
          <h2>OC 名册</h2>
          <button
            type="button"
            className="btn btn--icon"
            title="新建完整档案"
            onClick={() => actions.addCharacter(project.id, true)}
          >
            ＋
          </button>
        </div>
        <p className="hint">点选打开完整人设圣经。右侧大纲模式仍可快速挂「本场出场」。</p>
        <div className="panel__scroll">
          {project.characters.length === 0 && (
            <div className="tree-empty">
              还没有 OC。
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => actions.addCharacter(project.id, true)}
                >
                  新建第一份档案
                </button>
              </div>
            </div>
          )}
          {project.characters.map((c) => {
            const active = current?.id === c.id
            const pct = characterCompleteness(c)
            return (
              <button
                key={c.id}
                type="button"
                className={`roster-card${active ? ' is-active' : ''}`}
                onClick={() => actions.selectArchiveCharacter(c.id)}
              >
                <div className="roster-card__top">
                  <strong>{c.name || '未命名'}</strong>
                  <span className="roster-card__pct">{pct}%</span>
                </div>
                <div className="roster-card__sub">
                  {[c.roleInStory, c.mbti, c.archetype].filter(Boolean).join(' · ') ||
                    c.blurb ||
                    '尚未填写侧写'}
                </div>
              </button>
            )
          })}
        </div>
        {current && (
          <div className="archive__roster-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => actions.duplicateCharacter(project.id, current.id)}
            >
              复制档案
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => {
                if (confirm(`删除「${current.name}」的完整档案？大纲中的出场引用也会移除。`)) {
                  actions.removeCharacter(project.id, current.id)
                }
              }}
            >
              删除
            </button>
          </div>
        )}
      </aside>

      <div className="archive__main">
        {current ? (
          <CharacterDossier projectId={project.id} character={current} />
        ) : (
          <div className="editor__empty">新建一份 OC 档案，开始写人设圣经。</div>
        )}
      </div>
    </div>
  )
}
