/**
 * 将圣诞手写信合成为高清长图；字号跟随页面调节后的 bodyFontPx
 */

import {
  clampChristmasLetterBodyFontPx,
  type ChristmasLetterResult,
  type ChristmasLetterViewMode,
} from './christmasLetterAi'
import {
  ensureChristmasLetterFontsLoaded,
  resolveChristmasLetterHandFontStack,
} from './christmasLetterFont'
import {
  christmasStickerAccent,
  ensureChristmasStickersInBody,
  parseChristmasLetterSegments,
  type ChristmasStickerKind,
} from './christmasStickers'

const SCALE = 3
const W = 720 * SCALE
const PAD_X = 56 * SCALE
const PAD_Y = 56 * SCALE
const MAX_H = 16000
const UI_FONT_STACK = '"Songti SC", "STSong", "SimSun", "Noto Serif SC", serif'

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  indentFirst = false,
): string[] {
  const paras = String(text ?? '')
    .replace(/\r/g, '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
  const out: string[] = []
  for (const para of paras) {
    let cur = indentFirst ? '　　' : ''
    for (const ch of para) {
      const next = cur + ch
      if (ctx.measureText(next).width > maxWidth && cur) {
        out.push(cur)
        cur = ch
      } else {
        cur = next
      }
    }
    if (cur) out.push(cur)
    out.push('')
  }
  if (out.length && out[out.length - 1] === '') out.pop()
  return out
}

function drawHollyCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: boolean,
  flipY: boolean,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1)
  const s = SCALE
  ctx.fillStyle = '#1e4a35'
  ctx.beginPath()
  ctx.moveTo(6 * s, 28 * s)
  ctx.bezierCurveTo(12 * s, 26 * s, 16 * s, 20 * s, 17 * s, 14 * s)
  ctx.bezierCurveTo(21 * s, 19 * s, 27 * s, 22 * s, 33 * s, 22 * s)
  ctx.bezierCurveTo(29 * s, 27 * s, 27 * s, 33 * s, 28 * s, 39 * s)
  ctx.bezierCurveTo(22 * s, 36 * s, 15 * s, 35 * s, 6 * s, 28 * s)
  ctx.fill()
  ctx.fillStyle = '#2a5c42'
  ctx.beginPath()
  ctx.ellipse(14 * s, 20 * s, 8 * s, 5 * s, -0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#b83a3a'
  ctx.beginPath()
  ctx.arc(14 * s, 30 * s, 3.2 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(20 * s, 34 * s, 2.6 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c44848'
  ctx.beginPath()
  ctx.arc(17 * s, 36.5 * s, 2.4 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(201,162,39,0.85)'
  ctx.beginPath()
  ctx.arc(8 * s, 8 * s, 2.2 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawPaperBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, w * 0.2, h)
  grad.addColorStop(0, '#faf4ea')
  grad.addColorStop(0.45, '#f0e4d4')
  grad.addColorStop(1, '#ebe0d0')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // 顶缘暖光 + 底缘松绿晕
  const topGlow = ctx.createRadialGradient(w / 2, 0, 0, w / 2, 0, w * 0.55)
  topGlow.addColorStop(0, 'rgba(255,248,230,0.9)')
  topGlow.addColorStop(1, 'rgba(255,248,230,0)')
  ctx.fillStyle = topGlow
  ctx.fillRect(0, 0, w, h * 0.35)

  const redCorner = ctx.createRadialGradient(w, 0, 0, w, 0, w * 0.4)
  redCorner.addColorStop(0, 'rgba(184,58,58,0.12)')
  redCorner.addColorStop(1, 'rgba(184,58,58,0)')
  ctx.fillStyle = redCorner
  ctx.fillRect(w * 0.5, 0, w * 0.5, h * 0.35)

  const greenCorner = ctx.createRadialGradient(0, h, 0, 0, h, w * 0.4)
  greenCorner.addColorStop(0, 'rgba(30,74,53,0.14)')
  greenCorner.addColorStop(1, 'rgba(30,74,53,0)')
  ctx.fillStyle = greenCorner
  ctx.fillRect(0, h * 0.55, w * 0.5, h * 0.45)

  // 细雪点
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  const flakes = [
    [0.12, 0.18, 1.4],
    [0.38, 0.42, 1.1],
    [0.72, 0.22, 1.3],
    [0.88, 0.58, 1.0],
    [0.24, 0.78, 1.2],
    [0.56, 0.88, 1.15],
    [0.45, 0.12, 0.9],
    [0.66, 0.7, 1.05],
    [0.18, 0.52, 0.95],
    [0.82, 0.36, 1.1],
  ] as const
  for (const [fx, fy, r] of flakes) {
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 4; col++) {
        const x = ((fx + col * 0.23) % 1) * w
        const y = ((fy + row * 0.16) % 1) * h
        ctx.beginPath()
        ctx.arc(x, y, r * SCALE, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // 双线描边
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.45)'
  ctx.lineWidth = 3 * SCALE
  ctx.strokeRect(10 * SCALE, 10 * SCALE, w - 20 * SCALE, h - 20 * SCALE)
  ctx.strokeStyle = 'rgba(30, 74, 53, 0.22)'
  ctx.lineWidth = 8 * SCALE
  ctx.strokeRect(18 * SCALE, 18 * SCALE, w - 36 * SCALE, h - 36 * SCALE)
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.28)'
  ctx.lineWidth = 1.5 * SCALE
  ctx.strokeRect(26 * SCALE, 26 * SCALE, w - 52 * SCALE, h - 52 * SCALE)

  // 顶缘彩灯点
  const bulbColors = ['#1e4a35', '#b83a3a', '#c9a227', '#1e4a35', '#b83a3a']
  const gy = 14 * SCALE
  for (let i = 0; i < 18; i++) {
    const bx = 48 * SCALE + ((w - 96 * SCALE) * i) / 17
    ctx.fillStyle = bulbColors[i % bulbColors.length]!
    ctx.beginPath()
    ctx.arc(bx, gy, 2.4 * SCALE, 0, Math.PI * 2)
    ctx.fill()
  }

  drawHollyCorner(ctx, 4 * SCALE, 4 * SCALE, false, false)
  drawHollyCorner(ctx, w - 4 * SCALE, 4 * SCALE, true, false)
  drawHollyCorner(ctx, 4 * SCALE, h - 4 * SCALE, false, true)
  drawHollyCorner(ctx, w - 4 * SCALE, h - 4 * SCALE, true, true)
}

export async function composeChristmasLetterPngBlob(
  letter: ChristmasLetterResult,
  characterName: string,
  opts?: {
    fontStack?: string
    view?: ChristmasLetterViewMode
  },
): Promise<Blob> {
  const view = opts?.view ?? 'original'
  const fontStack =
    opts?.fontStack?.trim() || resolveChristmasLetterHandFontStack(letter, view)
  await ensureChristmasLetterFontsLoaded(letter, view)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法创建画布')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const measure = document.createElement('canvas').getContext('2d')
  if (!measure) throw new Error('无法测量文字')

  const bodyPx = clampChristmasLetterBodyFontPx(letter.bodyFontPx)
  const BODY_SIZE = bodyPx * SCALE
  const LINE_H = Math.round(bodyPx * 1.9 * SCALE)
  const TITLE_SIZE = Math.round((bodyPx + 4) * SCALE)

  const bodyFont = `${BODY_SIZE}px ${fontStack}`
  const titleFont = `600 ${TITLE_SIZE}px ${fontStack}`
  const maxTextW = W - PAD_X - 28 * SCALE
  const textLeft = PAD_X

  measure.font = titleFont
  const titleLines = wrapLines(measure, letter.title || '写给你的圣诞节', maxTextW, false)

  measure.font = bodyFont
  const greetingLines = letter.greeting ? wrapLines(measure, letter.greeting, maxTextW, false) : []
  const bodySegments = parseChristmasLetterSegments(ensureChristmasStickersInBody(letter.body))
  const signatureLines = [
    ...(letter.signature ? wrapLines(measure, letter.signature, maxTextW, false) : []),
    ...(letter.signedAt ? [letter.signedAt] : []),
  ]

  // 与预览一致：约 64 CSS px 手账贴 + 胶条，正文环绕
  const stickerSize = 64 * SCALE
  const stickerGap = 10 * SCALE

  type HeaderBlock = {
    lines: string[]
    font: string
    align: CanvasTextAlign
    color: string
    gapAfter: number
  }

  const headerBlocks: HeaderBlock[] = [
    {
      lines: ['FIRST CHRISTMAS LETTER'],
      font: `${12 * SCALE}px ${UI_FONT_STACK}`,
      align: 'center',
      color: 'rgba(30,74,53,0.55)',
      gapAfter: 14 * SCALE,
    },
    {
      lines: titleLines,
      font: titleFont,
      align: 'center',
      color: '#14241c',
      gapAfter: 22 * SCALE,
    },
    {
      lines: [`—— ${characterName || 'TA'}`],
      font: `${15 * SCALE}px ${UI_FONT_STACK}`,
      align: 'center',
      color: 'rgba(30,74,53,0.5)',
      gapAfter: 28 * SCALE,
    },
    {
      lines: greetingLines,
      font: bodyFont,
      align: 'left',
      color: '#243028',
      gapAfter: 16 * SCALE,
    },
  ]

  type BodyDrawItem =
    | { kind: 'line'; text: string; x: number; y: number }
    | {
        kind: 'sticker'
        sticker: ChristmasStickerKind
        x: number
        y: number
        size: number
        tilt: number
      }

  /** 正文：贴纸 float + 文字环绕（纯图形，无字） */
  const layoutBodyFlow = (startY: number): { items: BodyDrawItem[]; endY: number } => {
    const items: BodyDrawItem[] = []
    let y = startY
    let stickerIdx = 0
    let floatUntilY = -1
    let floatSide: 'left' | 'right' = 'left'
    let floatW = 0

    const emitCharsAsLines = (raw: string, indentFirst: boolean) => {
      const chunks = String(raw ?? '').replace(/\r/g, '').split('\n')
      chunks.forEach((chunk, ci) => {
        let cur = indentFirst && ci === 0 ? '　　' : ''
        const flush = () => {
          if (!cur) return
          const narrowing = y < floatUntilY
          const leftPad = narrowing && floatSide === 'left' ? floatW + stickerGap : 0
          const rightPad = narrowing && floatSide === 'right' ? floatW + stickerGap : 0
          const maxW = maxTextW - leftPad - rightPad
          // 若当前行超宽则拆
          while (measure.measureText(cur).width > maxW && cur.length > 1) {
            let cut = cur.length
            while (cut > 1 && measure.measureText(cur.slice(0, cut)).width > maxW) cut -= 1
            const piece = cur.slice(0, cut)
            items.push({ kind: 'line', text: piece, x: textLeft + leftPad, y })
            y += LINE_H
            cur = cur.slice(cut)
          }
          items.push({ kind: 'line', text: cur, x: textLeft + leftPad, y })
          y += LINE_H
          cur = ''
        }
        for (const ch of chunk) {
          const next = cur + ch
          const narrowing = y < floatUntilY
          const leftPad = narrowing && floatSide === 'left' ? floatW + stickerGap : 0
          const rightPad = narrowing && floatSide === 'right' ? floatW + stickerGap : 0
          const maxW = Math.max(40 * SCALE, maxTextW - leftPad - rightPad)
          if (measure.measureText(next).width > maxW && cur) {
            items.push({ kind: 'line', text: cur, x: textLeft + leftPad, y })
            y += LINE_H
            cur = ch
          } else {
            cur = next
          }
        }
        flush()
        if (ci < chunks.length - 1) {
          // 显式换行多留一点
          y += Math.round(LINE_H * 0.15)
        }
      })
    }

    for (const seg of bodySegments) {
      if (seg.type === 'sticker') {
        floatSide = stickerIdx % 2 === 0 ? 'left' : 'right'
        floatW = stickerSize
        floatUntilY = y + stickerSize + 4 * SCALE
        const sx = floatSide === 'left' ? textLeft : textLeft + maxTextW - stickerSize
        items.push({
          kind: 'sticker',
          sticker: seg.kind,
          x: sx,
          y,
          size: stickerSize,
          tilt: floatSide === 'left' ? -0.12 : 0.11,
        })
        stickerIdx += 1
        continue
      }
      if (!seg.text) continue
      emitCharsAsLines(seg.text, true)
      y += Math.round(LINE_H * 0.25)
    }

    return { items, endY: y }
  }

  // 先估高：用假 startY 走一遍
  const bodyProbe = layoutBodyFlow(0)
  let headerH = 0
  for (const b of headerBlocks) {
    headerH += b.lines.length * LINE_H + (b.lines.length ? b.gapAfter : 0)
  }
  const sigH = signatureLines.length * LINE_H
  const h = Math.min(
    MAX_H,
    Math.max(960 * SCALE, PAD_Y * 2 + headerH + bodyProbe.endY + sigH + 64 * SCALE),
  )
  canvas.width = W
  canvas.height = h

  drawPaperBackground(ctx, W, h)
  ctx.textBaseline = 'top'

  const drawTapeStrip = (
    x: number,
    y: number,
    w: number,
    h: number,
    rot: number,
    opacity = 0.88,
  ) => {
    ctx.save()
    ctx.translate(x + w / 2, y + h / 2)
    ctx.rotate(rot)
    ctx.globalAlpha = opacity
    const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2)
    grad.addColorStop(0, 'rgba(255,255,255,0.35)')
    grad.addColorStop(0.45, 'rgba(230,220,190,0.5)')
    grad.addColorStop(1, 'rgba(210,198,160,0.42)')
    ctx.fillStyle = grad
    ctx.strokeStyle = 'rgba(160,145,110,0.35)'
    ctx.lineWidth = 1 * SCALE
    roundRect(ctx, -w / 2, -h / 2, w, h, 1 * SCALE)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  const drawStickerIconOnly = (
    kind: ChristmasStickerKind,
    x: number,
    y: number,
    size: number,
    tilt: number,
  ) => {
    const accent = christmasStickerAccent(kind)
    const cx = x + size / 2
    const cy = y + size / 2
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(tilt)
    ctx.translate(-cx, -cy)

    // 纸质底 + 轻阴影
    ctx.shadowColor = 'rgba(40,30,20,0.22)'
    ctx.shadowBlur = 4 * SCALE
    ctx.shadowOffsetY = 2 * SCALE
    ctx.fillStyle = accent.bg
    ctx.strokeStyle = accent.border
    ctx.lineWidth = 1.5 * SCALE
    roundRect(ctx, x + 2 * SCALE, y + 2 * SCALE, size - 4 * SCALE, size - 4 * SCALE, 6 * SCALE)
    ctx.fill()
    ctx.stroke()
    ctx.shadowColor = 'transparent'

    // 纸面高光
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 1.5 * SCALE
    ctx.beginPath()
    ctx.moveTo(x + size * 0.2, y + size * 0.16)
    ctx.lineTo(x + size * 0.78, y + size * 0.16)
    ctx.stroke()

    ctx.fillStyle = accent.ink
    ctx.strokeStyle = accent.ink
    ctx.lineWidth = 2 * SCALE
    ctx.lineCap = 'round'
    const s = size
    if (kind === '雪花') {
      ctx.beginPath()
      ctx.moveTo(cx, cy - s * 0.26)
      ctx.lineTo(cx, cy + s * 0.26)
      ctx.moveTo(cx - s * 0.22, cy - s * 0.13)
      ctx.lineTo(cx + s * 0.22, cy + s * 0.13)
      ctx.moveTo(cx + s * 0.22, cy - s * 0.13)
      ctx.lineTo(cx - s * 0.22, cy + s * 0.13)
      ctx.stroke()
    } else if (kind === '星星') {
      ctx.beginPath()
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
        const px = cx + Math.cos(a) * s * 0.26
        const py = cy + Math.sin(a) * s * 0.26
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
        const a2 = a + Math.PI / 5
        ctx.lineTo(cx + Math.cos(a2) * s * 0.11, cy + Math.sin(a2) * s * 0.11)
      }
      ctx.closePath()
      ctx.fill()
    } else if (kind === '小礼物') {
      roundRect(ctx, cx - s * 0.2, cy - s * 0.06, s * 0.4, s * 0.3, 2 * SCALE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx, cy - s * 0.06)
      ctx.lineTo(cx, cy + s * 0.24)
      ctx.moveTo(cx - s * 0.2, cy + s * 0.06)
      ctx.lineTo(cx + s * 0.2, cy + s * 0.06)
      ctx.stroke()
    } else if (kind === '冬青') {
      ctx.beginPath()
      ctx.ellipse(cx - s * 0.08, cy - s * 0.02, s * 0.14, s * 0.1, -0.4, 0, Math.PI * 2)
      ctx.ellipse(cx + s * 0.08, cy, s * 0.14, s * 0.1, 0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#b83a3a'
      ctx.beginPath()
      ctx.arc(cx - s * 0.04, cy + s * 0.14, s * 0.05, 0, Math.PI * 2)
      ctx.arc(cx + s * 0.06, cy + s * 0.16, s * 0.045, 0, Math.PI * 2)
      ctx.fill()
    } else if (kind === '拐杖糖') {
      ctx.beginPath()
      ctx.moveTo(cx - s * 0.06, cy + s * 0.26)
      ctx.lineTo(cx - s * 0.06, cy - s * 0.02)
      ctx.arc(cx + s * 0.04, cy - s * 0.02, s * 0.1, Math.PI, 0, true)
      ctx.stroke()
    } else if (kind === '铃铛') {
      ctx.beginPath()
      ctx.moveTo(cx - s * 0.16, cy + s * 0.12)
      ctx.quadraticCurveTo(cx - s * 0.18, cy - s * 0.12, cx, cy - s * 0.18)
      ctx.quadraticCurveTo(cx + s * 0.18, cy - s * 0.12, cx + s * 0.16, cy + s * 0.12)
      ctx.closePath()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy + s * 0.18, s * 0.04, 0, Math.PI * 2)
      ctx.fill()
    } else if (kind === '袜子') {
      roundRect(ctx, cx - s * 0.1, cy - s * 0.22, s * 0.2, s * 0.2, 2 * SCALE)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx - s * 0.1, cy - s * 0.02)
      ctx.lineTo(cx - s * 0.1, cy + s * 0.12)
      ctx.quadraticCurveTo(cx + s * 0.22, cy + s * 0.2, cx + s * 0.18, cy + s * 0.06)
      ctx.stroke()
    } else {
      // 姜饼人：头 + 身体，避免画成一团「咖啡杯」
      ctx.beginPath()
      ctx.arc(cx, cy - s * 0.14, s * 0.1, 0, Math.PI * 2)
      ctx.fill()
      roundRect(ctx, cx - s * 0.12, cy - s * 0.04, s * 0.24, s * 0.28, 4 * SCALE)
      ctx.fill()
      ctx.fillStyle = '#5a3a22'
      ctx.beginPath()
      ctx.arc(cx - s * 0.04, cy - s * 0.15, s * 0.018, 0, Math.PI * 2)
      ctx.arc(cx + s * 0.04, cy - s * 0.15, s * 0.018, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#5a3a22'
      ctx.lineWidth = 1.4 * SCALE
      ctx.beginPath()
      ctx.arc(cx, cy - s * 0.1, s * 0.04, 0.15 * Math.PI, 0.85 * Math.PI)
      ctx.stroke()
    }

    // 胶条：斜压上缘 + 角上一小条，像手贴
    drawTapeStrip(x + size * 0.18, y - 2 * SCALE, size * 0.52, 7 * SCALE, -0.28, 0.9)
    drawTapeStrip(x - 1 * SCALE, y + size * 0.62, size * 0.28, 6 * SCALE, 0.85, 0.72)

    ctx.restore()
  }

  let y = PAD_Y + 8 * SCALE
  for (const b of headerBlocks) {
    if (!b.lines.length) continue
    ctx.font = b.font
    ctx.fillStyle = b.color
    ctx.textAlign = b.align
    const x = b.align === 'center' ? W / 2 : b.align === 'right' ? W - 28 * SCALE : textLeft
    for (const line of b.lines) {
      if (y + LINE_H > h - 36 * SCALE) break
      ctx.fillText(line, x, y - BODY_SIZE * 0.12)
      y += LINE_H
    }
    y += b.gapAfter
  }

  const bodyLayout = layoutBodyFlow(y)
  ctx.font = bodyFont
  ctx.fillStyle = '#243028'
  ctx.textAlign = 'left'
  for (const item of bodyLayout.items) {
    if (item.kind === 'sticker') {
      drawStickerIconOnly(item.sticker, item.x, item.y, item.size, item.tilt)
      continue
    }
    if (item.y + LINE_H > h - 36 * SCALE) break
    ctx.fillText(item.text, item.x, item.y - BODY_SIZE * 0.12)
  }
  y = bodyLayout.endY + 18 * SCALE

  ctx.font = bodyFont
  ctx.fillStyle = '#3a4a40'
  ctx.textAlign = 'right'
  for (const line of signatureLines) {
    if (y + LINE_H > h - 36 * SCALE) break
    ctx.fillText(line, W - 28 * SCALE, y - BODY_SIZE * 0.12)
    y += LINE_H
  }

  ctx.textAlign = 'center'
  ctx.font = `${14 * SCALE}px ${UI_FONT_STACK}`
  ctx.fillStyle = 'rgba(30,74,53,0.35)'
  ctx.fillText('Lumi · 圣诞礼物', W / 2, h - 28 * SCALE)

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('导出图片失败'))
      },
      'image/png',
    )
  })
}

export type SaveChristmasLetterResult = {
  ok: boolean
  message?: string
  previewUrl?: string
  /** 多图预览（原文 + 中文等） */
  previewUrls?: string[]
}

export type ChristmasLetterAlbumVariant = {
  letter: ChristmasLetterResult
  /** 文件名后缀，如「原文」「中文」 */
  label: string
  /** 导出用字族；缺省按 languageCode + view 推断 */
  fontStack?: string
  view?: ChristmasLetterViewMode
}

async function sharePngsToPhotos(
  items: Array<{ blob: Blob; filename: string }>,
): Promise<'shared' | 'cancelled' | 'unavailable'> {
  if (typeof navigator.share !== 'function') return 'unavailable'
  const files = items.map((it) => new File([it.blob], it.filename, { type: 'image/png' }))
  const data: ShareData = { files, title: '圣诞手写信' }
  try {
    if (typeof navigator.canShare === 'function' && !navigator.canShare(data)) {
      // 部分浏览器只支持单文件：逐张尝试
      if (files.length > 1) {
        for (const file of files) {
          const one: ShareData = { files: [file], title: file.name }
          if (typeof navigator.canShare === 'function' && !navigator.canShare(one)) {
            return 'unavailable'
          }
          await navigator.share(one)
        }
        return 'shared'
      }
      return 'unavailable'
    }
    await navigator.share(data)
    return 'shared'
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') return 'cancelled'
    return 'unavailable'
  }
}

export async function saveChristmasLetterToAlbum(
  letter: ChristmasLetterResult,
  characterName: string,
): Promise<SaveChristmasLetterResult> {
  return saveChristmasLetterVariantsToAlbum([{ letter, label: '原文' }], characterName)
}

/** 保存一张或多张手写信长图（如原文 + 中文译本） */
export async function saveChristmasLetterVariantsToAlbum(
  variants: ChristmasLetterAlbumVariant[],
  characterName: string,
): Promise<SaveChristmasLetterResult> {
  if (!variants.length) return { ok: false, message: '没有可保存的手写信' }
  try {
    const composed = await Promise.all(
      variants.map(async (v) => {
        const blob = await composeChristmasLetterPngBlob(v.letter, characterName, {
          fontStack: v.fontStack,
          view: v.view,
        })
        const safe = (v.label || '手写信').replace(/[\\/:*?"<>|]/g, '').trim() || '手写信'
        return { blob, filename: `圣诞手写信-${safe}.png`, label: safe }
      }),
    )
    const share = await sharePngsToPhotos(composed)
    if (share === 'shared') {
      return {
        ok: true,
        message:
          composed.length > 1
            ? `已唤起系统分享（${composed.length} 张）。请在菜单选择「存储图像」到相册`
            : '请在系统菜单选择「存储图像」到相册',
      }
    }
    if (share === 'cancelled') {
      return { ok: false, message: '已取消保存' }
    }
    const previewUrls = composed.map((c) => URL.createObjectURL(c.blob))
    return {
      ok: true,
      previewUrl: previewUrls[0],
      previewUrls,
      message:
        previewUrls.length > 1
          ? `共 ${previewUrls.length} 张：请分别长按图片，选择「存储图像 / 保存图片」到系统相册`
          : '长按图片，选择「存储图像 / 保存图片」到系统相册',
    }
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : '保存失败' }
  }
}
