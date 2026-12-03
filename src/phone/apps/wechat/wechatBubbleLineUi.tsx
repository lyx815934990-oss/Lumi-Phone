/** LINE 风格气泡 UI 辅助（顶角尾巴、颜色、外置时间、已读） */

import type { CSSProperties } from 'react'
import { PhoneMixedLatinNumText } from '../../phoneMixedLatinNumText'

/** 官方品牌绿（发送钮等） */
export const LINE_BRAND_GREEN = '#06C755'
/** 己方气泡（截图同款亮绿） */
export const LINE_SELF_BUBBLE = '#92E35A'
/** 对方气泡 */
export const LINE_OTHER_BUBBLE = '#FFFFFF'
/** 经典聊天室蓝灰底（与顶栏同色无缝） */
export const LINE_CHAT_BG = '#99ADD1'
/** 输入栏白底 */
export const LINE_CHROME_BG = '#FFFFFF'
/** 输入胶囊灰底 */
export const LINE_COMPOSER_FIELD_BG = '#F0F0F0'
/** 外置时间 / 已读灰 */
export const LINE_META_GRAY = '#6B7280'

export function formatLineExternalTime(tsMs: number): string {
  const d = new Date(tsMs)
  if (!Number.isFinite(d.getTime())) return '00:00'
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * LINE 外置元信息：己方为「已读」叠在时间上方（贴气泡左侧）；
 * 对方仅显示时间（贴气泡右侧）。
 */
export function LineExternalMeta({
  timeLabel,
  isSelf,
  showReadReceipt = false,
}: {
  timeLabel: string
  isSelf: boolean
  /** 己方已读回执「已读」 */
  showReadReceipt?: boolean
}) {
  return (
    <span
      className={`flex shrink-0 flex-col self-end pb-0.5 leading-none ${
        isSelf ? 'items-end' : 'items-start'
      }`}
      aria-hidden
    >
      {isSelf && showReadReceipt ? (
        <span className="mb-0.5 text-[10px] font-medium" style={{ color: LINE_META_GRAY }}>
          已读
        </span>
      ) : null}
      <span className="text-[10px]" style={{ color: LINE_META_GRAY }}>
        <PhoneMixedLatinNumText text={timeLabel} />
      </span>
    </span>
  )
}

/**
 * LINE 气泡圆角：有顶角尾巴时顶外侧直角，让尾巴竖边与本体连成一体。
 */
export function lineBubbleCornerRadius(
  isSelf: boolean,
  radiusPx: number,
  showTail: boolean,
): string {
  const r = `${Math.max(0, radiusPx)}px`
  if (!showTail) return r
  if (isSelf) return `${r} 0 ${r} ${r}`
  return `0 ${r} ${r} ${r}`
}

/**
 * LINE 顶角尾巴（对照官方：从顶外侧角一体弯出，不是浮空三角）。
 * 竖边深入气泡约 4px 盖住接缝；尖端外伸约 6px。
 */
export function LineBubbleTail({
  isSelf,
  bubbleColor,
}: {
  isSelf: boolean
  bubbleColor: string
}) {
  const w = 10
  const h = 11
  // width=10、外伸 6 → 内侧压进 4px，吃掉亚像素缝
  const pos: CSSProperties = isSelf
    ? { top: 0, right: -6 }
    : { top: 0, left: -6 }

  /**
   * 对方：右缘竖边贴进气泡内侧，顶边齐平，再向左弯成尖耳。
   * 己方镜像。
   */
  const path = isSelf
    ? 'M0 0 L0 11 C1.6 7.4 3.2 4.2 5.2 2.1 C6.6 1 8.2 0.35 10 0 Z'
    : 'M10 0 L10 11 C8.4 7.4 6.8 4.2 4.8 2.1 C3.4 1 1.8 0.35 0 0 Z'

  return (
    <span
      aria-hidden
      data-wx-bubble-tail
      data-wx-bubble-tail-style="line"
      data-wx-bubble-tail-anchor="top"
      className="pointer-events-none absolute z-[4] block"
      style={pos}
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 10 11"
        className="block overflow-visible"
        shapeRendering="geometricPrecision"
      >
        <path d={path} fill={bubbleColor} />
      </svg>
    </span>
  )
}
