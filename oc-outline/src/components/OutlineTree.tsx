import { useState } from 'react'
import type { OutlineNode } from '../types'
import { actions } from '../store'

function TreeRow({
  node,
  depth,
  selectedId,
  projectId,
}: {
  node: OutlineNode
  depth: number
  selectedId: string | null
  projectId: string
}) {
  const [open, setOpen] = useState(true)
  const hasKids = node.children.length > 0
  const active = selectedId === node.id

  return (
    <div>
      <button
        type="button"
        className={`tree-item${active ? ' is-active' : ''}`}
        style={{ ['--depth' as string]: depth }}
        onClick={() => actions.selectNode(node.id)}
      >
        <span
          className="tree-item__twist"
          onClick={(e) => {
            if (!hasKids) return
            e.stopPropagation()
            setOpen((v) => !v)
          }}
          aria-hidden
        >
          {hasKids ? (open ? '▾' : '▸') : '·'}
        </span>
        <span className="tree-item__title">{node.title || '未命名'}</span>
        <span className="tree-item__status" data-s={node.status} title={node.status} />
      </button>
      {open &&
        node.children.map((child) => (
          <TreeRow
            key={child.id}
            node={child}
            depth={depth + 1}
            selectedId={selectedId}
            projectId={projectId}
          />
        ))}
    </div>
  )
}

export function OutlineTree({
  projectId,
  tree,
  selectedId,
}: {
  projectId: string
  tree: OutlineNode[]
  selectedId: string | null
}) {
  return (
    <aside className="panel panel--tree">
      <div className="panel__head">
        <h2>章节大纲</h2>
        <div className="panel__tools">
          <button
            type="button"
            className="btn btn--icon"
            title="添加根节点"
            onClick={() => actions.addChild(projectId, null)}
          >
            ＋
          </button>
          <button
            type="button"
            className="btn btn--icon"
            title="添加同级"
            disabled={!selectedId}
            onClick={() => selectedId && actions.addSibling(projectId, selectedId)}
          >
            同
          </button>
          <button
            type="button"
            className="btn btn--icon"
            title="添加子节点"
            disabled={!selectedId}
            onClick={() => selectedId && actions.addChild(projectId, selectedId)}
          >
            子
          </button>
        </div>
      </div>
      <p className="hint">建议结构：弧 / 卷 → 章 → 场景。选中后可用右侧工具调整层级。</p>
      <div className="panel__scroll">
        {tree.length === 0 ? (
          <div className="tree-empty">
            还没有节点。
            <div style={{ marginTop: 10 }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => actions.addChild(projectId, null)}>
                添加第一弧
              </button>
            </div>
          </div>
        ) : (
          tree.map((n) => (
            <TreeRow
              key={n.id}
              node={n}
              depth={0}
              selectedId={selectedId}
              projectId={projectId}
            />
          ))
        )}
      </div>
    </aside>
  )
}
