import { AnimatePresence, motion, useAnimation, type Transition } from 'framer-motion'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/** 新角标出现：弹簧弹出（带 overshoot） */
const APPEAR_SPRING: Transition = { type: 'spring', stiffness: 320, damping: 12 }
/** 数字变化：弹到 1.2x 再弹回 */
const PULSE_SPRING: Transition = { type: 'spring', stiffness: 320, damping: 14 }

/**
 * 未读红点角标弹跳：
 * - 从无到有：scale 0 → 1（刚度 320 / 阻尼 12，带轻微过冲）
 * - 数字变化：弹到 1.2x 再弹回 1
 */
export function UnreadBadgeBounce({
  count,
  children,
  className,
  style,
  title,
  'aria-label': ariaLabel,
}: {
  /** ≤0 时不渲染 */
  count: number
  children?: ReactNode
  className?: string
  style?: CSSProperties
  title?: string
  'aria-label'?: string
}) {
  const safe = Math.max(0, Math.floor(count))
  const prevRef = useRef<number | null>(null)
  const controls = useAnimation()

  useEffect(() => {
    if (safe <= 0) {
      prevRef.current = 0
      return
    }
    const prev = prevRef.current
    if (prev == null || prev <= 0) {
      void controls.start({ scale: 1, transition: APPEAR_SPRING })
    } else if (prev !== safe) {
      void controls.start({ scale: [1, 1.2, 1], transition: PULSE_SPRING })
    }
    prevRef.current = safe
  }, [safe, controls])

  return (
    <AnimatePresence>
      {safe > 0 ? (
        <motion.span
          key="unread-badge"
          className={className}
          style={style}
          title={title}
          aria-label={ariaLabel}
          initial={{ scale: 0 }}
          animate={controls}
          exit={{ scale: 0, opacity: 0, transition: { duration: 0.14 } }}
        >
          {children}
        </motion.span>
      ) : null}
    </AnimatePresence>
  )
}
