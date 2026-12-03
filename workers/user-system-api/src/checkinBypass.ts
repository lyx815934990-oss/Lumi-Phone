/**
 * 签到满 7 天 → 自助申请设备免验证
 * 合并进正式 user-system Worker（D1 + JWT 鉴权）。
 */

export const CHECKIN_DAILY_TARGET = 20
export const CHECKIN_STREAK_REQUIRED = 7

export type CheckinD1 = {
  prepare: (sql: string) => {
    bind: (...args: unknown[]) => {
      first: <T = Record<string, unknown>>() => Promise<T | null>
      all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>
      run: () => Promise<unknown>
    }
  }
}

export type CheckinUser = {
  userId: string
  username: string
  banStatus: 'normal' | 'banned'
}

export type CheckinStatusPayload = {
  dayKey: string
  todayRounds: number
  dailyTarget: number
  checkedInToday: boolean
  streak: number
  streakRequired: number
  canApply: boolean
  boundDeviceId: string | null
}

type JsonOk = { ok: true; [key: string]: unknown }
type JsonErr = { ok: false; error: string }

function json(data: JsonOk | JsonErr, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

/** Asia/Shanghai 自然日 YYYY-MM-DD */
export function shanghaiDayKey(nowMs = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(nowMs))
}

function prevDayKey(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map((x) => Number(x))
  const utc = Date.UTC(y!, m! - 1, d!)
  return shanghaiDayKey(utc - 36 * 3600 * 1000)
}

export function isValidDeviceId(raw: string): boolean {
  const id = raw.trim()
  if (!id || id.length < 8 || id.length > 128) return false
  return /^mach_[a-zA-Z0-9]+$/.test(id) || /^[a-zA-Z0-9_-]{8,128}$/.test(id)
}

async function readTodayRounds(db: CheckinD1, userId: string, dayKey: string): Promise<number> {
  const row = await db
    .prepare('SELECT rounds FROM daily_gen_rounds WHERE user_id = ? AND day_key = ?')
    .bind(userId, dayKey)
    .first<{ rounds: number }>()
  return typeof row?.rounds === 'number' ? Math.max(0, Math.floor(row.rounds)) : 0
}

async function hasCheckin(db: CheckinD1, userId: string, dayKey: string): Promise<boolean> {
  const row = await db
    .prepare('SELECT 1 AS ok FROM checkin_days WHERE user_id = ? AND day_key = ?')
    .bind(userId, dayKey)
    .first<{ ok: number }>()
  return !!row
}

async function ensureCheckinIfEligible(
  db: CheckinD1,
  userId: string,
  dayKey: string,
  rounds: number,
): Promise<boolean> {
  if (rounds < CHECKIN_DAILY_TARGET) return false
  if (await hasCheckin(db, userId, dayKey)) return true
  await db
    .prepare(
      'INSERT OR IGNORE INTO checkin_days (user_id, day_key, created_at) VALUES (?, ?, ?)',
    )
    .bind(userId, dayKey, Date.now())
    .run()
  return true
}

export async function computeStreak(db: CheckinD1, userId: string, fromDayKey: string): Promise<number> {
  let streak = 0
  let cursor = fromDayKey
  // 若今日尚未签到，从昨日往前算（连续仍有效）
  if (!(await hasCheckin(db, userId, cursor))) {
    cursor = prevDayKey(cursor)
  }
  for (let i = 0; i < 366; i += 1) {
    if (!(await hasCheckin(db, userId, cursor))) break
    streak += 1
    cursor = prevDayKey(cursor)
  }
  return streak
}

async function readBoundDevice(db: CheckinD1, userId: string): Promise<string | null> {
  const row = await db
    .prepare(
      'SELECT device_id FROM device_auth_bypass WHERE user_id = ? AND revoked = 0 LIMIT 1',
    )
    .bind(userId)
    .first<{ device_id: string }>()
  return row?.device_id?.trim() || null
}

export async function buildCheckinStatus(
  db: CheckinD1,
  user: CheckinUser,
): Promise<CheckinStatusPayload> {
  const dayKey = shanghaiDayKey()
  const todayRounds = await readTodayRounds(db, user.userId, dayKey)
  const checkedInToday = await hasCheckin(db, user.userId, dayKey)
  await ensureCheckinIfEligible(db, user.userId, dayKey, todayRounds)
  const streak = await computeStreak(db, user.userId, dayKey)
  const boundDeviceId = await readBoundDevice(db, user.userId)
  return {
    dayKey,
    todayRounds,
    dailyTarget: CHECKIN_DAILY_TARGET,
    checkedInToday: checkedInToday || todayRounds >= CHECKIN_DAILY_TARGET,
    streak,
    streakRequired: CHECKIN_STREAK_REQUIRED,
    canApply: streak >= CHECKIN_STREAK_REQUIRED && user.banStatus !== 'banned',
    boundDeviceId,
  }
}

/**
 * POST /api/usage/gen-round
 * Authorization: Bearer <token>
 * Body: { source?: 'wechat' | 'dating' }
 */
export async function handleGenRoundRequest(
  request: Request,
  db: CheckinD1,
  user: CheckinUser | null,
): Promise<Response> {
  if (!user) return json({ ok: false, error: '未登录' }, 401)
  if (user.banStatus === 'banned') return json({ ok: false, error: '账号已被封禁' }, 403)

  const dayKey = shanghaiDayKey()
  const now = Date.now()
  const prev = await readTodayRounds(db, user.userId, dayKey)
  const next = prev + 1
  await db
    .prepare(
      `INSERT INTO daily_gen_rounds (user_id, day_key, rounds, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, day_key) DO UPDATE SET
         rounds = excluded.rounds,
         updated_at = excluded.updated_at`,
    )
    .bind(user.userId, dayKey, next, now)
    .run()

  const checkedIn = await ensureCheckinIfEligible(db, user.userId, dayKey, next)
  const streak = await computeStreak(db, user.userId, dayKey)
  return json({
    ok: true,
    dayKey,
    todayRounds: next,
    dailyTarget: CHECKIN_DAILY_TARGET,
    checkedInToday: checkedIn,
    streak,
    streakRequired: CHECKIN_STREAK_REQUIRED,
    canApply: streak >= CHECKIN_STREAK_REQUIRED,
  })
}

/** GET /api/checkin/status */
export async function handleCheckinStatusRequest(
  _request: Request,
  db: CheckinD1,
  user: CheckinUser | null,
): Promise<Response> {
  if (!user) return json({ ok: false, error: '未登录' }, 401)
  const status = await buildCheckinStatus(db, user)
  return json({ ok: true, ...status })
}

/**
 * POST /api/checkin/apply-bypass
 * Body: { deviceId: string, streak?: number, clientTrusted?: boolean }
 * 签到进度由客户端本地累计；服务端只校验登录与一账号一台绑定。
 * 若带 clientTrusted + streak，以客户端连签为准；否则回退服务端表（兼容旧路径）。
 */
export async function handleApplyBypassRequest(
  request: Request,
  db: CheckinD1,
  user: CheckinUser | null,
): Promise<Response> {
  if (!user) return json({ ok: false, error: '未登录' }, 401)
  if (user.banStatus === 'banned') return json({ ok: false, error: '账号已被封禁' }, 403)

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return json({ ok: false, error: '请求体无效' }, 400)
  }
  const deviceId = typeof body.deviceId === 'string' ? body.deviceId.trim() : ''
  if (!isValidDeviceId(deviceId)) {
    return json({ ok: false, error: '设备码格式无效' }, 400)
  }

  const clientTrusted = body.clientTrusted === true
  const clientStreak = typeof body.streak === 'number' ? Math.floor(body.streak) : 0
  let streakAtApply = clientStreak
  if (clientTrusted) {
    if (clientStreak < CHECKIN_STREAK_REQUIRED) {
      return json(
        {
          ok: false,
          error: `需连续签到满 ${CHECKIN_STREAK_REQUIRED} 天（当前 ${Math.max(0, clientStreak)} 天）`,
        },
        403,
      )
    }
  } else {
    const status = await buildCheckinStatus(db, user)
    if (!status.canApply) {
      return json(
        {
          ok: false,
          error: `需连续签到满 ${CHECKIN_STREAK_REQUIRED} 天（当前 ${status.streak} 天）`,
        },
        403,
      )
    }
    streakAtApply = status.streak
  }

  const dailyRounds = normalizeDailyRounds(body.dailyRounds, streakAtApply)

  const now = Date.now()
  await ensureBypassChangeLogTable(db)
  const previousDeviceId = await readActiveBypassDeviceId(db, user.userId)

  // 本账号旧绑定作废
  await db
    .prepare('UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE user_id = ? AND revoked = 0')
    .bind(now, user.userId)
    .run()
  // 若该设备被其他账号占用，一并作废
  await db
    .prepare('UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE device_id = ? AND revoked = 0')
    .bind(now, deviceId)
    .run()
  // 旧申请记录标为非当前
  await db
    .prepare('UPDATE checkin_bypass_applications SET active = 0 WHERE user_id = ? AND active = 1')
    .bind(user.userId)
    .run()

  await db
    .prepare(
      `INSERT INTO device_auth_bypass (device_id, user_id, username, created_at, updated_at, revoked)
       VALUES (?, ?, ?, ?, ?, 0)
       ON CONFLICT(device_id) DO UPDATE SET
         user_id = excluded.user_id,
         username = excluded.username,
         updated_at = excluded.updated_at,
         revoked = 0`,
    )
    .bind(deviceId, user.userId, user.username, now, now)
    .run()

  await db
    .prepare(
      `INSERT INTO checkin_bypass_applications
        (user_id, username, device_id, streak, daily_rounds_json, created_at, active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
    )
    .bind(
      user.userId,
      user.username,
      deviceId,
      streakAtApply,
      JSON.stringify(dailyRounds),
      now,
    )
    .run()

  await insertBypassChangeLog(db, {
    userId: user.userId,
    username: user.username,
    action: previousDeviceId ? 'rebind' : 'bind',
    deviceId,
    previousDeviceId: previousDeviceId || '',
    streak: streakAtApply,
    dailyRounds,
    detail: {
      source: 'user_self_service',
      clientTrusted,
      sameDeviceRefresh: previousDeviceId === deviceId,
    },
    createdAt: now,
  })

  return json({
    ok: true,
    deviceId,
    message: '已绑定设备免验证，对应设备打开 Lumi 可跳过账号验证',
  })
}

export type DailyRoundRow = { dayKey: string; rounds: number }

function normalizeDailyRounds(raw: unknown, streakHint: number): DailyRoundRow[] {
  if (!Array.isArray(raw)) return []
  const out: DailyRoundRow[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const dayKey = typeof (item as { dayKey?: unknown }).dayKey === 'string'
      ? (item as { dayKey: string }).dayKey.trim()
      : ''
    const rounds = Number((item as { rounds?: unknown }).rounds)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue
    out.push({
      dayKey,
      rounds: Number.isFinite(rounds) ? Math.max(0, Math.floor(rounds)) : 0,
    })
    if (out.length >= Math.max(CHECKIN_STREAK_REQUIRED, streakHint, 14)) break
  }
  return out
}

/** POST /api/checkin/unbind-bypass — 解绑本账号当前免验证设备 */
export async function handleUnbindBypassRequest(
  _request: Request,
  db: CheckinD1,
  user: CheckinUser | null,
): Promise<Response> {
  if (!user) return json({ ok: false, error: '未登录' }, 401)
  const now = Date.now()
  await ensureBypassChangeLogTable(db)
  const previousDeviceId = await readActiveBypassDeviceId(db, user.userId)
  const activeApp = await db
    .prepare(
      `SELECT device_id, streak, daily_rounds_json FROM checkin_bypass_applications
       WHERE user_id = ? AND active = 1 ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(user.userId)
    .first<{ device_id: string; streak: number; daily_rounds_json: string }>()

  let dailyRounds: DailyRoundRow[] = []
  try {
    dailyRounds = normalizeDailyRounds(JSON.parse(activeApp?.daily_rounds_json || '[]'), activeApp?.streak || 0)
  } catch {
    dailyRounds = []
  }

  await db
    .prepare('UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE user_id = ? AND revoked = 0')
    .bind(now, user.userId)
    .run()
  await db
    .prepare('UPDATE checkin_bypass_applications SET active = 0 WHERE user_id = ? AND active = 1')
    .bind(user.userId)
    .run()

  await insertBypassChangeLog(db, {
    userId: user.userId,
    username: user.username,
    action: 'unbind',
    deviceId: '',
    previousDeviceId: previousDeviceId || activeApp?.device_id || '',
    streak: Number(activeApp?.streak) || 0,
    dailyRounds,
    detail: {
      source: 'user_self_service',
      unboundDeviceId: previousDeviceId || activeApp?.device_id || '',
    },
    createdAt: now,
  })

  return json({ ok: true, message: '已解绑免验证设备' })
}

export type BypassApplicationRow = {
  id: number
  userId: string
  username: string
  deviceId: string
  streak: number
  dailyRounds: DailyRoundRow[]
  createdAt: number
  active: boolean
}

export type BypassChangeAction = 'bind' | 'rebind' | 'unbind'

export type BypassChangeLogRow = {
  id: number
  userId: string
  username: string
  action: BypassChangeAction
  deviceId: string
  previousDeviceId: string
  streak: number
  dailyRounds: DailyRoundRow[]
  detail: Record<string, unknown>
  createdAt: number
}

async function ensureBypassChangeLogTable(db: CheckinD1): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS checkin_bypass_change_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        username TEXT NOT NULL DEFAULT '',
        action TEXT NOT NULL,
        device_id TEXT NOT NULL DEFAULT '',
        previous_device_id TEXT NOT NULL DEFAULT '',
        streak INTEGER NOT NULL DEFAULT 0,
        daily_rounds_json TEXT NOT NULL DEFAULT '[]',
        detail_json TEXT NOT NULL DEFAULT '{}',
        created_at INTEGER NOT NULL
      )`,
    )
    .bind()
    .run()
  try {
    await db
      .prepare(
        `CREATE INDEX IF NOT EXISTS idx_checkin_bypass_change_logs_user
         ON checkin_bypass_change_logs (user_id, created_at DESC)`,
      )
      .bind()
      .run()
  } catch {
    /* index may already exist */
  }
  // 首次空表时，用历史申请回填绑定/换绑流水，便于管理端立刻可查
  const countRow = await db
    .prepare('SELECT COUNT(*) AS c FROM checkin_bypass_change_logs')
    .bind()
    .first<{ c: number }>()
  if (Number(countRow?.c) > 0) return
  const apps = await db
    .prepare(
      `SELECT user_id, username, device_id, streak, daily_rounds_json, created_at
       FROM checkin_bypass_applications
       ORDER BY created_at ASC, id ASC`,
    )
    .bind()
    .all<{
      user_id: string
      username: string
      device_id: string
      streak: number
      daily_rounds_json: string
      created_at: number
    }>()
  const prevByUser: Record<string, string> = {}
  for (const a of apps.results || []) {
    const prev = prevByUser[a.user_id] || ''
    let dailyRounds: DailyRoundRow[] = []
    try {
      dailyRounds = normalizeDailyRounds(JSON.parse(a.daily_rounds_json || '[]'), a.streak || 0)
    } catch {
      dailyRounds = []
    }
    await insertBypassChangeLog(db, {
      userId: a.user_id,
      username: a.username || '',
      action: prev ? 'rebind' : 'bind',
      deviceId: a.device_id || '',
      previousDeviceId: prev,
      streak: Number(a.streak) || 0,
      dailyRounds,
      detail: { source: 'backfill_from_applications' },
      createdAt: Number(a.created_at) || Date.now(),
    })
    if (a.device_id) prevByUser[a.user_id] = a.device_id
  }
}

async function readActiveBypassDeviceId(db: CheckinD1, userId: string): Promise<string | null> {
  const row = await db
    .prepare(
      'SELECT device_id FROM device_auth_bypass WHERE user_id = ? AND revoked = 0 LIMIT 1',
    )
    .bind(userId)
    .first<{ device_id: string }>()
  const id = row?.device_id?.trim()
  return id || null
}

async function insertBypassChangeLog(
  db: CheckinD1,
  row: {
    userId: string
    username: string
    action: BypassChangeAction
    deviceId: string
    previousDeviceId: string
    streak: number
    dailyRounds: DailyRoundRow[]
    detail: Record<string, unknown>
    createdAt: number
  },
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO checkin_bypass_change_logs
        (user_id, username, action, device_id, previous_device_id, streak, daily_rounds_json, detail_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      row.userId,
      row.username || '',
      row.action,
      row.deviceId || '',
      row.previousDeviceId || '',
      Math.max(0, Math.floor(row.streak || 0)),
      JSON.stringify(row.dailyRounds || []),
      JSON.stringify(row.detail || {}),
      row.createdAt,
    )
    .run()
}

/**
 * GET /api/admin/checkin-bypass
 * 鉴权二选一：
 * - Header `X-Admin-Key: <CHECKIN_ADMIN_KEY>`（脚本/运维）
 * - 或传入 `assertAdmin`（管理控制台 JWT，与其它 /api/admin/* 一致）
 */
export async function handleAdminListBypassApplications(
  request: Request,
  db: CheckinD1,
  adminKey: string,
  assertAdmin?: () => Promise<Response | null>,
): Promise<Response> {
  const key = (request.headers.get('X-Admin-Key') || '').trim()
  const keyOk = !!(adminKey && key && key === adminKey)
  if (!keyOk) {
    if (assertAdmin) {
      const denied = await assertAdmin()
      if (denied) return denied
    } else {
      return json({ ok: false, error: '无管理权限' }, 401)
    }
  }
  const url = new URL(request.url)
  const limitRaw = Number(url.searchParams.get('limit') || 200)
  const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, Math.floor(limitRaw))) : 200
  const activeOnly = url.searchParams.get('active') === '1'

  const rows = await db
    .prepare(
      activeOnly
        ? `SELECT id, user_id, username, device_id, streak, daily_rounds_json, created_at, active
           FROM checkin_bypass_applications
           WHERE active = 1
           ORDER BY created_at DESC
           LIMIT ?`
        : `SELECT id, user_id, username, device_id, streak, daily_rounds_json, created_at, active
           FROM checkin_bypass_applications
           ORDER BY created_at DESC
           LIMIT ?`,
    )
    .bind(limit)
    .all<{
      id: number
      user_id: string
      username: string
      device_id: string
      streak: number
      daily_rounds_json: string
      created_at: number
      active: number
    }>()

  const applications: BypassApplicationRow[] = (rows.results || []).map((r) => {
    let dailyRounds: DailyRoundRow[] = []
    try {
      dailyRounds = normalizeDailyRounds(JSON.parse(r.daily_rounds_json || '[]'), r.streak || 0)
    } catch {
      dailyRounds = []
    }
    return {
      id: r.id,
      userId: r.user_id,
      username: r.username || '',
      deviceId: r.device_id,
      streak: Number(r.streak) || 0,
      dailyRounds,
      createdAt: Number(r.created_at) || 0,
      active: Number(r.active) === 1,
    }
  })

  return json({ ok: true, applications, count: applications.length })
}

/**
 * GET /api/admin/checkin-bypass/history?userId=
 * 某账号免验证更改流水（绑定 / 换绑 / 解绑），每条含设备码与提交时每日轮数快照
 */
export async function handleAdminListBypassHistory(
  request: Request,
  db: CheckinD1,
  adminKey: string,
  assertAdmin?: () => Promise<Response | null>,
): Promise<Response> {
  const key = (request.headers.get('X-Admin-Key') || '').trim()
  const keyOk = !!(adminKey && key && key === adminKey)
  if (!keyOk) {
    if (assertAdmin) {
      const denied = await assertAdmin()
      if (denied) return denied
    } else {
      return json({ ok: false, error: '无管理权限' }, 401)
    }
  }

  const url = new URL(request.url)
  const userId = (url.searchParams.get('userId') || '').trim()
  if (!userId) return json({ ok: false, error: '缺少 userId' }, 400)
  const limitRaw = Number(url.searchParams.get('limit') || 200)
  const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, Math.floor(limitRaw))) : 200

  await ensureBypassChangeLogTable(db)
  const rows = await db
    .prepare(
      `SELECT id, user_id, username, action, device_id, previous_device_id, streak,
              daily_rounds_json, detail_json, created_at
       FROM checkin_bypass_change_logs
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
    )
    .bind(userId, limit)
    .all<{
      id: number
      user_id: string
      username: string
      action: string
      device_id: string
      previous_device_id: string
      streak: number
      daily_rounds_json: string
      detail_json: string
      created_at: number
    }>()

  const changes: BypassChangeLogRow[] = (rows.results || []).map((r) => {
    let dailyRounds: DailyRoundRow[] = []
    let detail: Record<string, unknown> = {}
    try {
      dailyRounds = normalizeDailyRounds(JSON.parse(r.daily_rounds_json || '[]'), r.streak || 0)
    } catch {
      dailyRounds = []
    }
    try {
      const parsed = JSON.parse(r.detail_json || '{}')
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        detail = parsed as Record<string, unknown>
      }
    } catch {
      detail = {}
    }
    const actionRaw = String(r.action || '')
    const action: BypassChangeAction =
      actionRaw === 'unbind' || actionRaw === 'rebind' || actionRaw === 'bind'
        ? actionRaw
        : 'bind'
    return {
      id: r.id,
      userId: r.user_id,
      username: r.username || '',
      action,
      deviceId: r.device_id || '',
      previousDeviceId: r.previous_device_id || '',
      streak: Number(r.streak) || 0,
      dailyRounds,
      detail,
      createdAt: Number(r.created_at) || 0,
    }
  })

  return json({
    ok: true,
    userId,
    username: changes[0]?.username || '',
    changes,
    count: changes.length,
  })
}

/**
 * GET /api/auth/device-bypass?deviceId=
 * 打开 Lumi 时查询；命中且账号未封禁 → bypass
 */
export async function handleDeviceBypassQuery(
  request: Request,
  db: CheckinD1,
  lookupUserBan: (userId: string) => Promise<'normal' | 'banned'>,
): Promise<Response> {
  const url = new URL(request.url)
  const deviceId = (url.searchParams.get('deviceId') || '').trim()
  if (!isValidDeviceId(deviceId)) {
    return json({ ok: true, bypass: false })
  }
  const row = await db
    .prepare(
      'SELECT user_id FROM device_auth_bypass WHERE device_id = ? AND revoked = 0 LIMIT 1',
    )
    .bind(deviceId)
    .first<{ user_id: string }>()
  if (!row?.user_id) return json({ ok: true, bypass: false })
  const ban = await lookupUserBan(row.user_id)
  if (ban === 'banned') return json({ ok: true, bypass: false })
  return json({ ok: true, bypass: true, userId: row.user_id })
}
