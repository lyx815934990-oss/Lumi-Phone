import { memo } from 'react'

import { WeChatAvatarChromeWrap } from '../WeChatAvatarChromeWrap'
import { WECHAT_CLASSIC_AVATAR_SIZE_PX } from '../wechatBubbleWechatUi'
import '../chatRoomMotion.css'

export type TypingIndicatorBubbleProps = {
  /** 对方头像 URL；空则灰色占位 */
  avatarUrl?: string
  /** 是否显示头像列 */
  showAvatar?: boolean
  avatarRadiusPx?: number
  /** 头像边长；缺省时微信主题 42，其它 40 */
  avatarSizePx?: number
  /**
   * 气泡尾巴风格。微信主题头像无描边、边长 42（与文字气泡一致）。
   */
  bubbleTailStyle?: 'wechat' | 'imessage' | 'telegram' | 'talkmaker' | 'line' | string
}

/**
 * 底部「对方正在输入」指示：按主题自由布局（不强制顶栏）。
 * 三个点等动效用纯 CSS，零 JS 帧循环。
 */
function TypingIndicatorBubbleInner({
  avatarUrl,
  showAvatar = true,
  avatarRadiusPx = 6,
  avatarSizePx,
  bubbleTailStyle = 'wechat',
}: TypingIndicatorBubbleProps) {
  const src = avatarUrl?.trim()
  const tail = String(bubbleTailStyle || 'wechat')
  const isWechat = tail === 'wechat'
  const isReceipt = tail === 'receipt'
  const isPixel = tail === 'pixel'
  const isMagazine = tail === 'magazine'
  const isSeoul = tail === 'seoul'
  const isOtome = tail === 'otome'
  const isY2kJelly = tail === 'y2k-jelly'
  const isPopComic = tail === 'pop-comic'
  const isDessertMenu = tail === 'dessert-menu'
  const isSakuraStory = tail === 'sakura-story'
  const isSummerPool = tail === 'summer-pool'
  const isMorandiFog = tail === 'morandi-fog'
  const isVapor = tail === 'vapor'
  const isNokiaLcd = tail === 'nokia-lcd'
  const isWinXp = tail === 'win-xp'
  const isQq2008 = tail === 'qq-2008'
  const isTalkmaker = tail === 'talkmaker'
  const isLine = tail === 'line'
  const isTelegram = tail === 'telegram'
  const isImessage = tail === 'imessage'

  const hideAvatar =
    isReceipt ||
    isPixel ||
    isMagazine ||
    isSeoul ||
    isVapor ||
    isNokiaLcd ||
    isQq2008 ||
    isImessage ||
    !showAvatar

  const avatarPx = avatarSizePx ?? (isWechat ? WECHAT_CLASSIC_AVATAR_SIZE_PX : 48)
  const avatarBorder = isWechat
    ? 'none'
    : '1px solid color-mix(in oklab, var(--wx-border) 70%, transparent)'
  const avatarStyle = {
    width: avatarPx,
    height: avatarPx,
    borderRadius: `${avatarRadiusPx}px`,
    border: avatarBorder,
    boxSizing: 'border-box' as const,
  }

  const aria =
    isReceipt
      ? 'PRINTING...'
      : isPixel
        ? 'WAIT… 对方正在输入'
        : isMagazine
          ? '撰写中'
          : isPopComic
            ? '对方正在输入…'
            : isDessertMenu || isSakuraStory
              ? '正在输入…'
            : isVapor
              ? 'TYPING…'
              : isNokiaLcd
                ? '对方正在输入'
                : isWinXp
                  ? '对方正在输入…'
                  : isQq2008
                    ? '对方正在输入…'
                    : isSeoul
                      ? 'typing…'
                      : '对方正在输入'

  return (
    <div
      className="mt-4 flex w-full max-w-full shrink-0 justify-start overflow-x-hidden"
      aria-live="polite"
      aria-label={aria}
    >
      <div
        className={`mr-auto flex max-w-full flex-row items-end gap-[12px] ${
          hideAvatar ? 'px-3' : 'ml-[24px]'
        }`}
      >
        {!hideAvatar ? (
          <WeChatAvatarChromeWrap side="other" sizePx={avatarPx}>
            {src ? (
              <img
                src={src}
                alt=""
                width={avatarPx}
                height={avatarPx}
                className="shrink-0 object-cover"
                style={avatarStyle}
                aria-hidden
              />
            ) : (
              <div
                className="shrink-0"
                style={{
                  ...avatarStyle,
                  background: 'rgba(0,0,0,0.06)',
                }}
                aria-hidden
              />
            )}
          </WeChatAvatarChromeWrap>
        ) : null}

        {isPixel ? (
          <div
            className="w-full max-w-[240px]"
            style={{
              fontFamily:
                '"Zpix", "Fusion Pixel", "Fusion Pixel 12px Proportional Simplified Chinese", ui-monospace, monospace',
              WebkitFontSmoothing: 'none',
              imageRendering: 'pixelated',
            }}
            aria-hidden
          >
            <div
              className="relative"
              style={{
                background: '#1A2429',
                border: '2px solid #F5F7F6',
                boxShadow: '4px 4px 0 #0A1012',
              }}
            >
              <span
                className="absolute"
                style={{ top: -2, left: -2, width: 6, height: 6, background: '#F5F7F6' }}
              />
              <span
                className="absolute"
                style={{ top: -2, right: -2, width: 6, height: 6, background: '#F5F7F6' }}
              />
              <span
                className="absolute"
                style={{ bottom: -2, left: -2, width: 6, height: 6, background: '#F5F7F6' }}
              />
              <span
                className="absolute"
                style={{ bottom: -2, right: -2, width: 6, height: 6, background: '#F5F7F6' }}
              />
              <div className="flex items-center gap-2 px-3 py-2.5">
                <span
                  style={{
                    display: 'inline-block',
                    width: 10,
                    height: 14,
                    background: '#F2C14E',
                    animation: 'wxPixelCursorBlink 500ms steps(1) infinite',
                    flexShrink: 0,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p
                    style={{
                      margin: 0,
                      fontSize: 14,
                      lineHeight: '18px',
                      color: '#7FD1B9',
                      letterSpacing: 0,
                    }}
                  >
                    WAIT…
                  </p>
                  <p
                    style={{
                      margin: '2px 0 0',
                      fontSize: 12,
                      lineHeight: '16px',
                      color: '#F5F7F6',
                      letterSpacing: 0,
                    }}
                  >
                    对方正在输入
                    <span
                      style={{
                        display: 'inline-block',
                        marginLeft: 2,
                        animation: 'wxPixelDotsBlink 900ms steps(3) infinite',
                      }}
                    >
                      ...
                    </span>
                  </p>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: '#8FA3A8',
                    flexShrink: 0,
                    animation: 'wxPixelTextBlink 800ms steps(1) infinite',
                  }}
                >
                  ▶
                </span>
              </div>
              <div
                className="mx-3 mb-2.5 h-2 overflow-hidden"
                style={{ background: '#0A1012', border: '2px solid #F5F7F6' }}
              >
                <div
                  style={{
                    height: '100%',
                    width: '40%',
                    background: '#F2C14E',
                    animation: 'wxPixelLoadBar 1.2s steps(6) infinite',
                  }}
                />
              </div>
            </div>
            <style>{`
              @keyframes wxPixelCursorBlink {
                0%, 49% { opacity: 1; }
                50%, 100% { opacity: 0; }
              }
              @keyframes wxPixelDotsBlink {
                0% { opacity: 0.2; }
                100% { opacity: 1; }
              }
              @keyframes wxPixelTextBlink {
                0%, 49% { opacity: 1; }
                50%, 100% { opacity: 0.2; }
              }
              @keyframes wxPixelLoadBar {
                0% { width: 12%; }
                50% { width: 72%; }
                100% { width: 28%; }
              }
            `}</style>
          </div>
        ) : isReceipt ? (
          <div
            className="inline-flex items-center px-1 py-1"
            style={{
              minHeight: avatarPx,
              fontFamily:
                '"SF Mono", "JetBrains Mono", "Courier New", "PingFang SC", "Microsoft YaHei", monospace',
              fontSize: 12,
              letterSpacing: '0.12em',
              color: '#8C8C8C',
            }}
            aria-hidden
          >
            <span
              style={{
                display: 'inline-block',
                animation: 'wxReceiptPrintingBlink 700ms steps(1) infinite',
              }}
            >
              PRINTING...
            </span>
            <style>{`
              @keyframes wxReceiptPrintingBlink {
                0%, 49% { opacity: 1; }
                50%, 100% { opacity: 0.35; }
              }
            `}</style>
          </div>
        ) : isMagazine ? (
          <div
            className="flex w-full max-w-[280px] flex-col gap-1.5 px-1 py-1"
            style={{
              fontFamily: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif',
            }}
            aria-hidden
          >
            <div className="flex items-baseline gap-2">
              <span
                style={{
                  fontSize: 11,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: '#8C8C8C',
                }}
              >
                DRAFT
              </span>
              <span
                className="wx-magazine-typing-fade"
                style={{
                  fontSize: 15,
                  lineHeight: 1.8,
                  letterSpacing: '0.04em',
                  color: '#1C1916',
                  fontStyle: 'italic',
                }}
              >
                对方正在落笔…
              </span>
            </div>
            <div
              className="h-px w-full overflow-hidden"
              style={{ background: '#E5E5E0' }}
            >
              <div
                className="h-full"
                style={{
                  width: '42%',
                  background: '#C4553B',
                  animation: 'wxMagazineTypingRule 1.6s ease-in-out infinite',
                }}
              />
            </div>
            <style>{`
              @keyframes wxMagazineTypingFade {
                0%, 100% { opacity: 0.35; }
                50% { opacity: 1; }
              }
              .wx-magazine-typing-fade {
                animation: wxMagazineTypingFade 1.8s ease-in-out infinite;
              }
              @keyframes wxMagazineTypingRule {
                0% { transform: translateX(-40%); opacity: 0.4; }
                50% { transform: translateX(80%); opacity: 1; }
                100% { transform: translateX(160%); opacity: 0.3; }
              }
            `}</style>
          </div>
        ) : isSeoul ? (
          <div
            className="inline-flex items-center gap-3 px-1 py-2"
            style={{ minHeight: avatarPx }}
            aria-hidden
          >
            <span
              style={{
                fontSize: 10,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#A39E96',
                fontWeight: 300,
              }}
            >
              typing
            </span>
            <span className="inline-flex items-center gap-[4px]">
              <span className="wx-seoul-typing-dot" />
              <span className="wx-seoul-typing-dot" />
              <span className="wx-seoul-typing-dot" />
            </span>
            <style>{`
              @keyframes wxSeoulTypingDot {
                0%, 100% { opacity: 0.2; }
                40% { opacity: 1; }
              }
              .wx-seoul-typing-dot {
                width: 2px;
                height: 2px;
                border-radius: 999px;
                background: #D9D4CC;
                animation: wxSeoulTypingDot 1.2s ease-out infinite;
              }
              .wx-seoul-typing-dot:nth-child(2) { animation-delay: 0.15s; }
              .wx-seoul-typing-dot:nth-child(3) { animation-delay: 0.3s; }
            `}</style>
          </div>
        ) : isOtome ? (
          <div
            className="inline-flex items-center gap-[6px] rounded-[16px] border px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#FFFFFF',
              borderColor: '#F2DFE0',
              boxShadow: '0 2px 16px rgba(183,110,121,0.1)',
            }}
            aria-hidden
          >
            <span className="wx-otome-typing-dot" />
            <span className="wx-otome-typing-dot" />
            <span className="wx-otome-typing-dot" />
            <span
              style={{
                marginLeft: 4,
                fontSize: 11,
                letterSpacing: '0.08em',
                color: '#B76E79',
                opacity: 0.85,
              }}
            >
              输入中
            </span>
            <style>{`
              @keyframes wxOtomeTypingDot {
                0%, 80%, 100% { opacity: 0.35; transform: translateY(0) scale(0.92); }
                40% { opacity: 1; transform: translateY(-2px) scale(1); }
              }
              .wx-otome-typing-dot {
                width: 6px;
                height: 6px;
                border-radius: 999px;
                background: #B76E79;
                animation: wxOtomeTypingDot 1.2s ease-in-out infinite;
              }
              .wx-otome-typing-dot:nth-child(2) { animation-delay: 0.2s; }
              .wx-otome-typing-dot:nth-child(3) { animation-delay: 0.4s; }
            `}</style>
          </div>
        ) : isY2kJelly ? (
          <div
            className="inline-flex items-center gap-[7px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#FFFFFF',
              backgroundImage:
                'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 55%)',
              border: '1px solid #FF7EC8',
              borderRadius: 18,
              boxShadow: 'inset 0 -3px 6px rgba(255,126,200,0.18), 0 2px 12px rgba(108,184,255,0.16)',
            }}
            aria-hidden
          >
            <span className="wx-y2k-jelly-typing-bean h-2 w-2 rounded-full" style={{ background: '#FF7EC8' }} />
            <span className="wx-y2k-jelly-typing-bean h-2 w-2 rounded-full" style={{ background: '#6CB8FF' }} />
            <span className="wx-y2k-jelly-typing-bean h-2 w-2 rounded-full" style={{ background: '#FFE45C' }} />
            <style>{`
              @keyframes wxY2kJellyTypingBean {
                0%, 70%, 100% { transform: translateY(0) scale(1); }
                35% { transform: translateY(-5px) scale(1.12); }
              }
              .wx-y2k-jelly-typing-bean {
                animation: wxY2kJellyTypingBean 1.1s ease-in-out infinite;
              }
              .wx-y2k-jelly-typing-bean:nth-child(2) { animation-delay: 0.15s; }
              .wx-y2k-jelly-typing-bean:nth-child(3) { animation-delay: 0.3s; }
            `}</style>
          </div>
        ) : isPopComic ? (
          <div
            className="inline-flex items-center gap-[6px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#FFFFFF',
              border: '3px solid #111111',
              borderRadius: 4,
              boxShadow: '4px 4px 0 #111111',
              fontFamily: '"Impact", "Arial Black", "PingFang SC", "Microsoft YaHei", sans-serif',
            }}
            aria-hidden
          >
            <span className="wx-pop-comic-typing-ink" style={{ background: '#111111' }} />
            <span className="wx-pop-comic-typing-ink" style={{ background: '#E63946' }} />
            <span className="wx-pop-comic-typing-ink" style={{ background: '#2EC4F1' }} />
            <style>{`
              @keyframes wxPopComicTypingInk {
                0%, 80%, 100% { transform: scale(0.7); opacity: 0.35; }
                40% { transform: scale(1.25); opacity: 1; }
              }
              .wx-pop-comic-typing-ink {
                width: 8px;
                height: 8px;
                border-radius: 0;
                border: 2px solid #111111;
                animation: wxPopComicTypingInk 0.9s steps(2) infinite;
              }
              .wx-pop-comic-typing-ink:nth-child(2) { animation-delay: 0.15s; }
              .wx-pop-comic-typing-ink:nth-child(3) { animation-delay: 0.3s; }
            `}</style>
          </div>
        ) : isDessertMenu ? (
          <div
            className="inline-flex items-center gap-[7px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#FFFFFF',
              border: '1px solid rgba(90,58,46,0.2)',
              borderRadius: 14,
              boxShadow: '0 2px 0 rgba(90,58,46,0.1)',
            }}
            aria-hidden
          >
            <span className="wx-dessert-menu-cream-dot h-2 w-2 rounded-full" style={{ background: '#FFF5E6', border: '1px solid rgba(90,58,46,0.25)' }} />
            <span className="wx-dessert-menu-cream-dot h-2 w-2 rounded-full" style={{ background: '#F6A5B5', border: '1px solid rgba(90,58,46,0.2)' }} />
            <span className="wx-dessert-menu-cream-dot h-2 w-2 rounded-full" style={{ background: '#FFEBD0', border: '1px solid rgba(90,58,46,0.2)' }} />
            <style>{`
              @keyframes wxDessertMenuCreamBounce {
                0%, 80%, 100% { transform: translateY(0) scale(0.85); opacity: 0.4; }
                40% { transform: translateY(-5px) scale(1.08); opacity: 1; }
              }
              .wx-dessert-menu-cream-dot {
                animation: wxDessertMenuCreamBounce 1.05s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
              }
              .wx-dessert-menu-cream-dot:nth-child(2) { animation-delay: 0.12s; }
              .wx-dessert-menu-cream-dot:nth-child(3) { animation-delay: 0.24s; }
            `}</style>
          </div>
        ) : isSakuraStory ? (
          <div
            className="inline-flex items-center gap-[8px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: 'rgba(255,255,255,0.85)',
              border: '1px solid rgba(240,140,175,0.35)',
              borderRadius: 20,
              boxShadow: '0 4px 20px rgba(224,112,154,0.12)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
            aria-hidden
          >
            <span className="wx-sakura-story-typing-petal inline-block h-2.5 w-2.5" style={{ color: '#F5A3B8' }}>❀</span>
            <span className="wx-sakura-story-typing-petal inline-block h-2.5 w-2.5" style={{ color: '#E0709A' }}>❀</span>
            <span className="wx-sakura-story-typing-petal inline-block h-2.5 w-2.5" style={{ color: '#F08CAF' }}>❀</span>
            <style>{`
              @keyframes wxSakuraStoryTypingPetal {
                0%, 100% { transform: rotate(0deg) translateY(0); opacity: 0.45; }
                40% { transform: rotate(35deg) translateY(-3px); opacity: 1; }
              }
              .wx-sakura-story-typing-petal {
                font-size: 11px;
                line-height: 1;
                animation: wxSakuraStoryTypingPetal 1.2s ease-in-out infinite;
              }
              .wx-sakura-story-typing-petal:nth-child(2) { animation-delay: 0.15s; }
              .wx-sakura-story-typing-petal:nth-child(3) { animation-delay: 0.3s; }
            `}</style>
          </div>
        ) : isSummerPool ? (
          <div
            className="inline-flex items-end gap-[6px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: 'rgba(255,255,255,0.75)',
              border: '1px solid rgba(255,255,255,0.7)',
              borderRadius: 20,
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.55), 0 4px 18px rgba(29,167,224,0.18)',
              backdropFilter: 'blur(12px)',
            }}
            aria-hidden
          >
            <span
              className="wx-summer-pool-typing-bubble inline-block rounded-full"
              style={{ width: 7, height: 7, border: '1.5px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.35)' }}
            />
            <span
              className="wx-summer-pool-typing-bubble inline-block rounded-full"
              style={{ width: 8, height: 8, border: '1.5px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.35)' }}
            />
            <span
              className="wx-summer-pool-typing-bubble inline-block rounded-full"
              style={{ width: 9, height: 9, border: '1.5px solid rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.35)' }}
            />
            <style>{`
              @keyframes wxSummerPoolTypingBubble {
                0%, 70%, 100% { transform: translateY(0) scale(1); opacity: 0.45; }
                35% { transform: translateY(-7px) scale(1.15); opacity: 0.95; }
              }
              .wx-summer-pool-typing-bubble {
                animation: wxSummerPoolTypingBubble 1.2s ease-in-out infinite;
              }
              .wx-summer-pool-typing-bubble:nth-child(2) { animation-delay: 0.18s; }
              .wx-summer-pool-typing-bubble:nth-child(3) { animation-delay: 0.36s; }
            `}</style>
          </div>
        ) : isMorandiFog ? (
          <div
            className="inline-flex items-center gap-[6px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#E3DACD',
              border: 'none',
              borderRadius: 16,
              boxShadow: '0 2px 12px rgba(74,69,64,0.06)',
            }}
            aria-hidden
          >
            <span className="wx-morandi-fog-typing-dot inline-block rounded-full" style={{ width: 6, height: 6, background: '#9B948C' }} />
            <span className="wx-morandi-fog-typing-dot inline-block rounded-full" style={{ width: 6, height: 6, background: '#9B948C' }} />
            <span className="wx-morandi-fog-typing-dot inline-block rounded-full" style={{ width: 6, height: 6, background: '#9B948C' }} />
            <style>{`
              @keyframes wxMorandiFogTypingDot {
                0%, 100% { opacity: 0.35; }
                50% { opacity: 0.95; }
              }
              .wx-morandi-fog-typing-dot {
                animation: wxMorandiFogTypingDot 1.4s ease-in-out infinite;
              }
              .wx-morandi-fog-typing-dot:nth-child(2) { animation-delay: 0.18s; }
              .wx-morandi-fog-typing-dot:nth-child(3) { animation-delay: 0.36s; }
            `}</style>
          </div>
        ) : isVapor ? (
          <div
            className="inline-flex items-center gap-[8px] border px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#2A1548',
              borderColor: '#00F0FF',
              borderRadius: 4,
              boxShadow: '0 0 12px rgba(0,240,255,0.4)',
              fontFamily: 'ui-monospace, "SF Mono", Consolas, monospace',
            }}
            aria-hidden
          >
            <span className="wx-vapor-typing-dot" />
            <span className="wx-vapor-typing-dot" />
            <span className="wx-vapor-typing-dot" />
            <span
              style={{
                marginLeft: 2,
                fontSize: 10,
                letterSpacing: '0.14em',
                color: '#FF6EC7',
                textShadow: '0 0 8px rgba(255,110,199,0.7)',
              }}
            >
              TYPING_
            </span>
            <style>{`
              @keyframes wxVaporTypingDot {
                0%, 70%, 100% { opacity: 0.25; box-shadow: none; }
                35% { opacity: 1; box-shadow: 0 0 10px currentColor; }
              }
              .wx-vapor-typing-dot {
                width: 6px;
                height: 6px;
                border-radius: 1px;
                background: #00F0FF;
                color: #00F0FF;
                animation: wxVaporTypingDot 1.1s linear infinite;
              }
              .wx-vapor-typing-dot:nth-child(2) {
                animation-delay: 0.2s;
                background: #FF6EC7;
                color: #FF6EC7;
              }
              .wx-vapor-typing-dot:nth-child(3) { animation-delay: 0.4s; }
            `}</style>
          </div>
        ) : isNokiaLcd ? (
          <div
            className="inline-flex items-center px-2 py-1.5"
            style={{
              minHeight: avatarPx,
              background: '#C5D18A',
              border: '2px solid #2E3A1F',
              borderRadius: 2,
              boxShadow: 'none',
              fontFamily: '"Courier New", "PingFang SC", "Microsoft YaHei", monospace',
              fontSize: 14,
              lineHeight: 1.6,
              color: '#2E3A1F',
              fontWeight: 700,
            }}
            aria-hidden
          >
            对方正在输入
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 14,
                marginLeft: 2,
                background: '#2E3A1F',
                verticalAlign: 'text-bottom',
                animation: 'wxNokiaLcdTypingCaret 500ms steps(1) infinite',
              }}
            />
            <style>{`
              @keyframes wxNokiaLcdTypingCaret {
                0%, 49% { opacity: 1; }
                50%, 100% { opacity: 0; }
              }
            `}</style>
          </div>
        ) : isWinXp ? (
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5"
            style={{
              minHeight: avatarPx,
              background: '#D6E6FA',
              borderStyle: 'solid',
              borderWidth: 1,
              borderTopColor: '#FFFFFF',
              borderLeftColor: '#FFFFFF',
              borderRightColor: '#716F64',
              borderBottomColor: '#716F64',
              borderRadius: 3,
              boxShadow: 'inset -1px -1px 0 #ACA899, inset 1px 1px 0 #F5F4EA',
              fontFamily: 'Tahoma, "MS Sans Serif", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
              fontSize: 12,
              color: '#000000',
              fontWeight: 700,
            }}
            aria-hidden
          >
            <span className="wx-win-xp-typing-dot" />
            <span className="wx-win-xp-typing-dot" />
            <span className="wx-win-xp-typing-dot" />
            <span style={{ marginLeft: 4, fontSize: 11, color: '#5A574A' }}>正在输入…</span>
            <style>{`
              @keyframes wxWinXpTypingDot {
                0%, 70%, 100% { opacity: 0.3; }
                35% { opacity: 1; }
              }
              .wx-win-xp-typing-dot {
                width: 6px;
                height: 6px;
                border-radius: 1px;
                background: #316AC5;
                animation: wxWinXpTypingDot 1s ease-in-out infinite;
              }
              .wx-win-xp-typing-dot:nth-child(2) { animation-delay: 0.2s; }
              .wx-win-xp-typing-dot:nth-child(3) { animation-delay: 0.4s; }
            `}</style>
          </div>
        ) : isQq2008 ? (
          <div
            className="px-1 py-0.5"
            style={{
              fontFamily: 'Tahoma, SimSun, "Songti SC", "Microsoft YaHei", "PingFang SC", sans-serif',
              fontSize: 12,
              color: '#808080',
            }}
            aria-hidden
          >
            <span style={{ fontWeight: 700, color: '#0066CC' }}>对方</span>
            <span> 正在输入</span>
            <span className="wx-qq-2008-typing-dots">…</span>
            <style>{`
              @keyframes wxQq2008TypingDots {
                0%, 20% { opacity: 0.2; }
                50% { opacity: 1; }
                100% { opacity: 0.2; }
              }
              .wx-qq-2008-typing-dots {
                display: inline-block;
                margin-left: 2px;
                animation: wxQq2008TypingDots 1.2s ease-in-out infinite;
              }
            `}</style>
          </div>
        ) : isTalkmaker ? (
          <div
            className="inline-flex items-center gap-[5px] rounded-[18px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#FFFFFF',
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
            }}
            aria-hidden
          >
            <span className="wx-talk-typing-dot" />
            <span className="wx-talk-typing-dot" />
            <span className="wx-talk-typing-dot" />
            <style>{`
              @keyframes wxTalkTypingDot {
                0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
                40% { transform: translateY(-3px); opacity: 1; }
              }
              .wx-talk-typing-dot {
                width: 7px;
                height: 7px;
                border-radius: 999px;
                background: #FEE500;
                border: 1px solid rgba(0,0,0,0.12);
                animation: wxTalkTypingDot 1.05s ease-in-out infinite;
              }
              .wx-talk-typing-dot:nth-child(2) { animation-delay: 0.15s; }
              .wx-talk-typing-dot:nth-child(3) { animation-delay: 0.3s; }
            `}</style>
          </div>
        ) : isLine ? (
          <div
            className="inline-flex items-center gap-[5px] rounded-[16px] bg-white px-3.5 py-2.5 shadow-sm"
            style={{ minHeight: avatarPx }}
            aria-hidden
          >
            <span className="wx-line-typing-dot" />
            <span className="wx-line-typing-dot" />
            <span className="wx-line-typing-dot" />
            <style>{`
              @keyframes wxLineTypingDot {
                0%, 80%, 100% { opacity: 0.35; transform: scale(0.85); }
                40% { opacity: 1; transform: scale(1); }
              }
              .wx-line-typing-dot {
                width: 6px;
                height: 6px;
                border-radius: 999px;
                background: #06C755;
                animation: wxLineTypingDot 1.1s ease-in-out infinite;
              }
              .wx-line-typing-dot:nth-child(2) { animation-delay: 0.18s; }
              .wx-line-typing-dot:nth-child(3) { animation-delay: 0.36s; }
            `}</style>
          </div>
        ) : isTelegram ? (
          <div
            className="inline-flex items-center gap-[5px] rounded-[16px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#FFFFFF',
              boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            }}
            aria-hidden
          >
            <span className="wx-tg-typing-dot" />
            <span className="wx-tg-typing-dot" />
            <span className="wx-tg-typing-dot" />
            <style>{`
              @keyframes wxTgTypingDot {
                0%, 80%, 100% { opacity: 0.3; }
                40% { opacity: 1; }
              }
              .wx-tg-typing-dot {
                width: 6px;
                height: 6px;
                border-radius: 999px;
                background: #3390EC;
                animation: wxTgTypingDot 1.15s ease-in-out infinite;
              }
              .wx-tg-typing-dot:nth-child(2) { animation-delay: 0.18s; }
              .wx-tg-typing-dot:nth-child(3) { animation-delay: 0.36s; }
            `}</style>
          </div>
        ) : isImessage ? (
          <div
            className="inline-flex items-center gap-[4px] rounded-[18px] px-3.5 py-2.5"
            style={{
              minHeight: avatarPx,
              background: '#E5E5EA',
            }}
            aria-hidden
          >
            <span className="wx-imsg-typing-dot" />
            <span className="wx-imsg-typing-dot" />
            <span className="wx-imsg-typing-dot" />
            <style>{`
              @keyframes wxImsgTypingDot {
                0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
                30% { transform: translateY(-3px); opacity: 1; }
              }
              .wx-imsg-typing-dot {
                width: 7px;
                height: 7px;
                border-radius: 999px;
                background: #8E8E93;
                animation: wxImsgTypingDot 1.2s ease-in-out infinite;
              }
              .wx-imsg-typing-dot:nth-child(2) { animation-delay: 0.15s; }
              .wx-imsg-typing-dot:nth-child(3) { animation-delay: 0.3s; }
            `}</style>
          </div>
        ) : (
          <div
            className="wx-chat-typing-bubble inline-flex items-center gap-[3px] rounded-lg bg-[#ededed] px-3 py-2"
            style={{ minHeight: avatarPx }}
            aria-hidden
          >
            <span className="wx-chat-typing-dot" />
            <span className="wx-chat-typing-dot" />
            <span className="wx-chat-typing-dot" />
          </div>
        )}
      </div>
    </div>
  )
}

export const TypingIndicatorBubble = memo(TypingIndicatorBubbleInner)
