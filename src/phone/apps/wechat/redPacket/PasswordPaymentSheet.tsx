import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import {
  paymentAccentStyle,
  paymentCardStyle,
  paymentMutedStyle,
} from '../paymentChrome'
import {
  DessertMenuNumericKeyboard,
  DessertMenuPinDots,
} from '../dessertMenuPayUi'
import {
  DESSERT_MENU,
  dessertMenuSurface,
  isDessertMenuPresetActive,
} from '../wechatBubbleDessertMenuUi'

import { SummerPoolNumericKeyboard, SummerPoolPinDots } from '../summerPoolPayUi'
import { MorandiFogNumericKeyboard, MorandiFogPinDots } from '../morandiFogPayUi'
import { SakuraStoryNumericKeyboard, SakuraStoryPinDots } from '../sakuraStoryPayUi'
import { PureBlackNumericKeyboard, PureBlackPinDots } from '../pureBlackPayUi'
import { DiscordNumericKeyboard, DiscordPinDots } from '../discordPayUi'
import { PopComicNumericKeyboard, PopComicPinDots } from '../popComicPayUi'
import { SUMMER_POOL, summerPoolGlassSurface, isSummerPoolPresetActive } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, morandiFogGlassSurface, isMorandiFogPresetActive } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, sakuraStorySurface, isSakuraStoryPresetActive } from '../wechatBubbleSakuraStoryUi'
import { PURE_BLACK, isPureBlackPresetActive, pureBlackSurface } from '../wechatBubblePureBlackUi'
import {
  discordSurface,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import { POP_COMIC, popComicHardSurface, isPopComicPresetActive } from '../wechatBubblePopComicUi'
import { isY2kJellyPresetActive, Y2K_JELLY, y2kJellySurface } from '../wechatBubbleY2kJellyUi'
import { Y2kJellyNumericKeyboard, Y2kJellyPinDots } from '../y2kJellyPayUi'
import { CustomNumericKeyboard } from './CustomNumericKeyboard'

/**
 * 6 位支付密码底部面板：展示应付金额、圆点进度、专用数字键盘。
 * 输满 6 位后触发 onComplete（由上层 Mock 扣款并关闭）。
 *
 * 注意：不要在 setState 的 updater 里调 onComplete / 写库。
 * React 18 开发模式下会双调 updater，会导致「一次支付、两条红包消息」。
 */
export function PasswordPaymentSheet({
  open,
  amountYuan,
  onClose,
  onComplete,
}: {
  open: boolean
  amountYuan: number
  onClose: () => void
  onComplete: (pin: string) => void | Promise<void>
}) {
  const { state } = useCustomization()
  const y2k = isY2kJellyPresetActive(state.wechatTheme)
  const dessert = !y2k && isDessertMenuPresetActive(state.wechatTheme)
  const pool = !y2k && !dessert && isSummerPoolPresetActive(state.wechatTheme)
  const morandi = !y2k && !dessert && !pool && isMorandiFogPresetActive(state.wechatTheme)
  const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlack = !y2k && !dessert && !pool && !morandi && !sakura && isPureBlackPresetActive(state.wechatTheme)
  const discord =
    !y2k && !dessert && !pool && !morandi && !sakura && !pureBlack && isDiscordPresetActive(state.wechatTheme)
  const discordNight = isDiscordNightMode(state.wechatTheme)
  const discordPal = resolveDiscordPalette(discordNight)
  const pop =
    !y2k &&
    !dessert &&
    !pool &&
    !morandi &&
    !sakura &&
    !pureBlack &&
    !discord &&
    isPopComicPresetActive(state.wechatTheme)

  const [pin, setPin] = useState('')
  const completeRef = useRef(onComplete)
  completeRef.current = onComplete
  /** 同一串 6 位密码只提交一次（防 StrictMode / 重复 effect） */
  const lastSubmittedPinRef = useRef<string | null>(null)

  useEffect(() => {
    if (!open) {
      setPin('')
      lastSubmittedPinRef.current = null
    }
  }, [open])

  const onKey = useCallback(
    (key: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back') => {
      if (key === 'back') {
        setPin((p) => p.slice(0, -1))
        return
      }
      if (key === '.') return
      setPin((p) => {
        if (p.length >= 6) return p
        return p + key
      })
    },
    [],
  )

  useLayoutEffect(() => {
    if (!open || pin.length !== 6) return
    if (lastSubmittedPinRef.current === pin) return
    lastSubmittedPinRef.current = pin
    void Promise.resolve(completeRef.current(pin)).finally(() => {
      setPin('')
    })
  }, [open, pin])

  const fmt = amountYuan.toFixed(2)
  const accent = 'var(--wx-pay-accent, var(--wx-special-claim-accent, #111))'

  if (y2k) {
    return (
      <AnimatePresence>
        {open ? (
          <motion.div
            key="pwd-sheet-y2k"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex flex-col justify-end"
            style={{ background: 'rgba(75,58,94,0.42)', backdropFilter: 'blur(10px)' }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.32, ease: Y2K_JELLY.springEase }}
              className="rounded-t-[28px] px-5 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-5"
              style={{
                ...y2kJellySurface(
                  `linear-gradient(180deg, #FFF8FC 0%, ${Y2K_JELLY.bgTop} 100%)`,
                  { border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.pink} 40%, ${Y2K_JELLY.blue})`, radius: 28 },
                ),
                fontFamily: Y2K_JELLY.font,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
              data-wx-y2k-jelly-scope="1"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="mb-1 text-center text-[12px] font-bold tracking-[0.16em]" style={{ color: Y2K_JELLY.muted }}>
                ✦ 糖豆密码 ✦
              </div>
              <div className="text-center text-[13px]" style={{ color: Y2K_JELLY.muted }}>
                支付金额
              </div>
              <div
                className="mt-2 text-center text-[34px] font-bold tabular-nums"
                style={{ color: Y2K_JELLY.ink }}
              >
                <span style={{ color: Y2K_JELLY.pink, fontSize: '0.55em' }}>¥</span>
                {fmt}
              </div>
              <Y2kJellyPinDots filled={pin.length} />
              <div className="mt-7">
                <Y2kJellyNumericKeyboard variant="pin" shape="candy" onKey={onKey} />
              </div>
              <Pressable
                type="button"
                onClick={onClose}
                className="wx-y2k-jelly-press mt-4 w-full py-3 text-center text-[14px] font-semibold"
                style={{ color: Y2K_JELLY.muted }}
              >
                取消
              </Pressable>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    )
  }


  const themedPin = pool
    ? { scope: 'summer-pool', surface: summerPoolGlassSurface(SUMMER_POOL.glass, { radius: 28 }), font: SUMMER_POOL.font, muted: SUMMER_POOL.muted, ink: SUMMER_POOL.ink, accent: SUMMER_POOL.primary, ease: SUMMER_POOL.springEase, Pin: SummerPoolPinDots, Kb: () => <SummerPoolNumericKeyboard variant="pin" shape="ring" onKey={onKey} />, amountColor: SUMMER_POOL.ink }
    : morandi
      ? { scope: 'morandi-fog', surface: morandiFogGlassSurface(MORANDI_FOG.panel, { radius: 28 }), font: MORANDI_FOG.font, muted: MORANDI_FOG.muted, ink: MORANDI_FOG.ink, accent: MORANDI_FOG.fogBlue, ease: MORANDI_FOG.springEase, Pin: MorandiFogPinDots, Kb: () => <MorandiFogNumericKeyboard variant="pin" shape="soft" onKey={onKey} />, amountColor: MORANDI_FOG.ink }
      : sakura
        ? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="petal" onKey={onKey} />, amountColor: SAKURA_STORY.ink }
        : pureBlack
        ? { scope: 'pure-black', surface: pureBlackSurface(PURE_BLACK.surface, { radius: 28 }), font: PURE_BLACK.font, muted: PURE_BLACK.muted, ink: PURE_BLACK.ink, accent: PURE_BLACK.white, ease: PURE_BLACK.springEase, Pin: PureBlackPinDots, Kb: () => <PureBlackNumericKeyboard variant="pin" onKey={onKey} />, amountColor: PURE_BLACK.white }
        : discord
        ? { scope: 'discord', surface: discordSurface(discordPal.surface, { radius: 12, border: discordPal.deep }), font: discordPal.font, muted: discordPal.muted, ink: discordPal.ink, accent: discordPal.blurple, ease: [0.2, 0, 0, 1] as [number, number, number, number], Pin: DiscordPinDots, Kb: () => <DiscordNumericKeyboard variant="pin" onKey={onKey} />, amountColor: discordPal.title }
        : pop
          ? { scope: 'pop-comic', surface: popComicHardSurface(POP_COMIC.white, { radius: 6 }), font: POP_COMIC.font, muted: POP_COMIC.muted, ink: POP_COMIC.ink, accent: POP_COMIC.primary, ease: [0.2, 0.9, 0.3, 1], Pin: PopComicPinDots, Kb: () => <PopComicNumericKeyboard variant="pin" shape="boom" onKey={onKey} />, amountColor: POP_COMIC.ink }
          : null

  if (themedPin) {
    const th = themedPin
    const Pin = th.Pin
    return (
      <AnimatePresence>
        {open ? (
          <motion.div
            key={'pwd-sheet-' + th.scope}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex flex-col justify-end"
            style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)' }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: th.ease as any }}
              className="rounded-t-[28px] px-5 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-5"
              style={{
                ...th.surface,
                fontFamily: th.font,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
              data-wx-summer-pool-scope={th.scope === 'summer-pool' ? '1' : undefined}
              data-wx-morandi-fog-scope={th.scope === 'morandi-fog' ? '1' : undefined}
              data-wx-sakura-story-scope={th.scope === 'sakura-story' ? '1' : undefined}
              data-wx-pure-black-scope={th.scope === 'pure-black' ? '1' : undefined}
              data-wx-discord-scope={th.scope === 'discord' ? '1' : undefined}
              data-wx-pop-comic-scope={th.scope === 'pop-comic' ? '1' : undefined}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="mb-1 text-center text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>
                SECURE PAY
              </div>
              <div className="text-center text-[15px]" style={{ color: th.muted }}>
                支付金额 · AMOUNT
              </div>
              <div className="mt-2 text-center text-[48px] font-bold tabular-nums leading-none" style={{ color: th.amountColor }}>
                <span style={{ color: th.accent, fontSize: '0.55em' }}>¥</span>
                {fmt}
              </div>
              <Pin filled={pin.length} />
              <div className="mt-7">{th.Kb()}</div>
              <Pressable type="button" onClick={onClose} className="mt-4 w-full py-3 text-center text-[14px] font-semibold" style={{ color: th.muted }}>
                取消
              </Pressable>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    )
  }

  if (dessert) {
    return (
      <AnimatePresence>
        {open ? (
          <motion.div
            key="pwd-sheet-dessert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex flex-col justify-end"
            style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)' }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: DESSERT_MENU.springEase }}
              className="rounded-t-[28px] px-5 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-5"
              style={{
                ...dessertMenuSurface(DESSERT_MENU.bg, { radius: 28 }),
                fontFamily: DESSERT_MENU.font,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
              data-wx-dessert-menu-scope="1"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div
                className="mb-1 text-center text-[11px] font-medium uppercase tracking-[0.28em]"
                style={{ color: DESSERT_MENU.muted }}
              >
                SECURE PAY
              </div>
              <div className="text-center text-[15px]" style={{ color: DESSERT_MENU.muted }}>
                支付金额 · AMOUNT
              </div>
              <div
                className="mt-2 text-center text-[48px] font-bold tabular-nums leading-none"
                style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}
              >
                <span style={{ color: DESSERT_MENU.primary, fontSize: '0.55em' }}>¥</span>
                {fmt}
              </div>
              <DessertMenuPinDots filled={pin.length} />
              <div className="mt-7">
                <DessertMenuNumericKeyboard variant="pin" shape="menu" onKey={onKey} />
              </div>
              <Pressable
                type="button"
                onClick={onClose}
                className="wx-dessert-menu-press mt-4 w-full py-3 text-center text-[14px] font-semibold"
                style={{ color: DESSERT_MENU.muted }}
              >
                取消
              </Pressable>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    )
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="pwd-sheet"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex flex-col justify-end bg-black/45"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-t-[20px] px-5 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-5"
            style={paymentCardStyle()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mb-1 text-center text-[11px] font-medium tracking-[0.14em]" style={paymentMutedStyle()}>
              安全支付
            </div>
            <div className="text-center text-[13px]" style={paymentMutedStyle()}>
              支付金额
            </div>
            <div className="mt-2 text-center text-[32px] tabular-nums" style={paymentAccentStyle()}>
              ¥{fmt}
            </div>
            <div className="mt-6 flex justify-center gap-3" aria-label="密码位数">
              {Array.from({ length: 6 }, (_, i) => (
                <span
                  key={i}
                  className="h-3 w-3 rounded-full border"
                  style={{
                    borderColor: accent,
                    backgroundColor: i < pin.length ? accent : 'transparent',
                    opacity: i < pin.length ? 0.95 : 0.35,
                  }}
                />
              ))}
            </div>
            <div className="mt-8">
              <CustomNumericKeyboard variant="pin" onKey={onKey} tone="theme" />
            </div>
            <Pressable
              type="button"
              onClick={onClose}
              className="mt-4 w-full py-3 text-center text-[14px] transition-transform active:scale-[0.98]"
              style={paymentMutedStyle()}
            >
              取消
            </Pressable>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
