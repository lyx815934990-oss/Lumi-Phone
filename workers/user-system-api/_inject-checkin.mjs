/**
 * 把签到免验证路由注入到已下载的线上 Worker 脚本，再部署。
 * 已注入时会替换旧注入块（支持迭代更新）。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.join(__dirname, '_patched-script.js')
let src = fs.readFileSync(file, 'utf8')

const MARK = '/* __CHECKIN_BYPASS_INJECTED__ */'
const END = '// ---- /签到免验证 ----'

// CORS 允许管理端 X-Admin-Key
src = src.replaceAll(
  '"Access-Control-Allow-Headers": "Content-Type, Authorization"',
  '"Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Key"',
)

const inject = `
    ${MARK}
    // ---- 签到免验证（注入）----
    async function ensureCheckinBypassTables(env) {
      await env.DB.prepare(\`CREATE TABLE IF NOT EXISTS daily_gen_rounds (
        user_id TEXT NOT NULL,
        day_key TEXT NOT NULL,
        rounds INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, day_key)
      )\`).run();
      await env.DB.prepare(\`CREATE TABLE IF NOT EXISTS checkin_days (
        user_id TEXT NOT NULL,
        day_key TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, day_key)
      )\`).run();
      await env.DB.prepare(\`CREATE TABLE IF NOT EXISTS device_auth_bypass (
        device_id TEXT NOT NULL PRIMARY KEY,
        user_id TEXT NOT NULL,
        username TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        revoked INTEGER NOT NULL DEFAULT 0
      )\`).run();
      await env.DB.prepare(\`CREATE TABLE IF NOT EXISTS checkin_bypass_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        username TEXT NOT NULL DEFAULT '',
        device_id TEXT NOT NULL,
        streak INTEGER NOT NULL DEFAULT 0,
        daily_rounds_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL,
        active INTEGER NOT NULL DEFAULT 1
      )\`).run();
      await env.DB.prepare(\`CREATE TABLE IF NOT EXISTS checkin_bypass_change_logs (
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
      )\`).run();
      try {
        await env.DB.prepare(\`CREATE UNIQUE INDEX IF NOT EXISTS idx_device_auth_bypass_user_active
          ON device_auth_bypass (user_id) WHERE revoked = 0\`).run();
      } catch {}
      try {
        await env.DB.prepare(\`CREATE INDEX IF NOT EXISTS idx_checkin_bypass_applications_created
          ON checkin_bypass_applications (created_at DESC)\`).run();
      } catch {}
      try {
        await env.DB.prepare(\`CREATE INDEX IF NOT EXISTS idx_checkin_bypass_change_logs_user
          ON checkin_bypass_change_logs (user_id, created_at DESC)\`).run();
      } catch {}
      const logCount = await env.DB.prepare('SELECT COUNT(*) AS c FROM checkin_bypass_change_logs').first();
      if (!(Number(logCount?.c) > 0)) {
        const apps = await env.DB.prepare(
          \`SELECT user_id, username, device_id, streak, daily_rounds_json, created_at
           FROM checkin_bypass_applications ORDER BY created_at ASC, id ASC\`
        ).all();
        const prevByUser = Object.create(null);
        for (const a of apps.results || []) {
          const prev = prevByUser[a.user_id] || '';
          let dailyRounds = [];
          try { dailyRounds = normalizeCheckinDailyRounds(JSON.parse(a.daily_rounds_json || '[]'), a.streak || 0); } catch {}
          await env.DB.prepare(
            \`INSERT INTO checkin_bypass_change_logs
              (user_id, username, action, device_id, previous_device_id, streak, daily_rounds_json, detail_json, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\`
          ).bind(
            a.user_id,
            a.username || '',
            prev ? 'rebind' : 'bind',
            a.device_id || '',
            prev,
            Number(a.streak) || 0,
            JSON.stringify(dailyRounds),
            JSON.stringify({ source: 'backfill_from_applications' }),
            Number(a.created_at) || Date.now()
          ).run();
          if (a.device_id) prevByUser[a.user_id] = a.device_id;
        }
      }
    }
    function isValidCheckinDeviceId(raw) {
      const id = String(raw || '').trim();
      if (!id || id.length < 8 || id.length > 128) return false;
      return /^mach_[a-zA-Z0-9]+$/.test(id) || /^[a-zA-Z0-9_-]{8,128}$/.test(id);
    }
    function normalizeCheckinDailyRounds(raw, streakHint) {
      if (!Array.isArray(raw)) return [];
      const out = [];
      for (const item of raw) {
        if (!item || typeof item !== 'object') continue;
        const dayKey = typeof item.dayKey === 'string' ? item.dayKey.trim() : '';
        const rounds = Number(item.rounds);
        if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(dayKey)) continue;
        out.push({ dayKey, rounds: Number.isFinite(rounds) ? Math.max(0, Math.floor(rounds)) : 0 });
        if (out.length >= Math.max(7, Number(streakHint) || 0, 14)) break;
      }
      return out;
    }
    async function insertCheckinBypassChangeLog(env, row) {
      await env.DB.prepare(
        \`INSERT INTO checkin_bypass_change_logs
          (user_id, username, action, device_id, previous_device_id, streak, daily_rounds_json, detail_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\`
      ).bind(
        row.userId,
        row.username || '',
        row.action,
        row.deviceId || '',
        row.previousDeviceId || '',
        Math.max(0, Math.floor(row.streak || 0)),
        JSON.stringify(row.dailyRounds || []),
        JSON.stringify(row.detail || {}),
        row.createdAt
      ).run();
    }

    if (path === '/api/auth/device-bypass' && request.method === 'GET') {
      await ensureCheckinBypassTables(env);
      const deviceId = (url.searchParams.get('deviceId') || '').trim();
      if (!isValidCheckinDeviceId(deviceId)) return ok({ bypass: false }, cors);
      const row = await env.DB.prepare(
        'SELECT user_id FROM device_auth_bypass WHERE device_id = ? AND revoked = 0 LIMIT 1'
      ).bind(deviceId).first();
      if (!row?.user_id) return ok({ bypass: false }, cors);
      const userRow = await env.DB.prepare('SELECT ban_status FROM users WHERE id = ?').bind(row.user_id).first();
      if (userRow && String(userRow.ban_status || '') === 'banned') return ok({ bypass: false }, cors);
      return ok({ bypass: true, userId: row.user_id }, cors);
    }

    if (path === '/api/checkin/apply-bypass' && request.method === 'POST') {
      const user = await requireUser(env, request, cors);
      if (user instanceof Response) return user;
      await ensureCheckinBypassTables(env);
      const userId = String(user.sub || user.id || '').trim();
      const username = String(user.username || '').trim();
      if (!userId) return err('未登录', 401, cors);
      const banRow = await env.DB.prepare('SELECT ban_status FROM users WHERE id = ?').bind(userId).first();
      if (banRow && String(banRow.ban_status || '') === 'banned') return err('账号已被封禁', 403, cors);
      const body = await readJson(request);
      const deviceId = String(body.deviceId || '').trim();
      if (!isValidCheckinDeviceId(deviceId)) return err('设备码格式无效', 400, cors);
      const clientTrusted = body.clientTrusted === true;
      const clientStreak = typeof body.streak === 'number' ? Math.floor(body.streak) : 0;
      if (clientStreak < 7 && clientTrusted) {
        return err('需连续签到满 7 天（当前 ' + Math.max(0, clientStreak) + ' 天）', 403, cors);
      }
      if (!clientTrusted && clientStreak < 7) {
        return err('需连续签到满 7 天', 403, cors);
      }
      const streakAtApply = Math.max(0, clientStreak);
      const dailyRounds = normalizeCheckinDailyRounds(body.dailyRounds, streakAtApply);
      const now = Date.now();
      const prevRow = await env.DB.prepare(
        'SELECT device_id FROM device_auth_bypass WHERE user_id = ? AND revoked = 0 LIMIT 1'
      ).bind(userId).first();
      const previousDeviceId = String(prevRow?.device_id || '').trim();
      await env.DB.prepare('UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE user_id = ? AND revoked = 0')
        .bind(now, userId).run();
      await env.DB.prepare('UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE device_id = ? AND revoked = 0')
        .bind(now, deviceId).run();
      await env.DB.prepare('UPDATE checkin_bypass_applications SET active = 0 WHERE user_id = ? AND active = 1')
        .bind(userId).run();
      await env.DB.prepare(
        \`INSERT INTO device_auth_bypass (device_id, user_id, username, created_at, updated_at, revoked)
         VALUES (?, ?, ?, ?, ?, 0)
         ON CONFLICT(device_id) DO UPDATE SET
           user_id = excluded.user_id,
           username = excluded.username,
           updated_at = excluded.updated_at,
           revoked = 0\`
      ).bind(deviceId, userId, username, now, now).run();
      await env.DB.prepare(
        \`INSERT INTO checkin_bypass_applications
          (user_id, username, device_id, streak, daily_rounds_json, created_at, active)
         VALUES (?, ?, ?, ?, ?, ?, 1)\`
      ).bind(userId, username, deviceId, streakAtApply, JSON.stringify(dailyRounds), now).run();
      await insertCheckinBypassChangeLog(env, {
        userId,
        username,
        action: previousDeviceId ? 'rebind' : 'bind',
        deviceId,
        previousDeviceId,
        streak: streakAtApply,
        dailyRounds,
        detail: { source: 'user_self_service', clientTrusted, sameDeviceRefresh: previousDeviceId === deviceId },
        createdAt: now,
      });
      return ok({
        deviceId,
        message: '已绑定设备免验证，对应设备打开 Lumi 可跳过账号验证',
      }, cors);
    }

    if (path === '/api/checkin/unbind-bypass' && request.method === 'POST') {
      const user = await requireUser(env, request, cors);
      if (user instanceof Response) return user;
      await ensureCheckinBypassTables(env);
      const now = Date.now();
      const userId = String(user.sub || user.id || '').trim();
      const username = String(user.username || '').trim();
      if (!userId) return err('未登录', 401, cors);
      const prevRow = await env.DB.prepare(
        'SELECT device_id FROM device_auth_bypass WHERE user_id = ? AND revoked = 0 LIMIT 1'
      ).bind(userId).first();
      const previousDeviceId = String(prevRow?.device_id || '').trim();
      const activeApp = await env.DB.prepare(
        \`SELECT device_id, streak, daily_rounds_json FROM checkin_bypass_applications
         WHERE user_id = ? AND active = 1 ORDER BY created_at DESC LIMIT 1\`
      ).bind(userId).first();
      let dailyRounds = [];
      try { dailyRounds = normalizeCheckinDailyRounds(JSON.parse(activeApp?.daily_rounds_json || '[]'), activeApp?.streak || 0); } catch {}
      await env.DB.prepare('UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE user_id = ? AND revoked = 0')
        .bind(now, userId).run();
      await env.DB.prepare('UPDATE checkin_bypass_applications SET active = 0 WHERE user_id = ? AND active = 1')
        .bind(userId).run();
      await insertCheckinBypassChangeLog(env, {
        userId,
        username,
        action: 'unbind',
        deviceId: '',
        previousDeviceId: previousDeviceId || String(activeApp?.device_id || ''),
        streak: Number(activeApp?.streak) || 0,
        dailyRounds,
        detail: { source: 'user_self_service', unboundDeviceId: previousDeviceId || String(activeApp?.device_id || '') },
        createdAt: now,
      });
      return ok({ message: '已解绑免验证设备' }, cors);
    }

    if (path === '/api/admin/checkin-bypass/history' && request.method === 'GET') {
      await ensureCheckinBypassTables(env);
      const adminKey = String(env.CHECKIN_ADMIN_KEY || '').trim();
      const headerKey = String(request.headers.get('X-Admin-Key') || '').trim();
      let allowed = !!(adminKey && headerKey && headerKey === adminKey);
      if (!allowed) {
        const admin = await requireAdmin(env, request, cors);
        if (admin instanceof Response) return admin;
        allowed = true;
      }
      if (!allowed) return err('无管理权限', 401, cors);
      const userId = String(url.searchParams.get('userId') || '').trim();
      if (!userId) return err('缺少 userId', 400, cors);
      const limitRaw = Number(url.searchParams.get('limit') || 200);
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, Math.floor(limitRaw))) : 200;
      const rows = await env.DB.prepare(
        \`SELECT id, user_id, username, action, device_id, previous_device_id, streak,
                daily_rounds_json, detail_json, created_at
         FROM checkin_bypass_change_logs
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC
         LIMIT ?\`
      ).bind(userId, limit).all();
      const changes = (rows.results || []).map((r) => {
        let dailyRounds = [];
        let detail = {};
        try { dailyRounds = normalizeCheckinDailyRounds(JSON.parse(r.daily_rounds_json || '[]'), r.streak || 0); } catch {}
        try {
          const parsed = JSON.parse(r.detail_json || '{}');
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) detail = parsed;
        } catch {}
        const actionRaw = String(r.action || '');
        const action = actionRaw === 'unbind' || actionRaw === 'rebind' || actionRaw === 'bind' ? actionRaw : 'bind';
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
        };
      });
      return ok({
        userId,
        username: changes[0]?.username || '',
        changes,
        count: changes.length,
      }, cors);
    }

    if (path === '/api/admin/checkin-bypass' && request.method === 'GET') {
      await ensureCheckinBypassTables(env);
      const adminKey = String(env.CHECKIN_ADMIN_KEY || '').trim();
      const headerKey = String(request.headers.get('X-Admin-Key') || '').trim();
      let allowed = !!(adminKey && headerKey && headerKey === adminKey);
      if (!allowed) {
        const admin = await requireAdmin(env, request, cors);
        if (admin instanceof Response) return admin;
        allowed = true;
      }
      if (!allowed) return err('无管理权限', 401, cors);
      const limitRaw = Number(url.searchParams.get('limit') || 200);
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, Math.floor(limitRaw))) : 200;
      const activeOnly = url.searchParams.get('active') === '1';
      const rows = await env.DB.prepare(
        activeOnly
          ? \`SELECT id, user_id, username, device_id, streak, daily_rounds_json, created_at, active
             FROM checkin_bypass_applications WHERE active = 1 ORDER BY created_at DESC LIMIT ?\`
          : \`SELECT id, user_id, username, device_id, streak, daily_rounds_json, created_at, active
             FROM checkin_bypass_applications ORDER BY created_at DESC LIMIT ?\`
      ).bind(limit).all();
      const applications = (rows.results || []).map((r) => {
        let dailyRounds = [];
        try { dailyRounds = normalizeCheckinDailyRounds(JSON.parse(r.daily_rounds_json || '[]'), r.streak || 0); } catch {}
        return {
          id: r.id,
          userId: r.user_id,
          username: r.username || '',
          deviceId: r.device_id,
          streak: Number(r.streak) || 0,
          dailyRounds,
          createdAt: Number(r.created_at) || 0,
          active: Number(r.active) === 1,
        };
      });
      return ok({ applications, count: applications.length }, cors);
    }
    ${END}
`

if (src.includes(MARK)) {
  const start = src.indexOf(MARK)
  // 向前找到注入块开头（MARK 前的缩进行）
  const blockStart = src.lastIndexOf('\n', start - 1)
  const endIdx = src.indexOf(END, start)
  if (endIdx < 0) {
    console.error('inject end mark not found')
    process.exit(1)
  }
  const blockEnd = endIdx + END.length
  src = src.slice(0, blockStart + 1) + inject.trimStart() + src.slice(blockEnd)
  fs.writeFileSync(file, src)
  console.log('replaced inject block, bytes=', Buffer.byteLength(src, 'utf8'))
} else {
  const needle = '    return err("Not Found", 404, cors);'
  const idx = src.lastIndexOf(needle)
  if (idx < 0) {
    console.error('inject point not found')
    process.exit(1)
  }
  src = src.slice(0, idx) + inject + '\n' + src.slice(idx)
  fs.writeFileSync(file, src)
  console.log('injected ok, bytes=', Buffer.byteLength(src, 'utf8'))
}
