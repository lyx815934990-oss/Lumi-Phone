/** 圣诞手写信专用控制台日志 */

export type ChristmasLogType = 'info' | 'ai' | 'error'

export type ChristmasConsoleLog = {
  id: string
  timestamp: number
  type: ChristmasLogType
  content: string
}

const MAX_LOGS = 400
const listeners = new Set<() => void>()
let logs: ChristmasConsoleLog[] = []

function emit() {
  listeners.forEach((l) => {
    try {
      l()
    } catch {
      /* ignore */
    }
  })
}

export function getChristmasConsoleLogs(): ChristmasConsoleLog[] {
  return logs
}

export function clearChristmasConsoleLogs() {
  logs = []
  emit()
}

export function logChristmasConsole(type: ChristmasLogType, content: string) {
  const ts = Date.now()
  const line = String(content ?? '').trim()
  if (!line) return
  const row: ChristmasConsoleLog = {
    id: `xmas-log-${ts}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: ts,
    type,
    content: line.length > 4000 ? `${line.slice(0, 4000)}…` : line,
  }
  logs = logs.length >= MAX_LOGS ? [...logs.slice(logs.length - (MAX_LOGS - 1)), row] : [...logs, row]
  emit()
}

export function subscribeChristmasConsoleLogs(cb: () => void): () => void {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function formatChristmasConsoleTs(ts: number): string {
  const d = new Date(ts)
  const pad2 = (n: number) => String(n).padStart(2, '0')
  const pad3 = (n: number) => String(n).padStart(3, '0')
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${pad3(d.getMilliseconds())}`
}
