/**
 * 圣诞贺卡信纸壳：外层滚动、内层整卡随正文撑开（边框/角饰包裹整封信）
 */

import type { ReactNode } from 'react'
import './christmasLetterPaper.css'

function HollyCorner(props: { className: string }) {
  return (
    <svg
      className={`xmas-letter-card__corner ${props.className}`}
      viewBox="0 0 52 52"
      fill="none"
      aria-hidden
    >
      <path
        d="M6 28c6-2 10-8 11-14 4 5 10 8 16 8-4 5-6 11-5 17-6-3-13-4-22-11Z"
        fill="#1e4a35"
        opacity="0.88"
      />
      <path
        d="M10 18c4 1 7-1 9-5 1 4 4 7 8 8-3 3-4 7-3 11-5-2-10-3-14-14Z"
        fill="#2a5c42"
        opacity="0.75"
      />
      <circle cx="14" cy="30" r="3.2" fill="#b83a3a" />
      <circle cx="20" cy="34" r="2.6" fill="#9a2e2e" />
      <circle cx="17" cy="36.5" r="2.4" fill="#c44848" />
      <circle cx="8" cy="8" r="2.2" fill="#c9a227" opacity="0.85" />
    </svg>
  )
}

export function ChristmasLetterPaper(props: {
  children: ReactNode
  className?: string
}) {
  const { children, className } = props
  return (
    <div
      className={`xmas-letter-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain ${className ?? ''}`}
    >
      <div className="xmas-letter-card min-h-full w-full">
        <div className="xmas-letter-card__frame" aria-hidden />
        <div className="xmas-letter-card__garland" aria-hidden />
        <HollyCorner className="xmas-letter-card__corner--tl" />
        <HollyCorner className="xmas-letter-card__corner--tr" />
        <HollyCorner className="xmas-letter-card__corner--bl" />
        <HollyCorner className="xmas-letter-card__corner--br" />
        <div className="xmas-letter-card__body">{children}</div>
      </div>
    </div>
  )
}
