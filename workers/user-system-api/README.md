# user-system-api · 签到免验证模块

正式部署仓库若在仓外，将本目录合并进线上 Worker：

1. 执行 `src/checkinBypass.sql`（D1）
2. 在路由中挂载 `src/checkinBypass.ts` 导出的 handler（见下方路径）
3. 鉴权：除 `GET /api/auth/device-bypass` 与管理端列表外，其余需 Bearer JWT
4. 配置 Secret / Var：`CHECKIN_ADMIN_KEY`（管理后台 `X-Admin-Key`）

## 路由

| 方法 | 路径 | 鉴权 | 说明 |
|------|------|------|------|
| POST | `/api/checkin/apply-bypass` | JWT | Body `{ deviceId, streak?, clientTrusted?, dailyRounds? }`；进度由客户端本地计；写入白名单并留存申请快照 |
| POST | `/api/checkin/unbind-bypass` | JWT | 解绑本账号免验证设备 |
| GET | `/api/auth/device-bypass?deviceId=` | 无 | 打开 Lumi 查询；`{ ok, bypass, userId? }` |
| GET | `/api/admin/checkin-bypass` | `X-Admin-Key` | 管理后台免验证 Tab；返回申请账号、设备码、提交时连续天每日轮数 |

> 今日轮次 / 连签由 Lumi 客户端本地累计，打开签到中心不需要 VPN；仅申请/解绑免验证需连网。

### `dailyRounds` 示例

```json
[
  { "dayKey": "2026-11-05", "rounds": 22 },
  { "dayKey": "2026-11-04", "rounds": 20 },
  { "dayKey": "2026-11-03", "rounds": 25 }
]
```

### 管理网页（`D:\管理网页`）

- 侧边栏新增「免验证」→ `admin-bypass.html`
- 代理接口：`GET /api/admin/checkin-bypass`
- 环境变量：
  - `USER_SYSTEM_API_BASE=https://user-system-api.xxx.workers.dev`
  - `USER_SYSTEM_ADMIN_KEY=`（与 Worker `CHECKIN_ADMIN_KEY` 相同）

## 规则

- 自然日：`Asia/Shanghai`（客户端）
- 每日目标：`20` 轮有效生成（微信线上 / 线下约会）
- 连续签到：`7` 天后方可申请免验证
- 设备码：客户端 `mach_*` 指纹；每账号仅一条 `revoked=0` 绑定
