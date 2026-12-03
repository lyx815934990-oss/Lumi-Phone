-- 签到满 7 天自助免验证 · D1 表（合并到正式 user-system Worker）

CREATE TABLE IF NOT EXISTS daily_gen_rounds (
  user_id TEXT NOT NULL,
  day_key TEXT NOT NULL,
  rounds INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day_key)
);

CREATE TABLE IF NOT EXISTS checkin_days (
  user_id TEXT NOT NULL,
  day_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day_key)
);

CREATE INDEX IF NOT EXISTS idx_checkin_days_user_day
  ON checkin_days (user_id, day_key DESC);

CREATE TABLE IF NOT EXISTS device_auth_bypass (
  device_id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_device_auth_bypass_user_active
  ON device_auth_bypass (user_id)
  WHERE revoked = 0;

-- 每次申请留档：账号 + 设备 + 连续 7 天每日轮数快照（管理后台免验证 Tab）
CREATE TABLE IF NOT EXISTS checkin_bypass_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT '',
  device_id TEXT NOT NULL,
  streak INTEGER NOT NULL DEFAULT 0,
  daily_rounds_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_checkin_bypass_applications_created
  ON checkin_bypass_applications (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_checkin_bypass_applications_user
  ON checkin_bypass_applications (user_id, created_at DESC);

-- 账号免验证更改流水：绑定 / 换绑 / 解绑（管理端弹窗明细）
CREATE TABLE IF NOT EXISTS checkin_bypass_change_logs (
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
);

CREATE INDEX IF NOT EXISTS idx_checkin_bypass_change_logs_user
  ON checkin_bypass_change_logs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_checkin_bypass_change_logs_created
  ON checkin_bypass_change_logs (created_at DESC);
