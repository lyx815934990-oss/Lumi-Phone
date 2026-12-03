import { useRef, useState } from 'react'
import type { Project } from '../types'
import { actions } from '../store'
import { countNodes } from '../lib/outline'
import { BrandMark } from './BrandMark'

function formatDate(ts: number) {
  return new Date(ts).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function Lobby({ projects }: { projects: Project[] }) {
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="lobby">
      <div className="lobby__aurora" />
      <div className="lobby__inner">
        <header className="lobby__hero">
          <BrandMark />
          <h1 className="lobby__title">把故事织成可写的大纲</h1>
          <p className="lobby__lead">
            以章节树为主轴：卷、章、场景层层展开。角色只作出场引用——本地保存，纯写作，不依赖任何外部系统。
          </p>
          <div className="lobby__actions">
            <button type="button" className="btn btn--primary" onClick={() => setCreating(true)}>
              新建项目
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => fileRef.current?.click()}
            >
              导入 JSON
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => actions.exportAllJson()}>
              备份全部
            </button>
            <input
              ref={fileRef}
              className="sr-only"
              type="file"
              accept="application/json,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                try {
                  actions.importJsonText(await file.text())
                } catch (err) {
                  alert(err instanceof Error ? err.message : '导入失败')
                }
              }}
            />
          </div>
        </header>

        <section className="lobby__grid" aria-label="项目列表">
          {projects.map((p) => (
            <article key={p.id} className="project-card">
              <button type="button" style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%' }} onClick={() => actions.openProject(p.id)}>
                <div className="project-card__eyebrow">Outline Project</div>
                <h2 className="project-card__title">{p.title}</h2>
                <p className="project-card__summary">{p.summary || '尚无简介，点进写作台开始搭树。'}</p>
                <div className="project-card__meta">
                  <span>{countNodes(p.tree)} 个节点 · {p.characters.length} 角色</span>
                  <span>{formatDate(p.updatedAt)}</span>
                </div>
              </button>
              <div className="project-card__footer">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.openProject(p.id)}>
                  打开
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.duplicateProject(p.id)}>
                  复制
                </button>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => {
                    if (confirm(`删除「${p.title}」？此操作不可撤销。`)) actions.deleteProject(p.id)
                  }}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>

      {creating && (
        <div className="modal-backdrop" role="presentation" onClick={() => setCreating(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-project-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="new-project-title">新建写作项目</h3>
            <p>先起一个名字。之后可在写作台随时改标题与简介。</p>
            <div className="field">
              <label htmlFor="new-title">项目标题</label>
              <input
                id="new-title"
                autoFocus
                value={title}
                placeholder="例如：恋综第一季"
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    actions.createProject(title)
                    setCreating(false)
                    setTitle('')
                  }
                }}
              />
            </div>
            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setCreating(false)}>
                取消
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  actions.createProject(title)
                  setCreating(false)
                  setTitle('')
                }}
              >
                开始织章
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
