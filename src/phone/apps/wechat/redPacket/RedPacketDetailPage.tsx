import { ChevronLeft, MoreHorizontal } from 'lucide-react'
import { useMemo } from 'react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import {
  isPayLocaleZh,
  paymentAccentStyle,
  paymentAmountStyle,
  paymentCardStyle,
  paymentHeaderStyle,
  paymentMutedStyle,
  paymentPageShellStyle,
} from '../paymentChrome'
import { resolveDecorativeChatSkinVars } from '../resolveDecorativeChatSkinVars'
import { DessertMenuPayPageShell } from '../dessertMenuPayUi'
import {
  DESSERT_MENU,
  dessertMenuSurface,
  isDessertMenuPresetActive,
} from '../wechatBubbleDessertMenuUi'

import { SummerPoolPayPageShell } from '../summerPoolPayUi'
import { MorandiFogPayPageShell } from '../morandiFogPayUi'
import { SakuraStoryPayPageShell } from '../sakuraStoryPayUi'
import { PureBlackPayPageShell } from '../pureBlackPayUi'
import { DiscordPayPageShell } from '../discordPayUi'
import { PopComicPayPageShell } from '../popComicPayUi'
import { SUMMER_POOL, isSummerPoolPresetActive } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, isMorandiFogPresetActive } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, isSakuraStoryPresetActive } from '../wechatBubbleSakuraStoryUi'
import { PURE_BLACK, isPureBlackPresetActive } from '../wechatBubblePureBlackUi'
import {
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import { POP_COMIC, isPopComicPresetActive } from '../wechatBubblePopComicUi'
import { isY2kJellyPresetActive, Y2K_JELLY, y2kJellySurface } from '../wechatBubbleY2kJellyUi'
import { Y2kJellyPayPageShell } from '../y2kJellyPayUi'

type DetailRow = { label: string; value: string }

/**
 * 红包详情全屏页：跟随当前主题支付皮，不再写死白金极简。
 */
export function RedPacketDetailPage({
  amountYuan,
  remark,
  senderName,
  senderAvatarUrl,
  chatPeerName,
  claimerName,
  fromSelf,
  opened,
  onBack,
  onOpenHistory,
}: {
  amountYuan: number
  remark: string
  senderName: string
  senderAvatarUrl?: string
  chatPeerName: string
  claimerName?: string
  fromSelf: boolean
  opened: boolean
  onBack: () => void
  onOpenHistory: () => void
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

  const claimRecordLabel =
    claimerName?.trim() ||
    (fromSelf ? chatPeerName.trim() || (zh ? '聊天' : 'Chat') : senderName.trim() || '—')
  const statusLine = opened
    ? zh
      ? '已拆开'
      : 'Opened'
    : fromSelf
      ? zh
        ? '待对方领取'
        : 'Pending'
      : zh
        ? '待领取'
        : 'Pending'

  const rows: DetailRow[] = [
    { label: zh ? '状态' : 'STATUS', value: statusLine },
    { label: zh ? '祝福语' : 'REMARK', value: remark.trim() || '—' },
    { label: fromSelf ? (zh ? '发给' : 'TO') : zh ? '会话' : 'CHAT', value: chatPeerName },
  ]

  if (y2k) {
    return (
      <Y2kJellyPayPageShell
        title={zh ? '糖纸详情' : 'Candy Detail'}
        onBack={onBack}
        right={
          <Pressable
            type="button"
            aria-label="红包收发记录"
            onClick={onOpenHistory}
            className="wx-y2k-jelly-press flex h-10 w-10 items-center justify-center"
          >
            <MoreHorizontal className="size-5" strokeWidth={1.8} style={{ color: Y2K_JELLY.pink }} />
          </Pressable>
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            {senderAvatarUrl?.trim() ? (
              <img
                src={senderAvatarUrl.trim()}
                alt=""
                className="h-[72px] w-[72px] rounded-2xl object-cover"
                style={{ boxShadow: `0 0 0 2px ${Y2K_JELLY.pink}, 0 0 0 4px ${Y2K_JELLY.blue}` }}
              />
            ) : (
              <div
                className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl text-[26px]"
                style={y2kJellySurface('rgba(255,126,200,0.15)', {
                  border: `1.5px solid ${Y2K_JELLY.pink}`,
                  radius: 18,
                })}
              >
                🍬
              </div>
            )}
            <p className="mt-4 text-[17px] font-bold" style={{ color: Y2K_JELLY.ink }}>
              {senderName}
            </p>
            <p
              className="mt-1 rounded-full px-3 py-0.5 text-[11px] font-bold tracking-[0.12em] text-white"
              style={{
                background: `linear-gradient(135deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue})`,
              }}
            >
              {fromSelf ? (zh ? '发出' : 'OUT') : zh ? '收到' : 'IN'}
            </p>
          </div>

          <p
            className="mt-8 text-center text-[12px] font-bold tracking-[0.16em]"
            style={{ color: Y2K_JELLY.muted }}
          >
            ✦ {zh ? '金额' : 'AMOUNT'} ✦
          </p>
          <p
            className="mt-2 text-center text-[48px] font-bold tabular-nums leading-none"
            style={{ color: Y2K_JELLY.ink, fontFamily: Y2K_JELLY.font }}
          >
            <span style={{ color: Y2K_JELLY.pink, fontSize: '0.55em' }}>¥</span>
            {amountYuan.toFixed(2)}
          </p>

          <div
            className="mt-10 space-y-0 overflow-hidden"
            style={y2kJellySurface(Y2K_JELLY.white, {
              border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.pink} 40%, ${Y2K_JELLY.blue})`,
              radius: 20,
            })}
          >
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-start justify-between gap-4 border-b px-4 py-3.5 last:border-b-0"
                style={{ borderColor: `color-mix(in srgb, ${Y2K_JELLY.pink} 18%, transparent)` }}
              >
                <span
                  className="shrink-0 text-[11px] font-bold tracking-[0.1em]"
                  style={{ color: Y2K_JELLY.muted }}
                >
                  {r.label}
                </span>
                <span className="min-w-0 text-right text-[14px] font-semibold" style={{ color: Y2K_JELLY.ink }}>
                  {r.value}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-[11px] font-bold" style={{ color: Y2K_JELLY.muted }}>
            {zh ? '领取记录' : 'Claims'}
          </p>
          <div
            className="mt-3 px-4 py-3 text-[13px]"
            style={y2kJellySurface(Y2K_JELLY.white, {
              border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.blue} 35%, ${Y2K_JELLY.pink})`,
              radius: 16,
            })}
          >
            {opened ? (
              <>
                <div className="flex justify-between gap-2">
                  <span className="font-semibold" style={{ color: Y2K_JELLY.ink }}>
                    {claimRecordLabel}
                  </span>
                  <span className="tabular-nums font-bold" style={{ color: Y2K_JELLY.pink }}>
                    ¥{amountYuan.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-[12px]" style={{ color: Y2K_JELLY.muted }}>
                  {zh ? '已领取' : 'Opened'}
                </p>
              </>
            ) : (
              <p className="text-center text-[12px] leading-relaxed" style={{ color: Y2K_JELLY.muted }}>
                {fromSelf
                  ? zh
                    ? '对方撕开糖纸后将显示在此'
                    : 'Awaiting recipient'
                  : zh
                    ? '尚未拆开'
                    : 'Not opened yet'}
              </p>
            )}
          </div>
        </div>
      </Y2kJellyPayPageShell>
    )
  }


  // Themed red packet detail
  const DetailShell = pool
    ? SummerPoolPayPageShell
    : morandi
      ? MorandiFogPayPageShell
      : sakura
        ? SakuraStoryPayPageShell
        : pureBlack
          ? PureBlackPayPageShell
          : discord
            ? DiscordPayPageShell
            : pop
              ? PopComicPayPageShell
              : null
  if (DetailShell) {
    const accent = pool
      ? SUMMER_POOL.primary
      : morandi
        ? MORANDI_FOG.fogBlue
        : sakura
          ? SAKURA_STORY.accent
          : pureBlack
            ? PURE_BLACK.white
            : discord
              ? discordPal.blurple
              : POP_COMIC.primary
    const muted = pool
      ? SUMMER_POOL.muted
      : morandi
        ? MORANDI_FOG.muted
        : sakura
          ? SAKURA_STORY.muted
          : pureBlack
            ? PURE_BLACK.muted
            : discord
              ? discordPal.muted
              : POP_COMIC.muted
    const ink = pool
      ? SUMMER_POOL.ink
      : morandi
        ? MORANDI_FOG.ink
        : sakura
          ? SAKURA_STORY.ink
          : pureBlack
            ? PURE_BLACK.ink
            : discord
              ? discordPal.ink
              : POP_COMIC.ink
    return (
      <DetailShell
        title={zh ? '红包详情' : 'Gift Detail'}
        enLabel="DETAIL"
        onBack={onBack}
        right={
          <Pressable type="button" aria-label="红包收发记录" onClick={onOpenHistory} className="flex h-10 w-10 items-center justify-center">
            <MoreHorizontal className="size-5" strokeWidth={1.8} style={{ color: accent }} />
          </Pressable>
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            {senderAvatarUrl?.trim() ? (
              <img src={senderAvatarUrl.trim()} alt="" className="h-[76px] w-[76px] rounded-[24px] object-cover" />
            ) : (
              <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] text-[26px]">🎁</div>
            )}
            <p className="mt-4 text-[20px] font-bold" style={{ color: ink }}>{senderName}</p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{fromSelf ? 'OUTGOING' : 'INCOMING'}</p>
          </div>
          <p className="mt-8 text-center text-[11px] uppercase tracking-[0.28em]" style={{ color: muted }}>AMOUNT</p>
          <p className="mt-2 text-center text-[56px] font-bold tabular-nums" style={{ color: ink }}>
            <span style={{ color: accent, fontSize: '0.55em' }}>¥</span>{amountYuan.toFixed(2)}
          </p>
          <div className="mt-10 space-y-0 overflow-hidden rounded-[16px]" style={{ background: 'rgba(255,255,255,0.55)' }}>
            {rows.map((r) => (
              <div key={r.label} className="flex h-16 items-center justify-between gap-4 border-b px-4 last:border-b-0" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: muted }}>{r.label}</span>
                <span className="min-w-0 text-right text-[15px] font-semibold" style={{ color: ink }}>{r.value}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-[12px]" style={{ color: muted }}>{zh ? '领取记录' : 'Claims'}</p>
          <div className="mt-3 rounded-[14px] px-4 py-4" style={{ background: 'rgba(255,255,255,0.55)' }}>
            {opened ? (
              <div className="flex justify-between gap-2">
                <span className="font-semibold" style={{ color: ink }}>{claimRecordLabel}</span>
                <span className="tabular-nums font-bold" style={{ color: accent }}>¥{amountYuan.toFixed(2)}</span>
              </div>
            ) : (
              <p className="text-center text-[13px]" style={{ color: muted }}>
                {fromSelf ? (zh ? '对方领取后将显示在此 · Awaiting recipient' : 'Awaiting recipient') : (zh ? '尚未拆开' : 'Not opened yet')}
              </p>
            )}
          </div>
        </div>
      </DetailShell>
    )
  }

  if (dessert) {
    return (
      <DessertMenuPayPageShell
        title={zh ? '红包详情' : 'Gift Detail'}
        enLabel="DETAIL"
        onBack={onBack}
        right={
          <Pressable
            type="button"
            aria-label="红包收发记录"
            onClick={onOpenHistory}
            className="wx-dessert-menu-press flex h-10 w-10 items-center justify-center"
          >
            <MoreHorizontal className="size-5" strokeWidth={1.8} style={{ color: DESSERT_MENU.chocolate }} />
          </Pressable>
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            {senderAvatarUrl?.trim() ? (
              <img
                src={senderAvatarUrl.trim()}
                alt=""
                className="h-[76px] w-[76px] rounded-[24px] object-cover"
                style={{ border: `1px solid ${DESSERT_MENU.border}`, boxShadow: DESSERT_MENU.shadow }}
              />
            ) : (
              <div
                className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] text-[26px]"
                style={dessertMenuSurface(DESSERT_MENU.headerBg, { radius: 24 })}
              >
                🎀
              </div>
            )}
            <p className="mt-4 text-[20px] font-bold" style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}>
              {senderName}
            </p>
            <p
              className="mt-1 text-[11px] font-medium uppercase tracking-[0.3em]"
              style={{ color: DESSERT_MENU.primary }}
            >
              {fromSelf ? 'OUTGOING' : 'INCOMING'}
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
            {amountYuan.toFixed(2)}
          </p>

          <div className="mt-10 overflow-hidden" style={dessertMenuSurface(DESSERT_MENU.white, { radius: 16 })}>
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex h-16 items-center justify-between gap-4 border-b px-4 last:border-b-0"
                style={{ borderColor: DESSERT_MENU.border }}
              >
                <span
                  className="shrink-0 text-[11px] font-medium uppercase tracking-[0.28em]"
                  style={{ color: DESSERT_MENU.muted }}
                >
                  {r.label}
                </span>
                <span className="min-w-0 text-right text-[15px] font-semibold" style={{ color: DESSERT_MENU.ink }}>
                  {r.value}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-[12px]" style={{ color: DESSERT_MENU.muted }}>
            {zh ? '领取记录' : 'Claims'}
          </p>
          <div className="mt-3 px-4 py-4" style={dessertMenuSurface(DESSERT_MENU.white, { radius: 14 })}>
            {opened ? (
              <>
                <div className="flex justify-between gap-2">
                  <span className="font-semibold" style={{ color: DESSERT_MENU.ink }}>
                    {claimRecordLabel}
                  </span>
                  <span
                    className="tabular-nums font-bold"
                    style={{ color: DESSERT_MENU.primary, fontFamily: DESSERT_MENU.serif }}
                  >
                    ¥{amountYuan.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-[12px]" style={{ color: DESSERT_MENU.muted }}>
                  {zh ? '已领取' : 'Opened'}
                </p>
              </>
            ) : (
              <p className="text-center text-[13px] leading-relaxed" style={{ color: DESSERT_MENU.muted }}>
                {fromSelf
                  ? zh
                    ? '对方领取后将显示在此 · Awaiting recipient'
                    : 'Awaiting recipient'
                  : zh
                    ? '尚未拆开'
                    : 'Not opened yet'}
              </p>
            )}
          </div>
        </div>
      </DessertMenuPayPageShell>
    )
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      data-wx-pay-page="red-packet-detail"
      style={{
        ...paymentPageShellStyle(),
        paddingTop: 'max(8px, env(safe-area-inset-top, 0px))',
      }}
    >
      <header
        className="flex shrink-0 items-center justify-between border-b px-2 py-2"
        style={paymentHeaderStyle()}
      >
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-[0.98]"
        >
          <ChevronLeft className="size-6" strokeWidth={1.5} style={paymentAmountStyle()} />
        </Pressable>
        <span className="text-[13px] font-medium tracking-[0.14em]" style={paymentMutedStyle()}>
          {zh ? '红包详情' : 'DETAIL'}
        </span>
        <Pressable
          type="button"
          aria-label="红包收发记录"
          onClick={onOpenHistory}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-[0.98]"
        >
          <MoreHorizontal className="size-5" strokeWidth={1.8} style={paymentAmountStyle()} />
        </Pressable>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-8">
        <div className="flex flex-col items-center text-center">
          {senderAvatarUrl?.trim() ? (
            <img
              src={senderAvatarUrl.trim()}
              alt=""
              className="h-[72px] w-[72px] rounded-2xl border object-cover shadow-sm"
              style={{
                borderColor: 'var(--wx-pay-card-border, rgba(0,0,0,0.08))',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              }}
            />
          ) : (
            <div
              className="flex h-[72px] w-[72px] items-center justify-center rounded-2xl border text-[22px] shadow-sm"
              style={{
                ...paymentCardStyle(),
                color: 'var(--wx-pay-muted, #b0a99c)',
              }}
            >
              ?
            </div>
          )}
          <p className="mt-4 text-[17px] font-medium" style={paymentAmountStyle()}>
            {senderName}
          </p>
          <p className="mt-1 text-[11px] tracking-[0.14em]" style={paymentAccentStyle()}>
            {fromSelf ? (zh ? '发出' : 'OUTGOING') : zh ? '收到' : 'INCOMING'}
          </p>
        </div>

        <p className="mt-10 text-center text-[11px] font-medium tracking-[0.18em]" style={paymentMutedStyle()}>
          {zh ? '金额' : 'AMOUNT'}
        </p>
        <p className="mt-2 text-center text-[48px] tabular-nums leading-none" style={paymentAmountStyle()}>
          ¥{amountYuan.toFixed(2)}
        </p>

        <div
          className="mt-12 space-y-0 rounded-2xl border shadow-[0_2px_16px_rgba(0,0,0,0.04)]"
          style={paymentCardStyle()}
        >
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex items-start justify-between gap-4 border-b px-4 py-3.5 last:border-b-0"
              style={{ borderColor: 'var(--wx-pay-card-border, rgba(0,0,0,0.06))' }}
            >
              <span className="shrink-0 text-[11px] font-medium tracking-[0.1em]" style={paymentMutedStyle()}>
                {r.label}
              </span>
              <span className="min-w-0 text-right text-[14px]" style={paymentAmountStyle()}>
                {r.value}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-[11px]" style={paymentMutedStyle()}>
          {zh ? '领取记录' : 'Claims'}
        </p>
        <div
          className="mt-3 rounded-xl border px-4 py-3 text-[13px] shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
          style={paymentCardStyle()}
        >
          {opened ? (
            <>
              <div className="flex justify-between gap-2">
                <span style={paymentAmountStyle()}>{claimRecordLabel}</span>
                <span className="tabular-nums font-medium" style={paymentAccentStyle()}>
                  ¥{amountYuan.toFixed(2)}
                </span>
              </div>
              <p className="mt-1 text-[12px]" style={paymentMutedStyle()}>
                {zh ? '已领取' : 'Opened'}
              </p>
            </>
          ) : (
            <p className="text-center text-[12px] leading-relaxed" style={paymentMutedStyle()}>
              {fromSelf
                ? zh
                  ? '对方领取后将显示在此'
                  : 'Awaiting recipient'
                : zh
                  ? '尚未拆开'
                  : 'Not opened yet'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
