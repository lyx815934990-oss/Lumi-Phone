/**
 * 约会主线打字机草稿：API 开流式时边收边显，不落盘；收齐后再走正式落库。
 */
import {
  looksLikeMetaReasoningLeak,
  prepareDatingFeedBody,
  splitDatingAssistantOutput,
} from './plotCoT'

export type DatingPlotStreamDraft = {
  characterId: string
  /** 重新生成时覆盖的剧情 id；新发送则为 null */
  replacePlotId: string | null
  rawAccum: string
  visibleContent: string
  chainOfThought?: string
  /** 仍在输出 thinking、正文尚未开始 */
  thinkingOnly: boolean
  updatedAt: number
}

const draftByChar = new Map<string, DatingPlotStreamDraft>()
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

/** 流式半成品 → 可展示正文（尽量剥 thinking） */
export function datingStreamPreviewFromRaw(raw: string): {
  content: string
  chainOfThought?: string
  thinkingOnly: boolean
} {
  const t = String(raw ?? '')
  if (!t.trim()) return { content: '', thinkingOnly: false }

  const open =
    /<thinking\b[^>]*>/i.exec(t) ||
    /<think\b[^>]*>/i.exec(t) ||
    /<logicpass\b[^>]*>/i.exec(t)
  const closed =
    /<\/thinking>/i.test(t) || /<\/think>/i.test(t) || /<\/logicpass>/i.test(t)
  if (open && !closed) {
    const inner = t.slice(open.index! + open[0].length)
    return { content: '', chainOfThought: inner, thinkingOnly: true }
  }

  const split = splitDatingAssistantOutput(t)
  let content = (split.content || prepareDatingFeedBody(t)).trim()
  let cot = split.logicPass.trim()
  // 英文场记 / 气泡索引规划泄进 content：收回思维链，流式期不当正文
  if (content && looksLikeMetaReasoningLeak(content)) {
    if (!cot) cot = content
    else if (!cot.includes(content.slice(0, 80))) cot = `${cot}\n\n${content}`.trim()
    content = ''
  }
  if (!content && cot) {
    return { content: '', chainOfThought: cot, thinkingOnly: true }
  }
  const fallback = content || prepareDatingFeedBody(t)
  if (fallback && looksLikeMetaReasoningLeak(fallback)) {
    return {
      content: '',
      chainOfThought: cot || fallback,
      thinkingOnly: true,
    }
  }
  return {
    content: fallback,
    chainOfThought: cot || undefined,
    thinkingOnly: false,
  }
}

export function subscribeDatingPlotStreamDraft(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)
  return () => listeners.delete(onStoreChange)
}

export function getDatingPlotStreamDraft(characterId: string): DatingPlotStreamDraft | null {
  const id = characterId.trim()
  if (!id) return null
  return draftByChar.get(id) ?? null
}

export function beginDatingPlotStreamDraft(
  characterId: string,
  replacePlotId?: string | null,
): void {
  const id = characterId.trim()
  if (!id) return
  draftByChar.set(id, {
    characterId: id,
    replacePlotId: replacePlotId?.trim() || null,
    rawAccum: '',
    visibleContent: '',
    thinkingOnly: false,
    updatedAt: Date.now(),
  })
  scheduleEmit()
}

export function updateDatingPlotStreamDraftRaw(characterId: string, rawAccum: string): void {
  const id = characterId.trim()
  if (!id) return
  const prev = draftByChar.get(id)
  if (!prev) return
  const preview = datingStreamPreviewFromRaw(rawAccum)
  draftByChar.set(id, {
    ...prev,
    rawAccum,
    visibleContent: preview.content,
    chainOfThought: preview.chainOfThought,
    thinkingOnly: preview.thinkingOnly,
    updatedAt: Date.now(),
  })
  scheduleEmit()
}

export function clearDatingPlotStreamDraft(characterId: string): void {
  const id = characterId.trim()
  if (!id) return
  if (!draftByChar.delete(id)) return
  scheduleEmit()
}

export const DATING_STREAM_DRAFT_NODE_ID = '__dating_stream_draft__'
