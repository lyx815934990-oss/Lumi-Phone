/**
 * 聊天顶栏统一「三点」溢出菜单：剧情时间 / 日夜切换 / 通话 / 聊天设置。
 * 体征监测改走加号功能面板，不在此菜单。
 * 菜单经 portal 挂到手机壳，避免顶栏 overflow / 毛玻璃层裁切。
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Pressable } from '../../components/Pressable'

export type ChatHeaderOverflowTokens = {
  ink: string
  muted: string
  soft: string
  surface: string
  line: string
  popout: string
  font?: string
  radius?: number
  shadow?: string
  /** 开关开态色；默认 #23A55A */
  toggleOn?: string
}

export type ChatHeaderNightModeControl = {
  on: boolean
  onChange: (night: boolean) => void
}

function resolvePhoneShell(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  return (
    (document.querySelector('[data-phone-shell="true"]') as HTMLElement | null) ||
    (document.querySelector('[data-phone-shell]') as HTMLElement | null) ||
    document.body
  )
}

export function ChatHeaderOverflowMenu({
  tokens,
  onOpenSettings,
  onOpenTimeSettings,
  onOpenVoiceCall,
  nightMode,
  timeLabel,
  renderTrigger,
}: {
  tokens: ChatHeaderOverflowTokens
  onOpenSettings: () => void
  onOpenTimeSettings?: () => void
  onOpenVoiceCall?: () => void
  nightMode?: ChatHeaderNightModeControl
  /** 剧情时间右侧小字，如 21:36 */
  timeLabel?: string
  renderTrigger: (args: {
    open: boolean
    toggle: () => void
    triggerRef: React.RefObject<HTMLButtonElement | null>
  }) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [portalPos, setPortalPos] = useState<{ top: number; right: number } | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerWrapRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const radius = tokens.radius ?? 10
  const toggleOn = tokens.toggleOn ?? '#23A55A'

  const updatePortalPos = () => {
    const triggerEl = triggerWrapRef.current
    const shell = resolvePhoneShell()
    if (!triggerEl || !shell) return
    const triggerRect = triggerEl.getBoundingClientRect()
    const shellRect = shell.getBoundingClientRect()
    setPortalPos({
      top: triggerRect.bottom - shellRect.top + 4,
      right: shellRect.right - triggerRect.right,
    })
  }

  useLayoutEffect(() => {
    if (!open) {
      setPortalPos(null)
      return
    }
    updatePortalPos()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onReposition = () => updatePortalPos()
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    const vv = window.visualViewport
    vv?.addEventListener('resize', onReposition)
    vv?.addEventListener('scroll', onReposition)
    return () => {
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
      vv?.removeEventListener('resize', onReposition)
      vv?.removeEventListener('scroll', onReposition)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target
      if (!(t instanceof Node)) return
      if (wrapRef.current?.contains(t)) return
      if (menuRef.current?.contains(t)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const rowBase: CSSProperties = {
    color: tokens.ink,
    fontFamily: tokens.font,
    fontSize: 14,
    fontWeight: 500,
    borderBottom: `1px solid ${tokens.line}`,
  }

  const shell = typeof document !== 'undefined' ? resolvePhoneShell() : null

  const menu =
    open && portalPos && shell
      ? createPortal(
          <AnimatePresence>
            <motion.div
              ref={menuRef}
              role="menu"
              aria-label="聊天菜单"
              initial={{ opacity: 0, scale: 0.92, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -4 }}
              transition={{ type: 'spring', stiffness: 480, damping: 32, mass: 0.7 }}
              className="absolute z-[680] w-[212px] origin-top-right overflow-hidden"
              style={{
                top: portalPos.top,
                right: portalPos.right,
                background: tokens.popout,
                border: `1px solid ${tokens.line}`,
                borderRadius: radius,
                boxShadow: tokens.shadow ?? '0 8px 24px rgba(0,0,0,0.18)',
                fontFamily: tokens.font,
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              {onOpenTimeSettings ? (
                <Pressable
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    onOpenTimeSettings()
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left active:opacity-80"
                  style={rowBase}
                >
                  <ClockGlyph color={tokens.soft} />
                  <span className="min-w-0 flex-1">剧情时间</span>
                  {timeLabel ? (
                    <span
                      style={{ color: tokens.muted, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}
                    >
                      {timeLabel}
                    </span>
                  ) : null}
                </Pressable>
              ) : null}

              {nightMode ? (
                <div
                  className="flex w-full items-center gap-2.5 px-3 py-2.5"
                  style={rowBase}
                  role="menuitem"
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <DayNightGlyph night={nightMode.on} color={tokens.soft} />
                  <span className="min-w-0 flex-1">夜间模式</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={nightMode.on}
                    aria-label="夜间模式"
                    onClick={() => nightMode.onChange(!nightMode.on)}
                    className="relative inline-flex h-6 w-11 items-center"
                    style={{
                      background: nightMode.on ? toggleOn : tokens.muted,
                      borderRadius: 999,
                      transition: 'background 150ms ease',
                    }}
                  >
                    <span
                      className="absolute h-4 w-4 rounded-full bg-white"
                      style={{
                        left: nightMode.on ? 22 : 4,
                        transition: 'left 150ms ease',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
                      }}
                    />
                  </button>
                </div>
              ) : null}

              {onOpenVoiceCall ? (
                <Pressable
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    onOpenVoiceCall()
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left active:opacity-80"
                  style={rowBase}
                >
                  <PhoneGlyph color={tokens.soft} />
                  <span className="min-w-0 flex-1">音视频通话</span>
                </Pressable>
              ) : null}

              <Pressable
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  onOpenSettings()
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left active:opacity-80"
                style={{
                  color: tokens.ink,
                  fontFamily: tokens.font,
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                <SettingsGlyph color={tokens.soft} />
                <span className="min-w-0 flex-1">聊天设置</span>
              </Pressable>
            </motion.div>
          </AnimatePresence>,
          shell,
        )
      : null

  return (
    <div className="relative flex shrink-0 items-center" ref={wrapRef}>
      <div ref={triggerWrapRef} className="flex items-center">
        {renderTrigger({
          open,
          toggle: () => setOpen((v) => !v),
          triggerRef,
        })}
      </div>
      {menu}
    </div>
  )
}

function ClockGlyph({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" stroke={color} strokeWidth="2" />
      <path d="M12 8v4l2.5 1.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function DayNightGlyph({ night, color }: { night: boolean; color: string }) {
  if (night) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M21 14.5A8.5 8.5 0 1110.5 3 7 7 0 0021 14.5z"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke={color} strokeWidth="2" />
      <path
        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function PhoneGlyph({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3.5 5.5c0 8 6.5 14.5 14.5 14.5l2-3.5-4-2-1.5 1.5c-2.2-1-4-2.8-5-5L11 9.5l-2-4H5.5z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SettingsGlyph({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
      <path
        d="M12 3.5v2.2M12 18.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** 通用三点触发图标 */
export function ChatHeaderMoreDots({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="5" cy="12" r="1.6" fill={color} />
      <circle cx="12" cy="12" r="1.6" fill={color} />
      <circle cx="19" cy="12" r="1.6" fill={color} />
    </svg>
  )
}
