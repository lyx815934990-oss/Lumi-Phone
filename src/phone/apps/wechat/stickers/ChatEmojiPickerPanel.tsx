import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import {
  MAGAZINE,
  isMagazinePresetActive,
  magazineCaptionStyle,
  magazineBodyStyle,
} from '../wechatBubbleMagazineUi'
import {
  PIXEL,
  PIXEL_ENTER_TRANSITION,
  PixelFontFaces,
  isPixelPresetActive,
  pixelFontStyle,
  pixelCaptionStyle,
} from '../wechatBubblePixelUi'
import {
  RECEIPT,
  isReceiptPresetActive,
  receiptFontStyle,
  receiptMetaStyle,
} from '../wechatBubbleReceiptUi'
import {
  SEOUL,
  isSeoulPresetActive,
  seoulLabelStyle,
} from '../wechatBubbleSeoulUi'
import {
  OTOME,
  isOtomePresetActive,
  otomeFontStyle,
  otomeMetaStyle,
} from '../wechatBubbleOtomeUi'
import {
  Y2K_JELLY,
  isY2kJellyPresetActive,
  y2kJellyFontStyle,
  y2kJellyMetaStyle,
  y2kJellySurface,
} from '../wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  PopComicFontFaces,
  isPopComicPresetActive,
  popComicFontStyle,
  popComicHardSurface,
  popComicMetaStyle,
} from '../wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DessertMenuFontFaces,
  isDessertMenuPresetActive,
  dessertMenuFontStyle,
  dessertMenuMetaStyle,
  dessertMenuSurface,
} from '../wechatBubbleDessertMenuUi'
import {
  SAKURA_STORY,
  SakuraStoryFontFaces,
  isSakuraStoryPresetActive,
  sakuraStoryBgGradient,
  sakuraStoryFontStyle,
  sakuraStoryMetaStyle,
  sakuraStorySurface,
} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackFontFaces,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  DiscordFontFaces,
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import {
  SUMMER_POOL,
  SummerPoolFontFaces,
  SummerPoolRoomBackdrop,
  isSummerPoolPresetActive,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolMetaStyle,
} from '../wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MorandiFogFontFaces,
  MorandiFogRoomBackdrop,
  isMorandiFogPresetActive,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogMetaStyle,
} from '../wechatBubbleMorandiFogUi'
import {
  VAPOR,
  isVaporPresetActive,
  vaporDecoEnStyle,
  vaporFontStyle,
  vaporMetaStyle,
} from '../wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdFontFaces,
  isNokiaLcdPresetActive,
  nokiaLcdFontStyle,
  nokiaLcdMetaStyle,
} from '../wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpFontFaces,
  isWinXpPresetActive,
  winXpFontStyle,
  winXpInsetBorder,
  winXpMetaStyle,
  winXpRaisedBorder,
  winXpTitleBarGradient,
} from '../wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008FontFaces,
  isQq2008PresetActive,
  qq2008ChromeGradient,
  qq2008FontStyle,
  qq2008InsetBorder,
  qq2008MetaStyle,
  qq2008RaisedBorder,
} from '../wechatBubbleQq2008Ui'
import { useStickerStore } from './stickerStore'
import { WECHAT_CLASSIC_GROUP_ID, buildWechatClassicStickerItems } from './wechatClassicStickerPack'
import { WeChatClassicEmojiPickerPanel } from './WeChatClassicEmojiPickerPanel'

const CLASSIC_TAB_ID = '__wechat_classic_emoji__'

type Props = {
  onInsertClassicEmoji: (token: string) => void
  onPickSticker: (payload: { url: string; description: string }) => void
}

export function ChatEmojiPickerPanel({ onInsertClassicEmoji, onPickSticker }: Props) {
  const { state } = useCustomization()
  const pixel = isPixelPresetActive(state.wechatTheme)
  const receipt = !pixel && isReceiptPresetActive(state.wechatTheme)
  const seoul = !pixel && !receipt && isSeoulPresetActive(state.wechatTheme)
  const magazine = !pixel && !receipt && !seoul && isMagazinePresetActive(state.wechatTheme)
  const otome = !pixel && !receipt && !seoul && !magazine && isOtomePresetActive(state.wechatTheme)
  const y2kJelly =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    isY2kJellyPresetActive(state.wechatTheme)
  const popComic =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    isPopComicPresetActive(state.wechatTheme)
  const dessertMenu =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    isDessertMenuPresetActive(state.wechatTheme)
  const summerPool =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    isSummerPoolPresetActive(state.wechatTheme)
  const morandiFog =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    isMorandiFogPresetActive(state.wechatTheme)
  const sakuraStory =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlack =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    !sakuraStory &&
    isPureBlackPresetActive(state.wechatTheme)
  const discord =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    isDiscordPresetActive(state.wechatTheme)
  const discordNight = isDiscordNightMode(state.wechatTheme)
  const discordPal = resolveDiscordPalette(discordNight)
  const vapor =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcd =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    !vapor &&
    isNokiaLcdPresetActive(state.wechatTheme)
  const winXp =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    !vapor &&
    !nokiaLcd &&
    isWinXpPresetActive(state.wechatTheme)
  const qq2008 =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    !vapor &&
    !nokiaLcd &&
    !winXp &&
    isQq2008PresetActive(state.wechatTheme)
  const { groups } = useStickerStore()
  const stickerGroups = useMemo(
    () => groups.filter((g) => g.id !== WECHAT_CLASSIC_GROUP_ID),
    [groups],
  )
  const classicCount = useMemo(() => buildWechatClassicStickerItems().length, [])
  const [activeTabId, setActiveTabId] = useState<string>(CLASSIC_TAB_ID)
  const activeSticker = useMemo(
    () => stickerGroups.find((g) => g.id === activeTabId) ?? null,
    [stickerGroups, activeTabId],
  )
  const showClassic = activeTabId === CLASSIC_TAB_ID
  const tabs = useMemo(
    () => [
      { id: CLASSIC_TAB_ID, label: '经典', en: 'CLASSIC' },
      ...stickerGroups.map((g) => ({ id: g.id, label: g.name, en: 'STICKER' })),
    ],
    [stickerGroups],
  )
  const emojiCountLabel = showClassic
    ? `表情 ${classicCount}`
    : `表情 ${activeSticker?.items.length ?? 0}`

  if (pixel) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={PIXEL_ENTER_TRANSITION}
        className="relative mt-1 overflow-hidden"
        style={{
          background: PIXEL.chrome,
          border: `2px solid ${PIXEL.white}`,
          borderRadius: 0,
          boxShadow: 'none',
          fontFamily: PIXEL.font,
          color: PIXEL.white,
        }}
        data-wx-pixel-emoji=""
        data-wx-pixel-scope="1"
      >
        <PixelFontFaces />
        <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-2">
          <p style={pixelFontStyle({ color: PIXEL.yellow, fontSize: 12, lineHeight: '20px' })}>
            ◆ EMOJI
          </p>
          <p style={pixelCaptionStyle({ color: PIXEL.mint, textTransform: 'none' })}>
            {emojiCountLabel}
          </p>
        </div>
        <div
          className="flex gap-0 overflow-x-auto px-2 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0"
                style={pixelFontStyle({
                  fontSize: 12,
                  lineHeight: '20px',
                  color: on ? PIXEL.black : PIXEL.white,
                  background: on ? PIXEL.yellow : PIXEL.black,
                  border: `2px solid ${PIXEL.white}`,
                  borderRadius: 0,
                  padding: '4px 10px',
                  marginRight: -2,
                  transition: `background ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={PIXEL_ENTER_TRANSITION}
            className="px-2 pb-2"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel
                  onInsert={onInsertClassicEmoji}
                  layout="flat"
                  size="default"
                />
                <style>{`
                  [data-wx-pixel-emoji] [role="list"] {
                    background: transparent !important;
                  }
                  [data-wx-pixel-emoji] [role="list"] > p {
                    font-family: ${PIXEL.font} !important;
                    color: ${PIXEL.muted} !important;
                    font-size: 12px !important;
                    -webkit-font-smoothing: none;
                  }
                  [data-wx-pixel-emoji] [role="listitem"] {
                    border-radius: 0 !important;
                    background: transparent !important;
                    height: 28px !important;
                  }
                  [data-wx-pixel-emoji] [role="listitem"]:active {
                    background: ${PIXEL.black} !important;
                  }
                  [data-wx-pixel-emoji] [role="listitem"] img {
                    width: 16px !important;
                    height: 16px !important;
                    image-rendering: pixelated;
                    animation: wxPixelMenuReveal ${PIXEL.enterMs}ms steps(${PIXEL.steps}) both;
                  }
                  [data-wx-pixel-emoji] [role="list"] .grid {
                    gap: 4px !important;
                  }
                  ${Array.from({ length: 48 }, (_, i) =>
                    `[data-wx-pixel-emoji] [role="list"] .grid > :nth-child(${i + 1}) img { animation-delay: ${i * 40}ms; }`,
                  ).join('\n')}
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        animation: `wxPixelMenuReveal ${PIXEL.enterMs}ms steps(${PIXEL.steps}) both`,
                        animationDelay: `${Math.min(idx, 24) * 40}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={pixelCaptionStyle({ color: PIXEL.muted })}>
                NO STICKERS · ADD IN 「我-表情」
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (receipt) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0, y: -8, clipPath: 'inset(0 0 100% 0)' }}
        animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: RECEIPT.printMs / 1000, ease: 'easeOut' }}
        className="mt-1 overflow-hidden"
        style={{
          background: RECEIPT.bg,
          borderTop: `1px dashed ${RECEIPT.rule}`,
          borderBottom: `1px dashed ${RECEIPT.rule}`,
          boxShadow: 'none',
          borderRadius: 0,
          fontFamily: RECEIPT.font,
          color: RECEIPT.ink,
        }}
        data-wx-receipt-emoji=""
      >
        <div className="flex items-center justify-between gap-2 px-3 pb-1.5 pt-2">
          <p style={receiptFontStyle({ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: RECEIPT.muted })}>
            --- GIFT ---
          </p>
          <p style={receiptMetaStyle({ fontSize: 10 })}>· {count}</p>
        </div>
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0 bg-transparent px-0 py-1"
                style={receiptFontStyle({
                  fontSize: 12,
                  fontWeight: on ? 700 : 400,
                  color: on ? RECEIPT.accent : RECEIPT.ink,
                  letterSpacing: '0.04em',
                })}
              >
                {`[${tab.label === '经典' ? '经典表情' : tab.label}]`}
              </Pressable>
            )
          })}
        </div>
        <div className="mx-3" style={{ borderTop: `1px dashed ${RECEIPT.rule}` }} aria-hidden />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: -6, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: RECEIPT.printMs / 1000, ease: 'easeOut' }}
            className="px-3 py-2"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-receipt-emoji] [role="list"] > p {
                    font-family: ${RECEIPT.font} !important;
                    color: ${RECEIPT.muted} !important;
                    font-size: 10px !important;
                    letter-spacing: 0.06em;
                  }
                  [data-wx-receipt-emoji] [role="listitem"] {
                    border-radius: 0 !important;
                    height: 36px !important;
                  }
                  [data-wx-receipt-emoji] [role="list"] .grid {
                    gap: 2px 0 !important;
                  }
                  [data-wx-receipt-emoji] [role="list"] .grid > * {
                    border-bottom: 1px dashed ${RECEIPT.rule};
                    animation: wxReceiptPrintRow ${RECEIPT.printMs}ms ease-out both;
                  }
                  ${Array.from({ length: 24 }, (_, i) =>
                    `[data-wx-receipt-emoji] [role="list"] .grid > :nth-child(n+${i * 8 + 1}):nth-child(-n+${(i + 1) * 8}) { animation-delay: ${i * 60}ms; }`,
                  ).join('\n')}
                  @keyframes wxReceiptPrintRow {
                    from { opacity: 0; transform: translateY(-8px); clip-path: inset(0 0 100% 0); }
                    to { opacity: 1; transform: translateY(0); clip-path: inset(0 0 0% 0); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderBottom: `1px dashed ${RECEIPT.rule}`,
                        animation: `wxReceiptPrintRow ${RECEIPT.printMs}ms ease-out both`,
                        animationDelay: `${Math.floor(idx / 4) * 60}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img src={item.url} alt="" className="h-full w-full object-contain" draggable={false} />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={receiptMetaStyle({ fontSize: 10 })}>
                [ EMPTY ] ADD IN 我-表情
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (seoul) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: SEOUL.enterMs / 1000, ease: 'easeOut' }}
        className="mt-1 overflow-hidden"
        style={{
          background: SEOUL.bg,
          borderTop: `1px solid ${SEOUL.rule}`,
          boxShadow: 'none',
          borderRadius: 0,
          fontFamily: SEOUL.font,
          color: SEOUL.ink,
        }}
        data-wx-seoul-emoji=""
      >
        <div className="flex items-end justify-between gap-3 px-4 pb-2 pt-3">
          <p style={seoulLabelStyle({ color: SEOUL.muted })}>STICKERS</p>
          <p style={seoulLabelStyle({ textTransform: 'none', letterSpacing: '0.08em' })}>{count}</p>
        </div>
        <div
          className="flex gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="relative shrink-0 border-0 bg-transparent px-0 pb-1.5"
                style={seoulLabelStyle({
                  color: on ? SEOUL.accent : SEOUL.muted,
                  textTransform: 'none',
                  letterSpacing: '0.16em',
                })}
              >
                {tab.label}
                {on ? (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-px"
                    style={{ background: SEOUL.accent }}
                    aria-hidden
                  />
                ) : null}
              </Pressable>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: SEOUL.enterMs / 1000, ease: 'easeOut' }}
            className="px-4 py-4"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-seoul-emoji] [role="list"] > p {
                    font-family: ${SEOUL.font} !important;
                    color: ${SEOUL.muted} !important;
                    font-size: 10px !important;
                    letter-spacing: 0.16em;
                  }
                  [data-wx-seoul-emoji] [role="listitem"] {
                    border-radius: ${SEOUL.radius}px !important;
                    height: 40px !important;
                    background: transparent !important;
                  }
                  [data-wx-seoul-emoji] [role="list"] .grid {
                    gap: 10px 8px !important;
                  }
                  [data-wx-seoul-emoji] [role="listitem"] img {
                    animation: wxSeoulEmojiFade ${SEOUL.enterMs}ms ease-out both;
                  }
                  @keyframes wxSeoulEmojiFade {
                    from { opacity: 0; }
                    to { opacity: 1; }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{ animation: `wxSeoulEmojiFade ${SEOUL.enterMs}ms ease-out both` }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={seoulLabelStyle()}>
                还没有表情包
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (y2kJelly) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: Y2K_JELLY.panelMs / 1000, ease: Y2K_JELLY.springEase }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...y2kJellySurface('rgba(255,255,255,0.92)', {
            border: 'transparent',
            radius: `${Y2K_JELLY.panelRadius}px ${Y2K_JELLY.panelRadius}px 0 0`,
            extraShadow: Y2K_JELLY.shadowPink,
          }),
          borderImage: `linear-gradient(135deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue}) 1`,
          borderWidth: 1,
          borderStyle: 'solid',
          fontFamily: Y2K_JELLY.font,
          color: Y2K_JELLY.ink,
        }}
        data-wx-y2k-jelly-emoji=""
      >
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="wx-y2k-jelly-press shrink-0 border-0 px-3 py-1.5"
                style={y2kJellyFontStyle({
                  fontSize: 12,
                  color: on ? Y2K_JELLY.pink : Y2K_JELLY.muted,
                  background: on ? Y2K_JELLY.white : 'transparent',
                  borderRadius: Y2K_JELLY.pillRadius,
                  boxShadow: on ? Y2K_JELLY.shadowPink : 'none',
                  transition: `background ${Y2K_JELLY.translateMs}ms ${Y2K_JELLY.spring}, color ${Y2K_JELLY.translateMs}ms ease-out`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={y2kJellyMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: Y2K_JELLY.panelMs / 1000, ease: Y2K_JELLY.springEase }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-y2k-jelly-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-y2k-jelly-emoji] [role="listitem"] {
                    border-radius: ${Y2K_JELLY.radius}px !important;
                    animation: wxY2kJellyEmojiIn ${Y2K_JELLY.enterMs}ms ${Y2K_JELLY.spring} both;
                  }
                  ${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return `[data-wx-y2k-jelly-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${col * 20}ms; }`
                  }).join('\n')}
                  @keyframes wxY2kJellyEmojiIn {
                    from { opacity: 0; transform: scale(0.85); }
                    to { opacity: 1; transform: scale(1); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="wx-y2k-jelly-press overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: Y2K_JELLY.radius,
                        animation: `wxY2kJellyEmojiIn ${Y2K_JELLY.enterMs}ms ${Y2K_JELLY.spring} both`,
                        animationDelay: `${(idx % 4) * 20}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={y2kJellyMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (dessertMenu) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DESSERT_MENU.panelMs / 1000, ease: DESSERT_MENU.springEase }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...dessertMenuSurface(DESSERT_MENU.bg, { radius: DESSERT_MENU.panelRadius }),
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          fontFamily: DESSERT_MENU.font,
          color: DESSERT_MENU.ink,
          backgroundImage:
            'linear-gradient(rgba(90,58,46,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,58,46,0.05) 1px, transparent 1px)',
          backgroundSize: '16px 16px, 16px 16px',
          backgroundColor: DESSERT_MENU.bg,
        }}
        data-wx-dessert-menu-emoji=""
      >
        <DessertMenuFontFaces />
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="wx-dessert-menu-press shrink-0 border-0 px-3 py-1.5"
                style={dessertMenuFontStyle({
                  fontSize: 12,
                  color: on ? DESSERT_MENU.primary : DESSERT_MENU.muted,
                  background: on ? DESSERT_MENU.white : 'transparent',
                  fontWeight: on ? 600 : 400,
                  borderRadius: DESSERT_MENU.pillRadius,
                  boxShadow: on ? DESSERT_MENU.shadow : 'none',
                  border: on ? `1px solid ${DESSERT_MENU.border}` : '1px solid transparent',
                  transition: `background ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}, color ${DESSERT_MENU.panelMs}ms ease-out`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={dessertMenuMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DESSERT_MENU.panelMs / 1000, ease: DESSERT_MENU.springEase }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-dessert-menu-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-dessert-menu-emoji] [role="listitem"] {
                    border-radius: 12px !important;
                    border: 1px solid ${DESSERT_MENU.border} !important;
                    background: ${DESSERT_MENU.white} !important;
                    animation: wxDessertMenuEmojiIn ${DESSERT_MENU.enterMs}ms ${DESSERT_MENU.spring} both;
                  }
                  ${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return `[data-wx-dessert-menu-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${col * 20}ms; }`
                  }).join('\n')}
                  @keyframes wxDessertMenuEmojiIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="wx-dessert-menu-press overflow-hidden bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: 12,
                        border: `1px solid ${DESSERT_MENU.border}`,
                        background: DESSERT_MENU.white,
                        animation: `wxDessertMenuEmojiIn ${DESSERT_MENU.enterMs}ms ${DESSERT_MENU.spring} both`,
                        animationDelay: `${(idx % 4) * 20}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={dessertMenuMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (pureBlack) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: PURE_BLACK.panelMs / 1000, ease: 'linear' }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...pureBlackSurface(PURE_BLACK.surface, {
            radius: `${PURE_BLACK.radius}px ${PURE_BLACK.radius}px 0 0`,
          }),
          background: PURE_BLACK.bg,
          fontFamily: PURE_BLACK.font,
          color: PURE_BLACK.ink,
        }}
        data-wx-pure-black-emoji=""
      >
        <PureBlackFontFaces />
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0 px-3 py-1.5"
                style={pureBlackFontStyle({
                  fontSize: 12,
                  color: on ? PURE_BLACK.bg : PURE_BLACK.muted,
                  background: on ? PURE_BLACK.white : 'transparent',
                  fontWeight: on ? 600 : 400,
                  borderRadius: PURE_BLACK.pillRadius,
                  border: on ? `1px solid ${PURE_BLACK.white}` : `1px solid ${PURE_BLACK.line}`,
                  transition: `background ${PURE_BLACK.panelMs}ms linear, color ${PURE_BLACK.panelMs}ms linear`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={pureBlackMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: PURE_BLACK.panelMs / 1000, ease: 'linear' }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-pure-black-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-pure-black-emoji] [role="listitem"] {
                    border-radius: 12px !important;
                    border: 1px solid ${PURE_BLACK.line} !important;
                    background: ${PURE_BLACK.elevate} !important;
                    animation: wxPureBlackEmojiIn ${PURE_BLACK.enterMs}ms linear both;
                  }
                  ${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return `[data-wx-pure-black-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${col * 16}ms; }`
                  }).join('\n')}
                  @keyframes wxPureBlackEmojiIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: 12,
                        border: `1px solid ${PURE_BLACK.line}`,
                        background: PURE_BLACK.elevate,
                        animation: `wxPureBlackEmojiIn ${PURE_BLACK.enterMs}ms linear both`,
                        animationDelay: `${(idx % 8) * 16}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={pureBlackMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (discord) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: discordPal.panelMs / 1000, ease: discordPal.ease }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...discordSurface(discordPal.surface, {
            radius: `${discordPal.radius}px ${discordPal.radius}px 0 0`,
            border: discordPal.headerLine,
          }),
          background: discordPal.deep,
          fontFamily: discordPal.font,
          color: discordPal.ink,
        }}
        data-wx-discord-emoji=""
      >
        <DiscordFontFaces night={discordNight} />
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0 px-3 py-1.5"
                style={discordFontStyle({
                  fontSize: 12,
                  color: on ? discordPal.white : discordPal.muted,
                  background: on ? discordPal.blurple : discordPal.slot,
                  fontWeight: on ? 600 : 500,
                  borderRadius: discordPal.radiusSm,
                  border: `1px solid ${on ? discordPal.blurple : discordPal.line}`,
                  transition: `background ${discordPal.panelMs}ms ${discordPal.ease}, color ${discordPal.panelMs}ms ${discordPal.ease}`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={discordMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: discordPal.panelMs / 1000, ease: discordPal.ease }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-discord-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-discord-emoji] [role="listitem"] {
                    border-radius: ${discordPal.radius}px !important;
                    border: 1px solid ${discordPal.line} !important;
                    background: ${discordPal.surface} !important;
                    animation: wxDiscordEmojiIn ${discordPal.enterMs}ms ${discordPal.ease} both;
                  }
                  ${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return `[data-wx-discord-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${col * 16}ms; }`
                  }).join('\n')}
                  @keyframes wxDiscordEmojiIn {
                    from { opacity: 0; transform: translateY(4px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: discordPal.radius,
                        border: `1px solid ${discordPal.line}`,
                        background: discordPal.surface,
                        animation: `wxDiscordEmojiIn ${discordPal.enterMs}ms ${discordPal.ease} both`,
                        animationDelay: `${(idx % 8) * 16}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={discordMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (sakuraStory) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: SAKURA_STORY.panelMs / 1000, ease: SAKURA_STORY.ease }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...sakuraStorySurface(SAKURA_STORY.glass, {
            radius: `${SAKURA_STORY.panelRadius}px ${SAKURA_STORY.panelRadius}px 0 0`,
          }),
          background: sakuraStoryBgGradient(),
          fontFamily: SAKURA_STORY.font,
          color: SAKURA_STORY.ink,
        }}
        data-wx-sakura-story-emoji=""
      >
        <SakuraStoryFontFaces />
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="wx-sakura-story-press shrink-0 border-0 px-3 py-1.5"
                style={sakuraStoryFontStyle({
                  fontSize: 12,
                  color: on ? SAKURA_STORY.accent : SAKURA_STORY.muted,
                  background: on ? SAKURA_STORY.white : 'transparent',
                  fontWeight: on ? 600 : 400,
                  borderRadius: SAKURA_STORY.pillRadius,
                  boxShadow: on ? SAKURA_STORY.shadow : 'none',
                  border: on ? `1px solid ${SAKURA_STORY.glassBorder}` : '1px solid transparent',
                  transition: `background ${SAKURA_STORY.panelMs}ms ${SAKURA_STORY.ease}, color ${SAKURA_STORY.panelMs}ms ease-out`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={sakuraStoryMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: SAKURA_STORY.panelMs / 1000, ease: SAKURA_STORY.ease }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-sakura-story-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-sakura-story-emoji] [role="listitem"] {
                    border-radius: 12px !important;
                    border: 1px solid ${SAKURA_STORY.glassBorder} !important;
                    background: ${SAKURA_STORY.white} !important;
                    animation: wxSakuraStoryEmojiIn ${SAKURA_STORY.enterMs}ms ${SAKURA_STORY.spring} both;
                  }
                  ${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return `[data-wx-sakura-story-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${col * 20}ms; }`
                  }).join('\n')}
                  @keyframes wxSakuraStoryEmojiIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="wx-sakura-story-press overflow-hidden bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: 12,
                        border: `1px solid ${SAKURA_STORY.glassBorder}`,
                        background: SAKURA_STORY.white,
                        animation: `wxSakuraStoryEmojiIn ${SAKURA_STORY.enterMs}ms ${SAKURA_STORY.spring} both`,
                        animationDelay: `${(idx % 4) * 20}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={sakuraStoryMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (morandiFog) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MORANDI_FOG.panelMs / 1000, ease: 'easeInOut' }}
        className="relative mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...morandiFogGlassSurface(MORANDI_FOG.bg, {
            radius: `${MORANDI_FOG.panelRadius}px ${MORANDI_FOG.panelRadius}px 0 0`,
            blur: MORANDI_FOG.blur,
            extraShadow: MORANDI_FOG.shadowSoft,
          }),
          fontFamily: MORANDI_FOG.font,
          color: MORANDI_FOG.ink,
        }}
        data-wx-morandi-fog-emoji=""
      >
        <MorandiFogFontFaces />
        <div className="pointer-events-none absolute inset-0 opacity-80" aria-hidden>
          <MorandiFogRoomBackdrop />
        </div>
        <div className="relative z-[1] flex h-full min-h-0 flex-col">
          <div
            className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
          >
            {tabs.map((tab) => {
              const on = tab.id === activeTabId
              return (
                <Pressable
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActiveTabId(tab.id)}
                  className="wx-morandi-fog-press shrink-0 border-0 px-3 py-1.5"
                  style={morandiFogFontStyle({
                    fontSize: 12,
                    color: on ? MORANDI_FOG.fogBlue : MORANDI_FOG.muted,
                    background: on ? MORANDI_FOG.softWhite : 'transparent',
                    fontWeight: 400,
                    borderRadius: MORANDI_FOG.pillRadius,
                    boxShadow: on ? MORANDI_FOG.shadowSoft : 'none',
                    transition: `background ${MORANDI_FOG.panelMs}ms ease-in-out, color ${MORANDI_FOG.panelMs}ms ease-in-out`,
                  })}
                >
                  {tab.label}
                </Pressable>
              )
            })}
          </div>
          <p className="px-3 pb-2" style={morandiFogMetaStyle({ fontSize: 12 })}>
            {countLabel}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTabId}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: MORANDI_FOG.panelMs / 1000, ease: 'easeInOut' }}
              className="min-h-0 flex-1 px-3 pb-3"
              style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
            >
              {showClassic ? (
                <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                  <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                  <style>{`
                    [data-wx-morandi-fog-emoji] [role="list"] .grid {
                      grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                      gap: 12px !important;
                    }
                    [data-wx-morandi-fog-emoji] [role="listitem"] {
                      border-radius: 12px !important;
                      animation: wxMorandiFogEmojiIn ${MORANDI_FOG.enterMs}ms ease-in-out both;
                    }
                    ${Array.from({ length: 64 }, (_, i) => {
                      return `[data-wx-morandi-fog-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${i * 20}ms; }`
                    }).join('\n')}
                    @keyframes wxMorandiFogEmojiIn {
                      from { opacity: 0; transform: translateY(6px); }
                      to { opacity: 1; transform: translateY(0); }
                    }
                  `}</style>
                </div>
              ) : activeSticker ? (
                <div
                  className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                  role="list"
                  aria-label="表情包列表"
                >
                  <div className="grid grid-cols-4 gap-2 pb-1">
                    {activeSticker.items.map((item, idx) => (
                      <Pressable
                        key={item.id}
                        type="button"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => onPickSticker({ url: item.url, description: item.description })}
                        className="wx-morandi-fog-press overflow-hidden bg-transparent p-0"
                        role="listitem"
                        style={{
                          borderRadius: 12,
                          animation: `wxMorandiFogEmojiIn ${MORANDI_FOG.enterMs}ms ease-in-out both`,
                          animationDelay: `${idx * 20}ms`,
                        }}
                      >
                        <div className="aspect-square">
                          <img
                            src={item.url}
                            alt=""
                            className="h-full w-full object-contain"
                            draggable={false}
                          />
                        </div>
                      </Pressable>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-1 py-6 text-center" style={morandiFogMetaStyle({ fontSize: 12 })}>
                  还没有表情包 · 去「我-表情」添加
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    )
  }

  if (summerPool) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: SUMMER_POOL.panelMs / 1000, ease: SUMMER_POOL.springEase }}
        className="relative mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...summerPoolGlassSurface('rgba(255,255,255,0.55)', {
            border: 'rgba(255,255,255,0.55)',
            radius: `${SUMMER_POOL.panelRadius}px ${SUMMER_POOL.panelRadius}px 0 0`,
            blur: 'blur(14px)',
          }),
          fontFamily: SUMMER_POOL.font,
          color: SUMMER_POOL.ink,
        }}
        data-wx-summer-pool-emoji=""
      >
        <SummerPoolFontFaces />
        <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden>
          <SummerPoolRoomBackdrop />
        </div>
        <div className="relative z-[1] flex h-full min-h-0 flex-col">
          <div
            className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
          >
            {tabs.map((tab) => {
              const on = tab.id === activeTabId
              return (
                <Pressable
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActiveTabId(tab.id)}
                  className="wx-summer-pool-press shrink-0 border-0 px-3 py-1.5"
                  style={summerPoolFontStyle({
                    fontSize: 12,
                    color: on ? SUMMER_POOL.primary : SUMMER_POOL.muted,
                    background: on ? SUMMER_POOL.white : 'transparent',
                    fontWeight: on ? 700 : 600,
                    borderRadius: SUMMER_POOL.pillRadius,
                    boxShadow: on ? SUMMER_POOL.shadowSoft : 'none',
                    transition: `background ${SUMMER_POOL.panelMs}ms ${SUMMER_POOL.spring}, color ${SUMMER_POOL.panelMs}ms ease-out`,
                  })}
                >
                  {tab.label}
                </Pressable>
              )
            })}
          </div>
          <p className="px-3 pb-2" style={summerPoolMetaStyle({ fontSize: 12, color: SUMMER_POOL.muted })}>
            {countLabel}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTabId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: SUMMER_POOL.panelMs / 1000, ease: SUMMER_POOL.springEase }}
              className="min-h-0 flex-1 px-3 pb-3"
              style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
            >
              {showClassic ? (
                <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                  <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                  <style>{`
                    [data-wx-summer-pool-emoji] [role="list"] .grid {
                      grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                      gap: 12px !important;
                    }
                    [data-wx-summer-pool-emoji] [role="listitem"] {
                      border-radius: 12px !important;
                      animation: wxSummerPoolEmojiIn ${SUMMER_POOL.enterMs}ms ${SUMMER_POOL.spring} both;
                    }
                    ${Array.from({ length: 64 }, (_, i) => {
                      return `[data-wx-summer-pool-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${i * 20}ms; }`
                    }).join('\n')}
                    @keyframes wxSummerPoolEmojiIn {
                      from { opacity: 0; transform: translateY(8px) scale(0.92); }
                      to { opacity: 1; transform: translateY(0) scale(1); }
                    }
                  `}</style>
                </div>
              ) : activeSticker ? (
                <div
                  className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                  role="list"
                  aria-label="表情包列表"
                >
                  <div className="grid grid-cols-4 gap-2 pb-1">
                    {activeSticker.items.map((item, idx) => (
                      <Pressable
                        key={item.id}
                        type="button"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => onPickSticker({ url: item.url, description: item.description })}
                        className="wx-summer-pool-press overflow-hidden bg-transparent p-0"
                        role="listitem"
                        style={{
                          borderRadius: 12,
                          animation: `wxSummerPoolEmojiIn ${SUMMER_POOL.enterMs}ms ${SUMMER_POOL.spring} both`,
                          animationDelay: `${idx * 20}ms`,
                        }}
                      >
                        <div className="aspect-square">
                          <img
                            src={item.url}
                            alt=""
                            className="h-full w-full object-contain"
                            draggable={false}
                          />
                        </div>
                      </Pressable>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-1 py-6 text-center" style={summerPoolMetaStyle({ fontSize: 12 })}>
                  还没有表情包 · 去「我-表情」添加
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    )
  }

  if (popComic) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? `全部经典表情 · ${count}`
      : `${activeSticker?.name?.trim() || '表情包'} · ${count}`
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: POP_COMIC.panelMs / 1000, ease: [0.2, 0.9, 0.3, 1] }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...popComicHardSurface(POP_COMIC.white, {
            radius: POP_COMIC.panelRadius,
          }),
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          fontFamily: POP_COMIC.font,
          color: POP_COMIC.ink,
        }}
        data-wx-pop-comic-emoji=""
      >
        <PopComicFontFaces />
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="wx-pop-comic-press shrink-0 border-0 px-3 py-1.5"
                style={popComicFontStyle({
                  fontSize: 12,
                  color: on ? POP_COMIC.white : POP_COMIC.ink,
                  background: on ? POP_COMIC.primary : 'transparent',
                  fontWeight: on ? 900 : 700,
                  textTransform: 'uppercase',
                  borderRadius: 0,
                  boxShadow: on ? POP_COMIC.shadow : 'none',
                  border: on
                    ? `${POP_COMIC.border}px solid ${POP_COMIC.ink}`
                    : `${POP_COMIC.border}px solid transparent`,
                  transition: `background ${POP_COMIC.pressMs}ms steps(2), color ${POP_COMIC.pressMs}ms steps(2)`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={popComicMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: POP_COMIC.panelMs / 1000, ease: [0.2, 0.9, 0.3, 1] }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-pop-comic-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-pop-comic-emoji] [role="listitem"] {
                    border-radius: ${POP_COMIC.radius}px !important;
                    border: 2px solid ${POP_COMIC.ink} !important;
                    animation: wxPopComicEmojiIn ${POP_COMIC.enterMs}ms steps(3) both;
                  }
                  ${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return `[data-wx-pop-comic-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${col * 20}ms; }`
                  }).join('\n')}
                  @keyframes wxPopComicEmojiIn {
                    from { opacity: 0; transform: scale(0.5); }
                    to { opacity: 1; transform: scale(1); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="wx-pop-comic-press overflow-hidden bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: POP_COMIC.radius,
                        border: `2px solid ${POP_COMIC.ink}`,
                        animation: `wxPopComicEmojiIn ${POP_COMIC.enterMs}ms steps(3) both`,
                        animationDelay: `${(idx % 4) * 20}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={popComicMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (otome) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] }}
        className="mt-1 overflow-hidden"
        style={{
          background: OTOME.white,
          border: `1px solid ${OTOME.softPink}`,
          boxShadow: OTOME.shadow,
          borderRadius: OTOME.panelRadius,
          fontFamily: OTOME.font,
          color: OTOME.ink,
        }}
        data-wx-otome-emoji=""
      >
        <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-3">
          <p style={otomeFontStyle({ fontSize: 13, color: OTOME.ink })}>表情</p>
          <p style={otomeMetaStyle({ fontSize: 12 })}>{count}</p>
        </div>
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0 px-3 py-1.5"
                style={otomeFontStyle({
                  fontSize: 12,
                  color: on ? OTOME.white : OTOME.icon,
                  background: on ? OTOME.accent : 'transparent',
                  border: on ? 'none' : `1px solid ${OTOME.softStroke}`,
                  borderRadius: 999,
                  boxShadow: on ? OTOME.shadow : 'none',
                  transition: `background ${OTOME.panelMs}ms ${OTOME.spring}, color ${OTOME.panelMs}ms ease-out`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] }}
            className="px-3 pb-3"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-otome-emoji] [role="listitem"] {
                    border-radius: ${OTOME.radius}px !important;
                    animation: wxOtomeEmojiIn ${OTOME.enterMs}ms ${OTOME.spring} both;
                  }
                  ${Array.from({ length: 48 }, (_, i) =>
                    `[data-wx-otome-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${i * 30}ms; }`,
                  ).join('\n')}
                  @keyframes wxOtomeEmojiIn {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: OTOME.radius,
                        animation: `wxOtomeEmojiIn ${OTOME.enterMs}ms ${OTOME.spring} both`,
                        animationDelay: `${Math.min(idx, 24) * 30}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={otomeMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (vapor) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0, x: -2 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: VAPOR.enterMs / 1000, ease: 'linear' }}
        className="mt-1 overflow-hidden"
        style={{
          background: VAPOR.page,
          border: `1px solid ${VAPOR.cyan}`,
          boxShadow: VAPOR.glowCyanSoft,
          borderRadius: VAPOR.panelRadius,
          fontFamily: VAPOR.font,
          color: VAPOR.ink,
        }}
        data-wx-vapor-emoji=""
      >
        <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-3">
          <p style={vaporFontStyle({ fontSize: 13, color: VAPOR.pink, textShadow: `0 0 8px ${VAPOR.pink}` })}>
            表情
          </p>
          <p style={vaporDecoEnStyle({ fontSize: 10 })}>{`TOTAL ${count}`}</p>
        </div>
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0 px-3 py-1.5"
                style={vaporFontStyle({
                  fontSize: 11,
                  letterSpacing: '0.06em',
                  color: on ? VAPOR.pink : VAPOR.muted,
                  background: 'transparent',
                  border: `1px solid ${on ? VAPOR.pink : VAPOR.softCyan}`,
                  borderRadius: VAPOR.pillRadius,
                  boxShadow: on ? VAPOR.glowPinkSoft : 'none',
                  transition: `box-shadow ${VAPOR.panelMs}ms ease-out, color ${VAPOR.panelMs}ms ease-out`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: VAPOR.enterMs / 1000, ease: 'linear' }}
            className="px-3 pb-3"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-vapor-emoji] [role="listitem"] {
                    border-radius: ${VAPOR.radius}px !important;
                    animation: wxVaporEmojiIn ${VAPOR.enterMs}ms steps(2) both;
                  }
                  ${Array.from({ length: 48 }, (_, i) =>
                    `[data-wx-vapor-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${i * 24}ms; }`,
                  ).join('\n')}
                  @keyframes wxVaporEmojiIn {
                    0% { opacity: 0; transform: translate(-2px, 1px); filter: hue-rotate(40deg); }
                    50% { opacity: 1; transform: translate(2px, -1px); }
                    100% { opacity: 1; transform: none; filter: none; }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: VAPOR.radius,
                        border: `1px solid ${VAPOR.softCyan}`,
                        animation: `wxVaporEmojiIn ${VAPOR.enterMs}ms steps(2) both`,
                        animationDelay: `${Math.min(idx, 24) * 24}ms`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={vaporMetaStyle({ fontSize: 12 })}>
                NO STICKERS_
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (qq2008) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: QQ_2008.panelMs / 1000, ease: 'easeOut' }}
        className="mt-1 overflow-hidden"
        style={{
          background: QQ_2008.faceLite,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
          borderRadius: QQ_2008.radius,
          fontFamily: QQ_2008.font,
          color: QQ_2008.ink,
        }}
        data-wx-qq-2008-emoji=""
        data-wx-qq-2008-scope="1"
      >
        <Qq2008FontFaces />
        <div
          className="flex items-center justify-between gap-2 px-2.5 py-1.5"
          style={{ background: qq2008ChromeGradient() }}
        >
          <p style={qq2008FontStyle({ fontWeight: 700, fontSize: 12, color: QQ_2008.white })}>
            QQ表情
          </p>
          <p style={qq2008FontStyle({ fontSize: 11, color: 'rgba(255,255,255,0.9)' })}>{count}</p>
        </div>
        <div className="flex gap-1 overflow-x-auto px-2 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 px-2.5 py-1"
                style={{
                  ...qq2008FontStyle({
                    fontSize: 11,
                    fontWeight: on ? 700 : 400,
                    color: on ? QQ_2008.white : QQ_2008.ink,
                  }),
                  background: on ? QQ_2008.accent : QQ_2008.btnFace,
                  ...(on
                    ? { border: `1px solid ${QQ_2008.accent}` }
                    : qq2008RaisedBorder({ borderWidth: 1 })),
                }}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: QQ_2008.enterMs / 1000 }}
            className="px-2 pb-2"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 p-1">
                  {activeSticker.items.map((it) => (
                    <Pressable
                      key={it.id}
                      type="button"
                      role="listitem"
                      className="flex aspect-square items-center justify-center overflow-hidden"
                      style={{
                        background: QQ_2008.white,
                        ...qq2008InsetBorder({ borderWidth: 1 }),
                      }}
                      onClick={() =>
                        onPickSticker({
                          url: it.url,
                          description: it.description || '表情包',
                        })
                      }
                    >
                      <img src={it.url} alt="" className="h-full w-full object-contain p-1" />
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={qq2008MetaStyle({ fontSize: 12 })}>
                暂无表情
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (winXp) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: WIN_XP.panelMs / 1000, ease: 'easeOut' }}
        className="mt-1 overflow-hidden"
        style={{
          background: WIN_XP.face,
          ...winXpRaisedBorder({ borderWidth: 2 }),
          borderRadius: WIN_XP.radius,
          fontFamily: WIN_XP.font,
          color: WIN_XP.ink,
        }}
        data-wx-win-xp-emoji=""
        data-wx-win-xp-scope="1"
      >
        <WinXpFontFaces />
        <div
          className="flex items-center justify-between gap-2 px-2.5 py-1.5"
          style={{ background: winXpTitleBarGradient() }}
        >
          <p style={winXpFontStyle({ fontWeight: 700, fontSize: 12, color: WIN_XP.titleText })}>
            表情符号
          </p>
          <p style={winXpFontStyle({ fontSize: 11, color: 'rgba(255,255,255,0.85)' })}>{count}</p>
        </div>
        <div className="flex gap-1 overflow-x-auto px-2 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 px-2.5 py-1"
                style={{
                  ...winXpFontStyle({
                    fontSize: 11,
                    fontWeight: on ? 700 : 400,
                    color: on ? WIN_XP.white : WIN_XP.ink,
                  }),
                  background: on ? WIN_XP.select : WIN_XP.face,
                  ...(on ? { border: `1px solid ${WIN_XP.select}` } : winXpRaisedBorder({ borderWidth: 1 })),
                }}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: WIN_XP.enterMs / 1000 }}
            className="px-2 pb-2"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 p-1">
                  {activeSticker.items.map((it) => (
                    <Pressable
                      key={it.id}
                      type="button"
                      role="listitem"
                      className="flex aspect-square items-center justify-center overflow-hidden"
                      style={{
                        background: WIN_XP.white,
                        ...winXpInsetBorder({ borderWidth: 1 }),
                      }}
                      onClick={() =>
                        onPickSticker({
                          url: it.url,
                          description: it.description || '表情包',
                        })
                      }
                    >
                      <img src={it.url} alt="" className="h-full w-full object-contain p-1" />
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={winXpMetaStyle({ fontSize: 12 })}>
                暂无表情
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (nokiaLcd) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' }}
        className="mt-1 overflow-hidden"
        style={{
          background: NOKIA_LCD.lite,
          borderTop: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
          boxShadow: 'none',
          borderRadius: 0,
          fontFamily: NOKIA_LCD.font,
          color: NOKIA_LCD.ink,
        }}
        data-wx-nokia-lcd-emoji=""
        data-wx-nokia-lcd-scope="1"
      >
        <NokiaLcdFontFaces />
        <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-2">
          <p style={nokiaLcdFontStyle({ fontWeight: 700, fontSize: 13 })}>表情</p>
          <p style={nokiaLcdMetaStyle({ fontVariantNumeric: 'tabular-nums' })}>
            {String(count).padStart(2, '0')}
          </p>
        </div>
        <div
          className="flex flex-col overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="w-full border-0 px-3 py-2 text-left"
                style={nokiaLcdFontStyle({
                  fontSize: 13,
                  fontWeight: on ? 700 : 400,
                  color: on ? NOKIA_LCD.lite : NOKIA_LCD.ink,
                  background: on ? NOKIA_LCD.ink : NOKIA_LCD.lite,
                  borderRadius: 0,
                  boxShadow: 'none',
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' }}
            className="px-2 pb-2 pt-1"
          >
            {showClassic ? (
              <div className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{`
                  [data-wx-nokia-lcd-emoji] [role="listitem"] {
                    border-radius: ${NOKIA_LCD.radius}px !important;
                    border: 1px solid ${NOKIA_LCD.ink} !important;
                    animation: wxNokiaLcdEmojiIn ${NOKIA_LCD.enterMs}ms linear both;
                  }
                  [data-wx-nokia-lcd-emoji] [role="listitem"] img {
                    image-rendering: pixelated;
                    width: 16px !important;
                    height: 16px !important;
                    object-fit: contain;
                  }
                  ${Array.from({ length: 48 }, (_, i) =>
                    `[data-wx-nokia-lcd-emoji] [role="list"] .grid > :nth-child(${i + 1}) { animation-delay: ${i * 30}ms; }`,
                  ).join('\n')}
                  @keyframes wxNokiaLcdEmojiIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                  }
                `}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: NOKIA_LCD.radius,
                        border: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
                        background: NOKIA_LCD.bg,
                        animation: `wxNokiaLcdEmojiIn ${NOKIA_LCD.enterMs}ms linear both`,
                        animationDelay: `${Math.min(idx, 24) * 30}ms`,
                        boxShadow: 'none',
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={nokiaLcdMetaStyle()}>
                暂无表情
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  if (magazine) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }}
        className="mt-1 overflow-hidden"
        style={{
          background: MAGAZINE.page,
          borderTop: `1px solid ${MAGAZINE.rule}`,
          boxShadow: 'none',
          borderRadius: 0,
          fontFamily: MAGAZINE.serif,
        }}
        data-wx-magazine-emoji=""
      >
        <div className="flex items-end justify-between gap-3 px-4 pb-2 pt-3">
          <p style={magazineBodyStyle({ fontSize: 15, fontStyle: 'italic' })}>Illustrations</p>
          <p style={magazineCaptionStyle()}>
            {showClassic ? 'EMOJI' : `${activeSticker?.items.length ?? 0} PCS`}
          </p>
        </div>
        <div
          className="flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="relative shrink-0 border-0 bg-transparent px-0 pb-1.5"
                style={magazineCaptionStyle({
                  color: on ? MAGAZINE.accent : MAGAZINE.muted,
                  textTransform: 'none',
                })}
              >
                {tab.label}
                {on ? (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-px"
                    style={{ background: MAGAZINE.accent }}
                    aria-hidden
                  />
                ) : null}
              </Pressable>
            )
          })}
        </div>
        <div className="h-px w-full" style={{ background: MAGAZINE.rule }} aria-hidden />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }}
            className="px-4 py-4"
          >
            {showClassic ? (
              <div className="[&_*]:!rounded-none [&_button]:!border-0 [&_button]:!bg-transparent">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} />
              </div>
            ) : activeSticker ? (
              <div
                className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{ boxShadow: 'none' }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={magazineCaptionStyle()}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }

  return (
    <div className="mt-2 rounded-[12px] border border-[#eee] bg-white p-2 shadow-sm">
      <div className="mb-2 flex shrink-0 gap-2 overflow-x-auto">
        <Pressable
          type="button"
          onClick={() => setActiveTabId(CLASSIC_TAB_ID)}
          className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] ${showClassic ? 'border-black bg-black text-white' : 'border-[#eee] bg-white text-gray-700'}`}
        >
          经典表情
        </Pressable>
        {stickerGroups.map((g) => (
          <Pressable
            key={g.id}
            type="button"
            onClick={() => setActiveTabId(g.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] ${activeTabId === g.id ? 'border-black bg-black text-white' : 'border-[#eee] bg-white text-gray-700'}`}
          >
            {g.name}
          </Pressable>
        ))}
      </div>

      {showClassic ? (
        <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} />
      ) : activeSticker ? (
        <div
          className="max-h-[min(42vh,288px)] overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
          role="list"
          aria-label="表情包列表"
        >
          <div className="grid grid-cols-4 gap-2 pb-1">
            {activeSticker.items.map((item) => (
              <Pressable
                key={item.id}
                type="button"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => onPickSticker({ url: item.url, description: item.description })}
                className="overflow-hidden rounded-[10px] border border-[#eee] bg-[#fafafa]"
                role="listitem"
              >
                <div className="aspect-square">
                  <img src={item.url} alt="" className="h-full w-full object-contain" draggable={false} />
                </div>
              </Pressable>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-3 py-3 text-center text-[12px] text-gray-500">
          还没有表情包。请先去「我-表情」创建分组并上传表情。
        </div>
      )}
    </div>
  )
}
