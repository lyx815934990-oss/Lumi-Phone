/**
 * IF 线 / 平行事件打字机草稿：API 开流式时边收边显，不落盘；收齐后再走正式落库。
 */
import type { PlotDimensionKind } from './types'
import { datingStreamPreviewFromRaw } from './datingPlotStreamDraft'

export type DatingPlotDimensionStreamDraft = {
  characterId: string
  plotId: string
  kind: PlotDimensionKind
  rawAccum: string
  visibleContent: string
  chainOfThought?: string
  thinkingOnly: boolean
  updatedAt: number
}

function draftKey(characterId: string, plotId: string, kind: PlotDimensionKind): string {
  return `${characterId.trim()}::${plotId.trim()}::${kind}`
}

const draftByKey = new Map<string, DatingPlotDimensionStreamDraft>()
const listeners = new Set<() => void>()

let rafScheduled = false
let pendingNotify = false

function emit() {
  for (const fn of listeners) fn()
}

function scheduleEmit() {
  pendingNotify = true
  if (rafScheduled || typeof window === 'undefined') {
    if (typeof window === 'undefined' && pendingNotify) {
      pendingNotify = false
      emit()
    }
    return
  }
  rafScheduled = true
  window.requestAnimationFrame(() => {
    rafScheduled = false
    if (!pendingNotify) return
    pendingNotify = false
    emit()
  })
}

export function subscribeDatingPlotDimensionStreamDraft(
  onStoreChange: () => void,
): () => void {
  listeners.add(onStoreChange)
  return () => listeners.delete(onStoreChange)
}

export function getDatingPlotDimensionStreamDraft(
  characterId: string,
  plotId: string,
  kind: PlotDimensionKind,
): DatingPlotDimensionStreamDraft | null {
  const key = draftKey(characterId, plotId, kind)
  if (!characterId.trim() || !plotId.trim()) return null
  return draftByKey.get(key) ?? null
}

export function beginDatingPlotDimensionStreamDraft(
  characterId: string,
  plotId: string,
  kind: PlotDimensionKind,
): void {
  const cid = characterId.trim()
  const pid = plotId.trim()
  if (!cid || !pid) return
  const key = draftKey(cid, pid, kind)
  draftByKey.set(key, {
    characterId: cid,
    plotId: pid,
    kind,
    rawAccum: '',
    visibleContent: '',
    thinkingOnly: false,
    updatedAt: Date.now(),
  })
  scheduleEmit()
}

export function updateDatingPlotDimensionStreamDraftRaw(
  characterId: string,
  plotId: string,
  kind: PlotDimensionKind,
  rawAccum: string,
): void {
  const key = draftKey(characterId, plotId, kind)
  const prev = draftByKey.get(key)
  if (!prev) return
  const preview = datingStreamPreviewFromRaw(rawAccum)
  draftByKey.set(key, {
    ...prev,
    rawAccum,
    visibleContent: preview.content,
    chainOfThought: preview.chainOfThought,
    thinkingOnly: preview.thinkingOnly,
    updatedAt: Date.now(),
  })
  scheduleEmit()
}

export function clearDatingPlotDimensionStreamDraft(
  characterId: string,
  plotId: string,
  kind: PlotDimensionKind,
): void {
  const key = draftKey(characterId, plotId, kind)
  if (!draftByKey.delete(key)) return
  scheduleEmit()
}
