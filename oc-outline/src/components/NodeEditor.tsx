import type { OutlineNode, Project } from '../types'
import { STATUS_LABEL, type NodeStatus } from '../types'
import { actions } from '../store'
import { findNode } from '../lib/outline'

export function NodeEditor({
  project,
  selectedId,
}: {
  project: Project
  selectedId: string | null
}) {
  const hit = selectedId ? findNode(project.tree, selectedId) : null
  const node = hit?.node ?? null

  if (!node) {
    return (
      <main className="editor editor__empty">
        <div>从左侧选择一个节点，开始写这一场。</div>
      </main>
    )
  }

  const patch = (p: Partial<OutlineNode>) => actions.patchNode(project.id, node.id, p)

  return (
    <main className="editor">
      <div className="field editor__title">
        <label className="sr-only" htmlFor="node-title">
          标题
        </label>
        <input
          id="node-title"
          value={node.title}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="节点标题"
        />
      </div>

      <div className="editor__toolbar">
        <select
          aria-label="状态"
          value={node.status}
          onChange={(e) => actions.setNodeStatus(project.id, node.id, e.target.value as NodeStatus)}
          style={{
            borderRadius: 999,
            border: '1px solid var(--line)',
            padding: '6px 12px',
            background: 'rgba(255,253,248,.9)',
          }}
        >
          {(Object.keys(STATUS_LABEL) as NodeStatus[]).map((k) => (
            <option key={k} value={k}>
              {STATUS_LABEL[k]}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.moveNode(project.id, node.id, -1)}>
          上移
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.moveNode(project.id, node.id, 1)}>
          下移
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.indent(project.id, node.id)}>
          降为子级
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.outdent(project.id, node.id)}>
          升为同级
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => actions.duplicateNode(project.id, node.id)}>
          复制
        </button>
        <button
          type="button"
          className="btn btn--danger btn--sm"
          onClick={() => {
            if (confirm('删除此节点及其全部子节点？')) actions.deleteNode(project.id, node.id)
          }}
        >
          删除
        </button>
      </div>

      <div className="tri-grid">
        <div className="field">
          <label htmlFor="goal">目标</label>
          <textarea
            id="goal"
            value={node.goal}
            onChange={(e) => patch({ goal: e.target.value })}
            placeholder="这一场要完成什么"
          />
        </div>
        <div className="field">
          <label htmlFor="conflict">冲突</label>
          <textarea
            id="conflict"
            value={node.conflict}
            onChange={(e) => patch({ conflict: e.target.value })}
            placeholder="障碍、张力、误会…"
          />
        </div>
        <div className="field">
          <label htmlFor="outcome">结果 / 钩子</label>
          <textarea
            id="outcome"
            value={node.outcome}
            onChange={(e) => patch({ outcome: e.target.value })}
            placeholder="收束与下一场的钩子"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="body">大纲正文</label>
        <textarea
          id="body"
          className="body"
          value={node.bodyMd}
          onChange={(e) => patch({ bodyMd: e.target.value })}
          placeholder="自由书写场景提纲，支持 Markdown 纯文本…"
        />
      </div>
    </main>
  )
}
