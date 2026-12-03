import type { OutlineNode } from '../types'
import { uid } from './id'

export function createEmptyNode(title = '未命名节点'): OutlineNode {
  return {
    id: uid('node'),
    title,
    status: 'draft',
    goal: '',
    conflict: '',
    outcome: '',
    bodyMd: '',
    characterIds: [],
    children: [],
  }
}

export function findNode(
  nodes: OutlineNode[],
  id: string,
): { node: OutlineNode; parent: OutlineNode | null; index: number; siblings: OutlineNode[] } | null {
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]
    if (n.id === id) return { node: n, parent: null, index: i, siblings: nodes }
    const hit = findNode(n.children, id)
    if (hit) {
      if (hit.parent === null) {
        return { node: hit.node, parent: n, index: hit.index, siblings: n.children }
      }
      return hit
    }
  }
  return null
}

export function mapTree(
  nodes: OutlineNode[],
  mapper: (n: OutlineNode) => OutlineNode,
): OutlineNode[] {
  return nodes.map((n) => {
    const next = mapper(n)
    return { ...next, children: mapTree(next.children, mapper) }
  })
}

export function updateNode(
  nodes: OutlineNode[],
  id: string,
  patch: Partial<OutlineNode>,
): OutlineNode[] {
  return nodes.map((n) => {
    if (n.id === id) return { ...n, ...patch, children: n.children }
    return { ...n, children: updateNode(n.children, id, patch) }
  })
}

export function removeNode(nodes: OutlineNode[], id: string): OutlineNode[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => ({ ...n, children: removeNode(n.children, id) }))
}

export function insertChild(
  nodes: OutlineNode[],
  parentId: string | null,
  child: OutlineNode,
  afterId?: string | null,
): OutlineNode[] {
  if (parentId === null) {
    if (!afterId) return [...nodes, child]
    const i = nodes.findIndex((n) => n.id === afterId)
    if (i < 0) return [...nodes, child]
    const next = [...nodes]
    next.splice(i + 1, 0, child)
    return next
  }
  return nodes.map((n) => {
    if (n.id === parentId) {
      const kids = [...n.children]
      if (!afterId) kids.push(child)
      else {
        const i = kids.findIndex((k) => k.id === afterId)
        if (i < 0) kids.push(child)
        else kids.splice(i + 1, 0, child)
      }
      return { ...n, children: kids }
    }
    return { ...n, children: insertChild(n.children, parentId, child, afterId) }
  })
}

export function moveSibling(nodes: OutlineNode[], id: string, dir: -1 | 1): OutlineNode[] {
  const hit = findNode(nodes, id)
  if (!hit) return nodes
  const { index, siblings, parent } = hit
  const j = index + dir
  if (j < 0 || j >= siblings.length) return nodes
  const nextSiblings = [...siblings]
  ;[nextSiblings[index], nextSiblings[j]] = [nextSiblings[j], nextSiblings[index]]
  if (!parent) return nextSiblings
  return updateNode(nodes, parent.id, { children: nextSiblings })
}

/** Indent: become last child of previous sibling */
export function indentNode(nodes: OutlineNode[], id: string): OutlineNode[] {
  const hit = findNode(nodes, id)
  if (!hit || hit.index === 0) return nodes
  const { index, siblings, parent } = hit
  const prev = siblings[index - 1]
  const moving = siblings[index]
  const nextSiblings = siblings.filter((_, i) => i !== index)
  const newPrev = { ...prev, children: [...prev.children, moving] }
  const replaced = nextSiblings.map((s) => (s.id === prev.id ? newPrev : s))
  if (!parent) return replaced
  return updateNode(nodes, parent.id, { children: replaced })
}

/** Outdent: become next sibling of parent */
export function outdentNode(nodes: OutlineNode[], id: string): OutlineNode[] {
  const hit = findNode(nodes, id)
  if (!hit || !hit.parent) return nodes
  const parentHit = findNode(nodes, hit.parent.id)
  if (!parentHit) return nodes
  const moving = hit.node
  const parentWithout = {
    ...hit.parent,
    children: hit.parent.children.filter((c) => c.id !== id),
  }
  const grand = parentHit.parent
  const uncleSiblings = [...parentHit.siblings]
  const pIndex = parentHit.index
  uncleSiblings[pIndex] = parentWithout
  uncleSiblings.splice(pIndex + 1, 0, moving)
  if (!grand) return uncleSiblings
  return updateNode(nodes, grand.id, { children: uncleSiblings })
}

export function countNodes(nodes: OutlineNode[]): number {
  return nodes.reduce((sum, n) => sum + 1 + countNodes(n.children), 0)
}

export function cloneNode(node: OutlineNode): OutlineNode {
  return {
    ...node,
    id: uid('node'),
    title: `${node.title}（副本）`,
    children: node.children.map(cloneNode),
  }
}

export function duplicateNode(nodes: OutlineNode[], id: string): OutlineNode[] {
  const hit = findNode(nodes, id)
  if (!hit) return nodes
  const copy = cloneNode(hit.node)
  if (!hit.parent) {
    const next = [...hit.siblings]
    next.splice(hit.index + 1, 0, copy)
    return next
  }
  const kids = [...hit.siblings]
  kids.splice(hit.index + 1, 0, copy)
  return updateNode(nodes, hit.parent.id, { children: kids })
}
