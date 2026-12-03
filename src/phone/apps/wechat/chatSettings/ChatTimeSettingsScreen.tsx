import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import { phoneNumStyle } from '../../../types'
import {
  OTOME,
  OtomeFontFaces,
  OtomeOnOffToggle,
  OtomeTextButton,
  isOtomePresetActive,
  otomeFontStyle,
  otomeMetaStyle,
} from '../wechatBubbleOtomeUi'
import {
  Y2K_JELLY,
  Y2kJellyCandyWave,
  Y2kJellyFontFaces,
  Y2kJellyOnOffToggle,
  Y2kJellySolidButton,
  isY2kJellyPresetActive,
  y2kJellyBgGradient,
  y2kJellyFontStyle,
  y2kJellyMetaStyle,
  y2kJellySurface,
} from '../wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  PopComicFontFaces,
  PopComicOnOffToggle,
  PopComicSolidButton,
  isPopComicPresetActive,
  popComicBgLayers,
  popComicFontStyle,
  popComicHardSurface,
  popComicMetaStyle,
} from '../wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DessertMenuFontFaces,
  DessertMenuOnOffToggle,
  DessertMenuSolidButton,
  isDessertMenuPresetActive,
  dessertMenuBgLayers,
  dessertMenuFontStyle,
  dessertMenuMetaStyle,
  dessertMenuSurface,
  dessertMenuTitleStyle,
} from '../wechatBubbleDessertMenuUi'
import {
  PURE_BLACK,
  PureBlackFontFaces,
  PureBlackGhostButton,
  PureBlackOnOffToggle,
  PureBlackSolidButton,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  SAKURA_STORY,
  SakuraStoryFontFaces,
  SakuraStoryOnOffToggle,
  SakuraStorySolidButton,
  isSakuraStoryPresetActive,
  sakuraStoryBgGradient,
  sakuraStoryFontStyle,
  sakuraStoryMetaStyle,
  sakuraStorySurface,
  sakuraStoryTitleStyle,
} from '../wechatBubbleSakuraStoryUi'
import {
  SUMMER_POOL,
  SummerPoolFontFaces,
  SummerPoolOnOffToggle,
  SummerPoolSolidButton,
  SummerPoolWaveLine,
  isSummerPoolPresetActive,
  summerPoolBgGradient,
  summerPoolFontStyle,
  summerPoolMetaStyle,
} from '../wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MorandiFogFontFaces,
  MorandiFogOnOffToggle,
  MorandiFogSolidButton,
  MorandiFogWaveLine,
  isMorandiFogPresetActive,
  morandiFogBgGradient,
  morandiFogFontStyle,
  morandiFogMetaStyle,
} from '../wechatBubbleMorandiFogUi'
import {
  VAPOR,
  VaporFontFaces,
  VaporOnOffToggle,
  VaporTextButton,
  isVaporPresetActive,
  vaporDecoEnStyle,
  vaporFontStyle,
  vaporMetaStyle,
} from '../wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdFontFaces,
  NokiaLcdOnOffToggle,
  NokiaLcdSolidButton,
  isNokiaLcdPresetActive,
  nokiaLcdFontStyle,
  nokiaLcdMetaStyle,
  nokiaLcdPixelBoldStyle,
} from '../wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpFontFaces,
  WinXpOnOffToggle,
  WinXpSolidButton,
  isWinXpPresetActive,
  winXpFontStyle,
  winXpMetaStyle,
  winXpRaisedBorder,
} from '../wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008FontFaces,
  Qq2008OnOffToggle,
  Qq2008SolidButton,
  isQq2008PresetActive,
  qq2008FontStyle,
  qq2008MetaStyle,
  qq2008RaisedBorder,
} from '../wechatBubbleQq2008Ui'

import {
  messengerDialogChrome,
  messengerPalette,
  MessengerOnOffToggle,
  resolveMessengerChromeId,
} from '../messengerSecondaryChrome'
import {
  DiscordFontFaces,
  DiscordOnOffToggle,
  DiscordSolidButton,
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import { personaDb } from '../newFriendsPersona/idb'
import type { WeChatTimeConfig } from '../newFriendsPersona/types'
import {
  alignOnlineClockToLatestChatTime,
  applyOnlineChatTimeFusion,
  formatStoryTimeClockFromMs,
  isPreferSystemClockDespiteStoryFloor,
  isWeChatClockAlignedWithStoryFloor,
  isWeChatClockNearChatFloor,
  looksLikeRealWallClockMs,
  resetOnlineClockToSystemTime,
  resolveCharacterChatMessageTimeFloor,
  resolveCharacterStoryTimeFloor,
  restoreOnlineClockToStoryTime,
  syncStoryTimelineNowFromOnlineClock,
  writeStoryTimelineNowMs,
  type StoryTimeFloorInfo,
} from '../time/applyOnlineChatTimeFusion'
import {
  formatWeChatChatTimestamp,
  isCharacterTimePerceptionEnabled,
  normalizeWeChatTimeConfig,
  parseDateTimeLocalValue,
  resolveWeChatCurrentTimeMs,
  toDateTimeLocalValue,
} from '../time/wechatTimeUtils'
import { useWeChatCurrentTime } from '../time/useWeChatCurrentTime'
import {
  composeStoryTimelineCalendarAnchorLabel,
  formatGregorianStoryDayFromMs,
} from '../memory/storyTimelineTypes'

/** 默认主题：对齐全局「时间同步」页的微信设置风（白卡片 / 浅灰底 / 黑字） */
const ink = {
  soft: '#111111',
  mid: '#333333',
  mute: '#888888',
  line: '#e5e5e5',
  wash: '#f9f9f9',
  card: '#ffffff',
  sheet: '#f9f9f9',
  hint: '#888888',
} as const

function WxSwitch({
  on,
  onToggle,
  disabled,
}: {
  on: boolean
  onToggle: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={onToggle}
      className="relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200 disabled:opacity-45"
      style={{ backgroundColor: on ? '#000000' : '#cccccc' }}
    >
      <span
        className="absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-[left] duration-200 ease-out"
        style={{ left: on ? 26 : 4 }}
      />
    </button>
  )
}

function multiplierText(multiplier: number) {
  return `1 : ${Math.round(multiplier)}`
}

function useTimeSettingsDialogChrome() {
  const { state } = useCustomization()
  const theme = state.wechatTheme
  if (isOtomePresetActive(theme)) {
    return {
      overlay: 'rgba(90,40,60,0.32)',
      cardBg: OTOME.white,
      cardBorder: OTOME.softStroke,
      radius: 20,
      title: OTOME.ink,
      body: OTOME.muted,
      ghostBg: OTOME.softPink,
      ghostBorder: OTOME.softStroke,
      ghostText: OTOME.ink,
      primaryBg: OTOME.accent,
      primaryText: OTOME.white,
    }
  }
  if (isY2kJellyPresetActive(theme)) {
    return {
      overlay: 'rgba(255,126,200,0.28)',
      cardBg: Y2K_JELLY.white,
      cardBorder: 'rgba(255,126,200,0.35)',
      radius: 20,
      title: Y2K_JELLY.ink,
      body: Y2K_JELLY.muted,
      ghostBg: '#FFF0F8',
      ghostBorder: 'rgba(255,126,200,0.35)',
      ghostText: Y2K_JELLY.ink,
      primaryBg: Y2K_JELLY.pink,
      primaryText: Y2K_JELLY.white,
    }
  }
  if (isPopComicPresetActive(theme)) {
    return {
      overlay: 'rgba(17,17,17,0.34)',
      cardBg: POP_COMIC.white,
      cardBorder: POP_COMIC.ink,
      radius: 8,
      title: POP_COMIC.ink,
      body: POP_COMIC.ink,
      ghostBg: POP_COMIC.yellow,
      ghostBorder: POP_COMIC.ink,
      ghostText: POP_COMIC.ink,
      primaryBg: POP_COMIC.primary,
      primaryText: POP_COMIC.white,
    }
  }
  if (isDessertMenuPresetActive(theme)) {
    return {
      overlay: 'rgba(90,58,46,0.3)',
      cardBg: DESSERT_MENU.white,
      cardBorder: DESSERT_MENU.border,
      radius: 18,
      title: DESSERT_MENU.ink,
      body: DESSERT_MENU.muted,
      ghostBg: DESSERT_MENU.bg,
      ghostBorder: DESSERT_MENU.border,
      ghostText: DESSERT_MENU.ink,
      primaryBg: DESSERT_MENU.primary,
      primaryText: DESSERT_MENU.white,
    }
  }
  if (isSummerPoolPresetActive(theme)) {
    return {
      overlay: 'rgba(14,59,82,0.34)',
      cardBg: SUMMER_POOL.white,
      cardBorder: 'rgba(29,167,224,0.28)',
      radius: 20,
      title: SUMMER_POOL.ink,
      body: SUMMER_POOL.muted,
      ghostBg: '#E8F8FF',
      ghostBorder: 'rgba(29,167,224,0.28)',
      ghostText: SUMMER_POOL.ink,
      primaryBg: SUMMER_POOL.primary,
      primaryText: SUMMER_POOL.white,
    }
  }
  if (isMorandiFogPresetActive(theme)) {
    return {
      overlay: 'rgba(74,69,64,0.34)',
      cardBg: MORANDI_FOG.softWhite,
      cardBorder: 'rgba(155,148,140,0.28)',
      radius: 16,
      title: MORANDI_FOG.ink,
      body: MORANDI_FOG.muted,
      ghostBg: MORANDI_FOG.panel,
      ghostBorder: 'rgba(155,148,140,0.28)',
      ghostText: MORANDI_FOG.ink,
      primaryBg: MORANDI_FOG.fogBlue,
      primaryText: MORANDI_FOG.softWhite,
    }
  }
  if (isSakuraStoryPresetActive(theme)) {
    return {
      overlay: 'rgba(90,61,72,0.34)',
      cardBg: SAKURA_STORY.white,
      cardBorder: SAKURA_STORY.glassBorder,
      radius: 20,
      title: SAKURA_STORY.ink,
      body: SAKURA_STORY.muted,
      ghostBg: SAKURA_STORY.bgTop,
      ghostBorder: SAKURA_STORY.glassBorder,
      ghostText: SAKURA_STORY.ink,
      primaryBg: SAKURA_STORY.accent,
      primaryText: SAKURA_STORY.white,
    }
  }
  if (isPureBlackPresetActive(theme)) {
    return {
      overlay: 'rgba(0,0,0,0.62)',
      cardBg: PURE_BLACK.surface,
      cardBorder: PURE_BLACK.line,
      radius: 16,
      title: PURE_BLACK.ink,
      body: PURE_BLACK.muted,
      ghostBg: PURE_BLACK.elevate,
      ghostBorder: PURE_BLACK.line,
      ghostText: PURE_BLACK.ink,
      primaryBg: PURE_BLACK.white,
      primaryText: PURE_BLACK.bg,
    }
  }
  if (isVaporPresetActive(theme)) {
    return {
      overlay: 'rgba(13,6,24,0.55)',
      cardBg: VAPOR.page,
      cardBorder: VAPOR.softCyan,
      radius: 8,
      title: VAPOR.cyan,
      body: VAPOR.ink,
      ghostBg: VAPOR.bg,
      ghostBorder: VAPOR.softCyan,
      ghostText: VAPOR.ink,
      primaryBg: VAPOR.cyan,
      primaryText: VAPOR.bg,
    }
  }
  {
    const mid = resolveMessengerChromeId(theme)
    if (mid) return messengerDialogChrome(messengerPalette(mid))
  }
  return {
    overlay: 'rgba(0,0,0,0.55)',
    cardBg: '#ffffff',
    cardBorder: '#e5e5e5',
    radius: 16,
    title: '#111111',
    body: '#333333',
    ghostBg: '#f9f9f9',
    ghostBorder: '#e5e5e5',
    ghostText: '#111111',
    primaryBg: '#000000',
    primaryText: '#ffffff',
  }
}

function SoftDialogShell({
  children,
  onBackdrop,
  confirming,
}: {
  children: ReactNode
  onBackdrop: () => void
  confirming?: boolean
}) {
  const chrome = useTimeSettingsDialogChrome()
  return (
    <div
      className="fixed inset-0 z-[1260] flex items-center justify-center px-5"
      style={{ backgroundColor: chrome.overlay }}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !confirming) onBackdrop()
      }}
    >
      <div
        className="w-full max-w-[360px] overflow-hidden border shadow-[0_16px_48px_rgba(0,0,0,0.16)]"
        style={{
          borderColor: chrome.cardBorder,
          backgroundColor: chrome.cardBg,
          borderRadius: chrome.radius,
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

function SoftGhostBtn({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  const chrome = useTimeSettingsDialogChrome()
  return (
    <Pressable
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-11 flex-1 items-center justify-center rounded-full border text-[14px] font-medium transition-opacity active:opacity-80 disabled:opacity-50 ${className}`}
      style={{
        borderColor: chrome.ghostBorder,
        color: chrome.ghostText,
        backgroundColor: chrome.ghostBg,
      }}
    >
      {children}
    </Pressable>
  )
}

function SoftPrimaryBtn({
  children,
  onClick,
  disabled,
  className = '',
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  const chrome = useTimeSettingsDialogChrome()
  return (
    <Pressable
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-11 flex-1 items-center justify-center rounded-full text-[14px] font-medium transition-opacity active:opacity-88 disabled:opacity-50 ${className}`}
      style={{ backgroundColor: chrome.primaryBg, color: chrome.primaryText }}
    >
      {children}
    </Pressable>
  )
}

function TimeUnsavedDialog({
  open,
  onCancel,
  onDiscard,
  onSave,
}: {
  open: boolean
  onCancel: () => void
  onDiscard: () => void
  onSave: () => void
}) {
  const chrome = useTimeSettingsDialogChrome()
  if (!open) return null
  return (
    <SoftDialogShell onBackdrop={onCancel}>
      <div className="px-6 pb-3 pt-6 text-center">
        <h2 className="text-[16px] font-semibold tracking-wide" style={{ color: chrome.title }}>
          未保存修改
        </h2>
        <p className="mt-2.5 text-[13px] leading-6" style={{ color: chrome.body }}>
          你有未保存的时间设置，确定要退出吗？未保存的内容将会丢失。
        </p>
      </div>
      <div className="flex flex-col gap-2.5 px-5 pb-5 pt-2">
        <SoftPrimaryBtn onClick={onSave}>保存并退出</SoftPrimaryBtn>
        <div className="flex gap-2.5">
          <SoftGhostBtn onClick={onCancel}>取消</SoftGhostBtn>
          <SoftGhostBtn onClick={onDiscard}>不保存退出</SoftGhostBtn>
        </div>
      </div>
    </SoftDialogShell>
  )
}

function ResetSystemClockDialog({
  open,
  onCancel,
  onConfirm,
  confirming,
}: {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
  confirming?: boolean
}) {
  const chrome = useTimeSettingsDialogChrome()
  if (!open) return null
  return (
    <SoftDialogShell onBackdrop={onCancel} confirming={confirming}>
      <div className="px-6 pb-3 pt-6 text-center">
        <h2 className="text-[16px] font-semibold tracking-wide" style={{ color: chrome.title }}>
          重置为手机系统时间
        </h2>
        <p className="mt-2.5 text-[13px] leading-6" style={{ color: chrome.body }}>
          将把本角色线上「现在」改回手机当前时间（例如 2026 年），并解除剧情锚点锁定，不会再被对话里的剧情年月日拽走。
        </p>
        <p className="mt-2 text-[13px] leading-6" style={{ color: chrome.body }}>
          历史气泡若已按剧情钟落在更晚年份，新消息落库时仍会排在会话末尾（时间戳 ≥ 最后一条），但设置页与 AI 注入的「现在」以手机时间为准。
        </p>
        <p className="mt-2 text-[13px] leading-6" style={{ color: chrome.body }}>
          不会自动改写线下摘要或约会剧情正文。若要跟剧情日历，请用「对齐到最新剧情时间」。
        </p>
      </div>
      <div className="flex gap-2.5 px-5 pb-5 pt-2">
        <SoftGhostBtn disabled={confirming} onClick={onCancel}>
          取消
        </SoftGhostBtn>
        <SoftPrimaryBtn disabled={confirming} onClick={onConfirm}>
          {confirming ? '处理中…' : '确认重置'}
        </SoftPrimaryBtn>
      </div>
    </SoftDialogShell>
  )
}

function RestoreStoryClockDialog({
  open,
  storyLabel,
  onCancel,
  onConfirm,
  confirming,
}: {
  open: boolean
  storyLabel: string
  onCancel: () => void
  onConfirm: () => void
  confirming?: boolean
}) {
  const chrome = useTimeSettingsDialogChrome()
  if (!open) return null
  const label = storyLabel.trim() || '当前剧情锚点'
  return (
    <SoftDialogShell onBackdrop={onCancel} confirming={confirming}>
      <div className="px-6 pb-3 pt-6 text-center">
        <h2 className="text-[16px] font-semibold tracking-wide" style={{ color: chrome.title }}>
          对齐到最新剧情时间
        </h2>
        <p className="mt-2.5 text-[13px] leading-6" style={{ color: chrome.body }}>
          将把本角色线上时间对齐到最新剧情锚点（约会剧情 / 线下摘要），并恢复剧情对线上时钟的锁定。
        </p>
        <p className="mt-2 text-[13px] leading-6" style={{ color: chrome.title }}>
          目标：{label}
        </p>
        {label === '暂无剧情锚点' ? (
          <p className="mt-2 text-[12px] leading-5" style={{ color: chrome.body }}>
            当前没有可用剧情时间点时，确认后会提示无法对齐。
          </p>
        ) : null}
      </div>
      <div className="flex gap-2.5 px-5 pb-5 pt-2">
        <SoftGhostBtn disabled={confirming} onClick={onCancel}>
          取消
        </SoftGhostBtn>
        <SoftPrimaryBtn disabled={confirming} onClick={onConfirm}>
          {confirming ? '处理中…' : '确认对齐'}
        </SoftPrimaryBtn>
      </div>
    </SoftDialogShell>
  )
}

function AlignLatestChatClockDialog({
  open,
  chatLabel,
  onCancel,
  onConfirm,
  confirming,
}: {
  open: boolean
  chatLabel: string
  onCancel: () => void
  onConfirm: () => void
  confirming?: boolean
}) {
  const chrome = useTimeSettingsDialogChrome()
  if (!open) return null
  const label = chatLabel.trim() || '最近一条私聊消息'
  return (
    <SoftDialogShell onBackdrop={onCancel} confirming={confirming}>
      <div className="px-6 pb-3 pt-6 text-center">
        <h2 className="text-[16px] font-semibold tracking-wide" style={{ color: chrome.title }}>
          对齐到最新线上对话时间
        </h2>
        <p className="mt-2.5 text-[13px] leading-6" style={{ color: chrome.body }}>
          将线上「现在」拨到本会话最后一条消息附近。适合隔了几小时才回来、仍想接着上一句聊，避免显得晾了很久。
        </p>
        <p className="mt-2 text-[13px] leading-6" style={{ color: chrome.title }}>
          目标：{label}
        </p>
        {label === '暂无私聊消息' ? (
          <p className="mt-2 text-[12px] leading-5" style={{ color: chrome.body }}>
            当前没有私聊消息时，确认后会提示无法对齐。
          </p>
        ) : null}
      </div>
      <div className="flex gap-2.5 px-5 pb-5 pt-2">
        <SoftGhostBtn disabled={confirming} onClick={onCancel}>
          取消
        </SoftGhostBtn>
        <SoftPrimaryBtn disabled={confirming} onClick={onConfirm}>
          {confirming ? '处理中…' : '确认对齐'}
        </SoftPrimaryBtn>
      </div>
    </SoftDialogShell>
  )
}

export function ChatTimeSettingsScreen({
  open,
  characterId,
  peerDisplayName,
  onClose,
}: {
  open: boolean
  characterId: string
  peerDisplayName: string
  onClose: () => void
}) {
  const { state } = useCustomization()
  const disableTransitions = state.ui.disablePageTransitions
  const otomeChrome = isOtomePresetActive(state.wechatTheme)
  const y2kJellyChrome = !otomeChrome && isY2kJellyPresetActive(state.wechatTheme)
  const popComicChrome =
    !otomeChrome && !y2kJellyChrome && isPopComicPresetActive(state.wechatTheme)
  const dessertMenuChrome =
    !otomeChrome && !y2kJellyChrome && !popComicChrome && isDessertMenuPresetActive(state.wechatTheme)
  const summerPoolChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    isSummerPoolPresetActive(state.wechatTheme)
  const morandiFogChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    isMorandiFogPresetActive(state.wechatTheme)
  const sakuraStoryChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlackChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    isPureBlackPresetActive(state.wechatTheme)
  const discordChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    isDiscordPresetActive(state.wechatTheme)
  const discordNight = isDiscordNightMode(state.wechatTheme)
  const discordPal = resolveDiscordPalette(discordNight)
  const vaporChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcdChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    isNokiaLcdPresetActive(state.wechatTheme)
  const winXpChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    isWinXpPresetActive(state.wechatTheme)
  const qq2008Chrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)
  const messengerChromeId =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome
      ? resolveMessengerChromeId(state.wechatTheme)
      : null
  const messengerPal = messengerChromeId ? messengerPalette(messengerChromeId) : null
  /** 无主题预设：全屏实心微信灰白皮，不走半透明底栏浮层 */
  const classicChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome &&
    !messengerChromeId
  const { currentTimeMs, reload } = useWeChatCurrentTime({ characterId })
  const [form, setForm] = useState<WeChatTimeConfig>(() => normalizeWeChatTimeConfig())
  const [timePerceptionEnabled, setTimePerceptionEnabled] = useState(true)
  const [storyFloor, setStoryFloor] = useState<StoryTimeFloorInfo>({
    label: '',
    floorMs: null,
    hasFloor: false,
  })
  const [chatFloorMs, setChatFloorMs] = useState<number | null>(null)
  const [floorHint, setFloorHint] = useState('')
  const [savedSnapshot, setSavedSnapshot] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false)
  const [alignChatConfirmOpen, setAlignChatConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [aligningChat, setAligningChat] = useState(false)
  const [preferSystemClock, setPreferSystemClock] = useState(false)

  const lockedByStory = !preferSystemClock && storyFloor.hasFloor && storyFloor.floorMs != null

  const load = useCallback(async () => {
    const cid = characterId.trim()
    if (!cid) return
    const [gs, row, floor, chatFloor] = await Promise.all([
      personaDb.getGlobalSettings(),
      personaDb.getCharacterTimeSettings(cid),
      resolveCharacterStoryTimeFloor(cid),
      resolveCharacterChatMessageTimeFloor(cid),
    ])
    setChatFloorMs(chatFloor.hasFloor ? chatFloor.floorMs : null)
    let config = normalizeWeChatTimeConfig(row?.config ?? gs.globalTimeConfig)
    let perception = isCharacterTimePerceptionEnabled(row)
    const preferSystem = isPreferSystemClockDespiteStoryFloor(row)
    let hint = ''
    setPreferSystemClock(preferSystem)
    if (!preferSystem && floor.hasFloor && floor.floorMs != null) {
      perception = true
      const live = resolveWeChatCurrentTimeMs(config)
      const aligned = isWeChatClockAlignedWithStoryFloor(live, floor.floorMs, config.mode, {
        customBaseTime: config.customBaseTime,
      })
      if (!aligned) {
        const intentionalAdvance =
          config.mode === 'custom' &&
          Number.isFinite(config.customBaseTime) &&
          config.customBaseTime > floor.floorMs &&
          !looksLikeRealWallClockMs(config.customBaseTime) &&
          live - floor.floorMs <= 5 * 365 * 86_400_000

        if (intentionalAdvance) {
          // 用户已把线上时钟推到更远的故事日（如 26→27）：写入剧情轴，勿打回旧锚点
          config = normalizeWeChatTimeConfig({
            ...config,
            mode: 'custom',
            customBaseTime: live,
            customAnchorRealTime: Date.now(),
          })
          await applyOnlineChatTimeFusion({
            characterId: cid,
            chosenTimeMs: live,
            timeMultiplier: config.timeMultiplier,
            timePerceptionEnabled: true,
            mode: 'custom',
          })
          hint = '已将剧情轴「当前锚点」同步到线上时间'
          const nextFloor = await resolveCharacterStoryTimeFloor(cid)
          setStoryFloor(nextFloor.hasFloor ? nextFloor : floor)
        } else if (
          chatFloor.hasFloor &&
          chatFloor.floorMs != null &&
          isWeChatClockNearChatFloor(config, chatFloor.floorMs)
        ) {
          // 用户刚「对齐到最新线上对话」：允许相对更高剧情锚点回退，禁止再抬回旧「现在」
          const target = chatFloor.floorMs
          const chatLabel = new Date(target).toLocaleString('zh-CN', { hour12: false })
          config = normalizeWeChatTimeConfig({
            ...config,
            mode: 'custom',
            customBaseTime: target,
            customAnchorRealTime: Date.now(),
          })
          try {
            await writeStoryTimelineNowMs(cid, target)
          } catch {
            /* ignore */
          }
          hint = `已对齐到最新线上对话时间：${chatLabel}`
          setStoryFloor({
            label: chatLabel,
            floorMs: target,
            hasFloor: true,
          })
        } else {
          // 有剧情锚点时，线上「现在」须落在剧情日历上（默认=锚点）；不能拿真实墙钟 Math.max 糊弄
          config = normalizeWeChatTimeConfig({
            ...config,
            mode: 'custom',
            customBaseTime: floor.floorMs,
            customAnchorRealTime: Date.now(),
          })
          await applyOnlineChatTimeFusion({
            characterId: cid,
            chosenTimeMs: floor.floorMs,
            timeMultiplier: config.timeMultiplier,
            timePerceptionEnabled: true,
            mode: 'custom',
          })
          hint = '已按剧情时间点对齐线上当前时间，可再往后调'
          const nextFloor = await resolveCharacterStoryTimeFloor(cid)
          setStoryFloor(nextFloor.hasFloor ? nextFloor : floor)
        }
      } else if (config.customBaseTime < floor.floorMs) {
        config = normalizeWeChatTimeConfig({
          ...config,
          mode: 'custom',
          customBaseTime: floor.floorMs,
          customAnchorRealTime: Date.now(),
        })
        hint = '不能早于剧情时间点，已钳制到剧情锚点'
        setStoryFloor(floor)
      } else {
        // 线上时钟已流逝：把剧情「现在」推到同一时刻，设置页与 AI 注入一致
        await syncStoryTimelineNowFromOnlineClock({
          characterId: cid,
          liveTimeMs: live,
        })
        const nextFloor = await resolveCharacterStoryTimeFloor(cid)
        setStoryFloor(nextFloor.hasFloor ? nextFloor : floor)
      }
    } else {
      setStoryFloor(floor)
      if (preferSystem) {
        hint = '已解除剧情锁定：线上「现在」跟随手机系统时间；线下摘要请自行核对'
      }
    }
    if (chatFloor.hasFloor && chatFloor.floorMs != null && !preferSystem) {
      const liveAfter = resolveWeChatCurrentTimeMs(config)
      if (liveAfter < chatFloor.floorMs) {
        config = normalizeWeChatTimeConfig({
          ...config,
          mode: 'custom',
          customBaseTime: chatFloor.floorMs,
          customAnchorRealTime: Date.now(),
        })
        hint = '不能早于本会话最后一条消息时间，已对齐到消息之后'
      } else if (!hint) {
        hint = '若只想缩短「隔了很久才回」的体感：直接把时间拨到最后一条消息附近即可，不必先重置为系统时间'
      }
    } else if (preferSystem && !hint) {
      hint = '已解除剧情锁定：线上「现在」跟随手机系统时间'
    }
    setForm(config)
    setTimePerceptionEnabled(perception)
    setFloorHint(hint)
    setSavedSnapshot(JSON.stringify({ config, timePerceptionEnabled: perception }))
    void reload()
  }, [characterId, reload])

  useEffect(() => {
    if (!open) return
    void load()
  }, [load, open])

  const dirty =
    savedSnapshot !==
    JSON.stringify({ config: normalizeWeChatTimeConfig(form), timePerceptionEnabled })

  const setChosenTime = useCallback(
    (rawMs: number) => {
      let next = rawMs
      // 已脱离剧情、跟手机墙钟时：不要用「剧情戳消息」把拨钟再次抬回 2028
      const floors = [
        lockedByStory ? storyFloor.floorMs : null,
        preferSystemClock ? null : chatFloorMs,
      ].filter((x): x is number => typeof x === 'number' && Number.isFinite(x))
      const hardFloor = floors.length ? Math.max(...floors) : null
      if (hardFloor != null && next < hardFloor) {
        next = hardFloor
        setFloorHint(
          chatFloorMs != null && hardFloor === chatFloorMs
            ? '不能早于本会话最后一条消息，已钳制到消息之后'
            : '不能早于剧情时间点，已钳制到剧情锚点',
        )
      } else {
        setFloorHint('')
      }
      setForm((prev) => ({
        ...prev,
        mode: 'custom',
        customBaseTime: next,
        customAnchorRealTime: Date.now(),
      }))
    },
    [chatFloorMs, lockedByStory, preferSystemClock, storyFloor.floorMs],
  )

  const save = useCallback(async () => {
    if (saving) return
    setSaving(true)
    try {
      // 必须用流动中的「现在」作为新基点；若写 form.customBaseTime 会把已流逝的时间拨回保存前的起点
      const liveNow = resolveWeChatCurrentTimeMs(form)
      const result = await applyOnlineChatTimeFusion({
        characterId,
        chosenTimeMs: liveNow,
        timeMultiplier: form.timeMultiplier,
        timePerceptionEnabled: lockedByStory ? true : timePerceptionEnabled,
        mode: lockedByStory ? 'custom' : form.mode,
      })
      if (result.clamped) {
        setFloorHint(
          chatFloorMs != null && result.chosenTimeMs === chatFloorMs
            ? '不能早于本会话最后一条消息，已钳制到消息之后'
            : '不能早于剧情/会话时间下限，已自动钳制',
        )
      }
      const nextForm = normalizeWeChatTimeConfig({
        mode: lockedByStory || form.mode === 'custom' ? 'custom' : form.mode,
        customBaseTime: result.chosenTimeMs,
        customAnchorRealTime: Date.now(),
        timeMultiplier: form.timeMultiplier,
      })
      const perception = lockedByStory ? true : timePerceptionEnabled
      setForm(nextForm)
      setTimePerceptionEnabled(perception)
      setSavedSnapshot(JSON.stringify({ config: nextForm, timePerceptionEnabled: perception }))
      if (result.advancedStory) {
        setStoryFloor({
          label: result.storyLabel,
          floorMs: result.chosenTimeMs,
          hasFloor: true,
        })
      }
      void reload()
    } finally {
      setSaving(false)
    }
  }, [characterId, chatFloorMs, form, lockedByStory, reload, saving, timePerceptionEnabled])

  const requestClose = useCallback(() => {
    if (dirty) {
      setConfirmOpen(true)
      return
    }
    onClose()
  }, [dirty, onClose])

  const handleSaveAndExit = useCallback(async () => {
    await save()
    setConfirmOpen(false)
    onClose()
  }, [onClose, save])

  const handleRestoreToStoryTime = useCallback(async () => {
    if (restoring || resetting || aligningChat) return
    setRestoring(true)
    try {
      const result = await restoreOnlineClockToStoryTime(characterId)
      setRestoreConfirmOpen(false)
      setPreferSystemClock(false)
      setFloorHint(
        result.storyLabel.trim()
          ? `已对齐到最新剧情时间：${result.storyLabel.trim()}`
          : '已对齐到最新剧情时间',
      )
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      setFloorHint(msg === 'no_story_floor' ? '暂无可对齐的剧情时间点' : '对齐失败，请稍后重试')
      setRestoreConfirmOpen(false)
    } finally {
      setRestoring(false)
    }
  }, [aligningChat, characterId, load, resetting, restoring])

  const handleAlignToLatestChat = useCallback(async () => {
    if (aligningChat || resetting || restoring) return
    setAligningChat(true)
    try {
      const result = await alignOnlineClockToLatestChatTime(characterId)
      setAlignChatConfirmOpen(false)
      setPreferSystemClock(false)
      setFloorHint(`已对齐到最新线上对话时间：${result.label}`)
      await load()
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      setFloorHint(msg === 'no_chat_floor' ? '暂无可用的线上对话时间' : '对齐失败，请稍后重试')
      setAlignChatConfirmOpen(false)
    } finally {
      setAligningChat(false)
    }
  }, [aligningChat, characterId, load, resetting, restoring])

  const handleResetToSystemTime = useCallback(async () => {
    if (resetting || restoring || aligningChat) return
    setResetting(true)
    try {
      await resetOnlineClockToSystemTime(characterId)
      setResetConfirmOpen(false)
      setPreferSystemClock(true)
      setFloorHint('已重置为手机系统时间，并解除剧情锚点锁定')
      await load()
    } finally {
      setResetting(false)
    }
  }, [aligningChat, characterId, load, resetting, restoring])

  // currentTimeMs 每秒 tick；system 模式必须走墙钟，勿回落到库里未保存的 custom 基点
  const displayLiveMs = useMemo(() => {
    if (lockedByStory || form.mode === 'custom') {
      return resolveWeChatCurrentTimeMs(form)
    }
    return Date.now()
  }, [currentTimeMs, form, lockedByStory])

  /** 聊天时间戳预览：相对「当前线上现在」的几种常见展示 */
  const timestampPreviewRows = useMemo(() => {
    const now = displayLiveMs
    if (!Number.isFinite(now) || now <= 0) {
      return [{ label: '示例', stamp: '—' }]
    }
    const samples: Array<{ label: string; offsetMs: number }> = [
      { label: '今天 · 刚才', offsetMs: -2 * 60_000 },
      { label: '昨天', offsetMs: -26 * 60 * 60_000 },
      { label: '一周前', offsetMs: -7 * 24 * 60 * 60_000 },
      { label: '更早', offsetMs: -40 * 24 * 60 * 60_000 },
    ]
    return samples.map((s) => ({
      label: s.label,
      stamp: formatWeChatChatTimestamp(now + s.offsetMs, now),
    }))
  }, [displayLiveMs])

  const effectiveMinMs = useMemo(() => {
    const floors = [
      lockedByStory ? storyFloor.floorMs : null,
      preferSystemClock ? null : chatFloorMs,
    ].filter((x): x is number => typeof x === 'number' && Number.isFinite(x))
    return floors.length ? Math.max(...floors) : null
  }, [chatFloorMs, lockedByStory, preferSystemClock, storyFloor.floorMs])
  const minLocal = effectiveMinMs != null ? toDateTimeLocalValue(effectiveMinMs) : undefined

  /** 剧情时间点与线上「现在」同步流逝（有锚点时） */
  const liveStoryLabel = useMemo(() => {
    if (!lockedByStory) return ''
    const ms =
      storyFloor.floorMs != null && displayLiveMs < storyFloor.floorMs
        ? storyFloor.floorMs
        : displayLiveMs
    return composeStoryTimelineCalendarAnchorLabel({
      story_day: formatGregorianStoryDayFromMs(ms),
      story_time: formatStoryTimeClockFromMs(ms),
    }).trim()
  }, [displayLiveMs, lockedByStory, storyFloor.floorMs])
  const storyTimeDisplay = liveStoryLabel || storyFloor.label.trim() || '暂无剧情时间点'
  const latestChatLabel =
    typeof chatFloorMs === 'number' && Number.isFinite(chatFloorMs)
      ? new Date(chatFloorMs).toLocaleString('zh-CN', { hour12: false })
      : '暂无私聊消息'
  const storyAlignTargetLabel = storyFloor.label.trim() || '暂无剧情锚点'
  const actionsBusy = saving || resetting || restoring || aligningChat
  /** 设定框与「当前线上时间」同源，避免 system 模式下仍显示旧的 customBaseTime */
  const chosenTimeInputMs =
    lockedByStory || form.mode === 'custom' ? resolveWeChatCurrentTimeMs(form) : displayLiveMs

  const sheetBorder = otomeChrome
    ? OTOME.softPink
    : y2kJellyChrome
      ? Y2K_JELLY.pink
      : popComicChrome
        ? POP_COMIC.ink
        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(29,167,224,0.28)'
        : morandiFogChrome
          ? 'rgba(155,148,140,0.28)'
        : sakuraStoryChrome
          ? SAKURA_STORY.glassBorder
        : pureBlackChrome
          ? PURE_BLACK.line
        : discordChrome
          ? discordPal.line
        : vaporChrome
          ? VAPOR.cyan
          : nokiaLcdChrome
            ? NOKIA_LCD.ink
            : winXpChrome
              ? WIN_XP.faceDk
              : qq2008Chrome
                ? QQ_2008.face
                : messengerPal
                  ? messengerPal.headerBorder
                : ink.line
  const sheetBg = otomeChrome
    ? OTOME.bg
    : y2kJellyChrome
      ? Y2K_JELLY.bgTop
      : popComicChrome
        ? POP_COMIC.yellow
        : dessertMenuChrome
          ? DESSERT_MENU.bg
        : summerPoolChrome
          ? SUMMER_POOL.bgTop
        : morandiFogChrome
          ? MORANDI_FOG.bg
        : sakuraStoryChrome
          ? SAKURA_STORY.bgTop
        : pureBlackChrome
          ? PURE_BLACK.bg
        : discordChrome
          ? discordPal.chatBg
        : vaporChrome
          ? VAPOR.bg
          : nokiaLcdChrome
            ? NOKIA_LCD.lite
            : winXpChrome
              ? WIN_XP.face
              : qq2008Chrome
                ? QQ_2008.face
                : messengerPal
                  ? messengerPal.pageBg
                : ink.sheet
  const cardBorder = otomeChrome
    ? OTOME.softStroke
    : y2kJellyChrome
      ? 'rgba(255,126,200,0.35)'
      : popComicChrome
        ? POP_COMIC.ink
        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(29,167,224,0.22)'
        : morandiFogChrome
          ? 'rgba(155,148,140,0.22)'
        : sakuraStoryChrome
          ? SAKURA_STORY.glassBorder
        : pureBlackChrome
          ? PURE_BLACK.line
        : discordChrome
          ? discordPal.line
        : vaporChrome
          ? VAPOR.softCyan
          : nokiaLcdChrome
            ? NOKIA_LCD.ink
            : winXpChrome
              ? WIN_XP.faceDark
              : qq2008Chrome
                ? QQ_2008.faceDark
                : messengerPal
                  ? messengerPal.cardBorder
                : ink.line
  const cardBg = otomeChrome
    ? OTOME.white
    : y2kJellyChrome
      ? Y2K_JELLY.white
      : popComicChrome
        ? POP_COMIC.white
        : dessertMenuChrome
          ? DESSERT_MENU.white
        : summerPoolChrome
          ? SUMMER_POOL.white
        : morandiFogChrome
          ? MORANDI_FOG.softWhite
        : sakuraStoryChrome
          ? SAKURA_STORY.white
        : pureBlackChrome
          ? PURE_BLACK.surface
        : discordChrome
          ? discordPal.surface
        : vaporChrome
          ? VAPOR.page
          : nokiaLcdChrome
            ? NOKIA_LCD.bg
            : winXpChrome
              ? WIN_XP.white
              : qq2008Chrome
                ? QQ_2008.white
                : messengerPal
                  ? messengerPal.cardBg
                : ink.card
  const washBg = otomeChrome
    ? OTOME.softPink
    : y2kJellyChrome
      ? Y2K_JELLY.track
      : popComicChrome
        ? POP_COMIC.yellow
        : dessertMenuChrome
          ? DESSERT_MENU.headerBg
        : summerPoolChrome
          ? SUMMER_POOL.track
        : morandiFogChrome
          ? MORANDI_FOG.track
        : sakuraStoryChrome
          ? 'rgba(245,163,184,0.16)'
        : pureBlackChrome
          ? PURE_BLACK.elevate
        : discordChrome
          ? discordPal.deep
        : vaporChrome
          ? VAPOR.track
          : nokiaLcdChrome
            ? NOKIA_LCD.lite
            : winXpChrome
              ? WIN_XP.track
              : qq2008Chrome
                ? QQ_2008.track
                : messengerPal
                  ? messengerPal.track
                : ink.wash
  const titleStyle = otomeChrome
    ? otomeFontStyle({ fontSize: 17, fontWeight: 600 })
    : y2kJellyChrome
      ? y2kJellyFontStyle({ fontSize: 17, fontWeight: 700 })
      : popComicChrome
        ? popComicFontStyle({ fontSize: 17, fontWeight: 900, textTransform: 'uppercase' })
        : dessertMenuChrome
          ? dessertMenuTitleStyle({ fontSize: 17 })
        : summerPoolChrome
          ? summerPoolFontStyle({ fontSize: 17, fontWeight: 700 })
        : morandiFogChrome
          ? morandiFogFontStyle({ fontSize: 17, fontWeight: 700 })
        : sakuraStoryChrome
          ? sakuraStoryTitleStyle({ fontSize: 17, color: SAKURA_STORY.deep })
        : pureBlackChrome
          ? pureBlackFontStyle({ fontSize: 17, fontWeight: 600, color: PURE_BLACK.ink })
        : discordChrome
          ? discordFontStyle({ fontSize: 17, fontWeight: 600, color: discordPal.title })
        : vaporChrome
          ? vaporFontStyle({
              fontSize: 16,
              color: VAPOR.cyan,
              textShadow: `0 0 8px ${VAPOR.cyan}`,
            })
          : nokiaLcdChrome
            ? nokiaLcdFontStyle({ fontSize: 16, fontWeight: 700 })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 16, fontWeight: 700 })
              : qq2008Chrome
                ? qq2008FontStyle({ fontSize: 16, fontWeight: 700 })
                : messengerPal
                  ? {
                      fontFamily: messengerPal.font,
                      fontSize: 17,
                      fontWeight: 600,
                      color: messengerPal.headerText,
                    }
                : { color: ink.soft }
  const mutedStyle = otomeChrome
    ? otomeMetaStyle({ fontSize: 12 })
    : y2kJellyChrome
      ? y2kJellyMetaStyle({ fontSize: 12 })
      : popComicChrome
        ? popComicMetaStyle({ fontSize: 12 })
        : dessertMenuChrome
          ? dessertMenuMetaStyle({ fontSize: 12 })
        : summerPoolChrome
          ? summerPoolMetaStyle({ fontSize: 12 })
        : morandiFogChrome
          ? morandiFogMetaStyle({ fontSize: 12 })
        : sakuraStoryChrome
          ? sakuraStoryMetaStyle({ fontSize: 12 })
        : pureBlackChrome
          ? pureBlackMetaStyle({ fontSize: 12 })
        : discordChrome
          ? discordMetaStyle({ fontSize: 12 })
        : vaporChrome
          ? vaporMetaStyle({ fontSize: 12 })
          : nokiaLcdChrome
            ? nokiaLcdMetaStyle()
            : winXpChrome
              ? winXpMetaStyle()
              : qq2008Chrome
                ? qq2008MetaStyle()
                : messengerPal
                  ? { fontFamily: messengerPal.font, fontSize: 12, color: messengerPal.muted }
                : { color: ink.mute }
  const bodyStyle = otomeChrome
    ? otomeFontStyle({ fontSize: 16 })
    : y2kJellyChrome
      ? y2kJellyFontStyle({ fontSize: 16 })
      : popComicChrome
        ? popComicFontStyle({ fontSize: 16 })
        : dessertMenuChrome
          ? dessertMenuFontStyle({ fontSize: 16 })
        : summerPoolChrome
          ? summerPoolFontStyle({ fontSize: 16 })
        : morandiFogChrome
          ? morandiFogFontStyle({ fontSize: 16 })
        : sakuraStoryChrome
          ? sakuraStoryFontStyle({ fontSize: 16 })
        : pureBlackChrome
          ? pureBlackFontStyle({ fontSize: 16, color: PURE_BLACK.ink })
        : discordChrome
          ? discordFontStyle({ fontSize: 16, color: discordPal.ink })
        : vaporChrome
          ? vaporFontStyle({ fontSize: 15 })
          : nokiaLcdChrome
            ? nokiaLcdFontStyle({ fontSize: 14 })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 14 })
              : qq2008Chrome
                ? qq2008FontStyle({ fontSize: 14 })
                : messengerPal
                  ? { fontFamily: messengerPal.font, fontSize: 15, color: messengerPal.ink }
                : { color: ink.soft }
  const midStyle = otomeChrome
    ? otomeMetaStyle({ fontSize: 13, color: OTOME.ink })
    : y2kJellyChrome
      ? y2kJellyMetaStyle({ fontSize: 13, color: Y2K_JELLY.ink })
      : popComicChrome
        ? popComicMetaStyle({ fontSize: 13, color: POP_COMIC.ink })
        : dessertMenuChrome
          ? dessertMenuMetaStyle({ fontSize: 13, color: DESSERT_MENU.ink })
        : summerPoolChrome
          ? summerPoolMetaStyle({ fontSize: 13, color: SUMMER_POOL.ink })
        : morandiFogChrome
          ? morandiFogMetaStyle({ fontSize: 13, color: MORANDI_FOG.ink })
        : sakuraStoryChrome
          ? sakuraStoryMetaStyle({ fontSize: 13, color: SAKURA_STORY.ink })
        : pureBlackChrome
          ? pureBlackMetaStyle({ fontSize: 13, color: PURE_BLACK.ink })
        : discordChrome
          ? discordMetaStyle({ fontSize: 13, color: discordPal.ink })
        : vaporChrome
          ? vaporMetaStyle({ fontSize: 13, color: VAPOR.ink })
          : nokiaLcdChrome
            ? nokiaLcdFontStyle({ fontSize: 13, fontWeight: 700 })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 13, fontWeight: 700 })
              : qq2008Chrome
                ? qq2008FontStyle({ fontSize: 13, fontWeight: 700 })
                : messengerPal
                  ? { fontFamily: messengerPal.font, fontSize: 13, fontWeight: 600, color: messengerPal.ink }
                : { color: ink.mid }
  const clockReadoutStyle = otomeChrome
    ? otomeFontStyle({ fontSize: 20, fontWeight: 600, ...phoneNumStyle })
    : y2kJellyChrome
      ? y2kJellyFontStyle({
          fontSize: 22,
          fontWeight: 700,
          color: Y2K_JELLY.pink,
          ...phoneNumStyle,
        })
      : popComicChrome
        ? popComicFontStyle({
            fontSize: 22,
            fontWeight: 900,
            color: POP_COMIC.primary,
            ...phoneNumStyle,
          })
        : dessertMenuChrome
          ? dessertMenuFontStyle({
              fontSize: 22,
              fontWeight: 700,
              color: DESSERT_MENU.primary,
              ...phoneNumStyle,
            })
        : summerPoolChrome
          ? summerPoolFontStyle({
              fontSize: 22,
              fontWeight: 700,
              color: SUMMER_POOL.primary,
              ...phoneNumStyle,
            })
        : morandiFogChrome
          ? morandiFogFontStyle({
              fontSize: 22,
              fontWeight: 700,
              color: MORANDI_FOG.fogBlue,
              ...phoneNumStyle,
            })
        : sakuraStoryChrome
          ? sakuraStoryFontStyle({
              fontSize: 22,
              fontWeight: 600,
              color: SAKURA_STORY.deep,
              ...phoneNumStyle,
            })
        : pureBlackChrome
          ? pureBlackFontStyle({
              fontSize: 22,
              fontWeight: 600,
              color: PURE_BLACK.ink,
              ...phoneNumStyle,
            })
        : discordChrome
          ? discordFontStyle({
              fontSize: 22,
              fontWeight: 600,
              color: discordPal.blurple,
              ...phoneNumStyle,
            })
        : vaporChrome
          ? vaporFontStyle({
              fontSize: 20,
              fontWeight: 600,
              color: VAPOR.cyan,
              textShadow: `0 0 10px ${VAPOR.cyan}`,
              ...phoneNumStyle,
            })
          : nokiaLcdChrome
            ? nokiaLcdPixelBoldStyle({ fontSize: 28, ...phoneNumStyle })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 22, fontWeight: 700, color: WIN_XP.select, ...phoneNumStyle })
              : qq2008Chrome
                ? qq2008FontStyle({
                    fontSize: 22,
                    fontWeight: 700,
                    color: QQ_2008.accent,
                    ...phoneNumStyle,
                  })
                : { ...phoneNumStyle, color: ink.soft }
  const enterTransition = disableTransitions
    ? { duration: 0 }
    : otomeChrome
      ? { duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number] }
      : y2kJellyChrome
        ? { duration: Y2K_JELLY.enterMs / 1000, ease: Y2K_JELLY.springEase }
        : popComicChrome
          ? { duration: POP_COMIC.enterMs / 1000, ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number] }
          : dessertMenuChrome
            ? { duration: DESSERT_MENU.enterMs / 1000, ease: DESSERT_MENU.springEase }
          : summerPoolChrome
            ? { duration: SUMMER_POOL.enterMs / 1000, ease: SUMMER_POOL.springEase }
          : morandiFogChrome
            ? { duration: MORANDI_FOG.enterMs / 1000, ease: MORANDI_FOG.springEase }
          : sakuraStoryChrome
            ? { duration: SAKURA_STORY.enterMs / 1000, ease: SAKURA_STORY.springEase }
          : pureBlackChrome
            ? { duration: PURE_BLACK.enterMs / 1000, ease: 'linear' as const }
          : discordChrome
            ? { duration: discordPal.panelMs / 1000, ease: discordPal.ease }
          : vaporChrome
            ? { duration: VAPOR.panelMs / 1000, ease: 'linear' as const }
            : nokiaLcdChrome
              ? { duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' as const }
              : winXpChrome
                ? { duration: WIN_XP.panelMs / 1000, ease: 'easeOut' as const }
                : qq2008Chrome
                  ? { duration: QQ_2008.panelMs / 1000, ease: 'easeOut' as const }
                  : { duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
  const y2kJellyCardStyle = y2kJellyChrome
    ? {
        ...y2kJellySurface(Y2K_JELLY.white, {
          border: 'rgba(255,126,200,0.35)',
          radius: Y2K_JELLY.panelRadius,
          extraShadow: Y2K_JELLY.shadowPink,
        }),
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const popComicCardStyle = popComicChrome
    ? popComicHardSurface(POP_COMIC.white, { radius: POP_COMIC.panelRadius })
    : null
  const dessertMenuCardStyle = dessertMenuChrome
    ? dessertMenuSurface(DESSERT_MENU.white, { radius: DESSERT_MENU.panelRadius })
    : null
  const summerPoolCardStyle = summerPoolChrome
    ? {
        background: SUMMER_POOL.white,
        border: '1px solid rgba(29,167,224,0.22)',
        borderRadius: SUMMER_POOL.radius,
        boxShadow: SUMMER_POOL.shadowSoft,
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const morandiFogCardStyle = morandiFogChrome
    ? {
        background: MORANDI_FOG.softWhite,
        border: '1px solid rgba(155,148,140,0.22)',
        borderRadius: MORANDI_FOG.radius,
        boxShadow: MORANDI_FOG.shadowSoft,
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const sakuraStoryCardStyle = sakuraStoryChrome
    ? {
        ...sakuraStorySurface(SAKURA_STORY.white, {
          radius: SAKURA_STORY.panelRadius,
          border: SAKURA_STORY.glassBorder,
          shadow: SAKURA_STORY.shadowSoft,
          blur: 'none',
        }),
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const pureBlackCardStyle = pureBlackChrome
    ? pureBlackSurface(PURE_BLACK.surface, { radius: PURE_BLACK.radius })
    : null
  const discordCardStyle = discordChrome
    ? discordSurface(discordPal.surface, { radius: discordPal.radius })
    : null

  return (
    <AnimatePresence>
      {open ? (
        <>
          {otomeChrome ? <OtomeFontFaces /> : null}
          {y2kJellyChrome ? <Y2kJellyFontFaces /> : null}
          {popComicChrome ? <PopComicFontFaces /> : null}
          {dessertMenuChrome ? <DessertMenuFontFaces /> : null}
          {summerPoolChrome ? <SummerPoolFontFaces /> : null}
          {morandiFogChrome ? <MorandiFogFontFaces /> : null}
          {sakuraStoryChrome ? <SakuraStoryFontFaces /> : null}
          {pureBlackChrome ? <PureBlackFontFaces /> : null}
          {discordChrome ? <DiscordFontFaces night={discordNight} /> : null}
          {vaporChrome ? <VaporFontFaces /> : null}
          {nokiaLcdChrome ? <NokiaLcdFontFaces /> : null}
          {winXpChrome ? <WinXpFontFaces /> : null}
          {qq2008Chrome ? <Qq2008FontFaces /> : null}
          {classicChrome ? null : (
            <motion.div
              className="fixed inset-0 z-[1230]"
              style={{
                backgroundColor: y2kJellyChrome
                  ? 'rgba(40,16,32,0.55)'
                  : popComicChrome
                    ? 'rgba(17,17,17,0.55)'
                    : dessertMenuChrome
                      ? 'rgba(50,28,20,0.55)'
                    : summerPoolChrome
                      ? 'rgba(10,40,58,0.55)'
                    : morandiFogChrome
                      ? 'rgba(40,36,32,0.55)'
                    : sakuraStoryChrome
                      ? 'rgba(48,28,36,0.55)'
                    : pureBlackChrome
                      ? 'rgba(0,0,0,0.72)'
                    : discordChrome
                      ? 'rgba(0,0,0,0.72)'
                    : vaporChrome
                    ? 'rgba(13,6,24,0.62)'
                    : nokiaLcdChrome
                      ? 'rgba(24,30,16,0.55)'
                      : winXpChrome
                        ? 'rgba(10,36,106,0.5)'
                        : qq2008Chrome
                          ? 'rgba(30,70,110,0.5)'
                          : messengerPal
                            ? messengerDialogChrome(messengerPal).overlay
                          : 'rgba(0,0,0,0.55)',
              }}
              initial={disableTransitions ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={disableTransitions ? { opacity: 1 } : { opacity: 0 }}
              transition={disableTransitions ? { duration: 0 } : { duration: 0.2 }}
              onClick={requestClose}
            />
          )}
          <motion.div
            initial={
              disableTransitions
                ? false
                : classicChrome
                  ? { opacity: 0, x: 18 }
                  : { y: '100%', opacity: 0 }
            }
            animate={classicChrome ? { opacity: 1, x: 0 } : { y: 0, opacity: 1 }}
            exit={
              disableTransitions
                ? classicChrome
                  ? { opacity: 1, x: 0 }
                  : { y: 0, opacity: 1 }
                : classicChrome
                  ? { opacity: 0, x: 18 }
                  : { y: '100%', opacity: 0 }
            }
            transition={enterTransition}
            className={
              classicChrome
                ? 'fixed inset-0 z-[1240] mx-auto flex h-full w-full max-w-[560px] flex-col overflow-hidden overflow-x-hidden overscroll-x-none touch-pan-y border-0 bg-[#f9f9f9]'
                : `fixed inset-x-0 bottom-0 z-[1240] mx-auto flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-hidden overflow-x-hidden overscroll-x-none touch-pan-y border ${
                    nokiaLcdChrome
                      ? 'rounded-t-[2px]'
                      : winXpChrome || qq2008Chrome
                        ? 'rounded-t-[3px]'
                        : messengerPal
                          ? 'rounded-t-[16px] shadow-[0_-12px_40px_rgba(0,0,0,0.12)]'
                        : vaporChrome
                          ? 'rounded-t-[4px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'
                          : popComicChrome
                            ? 'rounded-t-[6px] shadow-none'
                            : otomeChrome ||
                                y2kJellyChrome ||
                                dessertMenuChrome ||
                                summerPoolChrome ||
                                morandiFogChrome ||
                                sakuraStoryChrome
                              ? 'rounded-t-[28px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'
                              : pureBlackChrome
                                ? 'rounded-t-[20px] shadow-none'
                                : discordChrome
                                  ? 'rounded-t-[8px] shadow-none'
                                : 'rounded-t-[24px] shadow-[0_-12px_48px_rgba(0,0,0,0.12)]'
                  }`
            }
            style={{
              borderColor: classicChrome ? 'transparent' : sheetBorder,
              borderWidth: classicChrome
                ? 0
                : nokiaLcdChrome
                  ? NOKIA_LCD.border
                  : popComicChrome
                    ? POP_COMIC.border
                    : winXpChrome || qq2008Chrome
                      ? 1
                      : undefined,
              // 实心底色始终保留；主题纹理只用 backgroundImage，避免 background 简写冲掉不透明底
              backgroundColor: classicChrome ? '#f9f9f9' : sheetBg,
              isolation: 'isolate',
              opacity: 1,
              backgroundImage: classicChrome
                ? 'none'
                : y2kJellyChrome
                  ? y2kJellyBgGradient()
                  : popComicChrome
                    ? popComicBgLayers()
                    : dessertMenuChrome
                      ? dessertMenuBgLayers()
                      : summerPoolChrome
                        ? summerPoolBgGradient()
                        : morandiFogChrome
                          ? morandiFogBgGradient()
                          : sakuraStoryChrome
                            ? sakuraStoryBgGradient()
                            : 'none',
              backgroundSize: popComicChrome
                ? '8px 8px, auto'
                : dessertMenuChrome
                  ? '16px 16px, 16px 16px, auto'
                  : undefined,
              backgroundRepeat: popComicChrome || dessertMenuChrome ? 'repeat' : undefined,
              fontFamily: otomeChrome
                ? OTOME.font
                : y2kJellyChrome
                  ? Y2K_JELLY.font
                  : popComicChrome
                    ? POP_COMIC.font
                    : dessertMenuChrome
                      ? DESSERT_MENU.font
                    : summerPoolChrome
                      ? SUMMER_POOL.font
                    : morandiFogChrome
                      ? MORANDI_FOG.font
                    : sakuraStoryChrome
                      ? SAKURA_STORY.font
                    : pureBlackChrome
                      ? PURE_BLACK.font
                    : discordChrome
                      ? discordPal.font
                    : vaporChrome
                      ? VAPOR.font
                    : nokiaLcdChrome
                      ? NOKIA_LCD.font
                      : winXpChrome
                        ? WIN_XP.font
                        : qq2008Chrome
                          ? QQ_2008.font
                          : messengerPal
                            ? messengerPal.font
                          : undefined,
              color: otomeChrome
                ? OTOME.ink
                : y2kJellyChrome
                  ? Y2K_JELLY.ink
                  : popComicChrome
                    ? POP_COMIC.ink
                    : dessertMenuChrome
                      ? DESSERT_MENU.ink
                    : summerPoolChrome
                      ? SUMMER_POOL.ink
                    : morandiFogChrome
                      ? MORANDI_FOG.ink
                    : sakuraStoryChrome
                      ? SAKURA_STORY.ink
                    : pureBlackChrome
                      ? PURE_BLACK.ink
                    : discordChrome
                      ? discordPal.ink
                    : vaporChrome
                      ? VAPOR.ink
                    : nokiaLcdChrome
                      ? NOKIA_LCD.ink
                      : winXpChrome
                        ? WIN_XP.ink
                        : qq2008Chrome
                          ? QQ_2008.ink
                          : messengerPal
                            ? messengerPal.ink
                          : undefined,
              boxShadow: vaporChrome
                ? `0 -14px 48px rgba(0,0,0,0.35), ${VAPOR.glowCyanSoft}`
                : otomeChrome
                  ? OTOME.shadow
                  : y2kJellyChrome
                    ? Y2K_JELLY.shadowPink
                    : popComicChrome
                      ? POP_COMIC.shadow
                    : dessertMenuChrome
                      ? DESSERT_MENU.shadow
                      : summerPoolChrome
                        ? SUMMER_POOL.shadowSoft
                      : morandiFogChrome
                        ? MORANDI_FOG.shadowSoft
                      : sakuraStoryChrome
                        ? SAKURA_STORY.shadowSoft
                      : pureBlackChrome
                        ? 'none'
                      : discordChrome
                        ? 'none'
                      : nokiaLcdChrome
                      ? 'none'
                      : winXpChrome
                        ? winXpRaisedBorder().boxShadow
                        : qq2008Chrome
                          ? qq2008RaisedBorder().boxShadow
                          : undefined,
              touchAction: 'pan-y',
              overscrollBehaviorX: 'none',
            }}
            data-wx-otome-time={otomeChrome ? '1' : undefined}
            data-wx-y2k-jelly-time={y2kJellyChrome ? '1' : undefined}
            data-wx-pop-comic-time={popComicChrome ? '1' : undefined}
            data-wx-dessert-menu-time={dessertMenuChrome ? '1' : undefined}
            data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}
            data-wx-morandi-fog-time={morandiFogChrome ? '1' : undefined}
            data-wx-sakura-story-time={sakuraStoryChrome ? '1' : undefined}
            data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}
            data-wx-discord-time={discordChrome ? '1' : undefined}
            data-wx-vapor-time={vaporChrome ? '1' : undefined}
            data-wx-nokia-lcd-time={nokiaLcdChrome ? '1' : undefined}
            data-wx-win-xp-time={winXpChrome ? '1' : undefined}
            data-wx-qq-2008-time={qq2008Chrome ? '1' : undefined}
            data-wx-messenger-time={messengerChromeId ?? undefined}
            drag={false}
            onPointerDownCapture={(e) => e.stopPropagation()}
            onTouchStartCapture={(e) => e.stopPropagation()}
            onTouchMoveCapture={(e) => e.stopPropagation()}
          >
              {y2kJellyChrome ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[6px]" aria-hidden>
                  <Y2kJellyCandyWave />
                </div>
              ) : null}
              {summerPoolChrome ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[7px] overflow-hidden" aria-hidden>
                  <SummerPoolWaveLine color="rgba(255,255,255,0.85)" />
                </div>
              ) : null}
              {morandiFogChrome ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[6px] overflow-hidden opacity-70" aria-hidden>
                  <MorandiFogWaveLine color={MORANDI_FOG.fogBlue} />
                </div>
              ) : null}
              {vaporChrome ? (
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px"
                  style={{ background: VAPOR.cyan, boxShadow: VAPOR.glowCyan }}
                  aria-hidden
                />
              ) : null}
              <header
                className="relative z-[1] flex shrink-0 items-center px-4 pb-3"
                style={{
                  borderBottom: `1px solid ${classicChrome ? '#e5e5e5' : sheetBorder}`,
                  backgroundColor: classicChrome ? '#f9f9f9' : undefined,
                  paddingTop: classicChrome
                    ? 'max(12px, env(safe-area-inset-top, 0px))'
                    : 16,
                }}
              >
                <Pressable
                  type="button"
                  aria-label="返回"
                  onClick={requestClose}
                  className={`flex h-10 w-10 items-center justify-center transition-colors ${
                    otomeChrome ||
                    y2kJellyChrome ||
                    popComicChrome ||
                    dessertMenuChrome ||
                    summerPoolChrome ||
                    morandiFogChrome ||
                    sakuraStoryChrome ||
                    pureBlackChrome ||
                    discordChrome ||
                    vaporChrome ||
                    nokiaLcdChrome
                      ? ''
                      : 'rounded-full active:bg-[#ececec]'
                  }`}
                  style={{
                    color: otomeChrome
                      ? OTOME.icon
                      : y2kJellyChrome
                        ? Y2K_JELLY.pink
                        : popComicChrome
                          ? POP_COMIC.ink
                          : dessertMenuChrome
                            ? DESSERT_MENU.ink
                          : summerPoolChrome
                            ? SUMMER_POOL.icon
                          : morandiFogChrome
                            ? MORANDI_FOG.icon
                          : sakuraStoryChrome
                            ? SAKURA_STORY.accent
                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : vaporChrome
                            ? VAPOR.cyan
                          : nokiaLcdChrome
                            ? NOKIA_LCD.ink
                            : ink.soft,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </Pressable>
                <div className="min-w-0 flex-1 px-2 text-center">
                  <h2 className="truncate text-[17px] font-semibold tracking-wide" style={titleStyle}>
                    {peerDisplayName} 的时间设置
                  </h2>
                  {otomeChrome ? (
                    <p className="mt-0.5" style={otomeMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                      CLOCK
                    </p>
                  ) : null}
                  {y2kJellyChrome ? (
                    <p className="mt-0.5" style={y2kJellyMetaStyle({ fontSize: 10, color: Y2K_JELLY.pink })}>
                      ✦ CLOCK
                    </p>
                  ) : null}
                  {popComicChrome ? (
                    <p className="mt-0.5" style={popComicMetaStyle({ fontSize: 10, color: POP_COMIC.primary, textTransform: 'uppercase' })}>
                      CLOCK
                    </p>
                  ) : null}
                  {summerPoolChrome ? (
                    <p className="mt-0.5" style={summerPoolMetaStyle({ fontSize: 10, color: SUMMER_POOL.primary })}>
                      ✦ POOL CLOCK
                    </p>
                  ) : null}
                  {dessertMenuChrome ? (
                    <p className="mt-0.5" style={dessertMenuMetaStyle({ fontSize: 10, color: DESSERT_MENU.primary })}>
                      MENU CLOCK
                    </p>
                  ) : null}
                  {sakuraStoryChrome ? (
                    <p className="mt-0.5" style={sakuraStoryMetaStyle({ fontSize: 10, color: SAKURA_STORY.accent })}>
                      ✦ SAKURA CLOCK
                    </p>
                  ) : null}
                  {pureBlackChrome ? (
                    <p className="mt-0.5" style={pureBlackMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                      OLED CLOCK
                    </p>
                  ) : null}
                  {discordChrome ? (
                    <p className="mt-0.5" style={discordMetaStyle({ fontSize: 10, letterSpacing: '0.08em', color: discordPal.blurple })}>
                      DISCORD CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ? <p className="mt-0.5" style={vaporDecoEnStyle()}>TIME CODE</p> : null}
                  <p className="mt-1 text-[12px]" style={mutedStyle}>
                    仅当前角色生效 · 融合剧情锚点
                  </p>
                </div>
                <div className="w-10 shrink-0" />
              </header>

              <div
                className="relative z-[1] min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-x-none overscroll-y-contain touch-pan-y px-4 py-4 [-webkit-overflow-scrolling:touch]"
                style={{ touchAction: 'pan-y', overscrollBehaviorX: 'none' }}
              >
                <div className="min-w-0 max-w-full space-y-3">
                  <section
                    className={`relative border p-4 ${
                      vaporChrome
                        ? 'rounded-[4px]'
                        : popComicChrome
                          ? 'rounded-[6px]'
                          : otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                            ? 'rounded-[20px]'
                            : pureBlackChrome
                              ? 'rounded-[16px]'
                            : discordChrome
                              ? 'rounded-[8px]'
                            : messengerPal
                              ? 'rounded-[12px]'
                            : nokiaLcdChrome
                              ? 'rounded-[2px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
                    }`}
                    style={{
                      borderColor: cardBorder,
                      backgroundColor: cardBg,
                      ...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? discordCardStyle ?? {}),
                      boxShadow: vaporChrome
                        ? VAPOR.glowCyanSoft
                        : otomeChrome
                          ? OTOME.shadow
                          : y2kJellyChrome
                            ? y2kJellyCardStyle?.boxShadow
                            : popComicChrome
                              ? popComicCardStyle?.boxShadow
                              : dessertMenuChrome
                                ? dessertMenuCardStyle?.boxShadow
                              : summerPoolChrome
                                ? summerPoolCardStyle?.boxShadow
                              : morandiFogChrome
                                ? morandiFogCardStyle?.boxShadow
                              : sakuraStoryChrome
                                ? sakuraStoryCardStyle?.boxShadow
                              : pureBlackChrome
                                ? 'none'
                              : nokiaLcdChrome
                              ? 'none'
                              : undefined,
                    }}
                  >
                    {y2kJellyChrome ? (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[6px] overflow-hidden rounded-b-[20px]">
                        <Y2kJellyCandyWave />
                      </div>
                    ) : null}
                    {summerPoolChrome ? (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[7px] overflow-hidden rounded-b-[20px]">
                        <SummerPoolWaveLine />
                      </div>
                    ) : null}
                    {morandiFogChrome ? (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[6px] overflow-hidden rounded-b-[20px] opacity-60" aria-hidden>
                        <MorandiFogWaveLine />
                      </div>
                    ) : null}
                    <p
                      className="text-[12px] uppercase tracking-[0.08em]"
                      style={
                        vaporChrome
                          ? vaporDecoEnStyle()
                          : otomeChrome
                            ? otomeMetaStyle({ fontSize: 11, letterSpacing: '0.12em' })
                            : y2kJellyChrome
                              ? y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.pink })
                              : popComicChrome
                                ? popComicMetaStyle({ fontSize: 11, color: POP_COMIC.primary, textTransform: 'uppercase' })
                                : nokiaLcdChrome
                                  ? nokiaLcdMetaStyle({ fontWeight: 700 })
                                  : { color: ink.mute }
                      }
                    >
                      {vaporChrome ? 'STORY ANCHOR' : y2kJellyChrome ? '✦ 剧情时间点' : popComicChrome ? 'STORY TIME' : '剧情时间点'}
                    </p>
                    <p className="mt-1 text-[20px] font-semibold leading-snug tabular-nums" style={clockReadoutStyle}>
                      {storyTimeDisplay}
                    </p>
                    <p className="mt-2 text-[12px] leading-5" style={mutedStyle}>
                      {lockedByStory
                        ? '已有剧情锚点：与上方线上「现在」同步流逝；只能往后推。打开面板时若仍停在真实墙钟会自动对齐。保存时同步推进剧情轴。'
                        : preferSystemClock
                          ? '已解除剧情锚点对线上时钟的锁定，当前跟随设备本地时间。线下摘要时间点请自行到记忆档案馆核对。'
                          : '暂无剧情锚点时，可自由开关时间感知与系统/自定义时间。'}
                    </p>
                  </section>

                  <section
                    className={`border p-4 ${
                      vaporChrome
                        ? 'rounded-[4px]'
                        : popComicChrome
                          ? 'rounded-[6px]'
                          : otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                            ? 'rounded-[20px]'
                            : pureBlackChrome
                              ? 'rounded-[16px]'
                            : discordChrome
                              ? 'rounded-[8px]'
                            : nokiaLcdChrome
                              ? 'rounded-[2px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
                    }`}
                    style={{
                      borderColor: cardBorder,
                      backgroundColor: cardBg,
                      ...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? discordCardStyle ?? {}),
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[16px] font-medium" style={bodyStyle}>
                          启用时间感知
                        </p>
                        <p className="mt-1 text-[13px]" style={mutedStyle}>
                          {lockedByStory
                            ? '已有剧情时间点，时间感知已锁定开启，避免与剧情时序矛盾'
                            : '关闭后模型不再接收系统注入的「当前时间点」，仅根据聊天记录与对话语境推断时段'}
                        </p>
                      </div>
                      {otomeChrome ? (
                        <OtomeOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : y2kJellyChrome ? (
                        <Y2kJellyOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : popComicChrome ? (
                        <PopComicOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : dessertMenuChrome ? (
                        <DessertMenuOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : summerPoolChrome ? (
                        <SummerPoolOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : morandiFogChrome ? (
                        <MorandiFogOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : sakuraStoryChrome ? (
                        <SakuraStoryOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : pureBlackChrome ? (
                        <PureBlackOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : discordChrome ? (
                        <DiscordOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          night={discordNight}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : vaporChrome ? (
                        <VaporOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : nokiaLcdChrome ? (
                        <NokiaLcdOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : winXpChrome ? (
                        <WinXpOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : qq2008Chrome ? (
                        <Qq2008OnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : messengerPal ? (
                        <MessengerOnOffToggle
                          pal={messengerPal}
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : (
                        <WxSwitch
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      )}
                    </div>
                  </section>

                  <section
                    className={`border p-4 ${
                      vaporChrome
                        ? 'rounded-[4px]'
                        : nokiaLcdChrome
                          ? 'rounded-[2px]'
                          : popComicChrome
                            ? 'rounded-[6px]'
                            : otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                              ? 'rounded-[20px]'
                              : pureBlackChrome
                                ? 'rounded-[16px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
                    }`}
                    style={{
                      borderColor: cardBorder,
                      backgroundColor: cardBg,
                      ...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? discordCardStyle ?? {}),
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[16px] font-medium" style={bodyStyle}>
                          使用自定义时间
                        </p>
                        <p className="mt-1 text-[13px]" style={mutedStyle}>
                          {lockedByStory
                            ? '已有剧情锚点时须用自定义时间，并与剧情轴同步推进'
                            : '关闭后该角色回退为系统时间'}
                        </p>
                      </div>
                      {otomeChrome ? (
                        <OtomeOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : y2kJellyChrome ? (
                        <Y2kJellyOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : popComicChrome ? (
                        <PopComicOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : dessertMenuChrome ? (
                        <DessertMenuOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : summerPoolChrome ? (
                        <SummerPoolOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : morandiFogChrome ? (
                        <MorandiFogOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : sakuraStoryChrome ? (
                        <SakuraStoryOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : pureBlackChrome ? (
                        <PureBlackOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : discordChrome ? (
                        <DiscordOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          night={discordNight}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : vaporChrome ? (
                        <VaporOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : nokiaLcdChrome ? (
                        <NokiaLcdOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : winXpChrome ? (
                        <WinXpOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : qq2008Chrome ? (
                        <Qq2008OnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : messengerPal ? (
                        <MessengerOnOffToggle
                          pal={messengerPal}
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : (
                        <WxSwitch
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      )}
                    </div>
                  </section>

                  <section
                    className={`border p-4 ${
                      vaporChrome
                        ? 'rounded-[4px]'
                        : popComicChrome
                          ? 'rounded-[6px]'
                          : otomeChrome ||
                              y2kJellyChrome ||
                              dessertMenuChrome ||
                              summerPoolChrome ||
                              morandiFogChrome ||
                              sakuraStoryChrome
                            ? 'rounded-[20px]'
                            : pureBlackChrome
                              ? 'rounded-[16px]'
                            : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
                    }`}
                    style={{
                      borderColor: cardBorder,
                      backgroundColor: cardBg,
                      ...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? discordCardStyle ?? {}),
                    }}
                  >
                    <div
                      className={`px-3.5 py-3 ${vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-[18px]'}`}
                      style={{
                        backgroundColor: washBg,
                        border: vaporChrome
                          ? `1px solid ${VAPOR.softCyan}`
                          : y2kJellyChrome
                            ? `1px solid rgba(255,126,200,0.28)`
                            : popComicChrome
                              ? `${POP_COMIC.border}px solid ${POP_COMIC.ink}`
                              : undefined,
                        ...(y2kJellyChrome
                          ? y2kJellySurface(Y2K_JELLY.track, {
                              border: 'rgba(255,126,200,0.28)',
                              radius: 18,
                              extraShadow: 'none',
                            })
                          : popComicChrome
                            ? popComicHardSurface(POP_COMIC.yellow, { radius: POP_COMIC.radius })
                            : {}),
                      }}
                    >
                      <p
                        className="text-[12px] uppercase tracking-[0.08em]"
                        style={
                          vaporChrome
                            ? vaporDecoEnStyle()
                            : otomeChrome
                              ? otomeMetaStyle({ fontSize: 11, letterSpacing: '0.12em' })
                              : y2kJellyChrome
                                ? y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.pink })
                                : popComicChrome
                                  ? popComicMetaStyle({ fontSize: 11, color: POP_COMIC.primary, textTransform: 'uppercase' })
                                  : { color: ink.mute }
                        }
                      >
                        {vaporChrome ? 'LIVE CLOCK' : y2kJellyChrome ? '✦ 当前线上时间' : popComicChrome ? 'LIVE CLOCK' : '当前线上时间'}
                      </p>
                      <p className="mt-1 text-[20px] font-semibold tabular-nums" style={clockReadoutStyle}>
                        {new Date(displayLiveMs).toLocaleString('zh-CN', { hour12: false })}
                      </p>
                    </div>
                    <div
                      className={`mt-4 ${lockedByStory || form.mode === 'custom' ? '' : 'pointer-events-none opacity-45'}`}
                    >
                      <label className="block text-[14px]" style={midStyle}>
                        <span>设定当前时间</span>
                        <input
                          type="datetime-local"
                          min={minLocal}
                          value={toDateTimeLocalValue(chosenTimeInputMs)}
                          onChange={(e) => setChosenTime(parseDateTimeLocalValue(e.target.value))}
                          className={`mt-2 h-11 w-full min-w-0 max-w-full border px-4 text-[14px] outline-none tabular-nums ${
                            vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-full'
                          }`}
                          style={{
                            ...phoneNumStyle,
                            borderColor: cardBorder,
                            color: otomeChrome
                              ? OTOME.ink
                              : y2kJellyChrome
                                ? Y2K_JELLY.ink
                                : popComicChrome
                                  ? POP_COMIC.ink
                                  : dessertMenuChrome
                                    ? DESSERT_MENU.ink
                                  : summerPoolChrome
                                    ? SUMMER_POOL.ink
                                  : morandiFogChrome
                                    ? MORANDI_FOG.ink
                                  : sakuraStoryChrome
                                    ? SAKURA_STORY.ink
                                  : pureBlackChrome
                                    ? PURE_BLACK.ink
                                  : vaporChrome
                                    ? VAPOR.cyan
                                    : ink.soft,
                            backgroundColor: otomeChrome
                              ? OTOME.white
                              : y2kJellyChrome
                                ? Y2K_JELLY.white
                                : popComicChrome
                                  ? POP_COMIC.white
                                  : dessertMenuChrome
                                    ? DESSERT_MENU.white
                                  : summerPoolChrome
                                    ? SUMMER_POOL.white
                                  : morandiFogChrome
                                    ? MORANDI_FOG.softWhite
                                  : sakuraStoryChrome
                                    ? SAKURA_STORY.white
                                  : pureBlackChrome
                                    ? PURE_BLACK.elevate
                                  : vaporChrome
                                    ? VAPOR.track
                                    : '#fff',
                            fontFamily: vaporChrome
                              ? VAPOR.font
                              : otomeChrome
                                ? OTOME.font
                                : y2kJellyChrome
                                  ? Y2K_JELLY.font
                                  : popComicChrome
                                    ? POP_COMIC.font
                                    : dessertMenuChrome
                                      ? DESSERT_MENU.font
                                    : summerPoolChrome
                                      ? SUMMER_POOL.font
                                    : morandiFogChrome
                                      ? MORANDI_FOG.font
                                    : sakuraStoryChrome
                                      ? SAKURA_STORY.font
                                    : pureBlackChrome
                                      ? PURE_BLACK.font
                                    : discordChrome
                                      ? discordPal.font
                                    : undefined,
                          }}
                        />
                      </label>
                      {floorHint ? (
                        <p
                          className="mt-2 text-[12px] leading-5"
                          style={
                            otomeChrome
                              ? otomeMetaStyle({ fontSize: 12 })
                              : y2kJellyChrome
                                ? y2kJellyMetaStyle({ fontSize: 12, color: Y2K_JELLY.pink })
                                : popComicChrome
                                  ? popComicMetaStyle({ fontSize: 12, color: POP_COMIC.primary })
                                  : vaporChrome
                                    ? vaporMetaStyle({ fontSize: 12, color: VAPOR.pink })
                                    : { color: ink.hint }
                          }
                        >
                          {floorHint}
                        </p>
                      ) : null}
                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[14px]" style={midStyle}>
                            时间流速
                          </span>
                          <span
                            className="text-[13px] tabular-nums"
                            style={
                              vaporChrome
                                ? vaporFontStyle({ fontSize: 13, color: VAPOR.cyan, ...phoneNumStyle })
                                : otomeChrome
                                  ? otomeMetaStyle({ fontSize: 13, ...phoneNumStyle })
                                  : y2kJellyChrome
                                    ? y2kJellyMetaStyle({
                                        fontSize: 13,
                                        color: Y2K_JELLY.pink,
                                        ...phoneNumStyle,
                                      })
                                    : popComicChrome
                                      ? popComicMetaStyle({
                                          fontSize: 13,
                                          color: POP_COMIC.primary,
                                          ...phoneNumStyle,
                                        })
                                      : { ...phoneNumStyle, color: ink.mute }
                            }
                          >
                            {multiplierText(form.timeMultiplier)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={240}
                          value={Math.round(form.timeMultiplier)}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              mode: 'custom',
                              timeMultiplier: Math.max(1, Number(e.target.value) || 1),
                              customBaseTime: resolveWeChatCurrentTimeMs(prev),
                              customAnchorRealTime: Date.now(),
                            }))
                          }
                          className="mt-2 w-full"
                          style={{
                            accentColor: otomeChrome
                              ? OTOME.accent
                              : y2kJellyChrome
                                ? Y2K_JELLY.pink
                                : popComicChrome
                                  ? POP_COMIC.primary
                                  : vaporChrome
                                    ? VAPOR.pink
                                    : ink.soft,
                          }}
                        />
                        <input
                          type="number"
                          min={1}
                          max={86400}
                          step={1}
                          value={Math.round(form.timeMultiplier)}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              mode: 'custom',
                              timeMultiplier: Math.max(1, Number(e.target.value) || 1),
                              customBaseTime: resolveWeChatCurrentTimeMs(prev),
                              customAnchorRealTime: Date.now(),
                            }))
                          }
                          className={`mt-3 h-11 w-full border px-4 text-[14px] outline-none tabular-nums ${
                            vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-full'
                          }`}
                          style={{
                            ...phoneNumStyle,
                            borderColor: cardBorder,
                            color: otomeChrome
                              ? OTOME.ink
                              : y2kJellyChrome
                                ? Y2K_JELLY.ink
                                : popComicChrome
                                  ? POP_COMIC.ink
                                  : vaporChrome
                                    ? VAPOR.ink
                                    : ink.soft,
                            backgroundColor: otomeChrome
                              ? OTOME.white
                              : y2kJellyChrome
                                ? Y2K_JELLY.white
                                : popComicChrome
                                  ? POP_COMIC.white
                                  : vaporChrome
                                    ? VAPOR.track
                                    : '#fff',
                            fontFamily: vaporChrome
                              ? VAPOR.font
                              : otomeChrome
                                ? OTOME.font
                                : y2kJellyChrome
                                  ? Y2K_JELLY.font
                                  : popComicChrome
                                    ? POP_COMIC.font
                                    : undefined,
                          }}
                        />
                      </div>
                    </div>
                  </section>

                  <section
                    className={`border p-4 ${
                      vaporChrome
                        ? 'rounded-[4px]'
                        : popComicChrome
                          ? 'rounded-[6px]'
                          : otomeChrome ||
                              y2kJellyChrome ||
                              dessertMenuChrome ||
                              summerPoolChrome ||
                              morandiFogChrome ||
                              sakuraStoryChrome
                            ? 'rounded-[20px]'
                            : pureBlackChrome
                              ? 'rounded-[16px]'
                            : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
                    }`}
                    style={{
                      borderColor: cardBorder,
                      backgroundColor: cardBg,
                      ...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? discordCardStyle ?? {}),
                    }}
                  >
                    <p className="text-[14px] font-medium" style={bodyStyle}>
                      时间戳预览
                    </p>
                    <p className="mt-1 text-[12px] leading-5" style={mutedStyle}>
                      聊天气泡上方的时间戳，相对当前线上「现在」：
                      <span className="tabular-nums" style={clockReadoutStyle}>
                        {new Date(displayLiveMs).toLocaleString('zh-CN', { hour12: false })}
                      </span>
                    </p>
                    <div className="mt-3 space-y-2">
                      {timestampPreviewRows.map((row) => (
                        <div
                          key={row.label}
                          className={`flex items-center justify-between gap-3 px-3 py-2 ${
                            vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-[14px]'
                          }`}
                          style={{
                            backgroundColor: washBg,
                            border: vaporChrome
                              ? `1px solid ${VAPOR.softCyan}`
                              : y2kJellyChrome
                                ? `1px solid rgba(255,126,200,0.22)`
                                : popComicChrome
                                  ? `${POP_COMIC.border}px solid ${POP_COMIC.ink}`
                                  : undefined,
                          }}
                        >
                          <span className="text-[12px]" style={mutedStyle}>
                            {row.label}
                          </span>
                          <span className="text-[12px] tabular-nums" style={clockReadoutStyle}>
                            {row.stamp}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>

              <div
                className="relative z-[2] shrink-0 px-4 pb-4 pt-3"
                style={{
                  borderTop: `1px solid ${classicChrome ? '#e5e5e5' : sheetBorder}`,
                  backgroundColor: classicChrome
                    ? '#ffffff'
                    : otomeChrome
                      ? OTOME.white
                      : y2kJellyChrome
                        ? Y2K_JELLY.white
                        : popComicChrome
                          ? POP_COMIC.white
                          : dessertMenuChrome
                            ? DESSERT_MENU.bg
                          : summerPoolChrome
                            ? SUMMER_POOL.white
                          : morandiFogChrome
                            ? MORANDI_FOG.softWhite
                          : sakuraStoryChrome
                            ? SAKURA_STORY.white
                          : pureBlackChrome
                            ? PURE_BLACK.bg
                          : vaporChrome
                            ? VAPOR.page
                          : nokiaLcdChrome
                            ? NOKIA_LCD.lite
                            : '#fff',
                  paddingBottom: 'max(16px, env(safe-area-inset-bottom, 0px))',
                }}
              >
                {otomeChrome ? (
                  <>
                    <OtomeTextButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5"
                    >
                      对齐到最新线上对话时间
                    </OtomeTextButton>
                    <OtomeTextButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5"
                    >
                      对齐到最新剧情时间
                    </OtomeTextButton>
                    <OtomeTextButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5"
                    >
                      重置为手机系统时间
                    </OtomeTextButton>
                    <OtomeTextButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </OtomeTextButton>
                  </>
                ) : y2kJellyChrome ? (
                  <>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </Y2kJellySolidButton>
                  </>
                ) : popComicChrome ? (
                  <>
                    <PopComicSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </PopComicSolidButton>
                    <PopComicSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </PopComicSolidButton>
                    <PopComicSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </PopComicSolidButton>
                    <PopComicSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </PopComicSolidButton>
                  </>
                ) : dessertMenuChrome ? (
                  <>
                    <DessertMenuSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </DessertMenuSolidButton>
                    <DessertMenuSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </DessertMenuSolidButton>
                    <DessertMenuSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </DessertMenuSolidButton>
                    <DessertMenuSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </DessertMenuSolidButton>
                  </>
                ) : summerPoolChrome ? (
                  <>
                    <SummerPoolSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </SummerPoolSolidButton>
                    <SummerPoolSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </SummerPoolSolidButton>
                    <SummerPoolSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </SummerPoolSolidButton>
                    <SummerPoolSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </SummerPoolSolidButton>
                  </>
                ) : morandiFogChrome ? (
                  <>
                    <MorandiFogSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </MorandiFogSolidButton>
                    <MorandiFogSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </MorandiFogSolidButton>
                    <MorandiFogSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </MorandiFogSolidButton>
                    <MorandiFogSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </MorandiFogSolidButton>
                  </>
                ) : sakuraStoryChrome ? (
                  <>
                    <SakuraStorySolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </SakuraStorySolidButton>
                    <SakuraStorySolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </SakuraStorySolidButton>
                    <SakuraStorySolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </SakuraStorySolidButton>
                    <SakuraStorySolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </SakuraStorySolidButton>
                  </>
                ) : pureBlackChrome ? (
                  <>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </PureBlackGhostButton>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </PureBlackGhostButton>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </PureBlackGhostButton>
                    <PureBlackSolidButton
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </PureBlackSolidButton>
                  </>
                ) : discordChrome ? (
                  <>
                    <DiscordSolidButton
                      disabled={actionsBusy}
                      night={discordNight}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </DiscordSolidButton>
                    <DiscordSolidButton
                      disabled={actionsBusy}
                      night={discordNight}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </DiscordSolidButton>
                    <DiscordSolidButton
                      disabled={actionsBusy}
                      night={discordNight}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </DiscordSolidButton>
                    <DiscordSolidButton
                      primary
                      disabled={actionsBusy}
                      night={discordNight}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </DiscordSolidButton>
                  </>
                ) : vaporChrome ? (
                  <>
                    <VaporTextButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5"
                    >
                      对齐到最新线上对话时间
                    </VaporTextButton>
                    <VaporTextButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5"
                    >
                      对齐到最新剧情时间
                    </VaporTextButton>
                    <VaporTextButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5"
                    >
                      重置为手机系统时间
                    </VaporTextButton>
                    <VaporTextButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </VaporTextButton>
                  </>
                ) : nokiaLcdChrome ? (
                  <>
                    <NokiaLcdSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </NokiaLcdSolidButton>
                    <NokiaLcdSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </NokiaLcdSolidButton>
                    <NokiaLcdSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </NokiaLcdSolidButton>
                    <NokiaLcdSolidButton
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </NokiaLcdSolidButton>
                  </>
                ) : winXpChrome ? (
                  <>
                    <WinXpSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </WinXpSolidButton>
                    <WinXpSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </WinXpSolidButton>
                    <WinXpSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </WinXpSolidButton>
                    <WinXpSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </WinXpSolidButton>
                  </>
                ) : qq2008Chrome ? (
                  <>
                    <Qq2008SolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </Qq2008SolidButton>
                    <Qq2008SolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </Qq2008SolidButton>
                    <Qq2008SolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </Qq2008SolidButton>
                    <Qq2008SolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </Qq2008SolidButton>
                  </>
                ) : (
                  <>
                    <SoftGhostBtn
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full !flex-none text-[15px]"
                    >
                      对齐到最新线上对话时间
                    </SoftGhostBtn>
                    <SoftGhostBtn
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full !flex-none text-[15px]"
                    >
                      对齐到最新剧情时间
                    </SoftGhostBtn>
                    <SoftGhostBtn
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full !flex-none text-[15px]"
                    >
                      重置为手机系统时间
                    </SoftGhostBtn>
                    <SoftPrimaryBtn
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full !flex-none text-[15px]"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </SoftPrimaryBtn>
                  </>
                )}
              </div>
          </motion.div>

          <TimeUnsavedDialog
            open={confirmOpen}
            onCancel={() => setConfirmOpen(false)}
            onDiscard={() => {
              setConfirmOpen(false)
              onClose()
            }}
            onSave={() => void handleSaveAndExit()}
          />
          <ResetSystemClockDialog
            open={resetConfirmOpen}
            confirming={resetting}
            onCancel={() => {
              if (resetting) return
              setResetConfirmOpen(false)
            }}
            onConfirm={() => void handleResetToSystemTime()}
          />
          <RestoreStoryClockDialog
            open={restoreConfirmOpen}
            storyLabel={storyAlignTargetLabel}
            confirming={restoring}
            onCancel={() => {
              if (restoring) return
              setRestoreConfirmOpen(false)
            }}
            onConfirm={() => void handleRestoreToStoryTime()}
          />
          <AlignLatestChatClockDialog
            open={alignChatConfirmOpen}
            chatLabel={latestChatLabel}
            confirming={aligningChat}
            onCancel={() => {
              if (aligningChat) return
              setAlignChatConfirmOpen(false)
            }}
            onConfirm={() => void handleAlignToLatestChat()}
          />
        </>
      ) : null}
    </AnimatePresence>
  )
}
