import { ChevronLeft } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'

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
import { personaDb } from '../newFriendsPersona/idb'
import { DessertMenuPayPageShell } from '../dessertMenuPayUi'
import {
  DESSERT_MENU,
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
import type { RedPacketHistoryRow } from './redPacketHistoryTypes'
import { buildRedPacketHistoryLists } from './redPacketHistoryFromMessages'

type TabId = 'received' | 'sent'

function statusStyle(s: RedPacketHistoryRow['status']): CSSProperties {
  if (s === 'Opened') return { color: 'var(--wx-pay-accent, var(--wx-special-claim-accent, #9a7b4a))' }
  if (s === 'Expired') return { color: 'var(--wx-pay-muted, #a8a299)' }
  return { color: 'var(--wx-pay-muted, #7a756c)' }
}

function statusLabel(s: RedPacketHistoryRow['status'], zh: boolean): string {
  if (s === 'Opened') return zh ? '已领取' : 'Opened'
  if (s === 'Expired') return zh ? '已过期' : 'Expired'
  return zh ? '待领取' : 'Pending'
}

/**
 * 红包收发记录：从 IndexedDB 聚合；配色跟随当前主题支付皮。
 */
export function RedPacketHistoryPage({
  onBack,
  playerIdentityId,
  resolvePeer,
}: {
  onBack: () => void
  playerIdentityId: string
  resolvePeer: (characterId: string) => { remarkName: string; avatarUrl?: string }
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
  const [tab, setTab] = useState<TabId>('received')
  const [received, setReceived] = useState<RedPacketHistoryRow[]>([])
  const [sent, setSent] = useState<RedPacketHistoryRow[]>([])

  const load = useCallback(async () => {
    const pid = playerIdentityId.trim()
    if (!pid) {
      setReceived([])
      setSent([])
      return
    }
    const msgs = await personaDb.listWeChatRedPacketMessagesByPlayerIdentity(pid)
    const { received: rx, sent: tx } = buildRedPacketHistoryLists(msgs, resolvePeer)
    setReceived(rx)
    setSent(tx)
  }, [playerIdentityId, resolvePeer])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const onStorage = () => void load()
    window.addEventListener('wechat-storage-changed', onStorage)
    return () => window.removeEventListener('wechat-storage-changed', onStorage)
  }, [load])

  const list = useMemo(() => (tab === 'received' ? received : sent), [tab, received, sent])

  const tabs = (
    [
      { id: 'received' as const, label: zh ? '收到的红包' : 'Received' },
      { id: 'sent' as const, label: zh ? '发出的红包' : 'Sent' },
    ] as const
  )

  if (y2k) {
    return (
      <Y2kJellyPayPageShell title={zh ? '糖纸记录' : 'Candy Log'} onBack={onBack}>
        <div
          className="flex shrink-0 gap-0 px-4"
          style={{ borderBottom: `1px solid color-mix(in srgb, ${Y2K_JELLY.pink} 28%, transparent)` }}
        >
          {tabs.map((t) => (
            <Pressable
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="wx-y2k-jelly-press relative flex-1 py-3.5 text-center"
            >
              <span
                className="text-[13px] font-bold"
                style={{ color: tab === t.id ? Y2K_JELLY.pink : Y2K_JELLY.muted }}
              >
                {t.label}
              </span>
              {tab === t.id ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue})`,
                  }}
                />
              ) : null}
            </Pressable>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {list.length === 0 ? (
            <p className="py-12 text-center text-[14px]" style={{ color: Y2K_JELLY.muted }}>
              {zh ? '暂无糖纸记录' : 'No records yet'}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {list.map((item) => (
                <li
                  key={item.id}
                  className="px-4 py-3.5"
                  style={y2kJellySurface(Y2K_JELLY.white, {
                    border: `1.5px solid color-mix(in srgb, ${Y2K_JELLY.pink} 35%, ${Y2K_JELLY.blue})`,
                    radius: 18,
                  })}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {item.peerAvatarUrl?.trim() ? (
                        <img
                          src={item.peerAvatarUrl.trim()}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-xl object-cover"
                          style={{
                            boxShadow: `0 0 0 1.5px ${Y2K_JELLY.pink}, 0 0 0 3px ${Y2K_JELLY.blue}`,
                          }}
                        />
                      ) : (
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[16px]"
                          style={{ background: 'rgba(255,126,200,0.15)', color: Y2K_JELLY.pink }}
                        >
                          🍬
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-bold" style={{ color: Y2K_JELLY.ink }}>
                          {item.peerLabel}
                        </p>
                        <p className="mt-1 text-[12px] tabular-nums" style={{ color: Y2K_JELLY.muted }}>
                          {item.timeLabel}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className="text-[16px] font-bold tabular-nums"
                        style={{ color: Y2K_JELLY.pink }}
                      >
                        ¥{item.amountYuan.toFixed(2)}
                      </p>
                      <p
                        className="mt-0.5 text-[11px] font-bold"
                        style={{
                          color:
                            item.status === 'Opened'
                              ? Y2K_JELLY.blue
                              : item.status === 'Expired'
                                ? Y2K_JELLY.muted
                                : Y2K_JELLY.pink,
                        }}
                      >
                        {statusLabel(item.status, zh)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Y2kJellyPayPageShell>
    )
  }


  // Themed red packet history
  const HistoryShell = pool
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
  if (HistoryShell) {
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
    const sumYuan = list.reduce((acc, it) => acc + (Number.isFinite(it.amountYuan) ? it.amountYuan : 0), 0)
    return (
      <HistoryShell title={zh ? '红包记录' : 'Gift Log'} enLabel="RECORDS" onBack={onBack}>
        <div className="flex shrink-0 gap-0 px-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          {([
            { id: 'received' as const, en: 'RECEIVED', zh: zh ? '收到的红包' : 'Received' },
            { id: 'sent' as const, en: 'SENT', zh: zh ? '发出的红包' : 'Sent' },
          ]).map((t) => (
            <Pressable key={t.id} type="button" onClick={() => setTab(t.id)} className="relative flex-1 py-3.5 text-center">
              <span className="block text-[11px] uppercase tracking-[0.28em]" style={{ color: tab === t.id ? accent : muted }}>{t.en}</span>
              <span className="mt-0.5 block text-[12px] font-semibold" style={{ color: tab === t.id ? accent : muted }}>{t.zh}</span>
              {tab === t.id ? <span className="absolute bottom-0 left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full" style={{ background: accent }} /> : null}
            </Pressable>
          ))}
        </div>
        <p className="px-5 pt-3 text-[12px]" style={{ color: muted }}>{zh ? `共 ${list.length} 个 · ¥${sumYuan.toFixed(2)}` : `${list.length} · ¥${sumYuan.toFixed(2)}`}</p>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {list.length === 0 ? (
            <p className="py-14 text-center text-[15px]" style={{ color: muted }}>{zh ? '暂无红包记录' : 'No gift records'}</p>
          ) : (
            <ul>
              {list.map((item) => (
                <li key={item.id} className="flex h-[72px] items-center gap-3 border-b px-1" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                  {item.peerAvatarUrl?.trim() ? (
                    <img src={item.peerAvatarUrl.trim()} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px]" style={{ color: accent }}>🎁</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold" style={{ color: ink }}>{item.peerLabel}</p>
                    <p className="mt-0.5 text-[12px] tabular-nums" style={{ color: muted }}>{item.timeLabel}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[17px] font-bold tabular-nums" style={{ color: ink }}>
                      <span style={{ color: accent, fontSize: '0.65em' }}>¥</span>{item.amountYuan.toFixed(2)}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold" style={{ color: item.status === 'Opened' ? accent : muted }}>{statusLabel(item.status, zh)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </HistoryShell>
    )
  }

  if (dessert) {
    const sumYuan = list.reduce((acc, it) => acc + (Number.isFinite(it.amountYuan) ? it.amountYuan : 0), 0)
    return (
      <DessertMenuPayPageShell title={zh ? '红包记录' : 'Gift Log'} enLabel="RECORDS" onBack={onBack}>
        <div
          className="flex shrink-0 gap-0 px-4"
          style={{ borderBottom: `1px solid ${DESSERT_MENU.border}` }}
        >
          {(
            [
              { id: 'received' as const, en: 'RECEIVED', zh: zh ? '收到的红包' : 'Received' },
              { id: 'sent' as const, en: 'SENT', zh: zh ? '发出的红包' : 'Sent' },
            ] as const
          ).map((t) => (
            <Pressable
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="wx-dessert-menu-press relative flex-1 py-3.5 text-center"
            >
              <span
                className="block text-[11px] font-medium uppercase tracking-[0.28em]"
                style={{ color: tab === t.id ? DESSERT_MENU.primary : DESSERT_MENU.muted }}
              >
                {t.en}
              </span>
              <span
                className="mt-0.5 block text-[12px] font-semibold"
                style={{ color: tab === t.id ? DESSERT_MENU.primary : DESSERT_MENU.muted }}
              >
                {t.zh}
              </span>
              {tab === t.id ? (
                <span
                  className="absolute bottom-0 left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full"
                  style={{
                    background: DESSERT_MENU.primary,
                    transition: `transform ${DESSERT_MENU.panelMs}ms ${DESSERT_MENU.spring}`,
                  }}
                />
              ) : null}
            </Pressable>
          ))}
        </div>

        <p className="px-5 pt-3 text-[12px]" style={{ color: DESSERT_MENU.muted }}>
          {zh ? `共 ${list.length} 个 · ¥${sumYuan.toFixed(2)}` : `${list.length} · ¥${sumYuan.toFixed(2)}`}
        </p>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {list.length === 0 ? (
            <div className="flex flex-col items-center py-14">
              <span className="text-[28px] opacity-70" aria-hidden>
                🧁
              </span>
              <p className="mt-3 text-center text-[15px]" style={{ color: DESSERT_MENU.muted }}>
                {zh ? '暂无红包记录' : 'No gift records'}
              </p>
            </div>
          ) : (
            <ul className="space-y-0">
              {list.map((item) => (
                <li
                  key={item.id}
                  className="flex h-[72px] items-center gap-3 border-b px-1"
                  style={{ borderColor: DESSERT_MENU.border }}
                >
                  {item.peerAvatarUrl?.trim() ? (
                    <img
                      src={item.peerAvatarUrl.trim()}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-full object-cover"
                      style={{ border: `1px solid ${DESSERT_MENU.border}` }}
                    />
                  ) : (
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px]"
                      style={{ background: DESSERT_MENU.headerBg, color: DESSERT_MENU.primary }}
                    >
                      🎀
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold" style={{ color: DESSERT_MENU.ink }}>
                      {item.peerLabel}
                    </p>
                    <p className="mt-0.5 text-[12px] tabular-nums" style={{ color: DESSERT_MENU.muted }}>
                      {item.timeLabel}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className="text-[17px] font-bold tabular-nums"
                      style={{ color: DESSERT_MENU.ink, fontFamily: DESSERT_MENU.serif }}
                    >
                      <span style={{ color: DESSERT_MENU.primary, fontSize: '0.65em' }}>¥</span>
                      {item.amountYuan.toFixed(2)}
                    </p>
                    <p
                      className="mt-0.5 text-[11px] font-semibold"
                      style={{
                        color:
                          item.status === 'Opened'
                            ? DESSERT_MENU.matcha
                            : item.status === 'Expired'
                              ? DESSERT_MENU.muted
                              : DESSERT_MENU.primary,
                      }}
                    >
                      {statusLabel(item.status, zh)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DessertMenuPayPageShell>
    )
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      data-wx-pay-page="red-packet-history"
      style={{
        ...paymentPageShellStyle(),
        paddingTop: 'max(8px, env(safe-area-inset-top, 0px))',
      }}
    >
      <header className="flex shrink-0 items-center gap-2 border-b px-2 py-2" style={paymentHeaderStyle()}>
        <Pressable
          type="button"
          aria-label="返回"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full active:scale-[0.98]"
        >
          <ChevronLeft className="size-6" strokeWidth={1.5} style={paymentAmountStyle()} />
        </Pressable>
        <h1 className="min-w-0 flex-1 text-center text-[16px] font-medium" style={paymentAmountStyle()}>
          {zh ? '红包记录' : 'Red Packets'}
        </h1>
        <span className="w-10 shrink-0" aria-hidden />
      </header>

      <div
        className="flex shrink-0 gap-0 border-b px-4"
        style={{ borderColor: 'var(--wx-pay-header-border, #ebe6de)' }}
      >
        {tabs.map((t) => (
          <Pressable
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="relative flex-1 py-3.5 text-center active:opacity-80"
          >
            <span
              className="text-[13px] font-medium"
              style={tab === t.id ? paymentAccentStyle() : paymentMutedStyle()}
            >
              {t.label}
            </span>
            {tab === t.id ? (
              <span
                className="absolute bottom-0 left-1/2 h-0.5 w-10 -translate-x-1/2 rounded-full"
                style={{ backgroundColor: 'var(--wx-pay-accent, var(--wx-special-claim-accent, #9a7b4a))' }}
              />
            ) : null}
          </Pressable>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {list.length === 0 ? (
          <p className="py-12 text-center text-[14px]" style={paymentMutedStyle()}>
            {zh ? '暂无红包记录' : 'No records yet'}
          </p>
        ) : (
          <ul className="space-y-2">
            {list.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl border px-4 py-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
                style={paymentCardStyle()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {item.peerAvatarUrl?.trim() ? (
                      <img
                        src={item.peerAvatarUrl.trim()}
                        alt=""
                        className="h-11 w-11 shrink-0 rounded-xl border object-cover"
                        style={{ borderColor: 'var(--wx-pay-card-border, rgba(0,0,0,0.08))' }}
                      />
                    ) : (
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-[13px]"
                        style={{
                          borderColor: 'var(--wx-pay-card-border, rgba(0,0,0,0.08))',
                          background:
                            'color-mix(in srgb, var(--wx-pay-muted, #999) 12%, transparent)',
                          color: 'var(--wx-pay-muted, #c4bfb5)',
                        }}
                      >
                        ?
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-medium" style={paymentAmountStyle()}>
                        {item.peerLabel}
                      </p>
                      <p className="mt-1 text-[12px] tabular-nums" style={paymentMutedStyle()}>
                        {item.timeLabel}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[16px] font-semibold tabular-nums" style={paymentAccentStyle()}>
                      ¥{item.amountYuan.toFixed(2)}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium" style={statusStyle(item.status)}>
                      {statusLabel(item.status, zh)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
