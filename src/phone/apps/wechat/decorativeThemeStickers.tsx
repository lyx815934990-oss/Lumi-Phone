/** 装饰主题内置气泡角贴（手册【气泡装饰】）：与用户上传 bubbleEdgeStickers 并存 */

import type { CSSProperties, ReactNode } from 'react'
import { BUBBLE_EDGE_STICKER_Z } from './bubbleEdgeStickers'

export type DecorativeThemeStickerKind =
  | 'y2k-jelly'
  | 'dessert-menu'
  | 'pop-comic'
  | 'summer-pool'
  | 'morandi-fog'
  | 'sakura-story'
  | 'pure-black'

type GlyphSpec = {
  glyph: string
  edge: 'top' | 'right' | 'bottom' | 'left'
  alongPct: number
  sizePx: number
  outsetPx: number
  rotateDeg: number
  color?: string
  fontWeight?: number
}

const PACKS: Record<
  DecorativeThemeStickerKind,
  { self: GlyphSpec[]; other: GlyphSpec[]; dense?: boolean }
> = {
  'y2k-jelly': {
    self: [
      { glyph: '✦', edge: 'top', alongPct: 82, sizePx: 14, outsetPx: 6, rotateDeg: 12, color: '#FF7EC8' },
      { glyph: '♡', edge: 'right', alongPct: 28, sizePx: 13, outsetPx: 4, rotateDeg: -8, color: '#C77DFF' },
    ],
    other: [
      { glyph: '✦', edge: 'top', alongPct: 18, sizePx: 14, outsetPx: 6, rotateDeg: -10, color: '#7EC8FF' },
      { glyph: '🎀', edge: 'left', alongPct: 22, sizePx: 12, outsetPx: 2, rotateDeg: 8 },
    ],
  },
  'dessert-menu': {
    self: [
      { glyph: '🍬', edge: 'top', alongPct: 78, sizePx: 13, outsetPx: 5, rotateDeg: 10 },
      { glyph: '🎀', edge: 'right', alongPct: 18, sizePx: 12, outsetPx: 3, rotateDeg: -12 },
    ],
    other: [
      { glyph: '🧁', edge: 'top', alongPct: 22, sizePx: 13, outsetPx: 5, rotateDeg: -8 },
      { glyph: '🍓', edge: 'left', alongPct: 24, sizePx: 12, outsetPx: 2, rotateDeg: 6 },
    ],
  },
  'pop-comic': {
    self: [
      { glyph: 'POW!', edge: 'top', alongPct: 78, sizePx: 11, outsetPx: 7, rotateDeg: 12, color: '#E63946', fontWeight: 900 },
      { glyph: '★', edge: 'right', alongPct: 20, sizePx: 14, outsetPx: 4, rotateDeg: -14, color: '#111' },
    ],
    other: [
      { glyph: 'BAM!', edge: 'top', alongPct: 22, sizePx: 11, outsetPx: 7, rotateDeg: -12, color: '#E63946', fontWeight: 900 },
      { glyph: '✧', edge: 'left', alongPct: 26, sizePx: 13, outsetPx: 3, rotateDeg: 10, color: '#1D3557' },
    ],
  },
  'summer-pool': {
    self: [
      { glyph: '💧', edge: 'top', alongPct: 80, sizePx: 12, outsetPx: 5, rotateDeg: 8 },
      { glyph: '🕶️', edge: 'right', alongPct: 22, sizePx: 12, outsetPx: 3, rotateDeg: -10 },
    ],
    other: [
      { glyph: '🧊', edge: 'top', alongPct: 20, sizePx: 12, outsetPx: 5, rotateDeg: -6 },
      { glyph: '🦆', edge: 'left', alongPct: 28, sizePx: 12, outsetPx: 2, rotateDeg: 10 },
    ],
  },
  'morandi-fog': {
    dense: true,
    self: [
      { glyph: '·', edge: 'top', alongPct: 88, sizePx: 16, outsetPx: 2, rotateDeg: 0, color: '#AEB9C2' },
    ],
    other: [
      { glyph: '·', edge: 'top', alongPct: 12, sizePx: 16, outsetPx: 2, rotateDeg: 0, color: '#9B948C' },
    ],
  },
  'sakura-story': {
    self: [
      { glyph: '🌸', edge: 'top', alongPct: 80, sizePx: 12, outsetPx: 5, rotateDeg: 12 },
      { glyph: '🎀', edge: 'right', alongPct: 20, sizePx: 11, outsetPx: 3, rotateDeg: -8 },
    ],
    other: [
      { glyph: '🌸', edge: 'top', alongPct: 18, sizePx: 12, outsetPx: 5, rotateDeg: -10 },
      { glyph: '🌿', edge: 'left', alongPct: 24, sizePx: 11, outsetPx: 2, rotateDeg: 6 },
    ],
  },
  'pure-black': {
    dense: true,
    self: [
      { glyph: '•', edge: 'top', alongPct: 92, sizePx: 10, outsetPx: 1, rotateDeg: 0, color: '#FFFFFF' },
    ],
    other: [
      { glyph: '•', edge: 'top', alongPct: 8, sizePx: 10, outsetPx: 1, rotateDeg: 0, color: '#FFFFFF' },
    ],
  },
}

function hashSeed(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** 首条/单条必出；其余约每 4 条稳定出现一次 */
export function shouldShowDecorativeThemeSticker(opts: {
  kind: DecorativeThemeStickerKind
  bubbleCluster: 'single' | 'first' | 'middle' | 'last'
  seed: string
}): boolean {
  const pack = PACKS[opts.kind]
  if (!pack) return false
  if (opts.bubbleCluster === 'single' || opts.bubbleCluster === 'first') return true
  if (pack.dense) return false
  const n = hashSeed(opts.seed + opts.kind) % 4
  return n === 0
}

function edgeStyle(g: GlyphSpec): CSSProperties {
  const along = Math.min(100, Math.max(0, g.alongPct))
  const size = Math.max(8, Math.round(g.sizePx))
  const outset = Math.round(g.outsetPx)
  const rot = `rotate(${Math.round(g.rotateDeg)}deg)`
  const base: CSSProperties = {
    position: 'absolute',
    width: size,
    height: size,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    lineHeight: 1,
    fontSize: size,
    fontWeight: g.fontWeight ?? 600,
    color: g.color,
    margin: 0,
    userSelect: 'none',
  }
  switch (g.edge) {
    case 'top':
      return { ...base, left: `${along}%`, top: -outset, transform: `translate(-50%, -50%) ${rot}` }
    case 'bottom':
      return { ...base, left: `${along}%`, bottom: -outset, transform: `translate(-50%, 50%) ${rot}` }
    case 'left':
      return { ...base, top: `${along}%`, left: -outset, transform: `translate(-50%, -50%) ${rot}` }
    case 'right':
      return { ...base, top: `${along}%`, right: -outset, transform: `translate(50%, -50%) ${rot}` }
  }
}

export function DecorativeThemeStickers({
  kind,
  isSelf,
  bubbleCluster,
  seed,
}: {
  kind: DecorativeThemeStickerKind | null | undefined
  isSelf: boolean
  bubbleCluster: 'single' | 'first' | 'middle' | 'last'
  seed: string
}): ReactNode {
  if (!kind) return null
  if (
    !shouldShowDecorativeThemeSticker({
      kind,
      bubbleCluster,
      seed,
    })
  ) {
    return null
  }
  const pack = PACKS[kind]
  const list = isSelf ? pack.self : pack.other
  if (!list.length) return null
  const pick = list[hashSeed(seed + (isSelf ? 's' : 'o')) % list.length]!
  return (
    <div
      data-wx-deco-theme-stickers={kind}
      className="pointer-events-none absolute inset-0 overflow-visible"
      style={{ zIndex: BUBBLE_EDGE_STICKER_Z }}
      aria-hidden
    >
      <style>{`
        @keyframes wxDecoThemeStickerIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
      <span style={{ ...edgeStyle(pick), animation: 'wxDecoThemeStickerIn 300ms ease-out both' }}>
        {pick.glyph}
      </span>
    </div>
  )
}

export function decorativeThemeStickerKindFromTail(
  tailStyle: string | undefined,
): DecorativeThemeStickerKind | null {
  switch (tailStyle) {
    case 'y2k-jelly':
    case 'dessert-menu':
    case 'pop-comic':
    case 'summer-pool':
    case 'morandi-fog':
    case 'sakura-story':
    case 'pure-black':
      return tailStyle
    default:
      return null
  }
}
