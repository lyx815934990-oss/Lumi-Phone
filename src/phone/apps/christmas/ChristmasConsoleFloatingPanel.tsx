/**
 * 圣诞手写信控制台：查看 AI 请求/空返回等诊断信息
 */

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  clearChristmasConsoleLogs,
  formatChristmasConsoleTs,
  getChristmasConsoleLogs,
  subscribeChristmasConsoleLogs,
  type ChristmasLogType,
} from './christmasConsoleLogger'

function useLogs() {
  return useSyncExternalStore(subscribeChristmasConsoleLogs, getChristmasConsoleLogs, getChristmasConsoleLogs)
}

function typeLabel(t: ChristmasLogType): string {
  if (t === 'ai') return 'AI'
  if (t === 'error') return '错误'
  return '信息'
}

function typeColor(t: ChristmasLogType): string {
  if (t === 'error') return '#f0a0a0'
  if (t === 'ai') return '#e8d5a3'
  return '#a8c0b0'
}

export function ChristmasConsoleFloatingPanel(props: {
  open: boolean
  onClose: () => void
}) {
  const { open, onClose } = props
  const logs = useLogs()
  const listRef = useRef<HTMLDivElement>(null)
  const [autoScroll, setAutoScroll] = useState(true)

  useEffect(() => {
    if (!open || !autoScroll) return
    const el = listRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [logs.length, open, autoScroll])

  if (!open) return null

  return (
    <div
      className="absolute inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[40] flex max-h-[42%] flex-col overflow-hidden rounded-[14px] border border-[#c9a227]/35"
      style={{
        background: 'rgba(8, 22, 16, 0.96)',
        boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
      }}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-[#c9a227]/20 px-3 py-2">
        <p className="flex-1 text-[12px] tracking-[0.16em] text-[#e8d5a3]">手写信控制台</p>
        <label className="flex items-center gap-1 text-[10px] text-[#9aaa90]/75">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => setAutoScroll(e.target.checked)}
            className="accent-[#c9a227]"
          />
          跟随
        </label>
        <button
          type="button"
          onClick={() => clearChristmasConsoleLogs()}
          className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] text-[#d4c49a]/80"
        >
          清空
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] text-[#d4c49a]/80"
        >
          关闭
        </button>
      </div>
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-2 font-mono text-[11px] leading-relaxed">
        {logs.length === 0 ? (
          <p className="text-[#6a8a74]/70">暂无日志。生成手写信时会写入请求与返回摘要。</p>
        ) : (
          logs.map((row) => (
            <div key={row.id} className="mb-2 border-b border-white/5 pb-2 last:border-0">
              <div className="mb-0.5 flex gap-2 text-[10px]">
                <span className="tabular-nums text-[#6a8a74]/80">{formatChristmasConsoleTs(row.timestamp)}</span>
                <span style={{ color: typeColor(row.type) }}>[{typeLabel(row.type)}]</span>
              </div>
              <pre className="whitespace-pre-wrap break-words text-[#d4e0d8]/90">{row.content}</pre>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
