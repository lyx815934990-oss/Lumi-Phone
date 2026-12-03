import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { Activity, ArrowDown, ArrowUp, X } from 'lucide-react'

import { Pressable } from '../../../components/Pressable'
import { useCustomization } from '../../../CustomizationContext'
import {
  isReceiptPresetActive,
  RECEIPT,
  receiptFontStyle,
  receiptMetaStyle,
  ReceiptDashedButton,
} from '../wechatBubbleReceiptUi'
import {
  isPixelPresetActive,
  PIXEL,
  PIXEL_ENTER_TRANSITION,
  PixelFontFaces,
  PixelMeterBar,
  PixelOutlineButton,
  pixelFontStyle,
  pixelCaptionStyle,
} from '../wechatBubblePixelUi'
import {
  isSeoulPresetActive,
  SEOUL,
  SeoulTextButton,
  seoulFontStyle,
  seoulLabelStyle,
  seoulMetaStyle,
} from '../wechatBubbleSeoulUi'
import {
  isMagazinePresetActive,
  MAGAZINE,
  magazineBodyStyle,
  magazineCaptionStyle,
} from '../wechatBubbleMagazineUi'
import {
  OTOME,
  OtomeFontFaces,
  OtomeTextButton,
  isOtomePresetActive,
  otomeFontStyle,
  otomeMetaStyle,
} from '../wechatBubbleOtomeUi'
import {
  Y2K_JELLY,
  Y2kJellyCandyWave,
  Y2kJellyFontFaces,
  Y2kJellySolidButton,
  isY2kJellyPresetActive,
  y2kJellyFontStyle,
  y2kJellyMetaStyle,
  y2kJellySelfBubbleBg,
  y2kJellySurface,
} from '../wechatBubbleY2kJellyUi'
import {
  POP_COMIC,
  PopComicFontFaces,
  PopComicSolidButton,
  isPopComicPresetActive,
  popComicFontStyle,
  popComicHardSurface,
  popComicMetaStyle,
} from '../wechatBubblePopComicUi'
import {
  DESSERT_MENU,
  DessertMenuFontFaces,
  DessertMenuLaceEdge,
  DessertMenuSolidButton,
  isDessertMenuPresetActive,
  dessertMenuFontStyle,
  dessertMenuMetaStyle,
  dessertMenuSurface,
  dessertMenuTitleStyle,
} from '../wechatBubbleDessertMenuUi'
import {
  SUMMER_POOL,
  SummerPoolFontFaces,
  SummerPoolWaveLine,
  isSummerPoolPresetActive,
  summerPoolFontStyle,
  summerPoolGlassSurface,
  summerPoolMetaStyle,
  summerPoolSelfBubbleBg,
} from '../wechatBubbleSummerPoolUi'
import {
  MORANDI_FOG,
  MorandiFogFontFaces,
  isMorandiFogPresetActive,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogMetaStyle,
  morandiFogSelfBubbleBg,
} from '../wechatBubbleMorandiFogUi'
import {
  SAKURA_STORY,
  SakuraStoryFontFaces,
  SakuraStoryHeaderBranchSilhouette,
  SakuraStorySolidButton,
  isSakuraStoryPresetActive,
  sakuraStoryFontStyle,
  sakuraStoryMetaStyle,
  sakuraStorySurface,
  sakuraStoryTitleStyle,
} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackFontFaces,
  PureBlackSolidButton,
  isPureBlackPresetActive,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  DiscordFontFaces,
  DiscordSolidButton,
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  isDiscordNightMode,
  isDiscordPresetActive,
  resolveDiscordPalette,
} from '../wechatBubbleDiscordUi'
import {
  VAPOR,
  VaporFontFaces,
  VaporTextButton,
  isVaporPresetActive,
  vaporFontStyle,
  vaporMetaStyle,
  vaporDecoEnStyle,
} from '../wechatBubbleVaporUi'
import {
  NOKIA_LCD,
  NokiaLcdFontFaces,
  NokiaLcdTypewriter,
  isNokiaLcdPresetActive,
  nokiaLcdFontStyle,
  nokiaLcdMetaStyle,
} from '../wechatBubbleNokiaLcdUi'
import {
  WIN_XP,
  WinXpFontFaces,
  isWinXpPresetActive,
  winXpFontStyle,
} from '../wechatBubbleWinXpUi'
import {
  QQ_2008,
  Qq2008FontFaces,
  isQq2008PresetActive,
  qq2008ChromeGradient,
  qq2008FontStyle,
  qq2008RaisedBorder,
} from '../wechatBubbleQq2008Ui'

import {
  messengerPalette,
  resolveMessengerChromeId,
} from '../messengerSecondaryChrome'
import {
  CHARACTER_PSYCHE_PAGES,
  psycheMetricDelta,
  type CharacterPsycheMetricKey,
  type CharacterPsycheMetricsSnapshot,
  type CharacterPsychePageId,
  type CharacterPsycheState,
} from './characterPsycheTypes'
import type { CharacterPsychePageSummaries } from './characterPsycheSummaries'
import { formatCharacterPsycheGeneratedAt } from './characterPsycheStore'

const INK = '#111827'
const MUTED = '#9CA3AF'
const TRACK = '#F3F4F6'
const FILL = '#1C1C1E'
const SHEET_SPRING = { type: 'spring' as const, damping: 34, stiffness: 360 }

const BAR_STAGGER = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.04 },
  },
} as const

const BAR_ITEM = {
  hidden: { opacity: 0, x: -6 },
  show: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring', stiffness: 320, damping: 28 },
  },
} as const

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)))
}

/** 高危/偏异读数 → 收银红 + !! */
function isAbnormalMetric(key: CharacterPsycheMetricKey, value: number): boolean {
  const v = clampPct(value)
  if (key === 'health' || key === 'mood' || key === 'security' || key === 'trust' || key === 'calmness') {
    return v <= 25
  }
  if (
    key === 'possessiveness' ||
    key === 'jealousy' ||
    key === 'disgust' ||
    key === 'rebellion' ||
    key === 'arousal' ||
    key === 'sleepiness'
  ) {
    return v >= 80
  }
  return false
}

function MetricDeltaBadge({
  delta,
  receipt,
  pixel,
  seoul,
  magazine,
  otome,
  y2kJelly,
  popComic,
  dessertMenu,
  summerPool,
  morandiFog,
  sakuraStory,
  vapor,
  nokia,
}: {
  delta: number | null
  receipt?: boolean
  pixel?: boolean
  seoul?: boolean
  magazine?: boolean
  otome?: boolean
  y2kJelly?: boolean
  popComic?: boolean
  dessertMenu?: boolean
  summerPool?: boolean
  morandiFog?: boolean
  sakuraStory?: boolean
  vapor?: boolean
  nokia?: boolean
}) {
  if (delta === null) {
    return <span className="w-[38px] shrink-0" aria-hidden />
  }
  const up = delta > 0
  return (
    <span
      className="flex w-[38px] shrink-0 items-center justify-end gap-0.5 font-mono text-[9px] tabular-nums leading-none"
      style={{
        color: pixel
          ? PIXEL.mint
          : seoul
            ? SEOUL.muted
            : magazine
              ? MAGAZINE.muted
              : otome
                ? OTOME.muted
                : y2kJelly
                  ? Y2K_JELLY.muted
                  : popComic
                    ? POP_COMIC.muted
                  : dessertMenu
                    ? DESSERT_MENU.muted
                  : summerPool
                    ? SUMMER_POOL.muted
                  : morandiFog
                    ? MORANDI_FOG.muted
                  : sakuraStory
                    ? SAKURA_STORY.muted
                  : vapor
                    ? VAPOR.muted
                    : nokia
                      ? NOKIA_LCD.ink
                      : receipt
                        ? RECEIPT.ink
                        : INK,
        fontFamily: pixel
          ? PIXEL.font
          : seoul
            ? SEOUL.font
            : magazine
              ? MAGAZINE.serif
              : otome
                ? OTOME.font
                : y2kJelly
                  ? Y2K_JELLY.font
                  : popComic
                    ? POP_COMIC.font
                  : dessertMenu
                    ? DESSERT_MENU.font
                  : summerPool
                    ? SUMMER_POOL.font
                  : morandiFog
                    ? MORANDI_FOG.font
                  : sakuraStory
                    ? SAKURA_STORY.font
                  : vapor
                    ? VAPOR.font
                    : nokia
                      ? NOKIA_LCD.font
                      : receipt
                        ? RECEIPT.font
                        : undefined,
      }}
      aria-label={up ? `较上一轮上升 ${delta}` : `较上一轮下降 ${Math.abs(delta)}`}
    >
      {up ? <ArrowUp size={10} strokeWidth={2.25} aria-hidden /> : <ArrowDown size={10} strokeWidth={2.25} aria-hidden />}
      <span>{up ? `+${delta}` : String(delta)}</span>
    </span>
  )
}

function PsycheMetricBar({
  label,
  metricKey,
  value,
  delta,
  animateFill,
  receipt,
  pixel,
  seoul,
  magazine,
  otome,
  y2kJelly,
  popComic,
  dessertMenu,
  summerPool,
  morandiFog,
  sakuraStory,
  vapor,
  nokia,
  winXp,
  index = 0,
}: {
  label: string
  metricKey: CharacterPsycheMetricKey
  value: number
  delta: number | null
  animateFill: boolean
  receipt?: boolean
  pixel?: boolean
  seoul?: boolean
  magazine?: boolean
  otome?: boolean
  y2kJelly?: boolean
  popComic?: boolean
  dessertMenu?: boolean
  summerPool?: boolean
  morandiFog?: boolean
  sakuraStory?: boolean
  vapor?: boolean
  nokia?: boolean
  winXp?: boolean
  index?: number
}) {
  const pct = clampPct(value)
  const abnormal =
    (receipt ||
      pixel ||
      seoul ||
      magazine ||
      otome ||
      y2kJelly ||
      popComic ||
      dessertMenu ||
      summerPool ||
      morandiFog ||
      sakuraStory ||
      vapor ||
      nokia ||
      winXp) &&
    isAbnormalMetric(metricKey, pct)

  if (pixel) {
    const color =
      metricKey === 'health' || metricKey === 'satiety' || metricKey === 'sleepiness'
        ? PIXEL.yellow
        : PIXEL.mint
    return (
      <motion.div variants={BAR_ITEM}>
        <PixelMeterBar label={label} pct={pct} color={color} abnormal={Boolean(abnormal)} />
        <div className="flex justify-end">
          <MetricDeltaBadge delta={delta} pixel />
        </div>
      </motion.div>
    )
  }

  if (seoul) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={seoulMetaStyle({ fontSize: 12 })}>
          {label}
        </span>
        <div className="relative h-px min-w-0 flex-1" style={{ background: SEOUL.rule }}>
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{
              height: 1,
              background: abnormal ? SEOUL.alert : SEOUL.accent,
              top: 0,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: SEOUL.panelMs / 1000, ease: 'easeOut' }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={seoulFontStyle({
            fontSize: 12,
            color: abnormal ? SEOUL.alert : SEOUL.ink,
            fontWeight: 300,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} seoul />
      </motion.div>
    )
  }

  if (magazine) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span
          className="w-16 shrink-0 truncate"
          style={magazineCaptionStyle({ textTransform: 'none', letterSpacing: '0.04em', fontSize: 11 })}
        >
          {label}
        </span>
        <div className="relative h-px min-w-0 flex-1" style={{ background: MAGAZINE.rule }}>
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{
              height: 1,
              background: abnormal ? MAGAZINE.accent : MAGAZINE.accent,
              top: 0,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={magazineBodyStyle({
            fontSize: 12,
            color: abnormal ? MAGAZINE.accent : MAGAZINE.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} magazine />
      </motion.div>
    )
  }

  if (otome) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={otomeMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div className="relative h-px min-w-0 flex-1" style={{ background: OTOME.softStroke }}>
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{
              height: 1,
              background: abnormal ? OTOME.berry : OTOME.accent,
              top: 0,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={otomeFontStyle({
            fontSize: 12,
            color: abnormal ? OTOME.berry : OTOME.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} otome />
      </motion.div>
    )
  }

  if (y2kJelly) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={y2kJellyMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div
          className="relative h-2 min-w-0 flex-1 overflow-hidden rounded-full"
          style={{ background: Y2K_JELLY.trackRest }}
        >
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: abnormal ? Y2K_JELLY.blue : y2kJellySelfBubbleBg(),
              boxShadow: abnormal ? Y2K_JELLY.shadowSoft : Y2K_JELLY.shadowPink,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: Y2K_JELLY.enterMs / 1000, ease: Y2K_JELLY.springEase }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={y2kJellyFontStyle({
            fontSize: 12,
            color: abnormal ? Y2K_JELLY.blue : Y2K_JELLY.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} y2kJelly />
      </motion.div>
    )
  }

  if (popComic) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={popComicMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div
          className="relative h-2.5 min-w-0 flex-1 overflow-hidden"
          style={{
            background: POP_COMIC.white,
            border: `2px solid ${POP_COMIC.ink}`,
          }}
        >
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{
              background: abnormal ? POP_COMIC.primary : POP_COMIC.cyan,
              borderRight: `2px solid ${POP_COMIC.ink}`,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: POP_COMIC.enterMs / 1000, ease: 'linear' }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={popComicFontStyle({
            fontSize: 12,
            fontWeight: 900,
            color: abnormal ? POP_COMIC.primary : POP_COMIC.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} popComic />
      </motion.div>
    )
  }

  if (dessertMenu) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={dessertMenuMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div
          className="relative h-2 min-w-0 flex-1 overflow-hidden"
          style={{
            background: DESSERT_MENU.bg,
            border: `1px solid ${DESSERT_MENU.border}`,
            borderRadius: DESSERT_MENU.pillRadius,
          }}
        >
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{
              background: abnormal ? DESSERT_MENU.primary : DESSERT_MENU.matcha,
              borderRadius: DESSERT_MENU.pillRadius,
              boxShadow: DESSERT_MENU.shadowSoft,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: DESSERT_MENU.enterMs / 1000, ease: DESSERT_MENU.springEase }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={dessertMenuFontStyle({
            fontSize: 12,
            fontWeight: 600,
            color: abnormal ? DESSERT_MENU.primary : DESSERT_MENU.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} dessertMenu />
      </motion.div>
    )
  }

  if (summerPool) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={summerPoolMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div
          className="relative h-1 min-w-0 flex-1 overflow-hidden rounded-full"
          style={{ background: SUMMER_POOL.trackRest, height: 4 }}
        >
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: abnormal ? SUMMER_POOL.coral : summerPoolSelfBubbleBg(),
              boxShadow: SUMMER_POOL.shadowSoft,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: SUMMER_POOL.enterMs / 1000, ease: SUMMER_POOL.springEase }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={summerPoolFontStyle({
            fontSize: 12,
            color: abnormal ? SUMMER_POOL.coral : SUMMER_POOL.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} summerPool />
      </motion.div>
    )
  }

  if (morandiFog) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={morandiFogMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div
          className="relative h-1 min-w-0 flex-1 overflow-hidden rounded-full"
          style={{ background: MORANDI_FOG.trackRest, height: 4 }}
        >
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: abnormal ? MORANDI_FOG.pink : morandiFogSelfBubbleBg(),
              boxShadow: MORANDI_FOG.shadowSoft,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: MORANDI_FOG.enterMs / 1000, ease: MORANDI_FOG.springEase }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={morandiFogFontStyle({
            fontSize: 12,
            color: abnormal ? MORANDI_FOG.pink : MORANDI_FOG.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} morandiFog />
      </motion.div>
    )
  }

  if (sakuraStory) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span className="w-16 shrink-0 truncate" style={sakuraStoryMetaStyle({ fontSize: 11 })}>
          {label}
        </span>
        <div
          className="relative h-2 min-w-0 flex-1 overflow-hidden"
          style={{
            background: 'rgba(185,149,162,0.18)',
            border: `1px solid ${SAKURA_STORY.glassBorder}`,
            borderRadius: SAKURA_STORY.pillRadius,
          }}
        >
          <motion.div
            className="absolute inset-y-0 left-0"
            style={{
              background: abnormal
                ? SAKURA_STORY.deep
                : `linear-gradient(90deg, ${SAKURA_STORY.primary} 0%, ${SAKURA_STORY.accent} 100%)`,
              borderRadius: SAKURA_STORY.pillRadius,
              boxShadow: SAKURA_STORY.shadowSoft,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: SAKURA_STORY.enterMs / 1000, ease: SAKURA_STORY.springEase }}
          />
        </div>
        <span
          className="w-8 shrink-0 text-right tabular-nums"
          style={sakuraStoryFontStyle({
            fontSize: 12,
            fontWeight: 600,
            color: abnormal ? SAKURA_STORY.deep : SAKURA_STORY.ink,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} sakuraStory />
      </motion.div>
    )
  }

  if (vapor) {
    return (
      <motion.div variants={BAR_ITEM} className="flex items-center gap-3 py-2.5">
        <span
          className={`w-16 shrink-0 truncate ${abnormal ? 'wx-vapor-alert' : ''}`}
          style={vaporMetaStyle({ fontSize: 11, color: abnormal ? VAPOR.pink : VAPOR.muted })}
        >
          {label}
        </span>
        <div className="relative h-px min-w-0 flex-1" style={{ background: VAPOR.track }}>
          <motion.div
            className={`absolute inset-y-0 left-0 ${abnormal ? 'wx-vapor-alert' : ''}`}
            style={{
              height: 1,
              background: abnormal ? VAPOR.pink : VAPOR.cyan,
              boxShadow: abnormal ? VAPOR.glowPinkSoft : VAPOR.glowCyanSoft,
              top: 0,
            }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ duration: VAPOR.panelMs / 1000, ease: 'linear' }}
          />
        </div>
        <span
          className={`w-8 shrink-0 text-right tabular-nums ${abnormal ? 'wx-vapor-alert' : ''}`}
          style={vaporFontStyle({
            fontSize: 12,
            color: abnormal ? VAPOR.pink : VAPOR.ink,
            textShadow: abnormal ? undefined : `0 0 6px ${VAPOR.cyan}`,
          })}
        >
          {pct}
        </span>
        <MetricDeltaBadge delta={delta} vapor />
      </motion.div>
    )
  }

  if (nokia) {
    const selected = abnormal
    const idxLabel = String((index % 99) + 1).padStart(2, '0')
    return (
      <motion.div
        variants={BAR_ITEM}
        className="flex w-full items-center gap-2 px-3 py-2.5"
        style={nokiaLcdFontStyle({
          fontWeight: selected ? 700 : 400,
          background: selected ? NOKIA_LCD.ink : NOKIA_LCD.lite,
          color: selected ? NOKIA_LCD.lite : NOKIA_LCD.ink,
          borderRadius: 0,
          boxShadow: 'none',
          animation: abnormal
            ? `wxNokiaLcdInkBlink ${NOKIA_LCD.blinkMs}ms steps(1) infinite`
            : undefined,
        })}
      >
        <span className="w-7 shrink-0 tabular-nums">{idxLabel}</span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="w-10 shrink-0 text-right tabular-nums">{pct}</span>
        <MetricDeltaBadge delta={delta} nokia />
      </motion.div>
    )
  }

  if (receipt) {
    const filled = Math.round(pct / 10)
    const bar = `${'█'.repeat(filled)}${'·'.repeat(10 - filled)}`
    return (
      <motion.div
        variants={BAR_ITEM}
        className="flex items-baseline gap-2 py-1.5"
        style={receiptFontStyle({ fontSize: 11, lineHeight: 1.5 })}
      >
        <span className="w-[4.5rem] shrink-0 truncate" style={{ color: RECEIPT.muted }}>
          {label}
        </span>
        <span className="min-w-0 flex-1 tracking-wider" style={{ color: abnormal ? RECEIPT.accent : RECEIPT.ink }}>
          {bar}
        </span>
        <span
          className="w-10 shrink-0 text-right tabular-nums"
          style={{ color: abnormal ? RECEIPT.accent : RECEIPT.ink, fontWeight: abnormal ? 700 : 400 }}
        >
          {pct}
          {abnormal ? '!!' : '%'}
        </span>
        <MetricDeltaBadge delta={delta} receipt />
      </motion.div>
    )
  }

  return (
    <motion.div variants={BAR_ITEM} className="flex items-center gap-2 py-2">
      <div className="min-w-0 flex-[0.44]">
        <p className="truncate text-[11px] tracking-wide text-[#9CA3AF]">{label}</p>
      </div>
      <div className="flex min-w-0 flex-[0.56] items-center gap-1.5">
        <div className="relative h-1 min-w-0 flex-1 overflow-hidden rounded-full" style={{ background: TRACK }}>
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: FILL }}
            initial={{ width: 0 }}
            animate={{ width: animateFill ? `${pct}%` : 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          />
        </div>
        <span className="w-7 shrink-0 text-right font-mono text-[10px] tabular-nums" style={{ color: MUTED }}>
          {pct}%
        </span>
        <MetricDeltaBadge delta={delta} />
      </div>
    </motion.div>
  )
}

function PsychePagePanel({
  pageIndex,
  activePage,
  state,
  previousMetrics,
  summary,
  receipt,
  pixel,
  seoul,
  magazine,
  otome,
  y2kJelly,
  popComic,
  dessertMenu,
  summerPool,
  morandiFog,
  sakuraStory,
  vapor,
  nokia,
  winXp,
}: {
  pageIndex: number
  activePage: number
  state: CharacterPsycheState
  previousMetrics: CharacterPsycheMetricsSnapshot | null
  summary: string
  receipt?: boolean
  pixel?: boolean
  seoul?: boolean
  magazine?: boolean
  otome?: boolean
  y2kJelly?: boolean
  popComic?: boolean
  dessertMenu?: boolean
  summerPool?: boolean
  morandiFog?: boolean
  sakuraStory?: boolean
  vapor?: boolean
  nokia?: boolean
  winXp?: boolean
}) {
  const page = CHARACTER_PSYCHE_PAGES[pageIndex]
  if (!page) return null
  const animateFill = activePage === pageIndex

  return (
    <div className="flex w-full shrink-0 flex-col px-1">
      <motion.div
        key={`page-${page.id}-${animateFill ? 'on' : 'off'}`}
        variants={BAR_STAGGER}
        initial="hidden"
        animate={animateFill ? 'show' : 'hidden'}
        className="space-y-0.5"
      >
        {page.metrics.map((m, mi) => (
          <PsycheMetricBar
            key={m.key}
            label={
              receipt || pixel
                ? m.en
                : seoul ||
                    magazine ||
                    otome ||
                    y2kJelly ||
                    popComic ||
                    dessertMenu ||
                    summerPool ||
                    morandiFog ||
                    sakuraStory ||
                    vapor ||
                    nokia ||
                    winXp
                  ? m.zh
                  : m.zh
            }
            metricKey={m.key as CharacterPsycheMetricKey}
            value={state[m.key as CharacterPsycheMetricKey]}
            delta={psycheMetricDelta(
              state[m.key as CharacterPsycheMetricKey],
              previousMetrics?.[m.key as CharacterPsycheMetricKey],
            )}
            animateFill={animateFill}
            receipt={receipt}
            pixel={pixel}
            seoul={seoul}
            magazine={magazine}
            otome={otome}
            y2kJelly={y2kJelly}
            popComic={popComic}
            dessertMenu={dessertMenu}
            summerPool={summerPool}
            morandiFog={morandiFog}
            sakuraStory={sakuraStory}
            vapor={vapor}
            nokia={nokia}
            winXp={winXp}
            index={mi}
          />
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: animateFill ? 1 : 0, y: animateFill ? 0 : 6 }}
        transition={
          pixel
            ? { ...PIXEL_ENTER_TRANSITION, delay: animateFill ? 0.12 : 0 }
            : seoul
              ? { duration: SEOUL.panelMs / 1000, ease: 'easeOut', delay: animateFill ? 0.08 : 0 }
              : magazine
                ? { duration: MAGAZINE.enterMs / 1000, ease: 'easeOut', delay: animateFill ? 0.08 : 0 }
                : otome
                  ? { duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1], delay: animateFill ? 0.08 : 0 }
                  : y2kJelly
                    ? {
                        duration: Y2K_JELLY.enterMs / 1000,
                        ease: Y2K_JELLY.springEase,
                        delay: animateFill ? 0.08 : 0,
                      }
                    : popComic
                      ? { duration: POP_COMIC.panelMs / 1000, ease: 'linear', delay: animateFill ? 0.06 : 0 }
                    : vapor
                      ? { duration: VAPOR.panelMs / 1000, ease: 'linear', delay: animateFill ? 0.06 : 0 }
                      : { type: 'spring', stiffness: 300, damping: 28, delay: animateFill ? 0.22 : 0 }
        }
        className="mt-5 pt-4"
        style={{
          borderTop: pixel
            ? `2px solid ${PIXEL.white}`
            : receipt
              ? `1px dashed ${RECEIPT.rule}`
              : seoul
                ? `1px solid ${SEOUL.rule}`
                : magazine
                  ? `1px solid ${MAGAZINE.rule}`
                  : otome
                    ? `1px solid ${OTOME.softPink}`
                    : y2kJelly
                      ? `1px solid rgba(255,126,200,0.28)`
                      : popComic
                        ? `3px solid ${POP_COMIC.ink}`
                      : vapor
                        ? `1px solid ${VAPOR.softCyan}`
                        : '1px solid #F3F4F6',
        }}
      >
        <p
          className="text-[10px] tracking-wide"
          style={
            pixel
              ? pixelCaptionStyle({ color: PIXEL.yellow })
              : receipt
                ? receiptMetaStyle({ fontSize: 10, letterSpacing: '0.12em' })
                : seoul
                  ? seoulLabelStyle()
                  : magazine
                    ? magazineCaptionStyle()
                    : otome
                      ? otomeMetaStyle({ fontSize: 10, letterSpacing: '0.12em' })
                      : y2kJelly
                        ? y2kJellyMetaStyle({ fontSize: 10, color: Y2K_JELLY.pink })
                        : popComic
                          ? popComicMetaStyle({ fontSize: 10, textTransform: 'uppercase' })
                        : sakuraStory
                          ? sakuraStoryMetaStyle({
                              fontSize: 10,
                              letterSpacing: '0.12em',
                              textTransform: 'uppercase',
                              color: SAKURA_STORY.accent,
                            })
                        : vapor
                          ? vaporDecoEnStyle()
                          : { color: MUTED }
          }
        >
          {pixel ||
          receipt ||
          seoul ||
          magazine ||
          otome ||
          y2kJelly ||
          popComic ||
          dessertMenu ||
          sakuraStory ||
          vapor
            ? 'NOTE'
            : '状态侧写'}
        </p>
        <p
          className={
            pixel ||
            receipt ||
            seoul ||
            magazine ||
            otome ||
            y2kJelly ||
            popComic ||
            dessertMenu ||
            sakuraStory ||
            vapor
              ? 'mt-2 text-[12px] leading-relaxed'
              : 'mt-2 font-serif text-[13px] italic leading-relaxed'
          }
          style={
            pixel
              ? pixelFontStyle({ color: PIXEL.white, fontSize: 12, lineHeight: '24px' })
              : receipt
                ? receiptFontStyle({ fontSize: 12, lineHeight: 1.7 })
                : seoul
                  ? seoulFontStyle({ fontSize: 13, color: SEOUL.ink, lineHeight: 1.8, fontWeight: 300 })
                  : magazine
                    ? magazineBodyStyle({ fontSize: 13, fontStyle: 'italic', lineHeight: 1.8 })
                    : otome
                      ? otomeFontStyle({ fontSize: 13, lineHeight: 1.8 })
                      : y2kJelly
                        ? y2kJellyFontStyle({ fontSize: 13, lineHeight: 1.8 })
                        : popComic
                          ? popComicFontStyle({ fontSize: 13, color: POP_COMIC.ink, lineHeight: 1.6 })
                        : sakuraStory
                          ? sakuraStoryFontStyle({ fontSize: 13, lineHeight: 1.8 })
                        : vapor
                          ? vaporFontStyle({ fontSize: 12, lineHeight: 1.7, color: VAPOR.ink })
                          : { color: INK }
          }
        >
          {summary}
        </p>
      </motion.div>
    </div>
  )
}

/** 顶部锯齿撕边 */
function ReceiptSerratedEdge() {
  const teeth = 18
  const pts: string[] = ['0,8']
  for (let i = 0; i < teeth; i++) {
    const x0 = (i / teeth) * 100
    const x1 = ((i + 0.5) / teeth) * 100
    const x2 = ((i + 1) / teeth) * 100
    pts.push(`${x0},8`, `${x1},0`, `${x2},8`)
  }
  pts.push('100,100', '0,100')
  return (
    <svg
      className="pointer-events-none absolute left-0 right-0 top-0 h-2.5 w-full"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      aria-hidden
    >
      <polygon points={pts.join(' ')} fill={RECEIPT.bg} />
    </svg>
  )
}

export type CharacterPsycheRadarSheetProps = {
  open: boolean
  onClose: () => void
  loading?: boolean
  generating?: boolean
  generateError?: string | null
  onDismissGenerateError?: () => void
  onGenerate?: () => void
  characterName: string
  avatarUrl?: string
  state: CharacterPsycheState | null
  summaries?: CharacterPsychePageSummaries | null
  previousMetrics?: CharacterPsycheMetricsSnapshot | null
  lastGeneratedAt?: number | null
}

export function CharacterPsycheRadarSheet({
  open,
  onClose,
  loading = false,
  generating = false,
  generateError = null,
  onDismissGenerateError,
  onGenerate,
  characterName,
  avatarUrl,
  state,
  summaries = null,
  previousMetrics = null,
  lastGeneratedAt = null,
}: CharacterPsycheRadarSheetProps) {
  const { state: customState } = useCustomization()
  const pixel = isPixelPresetActive(customState.wechatTheme)
  const receipt = !pixel && isReceiptPresetActive(customState.wechatTheme)
  const seoul = !pixel && !receipt && isSeoulPresetActive(customState.wechatTheme)
  const magazine = !pixel && !receipt && !seoul && isMagazinePresetActive(customState.wechatTheme)
  const otome = !pixel && !receipt && !seoul && !magazine && isOtomePresetActive(customState.wechatTheme)
  const y2kJelly =
    !pixel && !receipt && !seoul && !magazine && !otome && isY2kJellyPresetActive(customState.wechatTheme)
  const popComic =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    isPopComicPresetActive(customState.wechatTheme)
  const dessertMenu =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    isDessertMenuPresetActive(customState.wechatTheme)
  const summerPool =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    isSummerPoolPresetActive(customState.wechatTheme)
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
    isMorandiFogPresetActive(customState.wechatTheme)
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
    isSakuraStoryPresetActive(customState.wechatTheme)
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
    isPureBlackPresetActive(customState.wechatTheme)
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
    isDiscordPresetActive(customState.wechatTheme)
  const discordNight = isDiscordNightMode(customState.wechatTheme)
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
    isVaporPresetActive(customState.wechatTheme)
  const nokia =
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
    isNokiaLcdPresetActive(customState.wechatTheme)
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
    !nokia &&
    isWinXpPresetActive(customState.wechatTheme)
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
    !nokia &&
    !winXp &&
    isQq2008PresetActive(customState.wechatTheme)
  const messengerChromeId =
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
    !nokia &&
    !winXp &&
    !qq2008
      ? resolveMessengerChromeId(customState.wechatTheme)
      : null
  const messengerPal = messengerChromeId ? messengerPalette(messengerChromeId) : null
  const err = String(generateError ?? '').trim()
  const [activePage, setActivePage] = useState(0)
  const pageCount = CHARACTER_PSYCHE_PAGES.length
  const carouselRef = useRef<HTMLDivElement>(null)
  const [carouselWidth, setCarouselWidth] = useState(0)

  useLayoutEffect(() => {
    if (!open) return
    const el = carouselRef.current
    if (!el) return
    const measure = () => setCarouselWidth(el.offsetWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open])

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => setActivePage(0), 0)
    return () => window.clearTimeout(t)
  }, [open])

  const onDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      const threshold = 56
      const vx = info.velocity.x
      const offset = info.offset.x
      if (offset < -threshold || vx < -420) {
        setActivePage((p) => Math.min(pageCount - 1, p + 1))
      } else if (offset > threshold || vx > 420) {
        setActivePage((p) => Math.max(0, p - 1))
      }
    },
    [pageCount],
  )

  const affection = state ? clampPct(state.affection) : 0
  const affectionDelta = state ? psycheMetricDelta(state.affection, previousMetrics?.affection) : null
  const name = characterName.trim() || '—'

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[1310] flex flex-col justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            pixel
              ? PIXEL_ENTER_TRANSITION
              : seoul
                ? { duration: SEOUL.panelMs / 1000, ease: 'easeOut' }
                : magazine
                  ? { duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }
                  : otome
                    ? { duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] }
                    : y2kJelly
                      ? { duration: Y2K_JELLY.enterMs / 1000, ease: Y2K_JELLY.springEase }
                      : popComic
                        ? { duration: POP_COMIC.enterMs / 1000, ease: 'linear' }
                      : discord
                        ? { duration: discordPal.panelMs / 1000, ease: discordPal.ease }
                      : vapor
                        ? { duration: VAPOR.panelMs / 1000, ease: 'linear' }
                        : nokia
                          ? { duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' }
                          : winXp
                            ? { duration: WIN_XP.panelMs / 1000, ease: 'easeOut' }
                            : qq2008
                              ? { duration: QQ_2008.panelMs / 1000, ease: 'easeOut' }
                              : { duration: 0.22 }
          }
          data-wx-receipt-psyche={receipt ? '1' : undefined}
          data-wx-pixel-psyche={pixel ? '1' : undefined}
          data-wx-pixel-scope={pixel ? '1' : undefined}
          data-wx-seoul-psyche={seoul ? '1' : undefined}
          data-wx-magazine-psyche={magazine ? '1' : undefined}
          data-wx-otome-psyche={otome ? '1' : undefined}
          data-wx-y2k-jelly-psyche={y2kJelly ? '1' : undefined}
          data-wx-pop-comic-psyche={popComic ? '1' : undefined}
          data-wx-dessert-menu-psyche={dessertMenu ? '1' : undefined}
          data-wx-summer-pool-psyche={summerPool ? '1' : undefined}
          data-wx-morandi-fog-psyche={morandiFog ? '1' : undefined}
          data-wx-sakura-story-psyche={sakuraStory ? '1' : undefined}
          data-wx-pure-black-psyche={pureBlack ? '1' : undefined}
          data-wx-discord-psyche={discord ? '1' : undefined}
          data-wx-vapor-psyche={vapor ? '1' : undefined}
          data-wx-nokia-lcd-psyche={nokia ? '1' : undefined}
          data-wx-win-xp-psyche={winXp ? '1' : undefined}
          data-wx-qq-2008-psyche={qq2008 ? '1' : undefined}
          data-wx-messenger-psyche={messengerChromeId ?? undefined}
        >
          {pixel ? <PixelFontFaces /> : null}
          {otome ? <OtomeFontFaces /> : null}
          {y2kJelly ? <Y2kJellyFontFaces /> : null}
          {popComic ? <PopComicFontFaces /> : null}
          {dessertMenu ? <DessertMenuFontFaces /> : null}
          {summerPool ? <SummerPoolFontFaces /> : null}
          {morandiFog ? <MorandiFogFontFaces /> : null}
          {sakuraStory ? <SakuraStoryFontFaces /> : null}
          {pureBlack ? <PureBlackFontFaces /> : null}
          {discord ? <DiscordFontFaces night={discordNight} /> : null}
          {vapor ? <VaporFontFaces /> : null}
          {nokia ? <NokiaLcdFontFaces /> : null}
          {winXp ? <WinXpFontFaces /> : null}
          {qq2008 ? <Qq2008FontFaces /> : null}
          <Pressable
            type="button"
            aria-label="关闭体征监测"
            className={`absolute inset-0 ${
              receipt || pixel
                ? 'bg-black/45'
                : seoul ||
                    magazine ||
                    otome ||
                    y2kJelly ||
                    popComic ||
                    summerPool ||
                    morandiFog ||
                    sakuraStory
                  ? 'bg-black/25'
                  : discord
                    ? 'bg-black/55'
                  : vapor
                    ? 'bg-black/55'
                    : nokia || winXp || qq2008
                      ? 'bg-black/40'
                      : 'bg-black/40 backdrop-blur-[2px]'
            }`}
            onClick={onClose}
          >
            {null}
          </Pressable>

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="psyche-radar-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={
              pixel
                ? PIXEL_ENTER_TRANSITION
                : seoul
                  ? { duration: SEOUL.panelMs / 1000, ease: 'easeOut' }
                  : magazine
                    ? { duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }
                    : otome
                      ? { duration: OTOME.panelMs / 1000, ease: [0.34, 1.56, 0.64, 1] }
                      : y2kJelly
                        ? { duration: Y2K_JELLY.panelMs / 1000, ease: Y2K_JELLY.springEase }
                        : popComic
                          ? { duration: POP_COMIC.panelMs / 1000, ease: 'linear' }
                        : summerPool
                          ? { duration: SUMMER_POOL.panelMs / 1000, ease: SUMMER_POOL.springEase }
                        : morandiFog
                          ? { duration: MORANDI_FOG.panelMs / 1000, ease: MORANDI_FOG.springEase }
                        : sakuraStory
                          ? { duration: SAKURA_STORY.panelMs / 1000, ease: SAKURA_STORY.springEase }
                        : discord
                          ? { duration: discordPal.panelMs / 1000, ease: discordPal.ease }
                        : vapor
                          ? { duration: VAPOR.panelMs / 1000, ease: 'linear' }
                          : nokia
                            ? { duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' }
                            : winXp
                              ? { duration: WIN_XP.panelMs / 1000, ease: 'easeOut' }
                              : qq2008
                                ? { duration: QQ_2008.panelMs / 1000, ease: 'easeOut' }
                                : SHEET_SPRING
            }
            className={
              pixel || receipt || nokia
                ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[420px] flex-col overflow-hidden'
                : winXp || qq2008
                  ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[3px]'
                  : messengerPal
                    ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[16px]'
                  : seoul || magazine || otome || y2kJelly || summerPool || morandiFog || sakuraStory
                    ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[20px]'
                    : popComic
                      ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[0px]'
                    : discord
                      ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[8px]'
                    : vapor
                      ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[4px]'
                      : 'relative mx-auto flex h-[75vh] max-h-[75vh] w-full max-w-[520px] flex-col overflow-hidden rounded-t-[22px] border border-[#F3F4F6] bg-white/95 shadow-[0_-12px_48px_rgba(17,24,39,0.12)] backdrop-blur-xl'
            }
            style={
              pixel
                ? {
                    backgroundColor: PIXEL.chrome,
                    fontFamily: PIXEL.font,
                    color: PIXEL.white,
                    border: `2px solid ${PIXEL.white}`,
                    borderRadius: 0,
                    boxShadow: 'none',
                    marginTop: 8,
                  }
                : receipt
                  ? {
                      backgroundColor: RECEIPT.bg,
                      fontFamily: RECEIPT.font,
                      color: RECEIPT.ink,
                      boxShadow: '0 -8px 32px rgba(43,43,43,0.12)',
                      marginTop: 10,
                    }
                  : nokia
                    ? {
                        backgroundColor: NOKIA_LCD.lite,
                        fontFamily: NOKIA_LCD.font,
                        color: NOKIA_LCD.ink,
                        borderTop: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}`,
                        borderRadius: 0,
                        boxShadow: 'none',
                      }
                    : winXp
                      ? {
                          backgroundColor: WIN_XP.face,
                          fontFamily: WIN_XP.font,
                          color: WIN_XP.ink,
                          borderTop: `2px solid ${WIN_XP.white}`,
                          boxShadow: `inset -1px 0 0 ${WIN_XP.faceDk}, inset 1px 0 0 ${WIN_XP.faceLite}`,
                        }
                      : qq2008
                        ? {
                            backgroundColor: QQ_2008.face,
                            fontFamily: QQ_2008.font,
                            color: QQ_2008.ink,
                            borderTop: `1px solid ${QQ_2008.btnHi}`,
                            ...qq2008RaisedBorder({ borderWidth: 0 }),
                          }
                        : messengerPal
                          ? {
                              backgroundColor: messengerPal.pageBg,
                              fontFamily: messengerPal.font,
                              color: messengerPal.ink,
                              borderTop: `1px solid ${messengerPal.headerBorder}`,
                              boxShadow: '0 -10px 36px rgba(0,0,0,0.12)',
                            }
                        : seoul
                          ? {
                              backgroundColor: SEOUL.bg,
                              fontFamily: SEOUL.font,
                              color: SEOUL.ink,
                              borderTop: `1px solid ${SEOUL.rule}`,
                              boxShadow: 'none',
                            }
                          : magazine
                            ? {
                                backgroundColor: MAGAZINE.page,
                                fontFamily: MAGAZINE.serif,
                                color: MAGAZINE.ink,
                                borderTop: `1px solid ${MAGAZINE.rule}`,
                                boxShadow: 'none',
                              }
                            : otome
                              ? {
                                  backgroundColor: OTOME.bg,
                                  fontFamily: OTOME.font,
                                  color: OTOME.ink,
                                  borderTop: `1px solid ${OTOME.softPink}`,
                                  boxShadow: OTOME.shadow,
                                }
                              : y2kJelly
                                ? {
                                    ...y2kJellySurface(Y2K_JELLY.white, {
                                      border: 'rgba(255,126,200,0.35)',
                                      radius: '16px 16px 0 0',
                                      extraShadow: Y2K_JELLY.shadowPink,
                                    }),
                                    fontFamily: Y2K_JELLY.font,
                                    color: Y2K_JELLY.ink,
                                  }
                                : popComic
                                  ? {
                                      ...popComicHardSurface(POP_COMIC.yellow, { radius: 0 }),
                                      backgroundImage: `radial-gradient(circle, ${POP_COMIC.halftone} 1px, transparent 1.2px)`,
                                      backgroundSize: '8px 8px',
                                      backgroundColor: POP_COMIC.yellow,
                                      fontFamily: POP_COMIC.font,
                                      color: POP_COMIC.ink,
                                      borderTop: `${POP_COMIC.border}px solid ${POP_COMIC.ink}`,
                                    }
                                : dessertMenu
                                  ? {
                                      ...dessertMenuSurface(DESSERT_MENU.bg, { radius: '16px 16px 0 0' }),
                                      backgroundImage:
                                        'linear-gradient(rgba(90,58,46,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,58,46,0.05) 1px, transparent 1px)',
                                      backgroundSize: '16px 16px, 16px 16px',
                                      backgroundColor: DESSERT_MENU.bg,
                                      fontFamily: DESSERT_MENU.font,
                                      color: DESSERT_MENU.ink,
                                    }
                                : summerPool
                                  ? {
                                      ...summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
                                        border: 'rgba(255,255,255,0.7)',
                                        radius: '20px 20px 0 0',
                                        blur: SUMMER_POOL.blurHeader,
                                        extraShadow: SUMMER_POOL.shadowSoft,
                                      }),
                                      fontFamily: SUMMER_POOL.font,
                                      color: SUMMER_POOL.ink,
                                    }
                                : morandiFog
                                  ? {
                                      ...morandiFogGlassSurface(MORANDI_FOG.otherBubble, {
                                        border: 'rgba(255,255,255,0.7)',
                                        radius: '20px 20px 0 0',
                                        blur: MORANDI_FOG.blurHeader,
                                        extraShadow: MORANDI_FOG.shadowSoft,
                                      }),
                                      fontFamily: MORANDI_FOG.font,
                                      color: MORANDI_FOG.ink,
                                    }
                                : sakuraStory
                                  ? {
                                      ...sakuraStorySurface(
                                        'linear-gradient(160deg, rgba(255,245,247,0.92) 0%, rgba(255,230,238,0.88) 100%)',
                                        {
                                          border: SAKURA_STORY.glassBorder,
                                          radius: '20px 20px 0 0',
                                          blur: 'blur(16px)',
                                          shadow: SAKURA_STORY.shadowSoft,
                                        },
                                      ),
                                      fontFamily: SAKURA_STORY.font,
                                      color: SAKURA_STORY.ink,
                                    }
                                : pureBlack
                                  ? {
                                      ...pureBlackSurface(PURE_BLACK.bg, {
                                        radius: '14px 14px 0 0',
                                        border: PURE_BLACK.line,
                                      }),
                                      fontFamily: PURE_BLACK.font,
                                      color: PURE_BLACK.ink,
                                      boxShadow: 'none',
                                    }
                                : discord
                                  ? {
                                      ...discordSurface(discordPal.deep, {
                                        radius: '8px 8px 0 0',
                                        border: discordPal.headerLine,
                                      }),
                                      fontFamily: discordPal.font,
                                      color: discordPal.ink,
                                      boxShadow: 'none',
                                    }
                                : vapor
                                  ? {
                                      backgroundColor: VAPOR.bg,
                                      fontFamily: VAPOR.font,
                                      color: VAPOR.ink,
                                      borderTop: `1px solid ${VAPOR.cyan}`,
                                      boxShadow: VAPOR.glowCyanSoft,
                                    }
                                  : undefined
            }
            onMouseDown={(e) => e.stopPropagation()}
          >
            {pixel ? (
              <>
                <span style={{ position: 'absolute', top: -2, left: -2, width: 8, height: 8, background: PIXEL.white }} aria-hidden />
                <span style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, background: PIXEL.white }} aria-hidden />
                <span style={{ position: 'absolute', bottom: -2, left: -2, width: 8, height: 8, background: PIXEL.white }} aria-hidden />
                <span style={{ position: 'absolute', bottom: -2, right: -2, width: 8, height: 8, background: PIXEL.white }} aria-hidden />
              </>
            ) : null}
            {receipt ? <ReceiptSerratedEdge /> : null}
            {y2kJelly ? (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[6px] overflow-hidden rounded-t-[16px]">
                <div className="relative h-full w-full rotate-180">
                  <Y2kJellyCandyWave />
                </div>
              </div>
            ) : null}
            {dessertMenu ? (
              <div className="pointer-events-none absolute inset-x-0 top-0">
                <DessertMenuLaceEdge flip color={DESSERT_MENU.bg} />
              </div>
            ) : null}
            {sakuraStory ? (
              <div className="pointer-events-none absolute right-3 top-2" aria-hidden>
                <SakuraStoryHeaderBranchSilhouette />
              </div>
            ) : null}
            {summerPool ? (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[8px] overflow-hidden rounded-t-[20px]">
                <SummerPoolWaveLine color="rgba(255,255,255,0.9)" />
              </div>
            ) : null}
            {popComic ? (
              <div
                className="pointer-events-none absolute inset-x-0 top-0 px-3 pt-2 text-right"
                style={popComicFontStyle({
                  fontSize: 10,
                  fontWeight: 900,
                  color: POP_COMIC.primary,
                  textTransform: 'uppercase',
                })}
                aria-hidden
              >
                POW! VITALS
              </div>
            ) : null}

            {pixel || nokia ? (
              <div className="h-2 shrink-0" aria-hidden />
            ) : seoul || magazine || otome ? (
              <div className="flex shrink-0 justify-center pt-3 pb-1">
                <div
                  className="h-px w-8"
                  style={{
                    background: magazine ? MAGAZINE.rule : otome ? OTOME.softPink : SEOUL.rule,
                  }}
                  aria-hidden
                />
              </div>
            ) : y2kJelly ? (
              <div className="h-3 shrink-0" aria-hidden />
            ) : popComic ? (
              <div className="h-3 shrink-0" aria-hidden />
            ) : discord ? (
              <div className="flex shrink-0 justify-center pt-3 pb-1">
                <div className="h-1 w-10 rounded-full" style={{ background: discordPal.line }} aria-hidden />
              </div>
            ) : vapor ? (
              <div className="flex shrink-0 justify-center pt-3 pb-1">
                <div
                  className="h-px w-12"
                  style={{ background: VAPOR.cyan, boxShadow: VAPOR.glowCyan }}
                  aria-hidden
                />
              </div>
            ) : messengerPal ? (
              <div className="flex shrink-0 justify-center pt-3 pb-1">
                <div
                  className="h-1 w-10 rounded-full"
                  style={{ background: messengerPal.cardBorder }}
                  aria-hidden
                />
              </div>
            ) : !receipt ? (
            <div className="flex shrink-0 justify-center pt-2.5 pb-1">
              <div className="h-1 w-10 rounded-full bg-[#E5E7EB]" aria-hidden />
            </div>
            ) : (
              <div className="h-3 shrink-0" aria-hidden />
            )}

            <div
              className={`flex shrink-0 items-center justify-between ${
                receipt ||
                pixel ||
                seoul ||
                magazine ||
                otome ||
                y2kJelly ||
                popComic ||
                dessertMenu ||
                sakuraStory ||
                discord ||
                vapor ||
                nokia ||
                winXp
                  ? 'mx-4 px-0 pb-3 pt-2'
                  : 'px-5 pb-3 pt-1'
              }`}
              style={
                pixel
                  ? { borderBottom: `2px solid ${PIXEL.white}` }
                  : receipt
                    ? { borderBottom: `1px dashed ${RECEIPT.rule}` }
                    : nokia
                      ? { borderBottom: `${NOKIA_LCD.border}px solid ${NOKIA_LCD.ink}` }
                      : winXp
                        ? { borderBottom: `1px solid ${WIN_XP.faceDark}` }
                        : seoul
                          ? { borderBottom: `1px solid ${SEOUL.rule}` }
                          : otome
                            ? { borderBottom: `1px solid ${OTOME.softPink}` }
                            : y2kJelly
                              ? { borderBottom: `1px solid rgba(255,126,200,0.28)` }
                              : popComic
                                ? { borderBottom: `3px solid ${POP_COMIC.ink}` }
                              : sakuraStory
                                ? { borderBottom: `1px solid ${SAKURA_STORY.glassBorder}` }
                              : discord
                                ? { borderBottom: `1px solid ${discordPal.headerLine}` }
                              : vapor
                                ? { borderBottom: `1px solid ${VAPOR.softCyan}` }
                                : undefined
              }
            >
              <div className="flex min-w-0 items-center gap-2">
                {receipt ||
                pixel ||
                seoul ||
                magazine ||
                otome ||
                y2kJelly ||
                popComic ||
                dessertMenu ||
                sakuraStory ||
                discord ||
                vapor ||
                nokia ||
                winXp ? null : (
                <Activity size={16} strokeWidth={1.75} style={{ color: INK }} aria-hidden />
                )}
                <div className="min-w-0">
                  <p
                    id="psyche-radar-title"
                    className={
                      receipt ||
                      pixel ||
                      seoul ||
                      magazine ||
                      otome ||
                      y2kJelly ||
                      popComic ||
                      dessertMenu ||
                      sakuraStory ||
                      discord ||
                      vapor ||
                      nokia ||
                      winXp
                        ? 'truncate'
                        : 'text-[15px] font-semibold tracking-tight'
                    }
                    style={
                      pixel
                        ? pixelFontStyle({ fontSize: 14, color: PIXEL.yellow })
                        : receipt
                          ? receiptFontStyle({ fontSize: 13, fontWeight: 700, letterSpacing: '0.14em' })
                          : nokia
                            ? nokiaLcdFontStyle({ fontSize: 14, fontWeight: 700 })
                            : winXp
                              ? winXpFontStyle({ fontSize: 14, fontWeight: 700 })
                              : seoul
                                ? seoulFontStyle({ fontSize: 15, fontWeight: 400 })
                                : magazine
                                  ? magazineBodyStyle({ fontSize: 15 })
                                  : otome
                                    ? otomeFontStyle({ fontSize: 15, fontWeight: 500 })
                                    : y2kJelly
                                      ? y2kJellyFontStyle({ fontSize: 15, fontWeight: 700 })
                                      : popComic
                                        ? popComicFontStyle({ fontSize: 15, fontWeight: 900, textTransform: 'uppercase' })
                                      : dessertMenu
                                        ? dessertMenuTitleStyle({ fontSize: 16, fontWeight: 600 })
                                      : sakuraStory
                                        ? sakuraStoryTitleStyle({ fontSize: 16, fontWeight: 600, color: SAKURA_STORY.deep })
                                      : discord
                                        ? discordFontStyle({
                                            fontSize: 16,
                                            fontWeight: 600,
                                            color: discordPal.title,
                                          })
                                      : vapor
                                        ? vaporFontStyle({
                                            fontSize: 14,
                                            color: VAPOR.cyan,
                                            textShadow: `0 0 8px ${VAPOR.cyan}`,
                                          })
                                        : messengerPal
                                          ? {
                                              fontFamily: messengerPal.font,
                                              fontSize: 16,
                                              fontWeight: 600,
                                              color: messengerPal.ink,
                                            }
                                        : { color: INK }
                    }
                  >
                    {pixel
                      ? '◆ VITAL STATUS'
                      : receipt
                        ? 'VITAL CHECK'
                        : discord
                          ? '体征与心理监测'
                        : vapor
                          ? 'VITAL SCAN_'
                          : y2kJelly
                            ? '✦ 体征与心理监测'
                            : popComic
                              ? 'VITAL CHECK'
                            : dessertMenu
                              ? '今日甜度'
                            : sakuraStory
                              ? '樱下体征'
                            : '体征与心理监测'}
                  </p>
                  {seoul ? <p style={seoulLabelStyle({ marginTop: 2 })}>VITALS</p> : null}
                  {otome ? (
                    <p style={otomeMetaStyle({ marginTop: 2, fontSize: 10, letterSpacing: '0.14em' })}>
                      VITALS
                    </p>
                  ) : null}
                  {y2kJelly ? (
                    <p style={y2kJellyMetaStyle({ marginTop: 2, fontSize: 10, color: Y2K_JELLY.pink })}>
                      VITALS
                    </p>
                  ) : null}
                  {popComic ? (
                    <p style={popComicMetaStyle({ marginTop: 2, fontSize: 10, textTransform: 'uppercase' })}>
                      THE NEXT DAY…
                    </p>
                  ) : null}
                  {dessertMenu ? (
                    <p
                      style={dessertMenuMetaStyle({
                        marginTop: 2,
                        fontSize: 10,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: DESSERT_MENU.primary,
                      })}
                    >
                      MENU
                    </p>
                  ) : null}
                  {sakuraStory ? (
                    <p
                      style={sakuraStoryMetaStyle({
                        marginTop: 2,
                        fontSize: 10,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: SAKURA_STORY.accent,
                      })}
                    >
                      SAKURA
                    </p>
                  ) : null}
                  {discord ? (
                    <p
                      style={discordMetaStyle({
                        marginTop: 2,
                        fontSize: 10,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: discordPal.blurple,
                      })}
                    >
                      DISCORD
                    </p>
                  ) : null}
                  {vapor ? <p style={vaporDecoEnStyle({ marginTop: 2 })}>PSYCHE</p> : null}
                  {lastGeneratedAt ? (
                    <p
                      className="mt-0.5 text-[10px] tracking-wide"
                      style={
                        pixel
                          ? pixelCaptionStyle({ color: PIXEL.muted })
                          : receipt
                            ? receiptMetaStyle({ fontSize: 9 })
                            : seoul
                              ? seoulMetaStyle({ fontSize: 10 })
                              : magazine
                                ? magazineCaptionStyle()
                                : otome
                                  ? otomeMetaStyle({ fontSize: 10 })
                                  : y2kJelly
                                    ? y2kJellyMetaStyle({ fontSize: 10 })
                                    : popComic
                                      ? popComicMetaStyle({ fontSize: 10 })
                                    : dessertMenu
                                      ? dessertMenuMetaStyle({ fontSize: 10 })
                                    : sakuraStory
                                      ? sakuraStoryMetaStyle({ fontSize: 10 })
                                    : discord
                                      ? discordMetaStyle({ fontSize: 10 })
                                    : vapor
                                      ? vaporMetaStyle({ fontSize: 10 })
                                      : { color: MUTED }
                      }
                    >
                      {pixel || receipt || vapor
                        ? `PRINT ${formatCharacterPsycheGeneratedAt(lastGeneratedAt)}`
                        : `上次生成 ${formatCharacterPsycheGeneratedAt(lastGeneratedAt)}`}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {onGenerate ? (
                  pixel ? (
                    <PixelOutlineButton onClick={onGenerate} disabled={generating || loading}>
                      {generating ? '…' : '生成状态'}
                    </PixelOutlineButton>
                  ) : seoul ? (
                    <SeoulTextButton onClick={onGenerate} disabled={generating || loading}>
                      {generating ? '生成中…' : '生成状态 GENERATE'}
                    </SeoulTextButton>
                  ) : receipt ? (
                    <ReceiptDashedButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      danger
                      className="!w-auto px-2 py-1"
                    >
                      {generating ? 'PRINT…' : '[生成]'}
                    </ReceiptDashedButton>
                  ) : otome ? (
                    <OtomeTextButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </OtomeTextButton>
                  ) : y2kJelly ? (
                    <Y2kJellySolidButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </Y2kJellySolidButton>
                  ) : popComic ? (
                    <PopComicSolidButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      primary
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </PopComicSolidButton>
                  ) : dessertMenu ? (
                    <DessertMenuSolidButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      primary
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </DessertMenuSolidButton>
                  ) : sakuraStory ? (
                    <SakuraStorySolidButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      primary
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </SakuraStorySolidButton>
                  ) : pureBlack ? (
                    <PureBlackSolidButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </PureBlackSolidButton>
                  ) : discord ? (
                    <DiscordSolidButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      primary
                      className="!w-auto px-3 py-1.5"
                      night={discordNight}
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </DiscordSolidButton>
                  ) : summerPool ? (
                    <Pressable
                      type="button"
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="wx-summer-pool-press px-3 py-1.5 disabled:opacity-45"
                      style={{
                        ...summerPoolFontStyle({
                          fontSize: 12,
                          fontWeight: 700,
                          color: SUMMER_POOL.primary,
                        }),
                        background: SUMMER_POOL.otherBubble,
                        border: `1.5px solid ${SUMMER_POOL.primary}`,
                        borderRadius: SUMMER_POOL.pillRadius,
                        backdropFilter: SUMMER_POOL.blur,
                      }}
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </Pressable>
                  ) : morandiFog ? (
                    <Pressable
                      type="button"
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="wx-morandi-fog-press px-3 py-1.5 disabled:opacity-45"
                      style={{
                        ...morandiFogFontStyle({
                          fontSize: 12,
                          fontWeight: 700,
                          color: MORANDI_FOG.fogBlue,
                        }),
                        background: MORANDI_FOG.otherBubble,
                        border: `1.5px solid ${MORANDI_FOG.fogBlue}`,
                        borderRadius: MORANDI_FOG.pillRadius,
                        backdropFilter: MORANDI_FOG.blur,
                      }}
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </Pressable>
                  ) : vapor ? (
                    <VaporTextButton
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="!w-auto px-3 py-1.5"
                    >
                      {generating ? 'SCAN…' : 'GENERATE'}
                    </VaporTextButton>
                  ) : nokia ? (
                    <Pressable
                      type="button"
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="border-0 px-2 py-1.5 disabled:opacity-40"
                      style={nokiaLcdFontStyle({
                        fontSize: 12,
                        fontWeight: 700,
                        background: NOKIA_LCD.ink,
                        color: NOKIA_LCD.lite,
                        borderRadius: NOKIA_LCD.radius,
                        boxShadow: 'none',
                      })}
                    >
                      {generating ? '…' : '[生成]'}
                    </Pressable>
                  ) : winXp ? (
                    <Pressable
                      type="button"
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="px-2.5 py-1.5 disabled:opacity-40"
                      style={winXpFontStyle({
                        fontSize: 12,
                        fontWeight: 700,
                        color: WIN_XP.white,
                        background: `linear-gradient(180deg, ${WIN_XP.startHi} 0%, ${WIN_XP.startTop} 40%, ${WIN_XP.startBot} 100%)`,
                        border: `1px solid ${WIN_XP.startBot}`,
                        borderRadius: WIN_XP.radius,
                      })}
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </Pressable>
                  ) : qq2008 ? (
                    <Pressable
                      type="button"
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="px-2.5 py-1.5 disabled:opacity-40"
                      style={qq2008FontStyle({
                        fontSize: 12,
                        fontWeight: 700,
                        color: QQ_2008.white,
                        background: qq2008ChromeGradient(),
                        border: `1px solid ${QQ_2008.faceDk}`,
                        borderRadius: QQ_2008.radius,
                      })}
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </Pressable>
                  ) : (
                    <Pressable
                      type="button"
                      onClick={onGenerate}
                      disabled={generating || loading}
                      className="rounded-[10px] border border-[#111827] px-3 py-1.5 text-[12px] font-medium tracking-wide transition-colors disabled:opacity-45"
                      style={{ color: INK }}
                    >
                      {generating ? '生成中…' : '生成状态'}
                    </Pressable>
                  )
                ) : null}
                <Pressable
                  type="button"
                  onClick={onClose}
                  aria-label="关闭"
                  className={
                    receipt ||
                    pixel ||
                    seoul ||
                    magazine ||
                    otome ||
                    y2kJelly ||
                    popComic ||
                    dessertMenu ||
                    sakuraStory ||
                    vapor
                      ? 'flex h-8 w-8 items-center justify-center'
                      : 'flex size-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white transition-transform active:scale-95'
                  }
                  style={
                    pixel
                      ? pixelFontStyle({ fontSize: 16, color: PIXEL.white })
                      : receipt
                        ? receiptFontStyle({ fontSize: 14, fontWeight: 700 })
                        : seoul
                          ? seoulFontStyle({ fontSize: 18, color: SEOUL.muted, fontWeight: 300 })
                          : otome
                            ? otomeFontStyle({ fontSize: 18, color: OTOME.muted })
                            : y2kJelly
                              ? y2kJellyFontStyle({ fontSize: 18, color: Y2K_JELLY.muted })
                              : sakuraStory
                                ? sakuraStoryFontStyle({ fontSize: 18, color: SAKURA_STORY.muted })
                              : vapor
                                ? vaporFontStyle({ fontSize: 18, color: VAPOR.muted })
                                : undefined
                  }
                >
                  {receipt ||
                  pixel ||
                  seoul ||
                  magazine ||
                  otome ||
                  y2kJelly ||
                  popComic ||
                  dessertMenu ||
                  sakuraStory ||
                  vapor ? (
                    '×'
                  ) : (
                  <X size={16} strokeWidth={1.75} style={{ color: MUTED }} aria-hidden />
                  )}
                </Pressable>
              </div>
            </div>

            {err ? (
              <div
                className={
                  receipt ||
                  pixel ||
                  seoul ||
                  magazine ||
                  otome ||
                  y2kJelly ||
                  popComic ||
                  dessertMenu ||
                  sakuraStory ||
                  vapor
                    ? `mx-4 mb-2 px-2 py-2${vapor ? ' wx-vapor-alert' : ''}`
                    : 'mx-5 mb-2 rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2.5'
                }
                style={
                  pixel
                    ? { border: `2px solid ${PIXEL.danger}` }
                    : receipt
                      ? { border: `1px dashed ${RECEIPT.accent}` }
                      : seoul
                        ? { border: `1px solid ${SEOUL.alert}` }
                        : magazine
                          ? { border: `1px solid ${MAGAZINE.accent}` }
                          : otome
                            ? { border: `1px solid ${OTOME.berry}` }
                            : y2kJelly
                              ? {
                                  ...y2kJellySurface(Y2K_JELLY.white, {
                                    border: Y2K_JELLY.pink,
                                    radius: 14,
                                  }),
                                }
                              : vapor
                                ? { border: `1px solid ${VAPOR.pink}`, boxShadow: VAPOR.glowPinkSoft }
                                : undefined
                }
              >
                <p
                  className="text-[12px] leading-relaxed"
                  style={
                    pixel
                      ? pixelFontStyle({ fontSize: 12, color: PIXEL.danger })
                      : receipt
                        ? receiptFontStyle({ fontSize: 11, color: RECEIPT.accent })
                        : seoul
                          ? seoulFontStyle({ fontSize: 12, color: SEOUL.alert })
                          : magazine
                            ? magazineBodyStyle({ fontSize: 12, color: MAGAZINE.accent })
                            : otome
                              ? otomeFontStyle({ fontSize: 12, color: OTOME.berry })
                              : y2kJelly
                                ? y2kJellyFontStyle({ fontSize: 12, color: Y2K_JELLY.pink })
                                : vapor
                                  ? vaporFontStyle({ fontSize: 12, color: VAPOR.pink })
                                  : { color: INK }
                  }
                >
                  {err}
                </p>
                {onDismissGenerateError ? (
                  <Pressable
                    type="button"
                    onClick={onDismissGenerateError}
                    className="mt-2 text-[11px] underline"
                    style={
                      pixel
                        ? pixelCaptionStyle({ color: PIXEL.muted })
                        : receipt
                          ? receiptMetaStyle({ fontSize: 10 })
                          : seoul
                            ? seoulMetaStyle()
                            : magazine
                              ? magazineCaptionStyle()
                              : otome
                                ? otomeMetaStyle()
                                : y2kJelly
                                  ? y2kJellyMetaStyle()
                                  : vapor
                                    ? vaporMetaStyle()
                                    : { color: MUTED }
                    }
                  >
                    {pixel || receipt || vapor ? '[OK]' : '知道了'}
                  </Pressable>
                ) : null}
              </div>
            ) : null}

            <div
              className={`min-h-0 flex-1 overflow-y-auto pb-8 [scrollbar-width:thin] ${
                receipt ||
                pixel ||
                seoul ||
                magazine ||
                otome ||
                y2kJelly ||
                popComic ||
                dessertMenu ||
                sakuraStory ||
                vapor
                  ? 'px-4'
                  : 'px-5'
              }`}
            >
              {magazine ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `1px solid ${MAGAZINE.rule}` }}
                >
                  <div
                    className="size-10 shrink-0 overflow-hidden"
                    style={{
                      borderRadius: 0,
                      border: `1px solid ${MAGAZINE.rule}`,
                      background: MAGAZINE.tile,
                    }}
                  >
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={magazineBodyStyle({ color: MAGAZINE.muted, fontSize: 14 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate" style={magazineBodyStyle({ fontSize: 15 })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p
                        className="mt-0.5 truncate"
                        style={magazineCaptionStyle({ textTransform: 'none', letterSpacing: '0.04em' })}
                      >
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p style={magazineBodyStyle({ fontSize: 22, lineHeight: 1 })}>
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} magazine /> : null}
                    </div>
                    <p style={magazineCaptionStyle({ marginTop: 2 })}>AFF</p>
                  </div>
                </div>
              ) : otome ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `1px solid ${OTOME.softPink}` }}
                >
                  <div
                    className="size-10 shrink-0 overflow-hidden"
                    style={{
                      borderRadius: OTOME.radius,
                      border: `1px solid ${OTOME.softStroke}`,
                      background: OTOME.softPink,
                      boxShadow: OTOME.shadow,
                    }}
                  >
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={otomeFontStyle({ color: OTOME.muted, fontSize: 14 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate" style={otomeFontStyle({ fontSize: 15 })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-0.5 truncate" style={otomeMetaStyle()}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p style={otomeFontStyle({ fontSize: 22, lineHeight: 1, color: OTOME.accent })}>
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} otome /> : null}
                    </div>
                    <p style={otomeMetaStyle({ marginTop: 2, fontSize: 10, letterSpacing: '0.12em' })}>AFF</p>
                  </div>
                </div>
              ) : popComic ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `3px solid ${POP_COMIC.ink}` }}
                >
                  <div
                    className="size-10 shrink-0 overflow-hidden"
                    style={popComicHardSurface(POP_COMIC.white, { radius: 0 })}
                  >
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={popComicFontStyle({ color: POP_COMIC.muted, fontSize: 14, fontWeight: 900 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate" style={popComicFontStyle({ fontSize: 15, fontWeight: 900, textTransform: 'uppercase' })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-0.5 truncate" style={popComicMetaStyle()}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p style={popComicFontStyle({ fontSize: 22, lineHeight: 1, color: POP_COMIC.primary, fontWeight: 900 })}>
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} popComic /> : null}
                    </div>
                    <p style={popComicMetaStyle({ marginTop: 2, fontSize: 10, textTransform: 'uppercase' })}>AFF</p>
                  </div>
                </div>
              ) : y2kJelly ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `1px solid rgba(255,126,200,0.28)` }}
                >
                  <div
                    className="size-10 shrink-0 overflow-hidden"
                    style={{
                      ...y2kJellySurface(Y2K_JELLY.track, {
                        border: 'rgba(255,126,200,0.35)',
                        radius: Y2K_JELLY.radius,
                      }),
                    }}
                  >
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={y2kJellyFontStyle({ color: Y2K_JELLY.muted, fontSize: 14 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate" style={y2kJellyFontStyle({ fontSize: 15 })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-0.5 truncate" style={y2kJellyMetaStyle()}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p style={y2kJellyFontStyle({ fontSize: 22, lineHeight: 1, color: Y2K_JELLY.pink })}>
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} y2kJelly /> : null}
                    </div>
                    <p style={y2kJellyMetaStyle({ marginTop: 2, fontSize: 10, color: Y2K_JELLY.pink })}>
                      AFF
                    </p>
                  </div>
                </div>
              ) : vapor ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `1px solid ${VAPOR.softCyan}` }}
                >
                  <div
                    className="size-10 shrink-0 overflow-hidden"
                    style={{
                      borderRadius: VAPOR.radius,
                      border: `1px solid ${VAPOR.cyan}`,
                      boxShadow: `0 0 0 1px ${VAPOR.pink}, ${VAPOR.glowCyanSoft}`,
                      background: VAPOR.page,
                    }}
                  >
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={vaporFontStyle({ color: VAPOR.muted, fontSize: 14 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate"
                      style={vaporFontStyle({
                        fontSize: 15,
                        textShadow: `1px 0 0 rgba(255,110,199,0.45), -1px 0 0 rgba(0,240,255,0.4)`,
                      })}
                    >
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-0.5 truncate" style={vaporMetaStyle()}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p
                        style={vaporFontStyle({
                          fontSize: 22,
                          lineHeight: 1,
                          color: VAPOR.pink,
                          textShadow: `0 0 8px ${VAPOR.pink}`,
                        })}
                      >
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} vapor /> : null}
                    </div>
                    <p style={vaporDecoEnStyle({ marginTop: 2 })}>AFF</p>
                  </div>
                </div>
              ) : seoul ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `1px solid ${SEOUL.rule}` }}
                >
                  <div
                    className="size-10 shrink-0 overflow-hidden"
                    style={{
                      borderRadius: SEOUL.radius,
                      border: `1px solid ${SEOUL.rule}`,
                      background: SEOUL.selfBubble,
                    }}
                  >
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={seoulFontStyle({ color: SEOUL.muted, fontSize: 14 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate" style={seoulFontStyle({ fontSize: 15, fontWeight: 400 })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-0.5 truncate" style={seoulMetaStyle()}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className="tabular-nums"
                      style={seoulFontStyle({ fontSize: 22, fontWeight: 300, lineHeight: 1.2 })}
                    >
                      {loading || !state ? '—' : affection}
                    </p>
                    <p style={seoulLabelStyle()}>AFF</p>
                  </div>
                </div>
              ) : pixel ? (
                <div
                  className="flex items-center gap-3 pb-4 pt-3"
                  style={{ borderBottom: `2px solid ${PIXEL.white}` }}
                >
                  <div
                    className="size-14 shrink-0 overflow-hidden"
                    style={{
                      border: `2px solid ${PIXEL.white}`,
                      background: PIXEL.black,
                      imageRendering: 'pixelated',
                    }}
                  >
                    {avatarUrl?.trim() ? (
                      <img
                        src={avatarUrl.trim()}
                        alt=""
                        className="size-full object-cover"
                        draggable={false}
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={pixelFontStyle({ color: PIXEL.muted, fontSize: 18 })}
                      >
                        {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate" style={pixelFontStyle({ color: PIXEL.mint, fontSize: 16 })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-1 truncate" style={pixelCaptionStyle({ color: PIXEL.muted })}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p style={pixelFontStyle({ fontSize: 24, color: PIXEL.yellow, lineHeight: '28px' })}>
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} pixel /> : null}
                    </div>
                    <p style={pixelCaptionStyle({ color: PIXEL.muted })}>♥ AFF</p>
                  </div>
                </div>
              ) : receipt ? (
                <div
                  className="flex items-end justify-between gap-3 pb-4 pt-3"
                  style={{ borderBottom: `1px dashed ${RECEIPT.rule}` }}
                >
                  <div className="min-w-0">
                    <p style={receiptMetaStyle({ fontSize: 9, letterSpacing: '0.16em' })}>SUBJECT</p>
                    <p className="mt-1 truncate" style={receiptFontStyle({ fontSize: 16, fontWeight: 700 })}>
                      {name}
                    </p>
                    {state?.relationshipDef ? (
                      <p className="mt-1 truncate" style={receiptMetaStyle({ fontSize: 10 })}>
                        {state.relationshipDef}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-end justify-end gap-1">
                      <p style={receiptFontStyle({ fontSize: 28, fontWeight: 700, lineHeight: 1 })}>
                        {loading || !state ? '—' : affection}
                      </p>
                      {!loading && state ? <MetricDeltaBadge delta={affectionDelta} receipt /> : null}
                    </div>
                    <p style={receiptMetaStyle({ fontSize: 9, letterSpacing: '0.12em' })}>AFFINITY</p>
                  </div>
                </div>
              ) : (
              <div className="grid grid-cols-3 items-start border-b border-[#F3F4F6] pb-5 pt-1">
                <div aria-hidden />
                <div className="flex flex-col items-center text-center">
                  <div className="size-16 overflow-hidden rounded-full border border-[#F3F4F6] bg-[#F9FAFB] shadow-sm">
                    {avatarUrl?.trim() ? (
                      <img src={avatarUrl.trim()} alt="" className="size-full object-cover" draggable={false} />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[20px] font-light" style={{ color: MUTED }}>
                          {name.slice(0, 1) || '?'}
                      </div>
                    )}
                  </div>
                  <p className="mt-3 text-[17px] font-semibold tracking-tight" style={{ color: INK }}>
                      {name}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-end justify-end gap-1.5">
                    <p className="font-mono text-3xl font-medium tabular-nums leading-none" style={{ color: INK }}>
                      {loading || !state ? '—' : affection}
                    </p>
                    {!loading && state ? <MetricDeltaBadge delta={affectionDelta} /> : null}
                  </div>
                  <p className="mt-1 text-[10px] tracking-wide" style={{ color: MUTED }}>
                    好感度
                  </p>
                </div>
              </div>
              )}

              <div
                className={`mt-4 flex ${
                  receipt
                    ? 'flex-col gap-0'
                    : pixel
                      ? 'items-stretch justify-center gap-1 pb-3'
                      : y2kJelly
                        ? 'items-center justify-center gap-2 pb-3'
                        : seoul || magazine || otome || vapor
                          ? 'items-center justify-center gap-6 pb-3'
                          : 'items-center justify-center gap-1 border-b border-[#F3F4F6] pb-3'
                }`}
                style={
                  pixel
                    ? { borderBottom: `2px solid ${PIXEL.white}`, paddingBottom: 8 }
                    : receipt
                      ? { borderBottom: `1px dashed ${RECEIPT.rule}`, paddingBottom: 8 }
                      : seoul
                        ? { borderBottom: `1px solid ${SEOUL.rule}`, paddingBottom: 8 }
                        : magazine
                          ? { borderBottom: `1px solid ${MAGAZINE.rule}`, paddingBottom: 8 }
                          : otome
                            ? { borderBottom: `1px solid ${OTOME.softPink}`, paddingBottom: 8 }
                            : y2kJelly
                              ? { borderBottom: `1px solid rgba(255,126,200,0.28)`, paddingBottom: 8 }
                              : vapor
                                ? { borderBottom: `1px solid ${VAPOR.softCyan}`, paddingBottom: 8 }
                                : undefined
                }
              >
                {CHARACTER_PSYCHE_PAGES.map((p, idx) => {
                  const active = idx === activePage
                  if (pixel) {
                  return (
                    <Pressable
                      key={p.id}
                      type="button"
                      onClick={() => setActivePage(idx)}
                        className="flex-1 px-2 py-2 text-center"
                        style={pixelFontStyle({
                          fontSize: 12,
                          color: active ? PIXEL.black : PIXEL.mint,
                          background: active ? PIXEL.yellow : PIXEL.black,
                          border: `2px solid ${active ? PIXEL.yellow : PIXEL.white}`,
                          transition: `background ${PIXEL.enterMs}ms steps(${PIXEL.steps})`,
                        })}
                      >
                        {p.tabIndex} {p.tabZh}
                      </Pressable>
                    )
                  }
                  if (seoul) {
                    return (
                      <Pressable
                        key={p.id}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="relative px-1 py-2 text-center"
                        style={seoulLabelStyle({
                          color: active ? SEOUL.ink : SEOUL.muted,
                          letterSpacing: SEOUL.labelTracking,
                        })}
                      >
                        {p.tabIndex}
                        {active ? (
                      <span
                            className="absolute bottom-0 left-1/2 h-px w-5 -translate-x-1/2"
                            style={{ background: SEOUL.accent }}
                            aria-hidden
                          />
                        ) : null}
                      </Pressable>
                    )
                  }
                  if (otome) {
                    return (
                      <Pressable
                        key={p.id}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="relative px-2 py-2 text-center"
                        style={otomeMetaStyle({
                          fontSize: 11,
                          color: active ? OTOME.accent : OTOME.muted,
                        })}
                      >
                        {p.tabZh}
                        {active ? (
                          <span
                            className="absolute bottom-0 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full"
                            style={{ background: OTOME.accent }}
                            aria-hidden
                          />
                        ) : null}
                      </Pressable>
                    )
                  }
                  if (y2kJelly) {
                    return (
                      <Pressable
                        key={p.id}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="px-3 py-1.5 text-center"
                        style={{
                          ...y2kJellyFontStyle({
                            fontSize: 11,
                            fontWeight: 700,
                            color: active ? Y2K_JELLY.white : Y2K_JELLY.muted,
                          }),
                          ...(active
                            ? y2kJellySurface(y2kJellySelfBubbleBg(), {
                                radius: Y2K_JELLY.pillRadius,
                                extraShadow: Y2K_JELLY.shadowPink,
                              })
                            : y2kJellySurface(Y2K_JELLY.white, {
                                border: 'rgba(255,126,200,0.22)',
                                radius: Y2K_JELLY.pillRadius,
                                extraShadow: 'none',
                              })),
                          transition: `transform ${Y2K_JELLY.hoverMs}ms ${Y2K_JELLY.spring}`,
                        }}
                      >
                        {p.tabZh}
                      </Pressable>
                    )
                  }
                  if (sakuraStory) {
                    return (
                      <Pressable
                        key={p.id}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="wx-sakura-story-press px-3 py-1.5 text-center"
                        style={{
                          ...sakuraStoryFontStyle({
                            fontSize: 11,
                            fontWeight: 600,
                            color: active ? SAKURA_STORY.white : SAKURA_STORY.muted,
                          }),
                          background: active ? '#F08CAF' : 'transparent',
                          borderRadius: SAKURA_STORY.pillRadius,
                          border: active ? `1px solid ${SAKURA_STORY.accent}` : `1px solid transparent`,
                          transition: `background ${SAKURA_STORY.panelMs}ms ${SAKURA_STORY.spring}`,
                        }}
                      >
                        {p.tabZh}
                      </Pressable>
                    )
                  }
                  if (vapor) {
                    return (
                      <Pressable
                        key={p.id}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="relative px-2 py-2 text-center"
                        style={vaporFontStyle({
                          fontSize: 11,
                          letterSpacing: '0.08em',
                          color: active ? VAPOR.cyan : VAPOR.muted,
                          textShadow: active ? `0 0 8px ${VAPOR.cyan}` : 'none',
                        })}
                      >
                        {p.tabIndex}
                        {active ? (
                          <span
                            className="absolute bottom-0 left-1/2 h-px w-5 -translate-x-1/2"
                            style={{ background: VAPOR.cyan, boxShadow: VAPOR.glowCyanSoft }}
                            aria-hidden
                          />
                        ) : null}
                      </Pressable>
                    )
                  }
                  if (receipt) {
                    return (
                      <Pressable
                        key={p.id}
                        type="button"
                        onClick={() => setActivePage(idx)}
                        className="flex w-full items-center justify-between py-1.5 text-left"
                        style={receiptFontStyle({
                          fontSize: 12,
                          fontWeight: active ? 700 : 400,
                          color: active ? RECEIPT.ink : RECEIPT.muted,
                        })}
                      >
                        <span>
                          {p.tabIndex} · {p.tabEn}
                        </span>
                        <span style={{ color: active ? RECEIPT.accent : RECEIPT.muted }}>{active ? '◀' : '·'}</span>
                      </Pressable>
                    )
                  }
                  return (
                    <Pressable
                      key={p.id}
                      type="button"
                      onClick={() => setActivePage(idx)}
                      className="rounded-md px-2.5 py-1.5 transition-colors"
                      style={{ background: active ? '#F9FAFB' : 'transparent' }}
                    >
                      <span className="block text-[11px] font-medium tracking-wide" style={{ color: active ? INK : MUTED }}>
                        {p.tabIndex} {p.tabZh}
                      </span>
                    </Pressable>
                  )
                })}
              </div>

              {!receipt && !pixel && !seoul && !magazine && !otome && !y2kJelly && !popComic && !dessertMenu && !vapor ? (
              <div className="mt-2 flex justify-center gap-1.5 pb-3">
                {CHARACTER_PSYCHE_PAGES.map((p, idx) => (
                  <span
                    key={`dot-${p.id}`}
                    className="size-1.5 rounded-full transition-colors"
                    style={{ background: idx === activePage ? INK : '#E5E7EB' }}
                    aria-hidden
                  />
                ))}
              </div>
              ) : null}

              {loading ? (
                <div className="space-y-3 pt-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-3"
                      style={{
                        background: pixel
                          ? PIXEL.muted
                          : receipt
                            ? RECEIPT.rule
                            : seoul
                              ? SEOUL.rule
                              : magazine
                                ? MAGAZINE.rule
                                : otome
                                  ? OTOME.softPink
                                  : y2kJelly
                                    ? Y2K_JELLY.track
                                    : vapor
                                      ? VAPOR.softCyan
                                      : '#F3F4F6',
                        opacity: 0.35,
                        width: `${70 + (i % 3) * 10}%`,
                        borderRadius: y2kJelly ? Y2K_JELLY.pillRadius : undefined,
                        animation: pixel
                          ? `wxPixelTextBlink ${PIXEL.cursorMs}ms steps(1) infinite`
                          : 'pulse 1.5s ease-in-out infinite',
                      }}
                    />
                  ))}
                </div>
              ) : state ? (
                <div ref={carouselRef} className="overflow-hidden pt-2">
                  <motion.div
                    className="flex touch-pan-y"
                    style={{ width: `${pageCount * 100}%` }}
                    drag="x"
                    dragConstraints={{
                      left: carouselWidth > 0 ? -(pageCount - 1) * carouselWidth : 0,
                      right: 0,
                    }}
                    dragElastic={pixel || vapor ? 0 : 0.12}
                    onDragEnd={onDragEnd}
                    animate={{ x: `-${(activePage * 100) / pageCount}%` }}
                    transition={
                      pixel
                        ? PIXEL_ENTER_TRANSITION
                        : seoul
                          ? { duration: SEOUL.panelMs / 1000, ease: 'easeOut' }
                          : magazine
                            ? { duration: MAGAZINE.enterMs / 1000, ease: 'easeOut' }
                            : otome
                              ? { duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] }
                              : y2kJelly
                                ? { duration: Y2K_JELLY.enterMs / 1000, ease: Y2K_JELLY.springEase }
                                : vapor
                                  ? { duration: VAPOR.panelMs / 1000, ease: 'linear' }
                                  : { type: 'spring', stiffness: 380, damping: 36 }
                    }
                  >
                    {CHARACTER_PSYCHE_PAGES.map((p, idx) => (
                      <div key={p.id} className="shrink-0" style={{ width: `${100 / pageCount}%` }}>
                        <PsychePagePanel
                          pageIndex={idx}
                          activePage={activePage}
                          state={state}
                          previousMetrics={previousMetrics}
                          summary={
                            summaries?.[p.id as CharacterPsychePageId]?.trim() ||
                            (receipt || pixel
                              ? '— NO NOTE —'
                              : vapor
                                ? 'NO NOTE_'
                                : nokia
                                  ? '暂无侧写'
                                  : seoul ||
                                      magazine ||
                                      otome ||
                                      y2kJelly ||
                                      popComic ||
                                      dessertMenu ||
                                      summerPool
                                    ? '暂无侧写'
                                    : '暂无侧写总结。')
                          }
                          receipt={receipt}
                          pixel={pixel}
                          seoul={seoul}
                          magazine={magazine}
                          otome={otome}
                          y2kJelly={y2kJelly}
                          popComic={popComic}
                          dessertMenu={dessertMenu}
                          summerPool={summerPool}
                          morandiFog={morandiFog}
                          vapor={vapor}
                          nokia={nokia}
                          winXp={winXp}
                        />
                      </div>
                    ))}
                  </motion.div>
                </div>
              ) : (
                <div className="py-10 text-center">
                  {pixel ? (
                    <>
                      <p
                        style={{
                          ...pixelFontStyle({ fontSize: 14, color: PIXEL.yellow }),
                          animation: `wxPixelTextBlink ${PIXEL.cursorMs}ms steps(1) infinite`,
                        }}
                      >
                        暂无体征数据
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={pixelCaptionStyle({ color: PIXEL.muted })}>
                          PRESS 「生成状态」
                        </p>
                      ) : null}
                    </>
                  ) : seoul ? (
                    <>
                      <p style={seoulFontStyle({ fontSize: 13, color: SEOUL.muted, fontWeight: 300 })}>
                        暂无体征数据
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={seoulLabelStyle()}>
                          GENERATE TO BEGIN
                        </p>
                      ) : null}
                    </>
                  ) : magazine ? (
                    <>
                      <p style={magazineBodyStyle({ fontSize: 13, color: MAGAZINE.muted })}>
                        暂无体征数据
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={magazineCaptionStyle()}>
                          GENERATE TO BEGIN
                        </p>
                      ) : null}
                    </>
                  ) : otome ? (
                    <>
                      <p style={otomeFontStyle({ fontSize: 13, color: OTOME.muted })}>暂无体征数据</p>
                      {onGenerate ? (
                        <p className="mt-3" style={otomeMetaStyle({ letterSpacing: '0.12em' })}>
                          GENERATE TO BEGIN
                        </p>
                      ) : null}
                    </>
                  ) : y2kJelly ? (
                    <>
                      <p
                        style={y2kJellyFontStyle({
                          fontSize: 34,
                          color: Y2K_JELLY.pink,
                          lineHeight: 1,
                          filter: 'grayscale(0.15)',
                        })}
                        aria-hidden
                      >
                        ✦
                      </p>
                      <p
                        className="mt-1"
                        style={y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.blue })}
                      >
                        哭哭星星
                      </p>
                      <p className="mt-2" style={y2kJellyFontStyle({ fontSize: 13, color: Y2K_JELLY.muted })}>
                        暂无体征数据
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={y2kJellyMetaStyle({ color: Y2K_JELLY.pink })}>
                          点右上角「生成状态」
                        </p>
                      ) : null}
                    </>
                  ) : popComic ? (
                    <>
                      <p
                        style={popComicFontStyle({
                          fontSize: 28,
                          fontWeight: 900,
                          color: POP_COMIC.primary,
                          lineHeight: 1,
                        })}
                        aria-hidden
                      >
                        POW!
                      </p>
                      <p className="mt-2" style={popComicFontStyle({ fontSize: 13, color: POP_COMIC.muted })}>
                        暂无体征数据
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={popComicMetaStyle({ textTransform: 'uppercase' })}>
                          点右上角「生成状态」
                        </p>
                      ) : null}
                    </>
                  ) : summerPool ? (
                    <>
                      <span className="inline-flex items-end justify-center gap-1.5" aria-hidden>
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            className="wx-summer-pool-typing-bubble inline-block rounded-full"
                            style={{
                              width: 8 + i * 2,
                              height: 8 + i * 2,
                              border: '1.5px solid rgba(255,255,255,0.85)',
                              background: 'rgba(255,255,255,0.4)',
                            }}
                          />
                        ))}
                      </span>
                      <p className="mt-3" style={summerPoolFontStyle({ fontSize: 13, color: SUMMER_POOL.muted })}>
                        暂无体征数据
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={summerPoolMetaStyle({ color: SUMMER_POOL.primary })}>
                          点右上角「生成状态」
                        </p>
                      ) : null}
                    </>
                  ) : vapor ? (
                    <>
                      <p
                        style={vaporFontStyle({
                          fontSize: 14,
                          color: VAPOR.pink,
                          textShadow: `0 0 8px ${VAPOR.pink}`,
                        })}
                      >
                        NO DATA_
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={vaporDecoEnStyle()}>
                          PRESS GENERATE
                        </p>
                      ) : null}
                    </>
                  ) : nokia ? (
                    <>
                      <p className="px-4">
                        <NokiaLcdTypewriter text="暂无体征数据" active={!generating} />
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={nokiaLcdMetaStyle()}>
                          按 [生成] 读取体征
                        </p>
                      ) : null}
                    </>
                  ) : receipt ? (
                    <>
                      <p
                        className="animate-pulse"
                        style={receiptFontStyle({ fontSize: 14, fontWeight: 700, letterSpacing: '0.2em' })}
                      >
                        NO DATA
                      </p>
                      {onGenerate ? (
                        <p className="mt-3" style={receiptMetaStyle({ fontSize: 10 })}>
                          PRESS [生成] TO PRINT VITALS
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <>
                  <p className="text-[13px]" style={{ color: MUTED }}>
                    暂无体征数据
                  </p>
                  {onGenerate ? (
                    <p className="mt-2 text-[12px] leading-relaxed" style={{ color: '#D1D5DB' }}>
                      点击右上角「生成状态」，基于最近一轮对话生成读数
                    </p>
                  ) : null}
                    </>
                  )}
                </div>
              )}

              <p
                className="mt-6 text-center text-[10px] tracking-wide"
                style={
                  pixel
                    ? pixelCaptionStyle({ color: PIXEL.muted })
                    : receipt
                      ? receiptMetaStyle({ fontSize: 9, letterSpacing: '0.1em' })
                      : seoul
                        ? seoulLabelStyle({ color: SEOUL.muted })
                        : magazine
                          ? magazineCaptionStyle()
                          : otome
                            ? otomeMetaStyle({ fontSize: 10, letterSpacing: '0.12em' })
                            : y2kJelly
                              ? y2kJellyMetaStyle({ fontSize: 10, color: Y2K_JELLY.pink })
                              : popComic
                                ? popComicMetaStyle({ fontSize: 10, textTransform: 'uppercase' })
                              : vapor
                                ? vaporDecoEnStyle()
                                : { color: '#D1D5DB' }
                }
              >
                {pixel || receipt || seoul || magazine || otome || y2kJelly || popComic || dessertMenu || vapor
                  ? '← SWIPE · PAGE →'
                  : '左右滑动切换维度'}
              </p>

              {receipt ? (
                <p className="mt-4 text-center" style={receiptMetaStyle({ fontSize: 9 })}>
                  *** END OF CHECK ***
                </p>
              ) : null}
              {pixel ? (
                <p className="mt-4 text-center" style={pixelCaptionStyle({ color: PIXEL.muted })}>
                  ◆ END ◆
                </p>
              ) : null}
              {magazine ? (
                <p className="mt-4 text-center" style={magazineCaptionStyle()}>
                  — END OF ISSUE —
                </p>
              ) : null}
              {otome ? (
                <p className="mt-4 text-center" style={otomeMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                  — END —
                </p>
              ) : null}
              {y2kJelly ? (
                <p className="mt-4 text-center" style={y2kJellyMetaStyle({ fontSize: 10, color: Y2K_JELLY.pink })}>
                  ✦ END ✦
                </p>
              ) : null}
              {popComic ? (
                <p className="mt-4 text-center" style={popComicMetaStyle({ fontSize: 10, textTransform: 'uppercase' })}>
                  — END OF PANEL —
                </p>
              ) : null}
              {vapor ? (
                <p className="mt-4 text-center" style={vaporDecoEnStyle()}>
                  — END OF SCAN —
                </p>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
