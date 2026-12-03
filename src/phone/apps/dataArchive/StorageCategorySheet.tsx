import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Loader2, Trash2, X } from 'lucide-react'
import { PLATINUM } from './constants'
import {
  deleteStorageCategoryItems,
  formatStorageBytes,
  listStorageCategoryItems,
  type StorageBrowseItem,
} from './storageCategoryBrowse'

type Props = {
  open: boolean
  segmentName: string
  onClose: () => void
  onDeleted?: () => void
}

export function StorageCategorySheet({ open, segmentName, onClose, onDeleted }: Props) {
  const [items, setItems] = useState<StorageBrowseItem[]>([])
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!segmentName) return
    setLoading(true)
    setError('')
    try {
      const list = await listStorageCategoryItems(segmentName)
      setItems(list)
      setSelected(new Set())
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [segmentName])

  useEffect(() => {
    if (!open) return
    void load()
  }, [open, load])

  const selectedBytes = useMemo(() => {
    let n = 0
    for (const it of items) {
      if (selected.has(it.key)) n += it.bytes
    }
    return n
  }, [items, selected])

  const allSelected = items.length > 0 && selected.size === items.length

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const toggleAll = () => {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(items.map((i) => i.key)))
  }

  const runDelete = async () => {
    if (!selected.size || busy) return
    const ok = window.confirm(
      `将删除已选 ${selected.size} 项（约 ${formatStorageBytes(selectedBytes)}）。\n\n` +
        `删除后相关字体/图片会从本机消失，若仍被外观或剧情引用，界面可能回退默认。\n\n继续？`,
    )
    if (!ok) return
    setBusy(true)
    setError('')
    try {
      const keys = [...selected]
      const result = await deleteStorageCategoryItems(keys)
      await load()
      onDeleted?.()
      window.alert(
        `已删除 ${result.removed} 项，约释放 ${formatStorageBytes(result.approxFreedBytes)}。`,
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败')
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[2200] flex items-end justify-center sm:items-center"
      style={{ background: 'rgba(28,28,30,0.4)', backdropFilter: 'blur(8px)' }}
      role="dialog"
      aria-modal
      aria-label={segmentName}
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-label="关闭" onClick={onClose} />
      <div
        className="relative z-[1] flex max-h-[86vh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-[22px] border shadow-xl sm:rounded-[22px]"
        style={{
          borderColor: PLATINUM.line,
          background: 'rgba(255,255,255,0.96)',
          paddingBottom: 'max(12px, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <div className="flex shrink-0 items-start gap-2 border-b px-4 pb-3 pt-4" style={{ borderColor: PLATINUM.line }}>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em]" style={{ color: PLATINUM.gold }}>
              分项清理
            </p>
            <h2 className="mt-0.5 truncate text-[16px] font-semibold" style={{ color: PLATINUM.ink }}>
              {segmentName}
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed" style={{ color: PLATINUM.ash }}>
              勾选大块资源后删除，可缩小导出 / 转换体积。不会动聊天正文与人设主数据。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border"
            style={{ borderColor: PLATINUM.line, color: PLATINUM.ink }}
            aria-label="关闭"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 px-4 py-2.5">
          <button
            type="button"
            onClick={toggleAll}
            disabled={!items.length || loading || busy}
            className="text-[12px] font-medium disabled:opacity-40"
            style={{ color: PLATINUM.gold }}
          >
            {allSelected ? '取消全选' : '全选'}
          </button>
          <span className="text-[11px] tabular-nums" style={{ color: PLATINUM.ash }}>
            {items.length} 项
            {selected.size > 0 ? ` · 已选 ${selected.size}（${formatStorageBytes(selectedBytes)}）` : ''}
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-2">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-[13px]" style={{ color: PLATINUM.ash }}>
              <Loader2 className="size-4 animate-spin" />
              正在扫描…
            </div>
          ) : error ? (
            <p className="px-2 py-10 text-center text-[13px]" style={{ color: '#B42318' }}>
              {error}
            </p>
          ) : items.length === 0 ? (
            <p className="px-2 py-10 text-center text-[13px]" style={{ color: PLATINUM.ash }}>
              这一类暂无条目
            </p>
          ) : (
            <ul className="space-y-1.5">
              {items.map((it) => {
                const on = selected.has(it.key)
                return (
                  <li key={it.key}>
                    <button
                      type="button"
                      onClick={() => toggle(it.key)}
                      disabled={busy}
                      className="flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50"
                      style={{
                        borderColor: on ? PLATINUM.gold : PLATINUM.line,
                        background: on ? 'rgba(197,168,128,0.12)' : 'rgba(255,255,255,0.55)',
                      }}
                    >
                      <span
                        className="flex size-5 shrink-0 items-center justify-center rounded-md border"
                        style={{
                          borderColor: on ? PLATINUM.gold : PLATINUM.line,
                          background: on ? PLATINUM.ink : 'transparent',
                          color: '#faf9f7',
                        }}
                        aria-hidden
                      >
                        {on ? <Check className="size-3" strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium" style={{ color: PLATINUM.ink }}>
                          {it.title}
                        </span>
                        {it.subtitle ? (
                          <span className="mt-0.5 block truncate text-[11px]" style={{ color: PLATINUM.ash }}>
                            {it.subtitle}
                          </span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-[12px] tabular-nums" style={{ color: PLATINUM.ash }}>
                        {formatStorageBytes(it.bytes)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="shrink-0 border-t px-4 pt-3" style={{ borderColor: PLATINUM.line }}>
          <button
            type="button"
            disabled={!selected.size || busy || loading}
            onClick={() => void runDelete()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-[14px] font-semibold text-white transition-opacity disabled:opacity-40"
            style={{ background: selected.size ? '#B42318' : PLATINUM.ink }}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            {busy
              ? '正在删除…'
              : selected.size
                ? `删除已选 · ${formatStorageBytes(selectedBytes)}`
                : '请先勾选要删的项'}
          </button>
        </div>
      </div>
    </div>
  )
}
