import { ChevronLeft } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import { emitWeChatStorageChanged, personaDb } from '../newFriendsPersona/idb'
import {
  isPayLocaleZh,
  paymentAccentStyle,
  paymentAmountStyle,
  paymentCtaStyle,
  paymentHeaderStyle,
  paymentMutedStyle,
  paymentPageShellStyle,
} from '../paymentChrome'
import { resolveDecorativeChatSkinVars } from '../resolveDecorativeChatSkinVars'
import { formatRedPacketHistoryDateTime } from '../redPacket/redPacketHistoryFromMessages'
import {
  DessertMenuPayPageShell,
  DessertMenuTransferClaimActions,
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
import { Y2kJellyPayPageShell, Y2kJellyTransferClaimActions } from '../y2kJellyPayUi'
import { parsePrivateWeChatConversationCharacterAndSession } from '../wechatConversationKey'
import {
  LS_TRANSFER_RETURN_NOTIFIED_KEY,
  readNotifiedSet,
  writeNotifiedSet,
} from '../wechatLocalNotifySet'
import { walletAddTransaction, walletAdjustBalance } from '../wallet/walletMockStore'
import {
  acceptLumiTransfer,
  getLumiTransferFresh,
  returnLumiTransfer,
  type LumiTransferRecord,
} from './lumiTransferStorage'

function transferCardContentFromRecord(rec: LumiTransferRecord): string {
  const note = rec.remark?.trim()
  return note ? `[转账] ${note}` : '[转账]'
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00'
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * 转账详情：配色跟随当前主题支付皮变量。
 */
export function TransferDetailPage({
  transferId,
  playerIdentityId,
  getCurrentTime,
  peerName,
  onBack,
}: {
  transferId: string
  playerIdentityId: string
  getCurrentTime: () => number
  peerName: string
  onBack: () => void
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
  const [rec, setRec] = useState<LumiTransferRecord | null>(() =>
    getLumiTransferFresh(transferId, getCurrentTime),
  )
  const [, setTick] = useState(0)

  const refresh = useCallback(() => {
    setRec(getLumiTransferFresh(transferId, getCurrentTime))
  }, [transferId, getCurrentTime])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    const onEvt = () => refresh()
    window.addEventListener('lumi-transfer-changed', onEvt)
    return () => window.removeEventListener('lumi-transfer-changed', onEvt)
  }, [refresh])

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((x) => x + 1)
      refresh()
    }, 1000)
    return () => window.clearInterval(id)
  }, [refresh])

  const now = getCurrentTime()
  const timeLeft = rec ? Math.max(0, rec.expiresAt - now) : 0

  const isSender = rec?.senderId === playerIdentityId
  const canConfirmAsReceiver =
    rec?.status === 'pending' && rec.receiverId === playerIdentityId && timeLeft > 0

  const onConfirm = useCallback(() => {
    if (!canConfirmAsReceiver) return
    if (!acceptLumiTransfer(transferId, getCurrentTime)) return
    const fresh = getLumiTransferFresh(transferId, getCurrentTime)
    if (!fresh || fresh.status !== 'accepted') return
    if (Number.isFinite(fresh.amount) && fresh.amount > 0) {
      const peer = peerName.trim() || '对方'
      const note = fresh.remark?.trim()
      walletAdjustBalance(fresh.amount)
      walletAddTransaction({
        type: 'topup',
        title: note ? `收到${peer}的转账 · ${note}` : `收到${peer}的转账`,
        amount: fresh.amount,
      })
    }
    void (async () => {
      const parts = parsePrivateWeChatConversationCharacterAndSession(fresh.conversationKey)
      if (!parts) return
      const msgId = `wxtr-recv-ack-${transferId.trim()}`
      const content = transferCardContentFromRecord(fresh)
      try {
        await personaDb.appendWeChatChatMessage({
          id: msgId,
          characterId: parts.characterId,
          playerIdentityId,
          type: 'player',
          content,
          timestamp: getCurrentTime(),
          isRead: true,
          conversationKey: fresh.conversationKey,
          transfer: { transferId: transferId.trim() },
        })
      } catch {
        /* 同 id 重复收款确认时忽略 */
      }
      emitWeChatStorageChanged()
    })()
    refresh()
  }, [canConfirmAsReceiver, getCurrentTime, peerName, playerIdentityId, refresh, transferId])

  const onReturn = useCallback(() => {
    if (!canConfirmAsReceiver) return
    if (!returnLumiTransfer(transferId, getCurrentTime)) return
    const fresh = getLumiTransferFresh(transferId, getCurrentTime)
    if (!fresh || fresh.status !== 'returned') return
    const tidEarly = transferId.trim()
    const transferNotifiedEarly = readNotifiedSet(LS_TRANSFER_RETURN_NOTIFIED_KEY)
    transferNotifiedEarly.add(tidEarly)
    writeNotifiedSet(LS_TRANSFER_RETURN_NOTIFIED_KEY, transferNotifiedEarly)
    const peer = peerName.trim() || '对方'
    void (async () => {
      const parts = parsePrivateWeChatConversationCharacterAndSession(fresh.conversationKey)
      if (!parts) return
      const tid = transferId.trim()
      const stripId = `wxsys-tr-return-user-${tid}`
      const stripText = `【系统】你退还了${peer}的转账`
      const ackId = `wxtr-recv-return-ack-${tid}`
      const ackContent = transferCardContentFromRecord(fresh)
      const ts = getCurrentTime()
      try {
        await personaDb.appendWeChatChatMessage({
          id: stripId,
          characterId: parts.characterId,
          playerIdentityId,
          type: 'player',
          content: stripText,
          timestamp: ts,
          isRead: true,
          conversationKey: fresh.conversationKey,
        })
      } catch {
        /* ignore */
      }
      try {
        await personaDb.appendWeChatChatMessage({
          id: ackId,
          characterId: parts.characterId,
          playerIdentityId,
          type: 'player',
          content: ackContent,
          timestamp: ts + 1,
          isRead: true,
          conversationKey: fresh.conversationKey,
          transfer: { transferId: tid },
        })
      } catch {
        /* ignore */
      }
      emitWeChatStorageChanged()
    })()
    refresh()
  }, [canConfirmAsReceiver, getCurrentTime, peerName, playerIdentityId, refresh, transferId])

  const acceptedTimeLabel = useMemo(() => {
    if (!rec?.acceptedAt) return ''
    return formatRedPacketHistoryDateTime(rec.acceptedAt)
  }, [rec?.acceptedAt])

  if (!rec) {
    if (y2k) {
      return (
        <Y2kJellyPayPageShell title={zh ? '转账详情' : 'Transfer'} onBack={onBack}>
          <div className="flex flex-1 items-center justify-center px-6 text-[14px]" style={{ color: Y2K_JELLY.muted }}>
            {zh ? '未找到该转账' : 'Transfer not found'}
          </div>
        </Y2kJellyPayPageShell>
      )
    }
    if (pool || morandi || sakura || pop) {
      const Shell = pool ? SummerPoolPayPageShell : morandi ? MorandiFogPayPageShell : sakura ? SakuraStoryPayPageShell : PopComicPayPageShell
      const muted = pool ? SUMMER_POOL.muted : morandi ? MORANDI_FOG.muted : sakura ? SAKURA_STORY.muted : POP_COMIC.muted
      return (
        <Shell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>
          <div className="flex flex-1 items-center justify-center px-6 text-[14px]" style={{ color: muted }}>
            {zh ? '未找到该转账' : 'Transfer not found'}
          </div>
        </Shell>
      )
    }
    if (dessert) {
      return (
        <DessertMenuPayPageShell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>
          <div className="flex flex-1 items-center justify-center px-6 text-[14px]" style={{ color: DESSERT_MENU.muted }}>
            {zh ? '未找到该转账' : 'Transfer not found'}
          </div>
        </DessertMenuPayPageShell>
      )
    }
    return (
      <div
        className="flex h-full min-h-0 flex-col"
        style={{
          ...paymentPageShellStyle(),
          paddingTop: 'max(8px, env(safe-area-inset-top, 0px))',
        }}
      >
        <header className="flex shrink-0 items-center border-b px-2 py-2" style={paymentHeaderStyle()}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center"
          >
            <ChevronLeft className="size-6" strokeWidth={1.5} style={paymentAmountStyle()} />
          </Pressable>
          <span className="flex-1 text-center text-[16px] font-medium" style={paymentAmountStyle()}>
            {zh ? '转账详情' : 'Transfer'}
          </span>
          <span className="w-10" />
        </header>
        <div className="flex flex-1 items-center justify-center px-6 text-[14px]" style={paymentMutedStyle()}>
          {zh ? '未找到该转账' : 'Transfer not found'}
        </div>
      </div>
    )
  }

  if (y2k) {
    return (
      <Y2kJellyPayPageShell title={zh ? '贴纸转账详情' : 'Sticker Transfer'} onBack={onBack}>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-8">
          <div
            className="mx-auto max-w-[320px] px-5 py-7 text-center"
            style={y2kJellySurface(
              `linear-gradient(160deg, #F5FBFF 0%, ${Y2K_JELLY.white} 55%, #FFF5FB 100%)`,
              {
                border: `2px solid color-mix(in srgb, ${Y2K_JELLY.blue} 40%, ${Y2K_JELLY.pink})`,
                radius: 24,
              },
            )}
          >
            <p className="text-[12px] font-bold tracking-[0.16em]" style={{ color: Y2K_JELLY.muted }}>
              ✦ {zh ? '金额' : 'AMOUNT'} ✦
            </p>
            <p
              className="mt-3 text-[44px] font-bold tabular-nums"
              style={{ color: Y2K_JELLY.ink, fontFamily: Y2K_JELLY.font }}
            >
              <span style={{ color: Y2K_JELLY.blue, fontSize: '0.55em' }}>¥</span>
              {rec.amount.toFixed(2)}
            </p>
            {rec.remark?.trim() ? (
              <p className="mt-3 text-[14px] font-semibold" style={{ color: Y2K_JELLY.muted }}>
                {rec.remark.trim()}
              </p>
            ) : null}
          </div>

          {rec.status === 'pending' && timeLeft > 0 ? (
            <>
              <p
                className="mt-8 text-center text-[28px] font-bold tabular-nums tracking-wide"
                style={{ color: Y2K_JELLY.ink, fontFamily: Y2K_JELLY.font }}
              >
                {formatCountdown(timeLeft)}
              </p>
              <p
                className="mx-auto mt-4 max-w-[300px] text-center text-[13px] leading-relaxed"
                style={{ color: Y2K_JELLY.muted }}
              >
                {zh
                  ? '24小时内未查收，将自动退还'
                  : 'Will be returned automatically if not accepted within 24 hours'}
              </p>
              {canConfirmAsReceiver ? (
                <Y2kJellyTransferClaimActions onAccept={onConfirm} onReturn={onReturn} />
              ) : isSender ? (
                <p className="mt-10 text-center text-[14px] font-semibold" style={{ color: Y2K_JELLY.muted }}>
                  {zh
                    ? '等待对方连点果冻按钮收款'
                    : 'Waiting for the other party to accept'}
                </p>
              ) : null}
            </>
          ) : null}

          {rec.status === 'pending' && timeLeft <= 0 ? (
            <p className="mt-10 text-center text-[15px] font-semibold" style={{ color: Y2K_JELLY.muted }}>
              {zh ? '处理中…' : 'Processing…'}
            </p>
          ) : null}

          {rec.status === 'accepted' ? (
            <div className="mt-12 text-center">
              <span
                className="inline-block rounded-full px-4 py-1.5 text-[14px] font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue})`,
                  boxShadow: '0 4px 14px rgba(255,126,200,0.3)',
                }}
              >
                ✦ {zh ? '已收款' : 'Accepted'} ✦
              </span>
              <p className="mt-3 text-[13px]" style={{ color: Y2K_JELLY.muted }}>
                {acceptedTimeLabel}
              </p>
            </div>
          ) : null}

          {rec.status === 'returned' ? (
            <div className="mt-12 text-center">
              <p className="text-[17px] font-bold" style={{ color: Y2K_JELLY.ink }}>
                {zh ? '已退还' : 'Returned'}
              </p>
            </div>
          ) : null}
        </div>
      </Y2kJellyPayPageShell>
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
        ? { Shell: DiscordPayPageShell, Kb: DiscordNumericKeyboard, shapeRp: 'gift' as const, shapeTf: 'boost' as const, accent: discordPal.blurple, muted: discordPal.muted, ink: discordPal.ink, font: discordPal.font, surface: (bg?: string) => discordSurface(bg ?? discordPal.surface, { radius: discordPal.radius }), enRp: 'NITRO GIFT', enTf: 'BOOST', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: DiscordTransferClaimActions }
        : pop
          ? { Shell: PopComicPayPageShell, Kb: PopComicNumericKeyboard, shapeRp: 'boom' as const, shapeTf: 'square' as const, accent: POP_COMIC.primary, muted: POP_COMIC.muted, ink: POP_COMIC.ink, font: POP_COMIC.font, surface: (bg?: string) => popComicHardSurface(bg ?? POP_COMIC.white, { radius: 4 }), enRp: 'POW GIFT', enTf: 'CASH!', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: PopComicTransferClaimActions }
          : null

  if (themedShell) {
    const th = themedShell
    const Shell = th.Shell
    const Claim = th.Claim
    const statusLine =
      rec.status === 'pending'
        ? zh ? '待对方领取 · Pending' : 'Pending'
        : rec.status === 'accepted'
          ? zh ? '已领取 · Paid' : 'Accepted'
          : zh ? '已退还 · Returned' : 'Returned'
    return (
      <Shell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-8">
          <p className="text-center text-[11px] uppercase tracking-[0.28em]" style={{ color: th.muted }}>AMOUNT</p>
          <p className="mt-2 text-center text-[56px] font-bold tabular-nums" style={{ color: th.ink }}>
            <span style={{ color: th.accent, fontSize: '0.55em' }}>¥</span>{rec.amount.toFixed(2)}
          </p>
          {rec.remark?.trim() ? <p className="mt-3 text-center text-[14px]" style={{ color: th.muted }}>{rec.remark.trim()}</p> : null}
          <div className="mt-8 overflow-hidden" style={th.surface()}>
            <div className="flex h-16 items-center justify-between px-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: th.muted }}>STATUS</span>
              <span className="text-[15px] font-semibold" style={{ color: th.ink }}>{statusLine}</span>
            </div>
            <div className="flex h-16 items-center justify-between px-4">
              <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: th.muted }}>TO</span>
              <span className="text-[15px] font-semibold" style={{ color: th.ink }}>{peerName.trim() || (zh ? '对方' : 'Peer')}</span>
            </div>
          </div>
          {rec.status === 'pending' && timeLeft > 0 ? (
            <>
              <p className="mt-8 text-center text-[22px] font-bold tabular-nums" style={{ color: th.ink }}>{formatCountdown(timeLeft)}</p>
              {canConfirmAsReceiver ? <Claim onAccept={onConfirm} onReturn={onReturn} /> : isSender ? (
                <p className="mt-10 text-center text-[14px]" style={{ color: th.muted }}>{zh ? '等待对方收款' : 'Waiting…'}</p>
              ) : null}
            </>
          ) : null}
          {rec.status === 'accepted' ? (
            <p className="mt-10 text-center text-[15px] font-semibold" style={{ color: th.accent }}>{zh ? '已存入零钱' : 'In wallet'} · {acceptedTimeLabel}</p>
          ) : null}
          {rec.status === 'returned' ? (
            <p className="mt-10 text-center text-[15px] font-semibold" style={{ color: th.muted }}>{zh ? '已退还' : 'Returned'}</p>
          ) : null}
        </div>
      </Shell>
    )
  }

  if (dessert) {
    const statusLine =
      rec.status === 'pending'
        ? zh
          ? '待对方领取 · Pending'
          : 'Pending'
        : rec.status === 'accepted'
          ? zh
            ? '已领取 · Paid'
            : 'Accepted'
          : zh
            ? '已退还 · Returned'
            : 'Returned'
    const infoRows = [
      { en: 'STATUS', zh: zh ? '状态' : 'Status', value: statusLine },
      { en: 'REMARK', zh: zh ? '备注' : 'Remark', value: rec.remark?.trim() || '—' },
      { en: 'TO', zh: zh ? '收款人' : 'To', value: peerName.trim() || (zh ? '对方' : 'Peer') },
    ]
    return (
      <DessertMenuPayPageShell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-8">
          <div className="flex flex-col items-center text-center">
            <div
              className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] text-[28px]"
              style={{
                ...dessertMenuSurface(DESSERT_MENU.headerBg, { radius: 24 }),
                color: DESSERT_MENU.primary,
              }}
            >
              🧾
            </div>
            <p className="mt-4 text-[20px] font-bold" style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}>
              {peerName.trim() || (zh ? '对方' : 'Peer')}
            </p>
            <p
              className="mt-1 text-[11px] font-medium uppercase tracking-[0.3em]"
              style={{ color: DESSERT_MENU.primary }}
            >
              {isSender ? 'OUTGOING' : 'INCOMING'}
            </p>
          </div>

          <p
            className="mt-8 text-center text-[11px] font-medium uppercase tracking-[0.28em]"
            style={{ color: DESSERT_MENU.muted }}
          >
            AMOUNT
          </p>
          <p
            className="mt-2 text-center text-[56px] font-bold tabular-nums leading-none"
            style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}
          >
            <span style={{ color: DESSERT_MENU.primary, fontSize: '0.55em' }}>¥</span>
            {rec.amount.toFixed(2)}
          </p>

          <div
            className="mt-8 overflow-hidden"
            style={dessertMenuSurface(DESSERT_MENU.white, { radius: 16 })}
          >
            {infoRows.map((r) => (
              <div
                key={r.en}
                className="flex h-16 items-center justify-between gap-3 border-b px-4 last:border-b-0"
                style={{ borderColor: DESSERT_MENU.border }}
              >
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: DESSERT_MENU.muted }}>
                    {r.en}
                  </p>
                  <p className="text-[12px]" style={{ color: DESSERT_MENU.muted }}>
                    {r.zh}
                  </p>
                </div>
                <span
                  className="min-w-0 truncate text-right text-[15px] font-semibold"
                  style={{
                    color: DESSERT_MENU.ink,
                    animation:
                      r.en === 'STATUS' && rec.status === 'pending'
                        ? undefined
                        : undefined,
                  }}
                >
                  {r.en === 'STATUS' && rec.status === 'pending' ? (
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{
                          background: DESSERT_MENU.primary,
                          animation: 'wxDessertMenuBreath 2s ease-in-out infinite',
                        }}
                      />
                      {r.value}
                    </span>
                  ) : (
                    r.value
                  )}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-[12px]" style={{ color: DESSERT_MENU.muted }}>
            {zh ? '领取记录' : 'Claim Log'}
          </p>
          <div className="mt-3 px-4 py-4" style={dessertMenuSurface(DESSERT_MENU.white, { radius: 14 })}>
            {rec.status === 'accepted' ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold" style={{ color: DESSERT_MENU.ink }}>
                  {peerName.trim() || (zh ? '对方' : 'Peer')}
                </span>
                <div className="text-right">
                  <p className="text-[15px] font-bold tabular-nums" style={{ color: DESSERT_MENU.primary, fontFamily: DESSERT_MENU.serif }}>
                    ¥{rec.amount.toFixed(2)}
                  </p>
                  <p className="text-[12px]" style={{ color: DESSERT_MENU.muted }}>
                    {acceptedTimeLabel}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-center text-[13px] leading-relaxed" style={{ color: DESSERT_MENU.muted }}>
                {zh
                  ? '对方领取后将显示在此 · Awaiting recipient'
                  : 'Awaiting recipient'}
              </p>
            )}
          </div>

          {rec.status === 'pending' && timeLeft > 0 ? (
            <>
              <p
                className="mt-8 text-center text-[22px] font-bold tabular-nums"
                style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}
              >
                {formatCountdown(timeLeft)}
              </p>
              <p className="mx-auto mt-3 max-w-[300px] text-center text-[13px]" style={{ color: DESSERT_MENU.muted }}>
                {zh
                  ? '24小时内未查收，将自动退还'
                  : 'Will be returned automatically if not accepted within 24 hours'}
              </p>
              {canConfirmAsReceiver ? (
                <DessertMenuTransferClaimActions onAccept={onConfirm} onReturn={onReturn} />
              ) : isSender ? (
                <p className="mt-10 text-center text-[14px] font-semibold" style={{ color: DESSERT_MENU.muted }}>
                  {zh ? '等待对方结账收款' : 'Waiting for the other party to accept'}
                </p>
              ) : null}
            </>
          ) : null}

          {rec.status === 'pending' && timeLeft <= 0 ? (
            <p className="mt-10 text-center text-[15px] font-semibold" style={{ color: DESSERT_MENU.muted }}>
              {zh ? '处理中…' : 'Processing…'}
            </p>
          ) : null}

          {rec.status === 'accepted' ? (
            <div className="mt-10 text-center">
              <span
                className="inline-block rotate-[-6deg] rounded-sm border px-3 py-1 text-[13px] font-bold tracking-[0.14em]"
                style={{
                  borderColor: DESSERT_MENU.matcha,
                  color: DESSERT_MENU.matcha,
                  background: 'rgba(157,191,139,0.15)',
                  fontFamily: DESSERT_MENU.serif,
                }}
              >
                PAID · {zh ? '已存入零钱' : 'In wallet'}
              </span>
              <p className="mt-3 text-[13px]" style={{ color: DESSERT_MENU.muted }}>
                {acceptedTimeLabel}
              </p>
            </div>
          ) : null}

          {rec.status === 'returned' ? (
            <div className="mt-10 text-center">
              <span
                className="inline-block rotate-[-6deg] rounded-sm border px-3 py-1 text-[13px] font-bold"
                style={{ borderColor: DESSERT_MENU.muted, color: DESSERT_MENU.muted }}
              >
                VOID · {zh ? '已退还' : 'Returned'}
              </span>
            </div>
          ) : null}
        </div>
      </DessertMenuPayPageShell>
    )
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      data-wx-pay-page="transfer-detail"
      style={{
        ...paymentPageShellStyle(),
        paddingTop: 'max(8px, env(safe-area-inset-top, 0px))',
      }}
    >
      <header className="flex shrink-0 items-center border-b px-2 py-2" style={paymentHeaderStyle()}>
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center active:opacity-80"
        >
          <ChevronLeft className="size-6" strokeWidth={1.5} style={paymentAmountStyle()} />
        </Pressable>
        <span className="flex-1 text-center text-[16px] font-medium" style={paymentAmountStyle()}>
          {zh ? '转账详情' : 'Transfer'}
        </span>
        <span className="w-10" />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-10">
        <p className="text-center text-[11px] font-medium tracking-[0.18em]" style={paymentMutedStyle()}>
          {zh ? '金额' : 'AMOUNT'}
        </p>
        <p className="mt-2 text-center text-[44px] tabular-nums" style={paymentAccentStyle()}>
          ¥{rec.amount.toFixed(2)}
        </p>

        {rec.status === 'pending' && timeLeft > 0 ? (
          <>
            <p
              className="mt-8 text-center text-[28px] font-medium tabular-nums tracking-wide"
              style={paymentAmountStyle()}
            >
              {formatCountdown(timeLeft)}
            </p>
            <p className="mx-auto mt-4 max-w-[300px] text-center text-[13px] leading-relaxed" style={paymentMutedStyle()}>
              {zh
                ? '24小时内未查收，将自动退还'
                : 'Will be returned automatically if not accepted within 24 hours'}
            </p>
            {canConfirmAsReceiver ? (
              <div className="mx-auto mt-10 flex w-full max-w-[320px] gap-3">
                <Pressable
                  type="button"
                  onClick={onReturn}
                  className="flex h-12 flex-1 items-center justify-center rounded-[12px] border bg-transparent text-[15px] font-medium transition-transform active:scale-[0.98]"
                  style={{
                    color: 'var(--wx-pay-muted, var(--wx-special-tf-muted, #888))',
                    borderColor: 'var(--wx-pay-card-border, #e6e6e6)',
                  }}
                >
                  {zh ? '退还' : 'Return'}
                </Pressable>
                <Pressable
                  type="button"
                  onClick={onConfirm}
                  className="flex h-12 flex-1 items-center justify-center rounded-[12px] text-[15px] font-medium transition-transform active:scale-[0.98]"
                  style={{
                    ...paymentCtaStyle(),
                    boxShadow:
                      '0 4px 16px color-mix(in srgb, var(--wx-pay-cta-bg, var(--wx-special-claim-accent, #07C160)) 35%, transparent)',
                    minWidth: 160,
                  }}
                >
                  {zh ? '收款' : 'Accept'}
                </Pressable>
              </div>
            ) : isSender ? (
              <p className="mt-10 text-center text-[14px]" style={paymentMutedStyle()}>
                {zh
                  ? '等待对方在聊天中确认收款'
                  : 'Waiting for the other party to accept in chat'}
              </p>
            ) : null}
          </>
        ) : null}

        {rec.status === 'pending' && timeLeft <= 0 ? (
          <p className="mt-10 text-center text-[15px] font-medium" style={paymentMutedStyle()}>
            {zh ? '处理中…' : 'Processing…'}
          </p>
        ) : null}

        {rec.status === 'accepted' ? (
          <div className="mt-12 text-center">
            <p className="text-[17px] font-medium" style={paymentAmountStyle()}>
              {zh ? '已收款' : 'Accepted'}
            </p>
            <p className="mt-2 text-[13px]" style={paymentMutedStyle()}>
              {acceptedTimeLabel}
            </p>
          </div>
        ) : null}

        {rec.status === 'returned' ? (
          <div className="mt-12 text-center">
            <p className="text-[17px] font-medium" style={paymentAmountStyle()}>
              {zh ? '已退还' : 'Returned'}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
