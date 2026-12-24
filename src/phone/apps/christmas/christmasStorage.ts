/** 圣诞礼物彩蛋 · 2026-12-24 18:00 ～ 2026-12-26 00:00（不含）；窗口内可重复打开；自动开屏每用户每天一次 */

import type { ChristmasLetterResult } from './christmasLetterAi'
import { getStoredUsername } from '../../userSystem/userSystemApi'

let sessionAutoOffered = false

export const CHRISTMAS_EVENT_YEAR = 2026
/** @deprecated 请用时间窗；保留兼容旧引用 */
export const CHRISTMAS_EVENT_MONTH = 12
/** @deprecated 请用时间窗；保留兼容旧引用 */
export const CHRISTMAS_EVENT_DAY = 25

/** 活动开始：12 月 24 日 18:00（本地时区） */
export const CHRISTMAS_EVENT_START_MONTH = 12
export const CHRISTMAS_EVENT_START_DAY = 24
export const CHRISTMAS_EVENT_START_HOUR = 18

/** 活动结束：12 月 26 日 0:00（本地时区，不含该时刻） */
export const CHRISTMAS_EVENT_END_MONTH = 12
export const CHRISTMAS_EVENT_END_DAY = 26
export const CHRISTMAS_EVENT_END_HOUR = 0

/** 桌面手动打开圣诞礼物 */
export const CHRISTMAS_OPEN_EVENT = 'lumi-open-christmas-gift'

const LETTERS_KEY = 'lumi-christmas-letters-v1'
const IDB_NAME = 'lumi-christmas-gift-v1'
const IDB_STORE = 'letters'
const IDB_VERSION = 1
const AUTO_OFFER_KEY = 'lumi-christmas-auto-offered-by-user-v1'
/** 旧版「每天一次」标记；开屏祝福已改为活动期内每次进桌面都弹，仅清理用 */
const BLESSING_OFFER_KEY = 'lumi-christmas-blessing-offered-by-user-v1'

/** 本页生命周期内已弹过祝福（关掉后不连环弹；刷新后再弹，对齐开屏动画） */
let sessionBlessingOffered = false

export type ChristmasOpenEventDetail = {
  /** 是否播放仪式感开篇（自动弹出为 true，桌面重开为 false） */
  withCeremony?: boolean
}

type ChristmasLetterRow = {
  day: string
  letter: ChristmasLetterResult
  savedAt: number
}

type ChristmasLetterStore = Record<string, ChristmasLetterRow>

const memLetters = new Map<string, ChristmasLetterRow>()
let hydratePromise: Promise<void> | null = null
let hydrated = false

export function christmasCalendarDayKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 活动时间窗（本地时区）：[start, end) */
export function getChristmasGiftEventWindow(year = CHRISTMAS_EVENT_YEAR): {
  start: Date
  end: Date
} {
  return {
    start: new Date(
      year,
      CHRISTMAS_EVENT_START_MONTH - 1,
      CHRISTMAS_EVENT_START_DAY,
      CHRISTMAS_EVENT_START_HOUR,
      0,
      0,
      0,
    ),
    end: new Date(
      year,
      CHRISTMAS_EVENT_END_MONTH - 1,
      CHRISTMAS_EVENT_END_DAY,
      CHRISTMAS_EVENT_END_HOUR,
      0,
      0,
      0,
    ),
  }
}

/**
 * 是否处于圣诞彩蛋生效时段。
 * 默认：2026-12-24 18:00（含）～ 2026-12-26 00:00（不含），即到 25 日 24 时截止。
 */
export function isChristmasGiftEventDay(d = new Date()): boolean {
  const { start, end } = getChristmasGiftEventWindow(CHRISTMAS_EVENT_YEAR)
  const t = d.getTime()
  return t >= start.getTime() && t < end.getTime()
}

/**
 * 开屏祝福提醒窗口：本地 12/24 0:00（含）～ 彩蛋活动结束（12/26 0:00 不含）。
 * 活动期内每次进桌面都会弹（同开屏动画），不按「每天一次」限流。
 */
export function isChristmasBlessingSplashDay(d = new Date()): boolean {
  if (d.getFullYear() !== CHRISTMAS_EVENT_YEAR) return false
  const start = new Date(CHRISTMAS_EVENT_YEAR, 11, 24, 0, 0, 0, 0)
  const { end } = getChristmasGiftEventWindow(CHRISTMAS_EVENT_YEAR)
  const t = d.getTime()
  return t >= start.getTime() && t < end.getTime()
}

export type ChristmasGiftCountdown = {
  toStartMs: number
  toEndMs: number
  started: boolean
  ended: boolean
}

export function getChristmasGiftCountdown(now = new Date()): ChristmasGiftCountdown {
  const { start, end } = getChristmasGiftEventWindow(CHRISTMAS_EVENT_YEAR)
  const t = now.getTime()
  return {
    toStartMs: Math.max(0, start.getTime() - t),
    toEndMs: Math.max(0, end.getTime() - t),
    started: t >= start.getTime(),
    ended: t >= end.getTime(),
  }
}

/** 倒计时文案：如「1 天 02:15:08」或「已开启」「已结束」 */
export function formatChristmasCountdown(ms: number): string {
  if (ms <= 0) return '0 秒'
  const totalSec = Math.floor(ms / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  const hh = String(hours).padStart(2, '0')
  const mm = String(mins).padStart(2, '0')
  const ss = String(secs).padStart(2, '0')
  if (days > 0) return `${days} 天 ${hh}:${mm}:${ss}`
  return `${hh}:${mm}:${ss}`
}

function readBlessingOfferMap(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(BLESSING_OFFER_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, string>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/** @deprecated 祝福已改为活动期内每次进桌面都弹；保留空实现以免外部引用报错 */
export function wasChristmasBlessingOfferedTodayForUser(_d = new Date()): boolean {
  return false
}

/** 本页已展示祝福；关掉后本轮不再弹，刷新后可再弹 */
export function markChristmasBlessingOfferedTodayForUser(_d = new Date()): void {
  sessionBlessingOffered = true
  // 清掉旧版「每天一次」残留，避免误伤其它逻辑
  if (typeof window === 'undefined') return
  try {
    const map = readBlessingOfferMap()
    if (!(christmasUserKey() in map)) return
    delete map[christmasUserKey()]
    window.localStorage.setItem(BLESSING_OFFER_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

export function shouldOfferChristmasBlessing(d = new Date()): boolean {
  if (!isChristmasBlessingSplashDay(d)) return false
  if (sessionBlessingOffered) return false
  return true
}

export function resetChristmasBlessingDismissals(): void {
  sessionBlessingOffered = false
  if (typeof window === 'undefined') return
  try {
    const map = readBlessingOfferMap()
    delete map[christmasUserKey()]
    window.localStorage.setItem(BLESSING_OFFER_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

function christmasUserKey(): string {
  const name = getStoredUsername()?.trim()
  return name || '__local__'
}

function readAutoOfferMap(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(AUTO_OFFER_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, string>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function wasChristmasAutoOfferedTodayForUser(d = new Date()): boolean {
  const map = readAutoOfferMap()
  return map[christmasUserKey()] === christmasCalendarDayKey(d)
}

export function markChristmasAutoOfferedTodayForUser(d = new Date()): void {
  if (typeof window === 'undefined') return
  sessionAutoOffered = true
  try {
    const map = readAutoOfferMap()
    map[christmasUserKey()] = christmasCalendarDayKey(d)
    window.localStorage.setItem(AUTO_OFFER_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

export function wasChristmasGiftAutoOfferedThisSession(): boolean {
  return sessionAutoOffered
}

export function markChristmasGiftAutoOfferedThisSession(): void {
  sessionAutoOffered = true
}

export function shouldOfferChristmasGift(d = new Date()): boolean {
  if (!isChristmasGiftEventDay(d)) return false
  if (sessionAutoOffered) return false
  if (wasChristmasAutoOfferedTodayForUser(d)) return false
  return true
}

export function dispatchOpenChristmasGift(detail: ChristmasOpenEventDetail = {}): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(CHRISTMAS_OPEN_EVENT, { detail }))
}

export function resetChristmasGiftDismissals(): void {
  sessionAutoOffered = false
  if (typeof window === 'undefined') return
  try {
    const map = readAutoOfferMap()
    delete map[christmasUserKey()]
    window.localStorage.setItem(AUTO_OFFER_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

function isUsableLetterRow(row: ChristmasLetterRow | undefined, d = new Date()): row is ChristmasLetterRow {
  return Boolean(row?.letter?.body?.trim() && row.day === christmasCalendarDayKey(d))
}

function letterFromRow(row: ChristmasLetterRow): ChristmasLetterResult {
  const letter = row.letter
  if (letter.signedAt?.trim()) return letter
  const fallback = new Date(row.savedAt)
  return {
    ...letter,
    signedAt: Number.isFinite(fallback.getTime())
      ? `${fallback.getFullYear()}年${fallback.getMonth() + 1}月${fallback.getDate()}日 ${String(fallback.getHours()).padStart(2, '0')}:${String(fallback.getMinutes()).padStart(2, '0')}`
      : '',
  }
}

function readLetterStore(): ChristmasLetterStore {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(LETTERS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ChristmasLetterStore
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeLetterStore(store: ChristmasLetterStore): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LETTERS_KEY, JSON.stringify(store))
  } catch {
    const day = christmasCalendarDayKey()
    const slim: ChristmasLetterStore = {}
    for (const [id, row] of Object.entries(store)) {
      if (row?.day === day) slim[id] = row
    }
    try {
      window.localStorage.setItem(LETTERS_KEY, JSON.stringify(slim))
    } catch {
      /* IndexedDB 仍会留下 */
    }
  }
}

function openChristmasLetterDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('no idb'))
      return
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('idb open failed'))
  })
}

async function idbPutLetter(characterId: string, row: ChristmasLetterRow): Promise<void> {
  const db = await openChristmasLetterDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('idb put failed'))
    tx.objectStore(IDB_STORE).put(row, characterId)
  })
  db.close()
}

async function idbReadAllLetters(): Promise<ChristmasLetterStore> {
  const db = await openChristmasLetterDb()
  const out = await new Promise<ChristmasLetterStore>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly')
    const req = tx.objectStore(IDB_STORE).openCursor()
    const store: ChristmasLetterStore = {}
    req.onsuccess = () => {
      const cursor = req.result
      if (!cursor) return
      const key = String(cursor.key ?? '')
      const value = cursor.value as ChristmasLetterRow
      if (key && value?.letter?.body) store[key] = value
      cursor.continue()
    }
    tx.oncomplete = () => resolve(store)
    tx.onerror = () => reject(tx.error ?? new Error('idb read failed'))
  })
  db.close()
  return out
}

function mergeLetterStores(...stores: ChristmasLetterStore[]): void {
  for (const store of stores) {
    for (const [id, row] of Object.entries(store)) {
      const cid = id.trim()
      if (!cid || !row?.letter?.body?.trim()) continue
      const prev = memLetters.get(cid)
      if (!prev || (row.savedAt ?? 0) >= (prev.savedAt ?? 0)) memLetters.set(cid, row)
    }
  }
}

export async function hydrateChristmasLetterStore(): Promise<void> {
  if (hydrated) return
  if (!hydratePromise) {
    hydratePromise = (async () => {
      mergeLetterStores(readLetterStore())
      try {
        mergeLetterStores(await idbReadAllLetters())
      } catch {
        /* 无 IndexedDB 时仍可用内存 / localStorage */
      }
      for (const [id, row] of memLetters) {
        void idbPutLetter(id, row).catch(() => {
          /* ignore */
        })
      }
      hydrated = true
    })().catch(() => {
      hydratePromise = null
      hydrated = true
    })
  }
  await hydratePromise
}

function pickStoredLetterRow(characterId: string): ChristmasLetterRow | undefined {
  const cid = characterId.trim()
  if (!cid) return undefined
  return memLetters.get(cid) ?? readLetterStore()[cid]
}

export function loadSavedChristmasLetter(characterId: string, d = new Date()): ChristmasLetterResult | null {
  const row = pickStoredLetterRow(characterId)
  if (!isUsableLetterRow(row, d)) return null
  return letterFromRow(row)
}

export async function loadSavedChristmasLetterAsync(
  characterId: string,
  d = new Date(),
): Promise<ChristmasLetterResult | null> {
  await hydrateChristmasLetterStore()
  return loadSavedChristmasLetter(characterId, d)
}

export async function saveChristmasLetterAsync(
  characterId: string,
  letter: ChristmasLetterResult,
  d = new Date(),
): Promise<void> {
  const cid = characterId.trim()
  if (!cid || !letter.body?.trim()) return
  const row: ChristmasLetterRow = { day: christmasCalendarDayKey(d), letter, savedAt: Date.now() }
  memLetters.set(cid, row)
  const store = readLetterStore()
  store[cid] = row
  writeLetterStore(store)
  try {
    await idbPutLetter(cid, row)
  } catch {
    /* 内存已留下 */
  }
}

export function listSavedChristmasLetterIds(d = new Date()): Set<string> {
  const day = christmasCalendarDayKey(d)
  const ids = new Set<string>()
  const consider = (id: string, row: ChristmasLetterRow | undefined) => {
    if (row?.day === day && row.letter?.body?.trim()) ids.add(id)
  }
  for (const [id, row] of memLetters) consider(id, row)
  for (const [id, row] of Object.entries(readLetterStore())) consider(id, row)
  return ids
}
