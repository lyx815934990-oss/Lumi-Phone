import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion } from 'framer-motion'

const SPRING = { type: 'spring' as const, stiffness: 200, damping: 14 }
const TRACK_COLOR_MS = 280

export type ElasticCapsuleSwitchProps = {
  checked: boolean
  onChange?: (next: boolean) => void
  onToggle?: () => void
  disabled?: boolean
  pending?: boolean
  'aria-label'?: string
  className?: string
  /** 轨道宽，默认 52 */
  width?: number
  /** 轨道高，默认 32 */
  height?: number
  /** 圆钮直径，默认 24 */
  thumbSize?: number
  /** 圆钮相对轨道的内边距，默认 4 */
  thumbInset?: number
  /** 开启轨道色（配色不变，由调用方传入） */
  onColor?: string
  /** 关闭轨道色 */
  offColor?: string
  /** 圆钮颜色 */
  thumbColor?: string
  thumbClassName?: string
  trackStyle?: CSSProperties
}

/**
 * 胶囊滑块：配色由调用方决定；动效统一为
 * - 滑动中圆钮横向拉长至 1.35×，到位后弹簧收回（刚度 200 / 阻尼 14）
 * - 轨道底色 280ms 过渡
 */
export function ElasticCapsuleSwitch({
  checked,
  onChange,
  onToggle,
  disabled = false,
  pending = false,
  'aria-label': ariaLabel,
  className = '',
  width = 52,
  height = 32,
  thumbSize = 24,
  thumbInset = 4,
  onColor = '#000000',
  offColor = '#cccccc',
  thumbColor = '#ffffff',
  thumbClassName = '',
  trackStyle,
}: ElasticCapsuleSwitchProps) {
  const [stretching, setStretching] = useState(false)
  const mountedRef = useRef(false)
  const travel = Math.max(0, width - thumbSize - thumbInset * 2)
  const top = Math.max(0, (height - thumbSize) / 2)

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      return
    }
    setStretching(true)
    const t = window.setTimeout(() => setStretching(false), 160)
    return () => window.clearTimeout(t)
  }, [checked])

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-busy={pending || undefined}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        if (disabled) return
        if (onToggle) onToggle()
        else onChange?.(!checked)
      }}
      className={`relative shrink-0 rounded-full outline-none ${
        disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'
      } ${className}`}
      style={{
        width,
        height,
        backgroundColor: checked ? onColor : offColor,
        transition: `background-color ${TRACK_COLOR_MS}ms ease-out`,
        ...trackStyle,
      }}
    >
      <motion.span
        className={`pointer-events-none absolute rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.18)] ${thumbClassName}`}
        style={{
          top,
          left: thumbInset,
          width: thumbSize,
          height: thumbSize,
          backgroundColor: thumbColor,
          // 往右滑时从左缘拉长，往左滑时从右缘拉长
          transformOrigin: checked ? 'left center' : 'right center',
        }}
        initial={false}
        animate={{
          x: checked ? travel : 0,
          scaleX: stretching ? 1.35 : 1,
        }}
        transition={{
          x: SPRING,
          scaleX: SPRING,
        }}
        aria-hidden
      />
      {pending ? (
        <span
          className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-black/12"
          aria-hidden
        />
      ) : null}
    </button>
  )
}
