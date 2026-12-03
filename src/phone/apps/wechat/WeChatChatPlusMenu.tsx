/**
 * 微信风格聊天加号扩展菜单：3 页 × 最多 8 格（2 行 4 列），横向滑动分页 + 指示器。
 */
import { useCallback, useRef, useState, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  Camera,
  CreditCard,
  EyeOff,
  Gamepad2,
  Gift,
  Heart,
  Image,
  MapPin,
  MessageSquarePlus,
  BrainCircuit,
  PhoneCall,
  PieChart,
  Play,
  RotateCcw,
  SquareTerminal,
  Smartphone,
  Star,
} from 'lucide-react'

import { Pressable } from '../../components/Pressable'
import {
  RECEIPT,
  ReceiptDashedRule,
  ReceiptMenuEntryRow,
  ReceiptStubSheet,
  receiptFontStyle,
} from './wechatBubbleReceiptUi'
import {
  PIXEL,
  PixelDialogFrame,
  PixelFontFaces,
  PixelMenuEntryRow,
  pixelFontStyle,
} from './wechatBubblePixelUi'
import {
  SEOUL,
  SeoulHairline,
  SeoulMenuEntryRow,
  seoulLabelStyle,
} from './wechatBubbleSeoulUi'
import {
  MAGAZINE,
  MagazineHairline,
  MagazineMenuEntryRow,
  magazineBodyStyle,
  magazineCaptionStyle,
} from './wechatBubbleMagazineUi'
import {
  OTOME,
  OtomeMenuEntryRow,
  otomeFontStyle,
  otomeMetaStyle,
} from './wechatBubbleOtomeUi'
import {
  Y2K_JELLY,
  Y2kJellyMenuEntryRow,
  y2kJellyFontStyle,
  y2kJellyMetaStyle,
  y2kJellySurface,
} from './wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  POP_COMIC_PLUS_MENU_HEIGHT_PX,
  PopComicMenuEntryRow,
  popComicFontStyle,
  popComicHardSurface,
  popComicMetaStyle,
} from './wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DESSERT_MENU_PLUS_MENU_HEIGHT_PX,
  DessertMenuMenuEntryRow,
  dessertMenuFontStyle,
  dessertMenuMetaStyle,
  dessertMenuSurface,
} from './wechatBubbleDessertMenuUi'
import {
  SAKURA_STORY,
  SAKURA_STORY_PLUS_MENU_HEIGHT_PX,
  SakuraStoryMenuEntryRow,
  sakuraStoryFontStyle,
  sakuraStoryMetaStyle,
  sakuraStorySurface,
} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PURE_BLACK_PLUS_MENU_HEIGHT_PX,
  PureBlackMenuEntryRow,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from './wechatBubblePureBlackUi'
import {
  SUMMER_POOL,
  SUMMER_POOL_PLUS_MENU_HEIGHT_PX,
  SummerPoolMenuEntryRow,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolMetaStyle,
} from './wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MORANDI_FOG_PLUS_MENU_HEIGHT_PX,
  MorandiFogMenuEntryRow,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogMetaStyle,
} from './wechatBubbleMorandiFogUi'
import {
  VAPOR,
  VaporMenuEntryRow,
  vaporDecoEnStyle,
  vaporFontStyle,
} from './wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdFontFaces,
  NokiaLcdMenuEntryRow,
  nokiaLcdFontStyle,
} from './wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpFontFaces,
  WinXpMenuEntryRow,
  winXpFontStyle,
  winXpRaisedBorder,
  winXpTitleBarGradient,
} from './wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008FontFaces,
  Qq2008MenuEntryRow,
  qq2008ChromeGradient,
  qq2008FontStyle,
  qq2008RaisedBorder,
} from './wechatBubbleQq2008Ui'
import {
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  resolveDiscordPalette,
} from './wechatBubbleDiscordUi'

export const DISCORD_PLUS_MENU_HEIGHT_PX = 268

/** 菜单总高度（含分页点），与 ChatRoom 挤压聊天区一致 */
export const PLUS_MENU_HEIGHT_PX = 240
/** 小票第二联：等宽文字行列表更高一些 */
export const RECEIPT_PLUS_MENU_HEIGHT_PX = 280
/** 像素全屏菜单：占聊天区剩余高度（ChatRoom 用 flex 铺满） */
export const PIXEL_PLUS_MENU_HEIGHT_PX = 420
/** 韩系分栏菜单 */
export const SEOUL_PLUS_MENU_HEIGHT_PX = 300
/** 杂志目录菜单 */
export const MAGAZINE_PLUS_MENU_HEIGHT_PX = 320
export const OTOME_PLUS_MENU_HEIGHT_PX = 280
export const Y2K_JELLY_PLUS_MENU_HEIGHT_PX = PLUS_MENU_HEIGHT_PX + Y2K_JELLY.plusMenuExtraPx
export { POP_COMIC_PLUS_MENU_HEIGHT_PX }
export { DESSERT_MENU_PLUS_MENU_HEIGHT_PX }
export { SUMMER_POOL_PLUS_MENU_HEIGHT_PX }
export const VAPOR_PLUS_MENU_HEIGHT_PX = 280
/** 诺基亚功能表：编号列表 */
export const NOKIA_LCD_PLUS_MENU_HEIGHT_PX = 360
/** Windows XP 开始菜单风格 */
export const WIN_XP_PLUS_MENU_HEIGHT_PX = 320
/** 千禧年 QQ 工具栏菜单 */
export const QQ_2008_PLUS_MENU_HEIGHT_PX = 320

export type WeChatPlusActionId =
  | 'photo'
  | 'camera'
  | 'call'
  | 'location'
  | 'redpacket'
  | 'transfer'
  | 'affection_pay'
  | 'favorite'
  | 'contact'
  | 'music'
  | 'heart_words'
  | 'read_ignore'
  | 'retry_reply'
  | 'generate_reply'
  | 'continue_reply'
  | 'console_logs'
  | 'screen_share'
  | 'thinking_chain'
  | 'check_phone'
  | 'games'
  | 'reply_token'
  | 'psyche_radar'

type PlusMenuItem = {
  id: WeChatPlusActionId
  label: string
  Icon: LucideIcon
  /** 仅占位展示，不可点击 */
  disabled?: boolean
}

const PAGE1: PlusMenuItem[] = [
  { id: 'photo', label: '照片', Icon: Image },
  { id: 'camera', label: '拍摄', Icon: Camera },
  { id: 'call', label: '音视频通话', Icon: PhoneCall },
  { id: 'location', label: '位置', Icon: MapPin },
  { id: 'redpacket', label: '红包', Icon: Gift },
  { id: 'transfer', label: '转账', Icon: CreditCard },
  { id: 'thinking_chain', label: '文心', Icon: BrainCircuit },
  { id: 'favorite', label: '收藏', Icon: Star },
]

const PAGE2: PlusMenuItem[] = [
  { id: 'reply_token', label: '回复Token', Icon: PieChart },
  { id: 'heart_words', label: '心语', Icon: Heart },
  { id: 'read_ignore', label: '已读不回', Icon: EyeOff },
  { id: 'retry_reply', label: '重新回复', Icon: RotateCcw },
  { id: 'generate_reply', label: '生成回复', Icon: MessageSquarePlus },
  { id: 'continue_reply', label: '继续回复', Icon: Play },
  { id: 'check_phone', label: '查手机', Icon: Smartphone },
  { id: 'console_logs', label: '控制台', Icon: SquareTerminal },
]

/** 第三页：玩法类入口（游戏 + 体征监测；体征已从各主题顶栏挪到功能面板） */
const PAGE3: PlusMenuItem[] = [
  { id: 'games', label: '游戏', Icon: Gamepad2 },
  { id: 'psyche_radar', label: '体征监测', Icon: Activity },
]

const PLUS_MENU_PAGES = [PAGE1, PAGE2, PAGE3] as const
const PLUS_MENU_PAGE_COUNT = PLUS_MENU_PAGES.length
const PLUS_MENU_LAST_PAGE = PLUS_MENU_PAGE_COUNT - 1

const SEOUL_PLUS_EN: Partial<Record<WeChatPlusActionId, string>> = {
  photo: 'PHOTO',
  camera: 'CAMERA',
  call: 'CALL',
  location: 'PLACE',
  redpacket: 'PACKET',
  transfer: 'TRANSFER',
  affection_pay: 'AFFECTION',
  favorite: 'FAVORITE',
  contact: 'CONTACT',
  music: 'MUSIC',
  heart_words: 'HEART',
  read_ignore: 'IGNORE',
  retry_reply: 'RETRY',
  generate_reply: 'GENERATE',
  continue_reply: 'CONTINUE',
  console_logs: 'CONSOLE',
  screen_share: 'SHARE',
  thinking_chain: 'MIND',
  check_phone: 'PHONE',
  games: 'GAMES',
  reply_token: 'TOKEN',
}

const SEOUL_PLUS_SECTIONS: { en: string; zh: string; ids: WeChatPlusActionId[] }[] = [
  { en: 'GALLERY', zh: '相册', ids: ['photo', 'camera', 'location'] },
  {
    en: 'STORY',
    zh: '剧情卡',
    ids: [
      'call',
      'redpacket',
      'transfer',
      'heart_words',
      'thinking_chain',
      'games',
      'generate_reply',
      'continue_reply',
      'retry_reply',
      'reply_token',
    ],
  },
  {
    en: 'MEMORY',
    zh: '回忆',
    ids: ['favorite', 'check_phone', 'console_logs', 'read_ignore'],
  },
]

const MAGAZINE_PLUS_EN: Partial<Record<WeChatPlusActionId, string>> = {
  ...SEOUL_PLUS_EN,
  heart_words: 'PULSE',
  favorite: 'MEMORY',
  photo: 'ALBUM',
}

const MAGAZINE_PLUS_SECTIONS: { en: string; zh: string; ids: WeChatPlusActionId[] }[] = [
  {
    en: 'MEMORY',
    zh: '回忆',
    ids: ['favorite', 'check_phone', 'console_logs', 'read_ignore'],
  },
  {
    en: 'STORY',
    zh: '剧情卡',
    ids: [
      'call',
      'redpacket',
      'transfer',
      'thinking_chain',
      'games',
      'generate_reply',
      'continue_reply',
      'retry_reply',
    ],
  },
  {
    en: 'PULSE',
    zh: '心跳记录',
    ids: ['photo', 'camera', 'location', 'heart_words', 'reply_token'],
  },
]

function RedPacketIcon({ size = 24 }: { size?: number }) {
  // 极简红包：矩形 + 上半部分 V 字（你指定的样式）
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="text-[color:var(--wx-plus-icon-color,#000)]"
    >
      <path d="M6.5 4.5h11A2 2 0 0 1 19.5 6.5v13A2 2 0 0 1 17.5 21.5h-11A2 2 0 0 1 4.5 19.5v-13A2 2 0 0 1 6.5 4.5Z" />
      {/* 上半部分 V 字 */}
      <path d="M8 8.2l4 3.8 4-3.8" />
    </svg>
  )
}

function TransferArrowsIcon({ size = 24 }: { size?: number }) {
  // 极简转账：两个对向箭头
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="text-[color:var(--wx-plus-icon-color,#000)]"
    >
      <path d="M6 8h11" />
      <path d="M14.5 5.5 17 8l-2.5 2.5" />
      <path d="M18 16H7" />
      <path d="M9.5 13.5 7 16l2.5 2.5" />
    </svg>
  )
}

function PlusMenuGridCell({
  label,
  Icon,
  onPress,
  suppressClickRef,
  actionId,
  disabled = false,
}: {
  label: string
  Icon: LucideIcon
  onPress: () => void
  suppressClickRef: React.MutableRefObject<boolean>
  actionId: WeChatPlusActionId
  disabled?: boolean
}) {
  if (disabled) {
    return (
      <div
        className="flex w-full cursor-default flex-col items-center justify-start rounded-lg bg-transparent p-0 opacity-40"
        aria-disabled="true"
        title="占位功能，暂不可用"
      >
        <div
          data-wx-plus-tile
          className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px]"
          style={{ backgroundColor: 'var(--wx-plus-tile-bg, #f5f5f5)' }}
        >
          {actionId === 'redpacket' ? (
            <RedPacketIcon size={24} />
          ) : actionId === 'transfer' ? (
            <TransferArrowsIcon size={24} />
          ) : (
            <Icon
              size={24}
              strokeWidth={2}
              className="text-[color:var(--wx-plus-icon-color,#000)]"
              aria-hidden
            />
          )}
        </div>
        <p
          data-wx-plus-label
          className="mt-2 text-center text-[12px] leading-none"
          style={{ color: 'var(--wx-plus-label-color, #000)' }}
        >
          {label}
        </p>
      </div>
    )
  }

  return (
    <Pressable
      type="button"
      onClick={() => {
        if (suppressClickRef.current) return
        onPress()
      }}
      className="flex w-full flex-col items-center justify-start rounded-lg bg-transparent p-0 outline-none"
    >
      <div
        data-wx-plus-tile
        className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] transition-[background-color,transform,opacity] duration-100 active:scale-[0.96] active:opacity-80"
        style={{ backgroundColor: 'var(--wx-plus-tile-bg, #f5f5f5)' }}
      >
        {actionId === 'redpacket' ? (
          <RedPacketIcon size={24} />
        ) : actionId === 'transfer' ? (
          <TransferArrowsIcon size={24} />
        ) : (
          <Icon
            size={24}
            strokeWidth={2}
            className="text-[color:var(--wx-plus-icon-color,#000)]"
            aria-hidden
          />
        )}
      </div>
      <p
        data-wx-plus-label
        className="mt-2 text-center text-[12px] leading-none"
        style={{ color: 'var(--wx-plus-label-color, #000)' }}
      >
        {label}
      </p>
    </Pressable>
  )
}

function PlusMenuPage({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="grid basis-full shrink-0 snap-start grid-cols-4 gap-x-4 gap-y-3 px-6 pt-4">
      {children}
    </div>
  )
}

function PageDots({
  total,
  active,
  onPick,
}: {
  total: number
  active: number
  onPick: (i: number) => void
}) {
  return (
    <div className="flex justify-center gap-2 pb-2 pt-1">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`第 ${i + 1} 页`}
          aria-current={i === active ? 'true' : undefined}
          className="h-1.5 w-1.5 rounded-full p-0 transition-colors duration-200"
          style={{
            backgroundColor:
              i === active
                ? 'var(--wx-plus-dot-active, #000000)'
                : 'var(--wx-plus-dot-idle, #d4d4d4)',
          }}
          data-wx-plus-dot={i === active ? 'active' : 'idle'}
          onClick={() => onPick(i)}
        />
      ))}
    </div>
  )
}

export function WeChatChatPlusMenuPanel({
  onAction,
  variant = 'default',
  discordNight = true,
}: {
  onAction: (id: WeChatPlusActionId) => void
  /** 便利店小票 / 复古像素 / 韩系分栏 / 杂志目录 / 奶油玫瑰金 / 蒸汽波：非默认网格菜单 */
  variant?: 'default' | 'receipt' | 'pixel' | 'seoul' | 'magazine' | 'otome' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'pure-black' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008' | 'discord'
  discordNight?: boolean
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const [pixelCursor, setPixelCursor] = useState(0)
  const [nokiaCursor, setNokiaCursor] = useState(0)
  const suppressClickRef = useRef(false)
  const startClientXRef = useRef(0)
  const draggingRef = useRef(false)
  const DRAG_THRESHOLD_PX = 7

  const snapTo = useCallback(
    (p: number) => {
      const clamped = Math.max(0, Math.min(PLUS_MENU_LAST_PAGE, p))
      setPage(clamped)
      const el = scrollerRef.current
      if (!el) return
      const w = el.clientWidth
      el.scrollTo({ left: clamped * w, behavior: 'smooth' })
    },
    [],
  )

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true
    suppressClickRef.current = false
    startClientXRef.current = e.clientX
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return
    const dx = e.clientX - startClientXRef.current
    if (Math.abs(dx) >= DRAG_THRESHOLD_PX) suppressClickRef.current = true
  }

  const onPointerUp = () => {
    draggingRef.current = false
    requestAnimationFrame(() => {
      suppressClickRef.current = false
    })
  }

  const onScroll = () => {
    const el = scrollerRef.current
    if (!el) return
    const w = el.clientWidth || 1
    const p = Math.round(el.scrollLeft / w)
    const clamped = Math.max(0, Math.min(PLUS_MENU_LAST_PAGE, p))
    setPage(clamped)
  }

  if (variant === 'qq-2008') {
    const allItems = PLUS_MENU_PAGES.flat()
    return (
      <div
        className="flex h-full min-h-0 w-full flex-col select-none overflow-hidden"
        data-wx-plus-menu-surface
        data-wx-plus-qq-2008=""
        style={{
          height: QQ_2008_PLUS_MENU_HEIGHT_PX,
          background: QQ_2008.faceLite,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
          fontFamily: QQ_2008.font,
        }}
      >
        <Qq2008FontFaces />
        <div
          className="shrink-0 px-3 py-1.5"
          style={{
            background: qq2008ChromeGradient(),
            color: QQ_2008.white,
          }}
        >
          <p style={qq2008FontStyle({ fontSize: 12, fontWeight: 700, color: QQ_2008.white })}>
            QQ 工具
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {allItems.map((it, idx) => (
            <Qq2008MenuEntryRow
              key={it.id}
              index={idx + 1}
              label={it.label}
              onClick={() => {
                if (suppressClickRef.current) return
                onAction(it.id)
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'win-xp') {
    const allItems = PLUS_MENU_PAGES.flat()
    return (
      <div
        className="flex h-full min-h-0 w-full flex-col select-none overflow-hidden"
        data-wx-plus-menu-surface
        data-wx-plus-win-xp=""
        style={{
          height: WIN_XP_PLUS_MENU_HEIGHT_PX,
          background: WIN_XP.face,
          ...winXpRaisedBorder({ borderWidth: 2 }),
          fontFamily: WIN_XP.font,
        }}
      >
        <WinXpFontFaces />
        <div
          className="shrink-0 px-3 py-1.5"
          style={{
            background: winXpTitleBarGradient(),
            color: WIN_XP.titleText,
          }}
        >
          <p style={winXpFontStyle({ fontSize: 12, fontWeight: 700, color: WIN_XP.titleText })}>
            所有程序
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {allItems.map((it, idx) => (
            <WinXpMenuEntryRow
              key={it.id}
              index={idx + 1}
              label={it.label}
              onClick={() => {
                if (suppressClickRef.current) return
                onAction(it.id)
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'nokia-lcd') {
    const allItems = PLUS_MENU_PAGES.flat()
    return (
      <div
        className="flex h-full min-h-0 w-full flex-col select-none"
        data-wx-plus-menu-surface
        data-wx-plus-nokia-lcd=""
        style={{
          height: NOKIA_LCD_PLUS_MENU_HEIGHT_PX,
          background: NOKIA_LCD.lite,
          borderTop: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          fontFamily: NOKIA_LCD.font,
          boxShadow: 'none',
        }}
      >
        <NokiaLcdFontFaces />
        <div
          className="flex shrink-0 items-center justify-between px-3 py-2"
          style={{
            borderBottom: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
            background: NOKIA_LCD.lite,
          }}
        >
          <p style={nokiaLcdFontStyle({ fontWeight: 700, fontSize: 13 })}>功能表</p>
          <p style={nokiaLcdFontStyle({ fontSize: 12 })}>
            {String(nokiaCursor + 1).padStart(2, '0')}/{String(allItems.length).padStart(2, '0')}
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          {allItems.map((it, idx) => (
            <div
              key={it.id}
              style={{
                opacity: 1,
                animation: `wxNokiaLcdMenuReveal ${NOKIA_LCD.enterMs}ms linear both`,
                animationDelay: `${Math.min(idx, 12) * 40}ms`,
              }}
            >
              <NokiaLcdMenuEntryRow
                index={idx + 1}
                label={it.label}
                selected={nokiaCursor === idx}
                disabled={it.disabled}
                onClick={() => {
                  if (suppressClickRef.current) return
                  setNokiaCursor(idx)
                  onAction(it.id)
                }}
              />
            </div>
          ))}
        </div>
        <style>{`
          @keyframes wxNokiaLcdMenuReveal {
            from { opacity: 0; }
            to { opacity: 1; }
          }
        `}</style>
      </div>
    )
  }

  if (variant === 'otome') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-otome=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: OTOME_PLUS_MENU_HEIGHT_PX,
          background: OTOME.page,
          border: `1px solid ${OTOME.softPink}`,
          borderRadius: OTOME.panelRadius,
          boxShadow: OTOME.shadow,
          fontFamily: OTOME.font,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={otomeFontStyle({ fontSize: 14, fontWeight: 600, color: OTOME.ink })}>更多功能</p>
          <p style={otomeMetaStyle({ marginTop: 2 })}>MORE</p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-2"
              >
                <div className="grid grid-cols-4 gap-1">
                  {pageItems.map((it) => {
                    const Icon = it.Icon
                    return (
                      <OtomeMenuEntryRow
                        key={it.id}
                        label={it.label}
                        disabled={it.disabled}
                        icon={<Icon size={20} strokeWidth={1.5} aria-hidden />}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          onAction(it.id)
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: i === page ? OTOME.accent : OTOME.softPink,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'discord') {
    const D = resolveDiscordPalette(discordNight)
    const discordPages = PLUS_MENU_PAGES
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-discord=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: DISCORD_PLUS_MENU_HEIGHT_PX,
          ...discordSurface(D.popout, { radius: D.radius, border: D.surface, night: discordNight }),
          fontFamily: D.font,
        }}
      >
        <div className="shrink-0 px-3 pb-1 pt-3">
          <p
            style={discordFontStyle(
              { fontSize: 14, fontWeight: 700, color: D.title },
              discordNight,
            )}
          >
            功能菜单
          </p>
          <p
            style={discordMetaStyle(
              { marginTop: 2, letterSpacing: '0.08em', textTransform: 'uppercase' },
              discordNight,
            )}
          >
            APPS
          </p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {discordPages.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-1.5"
              >
                {pageItems.map((it) => {
                  const Icon = it.Icon
                  return (
                    <button
                      key={it.id}
                      type="button"
                      disabled={it.disabled}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        if (it.disabled) return
                        onAction(it.id)
                      }}
                      className="flex h-9 w-full items-center gap-2 rounded px-2 text-left disabled:opacity-40"
                      style={{
                        ...discordFontStyle({ fontSize: 14, color: D.ink }, discordNight),
                        background: 'transparent',
                        border: 'none',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = D.blurple
                        e.currentTarget.style.color = D.white
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent'
                        e.currentTarget.style.color = D.ink
                      }}
                    >
                      <Icon size={16} strokeWidth={2} aria-hidden />
                      <span className="min-w-0 flex-1 truncate">{it.label}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {discordPages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: i === page ? D.blurple : D.disabled,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'pure-black') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-pure-black=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: PURE_BLACK_PLUS_MENU_HEIGHT_PX,
          ...pureBlackSurface(PURE_BLACK.surface, { radius: PURE_BLACK.radius }),
          fontFamily: PURE_BLACK.font,
          background: PURE_BLACK.bg,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={pureBlackFontStyle({ fontSize: 15, fontWeight: 600, color: PURE_BLACK.white })}>
            功能
          </p>
          <p style={pureBlackMetaStyle({ marginTop: 2, fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase' })}>
            MENU
          </p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-1"
              >
                {pageItems.map((it, idx) => {
                  const Icon = it.Icon
                  return (
                    <PureBlackMenuEntryRow
                      key={it.id}
                      index={pageIdx * 8 + idx}
                      label={it.label}
                      hint="›"
                      icon={<Icon size={18} strokeWidth={1.4} aria-hidden />}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        if (it.disabled) return
                        onAction(it.id)
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: i === page ? PURE_BLACK.white : PURE_BLACK.line,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'sakura-story') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-sakura-story=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: SAKURA_STORY_PLUS_MENU_HEIGHT_PX,
          ...sakuraStorySurface(SAKURA_STORY.glass, { radius: SAKURA_STORY.panelRadius }),
          fontFamily: SAKURA_STORY.font,
          backgroundImage: `linear-gradient(160deg, ${SAKURA_STORY.bgTop} 0%, ${SAKURA_STORY.bgBottom} 100%)`,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={sakuraStoryFontStyle({ fontFamily: SAKURA_STORY.rounded, fontSize: 15, fontWeight: 600 })}>
            花瓣菜单
          </p>
          <p style={sakuraStoryMetaStyle({ marginTop: 2, fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase' })}>
            PETAL MENU
          </p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-1"
              >
                {pageItems.map((it, idx) => {
                  const Icon = it.Icon
                  return (
                    <SakuraStoryMenuEntryRow
                      key={it.id}
                      index={pageIdx * 8 + idx}
                      label={it.label}
                      hint="›"
                      icon={<Icon size={18} strokeWidth={1.8} aria-hidden />}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        if (it.disabled) return
                        onAction(it.id)
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: i === page ? SAKURA_STORY.accent : 'rgba(185,149,162,0.35)',
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'dessert-menu') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-dessert-menu=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: DESSERT_MENU_PLUS_MENU_HEIGHT_PX,
          ...dessertMenuSurface(DESSERT_MENU.bg, { radius: DESSERT_MENU.panelRadius }),
          fontFamily: DESSERT_MENU.font,
          backgroundImage:
            'linear-gradient(rgba(90,58,46,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,58,46,0.05) 1px, transparent 1px)',
          backgroundSize: '16px 16px, 16px 16px',
          backgroundColor: DESSERT_MENU.bg,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={dessertMenuFontStyle({ fontFamily: DESSERT_MENU.serif, fontSize: 15, fontWeight: 600 })}>
            今日菜单
          </p>
          <p style={dessertMenuMetaStyle({ marginTop: 2 })}>MENU BOOK</p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-1"
              >
                {pageItems.map((it, idx) => {
                  const Icon = it.Icon
                  return (
                    <DessertMenuMenuEntryRow
                      key={it.id}
                      index={pageIdx * 8 + idx}
                      label={it.label}
                      hint="点单 ›"
                      icon={<Icon size={18} strokeWidth={2} aria-hidden />}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        if (it.disabled) return
                        onAction(it.id)
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: i === page ? DESSERT_MENU.primary : 'rgba(90,58,46,0.15)',
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'morandi-fog') {
    const tiles = [MORANDI_FOG.pink, MORANDI_FOG.fogBlue, MORANDI_FOG.sage, MORANDI_FOG.oat] as const
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-morandi-fog=""
        className="relative mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: MORANDI_FOG_PLUS_MENU_HEIGHT_PX,
          ...morandiFogGlassSurface(MORANDI_FOG.panel, {
            radius: MORANDI_FOG.panelRadius,
            blur: MORANDI_FOG.blurHeader,
            extraShadow: MORANDI_FOG.shadowSoft,
          }),
          fontFamily: MORANDI_FOG.font,
        }}
      >
        <div className="relative shrink-0 px-4 pb-1 pt-3">
          <p style={morandiFogFontStyle({ fontSize: 14, color: MORANDI_FOG.ink })}>功能菜单</p>
          <p style={morandiFogMetaStyle({ marginTop: 2 })}>雾感工具箱</p>
        </div>
        <div
          ref={scrollerRef}
          className="relative min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-2"
              >
                <div className="grid grid-cols-4 gap-2">
                  {pageItems.map((it, idx) => {
                    const Icon = it.Icon
                    const tile = tiles[(pageIdx * 8 + idx) % tiles.length]
                    return (
                      <MorandiFogMenuEntryRow
                        key={it.id}
                        index={pageIdx * 8 + idx}
                        label={it.label}
                        icon={
                          <span
                            className="flex h-12 w-12 items-center justify-center rounded-2xl"
                            style={{ background: tile }}
                          >
                            <Icon size={20} strokeWidth={1.6} color={MORANDI_FOG.icon} aria-hidden />
                          </span>
                        }
                        onClick={() => {
                          if (suppressClickRef.current) return
                          if (it.disabled) return
                          onAction(it.id)
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="h-1.5 w-1.5 rounded-full border-0 p-0"
              style={{
                background: i === page ? MORANDI_FOG.fogBlue : MORANDI_FOG.trackRest,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'summer-pool') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-summer-pool=""
        className="relative mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: SUMMER_POOL_PLUS_MENU_HEIGHT_PX,
          ...summerPoolGlassSurface(SUMMER_POOL.glass, {
            border: 'rgba(255,255,255,0.65)',
            radius: SUMMER_POOL.panelRadius,
            blur: SUMMER_POOL.blurHeader,
            extraShadow: SUMMER_POOL.shadowSoft,
          }),
          fontFamily: SUMMER_POOL.font,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          aria-hidden
          style={{
            backgroundImage: [
              `radial-gradient(ellipse 40% 28% at 20% 30%, ${SUMMER_POOL.caustic}, transparent 70%)`,
              `radial-gradient(ellipse 35% 24% at 75% 55%, ${SUMMER_POOL.caustic}, transparent 70%)`,
            ].join(','),
            animation: `wxSummerPoolCaustic ${SUMMER_POOL.causticMs}ms ease-in-out infinite`,
          }}
        />
        <div className="relative shrink-0 px-4 pb-1 pt-3">
          <p style={summerPoolFontStyle({ fontSize: 14, fontWeight: 700, color: SUMMER_POOL.ink })}>
            泳池工具箱
          </p>
          <p style={summerPoolMetaStyle({ marginTop: 2, color: SUMMER_POOL.primary })}>POOL BOX</p>
        </div>
        <div
          ref={scrollerRef}
          className="relative min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-2"
              >
                <div className="grid grid-cols-4 gap-1">
                  {pageItems.map((it, idx) => {
                    const Icon = it.Icon
                    return (
                      <SummerPoolMenuEntryRow
                        key={it.id}
                        index={pageIdx * 8 + idx}
                        label={it.label}
                        icon={<Icon size={20} strokeWidth={1.5} color={SUMMER_POOL.icon} aria-hidden />}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          if (it.disabled) return
                          onAction(it.id)
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                background: i === page ? SUMMER_POOL.primary : 'rgba(95,149,173,0.35)',
                boxShadow: i === page ? `0 0 0 2px ${SUMMER_POOL.yellow}` : 'none',
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'pop-comic') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-pop-comic=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: POP_COMIC_PLUS_MENU_HEIGHT_PX,
          ...popComicHardSurface(POP_COMIC.white, { radius: 0 }),
          fontFamily: POP_COMIC.font,
          backgroundImage: `radial-gradient(circle, ${POP_COMIC.halftone} 1px, transparent 1.2px)`,
          backgroundSize: '8px 8px',
          backgroundColor: POP_COMIC.white,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={popComicFontStyle({ fontSize: 14, fontWeight: 900, textTransform: 'uppercase' })}>
            漫画分格
          </p>
          <p style={popComicMetaStyle({ marginTop: 2, textTransform: 'uppercase' })}>POW PANEL</p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-2"
              >
                <div className="grid grid-cols-4 gap-1">
                  {pageItems.map((it, idx) => {
                    const Icon = it.Icon
                    return (
                      <PopComicMenuEntryRow
                        key={it.id}
                        index={pageIdx * 8 + idx}
                        label={it.label}
                        icon={<Icon size={20} strokeWidth={3} aria-hidden />}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          if (it.disabled) return
                          onAction(it.id)
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 8,
                height: 8,
                borderRadius: 0,
                background: i === page ? POP_COMIC.primary : POP_COMIC.muted,
                border: `2px solid ${POP_COMIC.ink}`,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'y2k-jelly') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-y2k-jelly=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: Y2K_JELLY_PLUS_MENU_HEIGHT_PX,
          ...y2kJellySurface(Y2K_JELLY.white, {
            border: Y2K_JELLY.pink,
            radius: Y2K_JELLY.panelRadius,
            extraShadow: Y2K_JELLY.shadowPink,
          }),
          fontFamily: Y2K_JELLY.font,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={y2kJellyFontStyle({ fontSize: 14, fontWeight: 700, color: Y2K_JELLY.ink })}>
            软糖盒
          </p>
          <p style={y2kJellyMetaStyle({ marginTop: 2 })}>CANDY BOX</p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-2"
              >
                <div className="grid grid-cols-4 gap-1">
                  {pageItems.map((it, idx) => {
                    const Icon = it.Icon
                    return (
                      <Y2kJellyMenuEntryRow
                        key={it.id}
                        index={pageIdx * 8 + idx}
                        label={it.label}
                        icon={<Icon size={20} strokeWidth={1.5} aria-hidden />}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          if (it.disabled) return
                          onAction(it.id)
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: i === page ? Y2K_JELLY.pink : 'rgba(255,126,200,0.28)',
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'vapor') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-vapor=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: VAPOR_PLUS_MENU_HEIGHT_PX,
          background: VAPOR.page,
          border: `1px solid ${VAPOR.cyan}`,
          borderRadius: VAPOR.panelRadius,
          boxShadow: VAPOR.glowCyanSoft,
          fontFamily: VAPOR.font,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={vaporFontStyle({ fontSize: 13, color: VAPOR.pink, textShadow: `0 0 8px ${VAPOR.pink}` })}>
            功能菜单
          </p>
          <p style={vaporDecoEnStyle({ marginTop: 2 })}>M E N U</p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-2"
              >
                <div className="grid grid-cols-4 gap-1">
                  {pageItems.map((it) => {
                    const Icon = it.Icon
                    return (
                      <VaporMenuEntryRow
                        key={it.id}
                        label={it.label}
                        disabled={it.disabled}
                        icon={<Icon size={18} strokeWidth={1.5} aria-hidden />}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          onAction(it.id)
                        }}
                      />
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 页`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 6,
                height: 6,
                borderRadius: 0,
                background: i === page ? VAPOR.pink : VAPOR.softCyan,
                boxShadow: i === page ? VAPOR.glowPinkSoft : 'none',
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'magazine') {
    const byId = new Map(PLUS_MENU_PAGES.flat().map((it) => [it.id, it]))
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-magazine=""
        className="flex h-full min-h-0 w-full flex-col select-none overflow-hidden"
        style={{
          height: MAGAZINE_PLUS_MENU_HEIGHT_PX,
          background: MAGAZINE.page,
          fontFamily: MAGAZINE.serif,
          boxShadow: 'none',
        }}
      >
        <div className="shrink-0 px-4 pb-2 pt-3">
          <p style={magazineBodyStyle({ fontSize: 18, fontStyle: 'italic' })}>Contents</p>
          <p className="mt-1" style={magazineCaptionStyle()}>
            INDEX
          </p>
        </div>
        <MagazineHairline />
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 [scrollbar-width:thin]">
          {MAGAZINE_PLUS_SECTIONS.map((sec, secIdx) => {
            const items = sec.ids.map((id) => byId.get(id)).filter(Boolean) as PlusMenuItem[]
            if (!items.length) return null
            return (
              <div key={sec.en}>
                {secIdx > 0 ? <MagazineHairline className="my-1" /> : null}
                <div className="flex items-baseline gap-2 py-2">
                  <span style={magazineCaptionStyle()}>{sec.en}</span>
                  <span style={magazineBodyStyle({ fontSize: 13, fontStyle: 'italic', color: MAGAZINE.muted })}>
                    {sec.zh}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-x-3">
                  {items.map((it) => (
                    <MagazineMenuEntryRow
                      key={it.id}
                      labelZh={it.label}
                      labelEn={MAGAZINE_PLUS_EN[it.id] || it.id.toUpperCase()}
                      disabled={it.disabled}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        onAction(it.id)
                      }}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (variant === 'seoul') {
    const byId = new Map(PLUS_MENU_PAGES.flat().map((it) => [it.id, it]))
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-seoul=""
        className="flex h-full min-h-0 w-full flex-col select-none overflow-hidden"
        style={{
          height: SEOUL_PLUS_MENU_HEIGHT_PX,
          background: SEOUL.bg,
          fontFamily: SEOUL.font,
          boxShadow: 'none',
        }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 pt-1 [scrollbar-width:thin]">
          {SEOUL_PLUS_SECTIONS.map((sec, secIdx) => {
            const items = sec.ids.map((id) => byId.get(id)).filter(Boolean) as PlusMenuItem[]
            if (!items.length) return null
            return (
              <div key={sec.en}>
                {secIdx > 0 ? <SeoulHairline className="my-1" /> : null}
                <div className="flex items-baseline gap-2 py-2">
                  <span style={seoulLabelStyle({ color: SEOUL.muted })}>{sec.en}</span>
                  <span style={{ fontFamily: SEOUL.font, fontSize: 12, color: SEOUL.ink }}>{sec.zh}</span>
                </div>
                <div className="grid grid-cols-3 gap-x-3">
                  {items.map((it) => (
                    <SeoulMenuEntryRow
                      key={it.id}
                      labelZh={it.label}
                      labelEn={SEOUL_PLUS_EN[it.id] || it.id.toUpperCase()}
                      disabled={it.disabled}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        onAction(it.id)
                      }}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (variant === 'pixel') {
    const allItems = PLUS_MENU_PAGES.flat()
    const pageItems = PLUS_MENU_PAGES[page] ?? []
    return (
      <div className="flex h-full min-h-0 w-full flex-col select-none" data-wx-plus-pixel="">
        <PixelFontFaces />
        <PixelDialogFrame className="flex h-full min-h-0 flex-col" style={{ background: PIXEL.chrome }}>
          <div
            className="flex shrink-0 items-center justify-between px-3 py-2"
            style={{ borderBottom: `2px solid ${PIXEL.white}` }}
          >
            <p style={pixelFontStyle({ color: PIXEL.yellow, fontSize: 14 })}>▶ MENU</p>
            <p style={pixelFontStyle({ color: PIXEL.muted, fontSize: 12 })}>
              {page + 1}/{PLUS_MENU_PAGE_COUNT}
            </p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2 [scrollbar-width:thin]">
            {pageItems.map((it, idx) => {
              const globalIdx = PLUS_MENU_PAGES.slice(0, page).reduce((n, p) => n + p.length, 0) + idx
              return (
                <PixelMenuEntryRow
                  key={it.id}
                  label={it.label}
                  disabled={it.disabled}
                  selected={pixelCursor === globalIdx}
                  index={idx}
                  onClick={() => {
                    if (suppressClickRef.current) return
                    setPixelCursor(globalIdx)
                    onAction(it.id)
                  }}
                />
              )
            })}
          </div>
          <div
            className="flex shrink-0 items-center justify-between gap-2 px-3 py-2"
            style={{ borderTop: `2px solid ${PIXEL.white}` }}
          >
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="disabled:opacity-35"
              style={pixelFontStyle({
                color: PIXEL.mint,
                background: PIXEL.black,
                border: `2px solid ${PIXEL.white}`,
                padding: '4px 10px',
                borderRadius: 0,
              })}
            >
              ◀ PREV
            </button>
            <div className="flex gap-2">
              {PLUS_MENU_PAGES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`第 ${i + 1} 页`}
                  onClick={() => setPage(i)}
                  style={{
                    width: 10,
                    height: 10,
                    background: i === page ? PIXEL.yellow : PIXEL.black,
                    border: `2px solid ${PIXEL.white}`,
                    padding: 0,
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              disabled={page >= PLUS_MENU_LAST_PAGE}
              onClick={() => setPage((p) => Math.min(PLUS_MENU_LAST_PAGE, p + 1))}
              className="disabled:opacity-35"
              style={pixelFontStyle({
                color: PIXEL.mint,
                background: PIXEL.black,
                border: `2px solid ${PIXEL.white}`,
                padding: '4px 10px',
                borderRadius: 0,
              })}
            >
              NEXT ▶
            </button>
          </div>
          <span className="sr-only">{allItems.length} 项</span>
        </PixelDialogFrame>
      </div>
    )
  }

  if (variant === 'receipt') {
    const allItems = PLUS_MENU_PAGES.flat()
    return (
      <ReceiptStubSheet
        className="h-full max-w-full min-w-0 select-none"
        maxWidth="100%"
      >
        <div
          data-wx-plus-menu-surface
          data-wx-plus-receipt=""
          className="flex h-full min-h-0 w-full flex-col px-3 pb-1 pt-0"
          style={{
            height: RECEIPT_PLUS_MENU_HEIGHT_PX - 16,
            backgroundColor: RECEIPT.bg,
            fontFamily: RECEIPT.font,
          }}
        >
          <p
            className="shrink-0 py-1.5 text-center"
            style={receiptFontStyle({
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: RECEIPT.muted,
            })}
          >
            *** STUB #{page + 1} ***
          </p>
          <ReceiptDashedRule />
          <div
            ref={scrollerRef}
            className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ touchAction: 'pan-x' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onScroll={onScroll}
            role="presentation"
          >
            <div className="flex h-full min-w-0 w-full">
              {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
                <div
                  key={pageIdx}
                  className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-1"
                >
                  {pageItems.map((it, idx) => (
                    <div key={it.id}>
                      <ReceiptMenuEntryRow
                        label={it.label}
                        disabled={it.disabled}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          onAction(it.id)
                        }}
                      />
                      {idx < pageItems.length - 1 ? <ReceiptDashedRule /> : null}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <ReceiptDashedRule className="mt-1" />
          <div className="flex justify-center gap-3 py-1.5">
            {PLUS_MENU_PAGES.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`第 ${i + 1} 联`}
                onClick={() => snapTo(i)}
                style={receiptFontStyle({
                  fontSize: 11,
                  fontWeight: i === page ? 700 : 400,
                  color: i === page ? RECEIPT.accent : RECEIPT.muted,
                  border: 0,
                  background: 'transparent',
                  letterSpacing: '0.08em',
                })}
              >
                {i === page ? `[${i + 1}]` : `${i + 1}`}
              </button>
            ))}
          </div>
          <span className="sr-only">{allItems.length} 项</span>
        </div>
      </ReceiptStubSheet>
    )
  }

  return (
    <div
      data-wx-plus-menu-surface
      className="w-full max-w-full min-w-0 select-none overflow-hidden bg-transparent"
      style={{ height: PLUS_MENU_HEIGHT_PX }}
    >
      <div
        ref={scrollerRef}
        className="h-[calc(100%-24px)] w-full max-w-full cursor-grab touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain overscroll-y-none snap-x snap-mandatory active:cursor-grabbing [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        style={{ touchAction: 'pan-x' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onScroll={onScroll}
        role="presentation"
      >
        <div className="flex h-full min-w-0 w-full">
          {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
            <PlusMenuPage key={pageIdx}>
              {pageItems.map((it) => (
                <PlusMenuGridCell
                  key={it.id}
                  label={it.label}
                  Icon={it.Icon}
                  onPress={() => onAction(it.id)}
                  suppressClickRef={suppressClickRef}
                  actionId={it.id}
                  disabled={it.disabled}
                />
              ))}
            </PlusMenuPage>
          ))}
        </div>
      </div>
      <PageDots total={PLUS_MENU_PAGE_COUNT} active={page} onPick={(i) => snapTo(i)} />
    </div>
  )
}
