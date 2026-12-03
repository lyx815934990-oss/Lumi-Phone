import { ChevronDown, Languages, Loader2, Pause, Volume2 } from 'lucide-react'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react'
import { MISSING_PLOT_TRANSLATION_HINT } from './DatingDialogueTranslationBubble'
import { VNNameTag } from './VNNameTag'

type Props = {
  name: string
  loading: boolean
  /** 目标全文；打字机在组件内完成，避免父页每字重渲导致卡顿 */
  fullText: string
  /** 流式等场景：直接铺全文，不做逐字 */
  instant?: boolean
  playSpeed?: number
  innerVoice?: boolean
  showNameTag?: boolean
  canPlayVoice?: boolean
  voiceDisabled?: boolean
  voiceGenerating?: boolean
  voicePlaying?: boolean
  onToggleVoice?: () => void
  onDisabledVoiceClick?: () => void
  showContinueHint?: boolean
  onContinue: () => void
  onTypingChange?: (typing: boolean) => void
  /** 父页点继续时调用，立刻显示全文 */
  skipTypingRef?: MutableRefObject<(() => void) | null>
  /** 外语对白/内心的完整句译文；按钮切换时按「已显示原文比例」截取 */
  translationText?: string
}

/** 按已显示原文占比，截取对应比例的译文（只译当前可见半句） */
function sliceTranslationByShownRatio(fullSource: string, shownSource: string, fullTranslation: string): string {
  const srcFull = Array.from(String(fullSource || ''))
  const srcShown = Array.from(String(shownSource || ''))
  const trFull = Array.from(String(fullTranslation || ''))
  if (!trFull.length) return ''
  if (!srcFull.length) return trFull.join('')
  if (srcShown.length >= srcFull.length) return trFull.join('')
  if (!srcShown.length) return ''
  const ratio = srcShown.length / srcFull.length
  const n = Math.max(1, Math.min(trFull.length, Math.round(trFull.length * ratio)))
  return trFull.slice(0, n).join('')
}

function VNDialogBoxImpl({
  name,
  loading,
  fullText,
  instant = false,
  playSpeed = 1,
  innerVoice = false,
  showNameTag = true,
  canPlayVoice = false,
  voiceDisabled = false,
  voiceGenerating = false,
  voicePlaying = false,
  onToggleVoice,
  onDisabledVoiceClick,
  showContinueHint = false,
  onContinue,
  onTypingChange,
  skipTypingRef,
  translationText,
}: Props) {
  const textRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const typingRef = useRef(false)
  const fullTextRef = useRef(fullText)
  const translationTextRef = useRef(String(translationText || ''))
  const shownSourceRef = useRef('')
  const showTranslatedRef = useRef(false)
  const [showTranslated, setShowTranslated] = useState(false)
  const hasTranslation =
    Boolean(translationText?.trim()) &&
    !String(translationText || '')
      .trim()
      .startsWith(MISSING_PLOT_TRANSLATION_HINT)

  const cancelRaf = () => {
    if (rafRef.current != null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  const paintText = (value: string) => {
    const el = textRef.current
    if (el) el.textContent = value
  }

  /** 按是否译显模式，把「当前已显示的原文」刷到对话框 */
  const paintFromShownSource = (shownSource: string) => {
    shownSourceRef.current = shownSource
    if (loading) {
      paintText('剧情准备中...')
      return
    }
    if (showTranslatedRef.current && translationTextRef.current.trim()) {
      paintText(
        sliceTranslationByShownRatio(fullTextRef.current, shownSource, translationTextRef.current),
      )
      return
    }
    paintText(shownSource)
  }

  const setTyping = (next: boolean) => {
    if (typingRef.current === next) return
    typingRef.current = next
    onTypingChange?.(next)
  }

  const showFullNow = () => {
    cancelRaf()
    const full = String(fullTextRef.current || '')
    paintFromShownSource(loading ? '' : full)
    if (loading) paintText('剧情准备中...')
    setTyping(false)
  }

  useLayoutEffect(() => {
    if (skipTypingRef) {
      skipTypingRef.current = () => {
        if (!typingRef.current) return
        showFullNow()
      }
    }
    return () => {
      if (skipTypingRef) skipTypingRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只挂载 skip 句柄
  }, [skipTypingRef])

  useEffect(() => {
    showTranslatedRef.current = false
    setShowTranslated(false)
  }, [fullText])

  useEffect(() => {
    translationTextRef.current = String(translationText || '')
    // 译文迟到或更新时：若正在看译文，按当前已显示原文比例重刷
    if (showTranslatedRef.current) {
      paintFromShownSource(shownSourceRef.current)
    }
  }, [translationText])

  useEffect(() => {
    showTranslatedRef.current = showTranslated
    paintFromShownSource(shownSourceRef.current)
  }, [showTranslated])

  useEffect(() => {
    fullTextRef.current = fullText
    cancelRaf()

    if (loading) {
      shownSourceRef.current = ''
      paintText('剧情准备中...')
      setTyping(false)
      return
    }

    const full = String(fullText || '')
    if (!full) {
      paintFromShownSource('')
      setTyping(false)
      return
    }

    // 流式 / 跳转：直接铺全文，零入场动画干扰
    if (instant) {
      paintFromShownSource(full)
      setTyping(false)
      return
    }

    // 逐字：只改 DOM，不触发父组件 setState（除开始/结束各一次）
    const chars = Array.from(full)
    paintFromShownSource(chars.slice(0, 1).join(''))
    setTyping(true)
    let index = Math.min(1, chars.length)
    let lastTs = 0
    let carryMs = 0
    const msPerChar = Math.max(16, Math.round(36 / Math.max(0.5, playSpeed)))

    const tick = (ts: number) => {
      if (!lastTs) lastTs = ts
      const dt = ts - lastTs
      lastTs = ts
      carryMs += dt
      let advanced = false
      while (carryMs >= msPerChar && index < chars.length) {
        carryMs -= msPerChar
        index += 1
        advanced = true
      }
      if (advanced) paintFromShownSource(chars.slice(0, index).join(''))
      if (index >= chars.length) {
        setTyping(false)
        rafRef.current = null
        return
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }
    rafRef.current = window.requestAnimationFrame(tick)

    return () => {
      cancelRaf()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onTypingChange 用最新闭包即可
  }, [fullText, instant, loading, playSpeed])

  useEffect(() => () => cancelRaf(), [])

  const textStyle = {
    color: innerVoice ? '#E8D7AA' : '#1F2937',
    fontFamily: innerVoice
      ? 'var(--dating-font-inner-os)'
      : showNameTag
        ? 'var(--dating-font-dialogue)'
        : 'var(--dating-font-narrative)',
  } as const

  const nameRight = (
    <div className="flex items-center gap-1">
      {hasTranslation ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setShowTranslated((v) => !v)
          }}
          className={`inline-flex items-center justify-center rounded-full border px-1.5 py-0.5 text-[11px] transition-all duration-150 hover:opacity-90 ${
            showTranslated ? 'opacity-100' : 'opacity-85'
          }`}
          style={{
            borderColor: showTranslated
              ? innerVoice
                ? 'rgba(231,204,143,0.95)'
                : 'rgba(255,255,255,0.95)'
              : innerVoice
                ? 'rgba(231,204,143,0.7)'
                : 'rgba(255,255,255,0.6)',
            color: innerVoice ? '#E7CC8F' : '#FFFFFF',
            background: showTranslated
              ? innerVoice
                ? 'rgba(231,204,143,0.28)'
                : 'rgba(255,255,255,0.28)'
              : innerVoice
                ? 'rgba(36,28,16,0.35)'
                : 'rgba(255,255,255,0.12)',
          }}
          title={showTranslated ? '显示原文' : '显示译文（仅已出现的半句）'}
          aria-label={showTranslated ? '显示原文' : '显示译文'}
          aria-pressed={showTranslated}
        >
          <Languages className="size-3.5" strokeWidth={1.9} />
        </button>
      ) : null}
      {canPlayVoice ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (voiceDisabled) {
              onDisabledVoiceClick?.()
              return
            }
            onToggleVoice?.()
          }}
          className={`inline-flex items-center justify-center rounded-full border px-1.5 py-0.5 text-[11px] transition-all duration-150 ${
            voiceDisabled ? 'opacity-60' : 'hover:opacity-90'
          }`}
          style={{
            borderColor: innerVoice ? 'rgba(231,204,143,0.7)' : 'rgba(255,255,255,0.6)',
            color: innerVoice ? '#E7CC8F' : '#FFFFFF',
            background: innerVoice ? 'rgba(36,28,16,0.35)' : 'rgba(255,255,255,0.12)',
          }}
          title="播放对白语音"
        >
          {voiceGenerating ? (
            <Loader2 className="size-3.5 animate-spin" strokeWidth={1.9} />
          ) : voicePlaying ? (
            <Pause className="size-3.5" strokeWidth={1.9} />
          ) : (
            <Volume2 className="size-3.5" strokeWidth={1.9} />
          )}
        </button>
      ) : null}
    </div>
  )

  return (
    <section className="relative w-full overflow-visible">
      {showNameTag ? (
        <VNNameTag name={name} innerVoice={innerVoice} rightNode={nameRight} />
      ) : hasTranslation ? (
        // 旁白无姓名条时，把翻译钮浮在对话框右上
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setShowTranslated((v) => !v)
          }}
          className="absolute right-3 top-2 z-20 inline-flex items-center justify-center rounded-full border px-1.5 py-0.5 text-[11px]"
          style={{
            borderColor: showTranslated ? 'rgba(71,85,105,0.7)' : 'rgba(148,163,184,0.7)',
            color: '#475569',
            background: showTranslated ? 'rgba(226,232,240,0.95)' : 'rgba(255,255,255,0.85)',
          }}
          title={showTranslated ? '显示原文' : '显示译文（仅已出现的半句）'}
          aria-label={showTranslated ? '显示原文' : '显示译文'}
          aria-pressed={showTranslated}
        >
          <Languages className="size-3.5" strokeWidth={1.9} />
        </button>
      ) : null}
      <div
        className={`relative flex h-[132px] flex-col overflow-hidden px-4 pb-3 ${showNameTag ? 'pt-8' : 'pt-3'}`}
        style={{
          background: innerVoice ? 'rgba(18,18,20,0.88)' : 'rgba(255,255,255,0.94)',
          borderTop: innerVoice
            ? '0.5px solid rgba(231,204,143,0.6)'
            : '0.5px solid rgba(255,255,255,0.95)',
          borderBottom: innerVoice
            ? '0.5px solid rgba(231,204,143,0.45)'
            : '0.5px solid rgba(226,232,240,0.9)',
          borderRadius: 10,
        }}
      >
        <button type="button" onClick={onContinue} className="flex min-h-0 w-full flex-1 flex-col text-left">
          <div
            ref={textRef}
            className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap break-words text-[17px] leading-[1.7]"
            style={textStyle}
          />
        </button>
        {showContinueHint || hasTranslation ? (
          <button
            type="button"
            onClick={onContinue}
            className="absolute bottom-1.5 right-2 rounded-full p-1"
            style={{ color: innerVoice ? '#E8D7AA' : '#475569' }}
            title="继续"
            aria-label="继续"
          >
            <span className="inline-flex animate-bounce opacity-70">
              <ChevronDown className="size-4" strokeWidth={1.5} />
            </span>
          </button>
        ) : null}
      </div>
    </section>
  )
}

export const VNDialogBox = memo(VNDialogBoxImpl)
