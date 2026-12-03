import { Lobby } from './components/Lobby'
import { Workspace } from './components/Workspace'
import { useStore } from './store'

export default function App() {
  const { data, view, saveFlash } = useStore()

  if (view.kind === 'lobby') {
    return (
      <div className="app-shell">
        <Lobby projects={data.projects} />
      </div>
    )
  }

  const project = data.projects.find((p) => p.id === view.projectId)
  if (!project) {
    return (
      <div className="app-shell">
        <Lobby projects={data.projects} />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Workspace
        project={project}
        selectedId={view.selectedId}
        pane={view.pane}
        archiveCharId={view.archiveCharId}
        saveFlash={saveFlash}
      />
    </div>
  )
}
