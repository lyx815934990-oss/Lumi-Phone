import {
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { Camera, Image as ImageIcon, Keyboard, Mic, Paperclip, Plus, Smile } from 'lucide-react'
import { motion } from 'framer-motion'
import { Pressable } from '../../../components/Pressable'
import { wechatChatComposerFontStyle } from '../WeChatChatMixedText'
import { WeChatComposerField, WECHAT_COMPOSER_LINE_HEIGHT_PX, WECHAT_COMPOSER_MAX_HEIGHT_PX } from '../WeChatComposerField'
import { publicAssetUrl } from '../../../../publicAssetUrl'
import { MAGAZINE } from '../wechatBubbleMagazineUi'
import { PIXEL, PixelAButton, PixelIconButton, pixelFontStyle } from '../wechatBubblePixelUi'
import { RECEIPT, ReceiptDashedRule, ReceiptTextBtn, receiptFontStyle } from '../wechatBubbleReceiptUi'
import {
  SEOUL,
  SeoulCameraIcon,
  SeoulIconBtn,
  SeoulMicIcon,
  SeoulPlusIcon,
  SeoulSmileIcon,
  SeoulWaveform,
  seoulFontStyle,
  seoulLabelStyle,
} from '../wechatBubbleSeoulUi'
import {
  OTOME,
  OtomeIconBtn,
  otomeFontStyle,
} from '../wechatBubbleOtomeUi'
import {
  VAPOR,
  VaporIconBtn,
  vaporFontStyle,
} from '../wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdSendBtn,
  NokiaLcdTextBtn,
  nokiaLcdFontStyle,
} from '../wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpSendBtn,
  WinXpStartBtn,
  WinXpTextBtn,
  winXpFontStyle,
  winXpInsetBorder,
  winXpRaisedBorder,
} from '../wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008CloseBtn,
  Qq2008SendBtn,
  qq2008FontStyle,
  qq2008InsetBorder,
  qq2008RaisedBorder,
} from '../wechatBubbleQq2008Ui'
import {
  Y2K_JELLY,
  Y2kJellyCandyWave,
  Y2kJellyIconBtn,
  Y2kJellySendBtn,
  y2kJellyFontStyle,
  y2kJellyHeaderBg,
  y2kJellySurface,
} from '../wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  PopComicIconBtn,
  PopComicPlusBtn,
  PopComicSendBtn,
  popComicFontStyle,
  popComicHardSurface,
} from '../wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DessertMenuCookieFaceIcon,
  DessertMenuIconBtn,
  DessertMenuLaceEdge,
  DessertMenuPlusBtn,
  DessertMenuSendBtn,
  dessertMenuFontStyle,
  dessertMenuSurface,
} from '../wechatBubbleDessertMenuUi'
import {
  SAKURA_STORY,
  SakuraStoryFlowerFaceIcon,
  SakuraStoryIconBtn,
  SakuraStoryPlusBtn,
  SakuraStorySendBtn,
  sakuraStoryFontStyle,
  sakuraStorySurface,
} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackIconBtn,
  PureBlackPlusBtn,
  PureBlackSendBtn,
  pureBlackFontStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  DISCORD,
  discordFontStyle,
  discordSurface,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import {
  SUMMER_POOL,
  SummerPoolIconBtn,
  SummerPoolPlusBtn,
  SummerPoolSendBtn,
  SummerPoolSunSmileIcon,
  SummerPoolWaveLine,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolHeaderBg,
} from '../wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MorandiFogIconBtn,
  MorandiFogPlusBtn,
  MorandiFogSendBtn,
  MorandiFogSunSmileIcon,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogHeaderBg,
} from '../wechatBubbleMorandiFogUi'

const COMPOSER_ROW_CLASS = 'flex min-h-[36px] min-w-0 flex-1 items-center'
const COMPOSER_SIDE_BTN_CLASS = 'flex h-7 w-7 shrink-0 items-center justify-center text-[#8E8E93]'
const COMPOSER_TEXT_CLASS =
  'min-h-[24px] min-w-0 flex-1 resize-none bg-transparent text-[16px] leading-6 outline-none placeholder:text-[#8E8E93]'
const COMPOSER_HOLD_CLASS =
  'select-none flex min-h-[24px] min-w-0 flex-1 items-center justify-start bg-transparent text-[16px] leading-6 text-[#8E8E93]'

function SendPlaneIcon({ color }: { color?: string }) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color || 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  )
}

function resolveSendButtonColor(
  layout:
    | 'wechat'
    | 'imessage'
    | 'telegram'
    | 'talkmaker'
    | 'line'
    | 'twitter'
    | 'magazine'
    | 'pixel'
    | 'receipt'
    | 'seoul'
    | 'otome'
    | 'vapor'
    | 'nokia-lcd'
    | 'win-xp'
    | 'qq-2008'
    | 'y2k-jelly'
    | 'pop-comic'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'discord',
  sendButtonColor?: string,
): string {
  const custom = sendButtonColor?.trim()
  if (custom) return custom
  if (layout === 'imessage') return '#0B93F6'
  if (layout === 'telegram') return '#3390EC'
  if (layout === 'talkmaker') return '#FEE500'
  if (layout === 'line') return '#06C755'
  if (layout === 'twitter') return '#1D9BF0'
  if (layout === 'magazine') return MAGAZINE.accent
  if (layout === 'pixel') return PIXEL.yellow
  if (layout === 'receipt') return RECEIPT.accent
  if (layout === 'seoul') return SEOUL.accent
  if (layout === 'otome') return OTOME.accent
  if (layout === 'vapor') return VAPOR.pink
  if (layout === 'nokia-lcd') return NOKIA_LCD.ink
  if (layout === 'win-xp') return WIN_XP.startTop
  if (layout === 'qq-2008') return QQ_2008.accent
  if (layout === 'y2k-jelly') return Y2K_JELLY.pink
  if (layout === 'pop-comic') return POP_COMIC.primary
  if (layout === 'dessert-menu') return DESSERT_MENU.primary
  if (layout === 'summer-pool') return SUMMER_POOL.primary
  if (layout === 'morandi-fog') return MORANDI_FOG.fogBlue
  if (layout === 'sakura-story') return SAKURA_STORY.accent
  if (layout === 'pure-black') return PURE_BLACK.white
  if (layout === 'discord') return DISCORD.blurple
  return '#07C160'
}

function composerTextareaStyle(maxHeight = WECHAT_COMPOSER_MAX_HEIGHT_PX): CSSProperties {
  return {
    color: 'var(--wx-text)',
    maxHeight,
    ...wechatChatComposerFontStyle,
  }
}

function ImessageSendIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 19V5m0 0l-6 6m6-6l6 6"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TelegramSendIcon() {
  return (
    <svg className="ml-0.5 h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  )
}

/** 微信 App 输入栏：语音 / 表情用主题贴图；加号 / 键盘仍为矢量 */
/** 贴图墨色约 #1D1D1F；已去浅灰底，改用 currentColor 与输入栏按钮色统一 */
const WECHAT_THEME_VOICE_BTN_URL = publicAssetUrl('/image/微信主题语音按钮.png')
const WECHAT_THEME_EMOJI_BTN_URL = publicAssetUrl('/image/微信主题表情按钮.png')
const WECHAT_THEME_KEYBOARD_BTN_URL = publicAssetUrl('/image/微信主题键盘按钮.png')

/** 微信主题输入栏贴图：mask + currentColor，夜间/日间跟随 --wx-chat-input-btn-color */
function WechatThemeAssetIcon({ src }: { src: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none block h-11 w-11 shrink-0 select-none"
      style={{
        backgroundColor: 'currentColor',
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    />
  )
}

function WechatCircleVoiceIcon() {
  return <WechatThemeAssetIcon src={WECHAT_THEME_VOICE_BTN_URL} />
}

function WechatCircleSmileIcon() {
  return <WechatThemeAssetIcon src={WECHAT_THEME_EMOJI_BTN_URL} />
}

function WechatCirclePlusIcon() {
  return (
    <svg width={32} height={32} viewBox="0 0 32 32" fill="none" aria-hidden>
      <circle cx="16" cy="16" r="12.25" stroke="currentColor" strokeWidth={1.7} />
      <path d="M16 10.4v11.2M10.4 16h11.2" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" />
    </svg>
  )
}

function WechatCircleKeyboardIcon() {
  return <WechatThemeAssetIcon src={WECHAT_THEME_KEYBOARD_BTN_URL} />
}

export function ChatInputBar({
  inputMode,
  btnPx,
  btnColor,
  borderRadius,
  borderColor,
  backgroundColor,
  layout = 'lumi',
  wechatSendMode = 'enter',
  sendButtonColor,
  draft,
  sendBusy,
  planeCanAct,
  plusMenuOpen,
  onToggleInputMode,
  textareaRef,
  onVoicePointerDown,
  onVoicePointerMove,
  onVoicePointerUp,
  onDraftChange,
  onComposerKeyDown,
  onToggleEmoji,
  onShowKeyboard,
  emojiPanelOpen = false,
  onTogglePlus,
  onSend,
  onQuickCamera,
  onQuickPhoto,
  composerPeerName,
  discordNight = true,
}: {
  inputMode: 'text' | 'voice'
  btnPx: number
  btnColor: string
  borderRadius: number
  borderColor: string
  /** 输入胶囊底色（X 风格等） */
  backgroundColor?: string
  layout?:
    | 'lumi'
    | 'wechat'
    | 'imessage'
    | 'telegram'
    | 'talkmaker'
    | 'line'
    | 'twitter'
    | 'magazine'
    | 'pixel'
    | 'receipt'
    | 'seoul'
    | 'otome'
    | 'vapor'
    | 'nokia-lcd'
    | 'win-xp'
    | 'qq-2008'
    | 'y2k-jelly'
    | 'pop-comic'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'discord'
  /** 微信模版：仅回车 / 回车+发送按钮 */
  wechatSendMode?: 'enter' | 'button'
  sendButtonColor?: string
  draft: string
  sendBusy: boolean
  planeCanAct: boolean
  plusMenuOpen: boolean
  onToggleInputMode: () => void
  textareaRef: RefObject<HTMLDivElement | null>
  onVoicePointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onVoicePointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onVoicePointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void
  onDraftChange: (v: string) => void
  onComposerKeyDown: (e: ReactKeyboardEvent<HTMLDivElement>) => void
  onToggleEmoji: () => void
  /** 表情面板已展开时，点「键盘」收起面板并聚焦输入框 */
  onShowKeyboard?: () => void
  emojiPanelOpen?: boolean
  onTogglePlus: () => void
  onSend: () => void
  /** LINE 底栏：快捷拍摄 */
  onQuickCamera?: () => void
  /** LINE 底栏：快捷相册 */
  onQuickPhoto?: () => void
  /** Discord 占位：Message @昵称 */
  composerPeerName?: string
  /** Discord 日/夜色板 */
  discordNight?: boolean
}) {
  const onEmojiOrKeyboardClick = () => {
    if (emojiPanelOpen) onShowKeyboard?.()
    else onToggleEmoji()
  }
  const hasDraft = draft.trim().length > 0
  const [magazineFocused, setMagazineFocused] = useState(false)
  const [magazineSendFlash, setMagazineSendFlash] = useState(false)
  const [pixelAPressed, setPixelAPressed] = useState(false)
  const [pixelMicLit, setPixelMicLit] = useState(0)
  const [receiptPrintBump, setReceiptPrintBump] = useState(false)
  const [seoulFocused, setSeoulFocused] = useState(false)
  const [seoulSendFlash, setSeoulSendFlash] = useState(false)
  const [otomeFocused, setOtomeFocused] = useState(false)
  const [otomeSendBump, setOtomeSendBump] = useState(false)
  const [vaporFocused, setVaporFocused] = useState(false)
  const [vaporSendBurst, setVaporSendBurst] = useState(false)
  const [y2kFocused, setY2kFocused] = useState(false)
  const [y2kSendStar, setY2kSendStar] = useState(false)
  const [y2kFocusTwinkle, setY2kFocusTwinkle] = useState(false)
  const [popComicFocused, setPopComicFocused] = useState(false)
  const [popComicBam, setPopComicBam] = useState(false)
  const [popComicClick, setPopComicClick] = useState(false)
  const [dessertMenuFocused, setDessertMenuFocused] = useState(false)
  const [dessertMenuDing, setDessertMenuDing] = useState(false)
  const [dessertMenuPolaroid, setDessertMenuPolaroid] = useState(false)
  const [sakuraStoryFocused, setSakuraStoryFocused] = useState(false)
  const [sakuraStoryBurst, setSakuraStoryBurst] = useState(false)
  const [sakuraStoryShutter, setSakuraStoryShutter] = useState(false)
  const [summerPoolFocused, setSummerPoolFocused] = useState(false)
  const [summerPoolSplash, setSummerPoolSplash] = useState(false)
  const [summerPoolShutter, setSummerPoolShutter] = useState(false)
  const [summerPoolMicRipple, setSummerPoolMicRipple] = useState(false)
  const [morandiFogFocused, setMorandiFogFocused] = useState(false)
  const [morandiFogMicPulse, setMorandiFogMicPulse] = useState(false)
  const [pureBlackFocused, setPureBlackFocused] = useState(false)
  const sendBtnColor =
    layout === 'wechat' ||
    layout === 'imessage' ||
    layout === 'telegram' ||
    layout === 'talkmaker' ||
    layout === 'line' ||
    layout === 'twitter' ||
    layout === 'magazine' ||
    layout === 'pixel' ||
    layout === 'receipt' ||
    layout === 'seoul' ||
    layout === 'otome' ||
    layout === 'vapor' ||
    layout === 'nokia-lcd' ||
    layout === 'win-xp' ||
    layout === 'qq-2008' ||
    layout === 'y2k-jelly' ||
    layout === 'pop-comic' ||
    layout === 'dessert-menu' ||
    layout === 'sakura-story' ||
    layout === 'pure-black' ||
    layout === 'discord'
      ? resolveSendButtonColor(layout, sendButtonColor)
      : undefined

  if (layout === 'discord') {
    const D = resolveDiscordPalette(discordNight)
    const canSend = !(sendBusy || !planeCanAct || !hasDraft)
    const peerHint = (composerPeerName ?? '').trim() || '对方'
    return (
      <div
        className="relative flex w-full items-end px-3 py-2"
        style={{
          background: D.chatBg,
          minHeight: D.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: D.font,
        }}
        data-wx-discord-composer=""
      >
        <div
          className="flex w-full min-w-0 items-end gap-2 px-2 py-1.5"
          style={{
            ...discordSurface(D.slot, { radius: D.radius, border: 'transparent', night: discordNight }),
            minHeight: D.composerH,
          }}
        >
          <button
            type="button"
            onClick={onTogglePlus}
            aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
            className="mb-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-0"
            style={{
              background: D.soft,
              color: D.deep,
              fontSize: 18,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            ＋
          </button>
          <button
            type="button"
            aria-label="拍摄"
            onClick={() => onQuickCamera?.()}
            className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-0 bg-transparent"
          >
            <Camera size={22} strokeWidth={2} color={D.soft} aria-hidden />
          </button>
          <div className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden">
            {inputMode === 'voice' ? (
              <motion.button
                type="button"
                onPointerDown={onVoicePointerDown}
                onPointerMove={onVoicePointerMove}
                onPointerUp={onVoicePointerUp}
                onPointerCancel={onVoicePointerUp}
                className="flex w-full items-center justify-center bg-transparent outline-none"
                style={{
                  touchAction: 'none',
                  minHeight: 32,
                  ...discordFontStyle({ color: D.muted, fontSize: 14 }, discordNight),
                }}
              >
                按住说话
              </motion.button>
            ) : (
              <WeChatComposerField
                ref={textareaRef}
                className="min-w-0 w-full resize-none bg-transparent outline-none"
                maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                style={{
                  ...composerTextareaStyle(),
                  ...discordFontStyle({ color: D.ink, fontSize: 15 }, discordNight),
                  minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                  paddingTop: 6,
                  paddingBottom: 6,
                  lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
                }}
                placeholder={`给 @${peerHint} 发消息`}
                aria-label="输入消息"
                value={draft}
                onChange={onDraftChange}
                onKeyDown={onComposerKeyDown}
              />
            )}
          </div>
          <button
            type="button"
            aria-label={emojiPanelOpen ? '键盘' : '表情'}
            onClick={onEmojiOrKeyboardClick}
            className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-0 bg-transparent"
          >
            {emojiPanelOpen ? (
              <Keyboard size={22} strokeWidth={2} color={D.soft} aria-hidden />
            ) : (
              <Smile size={22} strokeWidth={2} color={D.soft} aria-hidden />
            )}
          </button>
          <button
            type="button"
            aria-label="语音输入"
            onClick={onToggleInputMode}
            className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-0 bg-transparent"
          >
            <Mic
              size={22}
              strokeWidth={2}
              color={inputMode === 'voice' ? D.danger : D.soft}
              aria-hidden
            />
          </button>
          <button
            type="button"
            aria-label="发送"
            disabled={!canSend}
            onClick={onSend}
            className="mb-0.5 flex h-[34px] w-[34px] shrink-0 items-center justify-center border-0 disabled:opacity-50"
            style={{
              borderRadius: 6,
              background: canSend ? D.blurple : D.disabled,
              opacity: canSend ? 1 : 0.5,
              transform: canSend ? undefined : undefined,
            }}
          >
            <SendPlaneIcon color={D.white} />
          </button>
        </div>
      </div>
    )
  }

  if (layout === 'qq-2008') {
    return (
      <div
        className="flex w-full flex-col"
        style={{
          backgroundColor: QQ_2008.face,
          minHeight: QQ_2008.inputH,
          borderTop: `1px solid ${QQ_2008.faceDark}`,
          paddingBottom: 'max(6px, env(safe-area-inset-bottom, 0px))',
          fontFamily: QQ_2008.font,
          ...qq2008RaisedBorder({ borderWidth: 0, boxShadow: `inset 0 1px 0 ${QQ_2008.btnHi}` }),
        }}
        data-wx-qq-2008-composer=""
      >
        {/* 格式工具条：通栏两端均布 */}
        <div className="flex w-full items-center justify-evenly px-2 pt-1.5">
          <button
            type="button"
            className="flex h-7 min-w-7 items-center justify-center border-0 active:opacity-70"
            style={{
              ...qq2008FontStyle({ fontSize: 13, fontWeight: 700, color: '#1A8F3C' }),
              background: QQ_2008.btnFace,
              ...qq2008RaisedBorder({ borderWidth: 1 }),
            }}
            aria-label="字体"
          >
            A
          </button>
          <button
            type="button"
            onClick={onEmojiOrKeyboardClick}
            className="flex h-7 min-w-7 items-center justify-center border-0 active:opacity-70"
            style={{
              background: emojiPanelOpen ? QQ_2008.track : QQ_2008.btnFace,
              ...qq2008RaisedBorder({ borderWidth: 1 }),
              fontSize: 13,
            }}
            aria-label={emojiPanelOpen ? '键盘' : '表情'}
          >
            ☺
          </button>
          <button
            type="button"
            onClick={() => onQuickPhoto?.()}
            className="flex h-7 min-w-7 items-center justify-center border-0 active:opacity-70"
            style={{
              background: QQ_2008.btnFace,
              ...qq2008RaisedBorder({ borderWidth: 1 }),
              fontSize: 12,
            }}
            aria-label="图片"
          >
            🖼
          </button>
          <button
            type="button"
            onClick={onTogglePlus}
            className="flex h-7 min-w-7 items-center justify-center border-0 active:opacity-70"
            style={{
              background: plusMenuOpen ? QQ_2008.track : QQ_2008.btnFace,
              ...qq2008RaisedBorder({ borderWidth: 1 }),
              fontSize: 12,
              color: QQ_2008.pink,
            }}
            aria-label="更多"
          >
            ♥
          </button>
          <button
            type="button"
            onClick={onToggleInputMode}
            className="px-2 py-0.5 active:opacity-70"
            style={{
              ...qq2008FontStyle({ fontSize: 10, color: QQ_2008.link }),
              background: QQ_2008.btnFace,
              ...qq2008RaisedBorder({ borderWidth: 1 }),
            }}
          >
            {inputMode === 'voice' ? '键盘' : '语音'}
          </button>
        </div>
        <div className="flex w-full flex-col gap-1.5 px-2 py-1.5">
          <div
            className="relative box-border flex min-w-0 w-full items-start overflow-hidden px-2 py-1.5"
            style={{
              minHeight: 52,
              background: QQ_2008.inputBg,
              ...qq2008InsetBorder({ borderWidth: 1 }),
              borderRadius: 0,
            }}
            data-wx-chat-input-shell=""
          >
            {inputMode === 'voice' ? (
              <motion.button
                type="button"
                onPointerDown={onVoicePointerDown}
                onPointerMove={onVoicePointerMove}
                onPointerUp={onVoicePointerUp}
                onPointerCancel={onVoicePointerUp}
                className="flex min-h-[40px] w-full items-center justify-center bg-transparent outline-none"
                style={{
                  ...qq2008FontStyle({ color: QQ_2008.muted, fontSize: 12, fontWeight: 700 }),
                  touchAction: 'none',
                }}
              >
                按住说话
              </motion.button>
            ) : (
              <WeChatComposerField
                ref={textareaRef}
                className="min-h-[40px] min-w-0 w-full resize-none bg-transparent outline-none"
                maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                style={{
                  ...composerTextareaStyle(),
                  ...qq2008FontStyle({ color: QQ_2008.ink }),
                  minHeight: 40,
                  lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
                }}
                placeholder="准备发送消息"
                aria-label="输入消息"
                value={draft}
                onChange={onDraftChange}
                onKeyDown={onComposerKeyDown}
              />
            )}
          </div>
          <div className="flex w-full items-center justify-between gap-2">
            <Qq2008CloseBtn
              onClick={() => window.dispatchEvent(new Event('wx-qq-2008-close'))}
            />
            <Qq2008SendBtn onClick={onSend} disabled={sendBusy || !planeCanAct || !hasDraft} />
          </div>
        </div>
      </div>
    )
  }

  if (layout === 'win-xp') {
    return (
      <div
        className="flex w-full flex-col"
        style={{
          backgroundColor: WIN_XP.face,
          minHeight: WIN_XP.inputH,
          borderTop: `1px solid ${WIN_XP.faceDk}`,
          paddingBottom: 'max(6px, env(safe-area-inset-bottom, 0px))',
          fontFamily: WIN_XP.font,
          ...winXpRaisedBorder({ borderWidth: 0, boxShadow: `inset 0 1px 0 ${WIN_XP.white}` }),
        }}
        data-wx-win-xp-composer=""
      >
        <div className="flex w-full items-end gap-1 px-1.5 py-1.5">
          <WinXpStartBtn label="开始" onClick={onTogglePlus} active={plusMenuOpen} />
          <WinXpTextBtn label="相机" onClick={() => onQuickCamera?.()} />
          <div
            className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-1.5"
            style={{
              minHeight: 32,
              background: WIN_XP.inputBg,
              ...winXpInsetBorder({ borderWidth: 2 }),
              borderRadius: 0,
            }}
            data-wx-chat-input-shell=""
          >
            {inputMode === 'voice' ? (
              <motion.button
                type="button"
                onPointerDown={onVoicePointerDown}
                onPointerMove={onVoicePointerMove}
                onPointerUp={onVoicePointerUp}
                onPointerCancel={onVoicePointerUp}
                className="flex min-h-[28px] w-full items-center justify-center bg-transparent outline-none"
                style={{
                  ...winXpFontStyle({ color: WIN_XP.muted, fontSize: 12, fontWeight: 700 }),
                  touchAction: 'none',
                }}
              >
                按住说话
              </motion.button>
            ) : (
              <WeChatComposerField
                ref={textareaRef}
                className="min-h-[28px] min-w-0 w-full resize-none bg-transparent outline-none"
                maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                style={{
                  ...composerTextareaStyle(),
                  ...winXpFontStyle({ color: WIN_XP.ink }),
                  minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                  lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
                }}
                placeholder="输入消息…"
                aria-label="输入消息"
                value={draft}
                onChange={onDraftChange}
                onKeyDown={onComposerKeyDown}
              />
            )}
          </div>
          <WinXpTextBtn
            label={emojiPanelOpen ? '键盘' : '表情'}
            onClick={onEmojiOrKeyboardClick}
            active={emojiPanelOpen}
          />
          <WinXpTextBtn
            label={inputMode === 'voice' ? '键盘' : '语音'}
            onClick={onToggleInputMode}
            active={inputMode === 'voice'}
          />
          <WinXpSendBtn onClick={onSend} disabled={sendBusy || !planeCanAct || !hasDraft} />
        </div>
      </div>
    )
  }

  if (layout === 'nokia-lcd') {
    const waveChars = '▁▂▃▅▆▇▆▅▃▂▁'
    return (
      <div
        className="flex w-full flex-col"
        style={{
          backgroundColor: NOKIA_LCD.lite,
          minHeight: NOKIA_LCD.inputH,
          borderTop: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          paddingBottom: 'max(8px, env(safe-area-inset-bottom, 0px))',
          fontFamily: NOKIA_LCD.font,
          boxShadow: 'none',
        }}
        data-wx-nokia-lcd-composer=""
        data-nokia-caret={inputMode === 'text' && !draft ? '1' : undefined}
      >
        <div className="flex w-full items-end gap-0.5 px-1.5 py-1.5">
          <NokiaLcdTextBtn
            label="功能表"
            onClick={onTogglePlus}
            active={plusMenuOpen}
          />
          <NokiaLcdTextBtn label="照相" onClick={() => onQuickCamera?.()} />
          <div
            className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-1.5"
            style={{
              minHeight: 36,
              background: NOKIA_LCD.inputBg,
              border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
              borderRadius: NOKIA_LCD.radius,
              boxShadow: 'none',
            }}
            data-wx-chat-input-shell=""
          >
            {inputMode === 'voice' ? (
              <motion.button
                type="button"
                onPointerDown={onVoicePointerDown}
                onPointerMove={onVoicePointerMove}
                onPointerUp={onVoicePointerUp}
                onPointerCancel={onVoicePointerUp}
                className="flex min-h-[28px] w-full items-center justify-center bg-transparent outline-none"
                style={{
                  ...nokiaLcdFontStyle({
                    color: NOKIA_LCD.ink,
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                  }),
                  touchAction: 'none',
                }}
              >
                {waveChars}
              </motion.button>
            ) : (
              <WeChatComposerField
                ref={textareaRef}
                className="min-h-[28px] min-w-0 w-full resize-none bg-transparent outline-none"
                maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                style={{
                  ...composerTextareaStyle(),
                  ...nokiaLcdFontStyle({ color: NOKIA_LCD.ink }),
                  minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                  lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
                }}
                placeholder="输入短信…"
                aria-label="输入消息"
                value={draft}
                onChange={onDraftChange}
                onKeyDown={onComposerKeyDown}
              />
            )}
          </div>
          <NokiaLcdTextBtn
            label={emojiPanelOpen ? 'ABC' : ':-)'}
            onClick={onEmojiOrKeyboardClick}
            active={emojiPanelOpen}
          />
          <NokiaLcdTextBtn
            label={inputMode === 'voice' ? '●' : '麦'}
            onClick={onToggleInputMode}
            active={inputMode === 'voice'}
          />
          <NokiaLcdSendBtn
            onClick={onSend}
            disabled={sendBusy || !planeCanAct || !hasDraft}
          />
        </div>
      </div>
    )
  }

  if (layout === 'vapor') {
    const handleVaporSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setVaporSendBurst(true)
      window.setTimeout(() => setVaporSendBurst(false), VAPOR.sendMs)
      onSend()
    }
    return (
      <div
        className="flex w-full items-end gap-0.5 px-2 py-2"
        style={{
          background: VAPOR.glass,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          minHeight: VAPOR.inputH,
          borderTop: `1px solid ${VAPOR.cyan}`,
          boxShadow: VAPOR.glowCyanSoft,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: VAPOR.font,
        }}
        data-wx-vapor-composer=""
      >
        <VaporIconBtn
          label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          color={VAPOR.pink}
          glow={plusMenuOpen}
        >
          <span
            className="flex size-7 items-center justify-center rounded-full"
            style={{
              border: `1.5px solid ${VAPOR.pink}`,
              boxShadow: plusMenuOpen ? VAPOR.glowPink : VAPOR.glowPinkSoft,
            }}
          >
            <Plus size={15} strokeWidth={1.5} aria-hidden />
          </span>
        </VaporIconBtn>
        <VaporIconBtn label="拍摄" onClick={() => onQuickCamera?.()} color={VAPOR.cyan}>
          <Camera size={22} strokeWidth={1.5} aria-hidden />
        </VaporIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-0.5"
          style={{
            minHeight: VAPOR.composerH,
            background: VAPOR.bg,
            borderRadius: VAPOR.radius,
            border: `1px solid ${vaporFocused ? VAPOR.pink : VAPOR.cyan}`,
            boxShadow: vaporFocused ? VAPOR.glowPinkSoft : VAPOR.glowCyanSoft,
            transition: `border-color ${VAPOR.hoverMs}ms ease-out, box-shadow ${VAPOR.hoverMs}ms ease-out`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-0.5 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: VAPOR.composerH }}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5"
                  style={{
                    height: 6 + ((i * 5) % 14),
                    borderRadius: 1,
                    background: i % 2 === 0 ? VAPOR.pink : VAPOR.cyan,
                    opacity: 0.45 + (i % 3) * 0.15,
                    boxShadow: `0 0 6px ${i % 2 === 0 ? VAPOR.pink : VAPOR.cyan}`,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3.5 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...vaporFontStyle({ color: VAPOR.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="TYPE SOMETHING_"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setVaporFocused(true)}
              onBlur={() => setVaporFocused(false)}
            />
          )}
        </div>

        <VaporIconBtn
          label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          color={VAPOR.pink}
        >
          {emojiPanelOpen ? (
            <Keyboard size={22} strokeWidth={1.5} aria-hidden />
          ) : (
            <Smile size={22} strokeWidth={1.5} aria-hidden />
          )}
        </VaporIconBtn>
        <VaporIconBtn
          label="语音输入"
          onClick={onToggleInputMode}
          color={inputMode === 'voice' ? VAPOR.pink : VAPOR.cyan}
          className={inputMode === 'voice' ? 'wx-vapor-mic-breathe' : ''}
          glow={inputMode === 'voice'}
        >
          <Mic size={22} strokeWidth={1.5} aria-hidden />
        </VaporIconBtn>
        <button
          type="button"
          onClick={handleVaporSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          className="relative flex shrink-0 items-center justify-center disabled:opacity-35"
          style={{
            width: VAPOR.sendBtn,
            height: VAPOR.sendBtn,
            borderRadius: 999,
            background: 'transparent',
            color: VAPOR.pink,
            border: `1.5px solid ${VAPOR.pink}`,
            boxShadow: vaporSendBurst ? undefined : VAPOR.glowPinkSoft,
            animation: vaporSendBurst ? `wxVaporSendBurstRing ${VAPOR.sendMs}ms ease-out` : undefined,
            transition: `box-shadow ${VAPOR.hoverMs}ms ease-out`,
          }}
          aria-label="发送"
        >
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 19V5m0 0l-6 6m6-6l6 6"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <style>{`
          @keyframes wxVaporMicBreathe {
            0%, 100% { opacity: 1; box-shadow: 0 0 8px ${VAPOR.pink}; }
            50% { opacity: 0.45; box-shadow: 0 0 18px ${VAPOR.pink}; }
          }
          .wx-vapor-mic-breathe {
            animation: wxVaporMicBreathe ${VAPOR.typingPeriod}s ease-in-out infinite;
          }
          @keyframes wxVaporSendBurstRing {
            0% { box-shadow: 0 0 0 0 rgba(255,110,199,0.85); }
            100% { box-shadow: 0 0 28px 12px rgba(255,110,199,0); }
          }
        `}</style>
      </div>
    )
  }

  if (layout === 'otome') {
    const handleOtomeSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setOtomeSendBump(true)
      window.setTimeout(() => setOtomeSendBump(false), OTOME.sendMs)
      onSend()
    }
    return (
      <div
        className="flex w-full items-end gap-0.5 px-2 py-2"
        style={{
          background: OTOME.glass,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          minHeight: OTOME.inputH,
          borderTop: `1px solid ${OTOME.accent}`,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: OTOME.font,
        }}
        data-wx-otome-composer=""
      >
        <OtomeIconBtn
          label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          color={plusMenuOpen ? OTOME.accent : OTOME.icon}
        >
          <span
            className="flex size-7 items-center justify-center rounded-full"
            style={{ border: `1.5px solid ${plusMenuOpen ? OTOME.accent : OTOME.icon}` }}
          >
            <Plus size={16} strokeWidth={1.5} aria-hidden />
          </span>
        </OtomeIconBtn>
        <OtomeIconBtn label="拍摄" onClick={() => onQuickCamera?.()}>
          <Camera size={22} strokeWidth={1.5} aria-hidden />
        </OtomeIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-0.5"
          style={{
            minHeight: OTOME.composerH,
            background: OTOME.composerFill,
            borderRadius: OTOME.pillRadius,
            boxShadow: otomeFocused ? `0 0 0 1.5px ${OTOME.accent}` : 'none',
            transition: `box-shadow ${OTOME.hoverMs}ms ease-out`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-0.5 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: OTOME.composerH }}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 6 + ((i * 5) % 14),
                    background: OTOME.accent,
                    opacity: 0.45 + (i % 3) * 0.15,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3.5 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...otomeFontStyle({ color: OTOME.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="说点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setOtomeFocused(true)}
              onBlur={() => setOtomeFocused(false)}
            />
          )}
        </div>

        <OtomeIconBtn label={emojiPanelOpen ? '键盘' : '表情'} onClick={onEmojiOrKeyboardClick}>
          {emojiPanelOpen ? (
            <Keyboard size={22} strokeWidth={1.5} aria-hidden />
          ) : (
            <Smile size={22} strokeWidth={1.5} aria-hidden />
          )}
        </OtomeIconBtn>
        <OtomeIconBtn
          label="语音输入"
          onClick={onToggleInputMode}
          color={inputMode === 'voice' ? OTOME.berry : OTOME.icon}
          className={inputMode === 'voice' ? 'wx-otome-mic-breathe' : ''}
        >
          <Mic size={22} strokeWidth={1.5} aria-hidden />
        </OtomeIconBtn>
        <button
          type="button"
          onClick={handleOtomeSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          className="relative flex shrink-0 items-center justify-center border-0 disabled:opacity-35"
          style={{
            width: OTOME.sendBtn,
            height: OTOME.sendBtn,
            borderRadius: 999,
            background: OTOME.accent,
            color: OTOME.white,
            boxShadow: OTOME.shadow,
            transform: otomeSendBump ? 'scale(0.9)' : 'scale(1)',
            transition: `transform ${OTOME.sendMs}ms ${OTOME.spring}`,
          }}
          aria-label="发送"
        >
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 19V5m0 0l-6 6m6-6l6 6"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {otomeSendBump
            ? [0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="pointer-events-none absolute size-1.5 rounded-full"
                  style={{
                    background: OTOME.champagne,
                    animation: `wxOtomeSpark ${OTOME.sendMs}ms ease-out both`,
                    ['--dx' as string]: `${(i - 1) * 14}px`,
                    ['--dy' as string]: `${-10 - i * 4}px`,
                    left: '50%',
                    top: '40%',
                  }}
                />
              ))
            : null}
        </button>
        <style>{`
          @keyframes wxOtomeMicBreathe {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.45; }
          }
          .wx-otome-mic-breathe {
            animation: wxOtomeMicBreathe ${OTOME.typingPeriod}s ease-in-out infinite;
          }
          @keyframes wxOtomeSpark {
            0% { opacity: 0.9; transform: translate(-50%, -50%) scale(0.4); }
            100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1); }
          }
        `}</style>
      </div>
    )
  }

  if (layout === 'summer-pool') {
    const handleSummerFocus = () => setSummerPoolFocused(true)
    const handleSummerSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setSummerPoolSplash(true)
      window.setTimeout(() => setSummerPoolSplash(false), SUMMER_POOL.sendMs)
      onSend()
    }
    const handleSummerCamera = () => {
      setSummerPoolShutter(true)
      window.setTimeout(() => setSummerPoolShutter(false), SUMMER_POOL.shutterMs)
      onQuickCamera?.()
    }
    return (
      <div
        className="relative flex w-full items-end gap-0.5 px-2 py-2"
        style={{
          ...summerPoolGlassSurface(summerPoolHeaderBg(), {
            border: 'rgba(255,255,255,0.55)',
            radius: 0,
            blur: SUMMER_POOL.blurHeader,
            extraShadow: 'none',
          }),
          borderLeft: 'none',
          borderRight: 'none',
          borderBottom: 'none',
          minHeight: SUMMER_POOL.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: SUMMER_POOL.font,
        }}
        data-wx-summer-pool-composer=""
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[7px] overflow-hidden" aria-hidden>
          <SummerPoolWaveLine />
        </div>
        <SummerPoolPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <div className="relative">
          <SummerPoolIconBtn aria-label="拍摄" onClick={handleSummerCamera}>
            <Camera size={20} strokeWidth={2} color={SUMMER_POOL.icon} aria-hidden />
          </SummerPoolIconBtn>
          {summerPoolShutter ? (
            <span
              className="pointer-events-none absolute inset-[-4px] rounded-full"
              aria-hidden
              style={{
                background: 'rgba(255,255,255,0.75)',
                animation: `wxSummerPoolShutterFlash ${SUMMER_POOL.shutterMs}ms ${SUMMER_POOL.spring} both`,
              }}
            />
          ) : null}
        </div>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: SUMMER_POOL.composerH,
            minHeight: SUMMER_POOL.composerH,
            ...summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
              border: summerPoolFocused ? SUMMER_POOL.primary : 'rgba(255,255,255,0.65)',
              radius: SUMMER_POOL.composerRadius,
              extraShadow: summerPoolFocused
                ? `0 0 0 3px rgba(29,167,224,0.28), ${SUMMER_POOL.shadowSoft}`
                : SUMMER_POOL.shadowSoft,
            }),
            transition: `box-shadow ${SUMMER_POOL.hoverMs}ms ${SUMMER_POOL.spring}`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="relative flex w-full items-center justify-center gap-0.5 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: SUMMER_POOL.composerH }}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 5 + ((i * 4) % 12),
                    background: i % 2 === 0 ? SUMMER_POOL.primary : SUMMER_POOL.selfTo,
                    opacity: 0.45 + (i % 3) * 0.15,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3.5 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...summerPoolFontStyle({ color: SUMMER_POOL.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="说点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={handleSummerFocus}
              onBlur={() => setSummerPoolFocused(false)}
            />
          )}
        </div>

        <SummerPoolIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          active={emojiPanelOpen}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={2} color={SUMMER_POOL.icon} aria-hidden />
          ) : (
            <SummerPoolSunSmileIcon />
          )}
        </SummerPoolIconBtn>
        <SummerPoolIconBtn
          aria-label="语音输入"
          onClick={() => {
            setSummerPoolMicRipple(true)
            window.setTimeout(() => setSummerPoolMicRipple(false), SUMMER_POOL.hoverMs)
            onToggleInputMode()
          }}
          active={inputMode === 'voice'}
          ripple={summerPoolMicRipple || inputMode === 'voice'}
        >
          <Mic size={20} strokeWidth={2} color={SUMMER_POOL.icon} aria-hidden />
        </SummerPoolIconBtn>
        <SummerPoolSendBtn
          onClick={handleSummerSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          bursting={summerPoolSplash}
        />
      </div>
    )
  }

  if (layout === 'morandi-fog') {
    const handleMorandiFocus = () => setMorandiFogFocused(true)
    const handleMorandiSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      onSend()
    }
    return (
      <div
        className="relative flex w-full items-end gap-0.5 px-2 py-2"
        style={{
          ...morandiFogGlassSurface(morandiFogHeaderBg(), {
            radius: 0,
            blur: MORANDI_FOG.blurHeader,
            extraShadow: 'none',
          }),
          borderLeft: 'none',
          borderRight: 'none',
          borderBottom: 'none',
          minHeight: MORANDI_FOG.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: MORANDI_FOG.font,
        }}
        data-wx-morandi-fog-composer=""
      >
        <MorandiFogPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <MorandiFogIconBtn aria-label="拍摄" onClick={() => onQuickCamera?.()}>
          <Camera size={20} strokeWidth={1.6} color={MORANDI_FOG.icon} aria-hidden />
        </MorandiFogIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: MORANDI_FOG.composerH,
            minHeight: MORANDI_FOG.composerH,
            background: morandiFogFocused ? '#D9CFC1' : MORANDI_FOG.otherBubble,
            borderRadius: MORANDI_FOG.composerRadius,
            boxShadow: 'none',
            transition: `background ${MORANDI_FOG.hoverMs}ms ease-in-out`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="relative flex w-full items-center justify-center gap-0.5 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: MORANDI_FOG.composerH }}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 5 + ((i * 4) % 12),
                    background: MORANDI_FOG.fogBlue,
                    opacity: 0.35 + (i % 3) * 0.15,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3.5 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...morandiFogFontStyle({ color: MORANDI_FOG.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="说点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={handleMorandiFocus}
              onBlur={() => setMorandiFogFocused(false)}
            />
          )}
        </div>

        <MorandiFogIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          active={emojiPanelOpen}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={1.6} color={MORANDI_FOG.icon} aria-hidden />
          ) : (
            <MorandiFogSunSmileIcon />
          )}
        </MorandiFogIconBtn>
        <MorandiFogIconBtn
          aria-label="语音输入"
          onClick={() => {
            setMorandiFogMicPulse(true)
            window.setTimeout(() => setMorandiFogMicPulse(false), MORANDI_FOG.hoverMs)
            onToggleInputMode()
          }}
          active={inputMode === 'voice'}
          ripple={morandiFogMicPulse || inputMode === 'voice'}
        >
          <Mic size={20} strokeWidth={1.6} color={MORANDI_FOG.icon} aria-hidden />
        </MorandiFogIconBtn>
        <MorandiFogSendBtn
          onClick={handleMorandiSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
        />
      </div>
    )
  }

  if (layout === 'y2k-jelly') {
    const y2kWaveColors = [Y2K_JELLY.pink, Y2K_JELLY.blue, Y2K_JELLY.yellow] as const
    const handleY2kFocus = () => {
      setY2kFocused(true)
      setY2kFocusTwinkle(true)
      window.setTimeout(() => setY2kFocusTwinkle(false), Y2K_JELLY.sendMs * 2)
    }
    const handleY2kSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setY2kSendStar(true)
      window.setTimeout(() => setY2kSendStar(false), Y2K_JELLY.sendMs)
      onSend()
    }
    return (
      <div
        className="relative flex w-full items-end gap-0.5 px-2 py-2"
        style={{
          background: y2kJellyHeaderBg(),
          minHeight: Y2K_JELLY.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: Y2K_JELLY.font,
        }}
        data-wx-y2k-jelly-composer=""
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[6px] overflow-hidden" aria-hidden>
          <Y2kJellyCandyWave />
        </div>
        <Y2kJellyIconBtn
          aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          active={plusMenuOpen}
        >
          <Plus size={18} strokeWidth={2} aria-hidden />
        </Y2kJellyIconBtn>
        <Y2kJellyIconBtn aria-label="拍摄" onClick={() => onQuickCamera?.()}>
          <Camera size={18} strokeWidth={2} aria-hidden />
        </Y2kJellyIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-0.5"
          style={{
            height: Y2K_JELLY.composerH,
            minHeight: Y2K_JELLY.composerH,
            ...y2kJellySurface(Y2K_JELLY.white, {
              border: y2kFocused ? Y2K_JELLY.pink : 'rgba(255,126,200,0.28)',
              radius: Y2K_JELLY.composerRadius,
              extraShadow: y2kFocused ? `0 0 0 2px ${Y2K_JELLY.pink}` : 'none',
            }),
            transition: `box-shadow ${Y2K_JELLY.hoverMs}ms ${Y2K_JELLY.spring}`,
          }}
        >
          {y2kFocusTwinkle ? (
            <span
              className="pointer-events-none absolute right-2 top-1 wx-y2k-jelly-twinkle"
              aria-hidden
              style={{ color: Y2K_JELLY.yellow, fontSize: 12, lineHeight: 1 }}
            >
              ★
            </span>
          ) : null}
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-0.5 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: Y2K_JELLY.composerH }}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 6 + ((i * 5) % 14),
                    background: y2kWaveColors[i % 3],
                    opacity: 0.5 + (i % 3) * 0.15,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3.5 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...y2kJellyFontStyle({ color: Y2K_JELLY.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="说点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={handleY2kFocus}
              onBlur={() => setY2kFocused(false)}
            />
          )}
        </div>

        <Y2kJellyIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          active={emojiPanelOpen}
        >
          {emojiPanelOpen ? (
            <Keyboard size={18} strokeWidth={2} aria-hidden />
          ) : (
            <Smile size={18} strokeWidth={2} aria-hidden />
          )}
        </Y2kJellyIconBtn>
        <Y2kJellyIconBtn
          aria-label="语音输入"
          onClick={onToggleInputMode}
          active={inputMode === 'voice'}
          className={inputMode === 'voice' ? 'wx-y2k-jelly-typing-bean' : ''}
        >
          <Mic size={18} strokeWidth={2} aria-hidden />
        </Y2kJellyIconBtn>
        <Y2kJellySendBtn
          onClick={handleY2kSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          bursting={y2kSendStar}
        />
      </div>
    )
  }

  if (layout === 'pure-black') {
    const handlePureBlackSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      onSend()
    }
    return (
      <div
        className="relative flex w-full items-end gap-1.5 px-2 py-2"
        style={{
          background: PURE_BLACK.bg,
          minHeight: PURE_BLACK.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: PURE_BLACK.font,
          borderTop: `1px solid ${PURE_BLACK.line}`,
          boxShadow: 'none',
        }}
        data-wx-pure-black-composer=""
      >
        <PureBlackPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <PureBlackIconBtn aria-label="拍摄" onClick={() => onQuickCamera?.()}>
          <Camera size={20} strokeWidth={1.4} color={PURE_BLACK.white} aria-hidden />
        </PureBlackIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: PURE_BLACK.composerH,
            minHeight: PURE_BLACK.composerH,
            ...pureBlackSurface(PURE_BLACK.elevate, {
              radius: PURE_BLACK.composerRadius,
              border: pureBlackFocused ? PURE_BLACK.white : PURE_BLACK.line,
            }),
            transition: `border-color ${PURE_BLACK.panelMs}ms linear`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-1 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: PURE_BLACK.composerH }}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 6 + ((i * 3) % 12),
                    background: PURE_BLACK.white,
                    opacity: 0.45 + (i % 3) * 0.18,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...pureBlackFontStyle({ color: PURE_BLACK.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="输入消息"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setPureBlackFocused(true)}
              onBlur={() => setPureBlackFocused(false)}
            />
          )}
        </div>

        <PureBlackIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={1.4} color={PURE_BLACK.white} aria-hidden />
          ) : (
            <Smile size={20} strokeWidth={1.4} color={PURE_BLACK.white} aria-hidden />
          )}
        </PureBlackIconBtn>
        <PureBlackIconBtn aria-label="语音输入" onClick={onToggleInputMode}>
          <Mic
            size={20}
            strokeWidth={1.4}
            color={inputMode === 'voice' ? PURE_BLACK.white : PURE_BLACK.muted}
            aria-hidden
          />
        </PureBlackIconBtn>
        <PureBlackSendBtn
          onClick={handlePureBlackSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
        />
      </div>
    )
  }

  if (layout === 'sakura-story') {
    const handleSakuraSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setSakuraStoryBurst(true)
      window.setTimeout(() => setSakuraStoryBurst(false), SAKURA_STORY.sendMs)
      onSend()
    }
    const handleSakuraCamera = () => {
      setSakuraStoryShutter(true)
      window.setTimeout(() => setSakuraStoryShutter(false), SAKURA_STORY.shutterMs)
      onQuickCamera?.()
    }
    return (
      <div
        className="relative flex w-full items-end gap-1.5 px-2 py-2"
        style={{
          background: SAKURA_STORY.headerBg,
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          minHeight: SAKURA_STORY.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: SAKURA_STORY.font,
          borderTop: `1px solid transparent`,
          borderImage: `linear-gradient(90deg, transparent, ${SAKURA_STORY.primary}, transparent) 1`,
        }}
        data-wx-sakura-story-composer=""
      >
        <SakuraStoryPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <div className="relative">
          <SakuraStoryIconBtn aria-label="拍摄" onClick={handleSakuraCamera}>
            <Camera size={20} strokeWidth={1.8} color={SAKURA_STORY.deep} aria-hidden />
          </SakuraStoryIconBtn>
          {sakuraStoryShutter ? (
            <span
              className="pointer-events-none absolute -left-1 -top-2 text-[10px] opacity-70"
              aria-hidden
              style={{
                color: SAKURA_STORY.primary,
                animation: `wxSakuraStoryPetalBurst ${SAKURA_STORY.shutterMs}ms ease-in-out both`,
              }}
            >
              ❀❀
            </span>
          ) : null}
        </div>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: SAKURA_STORY.composerH,
            minHeight: SAKURA_STORY.composerH,
            ...sakuraStorySurface(SAKURA_STORY.white, {
              radius: SAKURA_STORY.composerRadius,
              border: sakuraStoryFocused ? SAKURA_STORY.accent : SAKURA_STORY.glassBorder,
              shadow: sakuraStoryFocused ? `0 0 0 3px rgba(240,140,175,0.22)` : SAKURA_STORY.shadowSoft,
            }),
            transition: `border-color ${SAKURA_STORY.panelMs}ms ease-in-out, box-shadow ${SAKURA_STORY.panelMs}ms ease-in-out`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-1 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: SAKURA_STORY.composerH }}
            >
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 8 + ((i * 3) % 10),
                    background: SAKURA_STORY.accent,
                    opacity: 0.55 + (i % 3) * 0.15,
                    animation: `wxSakuraStoryBreath 1.2s ease-in-out ${i * 50}ms infinite`,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...sakuraStoryFontStyle({ color: SAKURA_STORY.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="写给樱花树下的人…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setSakuraStoryFocused(true)}
              onBlur={() => setSakuraStoryFocused(false)}
            />
          )}
        </div>

        <SakuraStoryIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          active={emojiPanelOpen}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={1.8} color={SAKURA_STORY.deep} aria-hidden />
          ) : (
            <SakuraStoryFlowerFaceIcon />
          )}
        </SakuraStoryIconBtn>
        <SakuraStoryIconBtn
          aria-label="语音输入"
          onClick={onToggleInputMode}
          active={inputMode === 'voice'}
          className={inputMode === 'voice' ? 'wx-sakura-story-mic-ripple' : ''}
        >
          <Mic
            size={20}
            strokeWidth={1.8}
            color={inputMode === 'voice' ? SAKURA_STORY.accent : SAKURA_STORY.deep}
            aria-hidden
          />
        </SakuraStoryIconBtn>
        <SakuraStorySendBtn
          onClick={handleSakuraSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          bursting={sakuraStoryBurst}
        />
      </div>
    )
  }

  if (layout === 'dessert-menu') {
    const handleDessertSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setDessertMenuDing(true)
      window.setTimeout(() => setDessertMenuDing(false), DESSERT_MENU.sendMs)
      onSend()
    }
    const handleDessertCamera = () => {
      setDessertMenuPolaroid(true)
      window.setTimeout(() => setDessertMenuPolaroid(false), DESSERT_MENU.shutterMs)
      onQuickCamera?.()
    }
    return (
      <div
        className="relative flex w-full items-end gap-1.5 px-2 py-2"
        style={{
          background: DESSERT_MENU.headerBg,
          minHeight: DESSERT_MENU.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: DESSERT_MENU.font,
          borderTop: `1px solid ${DESSERT_MENU.border}`,
        }}
        data-wx-dessert-menu-composer=""
      >
        <DessertMenuLaceEdge color={DESSERT_MENU.headerBg} flip height={DESSERT_MENU.laceH} />
        <DessertMenuPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <div className="relative">
          <DessertMenuIconBtn aria-label="拍摄" onClick={handleDessertCamera}>
            <Camera size={20} strokeWidth={2} color={DESSERT_MENU.chocolate} aria-hidden />
          </DessertMenuIconBtn>
          {dessertMenuPolaroid ? (
            <span
              className="pointer-events-none absolute inset-0 rounded-md bg-white/80"
              aria-hidden
              style={{ animation: `wxDessertMenuPolaroid ${DESSERT_MENU.shutterMs}ms ${DESSERT_MENU.spring} both` }}
            />
          ) : null}
        </div>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: DESSERT_MENU.composerH,
            minHeight: DESSERT_MENU.composerH,
            ...dessertMenuSurface(DESSERT_MENU.white, {
              radius: 20,
              border: dessertMenuFocused ? DESSERT_MENU.primary : DESSERT_MENU.border,
            }),
            transition: `border-color ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-1 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: DESSERT_MENU.composerH }}
            >
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 8 + ((i * 3) % 10),
                    background: DESSERT_MENU.primary,
                    opacity: 0.55 + (i % 3) * 0.15,
                    animation: `wxDessertMenuBreath 1.2s ease-in-out ${i * 50}ms infinite`,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...dessertMenuFontStyle({ color: DESSERT_MENU.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="想点些什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setDessertMenuFocused(true)}
              onBlur={() => setDessertMenuFocused(false)}
            />
          )}
        </div>

        <DessertMenuIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          active={emojiPanelOpen}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={2} color={DESSERT_MENU.chocolate} aria-hidden />
          ) : (
            <DessertMenuCookieFaceIcon />
          )}
        </DessertMenuIconBtn>
        <DessertMenuIconBtn
          aria-label="语音输入"
          onClick={onToggleInputMode}
          active={inputMode === 'voice'}
          className={inputMode === 'voice' ? 'wx-dessert-menu-breath' : ''}
        >
          <Mic
            size={20}
            strokeWidth={2}
            color={inputMode === 'voice' ? DESSERT_MENU.primary : DESSERT_MENU.chocolate}
            aria-hidden
          />
        </DessertMenuIconBtn>
        <DessertMenuSendBtn
          onClick={handleDessertSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          bursting={dessertMenuDing}
        />
      </div>
    )
  }

  if (layout === 'pop-comic') {
    const handlePopComicSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setPopComicBam(true)
      window.setTimeout(() => setPopComicBam(false), POP_COMIC.sendMs)
      onSend()
    }
    const handlePopComicCamera = () => {
      setPopComicClick(true)
      window.setTimeout(() => setPopComicClick(false), POP_COMIC.shutterMs)
      onQuickCamera?.()
    }
    return (
      <div
        className="relative flex w-full items-end gap-1 px-2 py-2"
        style={{
          background: POP_COMIC.white,
          minHeight: POP_COMIC.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: POP_COMIC.font,
          borderTop: `${POP_COMIC.border}px solid ${POP_COMIC.ink}`,
        }}
        data-wx-pop-comic-composer=""
      >
        <PopComicPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <div className="relative">
          <PopComicIconBtn aria-label="拍摄" onClick={handlePopComicCamera}>
            <Camera size={18} strokeWidth={3} aria-hidden />
          </PopComicIconBtn>
          {popComicClick ? (
            <span
              className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2"
              aria-hidden
              style={{
                ...popComicFontStyle({ fontSize: 10, fontWeight: 900, color: POP_COMIC.ink }),
                animation: `wxPopComicClick ${POP_COMIC.shutterMs}ms steps(3) both`,
              }}
            >
              CLICK!
            </span>
          ) : null}
        </div>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: POP_COMIC.composerH,
            minHeight: POP_COMIC.composerH,
            ...popComicHardSurface(POP_COMIC.white, {
              radius: 0,
              shadow: popComicFocused ? `4px 4px 0 ${POP_COMIC.primary}` : POP_COMIC.shadow,
            }),
            transition: `box-shadow ${POP_COMIC.pressMs}ms steps(2)`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-1 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: POP_COMIC.composerH }}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5"
                  style={{
                    height: 8 + ((i * 4) % 12),
                    background: POP_COMIC.ink,
                    animation: `wxPopComicVibrate 0.45s steps(2) ${i * 40}ms infinite`,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...popComicFontStyle({ color: POP_COMIC.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="说点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setPopComicFocused(true)}
              onBlur={() => setPopComicFocused(false)}
            />
          )}
        </div>

        <PopComicIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          active={emojiPanelOpen}
        >
          {emojiPanelOpen ? (
            <Keyboard size={18} strokeWidth={3} aria-hidden />
          ) : (
            <Smile size={18} strokeWidth={3} aria-hidden />
          )}
        </PopComicIconBtn>
        <PopComicIconBtn
          aria-label="语音输入"
          onClick={onToggleInputMode}
          active={inputMode === 'voice'}
        >
          <Mic size={18} strokeWidth={3} aria-hidden />
        </PopComicIconBtn>
        <PopComicSendBtn
          onClick={handlePopComicSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          bursting={popComicBam}
        />
      </div>
    )
  }

  if (layout === 'seoul') {
    const handleSeoulSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setSeoulSendFlash(true)
      window.setTimeout(() => setSeoulSendFlash(false), SEOUL.sendMs)
      onSend()
    }
    return (
      <div
        className="flex w-full items-end gap-0.5 px-2 py-2"
        style={{
          backgroundColor: SEOUL.bg,
          minHeight: SEOUL.inputH,
          borderTop: `1px solid ${SEOUL.rule}`,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: SEOUL.font,
        }}
      >
        <SeoulIconBtn
          label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          color={plusMenuOpen ? SEOUL.accent : SEOUL.ink}
        >
          <SeoulPlusIcon />
        </SeoulIconBtn>
        <SeoulIconBtn label="拍摄" onClick={() => onQuickCamera?.()}>
          <SeoulCameraIcon />
        </SeoulIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-1"
          style={{
            minHeight: SEOUL.composerH,
            backgroundColor: SEOUL.selfBubble,
            borderRadius: SEOUL.radius,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: SEOUL.composerH }}
            >
              <SeoulWaveform />
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...seoulFontStyle({ color: SEOUL.ink }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="说点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setSeoulFocused(true)}
              onBlur={() => setSeoulFocused(false)}
            />
          )}
          <div
            className="pointer-events-none absolute inset-x-3 bottom-0"
            style={{
              height: 1,
              background: seoulFocused || inputMode === 'voice' ? SEOUL.accent : 'transparent',
              transition: `background ${SEOUL.hoverMs}ms ease-out`,
            }}
            aria-hidden
          />
        </div>

        <SeoulIconBtn
          label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
        >
          {emojiPanelOpen ? (
            <Keyboard size={18} strokeWidth={1} aria-hidden />
          ) : (
            <SeoulSmileIcon />
          )}
        </SeoulIconBtn>
        <SeoulIconBtn
          label="语音输入"
          onClick={onToggleInputMode}
          color={inputMode === 'voice' ? SEOUL.accent : SEOUL.ink}
          className={inputMode === 'voice' ? 'wx-seoul-mic-breathe' : ''}
        >
          <SeoulMicIcon />
        </SeoulIconBtn>
        <button
          type="button"
          onClick={handleSeoulSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          className="shrink-0 border-0 bg-transparent px-1.5 py-2 disabled:opacity-35"
          style={seoulLabelStyle({ color: SEOUL.accent, minHeight: 40 })}
          aria-label="发送"
        >
          SEND
          <span
            className="ml-1 inline-block"
            style={{
              transform: seoulSendFlash ? 'translateX(4px)' : 'translateX(0)',
              opacity: seoulSendFlash ? 0 : 1,
              transition: `transform ${SEOUL.sendMs}ms ease-out, opacity ${SEOUL.sendMs}ms ease-out`,
            }}
            aria-hidden
          >
            →
          </span>
        </button>
        <style>{`
          @keyframes wxSeoulMicBreathe {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.45; }
          }
          .wx-seoul-mic-breathe {
            animation: wxSeoulMicBreathe 1.4s ease-out infinite;
          }
        `}</style>
      </div>
    )
  }

  if (layout === 'receipt') {
    const handleReceiptSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setReceiptPrintBump(true)
      window.setTimeout(() => setReceiptPrintBump(false), RECEIPT.printMs)
      onSend()
    }
    return (
      <div
        className="flex w-full flex-col"
        style={{
          backgroundColor: RECEIPT.bg,
          minHeight: RECEIPT.inputH,
          paddingBottom: 'max(8px, env(safe-area-inset-bottom, 0px))',
          fontFamily: RECEIPT.font,
          transform: receiptPrintBump ? 'translateY(2px)' : 'translateY(0)',
          transition: `transform ${RECEIPT.printMs}ms ease-out`,
        }}
      >
        <ReceiptDashedRule />
        <div className="flex w-full items-end gap-0.5 px-1.5 py-1.5">
          <ReceiptTextBtn
            label="MENU"
            onClick={onTogglePlus}
            color={plusMenuOpen ? RECEIPT.accent : RECEIPT.ink}
          />
          <ReceiptTextBtn label="CAM" onClick={() => onQuickCamera?.()} />
          <div className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden px-1 pb-1">
            {inputMode === 'voice' ? (
              <motion.button
                type="button"
                onPointerDown={onVoicePointerDown}
                onPointerMove={onVoicePointerMove}
                onPointerUp={onVoicePointerUp}
                onPointerCancel={onVoicePointerUp}
                className="flex min-h-[28px] w-full items-center bg-transparent text-left outline-none"
                style={{
                  ...wechatChatComposerFontStyle,
                  ...receiptFontStyle({ color: RECEIPT.muted, fontSize: 12 }),
                  touchAction: 'none',
                }}
              >
                ▁▂▃▅▆▅▃▂▁ REC
              </motion.button>
            ) : (
              <WeChatComposerField
                ref={textareaRef}
                className="min-h-[28px] min-w-0 w-full resize-none bg-transparent outline-none"
                maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                style={{
                  ...composerTextareaStyle(),
                  ...receiptFontStyle({ color: RECEIPT.ink }),
                  minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                  lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
                }}
                placeholder="输入商品备注…"
                aria-label="输入消息"
                value={draft}
                onChange={onDraftChange}
                onKeyDown={onComposerKeyDown}
              />
            )}
            <div
              className="pointer-events-none absolute inset-x-1 bottom-0"
              style={{
                height: 1,
                backgroundImage: `repeating-linear-gradient(90deg, ${RECEIPT.rule} 0 4px, transparent 4px 8px)`,
              }}
              aria-hidden
            />
          </div>
          <ReceiptTextBtn
            label={emojiPanelOpen ? 'KB' : ':)'}
            onClick={onEmojiOrKeyboardClick}
          />
          <ReceiptTextBtn
            label={inputMode === 'voice' ? 'REC ●' : 'MIC'}
            onClick={onToggleInputMode}
            danger={inputMode === 'voice'}
          />
          <button
            type="button"
            onClick={handleReceiptSend}
            disabled={sendBusy || !planeCanAct || !hasDraft}
            className="shrink-0 border-0 bg-transparent px-1.5 py-2 disabled:opacity-35"
            style={receiptFontStyle({
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: RECEIPT.accent,
              minHeight: 40,
            })}
            aria-label="发送"
          >
            PRINT →
          </button>
        </div>
      </div>
    )
  }

  if (layout === 'pixel') {
    const handlePixelSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setPixelAPressed(true)
      window.setTimeout(() => setPixelAPressed(false), PIXEL.enterMs)
      onSend()
    }
    const micBars = [0, 1, 2, 3].map((i) => (
      <span
        key={i}
        style={{
          display: 'inline-block',
          width: 4,
          height: 8 + i * 4,
          marginLeft: 2,
          background: inputMode === 'voice' && i <= pixelMicLit ? PIXEL.yellow : PIXEL.muted,
        }}
      />
    ))
    return (
      <div
        className="flex w-full items-end gap-1.5 px-2 py-2"
        style={{
          backgroundColor: PIXEL.chrome,
          borderTop: `2px solid ${PIXEL.white}`,
          minHeight: PIXEL.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: PIXEL.font,
        }}
        data-wx-pixel-composer=""
      >
        <PixelIconButton
          label={plusMenuOpen ? '收起菜单' : '功能菜单'}
          onClick={onTogglePlus}
          color={PIXEL.mint}
          wide
        >
          MENU
        </PixelIconButton>
        <PixelIconButton label="拍摄" onClick={() => onQuickCamera?.()} color={PIXEL.white}>
          ▣
        </PixelIconButton>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            minHeight: 44,
            background: PIXEL.black,
            border: `2px solid ${PIXEL.white}`,
            padding: '6px 10px',
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={(e) => {
                setPixelMicLit(3)
                onVoicePointerDown(e)
              }}
              onPointerMove={onVoicePointerMove}
              onPointerUp={(e) => {
                setPixelMicLit(0)
                onVoicePointerUp(e)
              }}
              onPointerCancel={(e) => {
                setPixelMicLit(0)
                onVoicePointerUp(e)
              }}
              className="flex w-full items-center bg-transparent text-left outline-none"
              style={{
                ...wechatChatComposerFontStyle,
                ...pixelFontStyle({ color: PIXEL.muted, fontSize: 14 }),
                touchAction: 'none',
                minHeight: 28,
              }}
            >
              按住录音…
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...pixelFontStyle({ color: PIXEL.white, fontSize: 14 }),
                caretColor: PIXEL.yellow,
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              }}
              placeholder="输入指令…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
            />
          )}
          <style>{`
            [data-wx-pixel-composer] [data-placeholder]::before {
              font-family: ${PIXEL.font};
              color: ${PIXEL.muted};
              font-size: 14px;
            }
          `}</style>
        </div>

        <PixelIconButton
          label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          color={PIXEL.yellow}
        >
          {emojiPanelOpen ? '⌨' : '☺'}
        </PixelIconButton>
        <PixelIconButton
          label="语音输入"
          onClick={() => {
            onToggleInputMode()
            setPixelMicLit((n) => (n >= 3 ? 0 : n + 1))
          }}
          color={PIXEL.mint}
        >
          <span className="inline-flex items-end" aria-hidden>
            {micBars}
          </span>
        </PixelIconButton>
        <PixelAButton
          pressed={pixelAPressed}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          onClick={handlePixelSend}
        />
      </div>
    )
  }

  if (layout === 'magazine') {
    const iconBtn =
      'flex h-9 w-8 shrink-0 items-center justify-center text-[#1A1A1A] active:opacity-55'
    const handleMagazineSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      setMagazineSendFlash(true)
      window.setTimeout(() => setMagazineSendFlash(false), 320)
      onSend()
    }
    return (
      <div
        data-wx-magazine-composer=""
        className="flex w-full items-end gap-1.5 px-3"
        style={{
          backgroundColor: 'transparent',
          fontFamily: MAGAZINE.serif,
          minHeight: MAGAZINE.inputH,
          paddingTop: 10,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          borderTop: `1px solid ${MAGAZINE.rule}`,
          boxShadow: 'none',
        }}
      >
        <Pressable
          type="button"
          aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          className={iconBtn}
        >
          <span
            className="text-[11px] font-medium leading-none"
            style={{ letterSpacing: MAGAZINE.captionTracking, fontFamily: MAGAZINE.sans }}
          >
            +
          </span>
        </Pressable>
        <Pressable
          type="button"
          aria-label="拍摄"
          onClick={() => onQuickCamera?.()}
          className={iconBtn}
        >
          <Camera size={18} strokeWidth={1.25} aria-hidden />
        </Pressable>

        <div className="relative min-w-0 flex-1 pb-1.5">
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              whileTap={{ opacity: 0.7 }}
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex min-h-[28px] w-full items-center bg-transparent text-left text-[15px] outline-none"
              style={{
                ...wechatChatComposerFontStyle,
                fontFamily: MAGAZINE.serif,
                fontStyle: 'italic',
                color: MAGAZINE.muted,
                touchAction: 'none',
              }}
            >
              按住说话
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-h-[28px] min-w-0 w-full resize-none bg-transparent text-[16px] outline-none"
              style={{
                ...composerTextareaStyle(),
                fontFamily: MAGAZINE.serif,
                letterSpacing: MAGAZINE.bodyTracking,
                lineHeight: MAGAZINE.bodyLh,
                color: MAGAZINE.ink,
              }}
              placeholder="写点什么…"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setMagazineFocused(true)}
              onBlur={() => setMagazineFocused(false)}
            />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden" aria-hidden>
            <div className="absolute inset-0" style={{ background: MAGAZINE.underline }} />
            <div
              className="absolute inset-y-0 left-0"
              style={{
                width: magazineFocused || inputMode === 'voice' ? '100%' : '0%',
                background: MAGAZINE.accent,
                transition: `width ${MAGAZINE.focusGrowMs}ms ease-out`,
              }}
            />
            {inputMode === 'voice' ? (
              <svg
                className="absolute inset-x-0 -top-[3px] h-[7px] w-full"
                viewBox="0 0 120 7"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 3.5 Q10 1 20 3.5 T40 3.5 T60 3.5 T80 3.5 T100 3.5 T120 3.5"
                  fill="none"
                  stroke={MAGAZINE.accent}
                  strokeWidth="1"
                />
              </svg>
            ) : null}
          </div>
          <style>{`
            [data-wx-magazine-composer] [data-placeholder]::before {
              font-family: ${MAGAZINE.serif};
              font-style: italic;
              color: ${MAGAZINE.muted};
            }
          `}</style>
        </div>

        <Pressable
          type="button"
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          className={iconBtn}
        >
          {emojiPanelOpen ? (
            <Keyboard size={18} strokeWidth={1.25} aria-hidden />
          ) : (
            <Smile size={18} strokeWidth={1.25} aria-hidden />
          )}
        </Pressable>
        <Pressable
          type="button"
          aria-label="语音输入"
          onClick={onToggleInputMode}
          className={iconBtn}
        >
          <Mic size={18} strokeWidth={1.25} aria-hidden />
        </Pressable>
        <Pressable
          type="button"
          onClick={handleMagazineSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
          className="mb-0.5 shrink-0 px-1 py-1 disabled:pointer-events-none disabled:opacity-35"
          aria-label="寄出"
        >
          <span
            className="inline-flex items-center gap-1 text-[11px] font-medium"
            style={{
              letterSpacing: MAGAZINE.captionTracking,
              fontFamily: MAGAZINE.sans,
              color: MAGAZINE.ink,
            }}
          >
            寄出
            <span
              className="inline-block transition-[transform,opacity] duration-300 ease-out"
              style={{
                transform: magazineSendFlash ? 'translateX(4px)' : 'translateX(0)',
                opacity: magazineSendFlash ? 0 : 1,
              }}
              aria-hidden
            >
              →
            </span>
          </span>
        </Pressable>
      </div>
    )
  }

  if (layout === 'twitter') {
    const shellBg = backgroundColor?.trim() || '#EFF3F4'
    const iconColor = btnColor || '#536471'
    const triggerBlue = sendBtnColor || '#1D9BF0'
    return (
      <div className="flex w-full max-w-full items-end gap-1.5 px-0.5">
        <Pressable
          type="button"
          data-wx-chat-input-btn="voice"
          aria-label={inputMode === 'text' ? '切换为语音输入' : '切换为文字输入'}
          onClick={onToggleInputMode}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ color: iconColor, minWidth: 32, minHeight: 32 }}
        >
          {inputMode === 'voice' ? (
            <Keyboard size={20} strokeWidth={1.75} aria-hidden />
          ) : (
            <Mic size={20} strokeWidth={1.75} aria-hidden />
          )}
        </Pressable>

        {inputMode === 'voice' ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onPointerDown={onVoicePointerDown}
            onPointerMove={onVoicePointerMove}
            onPointerUp={onVoicePointerUp}
            onPointerCancel={onVoicePointerUp}
            data-wx-chat-input-shell
            className="select-none flex min-h-[36px] min-w-0 flex-1 items-center justify-center text-[15px]"
            style={{
              borderRadius: 999,
              backgroundColor: shellBg,
              color: iconColor,
              touchAction: 'none',
            }}
          >
            按住说话
          </motion.button>
        ) : (
          <WeChatComposerField
            ref={textareaRef}
            data-wx-chat-input-shell
            className="min-h-[36px] min-w-0 flex-1 resize-none text-[15px] leading-snug outline-none"
            style={{
              borderRadius: 999,
              border: 'none',
              padding: '8px 14px',
              backgroundColor: shellBg,
              color: 'var(--wx-chat-input-text-color, #0F1419)',
              maxHeight: WECHAT_COMPOSER_MAX_HEIGHT_PX,
              ...wechatChatComposerFontStyle,
            }}
            placeholder="发送消息"
            aria-label="输入消息"
            value={draft}
            onChange={onDraftChange}
            onKeyDown={onComposerKeyDown}
          />
        )}

        <Pressable
          type="button"
          data-wx-chat-input-btn="emoji"
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ color: iconColor, minWidth: 32, minHeight: 32 }}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={1.75} aria-hidden />
          ) : (
            <Smile size={20} strokeWidth={1.75} aria-hidden />
          )}
        </Pressable>

        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center" style={{ minWidth: 32, minHeight: 32 }}>
          <Pressable
            type="button"
            data-wx-chat-input-btn="plus"
            aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
            onClick={onTogglePlus}
            className="absolute inset-0 flex items-center justify-center rounded-full transition-opacity duration-150"
            style={{
              color: iconColor,
              opacity: hasDraft ? 0 : 1,
              pointerEvents: hasDraft ? 'none' : 'auto',
            }}
            tabIndex={hasDraft ? -1 : 0}
          >
            <Plus size={20} strokeWidth={1.75} className={plusMenuOpen ? 'rotate-45' : ''} aria-hidden />
          </Pressable>
          <Pressable
            type="button"
            data-wx-chat-input-btn="send"
            data-wx-send-ready={planeCanAct && !sendBusy ? '1' : '0'}
            onClick={onSend}
            disabled={sendBusy || !planeCanAct}
            className="absolute inset-0 flex items-center justify-center rounded-full text-white transition-opacity duration-150 active:scale-95 disabled:opacity-40"
            style={{
              backgroundColor: triggerBlue,
              opacity: hasDraft ? 1 : 0,
              pointerEvents: hasDraft ? 'auto' : 'none',
            }}
            aria-label="触发回复"
            tabIndex={hasDraft ? 0 : -1}
          >
            <ImessageSendIcon />
          </Pressable>
        </div>
      </div>
    )
  }

  if (layout === 'talkmaker') {
    return (
      <div className="flex w-full items-end gap-2 px-3 py-2">
          <Pressable
            type="button"
            aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
            onClick={onTogglePlus}
            className="flex h-9 w-9 shrink-0 items-center justify-center text-gray-500"
          >
            <Plus size={28} strokeWidth={1.75} className={plusMenuOpen ? 'rotate-45' : ''} aria-hidden />
          </Pressable>
          <Pressable
            type="button"
            aria-label={emojiPanelOpen ? '键盘' : '表情'}
            onClick={onEmojiOrKeyboardClick}
            className="flex h-9 w-9 shrink-0 items-center justify-center text-gray-500"
          >
            {emojiPanelOpen ? (
              <Keyboard size={24} strokeWidth={1.5} aria-hidden />
            ) : (
              <Smile size={24} strokeWidth={1.5} aria-hidden />
            )}
          </Pressable>
          <div className="box-border flex min-h-[36px] min-w-0 flex-1 items-end overflow-hidden rounded-full bg-[#F2F2F2] px-4 py-1.5">
            {inputMode === 'voice' ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onPointerDown={onVoicePointerDown}
                onPointerMove={onVoicePointerMove}
                onPointerUp={onVoicePointerUp}
                onPointerCancel={onVoicePointerUp}
                className={COMPOSER_HOLD_CLASS}
                style={{ touchAction: 'none' }}
              >
                按住说话
              </motion.button>
            ) : (
              <>
                <WeChatComposerField
                  ref={textareaRef}
                  className={COMPOSER_TEXT_CLASS}
                  maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                  style={composerTextareaStyle()}
                  placeholder="发送消息..."
                  aria-label="输入消息"
                  value={draft}
                  onChange={onDraftChange}
                  onKeyDown={onComposerKeyDown}
                />
                <Pressable
                  type="button"
                  aria-label="语音输入"
                  onClick={onToggleInputMode}
                  className="mb-0.5 ml-2 shrink-0 self-end text-gray-400"
                >
                  <Mic size={20} strokeWidth={1.75} aria-hidden />
                </Pressable>
              </>
            )}
          </div>
          <Pressable
            type="button"
            onClick={onSend}
            disabled={sendBusy || !planeCanAct}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-black shadow-sm transition-[transform,opacity] active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            style={{ backgroundColor: sendBtnColor }}
            aria-label={hasDraft ? '发送' : '请求 AI 回复'}
          >
          <TelegramSendIcon />
        </Pressable>
      </div>
    )
  }

  if (layout === 'line') {
    const lineIconBtn =
      'flex h-9 w-8 shrink-0 items-center justify-center text-[#111111] active:opacity-60'
    return (
      <div className="flex w-full items-end gap-0.5 bg-white px-2 py-2.5">
        <Pressable
          type="button"
          aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          className={lineIconBtn}
        >
          <Plus size={22} strokeWidth={1.75} className={plusMenuOpen ? 'rotate-45' : ''} aria-hidden />
        </Pressable>
        <Pressable
          type="button"
          aria-label="拍摄"
          onClick={() => onQuickCamera?.()}
          className={lineIconBtn}
        >
          <Camera size={20} strokeWidth={1.75} aria-hidden />
        </Pressable>
        <Pressable
          type="button"
          aria-label="相册"
          onClick={() => onQuickPhoto?.()}
          className={lineIconBtn}
        >
          <ImageIcon size={20} strokeWidth={1.75} aria-hidden />
        </Pressable>
        <div className="box-border ml-1 flex min-h-[34px] min-w-0 flex-1 items-end overflow-hidden rounded-full bg-[#F0F0F0] py-1 pl-3.5 pr-1.5">
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className={COMPOSER_HOLD_CLASS}
              style={{ touchAction: 'none' }}
            >
              按住说话
            </motion.button>
          ) : (
            <>
              <WeChatComposerField
                ref={textareaRef}
                className={`${COMPOSER_TEXT_CLASS} placeholder:text-[#B0B0B0]`}
                maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
                style={composerTextareaStyle()}
                placeholder="Aa"
                aria-label="输入消息"
                value={draft}
                onChange={onDraftChange}
                onKeyDown={onComposerKeyDown}
              />
              <Pressable
                type="button"
                aria-label={emojiPanelOpen ? '键盘' : '表情'}
                onClick={onEmojiOrKeyboardClick}
                className="mb-0.5 ml-1 flex h-8 w-8 shrink-0 items-center justify-center self-end text-[#8E8E93] active:opacity-60"
              >
                {emojiPanelOpen ? (
                  <Keyboard size={20} strokeWidth={1.75} aria-hidden />
                ) : (
                  <Smile size={20} strokeWidth={1.75} aria-hidden />
                )}
              </Pressable>
            </>
          )}
        </div>
        {hasDraft ? (
          <Pressable
            type="button"
            onClick={onSend}
            disabled={sendBusy || !planeCanAct}
            className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-[transform,opacity] active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            style={{ backgroundColor: sendBtnColor }}
            aria-label="发送"
          >
            <TelegramSendIcon />
          </Pressable>
        ) : (
          <Pressable
            type="button"
            aria-label="语音输入"
            onClick={onToggleInputMode}
            className={`ml-0.5 ${lineIconBtn}`}
          >
            <Mic size={22} strokeWidth={1.75} aria-hidden />
          </Pressable>
        )}
      </div>
    )
  }

  if (layout === 'telegram') {
    const telegramActionBtnClass = 'flex h-10 w-10 shrink-0 items-center justify-center'
    const telegramComposerRowClass = 'flex min-h-[40px] min-w-0 flex-1 items-center'

    return (
      <div className="flex w-full max-w-full items-end gap-1.5">
        <Pressable
          type="button"
          aria-label={plusMenuOpen ? '收起更多功能' : '附件'}
          onClick={onTogglePlus}
          className={`${telegramActionBtnClass} text-[#8E8E93]`}
        >
          <Paperclip size={24} strokeWidth={1.75} className="rotate-45" aria-hidden />
        </Pressable>

        {inputMode === 'voice' ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onPointerDown={onVoicePointerDown}
            onPointerMove={onVoicePointerMove}
            onPointerUp={onVoicePointerUp}
            onPointerCancel={onVoicePointerUp}
            className={`${telegramComposerRowClass} select-none justify-start rounded-[8px] bg-transparent text-[16px] leading-6 text-[#8E8E93]`}
            style={{ touchAction: 'none' }}
          >
            按住说话
          </motion.button>
        ) : (
          <div className={telegramComposerRowClass}>
            <WeChatComposerField
              ref={textareaRef}
              className={COMPOSER_TEXT_CLASS}
              style={composerTextareaStyle()}
              placeholder="Message"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
            />
            <Pressable
              type="button"
              aria-label={emojiPanelOpen ? '键盘' : '表情'}
              onClick={onEmojiOrKeyboardClick}
              className={`ml-2 ${telegramActionBtnClass} text-[#8E8E93]`}
            >
              {emojiPanelOpen ? (
                <Keyboard size={24} strokeWidth={1.5} aria-hidden />
              ) : (
                <Smile size={24} strokeWidth={1.5} aria-hidden />
              )}
            </Pressable>
          </div>
        )}

        <Pressable
          type="button"
          aria-label={inputMode === 'text' ? '切换为语音输入' : '切换为文字输入'}
          onClick={onToggleInputMode}
          className={`${telegramActionBtnClass} text-[#8E8E93]`}
        >
          <Mic size={24} strokeWidth={1.75} aria-hidden />
        </Pressable>

        <Pressable
          type="button"
          onClick={onSend}
          disabled={sendBusy || !planeCanAct}
          className={`${telegramActionBtnClass} rounded-full text-white shadow-md transition-[transform,opacity] active:scale-95 disabled:pointer-events-none disabled:opacity-40`}
          style={{ backgroundColor: sendBtnColor }}
          aria-label={hasDraft ? '发送并请求回复' : '请求 AI 回复'}
        >
          <TelegramSendIcon />
        </Pressable>
      </div>
    )
  }

  if (layout === 'imessage') {
    return (
      <div className="flex w-full max-w-full items-end gap-2">
        <Pressable
          type="button"
          aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
          onClick={onTogglePlus}
          className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8E8E93]"
        >
          <Plus size={28} strokeWidth={1.75} className={plusMenuOpen ? 'rotate-45' : ''} aria-hidden />
        </Pressable>

        {inputMode === 'voice' ? (
          <div
            className={`${COMPOSER_ROW_CLASS} rounded-full border bg-white px-3 py-1 shadow-sm`}
            style={{ borderColor }}
          >
            <Pressable
              type="button"
              aria-label="切换为文字输入"
              onClick={onToggleInputMode}
              className={`mr-2 ${COMPOSER_SIDE_BTN_CLASS}`}
            >
              <Keyboard size={22} strokeWidth={1.5} aria-hidden />
            </Pressable>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className={COMPOSER_HOLD_CLASS}
              style={{ touchAction: 'none' }}
            >
              按住说话
            </motion.button>
          </div>
        ) : (
          <div
            className={`${COMPOSER_ROW_CLASS} rounded-full border bg-white px-3 py-1 shadow-sm`}
            style={{ borderColor }}
          >
            <Pressable
              type="button"
              aria-label={emojiPanelOpen ? '键盘' : '表情'}
              onClick={onEmojiOrKeyboardClick}
              className={`mr-2 ${COMPOSER_SIDE_BTN_CLASS}`}
            >
              {emojiPanelOpen ? (
                <Keyboard size={24} strokeWidth={1.5} aria-hidden />
              ) : (
                <Smile size={24} strokeWidth={1.5} aria-hidden />
              )}
            </Pressable>
            <WeChatComposerField
              ref={textareaRef}
              className={COMPOSER_TEXT_CLASS}
              style={composerTextareaStyle()}
              placeholder="iMessage"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
            />
            <Pressable
              type="button"
              aria-label={inputMode === 'text' ? '切换为语音输入' : '切换为文字输入'}
              onClick={onToggleInputMode}
              className={`ml-2 ${COMPOSER_SIDE_BTN_CLASS}`}
            >
              <Mic size={24} strokeWidth={1.5} aria-hidden />
            </Pressable>
          </div>
        )}

        <Pressable
          type="button"
          onClick={onSend}
          disabled={sendBusy || !planeCanAct}
          className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-[transform,opacity] active:scale-95 disabled:pointer-events-none disabled:opacity-40"
          style={{ backgroundColor: sendBtnColor }}
          aria-label={draft.trim() ? '发送并请求回复' : '请求 AI 回复'}
        >
          <ImessageSendIcon />
        </Pressable>
      </div>
    )
  }

  if (layout === 'wechat') {
  const wechatSideBtnClass =
    'flex h-11 w-8 shrink-0 items-center justify-center active:opacity-55'
  const wechatAssetSideBtnClass =
    'flex h-11 w-11 shrink-0 items-center justify-center active:opacity-55'
  const wechatSideBtnStyle: CSSProperties = { color: 'var(--wx-chat-input-btn-color, #191919)' }
  // 壳高 44 与侧钮对齐；正文行高用 WECHAT_COMPOSER_LINE_HEIGHT_PX，避免多行间距被拉成 44
  const wechatComposerShellClass =
    'box-border flex min-h-11 min-w-0 flex-1 items-center overflow-hidden px-3 py-0'
  const wechatComposerShellStyle: CSSProperties = {
    backgroundColor: 'var(--wx-chat-input-shell-bg, #ffffff)',
    border: 'none',
    borderRadius: 'var(--wx-chat-input-shell-radius, 6px)',
    minHeight: 44,
  }

  return (
    <div className="flex w-full max-w-full items-end gap-2.5">
      <Pressable
        type="button"
        aria-label={inputMode === 'text' ? '切换为语音输入' : '切换为文字输入'}
        onClick={onToggleInputMode}
        className={wechatAssetSideBtnClass}
        style={wechatSideBtnStyle}
      >
        {inputMode === 'voice' ? <WechatCircleKeyboardIcon /> : <WechatCircleVoiceIcon />}
      </Pressable>

      {inputMode === 'voice' ? (
        <div
          data-wx-chat-input-shell
          className={wechatComposerShellClass}
          style={{ ...wechatComposerShellStyle, height: 44 }}
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onPointerDown={onVoicePointerDown}
            onPointerMove={onVoicePointerMove}
            onPointerUp={onVoicePointerUp}
            onPointerCancel={onVoicePointerUp}
            className="select-none flex h-11 w-full items-center justify-center bg-transparent text-[15px] leading-none outline-none"
            style={{
              touchAction: 'none',
              color: 'var(--wx-chat-input-text-color, var(--wx-text))',
            }}
          >
            按住 说话
          </motion.button>
        </div>
      ) : (
        <div data-wx-chat-input-shell className={wechatComposerShellClass} style={wechatComposerShellStyle}>
          <WeChatComposerField
            ref={textareaRef}
            className="box-border min-w-0 flex-1 resize-none bg-transparent py-0 text-[15px] outline-none"
            style={{
              ...wechatChatComposerFontStyle,
              boxSizing: 'border-box',
              paddingTop: 0,
              paddingBottom: 0,
              margin: 0,
              maxHeight: WECHAT_COMPOSER_MAX_HEIGHT_PX,
              minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
              lineHeight: `${WECHAT_COMPOSER_LINE_HEIGHT_PX}px`,
              color: 'var(--wx-chat-input-text-color, var(--wx-text))',
              caretColor: 'var(--wx-chat-input-text-color, var(--wx-text))',
              WebkitTextFillColor: 'var(--wx-chat-input-text-color, var(--wx-text))',
            }}
            placeholder=""
            aria-label="输入消息"
            value={draft}
            onChange={onDraftChange}
            onKeyDown={onComposerKeyDown}
          />
        </div>
      )}

      <Pressable
        type="button"
        aria-label={emojiPanelOpen ? '键盘' : '表情'}
        onClick={onEmojiOrKeyboardClick}
        className={wechatAssetSideBtnClass}
        style={wechatSideBtnStyle}
      >
        {emojiPanelOpen ? <WechatCircleKeyboardIcon /> : <WechatCircleSmileIcon />}
      </Pressable>

      <Pressable
        type="button"
        aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
        onClick={onTogglePlus}
        className={wechatSideBtnClass}
        style={wechatSideBtnStyle}
      >
        <span className={plusMenuOpen ? 'inline-flex rotate-45' : 'inline-flex'}>
          <WechatCirclePlusIcon />
        </span>
      </Pressable>

      {wechatSendMode === 'button' ? (
        <Pressable
          type="button"
          onClick={onSend}
          disabled={sendBusy || !planeCanAct}
          className="flex h-8 shrink-0 items-center justify-center rounded-[4px] px-2.5 text-[14px] font-medium leading-none text-white transition-[transform,opacity] active:scale-[0.97] active:opacity-85 disabled:pointer-events-none disabled:opacity-40"
          style={{ backgroundColor: sendBtnColor || '#07C160', minWidth: 52 }}
          aria-label={hasDraft ? '发送并请求回复' : '请求 AI 回复'}
        >
          {hasDraft ? '发送' : '回复'}
        </Pressable>
      ) : null}
    </div>
  )
  }

  const lumiShellBg = 'var(--wx-chat-input-shell-bg, #ffffff)'

  return (
    <div className="flex w-full max-w-full items-end gap-2">
      <Pressable
        type="button"
        data-wx-chat-input-btn="voice"
        data-wx-chat-input-icon={inputMode === 'voice' ? 'keyboard' : 'mic'}
        aria-label={inputMode === 'text' ? '切换为语音输入' : '切换为文字输入'}
        onClick={onToggleInputMode}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        style={{ color: btnColor }}
      >
        {inputMode === 'voice' ? (
          <Keyboard size={btnPx} strokeWidth={2} aria-hidden />
        ) : (
          <Mic size={btnPx} strokeWidth={2} aria-hidden />
        )}
      </Pressable>

      {inputMode === 'voice' ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onPointerDown={onVoicePointerDown}
          onPointerMove={onVoicePointerMove}
          onPointerUp={onVoicePointerUp}
          onPointerCancel={onVoicePointerUp}
          data-wx-chat-input-shell
          className="select-none flex min-h-[44px] min-w-0 flex-1 items-center justify-center border text-[15px] text-[#4b5563]"
          style={{
            borderRadius,
            borderColor,
            backgroundColor: lumiShellBg,
            touchAction: 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        >
          按住说话
        </motion.button>
      ) : (
        <WeChatComposerField
          ref={textareaRef}
          data-wx-chat-input-shell
          className="min-h-[44px] min-w-0 flex-1 resize-none text-[16px] leading-snug outline-none"
          style={{
            borderRadius,
            border: `1px solid ${borderColor}`,
            padding: '10px 16px',
            backgroundColor: lumiShellBg,
            color: 'var(--wx-chat-input-text-color, var(--wx-text))',
            maxHeight: WECHAT_COMPOSER_MAX_HEIGHT_PX,
            ...wechatChatComposerFontStyle,
          }}
          placeholder="输入消息..."
          aria-label="输入消息"
          value={draft}
          onChange={onDraftChange}
          onKeyDown={onComposerKeyDown}
        />
      )}

      <Pressable
        type="button"
        data-wx-chat-input-btn="emoji"
        data-wx-chat-input-icon={emojiPanelOpen ? 'keyboard' : 'emoji'}
        aria-label={emojiPanelOpen ? '键盘' : '表情'}
        onClick={onEmojiOrKeyboardClick}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        style={{ color: btnColor }}
      >
        {emojiPanelOpen ? (
          <Keyboard size={btnPx} strokeWidth={2} aria-hidden />
        ) : (
          <Smile size={btnPx} strokeWidth={2} aria-hidden />
        )}
      </Pressable>
      <Pressable
        type="button"
        data-wx-chat-input-btn="plus"
        aria-label={plusMenuOpen ? '收起更多功能' : '更多功能'}
        onClick={onTogglePlus}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
      >
        <Plus
          size={20}
          strokeWidth={2}
          className={`text-black transition-transform duration-200 ease-out ${plusMenuOpen ? 'rotate-45' : ''}`}
          aria-hidden
        />
      </Pressable>
      <Pressable
        type="button"
        data-wx-chat-input-btn="send"
        data-wx-send-ready={planeCanAct && !sendBusy ? '1' : '0'}
        onClick={onSend}
        disabled={sendBusy || !planeCanAct}
        className="mb-[2px] flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[opacity,transform,box-shadow] active:scale-95 disabled:opacity-40"
        style={{ color: !planeCanAct || sendBusy ? '#a3a3a3' : btnColor }}
        aria-label={hasDraft ? '发送并请求回复' : '请求 AI 回复'}
      >
        <SendPlaneIcon />
      </Pressable>
    </div>
  )
}
