/**
 * 选角色：一棵大圣诞树，角色头像作枝桠挂饰
 */

import { motion } from 'framer-motion'
import { resolveCharacterAvatarUrl } from '../../utils/characterAvatarUrl'
import type { Character } from '../wechat/newFriendsPersona/types'

type OrnamentSlot = {
  leftPct: number
  topPct: number
  size: number
  sway: number
  accent: 'gold' | 'crimson' | 'pine'
}

/** 按一棵树上窄下宽排布挂饰 */
function buildOrnamentSlots(count: number): OrnamentSlot[] {
  if (count <= 0) return []
  const accents: Array<OrnamentSlot['accent']> = ['gold', 'crimson', 'pine']
  const rows: number[] = []
  let left = count
  let rowSize = 1
  while (left > 0) {
    const n = Math.min(rowSize, left)
    rows.push(n)
    left -= n
    rowSize += 1
  }
  const rowCount = rows.length
  const slots: OrnamentSlot[] = []
  let idx = 0
  for (let r = 0; r < rowCount; r++) {
    const n = rows[r]!
    const t = rowCount <= 1 ? 0 : r / (rowCount - 1)
    const topPct = 14 + t * 52
    const spread = 12 + t * 32
    const size = Math.max(42, Math.min(58, 54 - Math.floor(count / 8) * 2))
    for (let j = 0; j < n; j++) {
      const x = n === 1 ? 0 : (j / (n - 1)) * 2 - 1
      slots.push({
        leftPct: 50 + x * spread,
        topPct,
        size,
        sway: ((idx * 17) % 9) * 0.08 + 0.35,
        accent: accents[idx % accents.length]!,
      })
      idx += 1
    }
  }
  return slots
}

const ACCENT = {
  gold: { rim: '#c9a227', glow: 'rgba(201,162,39,0.45)', string: '#d4b44a' },
  crimson: { rim: '#b83a3a', glow: 'rgba(184,58,58,0.4)', string: '#c45a5a' },
  pine: { rim: '#5a9a78', glow: 'rgba(90,154,120,0.4)', string: '#7ab090' },
} as const

export function ChristmasCharacterTreePick(props: {
  characters: Character[]
  savedLetterIds: ReadonlySet<string>
  onPick: (c: Character) => void
}) {
  const { characters, savedLetterIds, onPick } = props
  const slots = buildOrnamentSlots(characters.length)

  return (
    <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
      {/* 固定一棵大树的画幅 */}
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[380px] min-h-[520px]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 360 480"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <defs>
            <linearGradient id="xmas-one-tree" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4aa86a" />
              <stop offset="35%" stopColor="#2f7a4a" />
              <stop offset="70%" stopColor="#1f5a36" />
              <stop offset="100%" stopColor="#16452a" />
            </linearGradient>
            <linearGradient id="xmas-one-trunk" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4a2e18" />
              <stop offset="50%" stopColor="#8a5a32" />
              <stop offset="100%" stopColor="#3d2412" />
            </linearGradient>
            <radialGradient id="xmas-one-star" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff8e0" stopOpacity="1" />
              <stop offset="45%" stopColor="#e8d5a3" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#c9a227" stopOpacity="0" />
            </radialGradient>
            <filter id="xmas-one-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.8" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 地面光 */}
          <ellipse cx="180" cy="445" rx="140" ry="28" fill="rgba(201,162,39,0.18)" />

          {/*
            一棵大树：自下而上叠三层三角，外轮廓统一描金边，
            视觉上仍是「一棵」而不是并排多棵。
          */}
          <g filter="url(#xmas-one-glow)">
            {/* 底层最大 */}
            <path
              d="M180 168 L340 400 H20 Z"
              fill="url(#xmas-one-tree)"
              stroke="#e8d5a3"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* 中层 */}
            <path
              d="M180 108 L292 290 H68 Z"
              fill="url(#xmas-one-tree)"
              stroke="#d4b44a"
              strokeWidth="2.6"
              strokeLinejoin="round"
              opacity="0.98"
            />
            {/* 顶层 */}
            <path
              d="M180 48 L236 168 H124 Z"
              fill="url(#xmas-one-tree)"
              stroke="#c9a227"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>

          {/* 树干 */}
          <rect
            x="156"
            y="396"
            width="48"
            height="56"
            rx="5"
            fill="url(#xmas-one-trunk)"
            stroke="#c9a227"
            strokeWidth="1.5"
          />
          <rect x="130" y="448" width="100" height="14" rx="4" fill="#3a2818" stroke="#c9a22766" />

          {/* 顶星 */}
          <circle cx="180" cy="40" r="34" fill="url(#xmas-one-star)" />
          <path
            d="M180 16 L188 36 L210 39 L193 53 L198 76 L180 64 L162 76 L167 53 L150 39 L172 36 Z"
            fill="#fff1c2"
            stroke="#c9a227"
            strokeWidth="1.8"
          />

          {/* 树上彩灯（绕一棵树） */}
          {[
            [180, 95],
            [155, 130],
            [205, 130],
            [130, 185],
            [180, 175],
            [230, 185],
            [105, 245],
            [155, 235],
            [205, 235],
            [255, 245],
            [85, 310],
            [140, 300],
            [180, 295],
            [220, 300],
            [275, 310],
            [70, 365],
            [120, 355],
            [180, 350],
            [240, 355],
            [290, 365],
          ].map(([x, y], i) => {
            const color = i % 3 === 0 ? '#f0d78a' : i % 3 === 1 ? '#e85a5a' : '#f5f0e6'
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={5} fill={color} opacity={0.95} />
                <circle cx={x} cy={y} r={9} fill={color} opacity={0.2} />
              </g>
            )
          })}
        </svg>

        {/* 挂饰头像 */}
        <ul className="absolute inset-0 list-none">
          {characters.map((c, i) => {
            const slot = slots[i]
            if (!slot) return null
            const name = c.name?.trim() || c.wechatNickname?.trim() || '未命名'
            const avatar = resolveCharacterAvatarUrl({ avatarUrl: c.avatarUrl })
            const saved = savedLetterIds.has(c.id)
            const accent = ACCENT[slot.accent]
            return (
              <li
                key={c.id}
                className="absolute"
                style={{
                  left: `${slot.leftPct}%`,
                  top: `${slot.topPct}%`,
                  transform: 'translate(-50%, 0)',
                  zIndex: 2 + i,
                }}
              >
                <motion.button
                  type="button"
                  onClick={() => onPick(c)}
                  className="relative flex flex-col items-center"
                  style={{ width: slot.size + 16 }}
                  aria-label={`选择 ${name}`}
                  animate={{ rotate: [-slot.sway * 2.2, slot.sway * 2.2, -slot.sway * 2.2] }}
                  transition={{
                    duration: 3.4 + (i % 5) * 0.35,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span
                    className="mb-0.5 block h-4 w-px origin-top"
                    style={{
                      background: `linear-gradient(180deg, transparent, ${accent.string})`,
                      opacity: 0.85,
                    }}
                    aria-hidden
                  />
                  <span
                    className="mb-0.5 block size-2 rounded-full border"
                    style={{ borderColor: accent.rim, background: 'rgba(12,26,20,0.9)' }}
                    aria-hidden
                  />
                  <span
                    className="relative overflow-hidden rounded-full border-[2.5px] bg-[#0c1a14]"
                    style={{
                      width: slot.size,
                      height: slot.size,
                      borderColor: accent.rim,
                      boxShadow: `0 6px 16px rgba(0,0,0,0.45), 0 0 12px ${accent.glow}`,
                    }}
                  >
                    {avatar ? (
                      <img src={avatar} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <span
                        className="flex size-full items-center justify-center text-[15px] font-medium"
                        style={{ color: accent.rim }}
                      >
                        {name.slice(0, 1)}
                      </span>
                    )}
                  </span>
                  <span
                    className="mt-1.5 max-w-[76px] truncate rounded-[4px] px-1.5 py-0.5 text-center text-[10px] leading-tight tracking-wide"
                    style={{
                      color: '#f3ecdb',
                      background: 'rgba(12, 26, 20, 0.82)',
                      border: `1px solid ${accent.rim}66`,
                      boxShadow: '0 4px 10px rgba(0,0,0,0.28)',
                    }}
                  >
                    {name}
                  </span>
                  <span
                    className="mt-0.5 text-[9px] tracking-[0.16em]"
                    style={{ color: accent.rim, opacity: 0.9 }}
                  >
                    {saved ? '再看一次' : '领取'}
                  </span>
                </motion.button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
