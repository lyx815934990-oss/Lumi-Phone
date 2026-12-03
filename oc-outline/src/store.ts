import { useSyncExternalStore } from 'react'
import type { AppData, Character, NodeStatus, OutlineNode, Project } from './types'
import {
  createEmptyNode,
  duplicateNode,
  indentNode,
  insertChild,
  moveSibling,
  outdentNode,
  removeNode,
  updateNode,
} from './lib/outline'
import { downloadText, loadAppData, saveAppData } from './lib/persist'
import { projectToMarkdown } from './lib/exportMd'
import { createEmptyCharacter, normalizeCharacter } from './lib/character'
import { uid } from './lib/id'

export type WorkspacePane = 'outline' | 'archive'

type View =
  | { kind: 'lobby' }
  | {
      kind: 'workspace'
      projectId: string
      selectedId: string | null
      pane: WorkspacePane
      archiveCharId: string | null
    }

type State = {
  data: AppData
  view: View
  saveFlash: boolean
}

let state: State = {
  data: loadAppData(),
  view: { kind: 'lobby' },
  saveFlash: false,
}

const listeners = new Set<() => void>()
let saveTimer: ReturnType<typeof setTimeout> | null = null
let flashTimer: ReturnType<typeof setTimeout> | null = null

function emit() {
  listeners.forEach((l) => l())
}

function setState(partial: Partial<State> | ((s: State) => State), persist = false) {
  state = typeof partial === 'function' ? partial(state) : { ...state, ...partial }
  emit()
  if (persist) scheduleSave()
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveAppData(state.data)
    setState({ saveFlash: true })
    if (flashTimer) clearTimeout(flashTimer)
    flashTimer = setTimeout(() => setState({ saveFlash: false }), 1200)
  }, 280)
}

function withProject(projectId: string, fn: (p: Project) => Project) {
  setState((s) => {
    const projects = s.data.projects.map((p) => {
      if (p.id !== projectId) return p
      return { ...fn(p), updatedAt: Date.now() }
    })
    return { ...s, data: { ...s.data, projects } }
  }, true)
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSnapshot() {
  return state
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export const actions = {
  openLobby() {
    setState({ view: { kind: 'lobby' } })
  },

  openProject(projectId: string) {
    const p = state.data.projects.find((x) => x.id === projectId)
    const first = p?.tree[0]?.id ?? null
    setState({
      view: {
        kind: 'workspace',
        projectId,
        selectedId: first,
        pane: 'outline',
        archiveCharId: p?.characters[0]?.id ?? null,
      },
    })
  },

  selectNode(id: string | null) {
    if (state.view.kind !== 'workspace') return
    setState({ view: { ...state.view, selectedId: id } })
  },

  setPane(pane: WorkspacePane) {
    if (state.view.kind !== 'workspace') return
    setState({ view: { ...state.view, pane } })
  },

  openArchive(characterId?: string | null) {
    const view = state.view
    if (view.kind !== 'workspace') return
    const p = state.data.projects.find((x) => x.id === view.projectId)
    const id = characterId ?? view.archiveCharId ?? p?.characters[0]?.id ?? null
    setState({
      view: { ...view, pane: 'archive', archiveCharId: id },
    })
  },

  selectArchiveCharacter(characterId: string | null) {
    const view = state.view
    if (view.kind !== 'workspace') return
    setState({ view: { ...view, archiveCharId: characterId, pane: 'archive' } })
  },

  createProject(title: string) {
    const now = Date.now()
    const project: Project = {
      id: uid('proj'),
      title: title.trim() || '未命名项目',
      summary: '',
      createdAt: now,
      updatedAt: now,
      characters: [],
      tree: [createEmptyNode('第一弧')],
    }
    setState(
      (s) => ({
        ...s,
        data: { ...s.data, projects: [project, ...s.data.projects] },
        view: {
          kind: 'workspace',
          projectId: project.id,
          selectedId: project.tree[0].id,
          pane: 'outline',
          archiveCharId: null,
        },
      }),
      true,
    )
  },

  renameProject(projectId: string, title: string, summary: string) {
    withProject(projectId, (p) => ({ ...p, title: title.trim() || p.title, summary }))
  },

  deleteProject(projectId: string) {
    setState((s) => {
      const projects = s.data.projects.filter((p) => p.id !== projectId)
      const view =
        s.view.kind === 'workspace' && s.view.projectId === projectId
          ? ({ kind: 'lobby' } as View)
          : s.view
      return { ...s, data: { ...s.data, projects }, view }
    }, true)
  },

  duplicateProject(projectId: string) {
    const src = state.data.projects.find((p) => p.id === projectId)
    if (!src) return
    const now = Date.now()
    const copy: Project = {
      ...structuredClone(src),
      id: uid('proj'),
      title: `${src.title}（副本）`,
      createdAt: now,
      updatedAt: now,
    }
    // re-id tree & characters lightly via structured clone is ok for duplicate project
    setState(
      (s) => ({
        ...s,
        data: { ...s.data, projects: [copy, ...s.data.projects] },
      }),
      true,
    )
  },

  patchNode(projectId: string, nodeId: string, patch: Partial<OutlineNode>) {
    withProject(projectId, (p) => ({
      ...p,
      tree: updateNode(p.tree, nodeId, patch),
    }))
  },

  setNodeStatus(projectId: string, nodeId: string, status: NodeStatus) {
    actions.patchNode(projectId, nodeId, { status })
  },

  addSibling(projectId: string, nodeId: string) {
    const p = state.data.projects.find((x) => x.id === projectId)
    if (!p) return
    // find parent
    const findParent = (
      nodes: OutlineNode[],
      id: string,
      parent: OutlineNode | null,
    ): OutlineNode | null | undefined => {
      for (const n of nodes) {
        if (n.id === id) return parent
        const r = findParent(n.children, id, n)
        if (r !== undefined) return r
      }
      return undefined
    }
    const parent = findParent(p.tree, nodeId, null)
    if (parent === undefined) return
    const child = createEmptyNode('新节点')
    withProject(projectId, (proj) => ({
      ...proj,
      tree: insertChild(proj.tree, parent ? parent.id : null, child, nodeId),
    }))
    if (state.view.kind === 'workspace') {
      setState({ view: { ...state.view, projectId, selectedId: child.id, pane: 'outline' } })
    }
  },

  addChild(projectId: string, nodeId: string | null) {
    const child = createEmptyNode(nodeId ? '新场景' : '新卷/弧')
    withProject(projectId, (p) => ({
      ...p,
      tree: insertChild(p.tree, nodeId, child),
    }))
    if (state.view.kind === 'workspace') {
      setState({ view: { ...state.view, projectId, selectedId: child.id, pane: 'outline' } })
    }
  },

  deleteNode(projectId: string, nodeId: string) {
    withProject(projectId, (p) => ({
      ...p,
      tree: removeNode(p.tree, nodeId),
    }))
    if (state.view.kind === 'workspace' && state.view.selectedId === nodeId) {
      const p = state.data.projects.find((x) => x.id === projectId)
      if (state.view.kind === 'workspace') {
        setState({
          view: {
            ...state.view,
            selectedId: firstNodeId(p?.tree ?? []),
          },
        })
      }
    }
  },

  duplicateNode(projectId: string, nodeId: string) {
    withProject(projectId, (p) => ({
      ...p,
      tree: duplicateNode(p.tree, nodeId),
    }))
  },

  moveNode(projectId: string, nodeId: string, dir: -1 | 1) {
    withProject(projectId, (p) => ({
      ...p,
      tree: moveSibling(p.tree, nodeId, dir),
    }))
  },

  indent(projectId: string, nodeId: string) {
    withProject(projectId, (p) => ({
      ...p,
      tree: indentNode(p.tree, nodeId),
    }))
  },

  outdent(projectId: string, nodeId: string) {
    withProject(projectId, (p) => ({
      ...p,
      tree: outdentNode(p.tree, nodeId),
    }))
  },

  upsertCharacter(projectId: string, character: Character) {
    const next = normalizeCharacter({ ...character, updatedAt: Date.now() })
    withProject(projectId, (p) => {
      const i = p.characters.findIndex((c) => c.id === next.id)
      const characters =
        i >= 0
          ? p.characters.map((c) => (c.id === next.id ? next : c))
          : [...p.characters, next]
      return { ...p, characters }
    })
  },

  patchCharacter(projectId: string, characterId: string, patch: Partial<Character>) {
    withProject(projectId, (p) => ({
      ...p,
      characters: p.characters.map((c) =>
        c.id === characterId
          ? normalizeCharacter({ ...c, ...patch, updatedAt: Date.now() })
          : c,
      ),
    }))
  },

  addCharacter(projectId: string, openArchive = false) {
    const c = createEmptyCharacter('新角色')
    actions.upsertCharacter(projectId, c)
    if (state.view.kind === 'workspace' && state.view.projectId === projectId) {
      setState({
        view: {
          ...state.view,
          archiveCharId: c.id,
          pane: openArchive ? 'archive' : state.view.pane,
        },
      })
    }
    return c.id
  },

  removeCharacter(projectId: string, characterId: string) {
    withProject(projectId, (p) => ({
      ...p,
      characters: p.characters.filter((c) => c.id !== characterId),
      tree: stripCharacter(p.tree, characterId),
    }))
    if (state.view.kind === 'workspace' && state.view.archiveCharId === characterId) {
      const p = state.data.projects.find((x) => x.id === projectId)
      setState({
        view: {
          ...state.view,
          archiveCharId: p?.characters[0]?.id ?? null,
        },
      })
    }
  },

  duplicateCharacter(projectId: string, characterId: string) {
    const p = state.data.projects.find((x) => x.id === projectId)
    const src = p?.characters.find((c) => c.id === characterId)
    if (!src) return
    const copy = normalizeCharacter({
      ...structuredClone(src),
      id: uid('ch'),
      name: `${src.name}（副本）`,
      updatedAt: Date.now(),
    })
    actions.upsertCharacter(projectId, copy)
    actions.selectArchiveCharacter(copy.id)
  },

  toggleCharacterOnNode(projectId: string, nodeId: string, characterId: string) {
    withProject(projectId, (p) => ({
      ...p,
      tree: updateNodeDeep(p.tree, nodeId, (n) => {
        const has = n.characterIds.includes(characterId)
        return {
          ...n,
          characterIds: has
            ? n.characterIds.filter((id) => id !== characterId)
            : [...n.characterIds, characterId],
        }
      }),
    }))
  },

  exportJson(projectId: string) {
    const p = state.data.projects.find((x) => x.id === projectId)
    if (!p) return
    downloadText(
      `${safeName(p.title)}.zhizhang.json`,
      JSON.stringify(p, null, 2),
      'application/json',
    )
  },

  exportMarkdown(projectId: string) {
    const p = state.data.projects.find((x) => x.id === projectId)
    if (!p) return
    downloadText(`${safeName(p.title)}.md`, projectToMarkdown(p), 'text/markdown')
  },

  exportAllJson() {
    downloadText(
      `织章-全部备份-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state.data, null, 2),
      'application/json',
    )
  },

  importJsonText(text: string) {
    const parsed = JSON.parse(text) as AppData | Project
    if ('version' in parsed && parsed.version === 1 && Array.isArray(parsed.projects)) {
      setState({ data: parsed, view: { kind: 'lobby' } }, true)
      return
    }
    if ('tree' in parsed && 'characters' in parsed && parsed.id) {
      const project = { ...parsed, updatedAt: Date.now() } as Project
      setState(
        (s) => ({
          ...s,
          data: {
            ...s.data,
            projects: [project, ...s.data.projects.filter((p) => p.id !== project.id)],
          },
          view: {
            kind: 'workspace',
            projectId: project.id,
            selectedId: project.tree[0]?.id ?? null,
            pane: 'outline',
            archiveCharId: project.characters[0]?.id ?? null,
          },
        }),
        true,
      )
      return
    }
    throw new Error('无法识别的 JSON 格式')
  },
}

function stripCharacter(nodes: OutlineNode[], characterId: string): OutlineNode[] {
  return nodes.map((n) => ({
    ...n,
    characterIds: n.characterIds.filter((id) => id !== characterId),
    children: stripCharacter(n.children, characterId),
  }))
}

function updateNodeDeep(
  nodes: OutlineNode[],
  id: string,
  fn: (n: OutlineNode) => OutlineNode,
): OutlineNode[] {
  return nodes.map((n) => {
    if (n.id === id) return fn(n)
    return { ...n, children: updateNodeDeep(n.children, id, fn) }
  })
}

function safeName(title: string) {
  return title.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 48) || '织章项目'
}

function firstNodeId(nodes: OutlineNode[]): string | null {
  return nodes[0]?.id ?? null
}
