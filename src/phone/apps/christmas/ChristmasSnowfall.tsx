/**
 * 圣诞落雪：持续飘落在最前景；pointer-events:none，不挡点击
 */

import { motion } from 'framer-motion'

type Flake = {
  left: string
  size: number
  opacity: number
  duration: number
  delay: number
  drift: number
  soft: boolean
}

function buildFlakes(count: number): Flake[] {
  const out: Flake[] = []
  for (let i = 0; i < count; i++) {
    out.push({
      left: `${(i * 37 + 11) % 100}%`,
      size: 2.5 + (i % 5) * 1.15 + (i % 3 === 0 ? 1.8 : 0),
      opacity: 0.45 + (i % 6) * 0.08,
      duration: 6.8 + (i % 9) * 0.95,
      delay: (i % 13) * 0.35,
      drift: ((i % 9) - 4) * 22,
      soft: i % 4 !== 0,
    })
  }
  return out
}

const FLAKES = buildFlakes(56)

export function ChristmasSnowfall(props: {
  className?: string
  /** 略淡一点；仍保证在奶油信纸上可见 */
  muted?: boolean
}) {
  const { className = '', muted = false } = props
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden
      style={{ zIndex: 24 }}
    >
      {FLAKES.map((f, i) => {
        const opacity = muted ? Math.min(0.85, f.opacity * 0.92) : f.opacity
        return (
          <motion.span
            key={i}
            className="absolute"
            style={{
              left: f.left,
              top: -16,
              width: f.size,
              height: f.size,
              borderRadius: f.soft ? 999 : 2,
              background: f.soft
                ? 'rgba(255, 255, 255, 0.95)'
                : 'rgba(255, 248, 230, 0.98)',
              opacity,
              boxShadow: f.soft
                ? '0 0 5px rgba(255,255,255,0.75), 0 1px 2px rgba(30,50,40,0.18)'
                : '0 0 7px rgba(232, 213, 163, 0.7), 0 1px 2px rgba(30,50,40,0.2)',
            }}
            animate={{
              y: ['0vh', '120vh'],
              x: [0, f.drift * 0.4, f.drift],
              rotate: f.soft ? 0 : [0, 50, 130],
            }}
            transition={{
              duration: f.duration,
              delay: f.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )
      })}
    </div>
  )
}
