import type { Character, Project } from '../types'
import { actions } from '../store'
import { findNode } from '../lib/outline'
import { characterCompleteness } from '../lib/character'

export function CharacterPanel({
  project,
  selectedId,
}: {
  project: Project
  selectedId: string | null
}) {
  const node = selectedId ? findNode(project.tree, selectedId)?.node : null
  const onIds = new Set(node?.characterIds ?? [])

  return (
    <aside className="panel panel--chars">
      <div className="panel__head">
        <h2>出场 · OC</h2>
        <div className="panel__tools">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            title="打开完整档案"
            onClick={() => actions.openArchive()}
          >
            档案
          </button>
          <button
            type="button"
            className="btn btn--icon"
            title="新建并打开档案"
            onClick={() => actions.addCharacter(project.id, true)}
          >
            ＋
          </button>
        </div>
      </div>
      <p className="hint">
        {node
          ? `挂到「${node.title || '当前节点'}」。点名字打开完整档案。`
          : '选中大纲节点后可勾选出场；完整人设请开「OC档案」。'}
      </p>
      <div className="panel__scroll">
        {project.characters.length === 0 && (
          <div className="tree-empty">还没有角色。点 ＋ 新建档案。</div>
        )}
        {project.characters.map((c) => (
          <CharacterCard
            key={c.id}
            character={c}
            projectId={project.id}
            selectedOnNode={onIds.has(c.id)}
            canToggle={Boolean(node)}
            onToggle={() => node && actions.toggleCharacterOnNode(project.id, node.id, c.id)}
          />
        ))}
      </div>
    </aside>
  )
}

function CharacterCard({
  character,
  projectId,
  selectedOnNode,
  canToggle,
  onToggle,
}: {
  character: Character
  projectId: string
  selectedOnNode: boolean
  canToggle: boolean
  onToggle: () => void
}) {
  const pct = characterCompleteness(character)

  return (
    <div className={`char-card${selectedOnNode ? ' is-on-node' : ''}`}>
      <button
        type="button"
        className="char-card__open"
        onClick={() => actions.selectArchiveCharacter(character.id)}
      >
        <span className="char-card__name-text">{character.name || '未命名'}</span>
        <span className="char-card__pct">{pct}%</span>
      </button>
      <p className="char-card__one-liner">
        {character.blurb || character.archetype || '尚未填写一句话人设'}
      </p>
      {(character.tags.length > 0 || character.mbti || character.roleInStory) && (
        <div>
          {character.roleInStory && <span className="tag-chip">{character.roleInStory}</span>}
          {character.mbti && <span className="tag-chip tag-chip--n">{character.mbti}</span>}
          {character.tags.slice(0, 4).map((t) => (
            <span key={t} className="tag-chip">
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="char-card__row">
        <button type="button" className="btn btn--ghost btn--sm" disabled={!canToggle} onClick={onToggle}>
          {selectedOnNode ? '取消出场' : '本场出场'}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => actions.selectArchiveCharacter(character.id)}
        >
          开档案
        </button>
        <button
          type="button"
          className="btn btn--danger btn--sm"
          onClick={() => {
            if (confirm(`删除角色「${character.name}」？`)) {
              actions.removeCharacter(projectId, character.id)
            }
          }}
        >
          删
        </button>
      </div>
    </div>
  )
}
