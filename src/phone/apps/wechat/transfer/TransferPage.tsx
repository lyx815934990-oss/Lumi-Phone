import { ChevronLeft } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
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
import { personaDb } from '../newFriendsPersona/idb'
import { CustomNumericKeyboard } from '../redPacket/CustomNumericKeyboard'
import { maskRealName } from '../redPacket/maskRealName'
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
import { Y2kJellyNumericKeyboard, Y2kJellyPayPageShell } from '../y2kJellyPayUi'
import { useWalletMockStore } from '../wallet/walletMockStore'
import { TransferPasswordSheet } from './TransferPasswordSheet'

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
  if (!Number.isFinite(v) || v < 0.01) return null
  return Math.round(v * 100) / 100
}

/**
 * 转账发起页：颜色 / 文案跟随当前气泡主题（--wx-pay-*），不再写死 Lumi 白金皮。
 */
export function TransferPage({
  peerCharacterId,
  peerRemarkName,
  peerAvatarUrl,
  onBack,
  onPaidTransfer,
}: {
  peerCharacterId: string
  peerRemarkName: string
  peerAvatarUrl?: string
  onBack: () => void
  onPaidTransfer: (payload: { transferId: string; amountYuan: number; remark: string }) => void | Promise<void>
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
  const [character, setCharacter] = useState<{ name?: string } | null>(null)
  const [amountStr, setAmountStr] = useState('')
  const [remark, setRemark] = useState('')
  const [pwdOpen, setPwdOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const { snapshot, verifyPaymentPassword } = useWalletMockStore()

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const c = await personaDb.getCharacter(peerCharacterId)
        if (!cancelled) setCharacter(c ?? null)
      } catch {
        if (!cancelled) setCharacter(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [peerCharacterId])

  const legalName = character?.name?.trim() || '对方'
  const masked = useMemo(() => maskRealName(legalName), [legalName])

  const onAmountKey = useCallback((key: Parameters<typeof applyAmountKey>[1]) => {
    setAmountStr((p) => applyAmountKey(p, key))
  }, [])

  const displayAmount = amountStr === '' ? '0.00' : amountStr

  const startPay = useCallback(() => {
    const yuan = parseAmountYuan(amountStr)
    if (yuan == null) {
      setToast(zh ? '请输入有效金额（最低 ¥0.01）' : 'Enter at least ¥0.01')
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
      const transferId = `wxtr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      try {
        await Promise.resolve(
          onPaidTransfer({
            transferId,
            amountYuan: yuan,
            remark: remark.trim().slice(0, 40),
          }),
        )
      } catch (e) {
        setToast(e instanceof Error ? e.message : zh ? '支付失败' : 'Payment failed')
        window.setTimeout(() => setToast(null), 2400)
      }
    },
    [amountStr, onPaidTransfer, remark, verifyPaymentPassword, zh],
  )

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
        data-wx-pay-page="transfer-y2k"
      >
        <Y2kJellyPayPageShell title={zh ? '果冻贴纸转账' : 'Jelly Transfer'} onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div
              className="flex items-center justify-between px-4 py-3.5"
              style={y2kJellySurface(Y2K_JELLY.white, {
                border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.blue} 45%, ${Y2K_JELLY.pink})`,
                radius: 20,
              })}
            >
              <div className="flex min-w-0 items-center gap-3">
                {peerAvatarUrl?.trim() ? (
                  <img
                    src={peerAvatarUrl.trim()}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-2xl object-cover"
                    style={{ boxShadow: `0 0 0 2px ${Y2K_JELLY.blue}, 0 0 0 4px ${Y2K_JELLY.pink}` }}
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[14px]"
                    style={{ background: 'rgba(108,184,255,0.18)', color: Y2K_JELLY.blue }}
                  >
                    ✦
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold" style={{ color: Y2K_JELLY.ink }}>
                    {peerRemarkName.trim() || (zh ? '对方' : 'Peer')}
                  </p>
                  <p className="mt-0.5 text-[12px]" style={{ color: Y2K_JELLY.muted }}>
                    {masked}
                  </p>
                </div>
              </div>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.12em]"
                style={{
                  background: `linear-gradient(135deg, ${Y2K_JELLY.blue}, ${Y2K_JELLY.pink})`,
                  color: Y2K_JELLY.white,
                }}
              >
                STICKER
              </span>
            </div>

            <div
              className="mt-7 px-4 pb-6 pt-7"
              style={y2kJellySurface(
                `linear-gradient(160deg, #F5FBFF 0%, ${Y2K_JELLY.white} 55%, #FFF5FB 100%)`,
                {
                  border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.blue} 40%, ${Y2K_JELLY.pink})`,
                  radius: 24,
                },
              )}
            >
              <p
                className="text-center text-[12px] font-bold tracking-[0.16em]"
                style={{ color: Y2K_JELLY.muted }}
              >
                ✦ {zh ? '金额' : 'AMOUNT'} ✦
              </p>
              <div
                role="textbox"
                aria-readonly
                tabIndex={0}
                className="mt-4 flex items-baseline justify-center gap-1"
                onFocus={(e) => e.target.blur()}
              >
                <span className="text-[26px] font-bold tabular-nums" style={{ color: Y2K_JELLY.blue }}>
                  ¥
                </span>
                <span
                  className="text-[48px] font-bold tabular-nums tracking-tight"
                  style={{ color: Y2K_JELLY.ink, fontFamily: Y2K_JELLY.font }}
                >
                  {displayAmount}
                </span>
              </div>
              <p className="mt-3 text-center text-[12px]" style={{ color: Y2K_JELLY.muted }}>
                {zh ? '最低 ¥0.01 · 无单笔上限' : 'Min ¥0.01 · No cap'}
              </p>
            </div>

            <div
              className="mt-5 px-4 py-4"
              style={y2kJellySurface(Y2K_JELLY.white, {
                border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.pink} 30%, ${Y2K_JELLY.blue})`,
                radius: 18,
              })}
            >
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-bold tracking-[0.14em]" style={{ color: Y2K_JELLY.muted }}>
                  {zh ? '备注' : 'REMARK'}
                </p>
                <span className="text-[11px] tabular-nums" style={{ color: Y2K_JELLY.muted }}>
                  {remark.trim().length}/40
                </span>
              </div>
              <input
                className="mt-3 w-full rounded-xl border px-3 py-3 text-[15px] outline-none"
                style={{
                  background: 'rgba(255,255,255,0.85)',
                  color: Y2K_JELLY.ink,
                  borderColor: `color-mix(in srgb, ${Y2K_JELLY.blue} 35%, transparent)`,
                  fontFamily: Y2K_JELLY.font,
                }}
                placeholder={zh ? '备注说明（可选）' : 'Optional note'}
                value={remark}
                maxLength={40}
                onChange={(e) => setRemark(e.target.value)}
              />
            </div>
          </div>

          <div
            className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3"
            style={{
              borderTop: `1px solid color-mix(in srgb, ${Y2K_JELLY.blue} 28%, transparent)`,
              background: `linear-gradient(180deg, rgba(255,255,255,0.55) 0%, ${Y2K_JELLY.bgBottom} 100%)`,
            }}
          >
            <div className="pb-3">
              <Y2kJellyNumericKeyboard variant="amount" shape="jelly" onKey={onAmountKey} />
            </div>
            <Pressable
              type="button"
              onClick={startPay}
              className="wx-y2k-jelly-press flex h-12 w-full items-center justify-center rounded-[16px] text-[16px] font-bold text-white"
              style={{
                background: `linear-gradient(135deg, ${Y2K_JELLY.blue} 0%, ${Y2K_JELLY.pink} 100%)`,
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.5), 0 6px 18px rgba(108,184,255,0.35)',
              }}
            >
              {zh ? '贴上发出去' : 'Stick & Send'}
            </Pressable>
          </div>
        </Y2kJellyPayPageShell>

        <TransferPasswordSheet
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
    const canSend = parseAmountYuan(amountStr) != null
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3 }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="transfer-themed"
      >
        <Shell title={th.titleTf} enLabel={th.enTf} onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div className="flex items-center justify-between px-4 py-3.5" style={th.surface()}>
              <div className="flex min-w-0 items-center gap-3">
                {peerAvatarUrl?.trim() ? (
                  <img src={peerAvatarUrl.trim()} alt="" className="h-11 w-11 shrink-0 rounded-[12px] object-cover" />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ color: th.accent }}>¥</div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-bold" style={{ color: th.ink }}>{peerRemarkName.trim() || (zh ? '对方' : 'Peer')}</p>
                  <p className="mt-0.5 text-[12px]" style={{ color: th.muted }}>{masked}</p>
                </div>
              </div>
              <span className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>TRANSFER</span>
            </div>
            <div className="mt-6 px-4 pb-6 pt-6" style={th.surface()}>
              <p className="text-center text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>AMOUNT</p>
              <div className="mt-4 flex items-baseline justify-center gap-1">
                <span className="text-[26px] font-bold" style={{ color: th.accent }}>¥</span>
                <span className="text-[56px] font-bold tabular-nums" style={{ color: th.ink }}>{displayAmount}</span>
              </div>
              <p className="mt-3 text-center text-[13px]" style={{ color: th.muted }}>{zh ? '最低 ¥0.01 · 无单笔上限' : 'Min ¥0.01 · No cap'}</p>
            </div>
            <div className="mt-5 px-4 py-4" style={th.surface()}>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>REMARK</p>
                <span className="text-[11px] tabular-nums" style={{ color: th.muted }}>{remark.trim().length}/40</span>
              </div>
              <input
                className="mt-3 w-full rounded-[14px] border px-3 py-3 text-[15px] outline-none"
                style={{ background: 'transparent', color: th.ink, borderColor: 'rgba(0,0,0,0.08)', fontFamily: th.font }}
                placeholder={zh ? '备注说明（可选）' : 'Optional note'}
                value={remark}
                maxLength={40}
                onChange={(e) => setRemark(e.target.value)}
              />
            </div>
          </div>
          <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <div className="pb-3"><Kb variant="amount" shape={th.shapeTf as any} onKey={onAmountKey} /></div>
            <Pressable
              type="button"
              onClick={startPay}
              disabled={!canSend}
              className="flex h-[52px] w-full items-center justify-center text-[16px] font-bold text-white disabled:opacity-40"
              style={{ background: th.accent, fontFamily: th.font, borderRadius: pop ? 4 : 12 }}
            >
              {zh ? '转账' : 'Transfer'}
            </Pressable>
          </div>
        </Shell>
        <TransferPasswordSheet open={pwdOpen} amountYuan={parseAmountYuan(amountStr) ?? 0} onClose={() => setPwdOpen(false)} onComplete={handlePwdComplete} />
        {toastUi}
      </motion.div>
    )
  }

  if (dessert) {
    const canSend = parseAmountYuan(amountStr) != null
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3, ease: DESSERT_MENU.springEase }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="transfer-dessert"
      >
        <DessertMenuPayPageShell title={zh ? 'Lumi转账' : 'Lumi Transfer'} enLabel="REGISTER" onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div
              className="flex items-center justify-between px-4 py-3.5"
              style={dessertMenuSurface(DESSERT_MENU.white, { radius: 16 })}
            >
              <div className="flex min-w-0 items-center gap-3">
                {peerAvatarUrl?.trim() ? (
                  <img
                    src={peerAvatarUrl.trim()}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-[12px] object-cover"
                    style={{ border: `1px solid ${DESSERT_MENU.border}`, boxShadow: DESSERT_MENU.shadow }}
                  />
                ) : (
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-[14px]"
                    style={{ background: DESSERT_MENU.headerBg, color: DESSERT_MENU.primary }}
                  >
                    ¥
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-bold" style={{ color: DESSERT_MENU.ink }}>
                    {peerRemarkName.trim() || (zh ? '对方' : 'Peer')}
                  </p>
                  <p className="mt-0.5 text-[12px]" style={{ color: DESSERT_MENU.muted }}>
                    {masked}
                  </p>
                </div>
              </div>
              <span
                className="text-[11px] font-medium uppercase tracking-[0.28em]"
                style={{ color: DESSERT_MENU.muted }}
              >
                TRANSFER
              </span>
            </div>

            <div
              className="mt-6 px-4 pb-6 pt-6"
              style={{
                ...dessertMenuSurface(DESSERT_MENU.bg, { radius: 20 }),
                backgroundImage:
                  `linear-gradient(rgba(90,58,46,0.04) 1px, transparent 1px),` +
                  `linear-gradient(90deg, rgba(90,58,46,0.04) 1px, transparent 1px),` +
                  DESSERT_MENU.bg,
                backgroundSize: '12px 12px, 12px 12px, auto',
              }}
            >
              <p
                className="text-center text-[11px] font-medium uppercase tracking-[0.28em]"
                style={{ color: DESSERT_MENU.muted }}
              >
                AMOUNT
              </p>
              <div
                role="textbox"
                aria-readonly
                tabIndex={0}
                className="mt-4 flex items-baseline justify-center gap-1"
                onFocus={(e) => e.target.blur()}
              >
                <span className="text-[26px] font-bold tabular-nums" style={{ color: DESSERT_MENU.primary }}>
                  ¥
                </span>
                <span
                  className="text-[56px] font-bold tabular-nums tracking-tight"
                  style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}
                >
                  {displayAmount}
                </span>
              </div>
              <p className="mt-3 text-center text-[13px]" style={{ color: DESSERT_MENU.muted }}>
                {zh ? '最低 ¥0.01 · 无单笔上限' : 'Min ¥0.01 · No cap'}
              </p>
            </div>

            <div className="mt-5 px-4 py-4" style={dessertMenuSurface(DESSERT_MENU.white, { radius: 16 })}>
              <div className="flex items-center justify-between">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: DESSERT_MENU.muted }}
                >
                  REMARK
                </p>
                <span className="text-[11px] tabular-nums" style={{ color: DESSERT_MENU.muted }}>
                  {remark.trim().length}/40
                </span>
              </div>
              <input
                className="mt-3 w-full rounded-[14px] border px-3 py-3 text-[15px] outline-none"
                style={{
                  background: DESSERT_MENU.bg,
                  color: DESSERT_MENU.ink,
                  borderColor: DESSERT_MENU.border,
                  fontFamily: DESSERT_MENU.font,
                }}
                placeholder={zh ? '备注说明（可选）' : 'Optional note'}
                value={remark}
                maxLength={40}
                onChange={(e) => setRemark(e.target.value)}
              />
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
              <DessertMenuNumericKeyboard variant="amount" shape="register" onKey={onAmountKey} />
            </div>
            <Pressable
              type="button"
              onClick={startPay}
              disabled={!canSend}
              className="wx-dessert-menu-press flex h-[52px] w-full items-center justify-center rounded-[12px] text-[16px] font-bold text-white disabled:opacity-40"
              style={{
                background: DESSERT_MENU.primary,
                boxShadow: DESSERT_MENU.shadowSoft,
                fontFamily: DESSERT_MENU.font,
              }}
            >
              {zh ? '转账' : 'Transfer'}
            </Pressable>
          </div>
        </DessertMenuPayPageShell>

        <TransferPasswordSheet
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
      data-wx-pay-page="transfer"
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
            {zh ? '转账' : 'Transfer'}
          </div>
        </div>
        <div className="w-11 shrink-0" aria-hidden />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-6">
        <div
          className="flex items-center justify-between rounded-2xl border px-4 py-3.5"
          style={paymentCardStyle()}
        >
          <div className="flex min-w-0 items-center gap-3">
            {peerAvatarUrl?.trim() ? (
              <img
                src={peerAvatarUrl.trim()}
                alt=""
                className="h-11 w-11 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[14px]"
                style={{
                  background: 'color-mix(in srgb, var(--wx-pay-muted, #999) 18%, transparent)',
                  color: 'var(--wx-pay-muted, #aaa)',
                }}
              >
                ?
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold" style={paymentAmountStyle()}>
                {peerRemarkName.trim() || (zh ? '对方' : 'Peer')}
              </p>
              <p className="mt-0.5 text-[12px]" style={paymentMutedStyle()}>
                {masked}
              </p>
            </div>
          </div>
          <span
            className="text-[10px] font-medium tracking-[0.18em]"
            style={paymentMutedStyle()}
          >
            {zh ? '转账' : 'TRANSFER'}
          </span>
        </div>

        <div className="mt-8 rounded-[22px] border px-4 pb-6 pt-7" style={paymentCardStyle()}>
          <p
            className="text-center text-[11px] font-medium tracking-[0.18em]"
            style={paymentMutedStyle()}
          >
            {zh ? '金额' : 'AMOUNT'}
          </p>
          <div
            role="textbox"
            aria-readonly
            tabIndex={0}
            className="mt-4 flex items-baseline justify-center gap-1"
            onFocus={(e) => e.target.blur()}
          >
            <span className="text-[26px] font-medium tabular-nums" style={paymentAccentStyle()}>
              ¥
            </span>
            <span className="text-[46px] tabular-nums tracking-tight" style={paymentAmountStyle()}>
              {displayAmount}
            </span>
          </div>
          <p className="mt-3 text-center text-[12px]" style={paymentMutedStyle()}>
            {zh ? '最低 ¥0.01 · 无单笔上限' : 'Min ¥0.01 · No single-transfer cap'}
          </p>
        </div>

        <div className="mt-6 rounded-[18px] border px-4 py-4" style={paymentCardStyle()}>
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium tracking-[0.18em]" style={paymentMutedStyle()}>
              {zh ? '备注' : 'REMARK'}
            </p>
            <span className="text-[11px] tabular-nums" style={paymentMutedStyle()}>
              {remark.trim().length}/40
            </span>
          </div>
          <input
            className="mt-3 w-full rounded-xl border px-3 py-3 text-[15px] outline-none"
            style={{
              ...paymentCardStyle(),
              background: 'color-mix(in srgb, var(--wx-pay-card-bg, #fff) 70%, var(--wx-pay-page-bg, #f7f7f7))',
            }}
            placeholder={zh ? '备注说明（可选）' : 'Optional note'}
            value={remark}
            maxLength={40}
            onChange={(e) => setRemark(e.target.value)}
          />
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
          {zh ? '转账' : 'Transfer'}
        </Pressable>
      </div>

      <TransferPasswordSheet
        open={pwdOpen}
        amountYuan={parseAmountYuan(amountStr) ?? 0}
        onClose={() => setPwdOpen(false)}
        onComplete={handlePwdComplete}
      />
      {toastUi}
    </motion.div>
  )
}
