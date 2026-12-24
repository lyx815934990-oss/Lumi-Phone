/**
 * 手写信正文：小尺寸手账贴纸 + 胶条「被贴上去」质感，float 文字环绕
 */

import type { CSSProperties } from 'react'
import {
  christmasStickerAccent,
  christmasStickerLabel,
  parseChristmasLetterSegments,
  type ChristmasStickerKind,
} from './christmasStickers'

/** 比原先 110 更小，像随手贴的手账贴 */
const STICKER_FLOAT_W = 64

function StickerArt(props: { kind: ChristmasStickerKind }) {
  const { kind } = props
  const accent = christmasStickerAccent(kind)
  const gid = `xmas-sticker-${kind}`
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`${gid}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffef8" />
          <stop offset="40%" stopColor={accent.bg} />
          <stop offset="100%" stopColor={accent.bg} />
        </linearGradient>
        <filter id={`${gid}-grain`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 0.18 0"
            result="mono"
          />
          <feBlend in="SourceGraphic" in2="mono" mode="multiply" />
        </filter>
      </defs>

      {/* 略不齐的模切边 */}
      <path
        d="M8 6.5h46.5c2.2 0 4 1.9 4 4.2v42.6c0 2.3-1.8 4.2-4 4.2H9.2c-2.3 0-4.2-1.8-4.2-4.1V10.6c0-2.2 1.9-4.1 4.1-4.1Z"
        fill={`url(#${gid}-paper)`}
        stroke={accent.border}
        strokeWidth="1.4"
        filter={`url(#${gid}-grain)`}
      />
      {/* 纸面高光 */}
      <path d="M12 10h40" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeLinecap="round" />
      {/* 细微折痕 */}
      <path d="M14 48c10 2 26-1 36 3" stroke="rgba(30,74,53,0.08)" strokeWidth="1" fill="none" />

      {kind === '雪花' ? (
        <g stroke={accent.ink} strokeWidth="1.8" strokeLinecap="round" fill="none">
          <path d="M32 16v32M18 22l28 20M46 22L18 42" />
          <circle cx="32" cy="32" r="2.4" fill={accent.ink} />
        </g>
      ) : null}
      {kind === '冬青' ? (
        <g>
          <ellipse cx="25" cy="30" rx="10" ry="7" fill={accent.ink} opacity="0.9" transform="rotate(-16 25 30)" />
          <ellipse cx="39" cy="31" rx="10" ry="7" fill={accent.ink} opacity="0.72" transform="rotate(14 39 31)" />
          <circle cx="29" cy="40" r="3.2" fill="#b83a3a" />
          <circle cx="36" cy="42" r="2.7" fill="#9a2e2e" />
          <circle cx="33" cy="37.5" r="2.3" fill="#c44848" />
        </g>
      ) : null}
      {kind === '拐杖糖' ? (
        <g stroke={accent.ink} strokeWidth="5.5" strokeLinecap="round" fill="none">
          <path d="M26 48V28a9 9 0 1 1 18 0" />
          <g stroke="#f7f2ea" strokeWidth="2.2">
            <path d="M26 33v0.01M26 39v0.01M26 44v0.01" />
          </g>
        </g>
      ) : null}
      {kind === '小礼物' ? (
        <g>
          <rect x="18" y="28" width="28" height="20" rx="2" fill={accent.ink} opacity="0.22" stroke={accent.ink} strokeWidth="1.5" />
          <path d="M18 35h28M32 28v20" stroke={accent.ink} strokeWidth="1.8" />
          <path d="M32 28c-4-7-11-5-11 0 4 0 8 2 11 7 3-5 7-7 11-7 0-5-7-7-11 0Z" fill={accent.ink} />
        </g>
      ) : null}
      {kind === '星星' ? (
        <path
          d="M32 14l5 14 14.5 1-11 9.5 3.5 14L32 44l-12 8.5 3.5-14-11-9.5 14.5-1L32 14Z"
          fill={accent.ink}
        />
      ) : null}
      {kind === '袜子' ? (
        <g stroke={accent.ink} strokeWidth="1.5" fill={accent.ink} fillOpacity="0.22">
          <path d="M24 16h16v18c0 2.2 1.1 4.4 3.2 6l6 4.5c2.8 2.1 1.8 6.8-2.2 6.8H28c-3.4 0-5.8-2.7-5.8-6V16Z" />
          <rect x="23" y="14" width="18" height="7" rx="1.2" fill={accent.ink} fillOpacity="1" stroke="none" />
        </g>
      ) : null}
      {kind === '铃铛' ? (
        <g stroke={accent.ink} strokeWidth="1.5" fill={accent.ink} fillOpacity="0.2">
          <path d="M22 34a10 10 0 0 1 20 0c0 9 4 13 4 13H18s4-4 4-13Z" />
          <path d="M29 20h6" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="50" r="2.8" fill={accent.ink} fillOpacity="1" stroke="none" />
        </g>
      ) : null}
      {kind === '姜饼' ? (
        <g>
          <circle cx="32" cy="33" r="16" fill={accent.ink} opacity="0.42" stroke={accent.ink} strokeWidth="1.3" />
          <circle cx="26" cy="30" r="2.1" fill="#5a3a22" />
          <circle cx="38" cy="30" r="2.1" fill="#5a3a22" />
          <path d="M25 39c3.2 3.6 10.8 3.6 14 0" stroke="#5a3a22" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      ) : null}
    </svg>
  )
}

/** 半透明胶带条：斜贴，像手撕透明胶 / 和纸胶带 */
function TapeStrip(props: {
  style?: CSSProperties
}) {
  return (
    <span
      aria-hidden
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        height: 11,
        borderRadius: 1,
        background:
          'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(230,220,190,0.42) 45%, rgba(210,198,160,0.38) 100%)',
        border: '1px solid rgba(160,145,110,0.28)',
        boxShadow: '0 1px 2px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.45)',
        mixBlendMode: 'multiply',
        ...props.style,
      }}
    />
  )
}

export function ChristmasStickerChip(props: {
  kind: ChristmasStickerKind
  float?: 'left' | 'right'
  /** 整组贴纸轻微歪斜（含胶条），像随手贴上 */
  tilt?: number
}) {
  const floatSide = props.float ?? 'right'
  const tilt = props.tilt ?? (floatSide === 'right' ? 4.5 : -5)
  // 胶条左右略不对称，更像手贴
  const tapeTop = floatSide === 'right' ? -5 : -6
  const tapeRot = floatSide === 'right' ? -18 : 16
  const tapeW = floatSide === 'right' ? 34 : 32

  return (
    <span
      style={{
        float: floatSide,
        width: STICKER_FLOAT_W,
        margin: floatSide === 'right' ? '6px 2px 8px 10px' : '6px 10px 8px 2px',
        // 关键：不对 float 盒做 transform，环绕才稳；歪斜放在内层
        shapeOutside: 'margin-box',
        lineHeight: 0,
        position: 'relative',
        zIndex: 1,
      }}
      role="img"
      aria-label={christmasStickerLabel(props.kind)}
    >
      <span
        style={{
          display: 'block',
          position: 'relative',
          width: '100%',
          paddingTop: 6,
          transform: `rotate(${tilt}deg)`,
          transformOrigin: '60% 20%',
          filter: 'drop-shadow(1px 2px 1.5px rgba(40,30,20,0.22))',
        }}
      >
        {/* 本体：纸质边缘 + 轻微厚度 */}
        <span
          style={{
            display: 'block',
            width: '100%',
            aspectRatio: '1 / 1',
            borderRadius: 7,
            overflow: 'hidden',
            boxShadow:
              '0 1px 0 rgba(255,255,255,0.5) inset, 0 0 0 0.5px rgba(90,70,40,0.12), 1px 2px 3px rgba(40,30,20,0.16)',
          }}
        >
          <StickerArt kind={props.kind} />
        </span>

        {/* 上方主胶条：斜压住贴纸上缘 */}
        <TapeStrip
          style={{
            top: tapeTop,
            left: floatSide === 'right' ? 10 : 14,
            width: tapeW,
            transform: `rotate(${tapeRot}deg)`,
            opacity: 0.92,
          }}
        />
        {/* 角落小胶条：二次固定，更像手贴 */}
        <TapeStrip
          style={{
            bottom: floatSide === 'right' ? 6 : 4,
            [floatSide === 'right' ? 'left' : 'right']: -2,
            width: 18,
            height: 9,
            transform: `rotate(${floatSide === 'right' ? 52 : -48}deg)`,
            opacity: 0.75,
          }}
        />
      </span>
    </span>
  )
}

export function ChristmasLetterBody(props: {
  body: string
  style?: CSSProperties
}) {
  const segments = parseChristmasLetterSegments(props.body)
  let stickerIdx = 0

  const cleaned = segments.map((seg, i) => {
    if (seg.type !== 'text') return seg
    let text = seg.text
    const prev = segments[i - 1]
    const next = segments[i + 1]
    if (prev?.type === 'sticker') text = text.replace(/^\n+/, '')
    if (next?.type === 'sticker') text = text.replace(/\n+$/, '')
    return { type: 'text' as const, text }
  })

  return (
    <div className="mt-4" style={{ ...props.style }}>
      <div style={{ lineHeight: props.style?.lineHeight ?? 1.9 }}>
        {cleaned.map((seg, i) => {
          if (seg.type === 'sticker') {
            const side = stickerIdx % 2 === 0 ? 'right' : 'left'
            const tilt = side === 'right' ? 4.5 + (stickerIdx % 3) : -5 - (stickerIdx % 2)
            stickerIdx += 1
            return (
              <ChristmasStickerChip key={`sticker-${i}`} kind={seg.kind} float={side} tilt={tilt} />
            )
          }
          if (!seg.text) return null
          return (
            <span key={`text-${i}`} style={{ whiteSpace: 'pre-wrap' }}>
              {seg.text}
            </span>
          )
        })}
        <span style={{ display: 'block', clear: 'both', height: 0 }} aria-hidden />
      </div>
    </div>
  )
}
