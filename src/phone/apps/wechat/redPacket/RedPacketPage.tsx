import { ChevronLeft } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import type { Character } from '../newFriendsPersona/types'
import { personaDb } from '../newFriendsPersona/idb'
import {
  isPayLocaleZh,
  paymentAccentStyle,
  paymentAmountStyle,
  paymentCardStyle,
  paymentCtaStyle,
  paymentFooterBarStyle,
  paymentHeaderStyle,
  paymentMutedStyle,
  paymentPageShellStyle,
} from '../paymentChrome'
import { resolveDecorativeChatSkinVars } from '../resolveDecorativeChatSkinVars'
import {
  DessertMenuNumericKeyboard,
  DessertMenuPayPageShell,
} from '../dessertMenuPayUi'
import {
  DESSERT_MENU,
  dessertMenuSurface,
  isDessertMenuPresetActive,
} from '../wechatBubbleDessertMenuUi'

import { SummerPoolNumericKeyboard, SummerPoolPayPageShell, SummerPoolTransferClaimActions } from '../summerPoolPayUi'
import { MorandiFogNumericKeyboard, MorandiFogPayPageShell, MorandiFogTransferClaimActions } from '../morandiFogPayUi'
import { SakuraStoryNumericKeyboard, SakuraStoryPayPageShell, SakuraStoryTransferClaimActions } from '../sakuraStoryPayUi'
import {
  PureBlackNumericKeyboard,
  PureBlackPayPageShell,
  PureBlackTransferClaimActions,
} from '../pureBlackPayUi'
import {
  DiscordNumericKeyboard,
  DiscordPayPageShell,
  DiscordTransferClaimActions,
} from '../discordPayUi'
import { PopComicNumericKeyboard, PopComicPayPageShell, PopComicTransferClaimActions } from '../popComicPayUi'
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
import { WECHAT_LUMI_PEER_CHARACTER_ID } from '../wechatConversationKey'
import { useWalletMockStore } from '../wallet/walletMockStore'
import {
  Y2kJellyNumericKeyboard,
  Y2kJellyPayPageShell,
} from '../y2kJellyPayUi'
import { CustomNumericKeyboard } from './CustomNumericKeyboard'
import { maskRealName } from './maskRealName'
import { PasswordPaymentSheet } from './PasswordPaymentSheet'

const REMARK_PRESETS_ZH = ['恭喜发财', '大吉大利', '万事如意', '生日快乐', '谢谢老板'] as const
const REMARK_PRESETS_EN = ['Best Wishes', 'Happy New Year', 'Thank you', 'Congrats', 'For you'] as const
const MIN_RED_PACKET_YUAN = 0.01
const MAX_RED_PACKET_YUAN = 200

function applyAmountKey(prev: string, k: string): string {
  if (k === 'back') return prev.slice(0, -1)
  if (k === '.') {
    if (prev.includes('.')) return prev
    return prev === '' ? '0.' : `${prev}.`
  }
  if (!/^\d$/.test(k)) return prev
  const next = `${prev}${k}`
  if (!/^\d*\.?\d{0,2}$/.test(next)) return prev
  return next
}

function parseAmountYuan(s: string): number | null {
  const v = parseFloat(s)
  if (!Number.isFinite(v) || v < MIN_RED_PACKET_YUAN) return null
  if (v > MAX_RED_PACKET_YUAN) return null
  return Math.round(v * 100) / 100
}

export type WxChatTarget = { kind: 'lumi' } | { kind: 'persona'; characterId: string }

/**
 * 发红包独立页：跟随当前气泡主题，告别写死的默认白金页。
 */
export function RedPacketPage({
  chat,
  peerRemarkName,
  peerAvatarUrl,
  onBack,
  onPaidSend,
}: {
  chat: WxChatTarget
  peerRemarkName: string
  peerAvatarUrl?: string
  onBack: () => void
  onPaidSend: (payload: { packetId: string; amountYuan: number; remark: string }) => void | Promise<void>
}) {
  const { state } = useCustomization()
  const liveSkin = useMemo(
    () => resolveDecorativeChatSkinVars(state.wechatTheme),
    [state.wechatTheme],
  )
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

  const zh = isPayLocaleZh({ ...(state.wechatTheme.chatSkinOverrides ?? {}), ...liveSkin })
  const remarkPresets = zh ? REMARK_PRESETS_ZH : REMARK_PRESETS_EN
  const [character, setCharacter] = useState<Character | null>(null)
  const [amountStr, setAmountStr] = useState('')
  const [remark, setRemark] = useState<string>(() => (zh ? REMARK_PRESETS_ZH[0] : REMARK_PRESETS_EN[0]))
  const [remarkSheet, setRemarkSheet] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [pwdOpen, setPwdOpen] = useState(false)
  const { snapshot, verifyPaymentPassword } = useWalletMockStore()

  const characterId = chat.kind === 'persona' ? chat.characterId : WECHAT_LUMI_PEER_CHARACTER_ID

  useEffect(() => {
    setRemark(zh ? REMARK_PRESETS_ZH[0] : REMARK_PRESETS_EN[0])
  }, [zh])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const c = await personaDb.getCharacter(characterId)
        if (!cancelled) setCharacter(c ?? null)
      } catch {
        if (!cancelled) setCharacter(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [characterId])

  const legalName = useMemo(() => {
    if (chat.kind === 'lumi') return 'Lumi'
    return character?.name?.trim() || (zh ? '未设置' : 'Unset')
  }, [chat.kind, character?.name, zh])

  const masked = useMemo(() => maskRealName(legalName), [legalName])

  const onAmountKey = useCallback(
    (key: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back') => {
    setAmountStr((p) => applyAmountKey(p, key))
    },
    [],
  )

  const displayAmount = amountStr === '' ? '0.00' : amountStr
  const amountNumber = useMemo(() => {
    if (!amountStr.trim()) return null
    const v = parseFloat(amountStr)
    return Number.isFinite(v) ? v : null
  }, [amountStr])

  const startPay = useCallback(() => {
    const yuan = parseAmountYuan(amountStr)
    if (yuan == null) {
      setToast(
        zh
          ? `请输入有效金额（${MIN_RED_PACKET_YUAN.toFixed(2)} ~ ${MAX_RED_PACKET_YUAN.toFixed(2)}）`
          : `Enter ¥${MIN_RED_PACKET_YUAN.toFixed(2)}–${MAX_RED_PACKET_YUAN.toFixed(2)}`,
      )
      window.setTimeout(() => setToast(null), 2200)
      return
    }
    if (!snapshot.isPaymentPasswordSet) {
      setToast(zh ? '请先在钱包中设置支付密码' : 'Set a payment password in Wallet first')
      window.setTimeout(() => setToast(null), 2600)
      return
    }
    if (snapshot.balance < yuan) {
      setToast(zh ? '余额不足' : 'Insufficient balance')
      window.setTimeout(() => setToast(null), 2200)
      return
    }
    setPwdOpen(true)
  }, [amountStr, snapshot.balance, snapshot.isPaymentPasswordSet, zh])

  const handlePwdComplete = useCallback(
    async (pin: string) => {
      const yuan = parseAmountYuan(amountStr)
      if (yuan == null) return
      const ok = await verifyPaymentPassword(pin)
      if (!ok) {
        setToast(zh ? '支付密码错误' : 'Wrong payment password')
        window.setTimeout(() => setToast(null), 2200)
        return
      }
      setPwdOpen(false)
      const packetId = `wxrp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      try {
        await Promise.resolve(
          onPaidSend({
            packetId,
            amountYuan: yuan,
            remark: remark.trim() || remarkPresets[0],
          }),
        )
      } catch (e) {
        setToast(e instanceof Error ? e.message : zh ? '支付失败' : 'Payment failed')
        window.setTimeout(() => setToast(null), 2400)
      }
    },
    [amountStr, onPaidSend, remark, remarkPresets, verifyPaymentPassword, zh],
  )

  const remarkSheetUi = remarkSheet ? (
    <div
      className="fixed inset-0 z-[190] flex flex-col justify-end"
      style={{
        background: y2k ? 'rgba(75,58,94,0.35)' : dessert ? 'rgba(74,51,42,0.35)' : 'rgba(0,0,0,0.35)',
      }}
      onMouseDown={() => setRemarkSheet(false)}
    >
      <div
        className="rounded-t-[18px] px-4 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-4"
        style={
          y2k
            ? {
                ...y2kJellySurface(`linear-gradient(180deg, #FFF8FC 0%, ${Y2K_JELLY.bgTop} 100%)`, {
                  border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.pink} 40%, ${Y2K_JELLY.blue})`,
                  radius: 22,
                }),
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
                fontFamily: Y2K_JELLY.font,
              }
            : dessert
              ? {
                  ...dessertMenuSurface(DESSERT_MENU.bg, { radius: 22 }),
                  borderBottomLeftRadius: 0,
                  borderBottomRightRadius: 0,
                  fontFamily: DESSERT_MENU.font,
                }
              : paymentCardStyle()
        }
        onMouseDown={(e) => e.stopPropagation()}
      >
        <p
          className="text-center text-[15px] font-medium"
          style={
            y2k
              ? { color: Y2K_JELLY.ink }
              : dessert
                ? { color: DESSERT_MENU.ink }
                : paymentAmountStyle()
          }
        >
          {zh ? '选择祝福语' : 'Choose a note'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {remarkPresets.map((t) => (
            <Pressable
              key={t}
              type="button"
              onClick={() => {
                setRemark(t)
                setRemarkSheet(false)
              }}
              className="rounded-full border px-3 py-2 text-[13px] transition-transform active:scale-[0.98]"
              style={
                remark === t
                  ? y2k
                    ? {
                        background: `linear-gradient(135deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue})`,
                        color: Y2K_JELLY.white,
                        border: 'none',
                      }
                    : dessert
                      ? {
                          background: DESSERT_MENU.primary,
                          color: DESSERT_MENU.white,
                          border: 'none',
                        }
                      : paymentCtaStyle()
                  : y2k
                    ? {
                        background: Y2K_JELLY.white,
                        color: Y2K_JELLY.ink,
                        borderColor: `color-mix(in srgb, ${Y2K_JELLY.pink} 40%, ${Y2K_JELLY.blue})`,
                      }
                    : dessert
                      ? {
                          background: DESSERT_MENU.white,
                          color: DESSERT_MENU.ink,
                          borderColor: DESSERT_MENU.border,
                        }
                      : {
                          ...paymentCardStyle(),
                          borderColor: 'var(--wx-pay-card-border, #e5e5e5)',
                        }
              }
            >
              {t}
            </Pressable>
          ))}
        </div>
        <input
          className="mt-4 w-full rounded-xl border px-3 py-3 text-[15px] outline-none"
          style={
            y2k
              ? {
                  background: Y2K_JELLY.white,
                  color: Y2K_JELLY.ink,
                  borderColor: `color-mix(in srgb, ${Y2K_JELLY.pink} 35%, transparent)`,
                  fontFamily: Y2K_JELLY.font,
                }
              : dessert
                ? {
                    background: DESSERT_MENU.white,
                    color: DESSERT_MENU.ink,
                    borderColor: DESSERT_MENU.border,
                    fontFamily: DESSERT_MENU.font,
                  }
                : paymentCardStyle()
          }
          placeholder={zh ? '自定义祝福语' : 'Custom note'}
          maxLength={24}
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
        />
      </div>
    </div>
  ) : null

  const toastUi = toast ? (
    <div className="pointer-events-none fixed left-1/2 top-[max(80px,env(safe-area-inset-top,0px)+48px)] z-[220] max-w-[88vw] -translate-x-1/2 rounded-[10px] bg-neutral-900 px-4 py-2 text-center text-[13px] text-white">
      {toast}
    </div>
  ) : null

  if (y2k) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3, ease: Y2K_JELLY.springEase }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="red-packet-y2k"
      >
        <Y2kJellyPayPageShell title={zh ? '塞糖纸红包' : 'Candy Packet'} onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div
              className="flex items-center gap-3 px-4 py-4"
              style={y2kJellySurface(Y2K_JELLY.white, {
                border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.pink} 45%, ${Y2K_JELLY.blue})`,
                radius: 20,
              })}
            >
              {peerAvatarUrl?.trim() ? (
                <img
                  src={peerAvatarUrl.trim()}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-2xl object-cover"
                  style={{ boxShadow: `0 0 0 2px ${Y2K_JELLY.pink}, 0 0 0 4px ${Y2K_JELLY.blue}` }}
                />
              ) : (
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[18px]"
                  style={{ background: 'rgba(255,126,200,0.15)', color: Y2K_JELLY.pink }}
                >
                  🍬
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold" style={{ color: Y2K_JELLY.ink }}>
                  {peerRemarkName.trim() || (zh ? '对方' : 'Peer')}
                </p>
                <p className="mt-1 text-[13px]" style={{ color: Y2K_JELLY.muted }}>
                  {zh ? `实名（${masked}）` : `Real name (${masked})`}
                </p>
              </div>
            </div>

            <div className="mt-7 text-center">
              <p className="text-[12px] font-bold tracking-[0.16em]" style={{ color: Y2K_JELLY.muted }}>
                ✦ {zh ? '金额' : 'AMOUNT'} ✦
              </p>
              <div
                role="textbox"
                aria-readonly
                tabIndex={0}
                className="mt-3 flex items-baseline justify-center gap-1"
                onFocus={(e) => e.target.blur()}
              >
                <span className="text-[22px] font-bold" style={{ color: Y2K_JELLY.pink }}>
                  ¥
                </span>
                <span
                  className="text-[44px] font-bold tabular-nums tracking-tight"
                  style={{ color: Y2K_JELLY.ink, fontFamily: Y2K_JELLY.font }}
                >
                  {displayAmount}
                </span>
              </div>
              {amountNumber != null && amountNumber > MAX_RED_PACKET_YUAN ? (
                <p className="mt-2 text-[12px] font-medium text-red-500">
                  {zh
                    ? `超出上限：¥${MAX_RED_PACKET_YUAN.toFixed(2)}`
                    : `Over ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
                </p>
              ) : (
                <p className="mt-2 text-[12px]" style={{ color: Y2K_JELLY.muted }}>
                  {zh
                    ? `¥${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`
                    : `¥${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
                </p>
              )}
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-bold tracking-[0.14em]" style={{ color: Y2K_JELLY.muted }}>
                  {zh ? '祝福语' : 'REMARK'}
                </p>
                <Pressable
                  type="button"
                  onClick={() => setRemarkSheet(true)}
                  className="wx-y2k-jelly-press text-[12px] font-bold"
                  style={{ color: Y2K_JELLY.pink }}
                >
                  {zh ? '更换' : 'Change'}
                </Pressable>
              </div>
              <p className="mt-2 text-[16px] font-semibold" style={{ color: Y2K_JELLY.ink }}>
                {remark}
              </p>
            </div>
          </div>

          <div
            className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3"
            style={{
              borderTop: `1px solid color-mix(in srgb, ${Y2K_JELLY.pink} 28%, transparent)`,
              background: `linear-gradient(180deg, rgba(255,255,255,0.55) 0%, ${Y2K_JELLY.bgTop} 100%)`,
            }}
          >
            <div className="pb-3">
              <Y2kJellyNumericKeyboard variant="amount" shape="candy" onKey={onAmountKey} />
            </div>
            <Pressable
              type="button"
              onClick={startPay}
              className="wx-y2k-jelly-press flex h-12 w-full items-center justify-center rounded-full text-[16px] font-bold text-white"
              style={{
                background: `linear-gradient(135deg, ${Y2K_JELLY.pink} 0%, #C77DFF 100%)`,
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.5), 0 6px 18px rgba(255,126,200,0.35)',
              }}
            >
              {zh ? '拧紧糖纸发出去' : 'Seal & Send'}
            </Pressable>
          </div>
        </Y2kJellyPayPageShell>

        {remarkSheetUi}
        <PasswordPaymentSheet
          open={pwdOpen}
          amountYuan={parseAmountYuan(amountStr) ?? 0}
          onClose={() => setPwdOpen(false)}
          onComplete={handlePwdComplete}
        />
        {toastUi}
      </motion.div>
    )
  }


  
  const themedShell = pool
    ? { Shell: SummerPoolPayPageShell, Kb: SummerPoolNumericKeyboard, shapeRp: 'ring' as const, shapeTf: 'droplet' as const, accent: SUMMER_POOL.primary, muted: SUMMER_POOL.muted, ink: SUMMER_POOL.ink, font: SUMMER_POOL.font, surface: (bg?: string) => summerPoolGlassSurface(bg ?? SUMMER_POOL.glass, { radius: 20 }), enRp: 'POOL GIFT', enTf: 'BUOY PAY', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: SummerPoolTransferClaimActions }
    : morandi
      ? { Shell: MorandiFogPayPageShell, Kb: MorandiFogNumericKeyboard, shapeRp: 'soft' as const, shapeTf: 'flat' as const, accent: MORANDI_FOG.fogBlue, muted: MORANDI_FOG.muted, ink: MORANDI_FOG.ink, font: MORANDI_FOG.font, surface: (bg?: string) => morandiFogGlassSurface(bg ?? MORANDI_FOG.softWhite, { radius: 16 }), enRp: 'SOFT GIFT', enTf: 'FOG PAY', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: MorandiFogTransferClaimActions }
      : sakura
        ? { Shell: SakuraStoryPayPageShell, Kb: SakuraStoryNumericKeyboard, shapeRp: 'petal' as const, shapeTf: 'round' as const, accent: SAKURA_STORY.accent, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, font: SAKURA_STORY.font, surface: (bg?: string) => sakuraStorySurface(bg ?? SAKURA_STORY.glass, { radius: 20 }), enRp: 'SAKURA', enTf: 'TANZAKU', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: SakuraStoryTransferClaimActions }
        : pureBlack
        ? { Shell: PureBlackPayPageShell, Kb: PureBlackNumericKeyboard, shapeRp: 'round' as const, shapeTf: 'round' as const, accent: PURE_BLACK.white, muted: PURE_BLACK.muted, ink: PURE_BLACK.ink, font: PURE_BLACK.font, surface: (bg?: string) => pureBlackSurface(bg ?? PURE_BLACK.elevate, { radius: PURE_BLACK.radius }), enRp: 'GIFT', enTf: 'LEDGER', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: PureBlackTransferClaimActions }
        : discord
        ? { Shell: (p: any) => <DiscordPayPageShell {...p} night={discordNight} />, Kb: DiscordNumericKeyboard, shapeRp: 'gift' as const, shapeTf: 'boost' as const, accent: discordPal.blurple, muted: discordPal.muted, ink: discordPal.ink, font: discordPal.font, surface: (bg?: string) => discordSurface(bg ?? discordPal.surface, { radius: discordPal.radius }), enRp: 'NITRO GIFT', enTf: 'BOOST', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: DiscordTransferClaimActions }
        : pop
          ? { Shell: PopComicPayPageShell, Kb: PopComicNumericKeyboard, shapeRp: 'boom' as const, shapeTf: 'square' as const, accent: POP_COMIC.primary, muted: POP_COMIC.muted, ink: POP_COMIC.ink, font: POP_COMIC.font, surface: (bg?: string) => popComicHardSurface(bg ?? POP_COMIC.white, { radius: 4 }), enRp: 'POW GIFT', enTf: 'CASH!', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: PopComicTransferClaimActions }
          : null

  if (themedShell) {
    const th = themedShell
    const Shell = th.Shell
    const Kb = th.Kb as ComponentType<any>
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3 }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="red-packet-themed"
      >
        <Shell title={th.titleRp} enLabel={th.enRp} onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div className="flex items-center gap-3 px-4 py-4" style={th.surface()}>
              {peerAvatarUrl?.trim() ? (
                <img src={peerAvatarUrl.trim()} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px]" style={{ color: th.accent }}>🎁</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold" style={{ color: th.ink, fontFamily: th.font }}>{peerRemarkName.trim() || (zh ? '对方' : 'Peer')}</p>
                <p className="mt-1 text-[12px]" style={{ color: th.muted }}>{zh ? `实名 REAL NAME（${masked}）` : `Real name (${masked})`}</p>
              </div>
            </div>
            <div className="mt-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>AMOUNT</p>
              <div className="mt-3 flex items-baseline justify-center gap-1">
                <span className="text-[22px] font-bold" style={{ color: th.accent }}>¥</span>
                <span className="text-[56px] font-bold tabular-nums" style={{ color: th.ink }}>{displayAmount}</span>
              </div>
              <div className="mx-auto mt-3 h-px max-w-[240px]" style={{ background: th.muted, opacity: 0.35 }} />
              <p className="mt-2 text-center text-[13px]" style={{ color: th.muted }}>
                {zh ? `单个红包金额范围：¥${MIN_RED_PACKET_YUAN.toFixed(2)} - ¥${MAX_RED_PACKET_YUAN.toFixed(2)}` : `¥${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
              </p>
            </div>
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>REMARK</p>
                <Pressable type="button" onClick={() => setRemarkSheet(true)} className="text-[13px] font-semibold" style={{ color: th.accent }}>{zh ? '更换' : 'Change'}</Pressable>
              </div>
              <p className="mt-2 text-[17px] font-semibold" style={{ color: th.ink }}>{remark}</p>
            </div>
          </div>
          <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <div className="pb-3"><Kb variant="amount" shape={th.shapeRp as any} onKey={onAmountKey} /></div>
            <Pressable
              type="button"
              onClick={startPay}
              disabled={parseAmountYuan(amountStr) == null}
              className="flex h-[52px] w-full items-center justify-center rounded-full text-[16px] font-bold tracking-[0.2em] text-white disabled:opacity-40"
              style={{ background: th.accent, fontFamily: th.font }}
            >
              SEND
            </Pressable>
          </div>
        </Shell>
        {remarkSheetUi}
        <PasswordPaymentSheet open={pwdOpen} amountYuan={parseAmountYuan(amountStr) ?? 0} onClose={() => setPwdOpen(false)} onComplete={handlePwdComplete} />
        {toastUi}
      </motion.div>
    )
  }

  if (dessert) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3, ease: DESSERT_MENU.springEase }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="red-packet-dessert"
      >
        <DessertMenuPayPageShell title={zh ? '发红包' : 'Send Gift'} enLabel="GIFT BOX" onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div
              className="relative flex items-center gap-3 overflow-hidden px-4 py-4"
              style={dessertMenuSurface(
                `linear-gradient(160deg, #FFD4DC 0%, ${DESSERT_MENU.selfBubble} 55%, #F08A9A 100%)`,
                { radius: 16 },
              )}
            >
              <span
                className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 text-[18px]"
                aria-hidden
              >
                🎀
              </span>
              {peerAvatarUrl?.trim() ? (
                <img
                  src={peerAvatarUrl.trim()}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                  style={{ border: `1px solid ${DESSERT_MENU.border}`, boxShadow: DESSERT_MENU.shadow }}
                />
              ) : (
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px]"
                  style={{ background: DESSERT_MENU.white, color: DESSERT_MENU.primary }}
                >
                  🧁
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold" style={{ color: DESSERT_MENU.ink }}>
                  {peerRemarkName.trim() || (zh ? '对方' : 'Peer')}
                </p>
                <p className="mt-1 text-[12px]" style={{ color: DESSERT_MENU.muted }}>
                  {zh ? `实名 REAL NAME（${masked}）` : `Real name (${masked})`}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <p
                className="text-[11px] font-medium uppercase tracking-[0.28em]"
                style={{ color: DESSERT_MENU.muted }}
              >
                AMOUNT
              </p>
              <div
                role="textbox"
                aria-readonly
                tabIndex={0}
                className="mt-3 flex items-baseline justify-center gap-1"
                onFocus={(e) => e.target.blur()}
              >
                <span className="text-[22px] font-bold" style={{ color: DESSERT_MENU.primary }}>
                  ¥
                </span>
                <span
                  className="text-[56px] font-bold tabular-nums tracking-tight"
                  style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}
                >
                  {displayAmount}
                </span>
              </div>
              <div className="mx-auto mt-3 h-px max-w-[240px]" style={{ background: DESSERT_MENU.border }} />
              {amountNumber != null && amountNumber > MAX_RED_PACKET_YUAN ? (
                <p className="mt-2 text-center text-[12px] font-medium text-red-500">
                  {zh
                    ? `超出上限：¥${MAX_RED_PACKET_YUAN.toFixed(2)}`
                    : `Over ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
                </p>
              ) : (
                <p className="mt-2 text-center text-[13px]" style={{ color: DESSERT_MENU.muted }}>
                  {zh
                    ? `单个红包金额范围：¥${MIN_RED_PACKET_YUAN.toFixed(2)} - ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`
                    : `¥${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
                </p>
              )}
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: DESSERT_MENU.muted }}
                >
                  REMARK
                </p>
                <Pressable
                  type="button"
                  onClick={() => setRemarkSheet(true)}
                  className="wx-dessert-menu-press text-[13px] font-semibold"
                  style={{ color: DESSERT_MENU.primary }}
                >
                  {zh ? '更换' : 'Change'}
                </Pressable>
              </div>
              <p className="mt-2 text-[17px] font-semibold" style={{ color: DESSERT_MENU.ink }}>
                {remark}
              </p>
            </div>
          </div>

          <div
            className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3"
            style={{
              borderTop: `1px solid ${DESSERT_MENU.border}`,
              background: DESSERT_MENU.headerBg,
            }}
          >
            <div className="pb-3">
              <DessertMenuNumericKeyboard variant="amount" shape="menu" onKey={onAmountKey} />
            </div>
            <Pressable
              type="button"
              onClick={startPay}
              disabled={parseAmountYuan(amountStr) == null}
              className="wx-dessert-menu-press flex h-[52px] w-full items-center justify-center rounded-full text-[16px] font-bold tracking-[0.2em] text-white disabled:opacity-40"
              style={{
                background: DESSERT_MENU.primary,
                boxShadow: DESSERT_MENU.shadowSoft,
                fontFamily: DESSERT_MENU.font,
              }}
            >
              SEND
            </Pressable>
          </div>
        </DessertMenuPayPageShell>

        {remarkSheetUi}
        <PasswordPaymentSheet
          open={pwdOpen}
          amountYuan={parseAmountYuan(amountStr) ?? 0}
          onClose={() => setPwdOpen(false)}
          onComplete={handlePwdComplete}
        />
        {toastUi}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="flex h-full min-h-0 flex-col"
      data-wx-pay-page="red-packet"
      style={paymentPageShellStyle()}
    >
      <header
        className="flex shrink-0 items-center gap-2 border-b px-1 py-1"
        style={{
          ...paymentHeaderStyle(),
          paddingTop: 'max(6px, env(safe-area-inset-top, 0px))',
        }}
      >
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="flex h-11 w-11 items-center justify-center active:scale-[0.98]"
        >
          <ChevronLeft className="size-6" strokeWidth={1.5} style={paymentAmountStyle()} />
        </Pressable>
        <div className="min-w-0 flex-1 pr-2 text-center">
          <div className="truncate text-[16px] font-semibold" style={paymentAmountStyle()}>
            {zh ? '发红包' : 'Red Packet'}
          </div>
        </div>
        <div className="w-11 shrink-0" aria-hidden />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-6">
        <div className="flex items-center gap-3 rounded-2xl border px-4 py-4" style={paymentCardStyle()}>
          {peerAvatarUrl?.trim() ? (
            <img
              src={peerAvatarUrl.trim()}
              alt=""
              className="h-14 w-14 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[16px]"
              style={{
                background: 'color-mix(in srgb, var(--wx-pay-muted, #999) 18%, transparent)',
                color: 'var(--wx-pay-muted, #aaa)',
              }}
            >
              ?
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-semibold" style={paymentAmountStyle()}>
              {peerRemarkName.trim() || (zh ? '对方' : 'Peer')}
            </p>
            <p className="mt-1 text-[13px]" style={paymentMutedStyle()}>
              {zh ? `实名（${masked}）` : `Real name (${masked})`}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <p className="text-[11px] font-medium tracking-[0.18em]" style={paymentMutedStyle()}>
            {zh ? '金额' : 'AMOUNT'}
          </p>
          <div
            role="textbox"
            aria-readonly
            tabIndex={0}
            className="mt-2 flex items-baseline justify-center gap-1 border-b pb-3"
            style={{
              touchAction: 'manipulation',
              borderColor: 'var(--wx-pay-card-border, #e5e5e5)',
            }}
            onFocus={(e) => e.target.blur()}
          >
            <span className="text-[22px] font-medium" style={paymentAccentStyle()}>
              ¥
            </span>
            <span className="text-[40px] tabular-nums tracking-tight" style={paymentAmountStyle()}>
              {displayAmount}
            </span>
          </div>
          {amountNumber != null && amountNumber > MAX_RED_PACKET_YUAN ? (
            <p className="mt-2 text-center text-[12px] font-medium text-red-600">
              {zh
                ? `超出单个红包上限：¥${MAX_RED_PACKET_YUAN.toFixed(2)}`
                : `Over limit ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
            </p>
          ) : (
            <p className="mt-2 text-center text-[12px]" style={paymentMutedStyle()}>
              {zh
                ? `单个红包：¥${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`
                : `¥${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥${MAX_RED_PACKET_YUAN.toFixed(2)}`}
            </p>
          )}
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium tracking-[0.18em]" style={paymentMutedStyle()}>
              {zh ? '祝福语' : 'REMARK'}
            </p>
            <Pressable
              type="button"
              onClick={() => setRemarkSheet(true)}
              className="text-[12px] active:scale-[0.98]"
              style={paymentAccentStyle()}
            >
              {zh ? '更换' : 'Change'}
            </Pressable>
          </div>
          <p className="mt-2 text-[16px]" style={paymentAmountStyle()}>
            {remark}
          </p>
        </div>
      </div>

      <div
        className="shrink-0 border-t px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3"
        style={paymentFooterBarStyle()}
      >
        <CustomNumericKeyboard variant="amount" onKey={onAmountKey} className="pb-3" tone="theme" />
        <Pressable
          type="button"
          onClick={startPay}
          className="flex h-12 w-full items-center justify-center rounded-[12px] text-[16px] font-medium transition-transform active:scale-[0.98]"
          style={paymentCtaStyle()}
        >
          {zh ? '塞钱进红包' : 'Send'}
        </Pressable>
      </div>

      {remarkSheetUi}
      <PasswordPaymentSheet
        open={pwdOpen}
        amountYuan={parseAmountYuan(amountStr) ?? 0}
        onClose={() => setPwdOpen(false)}
        onComplete={handlePwdComplete}
      />
      {toastUi}
    </motion.div>
  )
}
