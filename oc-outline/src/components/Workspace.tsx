import { useState } from 'react'
import type { Project } from '../types'
import type { WorkspacePane } from '../store'
import { actions } from '../store'
import { OutlineTree } from './OutlineTree'
import { NodeEditor } from './NodeEditor'
import { CharacterPanel } from './CharacterPanel'
import { CharacterArchive } from './CharacterArchive'

export function Workspace({
  project,
  selectedId,
  pane,
  archiveCharId,
  saveFlash,
}: {
  project: Project
  selectedId: string | null
  pane: WorkspacePane
  archiveCharId: string | null
  saveFlash: boolean
}) {
  const [metaOpen, setMetaOpen] = useState(false)
  const [title, setTitle] = useState(project.title)
  const [summary, setSummary] = useState(project.summary)

  return (
    <div className="workspace">
      <header className="topbar">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.openLobby()}>
          ← 项目
        </button>
        <span className="topbar__brand">织章</span>
        <button
          type="button"
          className="topbar__title"
          title="编辑项目信息"
          onClick={() => {
            setTitle(project.title)
            setSummary(project.summary)
            setMetaOpen(true)
          }}
        >
          {project.title}
        </button>

        <div className="topbar__seg" role="tablist" aria-label="写作模式">
          <button
            type="button"
            role="tab"
            aria-selected={pane === 'outline'}
            className={`topbar__seg-btn${pane === 'outline' ? ' is-active' : ''}`}
            onClick={() => actions.setPane('outline')}
          >
            章节大纲
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pane === 'archive'}
            className={`topbar__seg-btn${pane === 'archive' ? ' is-active' : ''}`}
            onClick={() => actions.openArchive()}
          >
            OC档案
          </button>
        </div>

        <span className={`save-pill${saveFlash ? ' is-on' : ''}`}>已保存</span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.exportMarkdown(project.id)}>
          导出 MD
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.exportJson(project.id)}>
          导出 JSON
        </button>
      </header>

      {pane === 'outline' ? (
        <div className="workspace__body">
          <OutlineTree projectId={project.id} tree={project.tree} selectedId={selectedId} />
          <NodeEditor project={project} selectedId={selectedId} />
          <CharacterPanel project={project} selectedId={selectedId} />
        </div>
      ) : (
        <CharacterArchive project={project} archiveCharId={archiveCharId} />
      )}

      {metaOpen && (
        <div className="modal-backdrop" onClick={() => setMetaOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3>项目信息</h3>
            <p>标题与简介只用于写作台展示与导出，不连接任何外部系统。</p>
            <div className="field">
              <label htmlFor="proj-title">标题</label>
              <input id="proj-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="proj-summary">简介</label>
              <textarea
                id="proj-summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={4}
              />
            </div>
            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setMetaOpen(false)}>
                取消
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  actions.renameProject(project.id, title, summary)
                  setMetaOpen(false)
                }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
