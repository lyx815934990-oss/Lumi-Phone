import type { CSSProperties, HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react'
import { useEffect, useLayoutEffect, useRef } from 'react'

import {
  applyWeChatComposerText,
  serializeWeChatComposerEl,
} from './stickers/wechatClassicEmojiComposer'

/** 与 Tailwind `leading-6` 一致：单行 24px */
export const WECHAT_COMPOSER_LINE_HEIGHT_PX = 24
export const WECHAT_COMPOSER_MAX_VISIBLE_LINES = 5
export const WECHAT_COMPOSER_MAX_HEIGHT_PX =
  WECHAT_COMPOSER_LINE_HEIGHT_PX * WECHAT_COMPOSER_MAX_VISIBLE_LINES
export const WECHAT_COMPOSER_MIN_HEIGHT_PX = WECHAT_COMPOSER_LINE_HEIGHT_PX

export const weChatComposerScrollStyle: CSSProperties = {
  overflowX: 'hidden',
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
}

function syncComposerCaretScroll(el: HTMLElement) {
  if (el.scrollHeight <= el.clientHeight + 1) return
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) return
  const range = sel.getRangeAt(0)
  const caret = range.getBoundingClientRect()
  const box = el.getBoundingClientRect()
  if (caret.bottom > box.bottom - 2) {
    el.scrollTop += caret.bottom - box.bottom + 4
  } else if (caret.top < box.top + 2) {
    el.scrollTop -= box.top + 2 - caret.top
  }
}

function resolveComposerMaxHeightPx(el: HTMLElement, preferred?: number): number {
  if (typeof preferred === 'number' && Number.isFinite(preferred) && preferred > 0) {
    return preferred
  }
  const fromData = Number.parseFloat(el.dataset.composerMaxH || '')
  if (Number.isFinite(fromData) && fromData > 0) return fromData
  const fromStyle = Number.parseFloat(el.style.maxHeight || '')
  if (Number.isFinite(fromStyle) && fromStyle > 0) return fromStyle
  return WECHAT_COMPOSER_MAX_HEIGHT_PX
}

function syncComposerSize(el: HTMLElement, preferredMaxHeightPx?: number) {
  const maxH = resolveComposerMaxHeightPx(el, preferredMaxHeightPx)
  el.style.maxHeight = `${maxH}px`
  const minFromStyle = Number.parseFloat(el.style.minHeight || '')
  const minH =
    Number.isFinite(minFromStyle) && minFromStyle > 0
      ? minFromStyle
      : WECHAT_COMPOSER_MIN_HEIGHT_PX
  el.style.height = '0px'
  const next = Math.min(maxH, Math.max(minH, el.scrollHeight))
  el.style.height = `${next}px`
  syncComposerCaretScroll(el)
}

type Props = {
  value: string
  onChange: (next: string) => void
  onKeyDown?: (e: ReactKeyboardEvent<HTMLDivElement>) => void
  className?: string
  style?: CSSProperties
  placeholder?: string
  'aria-label'?: string
  /** 多行增高上限；缺省 5 行。主题壳应配合 minHeight + overflow:hidden 增高，勿写死 height。 */
  maxHeightPx?: number
} & Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onKeyDown' | 'children' | 'dangerouslySetInnerHTML'>

export function WeChatComposerField({
  value,
  onChange,
  onKeyDown,
  className,
  style,
  placeholder,
  'aria-label': ariaLabel,
  maxHeightPx = WECHAT_COMPOSER_MAX_HEIGHT_PX,
  ref,
  ...rest
}: Props & { ref?: RefObject<HTMLDivElement | null> }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const lastEmittedRef = useRef(value)
  const composingRef = useRef(false)
  const maxHeightPxRef = useRef(maxHeightPx)
  maxHeightPxRef.current = maxHeightPx

  useEffect(() => {
    if (ref) ref.current = rootRef.current
  }, [ref])

  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const current = serializeWeChatComposerEl(el)
    if (current !== value) {
      applyWeChatComposerText(el, value)
    }
    lastEmittedRef.current = value
    syncComposerSize(el, maxHeightPx)
  }, [value, maxHeightPx])

  const emitFromDom = () => {
    const el = rootRef.current
    if (!el) return
    const next = serializeWeChatComposerEl(el)
    lastEmittedRef.current = next
    syncComposerSize(el, maxHeightPxRef.current)
    onChange(next)
  }

  return (
    <div
      ref={rootRef}
      role="textbox"
      aria-multiline="true"
      aria-label={ariaLabel}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder || undefined}
      data-composer-max-h={String(maxHeightPx)}
      className={`${className ?? ''} whitespace-pre-wrap break-words outline-none empty:before:pointer-events-none empty:before:text-[color:var(--wx-chat-input-placeholder,#8E8E93)] empty:before:content-[attr(data-placeholder)]`}
      style={{
        ...weChatComposerScrollStyle,
        ...style,
        maxHeight: maxHeightPx,
        // 防止 contentEditable 继承到页面深色 --wx-text，导致夜间深底上看不见输入
        color: style?.color ?? 'var(--wx-chat-input-text-color, var(--wx-text))',
        caretColor:
          (style as CSSProperties | undefined)?.caretColor ??
          style?.color ??
          'var(--wx-chat-input-text-color, var(--wx-text))',
      }}
      {...rest}
      onInput={() => {
        if (composingRef.current) return
        emitFromDom()
      }}
      onCompositionStart={() => {
        composingRef.current = true
      }}
      onCompositionEnd={() => {
        composingRef.current = false
        emitFromDom()
      }}
      onKeyDown={onKeyDown}
      onPaste={(e) => {
        e.preventDefault()
        const text = e.clipboardData.getData('text/plain')
        if (!text) return
        document.execCommand('insertText', false, text)
        emitFromDom()
      }}
    />
  )
}
