/**
 * 桌面圣诞礼物悬浮入口：可拖动；墨绿 / 酒红 / 暖金（非七夕粉信封造型）
 * preview=true 时为非活动日测试入口（点开会播开篇）
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { dispatchOpenChristmasGift, resetChristmasGiftDismissals } from './christmasStorage'
import { ensureQixiLetterFontLoaded } from '../qixi/qixiFont'

const POS_KEY = 'lumi-christmas-fab-pos-v1'
const SIZE = 64
const TAP_SLOP = 10

type FabPos = { x: number; y: number }

function readPos(): FabPos | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(POS_KEY)
    if (!raw) return null
    const o = JSON.parse(raw) as FabPos
    if (typeof o?.x === 'number' && typeof o?.y === 'number') return o
  } catch {
    /* ignore */
  }
  return null
}

function writePos(pos: FabPos): void {
  try {
    window.localStorage.setItem(POS_KEY, JSON.stringify(pos))
  } catch {
    /* ignore */
  }
}

function clampPos(x: number, y: number, box: DOMRect): FabPos {
  const maxX = Math.max(8, box.width - SIZE - 8)
  const maxY = Math.max(8, box.height - SIZE - 8)
  return {
    x: Math.min(maxX, Math.max(8, x)),
    y: Math.min(maxY, Math.max(8, y)),
  }
}

export function ChristmasHomeFab(props: { preview?: boolean } = {}) {
  const preview = props.preview === true
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState<FabPos | null>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    origX: number
    origY: number
    moved: boolean
  } | null>(null)

  useEffect(() => {
    void ensureQixiLetterFontLoaded()
  }, [])

  useEffect(() => {
    const box = rootRef.current?.parentElement?.getBoundingClientRect()
    const saved = readPos()
    if (saved && box) {
      setPos(clampPos(saved.x, saved.y, box))
      return
    }
    if (box) {
      setPos({
        x: Math.max(8, box.width - SIZE - 12),
        y: Math.max(8, box.height - SIZE - 160),
      })
    }
  }, [])

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      const cur = pos
      if (!cur) return
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: cur.x,
        origY: cur.y,
        moved: false,
      }
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    },
    [pos],
  )

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP) drag.moved = true
    const box = rootRef.current?.parentElement?.getBoundingClientRect()
    if (!box) return
    setPos(clampPos(drag.origX + dx, drag.origY + dy, box))
  }, [])

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current
      if (!drag || drag.pointerId !== e.pointerId) return
      dragRef.current = null
      if (!drag.moved) {
        if (preview) resetChristmasGiftDismissals()
        // 测试入口带开篇；活动日桌面重开跳过开篇
        dispatchOpenChristmasGift({ withCeremony: preview })
        return
      }
      setPos((cur) => {
        if (cur) writePos(cur)
        return cur
      })
    },
    [preview],
  )

  if (!pos) {
    return <div ref={rootRef} className="pointer-events-none absolute inset-0" aria-hidden />
  }

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 z-[40]">
      <button
        type="button"
        aria-label="圣诞彩蛋"
        className="pointer-events-auto absolute touch-none select-none active:scale-95"
        style={{
          left: pos.x,
          top: pos.y,
          width: SIZE,
          height: SIZE,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span
          className="flex size-full flex-col items-center justify-center overflow-hidden px-0.5"
          style={{
            borderRadius: '6px 6px 14px 14px',
            border: preview
              ? '1.5px dashed rgba(201, 162, 39, 0.75)'
              : '1.5px solid rgba(201, 162, 39, 0.55)',
            background: 'linear-gradient(165deg, #1e4a35 0%, #0e2a1e 55%, #14241c 100%)',
            boxShadow: '0 10px 26px rgba(0,0,0,0.38), inset 0 1px 0 rgba(232, 213, 163, 0.2)',
          }}
        >
          <svg width="22" height="20" viewBox="0 0 24 22" fill="none" aria-hidden>
            <rect x="3" y="8" width="18" height="12" rx="1.5" fill="#143528" stroke="#c9a227" strokeWidth="1.2" />
            <rect x="2" y="5" width="20" height="5" rx="1" fill="#1e4a35" stroke="#c9a227" strokeWidth="1.1" />
            <rect x="10.5" y="5" width="3" height="15" fill="#b83a3a" />
            <rect x="3" y="10.5" width="18" height="3" fill="#b83a3a" />
            <circle cx="12" cy="6.5" r="2.2" fill="#c9a227" />
          </svg>
          <span className="mt-0.5 text-center text-[8px] font-medium leading-tight tracking-[0.06em] text-[#e8d5a3]">
            圣诞彩蛋
          </span>
        </span>
      </button>
    </div>
  )
}
