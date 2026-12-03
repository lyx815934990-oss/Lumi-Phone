var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// _patched-script.js
var __defProp2 = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var __esm = /* @__PURE__ */ __name((fn, res, err2) => /* @__PURE__ */ __name(function __init() {
  if (err2) throw err2[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err2 = [e], e;
  }
}, "__init"), "__esm");
var __export = /* @__PURE__ */ __name((target, all) => {
  for (var name in all)
    __defProp2(target, name, { get: all[name], enumerable: true });
}, "__export");
var SQL_BEIJING_NOW;
var init_beijingTime = __esm({
  "src/beijingTime.ts"() {
    "use strict";
    SQL_BEIJING_NOW = "datetime('now', '+8 hours')";
  }
});
function parseBeijingDateTime(value) {
  if (!value) return null;
  const normalized = value.trim().replace(" ", "T");
  const d = /* @__PURE__ */ new Date(`${normalized}+08:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
__name(parseBeijingDateTime, "parseBeijingDateTime");
function isLumiUserOnline(lumiLastSeenAt, now = Date.now()) {
  const at = parseBeijingDateTime(lumiLastSeenAt);
  if (!at) return false;
  return now - at.getTime() <= LUMI_ONLINE_THRESHOLD_MINUTES * 60 * 1e3;
}
__name(isLumiUserOnline, "isLumiUserOnline");
async function getLumiSessionRow(env, userId) {
  return env.DB.prepare(
    "SELECT lumi_session_device_id, lumi_last_seen_at FROM users WHERE id = ?"
  ).bind(userId).first();
}
__name(getLumiSessionRow, "getLumiSessionRow");
function assertLumiHeartbeatAllowed(row, deviceId) {
  const sessionDevice = (row?.lumi_session_device_id || "").trim();
  const deviceIdTrim = deviceId.trim();
  if (!deviceIdTrim) {
    return { ok: false, error: "\u7F3A\u5C11\u8BBE\u5907\u6807\u8BC6" };
  }
  if (!sessionDevice) {
    return { ok: true };
  }
  if (sessionDevice === deviceIdTrim) {
    return { ok: true };
  }
  return {
    ok: false,
    error: "\u8D26\u53F7\u5DF2\u5728\u5176\u4ED6\u6D4F\u89C8\u5668\u767B\u5F55\uFF0C\u5F53\u524D\u4F1A\u8BDD\u5DF2\u7ED3\u675F"
  };
}
__name(assertLumiHeartbeatAllowed, "assertLumiHeartbeatAllowed");
async function setLumiSession(env, userId, deviceId) {
  const deviceIdTrim = deviceId.trim();
  await env.DB.prepare(
    `UPDATE users SET lumi_last_seen_at = ${SQL_BEIJING_NOW}, lumi_session_device_id = ?
     WHERE id = ? AND role != 'admin'`
  ).bind(deviceIdTrim || null, userId).run();
}
__name(setLumiSession, "setLumiSession");
async function touchLumiPresence(env, userId, deviceId) {
  const deviceIdTrim = deviceId.trim();
  await env.DB.prepare(
    `UPDATE users SET lumi_last_seen_at = ${SQL_BEIJING_NOW},
       lumi_session_device_id = COALESCE(lumi_session_device_id, ?)
     WHERE id = ? AND role != 'admin'
       AND (lumi_last_seen_at IS NULL OR lumi_last_seen_at <= datetime('now', '+8 hours', '-1 minutes'))`
  ).bind(deviceIdTrim || null, userId).run();
}
__name(touchLumiPresence, "touchLumiPresence");
async function clearLumiPresence(env, userId) {
  await env.DB.prepare(
    `UPDATE users SET lumi_last_seen_at = NULL, lumi_session_device_id = NULL
     WHERE id = ? AND role != 'admin'`
  ).bind(userId).run();
}
__name(clearLumiPresence, "clearLumiPresence");
function lumiSessionDto(row, deviceId) {
  const sessionDevice = (row?.lumi_session_device_id || "").trim();
  const deviceIdTrim = deviceId.trim();
  const lumiOnline = isLumiUserOnline(row?.lumi_last_seen_at ?? null);
  const isThisDevice = !!(lumiOnline && sessionDevice && deviceIdTrim && sessionDevice === deviceIdTrim);
  const hasActiveSessionElsewhere = !!(lumiOnline && sessionDevice && deviceIdTrim && sessionDevice !== deviceIdTrim);
  return {
    lumiOnline,
    isThisDevice,
    hasActiveSessionElsewhere
  };
}
__name(lumiSessionDto, "lumiSessionDto");
function userPresenceDto(lumiLastSeenAt, lastLoginAt) {
  return {
    lastLoginAt: lastLoginAt || "",
    lastOnlineAt: lumiLastSeenAt || lastLoginAt || "",
    isOnline: isLumiUserOnline(lumiLastSeenAt),
    isLumiOnline: isLumiUserOnline(lumiLastSeenAt)
  };
}
__name(userPresenceDto, "userPresenceDto");
var LUMI_ONLINE_THRESHOLD_MINUTES;
var init_presence = __esm({
  "src/presence.ts"() {
    "use strict";
    init_beijingTime();
    LUMI_ONLINE_THRESHOLD_MINUTES = 5;
    __name2(parseBeijingDateTime, "parseBeijingDateTime");
    __name2(isLumiUserOnline, "isLumiUserOnline");
    __name2(getLumiSessionRow, "getLumiSessionRow");
    __name2(assertLumiHeartbeatAllowed, "assertLumiHeartbeatAllowed");
    __name2(setLumiSession, "setLumiSession");
    __name2(touchLumiPresence, "touchLumiPresence");
    __name2(clearLumiPresence, "clearLumiPresence");
    __name2(lumiSessionDto, "lumiSessionDto");
    __name2(userPresenceDto, "userPresenceDto");
  }
});
var communityRole_exports = {};
__export(communityRole_exports, {
  communityDeniedErrorMessage: /* @__PURE__ */ __name(() => communityDeniedErrorMessage, "communityDeniedErrorMessage"),
  diagnoseCommunityRoleBot: /* @__PURE__ */ __name(() => diagnoseCommunityRoleBot, "diagnoseCommunityRoleBot"),
  isCommunityRoleCheckConfigured: /* @__PURE__ */ __name(() => isCommunityRoleCheckConfigured, "isCommunityRoleCheckConfigured"),
  isDiscordSnowflakeId: /* @__PURE__ */ __name(() => isDiscordSnowflakeId, "isDiscordSnowflakeId"),
  verifyCommunityRole: /* @__PURE__ */ __name(() => verifyCommunityRole, "verifyCommunityRole")
});
function messageFor(reason) {
  switch (reason) {
    case "ok":
    case "skipped_admin":
    case "skipped_admin_created":
    case "not_configured":
      return "";
    case "missing_dc_id":
      return "\u8D26\u53F7\u672A\u586B\u5199 Discord \u76F8\u5173\u4FE1\u606F\uFF0C\u65E0\u6CD5\u9A8C\u8BC1\u793E\u533A\u8EAB\u4EFD\u7EC4\u3002\u8BF7\u5148\u5B8C\u6210\u793E\u533A\u9A8C\u8BC1\uFF0C\u6216\u4F7F\u7528 Discord \u91CD\u65B0\u6388\u6743\u6CE8\u518C\u3002";
    case "invalid_dc_id":
      return "\u672A\u80FD\u6839\u636E\u8D26\u53F7\u4E2D\u7684 Discord \u6570\u5B57 ID / \u7528\u6237\u540D / \u6635\u79F0\u5339\u914D\u5230\u793E\u533A\u6210\u5458\u3002\u8BF7\u786E\u8BA4\u5DF2\u5B8C\u6210\u793E\u533A\u9A8C\u8BC1\uFF1B\u82E5\u4ECD\u5931\u8D25\uFF0C\u53EF\u4F7F\u7528 Discord \u91CD\u65B0\u6388\u6743\u6CE8\u518C\uFF08\u5E38\u89C1\u4E8E\u6700\u521D\u4EE3\u624B\u586B\u4FE1\u606F\u7684\u8D26\u5BC6\u7528\u6237\uFF09\u3002";
    case "not_in_guild":
      return "\u672A\u68C0\u6D4B\u5230\u4F60\u5728\u5B98\u65B9 Discord \u793E\u533A\u4E2D\u3002\u8BF7\u5148\u52A0\u5165\u793E\u533A\u5E76\u5B8C\u6210\u5165\u95E8\u9A8C\u8BC1\u3002";
    case "missing_role":
      return "\u5C1A\u672A\u83B7\u5F97 Lumi \u793E\u533A\u8EAB\u4EFD\u7EC4\u3002\u8BF7\u5148\u5728 Discord \u9A8C\u8BC1\u533A\u5B8C\u6210\u5165\u95E8\u9A8C\u8BC1\uFF1B\u82E5\u5DF2\u9A8C\u8BC1\u4ECD\u5931\u8D25\uFF0C\u53EF\u4F7F\u7528 Discord \u91CD\u65B0\u6388\u6743\u6CE8\u518C\u3002";
    case "bot_unauthorized":
      return "\u793E\u533A\u8EAB\u4EFD\u9A8C\u8BC1\u670D\u52A1\u914D\u7F6E\u5F02\u5E38\uFF08Bot Token \u65E0\u6548\uFF09\u3002\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u66F4\u65B0\u9A8C\u8BC1 Bot\u3002";
    case "bot_forbidden":
      return "\u793E\u533A\u8EAB\u4EFD\u9A8C\u8BC1\u670D\u52A1\u7F3A\u5C11\u6743\u9650\u3002\u8BF7\u7BA1\u7406\u5458\u786E\u8BA4\u9A8C\u8BC1 Bot \u5DF2\u5F00\u542F Server Members Intent\uFF0C\u5E76\u4ECD\u5728\u670D\u52A1\u5668\u5185\u3002";
    case "discord_unavailable":
      return "\u6682\u65F6\u65E0\u6CD5\u9A8C\u8BC1\u793E\u533A\u8EAB\u4EFD\u7EC4\uFF0C\u8BF7\u7A0D\u540E\u70B9\u300C\u91CD\u65B0\u9A8C\u8BC1\u300D\u91CD\u8BD5\u3002\u82E5\u6301\u7EED\u51FA\u73B0\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u3002";
    default:
      return "\u793E\u533A\u8EAB\u4EFD\u9A8C\u8BC1\u672A\u901A\u8FC7\u3002";
  }
}
__name(messageFor, "messageFor");
function result(reason, verified = reason === "ok" || reason === "skipped_admin" || reason === "skipped_admin_created" || reason === "not_configured") {
  return {
    communityVerified: verified,
    communityVerifyReason: reason,
    communityVerifyMessage: messageFor(reason)
  };
}
__name(result, "result");
function isCommunityRoleCheckConfigured(env) {
  return !!(env.DISCORD_BOT_TOKEN?.trim() && env.DISCORD_GUILD_ID?.trim() && env.DISCORD_VERIFIED_ROLE_ID?.trim());
}
__name(isCommunityRoleCheckConfigured, "isCommunityRoleCheckConfigured");
function isDiscordSnowflakeId(value) {
  return /^\d{17,20}$/.test(value.trim());
}
__name(isDiscordSnowflakeId, "isDiscordSnowflakeId");
function normalizeName(value) {
  return value.trim().toLowerCase();
}
__name(normalizeName, "normalizeName");
function botAuthHeader(env) {
  const token = env.DISCORD_BOT_TOKEN.trim().replace(/^Bot\s+/i, "");
  return `Bot ${token}`;
}
__name(botAuthHeader, "botAuthHeader");
function memberHasRole(member, roleId) {
  return !!member && Array.isArray(member.roles) && member.roles.includes(roleId);
}
__name(memberHasRole, "memberHasRole");
function memberExactMatchesQuery(member, query) {
  const q = normalizeName(query);
  if (!q) return false;
  const names = [member.user?.username, member.user?.global_name, member.nick].filter((x) => typeof x === "string" && !!x.trim()).map(normalizeName);
  return names.includes(q);
}
__name(memberExactMatchesQuery, "memberExactMatchesQuery");
async function fetchGuildMember(env, discordUserId) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  try {
    const res = await fetch(`${DISCORD_API}/guilds/${guildId}/members/${discordUserId}`, {
      headers: { Authorization: botAuthHeader(env) }
    });
    if (res.status === 404) return { ok: true, member: null };
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, status: res.status, body: body.slice(0, 300) };
    }
    return { ok: true, member: await res.json() };
  } catch (err2) {
    return { ok: false, status: 0, body: String(err2 instanceof Error ? err2.message : err2).slice(0, 300) };
  }
}
__name(fetchGuildMember, "fetchGuildMember");
async function searchGuildMembers(env, query) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  const q = query.trim();
  if (!q) return { ok: true, member: null };
  try {
    const url = `${DISCORD_API}/guilds/${guildId}/members/search?query=${encodeURIComponent(q)}&limit=10`;
    const res = await fetch(url, { headers: { Authorization: botAuthHeader(env) } });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, status: res.status, body: body.slice(0, 300) };
    }
    const list = await res.json();
    if (!Array.isArray(list) || list.length === 0) return { ok: true, member: null };
    const exact = list.filter((m) => memberExactMatchesQuery(m, q));
    if (exact.length === 1) return { ok: true, member: exact[0] };
    if (exact.length > 1) {
      const roleId = env.DISCORD_VERIFIED_ROLE_ID.trim();
      const withRole = exact.filter((m) => memberHasRole(m, roleId));
      if (withRole.length === 1) return { ok: true, member: withRole[0] };
      return { ok: true, member: null, ambiguous: true };
    }
    return { ok: true, member: null };
  } catch (err2) {
    return { ok: false, status: 0, body: String(err2 instanceof Error ? err2.message : err2).slice(0, 300) };
  }
}
__name(searchGuildMembers, "searchGuildMembers");
function mapFetchFailure(status) {
  if (status === 401) return result("bot_unauthorized", false);
  if (status === 403) return result("bot_forbidden", false);
  return result("discord_unavailable", false);
}
__name(mapFetchFailure, "mapFetchFailure");
function collectNameQueries(input) {
  const raw = [input.dcId, input.discordHandle, input.discordDisplayName].map((x) => (x || "").trim()).filter(Boolean);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of raw) {
    if (isDiscordSnowflakeId(item)) continue;
    const key = normalizeName(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
__name(collectNameQueries, "collectNameQueries");
function evaluateMember(member, roleId) {
  if (!member) return result("not_in_guild", false);
  if (!memberHasRole(member, roleId)) return result("missing_role", false);
  return result("ok", true);
}
__name(evaluateMember, "evaluateMember");
async function verifyCommunityRole(env, options) {
  if (!isCommunityRoleCheckConfigured(env)) return result("not_configured");
  if (options.role === "admin") return result("skipped_admin");
  if (options.skipCommunityCheck === true || options.skipCommunityCheck === 1) {
    return result("skipped_admin_created");
  }
  const dcId = (options.dcId || "").trim();
  const handle = (options.discordHandle || "").trim();
  const displayName = (options.discordDisplayName || "").trim();
  const nameQueries = collectNameQueries(options);
  if (!dcId && !handle && !displayName) {
    return result("missing_dc_id", false);
  }
  const roleId = env.DISCORD_VERIFIED_ROLE_ID.trim();
  const cacheKey = [
    env.DISCORD_GUILD_ID.trim(),
    roleId,
    dcId || "-",
    normalizeName(handle) || "-",
    normalizeName(displayName) || "-"
  ].join(":");
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.result;
  let bestFail = result("not_in_guild", false);
  let lastApiError = null;
  let anySuccessfulLookup = false;
  const rememberFail = /* @__PURE__ */ __name2((fail) => {
    if (fail.communityVerifyReason === "missing_role") bestFail = fail;
    else if (bestFail.communityVerifyReason !== "missing_role") bestFail = fail;
  }, "rememberFail");
  if (dcId && isDiscordSnowflakeId(dcId)) {
    const fetched = await fetchGuildMember(env, dcId);
    if (!fetched.ok) {
      lastApiError = mapFetchFailure(fetched.status);
      console.error(JSON.stringify({
        tag: "community_role_check_failed",
        via: "snowflake",
        status: fetched.status,
        body: fetched.body
      }));
    } else {
      anySuccessfulLookup = true;
      const evaluated = evaluateMember(fetched.member, roleId);
      if (evaluated.communityVerified) {
        cache.set(cacheKey, { result: evaluated, expiresAt: Date.now() + POSITIVE_TTL_MS });
        return evaluated;
      }
      rememberFail(evaluated);
    }
  }
  for (const query of nameQueries) {
    const searched = await searchGuildMembers(env, query);
    if (!searched.ok) {
      lastApiError = mapFetchFailure(searched.status);
      console.error(JSON.stringify({
        tag: "community_role_check_failed",
        via: "search",
        status: searched.status,
        body: searched.body
      }));
      continue;
    }
    anySuccessfulLookup = true;
    if (searched.ambiguous) {
      rememberFail(result("invalid_dc_id", false));
      continue;
    }
    const evaluated = evaluateMember(searched.member, roleId);
    if (evaluated.communityVerified) {
      cache.set(cacheKey, { result: evaluated, expiresAt: Date.now() + POSITIVE_TTL_MS });
      return evaluated;
    }
    if (evaluated.communityVerifyReason === "not_in_guild" && nameQueries.length > 0) {
      rememberFail(result("invalid_dc_id", false));
    } else {
      rememberFail(evaluated);
    }
  }
  let next = bestFail;
  if (!anySuccessfulLookup && lastApiError) {
    next = lastApiError;
  }
  const ttl = next.communityVerified ? POSITIVE_TTL_MS : next.communityVerifyReason === "discord_unavailable" || next.communityVerifyReason === "bot_unauthorized" || next.communityVerifyReason === "bot_forbidden" ? ERROR_TTL_MS : NEGATIVE_TTL_MS;
  cache.set(cacheKey, { result: next, expiresAt: Date.now() + ttl });
  return next;
}
__name(verifyCommunityRole, "verifyCommunityRole");
async function diagnoseCommunityRoleBot(env) {
  if (!isCommunityRoleCheckConfigured(env)) {
    return { configured: false, guildOk: false, guildStatus: 0, detail: "missing env" };
  }
  const guildId = env.DISCORD_GUILD_ID.trim();
  try {
    const res = await fetch(`${DISCORD_API}/guilds/${guildId}?with_counts=false`, {
      headers: { Authorization: botAuthHeader(env) }
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        configured: true,
        guildOk: false,
        guildStatus: res.status,
        detail: body.slice(0, 200)
      };
    }
    const guild = await res.json();
    return {
      configured: true,
      guildOk: true,
      guildStatus: res.status,
      guildName: guild.name || ""
    };
  } catch (err2) {
    return {
      configured: true,
      guildOk: false,
      guildStatus: 0,
      detail: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(diagnoseCommunityRoleBot, "diagnoseCommunityRoleBot");
function communityDeniedErrorMessage(check) {
  return check.communityVerifyMessage || "\u793E\u533A\u8EAB\u4EFD\u9A8C\u8BC1\u672A\u901A\u8FC7";
}
__name(communityDeniedErrorMessage, "communityDeniedErrorMessage");
var DISCORD_API;
var cache;
var POSITIVE_TTL_MS;
var NEGATIVE_TTL_MS;
var ERROR_TTL_MS;
var init_communityRole = __esm({
  "src/communityRole.ts"() {
    "use strict";
    DISCORD_API = "https://discord.com/api/v10";
    cache = /* @__PURE__ */ new Map();
    POSITIVE_TTL_MS = 30 * 1e3;
    NEGATIVE_TTL_MS = 30 * 1e3;
    ERROR_TTL_MS = 15 * 1e3;
    __name2(messageFor, "messageFor");
    __name2(result, "result");
    __name2(isCommunityRoleCheckConfigured, "isCommunityRoleCheckConfigured");
    __name2(isDiscordSnowflakeId, "isDiscordSnowflakeId");
    __name2(normalizeName, "normalizeName");
    __name2(botAuthHeader, "botAuthHeader");
    __name2(memberHasRole, "memberHasRole");
    __name2(memberExactMatchesQuery, "memberExactMatchesQuery");
    __name2(fetchGuildMember, "fetchGuildMember");
    __name2(searchGuildMembers, "searchGuildMembers");
    __name2(mapFetchFailure, "mapFetchFailure");
    __name2(collectNameQueries, "collectNameQueries");
    __name2(evaluateMember, "evaluateMember");
    __name2(verifyCommunityRole, "verifyCommunityRole");
    __name2(diagnoseCommunityRoleBot, "diagnoseCommunityRoleBot");
    __name2(communityDeniedErrorMessage, "communityDeniedErrorMessage");
  }
});
var deviceCodes_exports = {};
__export(deviceCodes_exports, {
  DEFAULT_MANUAL_CLAIM_QUOTA: /* @__PURE__ */ __name(() => DEFAULT_MANUAL_CLAIM_QUOTA, "DEFAULT_MANUAL_CLAIM_QUOTA"),
  DEVICE_CODE_USE_HOURS: /* @__PURE__ */ __name(() => DEVICE_CODE_USE_HOURS, "DEVICE_CODE_USE_HOURS"),
  MAX_DEVICE_CODES_PER_USER: /* @__PURE__ */ __name(() => MAX_DEVICE_CODES_PER_USER, "MAX_DEVICE_CODES_PER_USER"),
  MAX_MANUAL_APPLY_COUNT_PER_REQUEST: /* @__PURE__ */ __name(() => MAX_MANUAL_APPLY_COUNT_PER_REQUEST, "MAX_MANUAL_APPLY_COUNT_PER_REQUEST"),
  SQL_DEVICE_CODE_EXPIRE_BEFORE: /* @__PURE__ */ __name(() => SQL_DEVICE_CODE_EXPIRE_BEFORE, "SQL_DEVICE_CODE_EXPIRE_BEFORE"),
  adminDeviceCodeDto: /* @__PURE__ */ __name(() => adminDeviceCodeDto, "adminDeviceCodeDto"),
  adminDistributeActivationCode: /* @__PURE__ */ __name(() => adminDistributeActivationCode, "adminDistributeActivationCode"),
  allocateUnusedActivationCode: /* @__PURE__ */ __name(() => allocateUnusedActivationCode, "allocateUnusedActivationCode"),
  assertDeviceActivationStillValid: /* @__PURE__ */ __name(() => assertDeviceActivationStillValid, "assertDeviceActivationStillValid"),
  assignDeviceCodeToUser: /* @__PURE__ */ __name(() => assignDeviceCodeToUser, "assignDeviceCodeToUser"),
  bindAllUserDeviceCodes: /* @__PURE__ */ __name(() => bindAllUserDeviceCodes, "bindAllUserDeviceCodes"),
  bindDeviceOnLogin: /* @__PURE__ */ __name(() => bindDeviceOnLogin, "bindDeviceOnLogin"),
  buildDeviceCodeApplyStatus: /* @__PURE__ */ __name(() => buildDeviceCodeApplyStatus, "buildDeviceCodeApplyStatus"),
  countActiveUserDeviceCodes: /* @__PURE__ */ __name(() => countActiveUserDeviceCodes, "countActiveUserDeviceCodes"),
  deleteActivationCodeById: /* @__PURE__ */ __name(() => deleteActivationCodeById, "deleteActivationCodeById"),
  deleteActivationCodesByIds: /* @__PURE__ */ __name(() => deleteActivationCodesByIds, "deleteActivationCodesByIds"),
  deviceCodeApplicationAdminDto: /* @__PURE__ */ __name(() => deviceCodeApplicationAdminDto, "deviceCodeApplicationAdminDto"),
  deviceCodeApplicationStatusLabel: /* @__PURE__ */ __name(() => deviceCodeApplicationStatusLabel, "deviceCodeApplicationStatusLabel"),
  deviceCodeApplyChannelLabel: /* @__PURE__ */ __name(() => deviceCodeApplyChannelLabel, "deviceCodeApplyChannelLabel"),
  deviceCodeChannelLabel: /* @__PURE__ */ __name(() => deviceCodeChannelLabel, "deviceCodeChannelLabel"),
  deviceCodeLifecycleStatus: /* @__PURE__ */ __name(() => deviceCodeLifecycleStatus, "deviceCodeLifecycleStatus"),
  deviceCodeSourceCategory: /* @__PURE__ */ __name(() => deviceCodeSourceCategory, "deviceCodeSourceCategory"),
  deviceCodeSourceLabel: /* @__PURE__ */ __name(() => deviceCodeSourceLabel, "deviceCodeSourceLabel"),
  expireUnusedDeviceCodes: /* @__PURE__ */ __name(() => expireUnusedDeviceCodes, "expireUnusedDeviceCodes"),
  findActivatedDeviceCodeForUser: /* @__PURE__ */ __name(() => findActivatedDeviceCodeForUser, "findActivatedDeviceCodeForUser"),
  getDefaultManualClaimCount: /* @__PURE__ */ __name(() => getDefaultManualClaimCount, "getDefaultManualClaimCount"),
  getUserDeviceCodeByCode: /* @__PURE__ */ __name(() => getUserDeviceCodeByCode, "getUserDeviceCodeByCode"),
  hasAutoChannelApplication: /* @__PURE__ */ __name(() => hasAutoChannelApplication, "hasAutoChannelApplication"),
  hasPendingDeviceCodeApplication: /* @__PURE__ */ __name(() => hasPendingDeviceCodeApplication, "hasPendingDeviceCodeApplication"),
  incrementDefaultManualClaimCount: /* @__PURE__ */ __name(() => incrementDefaultManualClaimCount, "incrementDefaultManualClaimCount"),
  invalidateActivationCodeById: /* @__PURE__ */ __name(() => invalidateActivationCodeById, "invalidateActivationCodeById"),
  isDefaultQuotaCompleted: /* @__PURE__ */ __name(() => isDefaultQuotaCompleted, "isDefaultQuotaCompleted"),
  listUserDeviceCodes: /* @__PURE__ */ __name(() => listUserDeviceCodes, "listUserDeviceCodes"),
  mapAutoChannelUsedByUserIds: /* @__PURE__ */ __name(() => mapAutoChannelUsedByUserIds, "mapAutoChannelUsedByUserIds"),
  mapDeviceCodesByUserIds: /* @__PURE__ */ __name(() => mapDeviceCodesByUserIds, "mapDeviceCodesByUserIds"),
  markDefaultQuotaCompletedIfNeeded: /* @__PURE__ */ __name(() => markDefaultQuotaCompletedIfNeeded, "markDefaultQuotaCompletedIfNeeded"),
  markDeviceCodeUsed: /* @__PURE__ */ __name(() => markDeviceCodeUsed, "markDeviceCodeUsed"),
  releaseAllUserDeviceCodes: /* @__PURE__ */ __name(() => releaseAllUserDeviceCodes, "releaseAllUserDeviceCodes"),
  unbindActivationCodeDevice: /* @__PURE__ */ __name(() => unbindActivationCodeDevice, "unbindActivationCodeDevice"),
  userDeviceCodeDto: /* @__PURE__ */ __name(() => userDeviceCodeDto, "userDeviceCodeDto"),
  userOwnsDeviceCode: /* @__PURE__ */ __name(() => userOwnsDeviceCode, "userOwnsDeviceCode"),
  validateActivationCodeApplicationPayload: /* @__PURE__ */ __name(() => validateActivationCodeApplicationPayload, "validateActivationCodeApplicationPayload"),
  validateDeviceCodeApplicationPayload: /* @__PURE__ */ __name(() => validateDeviceCodeApplicationPayload, "validateDeviceCodeApplicationPayload"),
  validateManualApplyPayload: /* @__PURE__ */ __name(() => validateManualApplyPayload, "validateManualApplyPayload")
});
function deviceCodeApplicationStatusLabel(status) {
  if (status === "approved") return "\u5DF2\u901A\u8FC7";
  if (status === "rejected") return "\u5DF2\u9A73\u56DE";
  return "\u5F85\u5BA1\u6838";
}
__name(deviceCodeApplicationStatusLabel, "deviceCodeApplicationStatusLabel");
function deviceCodeSourceLabel(source, claimOrigin) {
  if (claimOrigin === "apply_auto") return "\u7533\u8BF7\u65B0\u589E \xB7 \u81EA\u52A8";
  if (claimOrigin === "apply_manual") return "\u7533\u8BF7\u65B0\u589E \xB7 \u4EBA\u5DE5";
  if (claimOrigin === "default") return "\u9ED8\u8BA4\u9886\u53D6";
  if (source === "approved") return "\u7533\u8BF7\u65B0\u589E \xB7 \u4EBA\u5DE5";
  return "\u9ED8\u8BA4\u9886\u53D6";
}
__name(deviceCodeSourceLabel, "deviceCodeSourceLabel");
function deviceCodeSourceCategory(source, claimOrigin) {
  if (claimOrigin === "apply_auto" || claimOrigin === "apply_manual") return "\u7533\u8BF7\u65B0\u589E";
  if (claimOrigin === "default") return "\u9ED8\u8BA4\u9886\u53D6";
  if (source === "approved") return "\u7533\u8BF7\u65B0\u589E";
  return "\u9ED8\u8BA4\u9886\u53D6";
}
__name(deviceCodeSourceCategory, "deviceCodeSourceCategory");
function deviceCodeApplyChannelLabel(source, claimOrigin) {
  if (claimOrigin === "apply_auto") return "\u81EA\u52A8";
  if (claimOrigin === "apply_manual") return "\u4EBA\u5DE5";
  if (source === "approved") return "\u4EBA\u5DE5";
  return "";
}
__name(deviceCodeApplyChannelLabel, "deviceCodeApplyChannelLabel");
function deviceCodeChannelLabel(channel) {
  return channel === "auto" ? "\u81EA\u52A8\u5206\u53D1\u901A\u9053" : "\u4EBA\u5DE5\u5BA1\u6838\u901A\u9053";
}
__name(deviceCodeChannelLabel, "deviceCodeChannelLabel");
async function hasAutoChannelApplication(env, userId) {
  const row = await env.DB.prepare(
    `SELECT id FROM device_code_applications WHERE user_id = ? AND channel = 'auto' LIMIT 1`
  ).bind(userId).first();
  return !!row;
}
__name(hasAutoChannelApplication, "hasAutoChannelApplication");
async function mapAutoChannelUsedByUserIds(env, userIds) {
  const map = /* @__PURE__ */ new Map();
  if (!userIds.length) return map;
  const uniqueIds = [...new Set(userIds)];
  const chunkSize = 200;
  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(
      `SELECT DISTINCT user_id FROM device_code_applications WHERE channel = 'auto' AND user_id IN (${placeholders})`
    ).bind(...chunk).all();
    for (const row of results || []) {
      map.set(row.user_id, true);
    }
  }
  return map;
}
__name(mapAutoChannelUsedByUserIds, "mapAutoChannelUsedByUserIds");
async function hasPendingDeviceCodeApplication(env, userId, channel) {
  if (channel) {
    const row2 = await env.DB.prepare(
      `SELECT id FROM device_code_applications WHERE user_id = ? AND channel = ? AND status = 'pending' LIMIT 1`
    ).bind(userId, channel).first();
    return !!row2;
  }
  const row = await env.DB.prepare(
    `SELECT id FROM device_code_applications WHERE user_id = ? AND status = 'pending' LIMIT 1`
  ).bind(userId).first();
  return !!row;
}
__name(hasPendingDeviceCodeApplication, "hasPendingDeviceCodeApplication");
async function countActiveUserDeviceCodes(env, userId) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM user_device_codes WHERE user_id = ? AND status = 'active'`
  ).bind(userId).first();
  return Number(row?.total ?? 0);
}
__name(countActiveUserDeviceCodes, "countActiveUserDeviceCodes");
async function listUserDeviceCodes(env, userId) {
  const { results } = await env.DB.prepare(
    `SELECT udc.*,
            ac.claimed_at,
            CASE
              WHEN udc.used_at IS NOT NULL AND udc.used_at != '' THEN NULL
              ELSE datetime(COALESCE(ac.claimed_at, udc.created_at), '+48 hours')
            END AS expires_at
     FROM user_device_codes udc
     LEFT JOIN activation_codes ac ON ac.code = udc.code
     WHERE udc.user_id = ? AND udc.status = 'active'
     ORDER BY udc.id ASC`
  ).bind(userId).all();
  return results || [];
}
__name(listUserDeviceCodes, "listUserDeviceCodes");
async function userOwnsDeviceCode(env, userId, code) {
  const row = await env.DB.prepare(
    `SELECT id FROM user_device_codes WHERE user_id = ? AND code = ? AND status = 'active' LIMIT 1`
  ).bind(userId, code.toUpperCase()).first();
  return !!row;
}
__name(userOwnsDeviceCode, "userOwnsDeviceCode");
async function getUserDeviceCodeByCode(env, userId, code) {
  return env.DB.prepare(
    `SELECT * FROM user_device_codes WHERE user_id = ? AND code = ? AND status = 'active' LIMIT 1`
  ).bind(userId, code.toUpperCase()).first();
}
__name(getUserDeviceCodeByCode, "getUserDeviceCodeByCode");
async function findActivatedDeviceCodeForUser(env, userId, deviceId) {
  const deviceIdTrim = deviceId.trim();
  if (!deviceIdTrim) return null;
  const row = await env.DB.prepare(
    `SELECT udc.code
     FROM user_device_codes udc
     INNER JOIN activation_codes ac ON ac.code = udc.code
     WHERE udc.user_id = ? AND udc.device_id = ? AND udc.status = 'active'
       AND udc.used_at IS NOT NULL AND udc.used_at != ''
       AND ac.status = 'bound'
     ORDER BY udc.id DESC LIMIT 1`
  ).bind(userId, deviceIdTrim).first();
  return row?.code ? row.code.toUpperCase() : null;
}
__name(findActivatedDeviceCodeForUser, "findActivatedDeviceCodeForUser");
async function assertDeviceActivationStillValid(env, userId, deviceId) {
  const deviceIdTrim = deviceId.trim();
  if (!deviceIdTrim) {
    return { ok: false, error: "\u5F53\u524D\u8BBE\u5907\u672A\u7ED1\u5B9A\u6709\u6548\u6FC0\u6D3B\u7801\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1" };
  }
  const row = await env.DB.prepare(
    `SELECT ac.status, udc.status AS slot_status
     FROM user_device_codes udc
     INNER JOIN activation_codes ac ON ac.code = udc.code
     WHERE udc.user_id = ? AND udc.device_id = ?
       AND udc.used_at IS NOT NULL AND udc.used_at != ''
     ORDER BY udc.id DESC LIMIT 1`
  ).bind(userId, deviceIdTrim).first();
  if (!row) {
    return { ok: false, error: "\u5F53\u524D\u8BBE\u5907\u672A\u7ED1\u5B9A\u6709\u6548\u6FC0\u6D3B\u7801\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1" };
  }
  if (row.status === "invalidated" || row.slot_status !== "active") {
    return { ok: false, error: "\u6FC0\u6D3B\u7801\u5DF2\u4F5C\u5E9F\uFF08\u9886\u53D6\u540E 48 \u5C0F\u65F6\u5185\u672A\u5728 Lumi \u4E3B\u9875\u4F7F\u7528\uFF09" };
  }
  return { ok: true };
}
__name(assertDeviceActivationStillValid, "assertDeviceActivationStillValid");
async function invalidateActivationCodeById(env, codeId) {
  const row = await env.DB.prepare("SELECT id, code, status FROM activation_codes WHERE id = ? LIMIT 1").bind(codeId).first();
  if (!row) return { ok: false, error: "\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728" };
  if (row.status === "invalidated") return { ok: false, error: "\u6FC0\u6D3B\u7801\u5DF2\u4F5C\u5E9F" };
  const code = row.code.trim().toUpperCase();
  await env.DB.prepare(
    `UPDATE activation_codes SET status = 'invalidated', bound_user_id = NULL, bound_username = '',
     bound_at = NULL, claimed_device_id = NULL WHERE id = ?`
  ).bind(codeId).run();
  await env.DB.prepare(
    `UPDATE user_device_codes SET status = 'inactive' WHERE code = ? AND status = 'active'`
  ).bind(code).run();
  return { ok: true, code };
}
__name(invalidateActivationCodeById, "invalidateActivationCodeById");
async function allocateUnusedActivationCode(env) {
  return env.DB.prepare(
    `SELECT id, code FROM activation_codes WHERE status = 'unused' AND claimed_device_id IS NULL
     AND claimed_user_id IS NULL ORDER BY id ASC LIMIT 1`
  ).first();
}
__name(allocateUnusedActivationCode, "allocateUnusedActivationCode");
async function assignDeviceCodeToUser(env, userId, username, code, source, claimOrigin, _deviceId = "", publicIp = "unknown") {
  const upper = code.toUpperCase();
  const codeRow = await env.DB.prepare("SELECT id, status FROM activation_codes WHERE code = ? LIMIT 1").bind(upper).first();
  if (!codeRow) throw new Error("\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728");
  await env.DB.prepare(
    `UPDATE activation_codes SET status = 'claimed', claimed_user_id = ?, claimed_device_id = NULL,
     claimed_ip = ?, claimed_at = COALESCE(claimed_at, ${SQL_BEIJING_NOW})
     WHERE id = ? AND status IN ('unused', 'claimed')`
  ).bind(userId, publicIp || "unknown", codeRow.id).run();
  await env.DB.prepare(
    `INSERT INTO user_device_codes (user_id, code, device_id, source, claim_origin, status) VALUES (?, ?, '', ?, ?, 'active')`
  ).bind(userId, upper, source, claimOrigin).run();
  const user = await env.DB.prepare("SELECT activation_key FROM users WHERE id = ?").bind(userId).first();
  if (!user?.activation_key) {
    await env.DB.prepare(`UPDATE users SET activation_key = ? WHERE id = ?`).bind(upper, userId).run();
  }
}
__name(assignDeviceCodeToUser, "assignDeviceCodeToUser");
async function bindDeviceOnLogin(env, userId, code, deviceId, publicIp) {
  const upper = code.toUpperCase();
  const slot = await getUserDeviceCodeByCode(env, userId, upper);
  if (!slot) return { ok: false, error: "\u6FC0\u6D3B\u7801\u4E0D\u5C5E\u4E8E\u5F53\u524D\u8D26\u53F7" };
  const codeRow = await env.DB.prepare(
    "SELECT status, claimed_device_id, claimed_user_id FROM activation_codes WHERE code = ? LIMIT 1"
  ).bind(upper).first();
  if (!codeRow) return { ok: false, error: "\u6FC0\u6D3B\u7801\u65E0\u6548" };
  if (codeRow.status === "invalidated") {
    return { ok: false, error: "\u6FC0\u6D3B\u7801\u5DF2\u4F5C\u5E9F\uFF08\u9886\u53D6\u540E 48 \u5C0F\u65F6\u5185\u672A\u5728 Lumi \u4E3B\u9875\u4F7F\u7528\uFF09" };
  }
  const boundDevice = (slot.device_id || "").trim();
  if (boundDevice && deviceId && boundDevice !== deviceId) {
    return { ok: false, error: "\u6B64\u6FC0\u6D3B\u7801\u5DF2\u7ED1\u5B9A\u5176\u4ED6\u6D4F\u89C8\u5668\uFF0C\u8BF7\u4F7F\u7528\u5BF9\u5E94\u8BBE\u5907\u7684\u6FC0\u6D3B\u7801" };
  }
  if (deviceId) {
    const otherUser = await env.DB.prepare(
      `SELECT u.username FROM user_device_codes d
       JOIN users u ON u.id = d.user_id
       WHERE d.device_id = ? AND d.user_id != ? AND d.status = 'active' AND u.role != 'admin' LIMIT 1`
    ).bind(deviceId, userId).first();
    if (otherUser) {
      return { ok: false, error: `\u6B64\u6D4F\u89C8\u5668\u5DF2\u7ED1\u5B9A\u8D26\u53F7\u300C${otherUser.username}\u300D\u7684\u8BBE\u5907\u7801` };
    }
    if (!boundDevice) {
      await env.DB.prepare(
        `UPDATE user_device_codes SET device_id = ? WHERE user_id = ? AND code = ?`
      ).bind(deviceId, userId, upper).run();
      await env.DB.prepare(
        `UPDATE activation_codes SET claimed_device_id = ?, claimed_ip = ?,
         claimed_at = COALESCE(claimed_at, ${SQL_BEIJING_NOW}), claimed_user_id = ?
         WHERE code = ?`
      ).bind(deviceId, publicIp || "unknown", userId, upper).run();
    }
  }
  await markDeviceCodeUsed(env, userId, upper);
  return { ok: true };
}
__name(bindDeviceOnLogin, "bindDeviceOnLogin");
async function markDeviceCodeUsed(env, userId, code) {
  const upper = code.toUpperCase();
  const slot = await env.DB.prepare(
    `SELECT used_at FROM user_device_codes WHERE user_id = ? AND code = ? AND status = 'active' LIMIT 1`
  ).bind(userId, upper).first();
  if (!slot || slot.used_at && slot.used_at.trim()) return;
  await env.DB.prepare(
    `UPDATE user_device_codes SET used_at = ${SQL_BEIJING_NOW} WHERE user_id = ? AND code = ?`
  ).bind(userId, upper).run();
  const user = await env.DB.prepare("SELECT username FROM users WHERE id = ?").bind(userId).first();
  if (!user) return;
  await env.DB.prepare(
    `UPDATE activation_codes SET status = 'bound', bound_user_id = ?, bound_username = ?,
     bound_at = COALESCE(bound_at, ${SQL_BEIJING_NOW})
     WHERE code = ? AND status IN ('claimed', 'unused')`
  ).bind(userId, user.username, upper).run();
}
__name(markDeviceCodeUsed, "markDeviceCodeUsed");
async function unbindActivationCodeDevice(env, codeId) {
  const row = await env.DB.prepare(
    "SELECT id, code, status, claimed_user_id, bound_user_id, claimed_device_id FROM activation_codes WHERE id = ?"
  ).bind(codeId).first();
  if (!row) return { ok: false, error: "\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728" };
  if (row.status === "invalidated") return { ok: false, error: "\u5DF2\u4F5C\u5E9F\u7684\u6FC0\u6D3B\u7801\u65E0\u6CD5\u89E3\u7ED1" };
  const userId = row.bound_user_id ?? row.claimed_user_id;
  if (!userId) return { ok: false, error: "\u8BE5\u6FC0\u6D3B\u7801\u5C1A\u672A\u88AB\u7528\u6237\u9886\u53D6" };
  const slot = await getUserDeviceCodeByCode(env, userId, row.code);
  const deviceId = (slot?.device_id || row.claimed_device_id || "").trim();
  if (!deviceId) return { ok: false, error: "\u8BE5\u6FC0\u6D3B\u7801\u5C1A\u672A\u7ED1\u5B9A\u8BBE\u5907" };
  const upper = row.code.toUpperCase();
  await env.DB.prepare(
    `UPDATE user_device_codes SET device_id = '', used_at = NULL WHERE user_id = ? AND code = ? AND status = 'active'`
  ).bind(userId, upper).run();
  if (row.status === "bound") {
    await env.DB.prepare(
      `UPDATE activation_codes SET
         status = 'claimed',
         claimed_user_id = COALESCE(claimed_user_id, ?),
         claimed_device_id = NULL,
         bound_user_id = NULL,
         bound_username = '',
         bound_at = NULL
       WHERE id = ?`
    ).bind(userId, codeId).run();
  } else {
    await env.DB.prepare(
      `UPDATE activation_codes SET claimed_device_id = NULL WHERE id = ?`
    ).bind(codeId).run();
  }
  return { ok: true };
}
__name(unbindActivationCodeDevice, "unbindActivationCodeDevice");
async function expireUnusedDeviceCodes(env, userId) {
  let sql = `
    SELECT udc.user_id, udc.code
    FROM user_device_codes udc
    INNER JOIN activation_codes ac ON ac.code = udc.code
    WHERE udc.status = 'active'
      AND (udc.used_at IS NULL OR udc.used_at = '')
      AND ac.status = 'claimed'
      AND COALESCE(ac.claimed_at, udc.created_at) < ${SQL_DEVICE_CODE_EXPIRE_BEFORE}
  `;
  const binds = [];
  if (userId != null) {
    sql += " AND udc.user_id = ?";
    binds.push(userId);
  }
  const { results } = binds.length ? await env.DB.prepare(sql).bind(...binds).all() : await env.DB.prepare(sql).all();
  let count = 0;
  for (const row of results || []) {
    await voidExpiredDeviceCode(env, row.user_id, row.code);
    count++;
  }
  return count;
}
__name(expireUnusedDeviceCodes, "expireUnusedDeviceCodes");
async function voidExpiredDeviceCode(env, userId, code) {
  const upper = code.toUpperCase();
  await env.DB.prepare(`DELETE FROM user_device_codes WHERE user_id = ? AND code = ?`).bind(userId, upper).run();
  await env.DB.prepare(
    `UPDATE activation_codes SET status = 'invalidated' WHERE code = ? AND status IN ('claimed', 'unused')`
  ).bind(upper).run();
  const user = await env.DB.prepare("SELECT activation_key FROM users WHERE id = ?").bind(userId).first();
  if ((user?.activation_key || "").trim().toUpperCase() !== upper) return;
  const remaining = await env.DB.prepare(
    `SELECT code FROM user_device_codes WHERE user_id = ? AND status = 'active' ORDER BY id ASC LIMIT 1`
  ).bind(userId).first();
  await env.DB.prepare(`UPDATE users SET activation_key = ? WHERE id = ?`).bind(remaining?.code ?? "", userId).run();
}
__name(voidExpiredDeviceCode, "voidExpiredDeviceCode");
function deviceCodeLifecycleStatus(row, now = Date.now()) {
  const used = !!(row.used_at && row.used_at.trim());
  if (used) return { status: "activated", label: "\u5DF2\u6FC0\u6D3B" };
  const expiresAt = parseBeijingDateTime(row.expires_at ?? null);
  if (expiresAt && now > expiresAt.getTime()) {
    return { status: "expired", label: "\u5DF2\u8FC7\u671F" };
  }
  return { status: "claimed", label: "\u5DF2\u9886\u53D6" };
}
__name(deviceCodeLifecycleStatus, "deviceCodeLifecycleStatus");
function userDeviceCodeDto(row, currentDeviceId = "") {
  const deviceBound = !!(row.device_id && row.device_id.trim());
  const isCurrentDevice = !!(currentDeviceId && row.device_id === currentDeviceId);
  const used = !!(row.used_at && row.used_at.trim());
  const lifecycle = deviceCodeLifecycleStatus(row);
  return {
    code: row.code,
    deviceId: row.device_id,
    source: row.source,
    claimOrigin: row.claim_origin || null,
    sourceLabel: deviceCodeSourceLabel(row.source, row.claim_origin),
    sourceCategory: deviceCodeSourceCategory(row.source, row.claim_origin),
    applyChannelLabel: deviceCodeApplyChannelLabel(row.source, row.claim_origin),
    lifecycleStatus: lifecycle.status,
    lifecycleLabel: lifecycle.label,
    claimed: true,
    claimedLabel: "\u5DF2\u9886\u53D6",
    deviceBound,
    deviceBoundLabel: deviceBound ? "\u5DF2\u7ED1\u5B9A\u6D4F\u89C8\u5668" : "\u5F85\u9A8C\u8BC1\u7ED1\u5B9A",
    isCurrentDevice,
    used,
    usedLabel: used ? "\u5DF2\u4F7F\u7528" : "\u672A\u4F7F\u7528",
    usedAt: row.used_at || "",
    expiresAt: used ? "" : row.expires_at || "",
    createdAt: row.created_at
  };
}
__name(userDeviceCodeDto, "userDeviceCodeDto");
function adminDeviceCodeDto(row) {
  const deviceBound = !!(row.device_id && row.device_id.trim());
  const used = !!(row.used_at && row.used_at.trim());
  const lifecycle = deviceCodeLifecycleStatus(row);
  return {
    code: row.code,
    deviceId: row.device_id,
    deviceBound,
    lifecycleStatus: lifecycle.status,
    lifecycleLabel: lifecycle.label,
    claimedLabel: "\u5DF2\u9886\u53D6",
    deviceBoundLabel: deviceBound ? "\u5DF2\u7ED1\u5B9A\u6D4F\u89C8\u5668" : "\u5F85\u9A8C\u8BC1\u7ED1\u5B9A",
    source: row.source,
    claimOrigin: row.claim_origin || null,
    sourceLabel: deviceCodeSourceLabel(row.source, row.claim_origin),
    sourceCategory: deviceCodeSourceCategory(row.source, row.claim_origin),
    applyChannelLabel: deviceCodeApplyChannelLabel(row.source, row.claim_origin),
    used,
    usedLabel: used ? "\u5DF2\u4F7F\u7528" : "\u672A\u4F7F\u7528",
    usedAt: row.used_at || "",
    expiresAt: used ? "" : row.expires_at || "",
    createdAt: row.created_at
  };
}
__name(adminDeviceCodeDto, "adminDeviceCodeDto");
async function mapDeviceCodesByUserIds(env, userIds) {
  const map = /* @__PURE__ */ new Map();
  if (!userIds.length) return map;
  const uniqueIds = [...new Set(userIds)];
  const chunkSize = 200;
  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(
      `SELECT * FROM user_device_codes WHERE user_id IN (${placeholders}) AND status = 'active' ORDER BY user_id ASC, id ASC`
    ).bind(...chunk).all();
    for (const row of results || []) {
      const list = map.get(row.user_id) ?? [];
      list.push(row);
      map.set(row.user_id, list);
    }
  }
  return map;
}
__name(mapDeviceCodesByUserIds, "mapDeviceCodesByUserIds");
function deviceCodeApplicationAdminDto(row) {
  let evidenceImages = [];
  try {
    const parsed = JSON.parse(row.evidence_images || "[]");
    evidenceImages = parseEvidenceImages(Array.isArray(parsed) ? parsed : []);
  } catch {
    evidenceImages = [];
  }
  return {
    objectId: String(row.id),
    username: row.username,
    requestedCount: row.requested_count,
    reason: row.reason,
    evidenceImages,
    evidenceCount: evidenceImages.length,
    channel: row.channel || "manual",
    channelLabel: deviceCodeChannelLabel(row.channel || "manual"),
    status: row.status,
    statusLabel: deviceCodeApplicationStatusLabel(row.status),
    adminNote: row.admin_note,
    approvedCount: row.approved_count,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at || ""
  };
}
__name(deviceCodeApplicationAdminDto, "deviceCodeApplicationAdminDto");
function validateActivationCodeApplicationPayload(body, channel) {
  if (channel === "auto") {
    return { requestedCount: 1, reason: "\u81EA\u52A8\u5206\u53D1\u9886\u53D6", evidenceImages: [] };
  }
  const reason = (body.reason || "").trim();
  if (reason.length < 10) throw new Error("\u8BF7\u586B\u5199\u81F3\u5C11 10 \u5B57\u7684\u7533\u8BF7\u7406\u7531");
  const evidenceImages = parseEvidenceImages(body.evidenceImages);
  if (!evidenceImages.length) throw new Error("\u8BF7\u4E0A\u4F20\u81F3\u5C11\u4E00\u5F20\u65B0\u589E\u6FC0\u6D3B\u7801\u7684\u622A\u56FE\u6216\u8BC1\u660E\u6750\u6599");
  return validateManualApplyPayload(body);
}
__name(validateActivationCodeApplicationPayload, "validateActivationCodeApplicationPayload");
function validateManualApplyPayload(body) {
  const requestedCount = Math.floor(Number(body.requestedCount ?? 0));
  if (!Number.isFinite(requestedCount) || requestedCount < 1) {
    throw new Error("\u8BF7\u586B\u5199\u9700\u8981\u65B0\u589E\u7684\u8BBE\u5907\u7801\u6570\u91CF");
  }
  if (requestedCount > MAX_MANUAL_APPLY_COUNT_PER_REQUEST) {
    throw new Error(`\u5355\u6B21\u6700\u591A\u53EF\u7533\u8BF7 ${MAX_MANUAL_APPLY_COUNT_PER_REQUEST} \u4E2A\u8BBE\u5907\u7801`);
  }
  const reason = (body.reason || "").trim();
  if (reason.length < 10) throw new Error("\u8BF7\u586B\u5199\u81F3\u5C11 10 \u5B57\u7684\u7533\u8BF7\u7406\u7531");
  const evidenceImages = parseEvidenceImages(body.evidenceImages);
  if (!evidenceImages.length) throw new Error("\u8BF7\u4E0A\u4F20\u81F3\u5C11\u4E00\u5F20\u622A\u56FE\u6216\u8BC1\u660E\u6750\u6599");
  return { requestedCount, reason, evidenceImages };
}
__name(validateManualApplyPayload, "validateManualApplyPayload");
async function getDefaultManualClaimCount(env, userId) {
  const row = await env.DB.prepare(
    "SELECT default_manual_claim_count FROM users WHERE id = ?"
  ).bind(userId).first();
  return Number(row?.default_manual_claim_count ?? 0);
}
__name(getDefaultManualClaimCount, "getDefaultManualClaimCount");
async function incrementDefaultManualClaimCount(env, userId) {
  await env.DB.prepare(
    `UPDATE users SET default_manual_claim_count = default_manual_claim_count + 1 WHERE id = ?`
  ).bind(userId).run();
  const count = await getDefaultManualClaimCount(env, userId);
  await markDefaultQuotaCompletedIfNeeded(env, userId, count);
  return count;
}
__name(incrementDefaultManualClaimCount, "incrementDefaultManualClaimCount");
async function markDefaultQuotaCompletedIfNeeded(env, userId, manualClaimCount) {
  const count = manualClaimCount ?? await getDefaultManualClaimCount(env, userId);
  if (count >= DEFAULT_MANUAL_CLAIM_QUOTA) {
    await env.DB.prepare(
      `UPDATE users SET default_quota_completed = 1 WHERE id = ? AND default_quota_completed = 0`
    ).bind(userId).run();
  }
}
__name(markDefaultQuotaCompletedIfNeeded, "markDefaultQuotaCompletedIfNeeded");
async function isDefaultQuotaCompleted(env, userId) {
  const row = await env.DB.prepare(
    "SELECT default_quota_completed, default_manual_claim_count FROM users WHERE id = ?"
  ).bind(userId).first();
  if (!!row?.default_quota_completed) return true;
  return Number(row?.default_manual_claim_count ?? 0) >= DEFAULT_MANUAL_CLAIM_QUOTA;
}
__name(isDefaultQuotaCompleted, "isDefaultQuotaCompleted");
async function buildDeviceCodeApplyStatus(env, userId) {
  const usedSlots = await countActiveUserDeviceCodes(env, userId);
  const defaultManualClaimCount = await getDefaultManualClaimCount(env, userId);
  const defaultManualRemaining = Math.max(0, DEFAULT_MANUAL_CLAIM_QUOTA - defaultManualClaimCount);
  const applyChannelsUnlocked = await isDefaultQuotaCompleted(env, userId);
  const autoChannelUsed = await hasAutoChannelApplication(env, userId);
  const autoChannelPending = await hasPendingDeviceCodeApplication(env, userId, "auto");
  const manualChannelPending = await hasPendingDeviceCodeApplication(env, userId, "manual");
  return {
    maxDefaultSlots: DEFAULT_MANUAL_CLAIM_QUOTA,
    maxSlots: DEFAULT_MANUAL_CLAIM_QUOTA,
    usedSlots,
    defaultManualClaimCount,
    defaultManualRemaining,
    remainingSlots: defaultManualRemaining,
    maxManualApplyCount: MAX_MANUAL_APPLY_COUNT_PER_REQUEST,
    applyChannelsUnlocked,
    autoChannelUsed,
    autoChannelPending,
    manualChannelPending,
    canClaim: defaultManualRemaining > 0,
    canApplyAuto: applyChannelsUnlocked && !autoChannelUsed && !autoChannelPending,
    canApplyManual: applyChannelsUnlocked && !manualChannelPending
  };
}
__name(buildDeviceCodeApplyStatus, "buildDeviceCodeApplyStatus");
function validateDeviceCodeApplicationPayload(body, remainingSlots) {
  const requestedCount = Math.floor(Number(body.requestedCount ?? 0));
  if (!Number.isFinite(requestedCount) || requestedCount < 1) {
    throw new Error("\u8BF7\u586B\u5199\u9700\u8981\u65B0\u589E\u7684\u8BBE\u5907\u7801\u6570\u91CF");
  }
  if (requestedCount > remainingSlots) {
    throw new Error(`\u6700\u591A\u8FD8\u53EF\u7533\u8BF7 ${remainingSlots} \u4E2A\u8BBE\u5907\u7801`);
  }
  const reason = (body.reason || "").trim();
  if (reason.length < 10) throw new Error("\u8BF7\u586B\u5199\u81F3\u5C11 10 \u5B57\u7684\u7533\u8BF7\u7406\u7531");
  const evidenceImages = parseEvidenceImages(body.evidenceImages);
  if (!evidenceImages.length) throw new Error("\u8BF7\u4E0A\u4F20\u81F3\u5C11\u4E00\u5F20\u622A\u56FE\u6216\u8BC1\u660E\u6750\u6599");
  return { requestedCount, reason, evidenceImages };
}
__name(validateDeviceCodeApplicationPayload, "validateDeviceCodeApplicationPayload");
async function adminDistributeActivationCode(env, codeId, username) {
  const codeRow = await env.DB.prepare(
    `SELECT id, code, status, claimed_user_id, claimed_device_id FROM activation_codes WHERE id = ? LIMIT 1`
  ).bind(codeId).first();
  if (!codeRow) return { ok: false, error: "\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728" };
  if (codeRow.status !== "unused" || codeRow.claimed_user_id || codeRow.claimed_device_id) {
    return { ok: false, error: "\u4EC5\u672A\u4F7F\u7528\u7684\u6FC0\u6D3B\u7801\u53EF\u5206\u53D1" };
  }
  const user = await env.DB.prepare(
    "SELECT id, username, role, ban_status FROM users WHERE username = ? LIMIT 1"
  ).bind(username.trim()).first();
  if (!user) return { ok: false, error: "\u7528\u6237\u4E0D\u5B58\u5728" };
  if (user.role === "admin") return { ok: false, error: "\u4E0D\u80FD\u5206\u53D1\u7ED9\u7BA1\u7406\u5458\u8D26\u53F7" };
  if (user.ban_status === "banned") return { ok: false, error: "\u7528\u6237\u5DF2\u5C01\u7981\uFF0C\u65E0\u6CD5\u5206\u53D1" };
  const upper = codeRow.code.trim().toUpperCase();
  const existing = await env.DB.prepare(
    "SELECT id FROM user_device_codes WHERE user_id = ? AND code = ? LIMIT 1"
  ).bind(user.id, upper).first();
  if (existing) return { ok: false, error: "\u8BE5\u7528\u6237\u5DF2\u6301\u6709\u6B64\u6FC0\u6D3B\u7801" };
  await assignDeviceCodeToUser(env, user.id, user.username, upper, "approved", "apply_manual");
  return { ok: true, code: upper, username: user.username };
}
__name(adminDistributeActivationCode, "adminDistributeActivationCode");
async function deleteActivationCodeById(env, codeId) {
  const row = await env.DB.prepare(
    "SELECT id, code, claimed_user_id, bound_user_id FROM activation_codes WHERE id = ? LIMIT 1"
  ).bind(codeId).first();
  if (!row) return { ok: false, error: "\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728" };
  const code = row.code.trim().toUpperCase();
  const userIds = /* @__PURE__ */ new Set();
  if (row.claimed_user_id) userIds.add(row.claimed_user_id);
  if (row.bound_user_id) userIds.add(row.bound_user_id);
  const { results } = await env.DB.prepare(
    "SELECT DISTINCT user_id FROM user_device_codes WHERE code = ?"
  ).bind(code).all();
  for (const slot of results || []) {
    userIds.add(slot.user_id);
  }
  await env.DB.prepare("DELETE FROM user_device_codes WHERE code = ?").bind(code).run();
  await env.DB.prepare("DELETE FROM activation_codes WHERE id = ?").bind(codeId).run();
  for (const userId of userIds) {
    const user = await env.DB.prepare("SELECT activation_key FROM users WHERE id = ?").bind(userId).first();
    if ((user?.activation_key || "").trim().toUpperCase() !== code) continue;
    const remaining = await env.DB.prepare(
      `SELECT code FROM user_device_codes WHERE user_id = ? AND status = 'active' ORDER BY id ASC LIMIT 1`
    ).bind(userId).first();
    await env.DB.prepare("UPDATE users SET activation_key = ? WHERE id = ?").bind(remaining?.code ?? "", userId).run();
  }
  return { ok: true };
}
__name(deleteActivationCodeById, "deleteActivationCodeById");
async function deleteActivationCodesByIds(env, ids) {
  let deleted = 0;
  const notFound = [];
  const failed = [];
  for (const rawId of ids) {
    const codeId = parseInt(String(rawId), 10);
    if (!codeId) {
      notFound.push(String(rawId));
      continue;
    }
    const row = await env.DB.prepare("SELECT code FROM activation_codes WHERE id = ?").bind(codeId).first();
    const result2 = await deleteActivationCodeById(env, codeId);
    if (result2.ok) {
      deleted += 1;
      continue;
    }
    if (result2.error === "\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728") {
      notFound.push(String(rawId));
      continue;
    }
    failed.push({ id: String(rawId), code: row?.code || "", error: result2.error });
  }
  return { deleted, notFound, failed };
}
__name(deleteActivationCodesByIds, "deleteActivationCodesByIds");
async function releaseAllUserDeviceCodes(env, userId) {
  const { results } = await env.DB.prepare(
    `SELECT code FROM user_device_codes WHERE user_id = ?`
  ).bind(userId).all();
  const codes = (results || []).map((r) => String(r.code));
  await env.DB.prepare(`DELETE FROM user_device_codes WHERE user_id = ?`).bind(userId).run();
  await env.DB.prepare(`DELETE FROM device_code_applications WHERE user_id = ?`).bind(userId).run();
  for (const code of codes) {
    await env.DB.prepare(`
      UPDATE activation_codes SET
        status = 'unused',
        claimed_user_id = NULL,
        claimed_device_id = NULL,
        claimed_ip = NULL,
        claimed_at = NULL,
        bound_user_id = NULL,
        bound_username = '',
        bound_at = NULL
      WHERE code = ?
    `).bind(code).run();
  }
}
__name(releaseAllUserDeviceCodes, "releaseAllUserDeviceCodes");
async function bindAllUserDeviceCodes(env, userId) {
  const user = await env.DB.prepare("SELECT username FROM users WHERE id = ?").bind(userId).first();
  if (!user) return;
  const slots = await listUserDeviceCodes(env, userId);
  for (const slot of slots) {
    await env.DB.prepare(
      `UPDATE activation_codes SET status = 'bound', bound_user_id = ?, bound_username = ?,
       bound_at = COALESCE(bound_at, ${SQL_BEIJING_NOW})
       WHERE code = ? AND status IN ('claimed', 'unused')`
    ).bind(userId, user.username, slot.code).run();
  }
}
__name(bindAllUserDeviceCodes, "bindAllUserDeviceCodes");
var DEFAULT_MANUAL_CLAIM_QUOTA;
var MAX_MANUAL_APPLY_COUNT_PER_REQUEST;
var MAX_DEVICE_CODES_PER_USER;
var DEVICE_CODE_USE_HOURS;
var SQL_DEVICE_CODE_EXPIRE_BEFORE;
var init_deviceCodes = __esm({
  "src/deviceCodes.ts"() {
    "use strict";
    init_beijingTime();
    init_presence();
    init_utils();
    DEFAULT_MANUAL_CLAIM_QUOTA = 3;
    MAX_MANUAL_APPLY_COUNT_PER_REQUEST = 5;
    MAX_DEVICE_CODES_PER_USER = DEFAULT_MANUAL_CLAIM_QUOTA;
    DEVICE_CODE_USE_HOURS = 48;
    SQL_DEVICE_CODE_EXPIRE_BEFORE = "datetime('now', '+8 hours', '-48 hours')";
    __name2(deviceCodeApplicationStatusLabel, "deviceCodeApplicationStatusLabel");
    __name2(deviceCodeSourceLabel, "deviceCodeSourceLabel");
    __name2(deviceCodeSourceCategory, "deviceCodeSourceCategory");
    __name2(deviceCodeApplyChannelLabel, "deviceCodeApplyChannelLabel");
    __name2(deviceCodeChannelLabel, "deviceCodeChannelLabel");
    __name2(hasAutoChannelApplication, "hasAutoChannelApplication");
    __name2(mapAutoChannelUsedByUserIds, "mapAutoChannelUsedByUserIds");
    __name2(hasPendingDeviceCodeApplication, "hasPendingDeviceCodeApplication");
    __name2(countActiveUserDeviceCodes, "countActiveUserDeviceCodes");
    __name2(listUserDeviceCodes, "listUserDeviceCodes");
    __name2(userOwnsDeviceCode, "userOwnsDeviceCode");
    __name2(getUserDeviceCodeByCode, "getUserDeviceCodeByCode");
    __name2(findActivatedDeviceCodeForUser, "findActivatedDeviceCodeForUser");
    __name2(assertDeviceActivationStillValid, "assertDeviceActivationStillValid");
    __name2(invalidateActivationCodeById, "invalidateActivationCodeById");
    __name2(allocateUnusedActivationCode, "allocateUnusedActivationCode");
    __name2(assignDeviceCodeToUser, "assignDeviceCodeToUser");
    __name2(bindDeviceOnLogin, "bindDeviceOnLogin");
    __name2(markDeviceCodeUsed, "markDeviceCodeUsed");
    __name2(unbindActivationCodeDevice, "unbindActivationCodeDevice");
    __name2(expireUnusedDeviceCodes, "expireUnusedDeviceCodes");
    __name2(voidExpiredDeviceCode, "voidExpiredDeviceCode");
    __name2(deviceCodeLifecycleStatus, "deviceCodeLifecycleStatus");
    __name2(userDeviceCodeDto, "userDeviceCodeDto");
    __name2(adminDeviceCodeDto, "adminDeviceCodeDto");
    __name2(mapDeviceCodesByUserIds, "mapDeviceCodesByUserIds");
    __name2(deviceCodeApplicationAdminDto, "deviceCodeApplicationAdminDto");
    __name2(validateActivationCodeApplicationPayload, "validateActivationCodeApplicationPayload");
    __name2(validateManualApplyPayload, "validateManualApplyPayload");
    __name2(getDefaultManualClaimCount, "getDefaultManualClaimCount");
    __name2(incrementDefaultManualClaimCount, "incrementDefaultManualClaimCount");
    __name2(markDefaultQuotaCompletedIfNeeded, "markDefaultQuotaCompletedIfNeeded");
    __name2(isDefaultQuotaCompleted, "isDefaultQuotaCompleted");
    __name2(buildDeviceCodeApplyStatus, "buildDeviceCodeApplyStatus");
    __name2(validateDeviceCodeApplicationPayload, "validateDeviceCodeApplicationPayload");
    __name2(adminDistributeActivationCode, "adminDistributeActivationCode");
    __name2(deleteActivationCodeById, "deleteActivationCodeById");
    __name2(deleteActivationCodesByIds, "deleteActivationCodesByIds");
    __name2(releaseAllUserDeviceCodes, "releaseAllUserDeviceCodes");
    __name2(bindAllUserDeviceCodes, "bindAllUserDeviceCodes");
  }
});
var ipHistory_exports = {};
__export(ipHistory_exports, {
  deleteUserIpHistory: /* @__PURE__ */ __name(() => deleteUserIpHistory, "deleteUserIpHistory"),
  ipHistoryDto: /* @__PURE__ */ __name(() => ipHistoryDto, "ipHistoryDto"),
  ipHistorySourceLabel: /* @__PURE__ */ __name(() => ipHistorySourceLabel, "ipHistorySourceLabel"),
  listUserIpHistory: /* @__PURE__ */ __name(() => listUserIpHistory, "listUserIpHistory"),
  recordUserIpChange: /* @__PURE__ */ __name(() => recordUserIpChange, "recordUserIpChange")
});
function ipHistorySourceLabel(source) {
  if (source === "register") return "\u6CE8\u518C";
  if (source === "snapshot") return "\u5386\u53F2\u5FEB\u7167";
  return "\u767B\u5F55";
}
__name(ipHistorySourceLabel, "ipHistorySourceLabel");
function ipHistoryDto(row) {
  return {
    objectId: String(row.id),
    publicIp: row.public_ip,
    deviceId: row.device_id,
    deviceType: row.device_type,
    source: row.source,
    sourceLabel: ipHistorySourceLabel(row.source),
    createdAt: row.created_at
  };
}
__name(ipHistoryDto, "ipHistoryDto");
async function recordUserIpChange(env, userId, publicIp, source, deviceId = "", deviceType = "") {
  const ip = (publicIp || "").trim();
  if (!ip || ip === "unknown") return;
  const last = await env.DB.prepare(
    `SELECT public_ip FROM user_ip_history WHERE user_id = ? ORDER BY id DESC LIMIT 1`
  ).bind(userId).first();
  if (last?.public_ip === ip) return;
  await env.DB.prepare(
    `INSERT INTO user_ip_history (user_id, public_ip, device_id, device_type, source, created_at)
     VALUES (?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})`
  ).bind(userId, ip, deviceId || "", deviceType || "", source).run();
}
__name(recordUserIpChange, "recordUserIpChange");
async function listUserIpHistory(env, userId) {
  const { results } = await env.DB.prepare(
    `SELECT * FROM user_ip_history WHERE user_id = ? ORDER BY id DESC LIMIT 200`
  ).bind(userId).all();
  return results || [];
}
__name(listUserIpHistory, "listUserIpHistory");
async function deleteUserIpHistory(env, userId) {
  await env.DB.prepare(`DELETE FROM user_ip_history WHERE user_id = ?`).bind(userId).run();
}
__name(deleteUserIpHistory, "deleteUserIpHistory");
var init_ipHistory = __esm({
  "src/ipHistory.ts"() {
    "use strict";
    init_beijingTime();
    __name2(ipHistorySourceLabel, "ipHistorySourceLabel");
    __name2(ipHistoryDto, "ipHistoryDto");
    __name2(recordUserIpChange, "recordUserIpChange");
    __name2(listUserIpHistory, "listUserIpHistory");
    __name2(deleteUserIpHistory, "deleteUserIpHistory");
  }
});
var unbanApplications_exports = {};
__export(unbanApplications_exports, {
  approveUnbanApplication: /* @__PURE__ */ __name(() => approveUnbanApplication, "approveUnbanApplication"),
  deleteUserUnbanApplications: /* @__PURE__ */ __name(() => deleteUserUnbanApplications, "deleteUserUnbanApplications"),
  getLatestUnbanApplication: /* @__PURE__ */ __name(() => getLatestUnbanApplication, "getLatestUnbanApplication"),
  hasPendingUnbanApplication: /* @__PURE__ */ __name(() => hasPendingUnbanApplication, "hasPendingUnbanApplication"),
  unbanApplicationAdminDto: /* @__PURE__ */ __name(() => unbanApplicationAdminDto, "unbanApplicationAdminDto"),
  unbanApplicationStatusLabel: /* @__PURE__ */ __name(() => unbanApplicationStatusLabel, "unbanApplicationStatusLabel"),
  validateUnbanApplicationPayload: /* @__PURE__ */ __name(() => validateUnbanApplicationPayload, "validateUnbanApplicationPayload")
});
function unbanApplicationStatusLabel(status) {
  if (status === "approved") return "\u5DF2\u901A\u8FC7";
  if (status === "rejected") return "\u5DF2\u9A73\u56DE";
  return "\u5F85\u5BA1\u6838";
}
__name(unbanApplicationStatusLabel, "unbanApplicationStatusLabel");
function unbanApplicationAdminDto(row) {
  let evidenceImages = [];
  try {
    const parsed = JSON.parse(row.evidence_images || "[]");
    evidenceImages = parseEvidenceImages(Array.isArray(parsed) ? parsed : []);
  } catch {
    evidenceImages = [];
  }
  return {
    objectId: String(row.id),
    username: row.username,
    reason: row.reason,
    evidenceImages,
    evidenceCount: evidenceImages.length,
    correctedQq: row.corrected_qq,
    correctedDcId: row.corrected_dc_id,
    status: row.status,
    statusLabel: unbanApplicationStatusLabel(row.status),
    adminNote: row.admin_note,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at || ""
  };
}
__name(unbanApplicationAdminDto, "unbanApplicationAdminDto");
function validateUnbanApplicationPayload(body) {
  const reason = (body.reason || "").trim();
  if (reason.length < 10) throw new Error("\u8BF7\u586B\u5199\u81F3\u5C11 10 \u5B57\u7684\u89E3\u5C01\u7533\u8BF7\u7406\u7531");
  const correctedQq = (body.correctedQq || "").trim();
  const correctedDcId = (body.correctedDcId || "").trim();
  if (!correctedQq && !correctedDcId) {
    throw new Error("\u8BF7\u81F3\u5C11\u586B\u5199\u66F4\u6B63\u540E\u7684 QQ \u53F7\u6216 Discord ID");
  }
  const evidenceImages = parseEvidenceImages(body.evidenceImages);
  if (!evidenceImages.length) throw new Error("\u8BF7\u4E0A\u4F20\u81F3\u5C11\u4E00\u5F20\u7FA4\u6216 DC \u793E\u533A\u8BC1\u660E\u622A\u56FE");
  return { reason, evidenceImages, correctedQq, correctedDcId };
}
__name(validateUnbanApplicationPayload, "validateUnbanApplicationPayload");
async function hasPendingUnbanApplication(env, userId) {
  const row = await env.DB.prepare(
    `SELECT id FROM unban_applications WHERE user_id = ? AND status = 'pending' LIMIT 1`
  ).bind(userId).first();
  return !!row;
}
__name(hasPendingUnbanApplication, "hasPendingUnbanApplication");
async function getLatestUnbanApplication(env, userId) {
  return env.DB.prepare(
    `SELECT * FROM unban_applications WHERE user_id = ? ORDER BY id DESC LIMIT 1`
  ).bind(userId).first();
}
__name(getLatestUnbanApplication, "getLatestUnbanApplication");
async function deleteUserUnbanApplications(env, userId) {
  await env.DB.prepare(`DELETE FROM unban_applications WHERE user_id = ?`).bind(userId).run();
}
__name(deleteUserUnbanApplications, "deleteUserUnbanApplications");
async function approveUnbanApplication(env, applicationId, adminNote) {
  const app = await env.DB.prepare("SELECT * FROM unban_applications WHERE id = ?").bind(applicationId).first();
  if (!app || app.status !== "pending") throw new Error("\u7533\u8BF7\u8BB0\u5F55\u65E0\u6548");
  const qq = app.corrected_qq.trim();
  const dcId = app.corrected_dc_id.trim();
  const contactError = await validateMemberContactAvailable(env, qq, dcId, { excludeUserId: app.user_id });
  if (contactError) throw new Error(contactError);
  await env.DB.prepare(
    `UPDATE users SET ban_status = 'normal', ban_reason = '', audit_status = 'pending', audit_reject_reason = '',
     qq = ?, dc_id = ?
     WHERE id = ? AND role != 'admin'`
  ).bind(qq, dcId, app.user_id).run();
  await env.DB.prepare(
    `UPDATE unban_applications SET status = 'approved', admin_note = ?, reviewed_at = ${SQL_BEIJING_NOW} WHERE id = ?`
  ).bind(adminNote, applicationId).run();
}
__name(approveUnbanApplication, "approveUnbanApplication");
var init_unbanApplications = __esm({
  "src/unbanApplications.ts"() {
    "use strict";
    init_utils();
    init_beijingTime();
    init_utils();
    __name2(unbanApplicationStatusLabel, "unbanApplicationStatusLabel");
    __name2(unbanApplicationAdminDto, "unbanApplicationAdminDto");
    __name2(validateUnbanApplicationPayload, "validateUnbanApplicationPayload");
    __name2(hasPendingUnbanApplication, "hasPendingUnbanApplication");
    __name2(getLatestUnbanApplication, "getLatestUnbanApplication");
    __name2(deleteUserUnbanApplications, "deleteUserUnbanApplications");
    __name2(approveUnbanApplication, "approveUnbanApplication");
  }
});
function botAuthHeader2(env) {
  const token = env.DISCORD_BOT_TOKEN.trim().replace(/^Bot\s+/i, "");
  return `Bot ${token}`;
}
__name(botAuthHeader2, "botAuthHeader2");
function isDiscordBotConfigured(env) {
  return !!(env.DISCORD_BOT_TOKEN?.trim() && env.DISCORD_GUILD_ID?.trim());
}
__name(isDiscordBotConfigured, "isDiscordBotConfigured");
async function fetchBoundBotInfo(env) {
  try {
    const res = await discordFetch(env, "/users/@me");
    if (!res.ok) {
      return { ok: false, status: res.status, message: await readErrorMessage(res) };
    }
    const user = await res.json();
    const id = (user.id || "").trim();
    const username = (user.username || "").trim();
    if (!id || !username) {
      return { ok: false, status: 502, message: "\u65E0\u6CD5\u89E3\u6790 Bot \u8D26\u53F7\u4FE1\u606F" };
    }
    const displayName = (user.global_name || "").trim() || username;
    const disc = (user.discriminator || "").trim();
    const tag = disc && disc !== "0" ? `${username}#${disc}` : `@${username}`;
    return { ok: true, data: { id, username, displayName, tag } };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(fetchBoundBotInfo, "fetchBoundBotInfo");
function avatarUrl(user) {
  const id = (user.id || "").trim();
  if (!id) return "";
  if (user.avatar) {
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${id}/${user.avatar}.${ext}?size=64`;
  }
  const disc = Number(BigInt(id) >> 22n) % 6;
  return `https://cdn.discordapp.com/embed/avatars/${disc}.png`;
}
__name(avatarUrl, "avatarUrl");
function toMemberDto(member, roleMap, lumiRoleId) {
  const user = member.user;
  const dcId = (user?.id || "").trim();
  if (!dcId) return null;
  const username = (user?.username || "").trim();
  const globalName = (user?.global_name || "").trim();
  const nick = (member.nick || "").trim();
  const roleIds = Array.isArray(member.roles) ? member.roles.filter(Boolean) : [];
  const roles = roleIds.map((id) => roleMap.get(id)).filter((r) => !!r).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name, color: r.color }));
  return {
    dcId,
    username,
    globalName,
    nick,
    displayName: nick || globalName || username || dcId,
    avatarUrl: avatarUrl(user),
    joinedAt: (member.joined_at || "").trim(),
    roleIds,
    roles,
    hasLumiRole: !!(lumiRoleId && roleIds.includes(lumiRoleId)),
    bot: !!user?.bot
  };
}
__name(toMemberDto, "toMemberDto");
async function discordFetch(env, path, init) {
  return fetch(`${DISCORD_API2}${path}`, {
    ...init,
    headers: {
      Authorization: botAuthHeader2(env),
      "Content-Type": "application/json",
      ...init?.headers || {}
    }
  });
}
__name(discordFetch, "discordFetch");
async function readErrorMessage(res) {
  const body = await res.text().catch(() => "");
  try {
    const parsed = JSON.parse(body);
    if (parsed.message) return parsed.message;
  } catch {
  }
  return body.slice(0, 200) || `HTTP ${res.status}`;
}
__name(readErrorMessage, "readErrorMessage");
async function fetchGuildRoles(env) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  try {
    const res = await discordFetch(env, `/guilds/${guildId}/roles`);
    if (!res.ok) {
      return { ok: false, status: res.status, message: await readErrorMessage(res) };
    }
    const list = await res.json();
    const roles = (Array.isArray(list) ? list : []).filter((r) => r.id && r.name && r.name !== "@everyone").map((r) => ({
      id: String(r.id),
      name: String(r.name),
      color: Number(r.color || 0),
      position: Number(r.position || 0)
    })).sort((a, b) => b.position - a.position);
    return { ok: true, data: roles };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(fetchGuildRoles, "fetchGuildRoles");
async function fetchGuildMembersPage(env, options = {}) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  const limit = Math.min(1e3, Math.max(1, options.limit || 100));
  const after = (options.after || "").trim();
  const qs = new URLSearchParams({ limit: String(limit) });
  if (after && isDiscordSnowflakeId(after)) qs.set("after", after);
  try {
    const res = await discordFetch(env, `/guilds/${guildId}/members?${qs.toString()}`);
    if (!res.ok) {
      return { ok: false, status: res.status, message: await readErrorMessage(res) };
    }
    const list = await res.json();
    const members = Array.isArray(list) ? list : [];
    const lastId = members.length ? (members[members.length - 1]?.user?.id || "").trim() : "";
    const nextAfter = members.length >= limit && lastId ? lastId : null;
    return { ok: true, data: { members, nextAfter } };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(fetchGuildMembersPage, "fetchGuildMembersPage");
async function searchGuildMembersByQuery(env, query, limit = 20) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  const q = query.trim();
  if (!q) return { ok: true, data: [] };
  try {
    const qs = new URLSearchParams({
      query: q,
      limit: String(Math.min(100, Math.max(1, limit)))
    });
    const res = await discordFetch(env, `/guilds/${guildId}/members/search?${qs.toString()}`);
    if (!res.ok) {
      return { ok: false, status: res.status, message: await readErrorMessage(res) };
    }
    const list = await res.json();
    return { ok: true, data: Array.isArray(list) ? list : [] };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(searchGuildMembersByQuery, "searchGuildMembersByQuery");
async function fetchGuildMemberById(env, dcId) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  const id = dcId.trim();
  if (!isDiscordSnowflakeId(id)) {
    return { ok: false, status: 400, message: "\u65E0\u6548\u7684 Discord \u6570\u5B57 ID" };
  }
  try {
    const res = await discordFetch(env, `/guilds/${guildId}/members/${id}`);
    if (res.status === 404) return { ok: true, data: null };
    if (!res.ok) {
      return { ok: false, status: res.status, message: await readErrorMessage(res) };
    }
    return { ok: true, data: await res.json() };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(fetchGuildMemberById, "fetchGuildMemberById");
function mapMembersToDto(members, roles, env) {
  const roleMap = new Map(roles.map((r) => [r.id, r]));
  const lumiRoleId = (env.DISCORD_VERIFIED_ROLE_ID || "").trim();
  return members.map((m) => toMemberDto(m, roleMap, lumiRoleId)).filter((m) => !!m);
}
__name(mapMembersToDto, "mapMembersToDto");
async function kickGuildMember(env, dcId, reason = "", options = {}) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  const id = dcId.trim();
  if (!isDiscordSnowflakeId(id)) {
    return { ok: false, status: 400, message: "\u65E0\u6548\u7684 Discord \u6570\u5B57 ID" };
  }
  let dmSent = false;
  if (options.dm !== false) {
    const text = typeof options.dm === "string" && options.dm.trim() ? options.dm.trim() : buildKickDmText(reason, { includeAltWarning: !!options.includeAltWarning });
    const images = Array.isArray(options.dmImages) ? options.dmImages.slice(0, 4) : [];
    const dm = await sendDiscordDm(env, id, text, images);
    dmSent = dm.ok;
  }
  try {
    const headers = {};
    const audit = reason.trim().slice(0, 512);
    if (audit) headers["X-Audit-Log-Reason"] = encodeURIComponent(audit);
    const res = await discordFetch(env, `/guilds/${guildId}/members/${id}`, {
      method: "DELETE",
      headers
    });
    if (res.status === 204 || res.status === 200) {
      return { ok: true, data: { kicked: true, dmSent } };
    }
    if (res.status === 404) return { ok: false, status: 404, message: "\u8BE5\u6210\u5458\u4E0D\u5728\u670D\u52A1\u5668\u5185" };
    return { ok: false, status: res.status, message: await readErrorMessage(res) };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(kickGuildMember, "kickGuildMember");
function buildKickDmText(reason = "", options = {}) {
  const why = (reason || "\u672A\u83B7\u53D6 Lumi \u8EAB\u4EFD\u7EC4").trim().slice(0, 200);
  const lines = [
    "\u4F60\u5DF2\u88AB\u79FB\u51FA Lumi \u793E\u533A\u3002",
    "",
    `\u539F\u56E0\uFF1A${why}`,
    "",
    "\u5982\u9700\u91CD\u65B0\u52A0\u5165\uFF0C\u8BF7\u901A\u8FC7\u5B98\u65B9\u9080\u8BF7\u94FE\u63A5\u518D\u6B21\u8FDB\u670D\uFF0C\u5E76\u5728\u89C4\u5B9A\u65F6\u95F4\u5185\u5B8C\u6210 Lumi \u8EAB\u4EFD\u7EC4\u9A8C\u8BC1\u3002",
    "\u518D\u6B21\u8FDB\u5165\u4ECD\u65E0\u8EAB\u4EFD\u7EC4\u5C06\u91CD\u65B0\u8BA1\u65F6\uFF1B\u7D2F\u8BA1\u591A\u6B21\u672A\u83B7\u53D6\u8EAB\u4EFD\u7EC4\u53EF\u80FD\u88AB\u6C38\u5C01\u3002"
  ];
  if (options.includeAltWarning) {
    lines.push("", KICK_ALT_ACCOUNT_WARNING);
  }
  return lines.join("\n");
}
__name(buildKickDmText, "buildKickDmText");
function parseImageDataUrl(dataUrl) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec((dataUrl || "").trim());
  if (!m) return null;
  const kind = m[1].toLowerCase();
  const mime = kind === "jpg" ? "image/jpeg" : `image/${kind}`;
  const ext = kind === "jpeg" ? "jpg" : kind;
  try {
    const bin = atob(m[2].replace(/\s/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (!bytes.length || bytes.length > 8 * 1024 * 1024) return null;
    return { mime, bytes, filename: `kick-${Date.now()}.${ext}` };
  } catch {
    return null;
  }
}
__name(parseImageDataUrl, "parseImageDataUrl");
async function discordFetchAuth(env, path, init) {
  return fetch(`${DISCORD_API2}${path}`, {
    ...init,
    headers: {
      Authorization: botAuthHeader2(env),
      ...init?.headers || {}
    }
  });
}
__name(discordFetchAuth, "discordFetchAuth");
async function sendDiscordDm(env, userId, content, imageDataUrls = []) {
  const id = userId.trim();
  const text = content.trim().slice(0, 2e3);
  if (!isDiscordSnowflakeId(id)) {
    return { ok: false, status: 400, message: "\u65E0\u6548\u7684 Discord \u6570\u5B57 ID" };
  }
  if (!text && !imageDataUrls.length) {
    return { ok: false, status: 400, message: "\u79C1\u4FE1\u5185\u5BB9\u4E3A\u7A7A" };
  }
  try {
    const open = await discordFetch(env, "/users/@me/channels", {
      method: "POST",
      body: JSON.stringify({ recipient_id: id })
    });
    if (!open.ok) {
      return { ok: false, status: open.status, message: await readErrorMessage(open) };
    }
    const channel = await open.json();
    const channelId = (channel.id || "").trim();
    if (!channelId) {
      return { ok: false, status: 502, message: "\u65E0\u6CD5\u521B\u5EFA\u79C1\u4FE1\u9891\u9053" };
    }
    const files = imageDataUrls.slice(0, 4).map((url, i) => {
      const parsed = parseImageDataUrl(url);
      if (!parsed) return null;
      return {
        ...parsed,
        filename: `\u8BF4\u660E${i + 1}.${parsed.filename.split(".").pop() || "jpg"}`
      };
    }).filter((x) => !!x);
    if (!files.length) {
      const msg2 = await discordFetch(env, `/channels/${channelId}/messages`, {
        method: "POST",
        body: JSON.stringify({ content: text || "(\u65E0\u6587\u5B57\u8BF4\u660E)" })
      });
      if (!msg2.ok) {
        return { ok: false, status: msg2.status, message: await readErrorMessage(msg2) };
      }
      return { ok: true, data: { sent: true } };
    }
    const form = new FormData();
    form.append("payload_json", JSON.stringify({
      content: text || "\u8865\u5145\u8BF4\u660E\u89C1\u9644\u4EF6\u56FE\u7247\u3002"
    }));
    files.forEach((f, i) => {
      form.append(`files[${i}]`, new Blob([f.bytes], { type: f.mime }), f.filename);
    });
    const msg = await discordFetchAuth(env, `/channels/${channelId}/messages`, {
      method: "POST",
      body: form
    });
    if (!msg.ok) {
      return { ok: false, status: msg.status, message: await readErrorMessage(msg) };
    }
    return { ok: true, data: { sent: true } };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(sendDiscordDm, "sendDiscordDm");
async function banGuildMember(env, dcId, reason = "", deleteMessageSeconds = 0) {
  const guildId = env.DISCORD_GUILD_ID.trim();
  const id = dcId.trim();
  if (!isDiscordSnowflakeId(id)) {
    return { ok: false, status: 400, message: "\u65E0\u6548\u7684 Discord \u6570\u5B57 ID" };
  }
  try {
    const headers = {};
    const audit = reason.trim().slice(0, 512);
    if (audit) headers["X-Audit-Log-Reason"] = encodeURIComponent(audit);
    const seconds = Math.min(604800, Math.max(0, Math.floor(deleteMessageSeconds) || 0));
    const res = await discordFetch(env, `/guilds/${guildId}/bans/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ delete_message_seconds: seconds })
    });
    if (res.status === 204 || res.status === 200 || res.status === 201) {
      return { ok: true, data: { banned: true } };
    }
    return { ok: false, status: res.status, message: await readErrorMessage(res) };
  } catch (err2) {
    return {
      ok: false,
      status: 0,
      message: String(err2 instanceof Error ? err2.message : err2).slice(0, 200)
    };
  }
}
__name(banGuildMember, "banGuildMember");
function discordModerationErrorHint(status, message) {
  if (status === 401) return "Bot Token \u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5 DISCORD_BOT_TOKEN";
  if (status === 403) {
    return "Bot \u6743\u9650\u4E0D\u8DB3\uFF1A\u8BF7\u786E\u8BA4\u5DF2\u5F00\u542F Server Members Intent\uFF0C\u5E76\u62E5\u6709 Kick/Ban Members\uFF1BBot \u8EAB\u4EFD\u7EC4\u9700\u9AD8\u4E8E\u76EE\u6807\u6210\u5458";
  }
  if (status === 404) return "\u6210\u5458\u4E0D\u5728\u670D\u52A1\u5668\u6216\u8D44\u6E90\u4E0D\u5B58\u5728";
  return message || "Discord API \u8C03\u7528\u5931\u8D25";
}
__name(discordModerationErrorHint, "discordModerationErrorHint");
var DISCORD_API2;
var KICK_ALT_ACCOUNT_WARNING;
var init_discordModeration = __esm({
  "src/discordModeration.ts"() {
    "use strict";
    init_communityRole();
    DISCORD_API2 = "https://discord.com/api/v10";
    __name2(botAuthHeader2, "botAuthHeader");
    __name2(isDiscordBotConfigured, "isDiscordBotConfigured");
    __name2(fetchBoundBotInfo, "fetchBoundBotInfo");
    __name2(avatarUrl, "avatarUrl");
    __name2(toMemberDto, "toMemberDto");
    __name2(discordFetch, "discordFetch");
    __name2(readErrorMessage, "readErrorMessage");
    __name2(fetchGuildRoles, "fetchGuildRoles");
    __name2(fetchGuildMembersPage, "fetchGuildMembersPage");
    __name2(searchGuildMembersByQuery, "searchGuildMembersByQuery");
    __name2(fetchGuildMemberById, "fetchGuildMemberById");
    __name2(mapMembersToDto, "mapMembersToDto");
    __name2(kickGuildMember, "kickGuildMember");
    KICK_ALT_ACCOUNT_WARNING = [
      "\u3010\u8BF7\u52FF\u5F00\u591A\u53F7\u63D0\u9192\u3011",
      "\u8BF7\u52FF\u5F00\u591A\u53F7\u8FDB\u5165\u793E\u533A\u3002\u82E5\u6709\u7279\u6B8A\u60C5\u51B5\uFF0C\u53EF\u5728\u793E\u533A\u5185\u79C1\u4FE1\u4F5C\u8005\u7533\u8BF7\u591A\u5F00\u8D26\u53F7\u5E76\u8BF4\u660E\u5408\u7406\u7406\u7531\u3002",
      "\u82E5\u7B2C\u4E8C\u6B21\u88AB\u53D1\u73B0\u4F7F\u7528\u5C0F\u53F7\u8FDB\u5165\u793E\u533A\u4E14\u672A\u4E8B\u5148\u7533\u8BF7\uFF0C\u5927\u5C0F\u53F7\u5747\u5C06\u88AB\u6C38\u5C01\u5904\u7406\u3002"
    ].join("\n");
    __name2(buildKickDmText, "buildKickDmText");
    __name2(parseImageDataUrl, "parseImageDataUrl");
    __name2(discordFetchAuth, "discordFetchAuth");
    __name2(sendDiscordDm, "sendDiscordDm");
    __name2(banGuildMember, "banGuildMember");
    __name2(discordModerationErrorHint, "discordModerationErrorHint");
  }
});
async function ensureAdminActionLogsTable(env) {
  if (tableReady) return;
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS admin_action_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_username TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL DEFAULT '',
      action_label TEXT NOT NULL DEFAULT '',
      target_user_id INTEGER,
      target_username TEXT NOT NULL DEFAULT '',
      target_dc_id TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      meta_json TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
  try {
    await env.DB.prepare(
      "CREATE INDEX IF NOT EXISTS idx_admin_action_logs_created ON admin_action_logs(created_at)"
    ).run();
  } catch {
  }
  tableReady = true;
}
__name(ensureAdminActionLogsTable, "ensureAdminActionLogsTable");
function actionLabelOf(action, override) {
  if (override && override.trim()) return override.trim();
  return ACTION_LABELS[action] || action;
}
__name(actionLabelOf, "actionLabelOf");
async function writeAdminActionLog(env, input) {
  try {
    await ensureAdminActionLogsTable(env);
    const action = String(input.action || "").trim().slice(0, 64);
    if (!action) return;
    const label = actionLabelOf(action, input.actionLabel).slice(0, 64);
    const metaJson = input.meta ? JSON.stringify(input.meta).slice(0, 4e3) : "";
    await env.DB.prepare(`
      INSERT INTO admin_action_logs (
        admin_username, action, action_label, target_user_id, target_username,
        target_dc_id, detail, meta_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})
    `).bind(
      String(input.adminUsername || "").trim().slice(0, 64),
      action,
      label,
      input.targetUserId ?? null,
      String(input.targetUsername || "").trim().slice(0, 128),
      String(input.targetDcId || "").trim().slice(0, 64),
      String(input.detail || "").trim().slice(0, 1e3),
      metaJson
    ).run();
  } catch (e) {
    console.error(JSON.stringify({
      tag: "admin_action_log_failed",
      error: e instanceof Error ? e.message : String(e)
    }));
  }
}
__name(writeAdminActionLog, "writeAdminActionLog");
async function writeAdminActionLogs(env, inputs) {
  for (const item of inputs) {
    await writeAdminActionLog(env, item);
  }
}
__name(writeAdminActionLogs, "writeAdminActionLogs");
function adminActionLogDto(row) {
  let meta = null;
  if (row.meta_json) {
    try {
      meta = JSON.parse(row.meta_json);
    } catch {
      meta = null;
    }
  }
  return {
    id: row.id,
    adminUsername: row.admin_username,
    action: row.action,
    actionLabel: row.action_label || actionLabelOf(row.action),
    targetUserId: row.target_user_id,
    targetUsername: row.target_username,
    targetDcId: row.target_dc_id,
    detail: row.detail,
    meta,
    createdAt: row.created_at,
    source: "log"
  };
}
__name(adminActionLogDto, "adminActionLogDto");
function resolveActionFilter(action) {
  const key = action.trim();
  if (!key) return null;
  if (ACTION_GROUPS[key]) return ACTION_GROUPS[key];
  return [key];
}
__name(resolveActionFilter, "resolveActionFilter");
async function listTrackingModerationLogs(env, options) {
  const wantKick = !options.actions || options.actions.some((a) => a.includes("kick"));
  const wantBan = !options.actions || options.actions.some((a) => a.includes("ban") && !a.includes("unban"));
  if (!wantKick && !wantBan) return [];
  try {
    const keyword = (options.keyword || "").trim();
    const whereParts = [
      `(last_action IN ('auto_kick', 'auto_ban') OR status IN ('kicked', 'banned'))`
    ];
    const binds = [];
    if (keyword) {
      whereParts.push("(username LIKE ? OR display_name LIKE ? OR dc_id LIKE ? OR last_action_detail LIKE ?)");
      const like = `%${keyword}%`;
      binds.push(like, like, like, like);
    }
    const { results } = await env.DB.prepare(`
      SELECT dc_id, username, display_name, entry_count, status, last_action,
             last_action_at, last_action_detail, kick_count,
             updated_at, created_at
      FROM discord_no_role_tracking
      WHERE ${whereParts.join(" AND ")}
      ORDER BY COALESCE(NULLIF(last_action_at, ''), updated_at, created_at) DESC
      LIMIT 500
    `).bind(...binds).all();
    const rows = results || [];
    const dcIds = [...new Set(rows.map((r) => String(r.dc_id || "").trim()).filter(Boolean))];
    const byDc = /* @__PURE__ */ new Map();
    const chunkSize = 40;
    for (let i = 0; i < dcIds.length; i += chunkSize) {
      const chunk = dcIds.slice(i, i + chunkSize);
      if (!chunk.length) continue;
      const placeholders = chunk.map(() => "?").join(",");
      const linked = await env.DB.prepare(
        `SELECT id, username, dc_id FROM users WHERE role != 'admin' AND dc_id IN (${placeholders})`
      ).bind(...chunk).all();
      for (const u of linked.results || []) {
        byDc.set(String(u.dc_id).trim(), { id: u.id, username: u.username });
      }
    }
    const out = [];
    for (const row of rows) {
      const isBan = row.last_action === "auto_ban" || row.status === "banned";
      const isKick = row.last_action === "auto_kick" || row.status === "kicked";
      if (isBan && !wantBan) continue;
      if (isKick && !isBan && !wantKick) continue;
      const action = isBan ? "policy_auto_ban" : "policy_auto_kick";
      if (options.actions && !options.actions.includes(action)) continue;
      const linkedUser = byDc.get(String(row.dc_id).trim());
      const when = row.last_action_at || row.updated_at || row.created_at || "";
      out.push({
        id: `track-${row.dc_id}-${action}-${when}`,
        adminUsername: "system",
        action,
        actionLabel: actionLabelOf(action),
        targetUserId: linkedUser?.id ?? null,
        targetUsername: linkedUser?.username || row.username || row.display_name || "",
        targetDcId: row.dc_id,
        detail: row.last_action_detail || (isBan ? `\u65E0\u8EAB\u4EFD\u7EC4\u81EA\u52A8\u6C38\u5C01\uFF08\u8FDB\u5165 ${row.entry_count} \u6B21\uFF09` : `\u65E0\u8EAB\u4EFD\u7EC4\u81EA\u52A8\u8E22\u51FA\uFF08\u8FDB\u5165 ${row.entry_count} \u6B21\uFF0C\u7D2F\u8BA1\u8E22\u51FA ${row.kick_count || 0}\uFF09`),
        meta: { source: "discord_no_role_tracking", status: row.status, entryCount: row.entry_count },
        createdAt: when,
        source: "tracking"
      });
    }
    return out;
  } catch {
    return [];
  }
}
__name(listTrackingModerationLogs, "listTrackingModerationLogs");
async function listAdminActionLogs(env, options = {}) {
  await ensureAdminActionLogsTable(env);
  const page = Math.max(1, Number(options.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(options.pageSize) || 20));
  const keyword = (options.keyword || "").trim();
  const actionFilter = resolveActionFilter(options.action || "");
  const whereParts = [];
  const binds = [];
  if (actionFilter && actionFilter.length === 1) {
    whereParts.push("action = ?");
    binds.push(actionFilter[0]);
  } else if (actionFilter && actionFilter.length > 1) {
    whereParts.push(`action IN (${actionFilter.map(() => "?").join(",")})`);
    binds.push(...actionFilter);
  }
  if (keyword) {
    whereParts.push("(target_username LIKE ? OR admin_username LIKE ? OR target_dc_id LIKE ? OR detail LIKE ?)");
    const like = `%${keyword}%`;
    binds.push(like, like, like, like);
  }
  const where = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : "";
  const { results } = await env.DB.prepare(
    `SELECT * FROM admin_action_logs ${where} ORDER BY id DESC LIMIT 500`
  ).bind(...binds).all();
  const logRows = (results || []).map(adminActionLogDto);
  const mergeTracking = !actionFilter || actionFilter.some((a) => a.includes("kick") || a.includes("ban") && a !== "unban");
  const trackingRows = mergeTracking ? await listTrackingModerationLogs(env, { keyword, actions: actionFilter }) : [];
  const seen = /* @__PURE__ */ new Set();
  const merged = [];
  for (const row of [...logRows, ...trackingRows]) {
    const dc = String(row.targetDcId || "").trim();
    const isPolicy = row.action === "policy_auto_kick" || row.action === "policy_auto_ban";
    const minute = String(row.createdAt || "").replace("T", " ").slice(0, 16);
    const key = isPolicy && dc ? `${row.action}|${dc}|${minute}` : `${row.action}|${dc || row.targetUserId || ""}|${row.createdAt}|${row.detail}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(row);
  }
  merged.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const total = merged.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const offset = (page - 1) * pageSize;
  const logs = merged.slice(offset, offset + pageSize);
  return {
    logs,
    pagination: { page, pageSize, total, totalPages },
    actions: FILTER_OPTIONS
  };
}
__name(listAdminActionLogs, "listAdminActionLogs");
async function lookupUsernamesByIds(env, userIds) {
  const map = /* @__PURE__ */ new Map();
  const ids = [...new Set(userIds.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0))];
  const chunkSize = 40;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const chunk = ids.slice(i, i + chunkSize);
    if (!chunk.length) continue;
    const placeholders = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(
      `SELECT id, username FROM users WHERE id IN (${placeholders})`
    ).bind(...chunk).all();
    for (const row of results || []) {
      map.set(row.id, row.username);
    }
  }
  return map;
}
__name(lookupUsernamesByIds, "lookupUsernamesByIds");
var ACTION_LABELS;
var ACTION_GROUPS;
var FILTER_OPTIONS;
var tableReady;
var init_adminActionLog = __esm({
  "src/adminActionLog.ts"() {
    "use strict";
    init_beijingTime();
    ACTION_LABELS = {
      create_user: "\u521B\u5EFA\u8D26\u53F7",
      audit_approved: "\u5BA1\u6838\u901A\u8FC7",
      audit_rejected: "\u5BA1\u6838\u9A73\u56DE",
      audit_correction: "\u8981\u6C42\u66F4\u6B63",
      update_profile: "\u4FEE\u6539\u8D44\u6599",
      skip_community_enable: "\u5F00\u542F\u514D\u9A8C\u8BC1",
      skip_community_disable: "\u53D6\u6D88\u514D\u9A8C\u8BC1",
      ban: "\u5C01\u7981\u8D26\u53F7",
      unban: "\u89E3\u5C01\u8D26\u53F7",
      delete_user: "\u9500\u53F7",
      discord_kick: "\u8E22\u51FA\u793E\u533A",
      discord_ban: "\u793E\u533A\u6C38\u5C01",
      discord_ban_lumi: "\u793E\u533A\u6C38\u5C01\u5E76\u5C01\u7981\u8D26\u53F7",
      policy_auto_kick: "\u81EA\u52A8\u8E22\u51FA\uFF08\u65E0\u8EAB\u4EFD\u7EC4\uFF09",
      policy_auto_ban: "\u81EA\u52A8\u6C38\u5C01\uFF08\u65E0\u8EAB\u4EFD\u7EC4\uFF09",
      policy_kick_failed: "\u81EA\u52A8\u8E22\u51FA\u5931\u8D25",
      policy_ban_failed: "\u81EA\u52A8\u6C38\u5C01\u5931\u8D25",
      purge_delete: "\u65E0\u8EAB\u4EFD\u7EC4\u9500\u53F7",
      unban_approve: "\u901A\u8FC7\u89E3\u5C01\u7533\u8BF7",
      unban_reject: "\u9A73\u56DE\u89E3\u5C01\u7533\u8BF7"
    };
    ACTION_GROUPS = {
      kick: ["discord_kick", "policy_auto_kick"],
      bans: ["ban", "discord_ban", "discord_ban_lumi", "policy_auto_ban"],
      delete: ["delete_user", "purge_delete"],
      moderation: [
        "discord_kick",
        "policy_auto_kick",
        "ban",
        "discord_ban",
        "discord_ban_lumi",
        "policy_auto_ban",
        "delete_user",
        "purge_delete"
      ]
    };
    FILTER_OPTIONS = [
      { value: "moderation", label: "\u8E22\u4EBA / \u5C01\u7981 / \u9500\u53F7" },
      { value: "kick", label: "\u4EC5\u8E22\u4EBA" },
      { value: "bans", label: "\u4EC5\u5C01\u7981" },
      { value: "delete", label: "\u4EC5\u9500\u53F7" },
      ...Object.keys(ACTION_LABELS).map((value) => ({
        value,
        label: ACTION_LABELS[value]
      }))
    ];
    tableReady = false;
    __name2(ensureAdminActionLogsTable, "ensureAdminActionLogsTable");
    __name2(actionLabelOf, "actionLabelOf");
    __name2(writeAdminActionLog, "writeAdminActionLog");
    __name2(writeAdminActionLogs, "writeAdminActionLogs");
    __name2(adminActionLogDto, "adminActionLogDto");
    __name2(resolveActionFilter, "resolveActionFilter");
    __name2(listTrackingModerationLogs, "listTrackingModerationLogs");
    __name2(listAdminActionLogs, "listAdminActionLogs");
    __name2(lookupUsernamesByIds, "lookupUsernamesByIds");
  }
});
var discordNoRolePolicy_exports = {};
__export(discordNoRolePolicy_exports, {
  NO_ROLE_BAN_ENTRY_THRESHOLD: /* @__PURE__ */ __name(() => NO_ROLE_BAN_ENTRY_THRESHOLD, "NO_ROLE_BAN_ENTRY_THRESHOLD"),
  NO_ROLE_BAN_REASON: /* @__PURE__ */ __name(() => NO_ROLE_BAN_REASON, "NO_ROLE_BAN_REASON"),
  NO_ROLE_GRACE_DAYS: /* @__PURE__ */ __name(() => NO_ROLE_GRACE_DAYS, "NO_ROLE_GRACE_DAYS"),
  NO_ROLE_GRACE_HOURS: /* @__PURE__ */ __name(() => NO_ROLE_GRACE_HOURS, "NO_ROLE_GRACE_HOURS"),
  NO_ROLE_GRACE_MS: /* @__PURE__ */ __name(() => NO_ROLE_GRACE_MS, "NO_ROLE_GRACE_MS"),
  NO_ROLE_KICK_REASON: /* @__PURE__ */ __name(() => NO_ROLE_KICK_REASON, "NO_ROLE_KICK_REASON"),
  NO_ROLE_POLICY_START_BEIJING: /* @__PURE__ */ __name(() => NO_ROLE_POLICY_START_BEIJING, "NO_ROLE_POLICY_START_BEIJING"),
  applyPrePolicyCutoffDeadlines: /* @__PURE__ */ __name(() => applyPrePolicyCutoffDeadlines, "applyPrePolicyCutoffDeadlines"),
  computeGraceDeadline: /* @__PURE__ */ __name(() => computeGraceDeadline, "computeGraceDeadline"),
  deleteLinkedAccountsAfterNoRoleAction: /* @__PURE__ */ __name(() => deleteLinkedAccountsAfterNoRoleAction, "deleteLinkedAccountsAfterNoRoleAction"),
  enforceExpiredWatching: /* @__PURE__ */ __name(() => enforceExpiredWatching, "enforceExpiredWatching"),
  ensureNoRoleTrackingTable: /* @__PURE__ */ __name(() => ensureNoRoleTrackingTable, "ensureNoRoleTrackingTable"),
  getNoRoleTrackingMap: /* @__PURE__ */ __name(() => getNoRoleTrackingMap, "getNoRoleTrackingMap"),
  getPolicyStartDate: /* @__PURE__ */ __name(() => getPolicyStartDate, "getPolicyStartDate"),
  isJoinedBeforePolicyStart: /* @__PURE__ */ __name(() => isJoinedBeforePolicyStart, "isJoinedBeforePolicyStart"),
  recordManualNoRoleModeration: /* @__PURE__ */ __name(() => recordManualNoRoleModeration, "recordManualNoRoleModeration"),
  repairJoinedBasedGraceDeadlines: /* @__PURE__ */ __name(() => repairJoinedBasedGraceDeadlines, "repairJoinedBasedGraceDeadlines"),
  resolveEntryCount: /* @__PURE__ */ __name(() => resolveEntryCount, "resolveEntryCount"),
  runNoRolePolicyBatch: /* @__PURE__ */ __name(() => runNoRolePolicyBatch, "runNoRolePolicyBatch"),
  runNoRolePolicyScheduled: /* @__PURE__ */ __name(() => runNoRolePolicyScheduled, "runNoRolePolicyScheduled"),
  syncNoRoleTrackingForMembers: /* @__PURE__ */ __name(() => syncNoRoleTrackingForMembers, "syncNoRoleTrackingForMembers")
});
async function ensureNoRoleTrackingTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS discord_no_role_tracking (
      dc_id TEXT PRIMARY KEY,
      username TEXT NOT NULL DEFAULT '',
      display_name TEXT NOT NULL DEFAULT '',
      entry_count INTEGER NOT NULL DEFAULT 1,
      current_joined_at TEXT NOT NULL DEFAULT '',
      counted_joined_at TEXT NOT NULL DEFAULT '',
      grace_deadline_at TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'watching',
      kick_count INTEGER NOT NULL DEFAULT 0,
      last_action TEXT NOT NULL DEFAULT '',
      last_action_at TEXT NOT NULL DEFAULT '',
      last_action_detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
  try {
    await env.DB.prepare(
      `ALTER TABLE discord_no_role_tracking ADD COLUMN counted_joined_at TEXT NOT NULL DEFAULT ''`
    ).run();
  } catch {
  }
  try {
    await env.DB.prepare(
      "CREATE INDEX IF NOT EXISTS idx_discord_no_role_status ON discord_no_role_tracking(status)"
    ).run();
  } catch {
  }
}
__name(ensureNoRoleTrackingTable, "ensureNoRoleTrackingTable");
function parseIso(value) {
  if (!value) return null;
  const raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
    const d2 = /* @__PURE__ */ new Date(raw.replace(" ", "T") + "+08:00");
    return Number.isNaN(d2.getTime()) ? null : d2;
  }
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}
__name(parseIso, "parseIso");
function toBeijingSql(date) {
  const shifted = new Date(date.getTime() + 8 * 3600 * 1e3);
  return shifted.toISOString().replace("T", " ").slice(0, 19);
}
__name(toBeijingSql, "toBeijingSql");
function sameJoinSession(a, b) {
  const da = parseIso(a);
  const db = parseIso(b);
  if (!da || !db) return (a || "").trim() === (b || "").trim() && !!(a || "").trim();
  return Math.abs(da.getTime() - db.getTime()) < 5e3;
}
__name(sameJoinSession, "sameJoinSession");
function isMidnightDeadline(value) {
  const raw = (value || "").trim();
  return /T00:00:00(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/.test(raw) || / 00:00:00$/.test(raw);
}
__name(isMidnightDeadline, "isMidnightDeadline");
function getPolicyStartDate() {
  return parseIso(NO_ROLE_POLICY_START_BEIJING) || /* @__PURE__ */ new Date("2026-09-08T00:00:00+08:00");
}
__name(getPolicyStartDate, "getPolicyStartDate");
function isJoinedBeforePolicyStart(joinedAtIso) {
  const joined = parseIso(joinedAtIso);
  if (!joined) return false;
  return joined.getTime() < getPolicyStartDate().getTime();
}
__name(isJoinedBeforePolicyStart, "isJoinedBeforePolicyStart");
function computeGraceDeadline(joinedAtIso, options = {}) {
  const now = options.now || /* @__PURE__ */ new Date();
  const policyStart = getPolicyStartDate();
  const joined = parseIso(joinedAtIso);
  if (joined && joined.getTime() < policyStart.getTime()) {
    return policyStart;
  }
  const fromJoined = joined ? new Date(joined.getTime() + NO_ROLE_GRACE_MS) : new Date(now.getTime() + NO_ROLE_GRACE_MS);
  if (options.existingDeadline && !isMidnightDeadline(options.existingDeadline)) {
    const kept = parseIso(options.existingDeadline);
    if (kept) {
      return kept.getTime() <= fromJoined.getTime() ? kept : fromJoined;
    }
  }
  return fromJoined;
}
__name(computeGraceDeadline, "computeGraceDeadline");
async function repairJoinedBasedGraceDeadlines(env) {
  await ensureNoRoleTrackingTable(env);
  const { results } = await env.DB.prepare(`
    SELECT dc_id, current_joined_at, counted_joined_at, grace_deadline_at
    FROM discord_no_role_tracking
    WHERE status = 'watching'
  `).all();
  let updated = 0;
  const now = /* @__PURE__ */ new Date();
  for (const row of results || []) {
    const joined = row.current_joined_at || row.counted_joined_at || "";
    if (!joined) continue;
    const correct = computeGraceDeadline(joined, { now });
    const existing = parseIso(row.grace_deadline_at || "");
    if (existing && Math.abs(existing.getTime() - correct.getTime()) < 2e3) continue;
    await env.DB.prepare(`
      UPDATE discord_no_role_tracking SET
        grace_deadline_at = ?,
        last_action = CASE
          WHEN last_action IN ('kick_failed', 'ban_failed') THEN last_action
          ELSE 'watch'
        END,
        last_action_detail = CASE
          WHEN last_action IN ('kick_failed', 'ban_failed') THEN last_action_detail
          ELSE ?
        END,
        updated_at = ${SQL_BEIJING_NOW}
      WHERE dc_id = ?
    `).bind(
      toBeijingSql(correct),
      `\u6309\u5165\u670D\u65F6\u95F4\u4FEE\u6B63\u5BBD\u9650\u81F3 ${toBeijingSql(correct)}`,
      row.dc_id
    ).run();
    updated += 1;
  }
  return { updated };
}
__name(repairJoinedBasedGraceDeadlines, "repairJoinedBasedGraceDeadlines");
async function applyPrePolicyCutoffDeadlines(env) {
  await ensureNoRoleTrackingTable(env);
  const policyStart = getPolicyStartDate();
  const deadlineSql = toBeijingSql(policyStart);
  const { results } = await env.DB.prepare(`
    SELECT dc_id, current_joined_at, counted_joined_at, grace_deadline_at
    FROM discord_no_role_tracking
    WHERE status = 'watching'
  `).all();
  let updated = 0;
  for (const row of results || []) {
    const joined = row.current_joined_at || row.counted_joined_at || "";
    if (!isJoinedBeforePolicyStart(joined)) continue;
    const existing = parseIso(row.grace_deadline_at || "");
    if (existing && existing.getTime() <= policyStart.getTime()) continue;
    await env.DB.prepare(`
      UPDATE discord_no_role_tracking SET
        grace_deadline_at = ?,
        last_action = 'watch',
        last_action_detail = ?,
        updated_at = ${SQL_BEIJING_NOW}
      WHERE dc_id = ?
    `).bind(
      deadlineSql,
      "2026-09-08 00:00 \u524D\u5165\u670D\u4ECD\u65E0\u8EAB\u4EFD\u7EC4\uFF0C\u6309\u653F\u7B56\u7ACB\u5373\u5230\u671F",
      row.dc_id
    ).run();
    updated += 1;
  }
  return { updated };
}
__name(applyPrePolicyCutoffDeadlines, "applyPrePolicyCutoffDeadlines");
function resolveEntryCount(existing, memberJoinedAt) {
  if (!existing) return { entryCount: 1, isNewEntry: true };
  const countedJoin = (existing.counted_joined_at || existing.current_joined_at || "").trim();
  if (countedJoin && sameJoinSession(countedJoin, memberJoinedAt)) {
    return { entryCount: Math.max(1, Number(existing.entry_count || 1)), isNewEntry: false };
  }
  const prevJoin = parseIso(existing.current_joined_at || countedJoin);
  const curJoin = parseIso(memberJoinedAt);
  const newerJoin = !!curJoin && !!prevJoin && curJoin.getTime() > prevJoin.getTime() + 5e3;
  const reentryAfterModeration = existing.status === "kicked" || existing.status === "banned";
  if (reentryAfterModeration || newerJoin) {
    return {
      entryCount: Math.max(1, Number(existing.entry_count || 0) + 1),
      isNewEntry: true
    };
  }
  return { entryCount: Math.max(1, Number(existing.entry_count || 1)), isNewEntry: false };
}
__name(resolveEntryCount, "resolveEntryCount");
async function getNoRoleTrackingMap(env, dcIds) {
  const map = /* @__PURE__ */ new Map();
  const ids = [...new Set(dcIds.map((x) => String(x || "").trim()).filter(Boolean))];
  const chunkSize = 80;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const chunk = ids.slice(i, i + chunkSize);
    const placeholders = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(
      `SELECT * FROM discord_no_role_tracking WHERE dc_id IN (${placeholders})`
    ).bind(...chunk).all();
    for (const row of results || []) {
      map.set(row.dc_id, row);
    }
  }
  return map;
}
__name(getNoRoleTrackingMap, "getNoRoleTrackingMap");
async function upsertWatching(env, member, entryCount, deadline) {
  const joined = member.joinedAt || "";
  await env.DB.prepare(`
    INSERT INTO discord_no_role_tracking (
      dc_id, username, display_name, entry_count, current_joined_at, counted_joined_at, grace_deadline_at,
      status, kick_count, last_action, last_action_at, last_action_detail, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'watching', 0, 'watch', ${SQL_BEIJING_NOW}, ?, ${SQL_BEIJING_NOW}, ${SQL_BEIJING_NOW})
    ON CONFLICT(dc_id) DO UPDATE SET
      username = excluded.username,
      display_name = excluded.display_name,
      entry_count = excluded.entry_count,
      current_joined_at = excluded.current_joined_at,
      counted_joined_at = excluded.counted_joined_at,
      grace_deadline_at = excluded.grace_deadline_at,
      status = 'watching',
      -- \u4FDD\u7559\u8E22/\u5C01\u5931\u8D25\u75D5\u8FF9\uFF0C\u907F\u514D\u6574\u70B9\u626B\u63CF\u628A\u5931\u8D25\u539F\u56E0\u51B2\u6389
      last_action = CASE
        WHEN discord_no_role_tracking.last_action IN ('kick_failed', 'ban_failed')
          THEN discord_no_role_tracking.last_action
        ELSE 'watch'
      END,
      last_action_at = CASE
        WHEN discord_no_role_tracking.last_action IN ('kick_failed', 'ban_failed')
          THEN discord_no_role_tracking.last_action_at
        ELSE ${SQL_BEIJING_NOW}
      END,
      last_action_detail = CASE
        WHEN discord_no_role_tracking.last_action IN ('kick_failed', 'ban_failed')
          THEN discord_no_role_tracking.last_action_detail
        ELSE excluded.last_action_detail
      END,
      updated_at = ${SQL_BEIJING_NOW}
  `).bind(
    member.dcId,
    member.username,
    member.displayName,
    entryCount,
    joined,
    joined,
    toBeijingSql(deadline),
    `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\uFF0C\u5BBD\u9650\u81F3 ${toBeijingSql(deadline)}`
  ).run();
}
__name(upsertWatching, "upsertWatching");
async function markVerified(env, member) {
  await env.DB.prepare(`
    INSERT INTO discord_no_role_tracking (
      dc_id, username, display_name, entry_count, current_joined_at, counted_joined_at, grace_deadline_at,
      status, last_action, last_action_at, last_action_detail, created_at, updated_at
    ) VALUES (?, ?, ?, 1, ?, ?, '', 'verified', 'verified', ${SQL_BEIJING_NOW}, '\u5DF2\u83B7\u5F97 Lumi \u8EAB\u4EFD\u7EC4', ${SQL_BEIJING_NOW}, ${SQL_BEIJING_NOW})
    ON CONFLICT(dc_id) DO UPDATE SET
      username = excluded.username,
      display_name = excluded.display_name,
      current_joined_at = excluded.current_joined_at,
      status = 'verified',
      last_action = 'verified',
      last_action_at = ${SQL_BEIJING_NOW},
      last_action_detail = '\u5DF2\u83B7\u5F97 Lumi \u8EAB\u4EFD\u7EC4',
      updated_at = ${SQL_BEIJING_NOW}
  `).bind(
    member.dcId,
    member.username,
    member.displayName,
    member.joinedAt || "",
    member.joinedAt || ""
  ).run();
}
__name(markVerified, "markVerified");
async function syncNoRoleTrackingForMembers(env, members) {
  await ensureNoRoleTrackingTable(env);
  const trackingMap = await getNoRoleTrackingMap(env, members.map((m) => m.dcId));
  const now = /* @__PURE__ */ new Date();
  for (const member of members) {
    if (member.bot) continue;
    if (member.hasLumiRole) {
      await markVerified(env, member);
      const prev = trackingMap.get(member.dcId);
      trackingMap.set(member.dcId, {
        dc_id: member.dcId,
        username: member.username,
        display_name: member.displayName,
        entry_count: prev?.entry_count || 1,
        current_joined_at: member.joinedAt || "",
        counted_joined_at: member.joinedAt || "",
        grace_deadline_at: "",
        status: "verified",
        kick_count: prev?.kick_count || 0,
        last_action: "verified",
        last_action_at: "",
        last_action_detail: "\u5DF2\u83B7\u5F97 Lumi \u8EAB\u4EFD\u7EC4"
      });
      continue;
    }
    const existing = trackingMap.get(member.dcId);
    const { entryCount, isNewEntry } = resolveEntryCount(existing, member.joinedAt || "");
    const prePolicy = isJoinedBeforePolicyStart(member.joinedAt || "");
    const preserveDeadline = !prePolicy && !isNewEntry && existing && existing.status === "watching" && !!existing.grace_deadline_at && !isMidnightDeadline(existing.grace_deadline_at);
    const deadline = computeGraceDeadline(member.joinedAt || now.toISOString(), {
      now,
      existingDeadline: preserveDeadline ? existing.grace_deadline_at : void 0
    });
    await upsertWatching(env, member, entryCount, deadline);
    trackingMap.set(member.dcId, {
      dc_id: member.dcId,
      username: member.username,
      display_name: member.displayName,
      entry_count: entryCount,
      current_joined_at: member.joinedAt || "",
      counted_joined_at: member.joinedAt || "",
      grace_deadline_at: toBeijingSql(deadline),
      status: "watching",
      kick_count: existing?.kick_count || 0,
      last_action: existing?.last_action === "kick_failed" || existing?.last_action === "ban_failed" ? existing.last_action : "watch",
      last_action_at: existing?.last_action_at || "",
      last_action_detail: existing?.last_action_detail || ""
    });
  }
  return trackingMap;
}
__name(syncNoRoleTrackingForMembers, "syncNoRoleTrackingForMembers");
async function ensureNoRoleScanStateTable(env) {
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS discord_no_role_scan_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      after_id TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
}
__name(ensureNoRoleScanStateTable, "ensureNoRoleScanStateTable");
async function loadNoRoleScanAfter(env) {
  await ensureNoRoleScanStateTable(env);
  const row = await env.DB.prepare(
    `SELECT after_id FROM discord_no_role_scan_state WHERE id = 1`
  ).first();
  return (row?.after_id || "").trim();
}
__name(loadNoRoleScanAfter, "loadNoRoleScanAfter");
async function saveNoRoleScanAfter(env, afterId) {
  await ensureNoRoleScanStateTable(env);
  await env.DB.prepare(`
    INSERT INTO discord_no_role_scan_state (id, after_id, updated_at)
    VALUES (1, ?, ${SQL_BEIJING_NOW})
    ON CONFLICT(id) DO UPDATE SET
      after_id = excluded.after_id,
      updated_at = ${SQL_BEIJING_NOW}
  `).bind((afterId || "").trim()).run();
}
__name(saveNoRoleScanAfter, "saveNoRoleScanAfter");
async function markAction(env, dcId, status, action, detail, kickCountInc = 0) {
  await env.DB.prepare(`
    UPDATE discord_no_role_tracking SET
      status = ?,
      kick_count = kick_count + ?,
      last_action = ?,
      last_action_at = ${SQL_BEIJING_NOW},
      last_action_detail = ?,
      updated_at = ${SQL_BEIJING_NOW}
    WHERE dc_id = ?
  `).bind(status, kickCountInc, action, detail, dcId).run();
}
__name(markAction, "markAction");
async function recordManualNoRoleModeration(env, opts) {
  await ensureNoRoleTrackingTable(env);
  const dcId = String(opts.dcId || "").trim();
  if (!dcId) return;
  const username = String(opts.username || "").trim();
  const status = opts.kind === "ban" ? "banned" : "kicked";
  const action = opts.kind === "ban" ? "manual_ban" : "manual_kick";
  const detail = (opts.detail || (opts.kind === "ban" ? "\u7BA1\u7406\u5458\u624B\u52A8\u6C38\u5C01" : "\u7BA1\u7406\u5458\u624B\u52A8\u8E22\u51FA")).slice(0, 500);
  const kickInc = opts.kind === "kick" ? 1 : 0;
  const updated = await env.DB.prepare(`
    UPDATE discord_no_role_tracking SET
      username = CASE WHEN ? != '' THEN ? ELSE username END,
      status = ?,
      kick_count = kick_count + ?,
      last_action = ?,
      last_action_at = ${SQL_BEIJING_NOW},
      last_action_detail = ?,
      updated_at = ${SQL_BEIJING_NOW}
    WHERE dc_id = ?
  `).bind(username, username, status, kickInc, action, detail, dcId).run();
  if ((updated.meta.changes ?? 0) > 0) return;
  await env.DB.prepare(`
    INSERT INTO discord_no_role_tracking (
      dc_id, username, display_name, entry_count, current_joined_at, counted_joined_at, grace_deadline_at,
      status, kick_count, last_action, last_action_at, last_action_detail, created_at, updated_at
    ) VALUES (?, ?, ?, 1, '', '', '', ?, ?, ?, ${SQL_BEIJING_NOW}, ?, ${SQL_BEIJING_NOW}, ${SQL_BEIJING_NOW})
  `).bind(
    dcId,
    username,
    username,
    status,
    kickInc,
    action,
    detail
  ).run();
}
__name(recordManualNoRoleModeration, "recordManualNoRoleModeration");
async function markActionFailure(env, row, action, detail) {
  await env.DB.prepare(`
    UPDATE discord_no_role_tracking SET
      last_action = ?,
      last_action_at = ${SQL_BEIJING_NOW},
      last_action_detail = ?,
      updated_at = ${SQL_BEIJING_NOW}
    WHERE dc_id = ?
  `).bind(action, detail.slice(0, 500), row.dc_id).run();
  await writeAdminActionLog(env, {
    adminUsername: "system",
    action: action === "ban_failed" ? "policy_ban_failed" : "policy_kick_failed",
    targetUsername: row.username,
    targetDcId: row.dc_id,
    detail: detail.slice(0, 500)
  });
}
__name(markActionFailure, "markActionFailure");
async function deleteLinkedAccountsAfterNoRoleAction(env, opts) {
  const dcId = String(opts.dcId || "").trim();
  const handle = String(opts.discordUsername || "").trim().toLowerCase();
  if (!dcId && !handle) return { deleted: 0, usernames: [] };
  const clauses = [];
  const binds = [];
  if (dcId) {
    clauses.push("TRIM(COALESCE(dc_id, '')) = ?");
    binds.push(dcId);
  }
  if (handle) {
    clauses.push("lower(TRIM(COALESCE(discord_handle, ''))) = ?");
    binds.push(handle);
    clauses.push("lower(TRIM(COALESCE(dc_id, ''))) = ?");
    binds.push(handle);
  }
  const { results } = await env.DB.prepare(`
    SELECT id, username, skip_community_check
    FROM users
    WHERE role != 'admin' AND (${clauses.join(" OR ")})
  `).bind(...binds).all();
  const usernames = [];
  const seen = /* @__PURE__ */ new Set();
  for (const row of results || []) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    if (Number(row.skip_community_check) === 1) continue;
    const ok2 = await deleteUserAccount(env, row.id);
    if (!ok2) continue;
    usernames.push(row.username);
    await writeAdminActionLog(env, {
      adminUsername: "system",
      action: "purge_delete",
      targetUserId: row.id,
      targetUsername: row.username,
      targetDcId: dcId,
      detail: opts.detail || "\u5230\u671F\u65E0\u8EAB\u4EFD\u7EC4\uFF1A\u8E22\u51FA\u540E\u81EA\u52A8\u9500\u53F7"
    });
  }
  return { deleted: usernames.length, usernames };
}
__name(deleteLinkedAccountsAfterNoRoleAction, "deleteLinkedAccountsAfterNoRoleAction");
async function runNoRolePolicyBatch(env, options = {}) {
  await ensureNoRoleTrackingTable(env);
  const result2 = {
    scanned: 0,
    watching: 0,
    kicked: 0,
    banned: 0,
    verified: 0,
    skipped: 0,
    accountsDeleted: 0,
    errors: [],
    done: true,
    nextAfter: null
  };
  if (!isDiscordBotConfigured(env)) {
    result2.errors.push("\u672A\u914D\u7F6E Discord Bot");
    return result2;
  }
  const rolesRes = await fetchGuildRoles(env);
  if (!rolesRes.ok) {
    result2.errors.push(rolesRes.message);
    return result2;
  }
  const page = await fetchGuildMembersPage(env, {
    after: options.after || "",
    limit: Math.min(1e3, Math.max(1, options.limit || 100))
  });
  if (!page.ok) {
    result2.errors.push(page.message);
    return result2;
  }
  result2.nextAfter = page.data.nextAfter;
  result2.done = !page.data.nextAfter;
  const members = mapMembersToDto(page.data.members, rolesRes.data, env).filter((m) => !m.bot);
  result2.scanned = members.length;
  const trackingMap = await getNoRoleTrackingMap(env, members.map((m) => m.dcId));
  const now = /* @__PURE__ */ new Date();
  const dryRun = !!options.dryRun;
  let actions = 0;
  const maxActions = Math.min(30, Math.max(1, options.maxActions || 20));
  for (const member of members) {
    if (member.hasLumiRole) {
      if (!dryRun) await markVerified(env, member);
      result2.verified += 1;
      continue;
    }
    const existing = trackingMap.get(member.dcId);
    const { entryCount, isNewEntry } = resolveEntryCount(existing, member.joinedAt || "");
    const prePolicy = isJoinedBeforePolicyStart(member.joinedAt || "");
    const preserveDeadline = !prePolicy && !isNewEntry && existing && existing.status === "watching" && !!existing.grace_deadline_at && !isMidnightDeadline(existing.grace_deadline_at);
    const deadline = computeGraceDeadline(member.joinedAt || now.toISOString(), {
      now,
      existingDeadline: preserveDeadline ? existing.grace_deadline_at : void 0
    });
    if (!dryRun) {
      await upsertWatching(env, member, entryCount, deadline);
      trackingMap.set(member.dcId, {
        dc_id: member.dcId,
        username: member.username,
        display_name: member.displayName,
        entry_count: entryCount,
        current_joined_at: member.joinedAt || "",
        counted_joined_at: member.joinedAt || "",
        grace_deadline_at: toBeijingSql(deadline),
        status: "watching",
        kick_count: existing?.kick_count || 0,
        last_action: "watch",
        last_action_at: "",
        last_action_detail: ""
      });
    }
    result2.watching += 1;
    if (now.getTime() < deadline.getTime()) {
      result2.skipped += 1;
      continue;
    }
    if (actions >= maxActions) {
      result2.done = false;
      continue;
    }
    if (entryCount >= NO_ROLE_BAN_ENTRY_THRESHOLD) {
      if (!dryRun) {
        const ban = await banGuildMember(
          env,
          member.dcId,
          NO_ROLE_BAN_REASON,
          0
        );
        if (!ban.ok) {
          const hint = discordModerationErrorHint(ban.status, ban.message);
          const detail = `\u6C38\u5C01\u5931\u8D25 HTTP ${ban.status}: ${hint}`;
          result2.errors.push(`${member.username}: ${detail}`);
          await markActionFailure(env, { dc_id: member.dcId, username: member.username }, "ban_failed", detail);
          continue;
        }
        await markAction(
          env,
          member.dcId,
          "banned",
          "auto_ban",
          `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\uFF0C\u5BBD\u9650\u5DF2\u8FC7\uFF0C\u81EA\u52A8\u6C38\u5C01`,
          0
        );
        await writeAdminActionLog(env, {
          adminUsername: "system",
          action: "policy_auto_ban",
          targetUsername: member.username,
          targetDcId: member.dcId,
          detail: `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\u4ECD\u65E0\u8EAB\u4EFD\u7EC4\uFF0C\u81EA\u52A8\u6C38\u5C01`
        });
        const del = await deleteLinkedAccountsAfterNoRoleAction(env, {
          dcId: member.dcId,
          discordUsername: member.username,
          detail: "\u5230\u671F\u65E0\u8EAB\u4EFD\u7EC4\uFF1A\u6C38\u5C01\u540E\u81EA\u52A8\u9500\u53F7"
        });
        result2.accountsDeleted += del.deleted;
      }
      result2.banned += 1;
      actions += 1;
      continue;
    }
    if (!dryRun) {
      const kick = await kickGuildMember(
        env,
        member.dcId,
        NO_ROLE_KICK_REASON
      );
      if (!kick.ok) {
        const hint = discordModerationErrorHint(kick.status, kick.message);
        const detail = `\u8E22\u51FA\u5931\u8D25 HTTP ${kick.status}: ${hint}`;
        result2.errors.push(`${member.username}: ${detail}`);
        await markActionFailure(env, { dc_id: member.dcId, username: member.username }, "kick_failed", detail);
        continue;
      }
      await markAction(
        env,
        member.dcId,
        "kicked",
        "auto_kick",
        `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\uFF0C\u5BBD\u9650\u5DF2\u8FC7\uFF0C\u81EA\u52A8\u79FB\u51FA`,
        1
      );
      await writeAdminActionLog(env, {
        adminUsername: "system",
        action: "policy_auto_kick",
        targetUsername: member.username,
        targetDcId: member.dcId,
        detail: `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\u8D85\u8FC7 ${NO_ROLE_GRACE_HOURS} \u5C0F\u65F6\u65E0\u8EAB\u4EFD\u7EC4\uFF0C\u81EA\u52A8\u8E22\u51FA`
      });
      const del = await deleteLinkedAccountsAfterNoRoleAction(env, {
        dcId: member.dcId,
        discordUsername: member.username,
        detail: "\u5230\u671F\u672A\u83B7\u53D6\u8EAB\u4EFD\u7EC4\uFF1A\u8E22\u51FA\u540E\u81EA\u52A8\u9500\u53F7"
      });
      result2.accountsDeleted += del.deleted;
    }
    result2.kicked += 1;
    actions += 1;
  }
  return result2;
}
__name(runNoRolePolicyBatch, "runNoRolePolicyBatch");
async function enforceExpiredWatching(env, options = {}) {
  await ensureNoRoleTrackingTable(env);
  const result2 = {
    scanned: 0,
    watching: 0,
    kicked: 0,
    banned: 0,
    verified: 0,
    skipped: 0,
    accountsDeleted: 0,
    errors: [],
    done: true,
    nextAfter: null
  };
  if (!isDiscordBotConfigured(env)) {
    result2.errors.push("\u672A\u914D\u7F6E Discord Bot");
    return result2;
  }
  try {
    await applyPrePolicyCutoffDeadlines(env);
  } catch {
  }
  try {
    await env.DB.prepare(`
      UPDATE discord_no_role_tracking
      SET last_action = 'watch',
          last_action_detail = '\u5B50\u8BF7\u6C42\u8D85\u9650\u5DF2\u91CD\u7F6E\uFF0C\u7B49\u5F85\u91CD\u65B0\u79FB\u51FA',
          updated_at = ${SQL_BEIJING_NOW}
      WHERE status = 'watching'
        AND last_action IN ('kick_failed', 'ban_failed')
        AND last_action_detail LIKE '%Too many subrequests%'
    `).run();
  } catch {
  }
  const limit = Math.min(8, Math.max(1, options.limit || 8));
  const dryRun = !!options.dryRun;
  const { results } = await env.DB.prepare(`
    SELECT * FROM discord_no_role_tracking
    WHERE status = 'watching'
      AND grace_deadline_at != ''
      AND grace_deadline_at < datetime('now', '+8 hours')
    ORDER BY
      CASE WHEN last_action IN ('kick_failed', 'ban_failed') THEN 1 ELSE 0 END ASC,
      grace_deadline_at ASC,
      COALESCE(last_action_at, '') ASC
    LIMIT ?
  `).bind(limit).all();
  const rows = results || [];
  result2.scanned = rows.length;
  if (!rows.length) return result2;
  const isSubrequestLimit = /* @__PURE__ */ __name2((msg) => /too many subrequests/i.test(msg || ""), "isSubrequestLimit");
  for (const row of rows) {
    result2.watching += 1;
    const entryCount = Math.max(1, Number(row.entry_count || 1));
    const username = row.username || row.dc_id;
    if (dryRun) {
      if (entryCount >= NO_ROLE_BAN_ENTRY_THRESHOLD) result2.banned += 1;
      else result2.kicked += 1;
      continue;
    }
    if (entryCount >= NO_ROLE_BAN_ENTRY_THRESHOLD) {
      const ban = await banGuildMember(env, row.dc_id, NO_ROLE_BAN_REASON, 0);
      if (!ban.ok) {
        if (ban.status === 404) {
          await markAction(env, row.dc_id, "kicked", "auto_kick", "\u5BBD\u9650\u5DF2\u8FC7\uFF0C\u6210\u5458\u5DF2\u4E0D\u5728\u670D\u52A1\u5668\uFF08\u89C6\u4E3A\u5DF2\u79FB\u51FA\uFF09", 0);
          const del3 = await deleteLinkedAccountsAfterNoRoleAction(env, {
            dcId: row.dc_id,
            discordUsername: username,
            detail: "\u5230\u671F\u65E0\u8EAB\u4EFD\u7EC4\uFF1A\u5DF2\u4E0D\u5728\u670D\uFF0C\u81EA\u52A8\u9500\u53F7\u5173\u8054\u8D26\u53F7"
          });
          result2.accountsDeleted += del3.deleted;
          result2.kicked += 1;
          continue;
        }
        const hint = discordModerationErrorHint(ban.status, ban.message);
        const detail = `\u6C38\u5C01\u5931\u8D25 HTTP ${ban.status}: ${hint}`;
        result2.errors.push(`${username}: ${detail}`);
        if (isSubrequestLimit(ban.message)) {
          result2.done = false;
          break;
        }
        await markActionFailure(env, { dc_id: row.dc_id, username }, "ban_failed", detail);
        continue;
      }
      await markAction(env, row.dc_id, "banned", "auto_ban", `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\uFF0C\u5BBD\u9650\u5DF2\u8FC7\uFF0C\u81EA\u52A8\u6C38\u5C01`, 0);
      await writeAdminActionLog(env, {
        adminUsername: "system",
        action: "policy_auto_ban",
        targetUsername: username,
        targetDcId: row.dc_id,
        detail: `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\u4ECD\u65E0\u8EAB\u4EFD\u7EC4\uFF0C\u81EA\u52A8\u6C38\u5C01`
      });
      const del2 = await deleteLinkedAccountsAfterNoRoleAction(env, {
        dcId: row.dc_id,
        discordUsername: username,
        detail: "\u5230\u671F\u65E0\u8EAB\u4EFD\u7EC4\uFF1A\u6C38\u5C01\u540E\u81EA\u52A8\u9500\u53F7"
      });
      result2.accountsDeleted += del2.deleted;
      result2.banned += 1;
      continue;
    }
    const kick = await kickGuildMember(env, row.dc_id, NO_ROLE_KICK_REASON);
    if (!kick.ok) {
      if (kick.status === 404) {
        await markAction(env, row.dc_id, "kicked", "auto_kick", "\u5BBD\u9650\u5DF2\u8FC7\uFF0C\u6210\u5458\u5DF2\u4E0D\u5728\u670D\u52A1\u5668\uFF08\u89C6\u4E3A\u5DF2\u79FB\u51FA\uFF09", 0);
        const del2 = await deleteLinkedAccountsAfterNoRoleAction(env, {
          dcId: row.dc_id,
          discordUsername: username,
          detail: "\u5230\u671F\u65E0\u8EAB\u4EFD\u7EC4\uFF1A\u5DF2\u4E0D\u5728\u670D\uFF0C\u81EA\u52A8\u9500\u53F7\u5173\u8054\u8D26\u53F7"
        });
        result2.accountsDeleted += del2.deleted;
        result2.kicked += 1;
        continue;
      }
      const hint = discordModerationErrorHint(kick.status, kick.message);
      const detail = `\u8E22\u51FA\u5931\u8D25 HTTP ${kick.status}: ${hint}`;
      result2.errors.push(`${username}: ${detail}`);
      if (isSubrequestLimit(kick.message)) {
        result2.done = false;
        break;
      }
      await markActionFailure(env, { dc_id: row.dc_id, username }, "kick_failed", detail);
      continue;
    }
    await markAction(env, row.dc_id, "kicked", "auto_kick", `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\uFF0C\u5BBD\u9650\u5DF2\u8FC7\uFF0C\u81EA\u52A8\u79FB\u51FA`, 1);
    await writeAdminActionLog(env, {
      adminUsername: "system",
      action: "policy_auto_kick",
      targetUsername: username,
      targetDcId: row.dc_id,
      detail: `\u7B2C ${entryCount} \u6B21\u8FDB\u5165\u8D85\u8FC7 ${NO_ROLE_GRACE_HOURS} \u5C0F\u65F6\u65E0\u8EAB\u4EFD\u7EC4\uFF0C\u81EA\u52A8\u8E22\u51FA`
    });
    const del = await deleteLinkedAccountsAfterNoRoleAction(env, {
      dcId: row.dc_id,
      discordUsername: username,
      detail: "\u5230\u671F\u672A\u83B7\u53D6\u8EAB\u4EFD\u7EC4\uFF1A\u8E22\u51FA\u540E\u81EA\u52A8\u9500\u53F7"
    });
    result2.accountsDeleted += del.deleted;
    result2.kicked += 1;
  }
  result2.done = rows.length < limit;
  return result2;
}
__name(enforceExpiredWatching, "enforceExpiredWatching");
async function runNoRolePolicyScheduled(env) {
  await ensureNoRoleTrackingTable(env);
  const aggregate = {
    scanned: 0,
    watching: 0,
    kicked: 0,
    banned: 0,
    verified: 0,
    skipped: 0,
    accountsDeleted: 0,
    errors: [],
    done: true,
    nextAfter: null
  };
  try {
    await repairJoinedBasedGraceDeadlines(env);
  } catch (e) {
    aggregate.errors.push(`repair deadlines: ${e instanceof Error ? e.message : String(e)}`);
  }
  const expired = await enforceExpiredWatching(env, { limit: 8, dryRun: false });
  aggregate.scanned += expired.scanned;
  aggregate.watching += expired.watching;
  aggregate.kicked += expired.kicked;
  aggregate.banned += expired.banned;
  aggregate.verified += expired.verified;
  aggregate.skipped += expired.skipped;
  aggregate.accountsDeleted += expired.accountsDeleted;
  aggregate.errors.push(...expired.errors.slice(0, 15));
  let after = await loadNoRoleScanAfter(env);
  const kickBudget = Math.max(0, 20 - (expired.kicked + expired.banned));
  for (let i = 0; i < 8; i++) {
    const batch = await runNoRolePolicyBatch(env, {
      after,
      limit: 1e3,
      dryRun: false,
      maxActions: Math.max(5, Math.ceil(kickBudget / 5) || 5)
    });
    aggregate.scanned += batch.scanned;
    aggregate.watching += batch.watching;
    aggregate.kicked += batch.kicked;
    aggregate.banned += batch.banned;
    aggregate.verified += batch.verified;
    aggregate.skipped += batch.skipped;
    aggregate.accountsDeleted += batch.accountsDeleted;
    aggregate.errors.push(...batch.errors.slice(0, 10));
    aggregate.nextAfter = batch.nextAfter;
    aggregate.done = batch.done && expired.done;
    if (!batch.nextAfter) {
      await saveNoRoleScanAfter(env, "");
      break;
    }
    after = batch.nextAfter;
    await saveNoRoleScanAfter(env, after);
    if (batch.kicked + batch.banned >= 15) break;
  }
  console.log(JSON.stringify({
    tag: "no_role_policy_cron",
    ...aggregate,
    expiredFirst: {
      scanned: expired.scanned,
      kicked: expired.kicked,
      banned: expired.banned,
      accountsDeleted: expired.accountsDeleted,
      errors: expired.errors.slice(0, 5)
    }
  }));
  return aggregate;
}
__name(runNoRolePolicyScheduled, "runNoRolePolicyScheduled");
var NO_ROLE_GRACE_MS;
var NO_ROLE_GRACE_HOURS;
var NO_ROLE_BAN_ENTRY_THRESHOLD;
var NO_ROLE_KICK_REASON;
var NO_ROLE_BAN_REASON;
var NO_ROLE_GRACE_DAYS;
var NO_ROLE_POLICY_START_BEIJING;
var init_discordNoRolePolicy = __esm({
  "src/discordNoRolePolicy.ts"() {
    "use strict";
    init_utils();
    init_beijingTime();
    init_discordModeration();
    init_adminActionLog();
    NO_ROLE_GRACE_MS = 72 * 60 * 60 * 1e3;
    NO_ROLE_GRACE_HOURS = 72;
    NO_ROLE_BAN_ENTRY_THRESHOLD = 3;
    NO_ROLE_KICK_REASON = "\u5230\u671F\u672A\u83B7\u53D6\u8EAB\u4EFD\u7EC4";
    NO_ROLE_BAN_REASON = "\u5230\u671F\u672A\u83B7\u53D6\u8EAB\u4EFD\u7EC4\uFF08\u591A\u6B21\u8FDB\u5165\uFF0C\u6C38\u5C01\uFF09";
    NO_ROLE_GRACE_DAYS = 3;
    NO_ROLE_POLICY_START_BEIJING = "2026-09-08T00:00:00+08:00";
    __name2(ensureNoRoleTrackingTable, "ensureNoRoleTrackingTable");
    __name2(parseIso, "parseIso");
    __name2(toBeijingSql, "toBeijingSql");
    __name2(sameJoinSession, "sameJoinSession");
    __name2(isMidnightDeadline, "isMidnightDeadline");
    __name2(getPolicyStartDate, "getPolicyStartDate");
    __name2(isJoinedBeforePolicyStart, "isJoinedBeforePolicyStart");
    __name2(computeGraceDeadline, "computeGraceDeadline");
    __name2(repairJoinedBasedGraceDeadlines, "repairJoinedBasedGraceDeadlines");
    __name2(applyPrePolicyCutoffDeadlines, "applyPrePolicyCutoffDeadlines");
    __name2(resolveEntryCount, "resolveEntryCount");
    __name2(getNoRoleTrackingMap, "getNoRoleTrackingMap");
    __name2(upsertWatching, "upsertWatching");
    __name2(markVerified, "markVerified");
    __name2(syncNoRoleTrackingForMembers, "syncNoRoleTrackingForMembers");
    __name2(ensureNoRoleScanStateTable, "ensureNoRoleScanStateTable");
    __name2(loadNoRoleScanAfter, "loadNoRoleScanAfter");
    __name2(saveNoRoleScanAfter, "saveNoRoleScanAfter");
    __name2(markAction, "markAction");
    __name2(recordManualNoRoleModeration, "recordManualNoRoleModeration");
    __name2(markActionFailure, "markActionFailure");
    __name2(deleteLinkedAccountsAfterNoRoleAction, "deleteLinkedAccountsAfterNoRoleAction");
    __name2(runNoRolePolicyBatch, "runNoRolePolicyBatch");
    __name2(enforceExpiredWatching, "enforceExpiredWatching");
    __name2(runNoRolePolicyScheduled, "runNoRolePolicyScheduled");
  }
});
function formatBeijingStorage(d) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).formatToParts(d);
  const get = /* @__PURE__ */ __name2((type) => parts.find((p) => p.type === type)?.value ?? "00", "get");
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}:${get("second")}`;
}
__name(formatBeijingStorage, "formatBeijingStorage");
function computeActivationCodeExpiresAt(c) {
  if (c.status === "bound" || c.bound_at && String(c.bound_at).trim()) return "";
  const claimedAt = parseBeijingDateTime(c.claimed_at);
  if (!claimedAt) return "";
  return formatBeijingStorage(new Date(claimedAt.getTime() + ACTIVATION_CODE_USE_HOURS * 60 * 60 * 1e3));
}
__name(computeActivationCodeExpiresAt, "computeActivationCodeExpiresAt");
function isActivationCodePastExpiry(c, now = Date.now()) {
  const expiresAt = computeActivationCodeExpiresAt(c);
  if (!expiresAt) return false;
  const at = parseBeijingDateTime(expiresAt);
  if (!at) return false;
  return now > at.getTime();
}
__name(isActivationCodePastExpiry, "isActivationCodePastExpiry");
function reportTypeLabel(type) {
  if (type === "commercial") return "\u5546\u4E1A\u5316";
  if (type === "both") return "\u4E8C\u4F20\u53CA\u5546\u4E1A\u5316";
  return "\u4E8C\u4F20";
}
__name(reportTypeLabel, "reportTypeLabel");
function reportStatusLabel(status) {
  if (status === "reviewed") return "\u5DF2\u5904\u7406";
  if (status === "dismissed") return "\u5DF2\u9A73\u56DE";
  return "\u5F85\u5904\u7406";
}
__name(reportStatusLabel, "reportStatusLabel");
function parseEvidenceImages(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!IMAGE_DATA_RE.test(trimmed)) continue;
    if (trimmed.length > MAX_IMAGE_DATA_LEN) {
      throw new Error("\u5355\u5F20\u622A\u56FE\u8FC7\u5927\uFF0C\u8BF7\u538B\u7F29\u540E\u91CD\u8BD5");
    }
    out.push(trimmed);
  }
  return out;
}
__name(parseEvidenceImages, "parseEvidenceImages");
function reportAdminDto(row) {
  let evidenceImages = [];
  try {
    const parsed = JSON.parse(row.evidence_images || "[]");
    if (Array.isArray(parsed)) {
      evidenceImages = parsed.filter((x) => typeof x === "string" && IMAGE_DATA_RE.test(x));
    }
  } catch {
    evidenceImages = [];
  }
  return {
    objectId: String(row.id),
    reporterUsername: row.reporter_username,
    reportType: row.report_type,
    reportTypeLabel: reportTypeLabel(row.report_type),
    suspectQq: row.suspect_qq,
    suspectDcId: row.suspect_dc_id,
    suspectPlatformInfo: row.suspect_platform_info,
    description: row.description,
    evidenceImages,
    evidenceCount: evidenceImages.length,
    status: row.status,
    statusLabel: reportStatusLabel(row.status),
    adminNote: row.admin_note,
    createdAt: row.created_at
  };
}
__name(reportAdminDto, "reportAdminDto");
function validateReportPayload(body) {
  const reportType = (body.reportType || "reship").trim();
  if (!REPORT_TYPES.has(reportType)) throw new Error("\u8BF7\u9009\u62E9\u4E3E\u62A5\u7C7B\u578B");
  const suspectQq = (body.suspectQq || "").trim();
  const suspectDcId = (body.suspectDcId || "").trim();
  const suspectPlatformInfo = (body.suspectPlatformInfo || "").trim();
  if (!suspectQq && !suspectDcId && !suspectPlatformInfo) {
    throw new Error("\u8BF7\u81F3\u5C11\u586B\u5199\u88AB\u4E3E\u62A5\u4EBA\u7684 QQ\u3001Discord ID \u6216\u4EA4\u6613\u5E73\u53F0\u4FE1\u606F");
  }
  const description = (body.description || "").trim();
  if (description.length < 10) throw new Error("\u8BF7\u586B\u5199\u81F3\u5C11 10 \u5B57\u7684\u4E3E\u62A5\u8BF4\u660E");
  const evidenceImages = parseEvidenceImages(body.evidenceImages);
  return { reportType, suspectQq, suspectDcId, suspectPlatformInfo, description, evidenceImages };
}
__name(validateReportPayload, "validateReportPayload");
function validateReportStatusUpdate(body) {
  const status = (body.status || "").trim();
  if (!REPORT_STATUSES.has(status)) throw new Error("\u65E0\u6548\u7684\u5904\u7406\u72B6\u6001");
  return { status, adminNote: (body.adminNote || "").trim() };
}
__name(validateReportStatusUpdate, "validateReportStatusUpdate");
function json(data, status = 200, cors = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": cors,
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Key",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    }
  });
}
__name(json, "json");
function err(message, status = 400, cors = "*") {
  return json({ ok: false, error: message }, status, cors);
}
__name(err, "err");
function ok(data = {}, cors = "*") {
  return json({ ok: true, ...data }, 200, cors);
}
__name(ok, "ok");
function pickCors(env, request) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.CORS_ORIGINS || "*").split(",").map((s) => s.trim()).filter(Boolean);
  if (allowed.includes("*")) return "*";
  if (origin === "null" || !origin) return allowed[0] || "*";
  return allowed.includes(origin) ? origin : allowed[0] || "*";
}
__name(pickCors, "pickCors");
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(password, salt);
  return `pbkdf2:${b64(salt)}:${b64(new Uint8Array(key))}`;
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, stored) {
  const [algo, saltB64, hashB64] = stored.split(":");
  if (algo !== "pbkdf2" || !saltB64 || !hashB64) return false;
  const salt = ub64(saltB64);
  const expected = ub64(hashB64);
  const key = await deriveKey(password, salt);
  const actual = new Uint8Array(key);
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
  return diff === 0;
}
__name(verifyPassword, "verifyPassword");
async function deriveKey(password, salt) {
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 1e5, hash: "SHA-256" },
    baseKey,
    256
  );
}
__name(deriveKey, "deriveKey");
async function signToken(env, payload, days = 30) {
  const full = { ...payload, exp: Math.floor(Date.now() / 1e3) + days * 86400 };
  const body = b64url(enc.encode(JSON.stringify(full)));
  const sig = await hmac(env.JWT_SECRET, body);
  return `${body}.${sig}`;
}
__name(signToken, "signToken");
async function verifyToken(env, token) {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = await hmac(env.JWT_SECRET, body);
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(ub64url(body)));
    if (payload.exp < Math.floor(Date.now() / 1e3)) return null;
    return payload;
  } catch {
    return null;
  }
}
__name(verifyToken, "verifyToken");
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return b64url(new Uint8Array(sig));
}
__name(hmac, "hmac");
function generateCode(len = 16) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  let out = "";
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length];
  return out;
}
__name(generateCode, "generateCode");
function generateBatchId() {
  const t = Date.now().toString(36).toUpperCase();
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  let suffix = "";
  for (let i = 0; i < 3; i++) suffix += bytes[i].toString(16).padStart(2, "0").toUpperCase();
  return `B${t}${suffix}`;
}
__name(generateBatchId, "generateBatchId");
function parseStoredEvidenceImages(raw) {
  try {
    const parsed = JSON.parse(raw || "[]");
    return parseEvidenceImages(Array.isArray(parsed) ? parsed : []);
  } catch {
    return [];
  }
}
__name(parseStoredEvidenceImages, "parseStoredEvidenceImages");
async function validateMemberContactAvailable(env, qq, dcId, options) {
  const excludeUserId = options?.excludeUserId;
  const excludeSql = excludeUserId ? " AND id != ?" : "";
  const bind = /* @__PURE__ */ __name2((value) => excludeUserId ? [value, excludeUserId] : [value], "bind");
  if (qq) {
    const bannedQq = await env.DB.prepare(
      `SELECT id FROM users WHERE qq = ? AND ban_status = 'banned' AND role != 'admin'${excludeSql} LIMIT 1`
    ).bind(...bind(qq)).first();
    if (bannedQq) {
      return options?.forRegister ? "\u8F93\u5165\u7684 QQ \u53F7\u5DF2\u88AB\u5C01\u7981\u5904\u7406\uFF0C\u65E0\u6CD5\u6CE8\u518C" : "\u8F93\u5165\u7684 QQ \u53F7\u5DF2\u88AB\u5C01\u7981\u5904\u7406\uFF0C\u65E0\u6CD5\u4F7F\u7528";
    }
    const dupQq = await env.DB.prepare(
      `SELECT id FROM users WHERE qq = ? AND qq != '' AND role != 'admin'${excludeSql} LIMIT 1`
    ).bind(...bind(qq)).first();
    if (dupQq) {
      return options?.forRegister ? "\u8BE5 QQ \u53F7\u5DF2\u88AB\u5176\u4ED6\u8D26\u53F7\u6CE8\u518C" : "\u8BE5 QQ \u53F7\u5DF2\u88AB\u5176\u4ED6\u8D26\u53F7\u4F7F\u7528";
    }
  }
  if (dcId) {
    const bannedDc = await env.DB.prepare(
      `SELECT id FROM users WHERE dc_id = ? AND ban_status = 'banned' AND role != 'admin'${excludeSql} LIMIT 1`
    ).bind(...bind(dcId)).first();
    if (bannedDc) {
      return options?.forRegister ? "\u8F93\u5165\u7684 Discord ID \u5DF2\u88AB\u5C01\u7981\u5904\u7406\uFF0C\u65E0\u6CD5\u6CE8\u518C" : "\u8F93\u5165\u7684 Discord ID \u5DF2\u88AB\u5C01\u7981\u5904\u7406\uFF0C\u65E0\u6CD5\u4F7F\u7528";
    }
    const dupDc = await env.DB.prepare(
      `SELECT id FROM users WHERE dc_id = ? AND dc_id != '' AND role != 'admin'${excludeSql} LIMIT 1`
    ).bind(...bind(dcId)).first();
    if (dupDc) {
      return options?.forRegister ? "\u8BE5 Discord ID \u5DF2\u88AB\u5176\u4ED6\u8D26\u53F7\u6CE8\u518C" : "\u8BE5 Discord ID \u5DF2\u88AB\u5176\u4ED6\u8D26\u53F7\u4F7F\u7528";
    }
  }
  return null;
}
__name(validateMemberContactAvailable, "validateMemberContactAvailable");
function userLoginStatusFromRow(user) {
  return {
    username: user.username,
    auditStatus: user.audit_status,
    auditRejectReason: user.audit_reject_reason,
    auditInquiryImages: user.audit_status === "correction_required" ? parseStoredEvidenceImages(user.audit_inquiry_images) : [],
    correctionRequestedAt: user.audit_status === "correction_required" ? user.audit_correction_requested_at || "" : "",
    banStatus: user.ban_status,
    banReason: user.ban_reason,
    communityVerified: true,
    communityVerifyReason: "not_configured",
    communityVerifyMessage: ""
  };
}
__name(userLoginStatusFromRow, "userLoginStatusFromRow");
async function buildUserLoginStatus(env, user) {
  const { verifyCommunityRole: verifyCommunityRole2 } = await Promise.resolve().then(() => (init_communityRole(), communityRole_exports));
  const base = userLoginStatusFromRow(user);
  const community = await verifyCommunityRole2(env, {
    dcId: user.dc_id,
    discordHandle: user.discord_handle,
    discordDisplayName: user.discord_display_name,
    role: user.role,
    skipCommunityCheck: user.skip_community_check
  });
  return {
    ...base,
    communityVerified: community.communityVerified,
    communityVerifyReason: community.communityVerifyReason,
    communityVerifyMessage: community.communityVerifyMessage
  };
}
__name(buildUserLoginStatus, "buildUserLoginStatus");
function userDto(u, options) {
  const inquiryImages = u.audit_status === "correction_required" ? parseStoredEvidenceImages(u.audit_inquiry_images) : [];
  return {
    objectId: String(u.id),
    username: u.username,
    qq: u.qq,
    dcId: u.dc_id,
    discordHandle: (u.discord_handle || "").trim(),
    discordDisplayName: (u.discord_display_name || "").trim(),
    activationKey: u.activation_key,
    publicIp: u.public_ip,
    deviceId: u.device_id,
    deviceType: u.device_type,
    auditStatus: u.audit_status,
    auditRejectReason: u.audit_reject_reason,
    ...options?.includeInquiryImages ? { auditInquiryImages: inquiryImages } : {},
    auditInquiryCount: inquiryImages.length,
    correctionRequestedAt: u.audit_status === "correction_required" ? u.audit_correction_requested_at || "" : "",
    banStatus: u.ban_status,
    banReason: u.ban_reason,
    createdAt: u.created_at
  };
}
__name(userDto, "userDto");
async function buildUserProfileDto(env, user, options) {
  const { verifyCommunityRole: verifyCommunityRole2 } = await Promise.resolve().then(() => (init_communityRole(), communityRole_exports));
  const community = await verifyCommunityRole2(env, {
    dcId: user.dc_id,
    discordHandle: user.discord_handle,
    discordDisplayName: user.discord_display_name,
    role: user.role,
    skipCommunityCheck: user.skip_community_check
  });
  return {
    ...userDto(user, options),
    communityVerified: community.communityVerified,
    communityVerifyReason: community.communityVerifyReason,
    communityVerifyMessage: community.communityVerifyMessage
  };
}
__name(buildUserProfileDto, "buildUserProfileDto");
function adminUserDto(u) {
  return {
    ...userDto(u),
    password: u.password_plain || "",
    skipCommunityCheck: Number(u.skip_community_check) === 1,
    ...userPresenceDto(u.lumi_last_seen_at ?? null, u.last_login_at ?? null)
  };
}
__name(adminUserDto, "adminUserDto");
function codeDisplayStatus(c) {
  if (c.status === "invalidated") return "invalidated";
  if (c.status === "bound") return "bound";
  if (c.status === "claimed") return "claimed";
  if (c.status === "unused" && (c.claimed_device_id || c.claimed_user_id)) return "claimed";
  return "unused";
}
__name(codeDisplayStatus, "codeDisplayStatus");
function resolveActivationCodeBoundDeviceId(c, slotDeviceId) {
  return (slotDeviceId || c.claimed_device_id || "").trim();
}
__name(resolveActivationCodeBoundDeviceId, "resolveActivationCodeBoundDeviceId");
function codeAdminDto(c, claimUser, slotDeviceId) {
  const displayStatus = codeDisplayStatus(c);
  const username = c.bound_username || claimUser?.username || "";
  const expiresAt = computeActivationCodeExpiresAt(c);
  const boundDeviceId = resolveActivationCodeBoundDeviceId(c, slotDeviceId);
  return {
    objectId: String(c.id),
    code: c.code,
    status: c.status,
    displayStatus,
    boundUsername: username,
    claimUsername: claimUser?.username || c.bound_username || "",
    claimQq: claimUser?.qq || "",
    claimDcId: claimUser?.dc_id || "",
    boundDeviceId,
    canUnbindDevice: !!boundDeviceId && c.status !== "invalidated",
    remark: c.remark || "",
    batchId: c.batch_id || "",
    createdAt: c.created_at,
    claimedAt: c.claimed_at || "",
    boundAt: c.bound_at || "",
    expiresAt,
    expiresExpired: isActivationCodePastExpiry(c)
  };
}
__name(codeAdminDto, "codeAdminDto");
async function deleteUserAccount(env, userId) {
  const user = await env.DB.prepare("SELECT id, role FROM users WHERE id = ?").bind(userId).first();
  if (!user || user.role === "admin") return false;
  const { releaseAllUserDeviceCodes: releaseAllUserDeviceCodes2 } = await Promise.resolve().then(() => (init_deviceCodes(), deviceCodes_exports));
  await releaseAllUserDeviceCodes2(env, userId);
  const { deleteUserIpHistory: deleteUserIpHistory2 } = await Promise.resolve().then(() => (init_ipHistory(), ipHistory_exports));
  await deleteUserIpHistory2(env, userId);
  const { deleteUserUnbanApplications: deleteUserUnbanApplications2 } = await Promise.resolve().then(() => (init_unbanApplications(), unbanApplications_exports));
  await deleteUserUnbanApplications2(env, userId);
  const res = await env.DB.prepare(`DELETE FROM users WHERE id = ? AND role != 'admin'`).bind(userId).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(deleteUserAccount, "deleteUserAccount");
function b64(bytes) {
  let s = "";
  bytes.forEach((b) => {
    s += String.fromCharCode(b);
  });
  return btoa(s);
}
__name(b64, "b64");
function ub64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
__name(ub64, "ub64");
function b64url(bytes) {
  return b64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64url, "b64url");
function ub64url(s) {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - s.length % 4);
  return ub64(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
}
__name(ub64url, "ub64url");
async function readJson(request) {
  return await request.json();
}
__name(readJson, "readJson");
async function authUser(env, request) {
  const header = request.headers.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  return verifyToken(env, token);
}
__name(authUser, "authUser");
async function requireUser(env, request, cors) {
  const user = await authUser(env, request);
  if (!user) return err("\u672A\u767B\u5F55", 401, cors);
  return user;
}
__name(requireUser, "requireUser");
async function requireAdmin(env, request, cors) {
  const user = await requireUser(env, request, cors);
  if (user instanceof Response) return user;
  if (user.role !== "admin") return err("\u65E0\u7BA1\u7406\u5458\u6743\u9650", 403, cors);
  return user;
}
__name(requireAdmin, "requireAdmin");
async function ensureAdmin(env) {
  try {
    await env.DB.prepare(`ALTER TABLE users ADD COLUMN audit_inquiry_images TEXT NOT NULL DEFAULT '[]'`).run();
  } catch {
  }
  try {
    await env.DB.prepare(`ALTER TABLE users ADD COLUMN audit_correction_requested_at TEXT NOT NULL DEFAULT ''`).run();
  } catch {
  }
  try {
    await env.DB.prepare(
      `ALTER TABLE users ADD COLUMN skip_community_check INTEGER NOT NULL DEFAULT 0`
    ).run();
  } catch {
  }
  try {
    const { ensureNoRoleTrackingTable: ensureNoRoleTrackingTable3 } = await Promise.resolve().then(() => (init_discordNoRolePolicy(), discordNoRolePolicy_exports));
    await ensureNoRoleTrackingTable3(env);
  } catch {
  }
  const name = env.ADMIN_USERNAME || "admin";
  try {
    const existing = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(name).first();
    if (existing) return;
    const hash = await hashPassword(env.ADMIN_PASSWORD || "changeme");
    await env.DB.prepare(
      `INSERT INTO users (username, password_hash, qq, dc_id, audit_status, ban_status, role)
       VALUES (?, ?, '', '', 'approved', 'normal', 'admin')`
    ).bind(name, hash).run();
  } catch (e) {
    console.error(JSON.stringify({
      tag: "ensure_admin_failed",
      error: e instanceof Error ? e.message : String(e)
    }));
  }
}
__name(ensureAdmin, "ensureAdmin");
var ACTIVATION_CODE_USE_HOURS;
var REPORT_TYPES;
var REPORT_STATUSES;
var IMAGE_DATA_RE;
var MAX_IMAGE_DATA_LEN;
var enc;
var init_utils = __esm({
  "src/utils.ts"() {
    "use strict";
    init_presence();
    init_presence();
    ACTIVATION_CODE_USE_HOURS = 48;
    __name2(formatBeijingStorage, "formatBeijingStorage");
    __name2(computeActivationCodeExpiresAt, "computeActivationCodeExpiresAt");
    __name2(isActivationCodePastExpiry, "isActivationCodePastExpiry");
    REPORT_TYPES = /* @__PURE__ */ new Set(["reship", "commercial", "both"]);
    REPORT_STATUSES = /* @__PURE__ */ new Set(["pending", "reviewed", "dismissed"]);
    IMAGE_DATA_RE = /^data:image\/(jpeg|png|webp);base64,/i;
    MAX_IMAGE_DATA_LEN = 14e5;
    __name2(reportTypeLabel, "reportTypeLabel");
    __name2(reportStatusLabel, "reportStatusLabel");
    __name2(parseEvidenceImages, "parseEvidenceImages");
    __name2(reportAdminDto, "reportAdminDto");
    __name2(validateReportPayload, "validateReportPayload");
    __name2(validateReportStatusUpdate, "validateReportStatusUpdate");
    enc = new TextEncoder();
    __name2(json, "json");
    __name2(err, "err");
    __name2(ok, "ok");
    __name2(pickCors, "pickCors");
    __name2(hashPassword, "hashPassword");
    __name2(verifyPassword, "verifyPassword");
    __name2(deriveKey, "deriveKey");
    __name2(signToken, "signToken");
    __name2(verifyToken, "verifyToken");
    __name2(hmac, "hmac");
    __name2(generateCode, "generateCode");
    __name2(generateBatchId, "generateBatchId");
    __name2(parseStoredEvidenceImages, "parseStoredEvidenceImages");
    __name2(validateMemberContactAvailable, "validateMemberContactAvailable");
    __name2(userLoginStatusFromRow, "userLoginStatusFromRow");
    __name2(buildUserLoginStatus, "buildUserLoginStatus");
    __name2(userDto, "userDto");
    __name2(buildUserProfileDto, "buildUserProfileDto");
    __name2(adminUserDto, "adminUserDto");
    __name2(codeDisplayStatus, "codeDisplayStatus");
    __name2(resolveActivationCodeBoundDeviceId, "resolveActivationCodeBoundDeviceId");
    __name2(codeAdminDto, "codeAdminDto");
    __name2(deleteUserAccount, "deleteUserAccount");
    __name2(b64, "b64");
    __name2(ub64, "ub64");
    __name2(b64url, "b64url");
    __name2(ub64url, "ub64url");
    __name2(readJson, "readJson");
    __name2(authUser, "authUser");
    __name2(requireUser, "requireUser");
    __name2(requireAdmin, "requireAdmin");
    __name2(ensureAdmin, "ensureAdmin");
  }
});
var duplicateDetect_exports = {};
__export(duplicateDetect_exports, {
  UnionFind: /* @__PURE__ */ __name(() => UnionFind, "UnionFind"),
  WEAK_DIGIT_RUNS: /* @__PURE__ */ __name(() => WEAK_DIGIT_RUNS, "WEAK_DIGIT_RUNS"),
  digitSequencesHighlySimilar: /* @__PURE__ */ __name(() => digitSequencesHighlySimilar, "digitSequencesHighlySimilar"),
  extractDigitRuns: /* @__PURE__ */ __name(() => extractDigitRuns, "extractDigitRuns"),
  findSuspectedBirthdates: /* @__PURE__ */ __name(() => findSuspectedBirthdates, "findSuspectedBirthdates"),
  levenshtein: /* @__PURE__ */ __name(() => levenshtein, "levenshtein"),
  normalizeUsernameCore: /* @__PURE__ */ __name(() => normalizeUsernameCore, "normalizeUsernameCore"),
  passwordsSimilar: /* @__PURE__ */ __name(() => passwordsSimilar, "passwordsSimilar"),
  userDigitCorpus: /* @__PURE__ */ __name(() => userDigitCorpus, "userDigitCorpus"),
  usernamesSimilar: /* @__PURE__ */ __name(() => usernamesSimilar, "usernamesSimilar")
});
function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  if (Math.abs(m - n) > 4) return Math.max(m, n);
  const prev = new Array(n + 1);
  const cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = cur[j];
  }
  return prev[n];
}
__name(levenshtein, "levenshtein");
function normalizeUsernameCore(raw) {
  return String(raw || "").trim().toLowerCase().replace(/^@+/, "").replace(/[\s._\-]+/g, "").replace(/^\d+/, "").replace(/\d+$/, "");
}
__name(normalizeUsernameCore, "normalizeUsernameCore");
function usernamesSimilar(a, b) {
  const x = String(a || "").trim().toLowerCase().replace(/^@+/, "");
  const y = String(b || "").trim().toLowerCase().replace(/^@+/, "");
  if (!x || !y || x === y) return false;
  const cx = normalizeUsernameCore(x);
  const cy = normalizeUsernameCore(y);
  if (cx.length >= 3 && cx === cy) return true;
  const stripTrail = /* @__PURE__ */ __name2((s) => s.replace(/[\d._\-]+$/g, ""), "stripTrail");
  const sx = stripTrail(x);
  const sy = stripTrail(y);
  if (sx.length >= 3 && sx === sy) return true;
  if (x.length >= 4 && y.length >= 4) {
    const d = levenshtein(x, y);
    const maxLen = Math.max(x.length, y.length);
    if (d > 0 && d <= 2 && d / maxLen <= 0.35) return true;
  }
  return false;
}
__name(usernamesSimilar, "usernamesSimilar");
function passwordsSimilar(a, b) {
  const x = String(a || "").trim();
  const y = String(b || "").trim();
  if (!x || !y || x === y) return false;
  const xl = x.toLowerCase();
  const yl = y.toLowerCase();
  if (xl === yl) return true;
  const stripTrail = /* @__PURE__ */ __name2((s) => s.replace(/\d+$/g, ""), "stripTrail");
  const sx = stripTrail(xl);
  const sy = stripTrail(yl);
  if (sx.length >= 4 && sx === sy) return true;
  if (Math.min(xl.length, yl.length) >= 6) {
    const d = levenshtein(xl, yl);
    if (d > 0 && d <= 2) return true;
  }
  return false;
}
__name(passwordsSimilar, "passwordsSimilar");
function extractDigitRuns(text, minLen = 5) {
  const matches = String(text || "").match(/\d+/g) || [];
  return [...new Set(matches.filter((m) => m.length >= minLen))];
}
__name(extractDigitRuns, "extractDigitRuns");
function digitSequencesHighlySimilar(a, b, minPrefix = 5) {
  const x = String(a || "").replace(/\D/g, "");
  const y = String(b || "").replace(/\D/g, "");
  if (!x || !y || x === y) return false;
  if (x.length < minPrefix || y.length < minPrefix) return false;
  if (Math.abs(x.length - y.length) > 1) return false;
  if (WEAK_DIGIT_RUNS.has(x) || WEAK_DIGIT_RUNS.has(y)) return false;
  let prefix = 0;
  const lim = Math.min(x.length, y.length);
  while (prefix < lim && x[prefix] === y[prefix]) prefix += 1;
  if (prefix < minPrefix) return false;
  const d = levenshtein(x, y);
  if (d >= 1 && d <= 2) return true;
  if (x.length >= 8 && y.length >= 8 && d === 3 && prefix >= minPrefix) return true;
  return false;
}
__name(digitSequencesHighlySimilar, "digitSequencesHighlySimilar");
function userDigitCorpus(parts) {
  return [parts.username, parts.password, parts.qq].map((s) => String(s || "").trim()).filter(Boolean).join(" ");
}
__name(userDigitCorpus, "userDigitCorpus");
function isValidYmd(year, month, day) {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
}
__name(isValidYmd, "isValidYmd");
function ageOn(year, month, day, now) {
  let age = now.getFullYear() - year;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (m < month || m === month && d < day) age -= 1;
  return age;
}
__name(ageOn, "ageOn");
function findSuspectedBirthdates(username, password, now = /* @__PURE__ */ new Date(), maxAgeExclusive = 18) {
  const hits = [];
  const scan = /* @__PURE__ */ __name2((text, source) => {
    const raw = String(text || "");
    const re = /(?:^|[^\d])((?:19|20)\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?=[^\d]|$)/g;
    let m;
    while (m = re.exec(raw)) {
      const year = Number(m[1]);
      const month = Number(m[2]);
      const day = Number(m[3]);
      if (!isValidYmd(year, month, day)) continue;
      const age = ageOn(year, month, day, now);
      if (age < 5 || age > 25) continue;
      if (age >= maxAgeExclusive) continue;
      const ymd = `${m[1]}${m[2]}${m[3]}`;
      if (hits.some((h) => h.ymd === ymd && h.source === source)) continue;
      hits.push({ ymd, year, month, day, age, source });
    }
  }, "scan");
  scan(username, "username");
  scan(password, "password");
  return hits;
}
__name(findSuspectedBirthdates, "findSuspectedBirthdates");
var UnionFind;
var WEAK_DIGIT_RUNS;
var init_duplicateDetect = __esm({
  "src/duplicateDetect.ts"() {
    "use strict";
    __name2(levenshtein, "levenshtein");
    __name2(normalizeUsernameCore, "normalizeUsernameCore");
    __name2(usernamesSimilar, "usernamesSimilar");
    __name2(passwordsSimilar, "passwordsSimilar");
    UnionFind = class {
      static {
        __name(this, "UnionFind");
      }
      static {
        __name2(this, "UnionFind");
      }
      parent;
      constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
      }
      find(i) {
        let p = this.parent[i];
        while (p !== this.parent[p]) p = this.parent[p];
        let cur = i;
        while (cur !== p) {
          const next = this.parent[cur];
          this.parent[cur] = p;
          cur = next;
        }
        return p;
      }
      union(a, b) {
        const ra = this.find(a);
        const rb = this.find(b);
        if (ra !== rb) this.parent[rb] = ra;
      }
    };
    __name2(extractDigitRuns, "extractDigitRuns");
    WEAK_DIGIT_RUNS = /* @__PURE__ */ new Set([
      "12345",
      "123456",
      "1234567",
      "12345678",
      "123456789",
      "123123",
      "112233",
      "11111",
      "111111",
      "1111111",
      "00000",
      "000000",
      "0000000",
      "666666",
      "888888",
      "654321",
      "5201314",
      "1314520"
    ]);
    __name2(digitSequencesHighlySimilar, "digitSequencesHighlySimilar");
    __name2(userDigitCorpus, "userDigitCorpus");
    __name2(isValidYmd, "isValidYmd");
    __name2(ageOn, "ageOn");
    __name2(findSuspectedBirthdates, "findSuspectedBirthdates");
  }
});
init_utils();
init_communityRole();
init_discordModeration();
init_discordNoRolePolicy();
init_deviceCodes();
init_ipHistory();
init_beijingTime();
var cacheTableReady = false;
function normalizePublicIp(ip) {
  const t = (ip || "").trim();
  if (!t || t === "unknown") return null;
  if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(t)) return null;
  return t;
}
__name(normalizePublicIp, "normalizePublicIp");
__name2(normalizePublicIp, "normalizePublicIp");
async function ensureIpGeoCacheTable(env) {
  if (cacheTableReady) return;
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS ip_geo_cache (
      ip TEXT PRIMARY KEY,
      location TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT ''
    )
  `).run();
  cacheTableReady = true;
}
__name(ensureIpGeoCacheTable, "ensureIpGeoCacheTable");
__name2(ensureIpGeoCacheTable, "ensureIpGeoCacheTable");
function formatGeoPayload(data) {
  const parts = [];
  const region = (data.regionName || "").trim();
  const city = (data.city || "").trim();
  if (region && region !== city) parts.push(region);
  if (city) parts.push(city);
  if (!parts.length && data.country) parts.push(data.country.trim());
  const loc = parts.join(" ").trim();
  const isp = (data.isp || "").trim();
  if (loc && isp) return `${loc} \xB7 ${isp}`;
  return loc || isp || "";
}
__name(formatGeoPayload, "formatGeoPayload");
__name2(formatGeoPayload, "formatGeoPayload");
async function fetchIpLocationFromApi(ip) {
  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?lang=zh-CN&fields=status,country,regionName,city,isp`,
      { signal: AbortSignal.timeout(4e3) }
    );
    if (!res.ok) return "";
    const data = await res.json();
    if (data.status !== "success") return "";
    return formatGeoPayload(data);
  } catch {
    return "";
  }
}
__name(fetchIpLocationFromApi, "fetchIpLocationFromApi");
__name2(fetchIpLocationFromApi, "fetchIpLocationFromApi");
async function lookupIpLocations(env, ips) {
  await ensureIpGeoCacheTable(env);
  const map = /* @__PURE__ */ new Map();
  const normalized = [...new Set(ips.map(normalizePublicIp).filter((ip) => !!ip))];
  if (!normalized.length) return map;
  for (const ip of normalized) {
    const row = await env.DB.prepare("SELECT location FROM ip_geo_cache WHERE ip = ?").bind(ip).first();
    if (row?.location) map.set(ip, row.location);
  }
  const missing = normalized.filter((ip) => !map.has(ip));
  const concurrency = 5;
  for (let i = 0; i < missing.length; i += concurrency) {
    const chunk = missing.slice(i, i + concurrency);
    await Promise.all(chunk.map(async (ip) => {
      const location = await fetchIpLocationFromApi(ip);
      const resolved = location || ip;
      map.set(ip, resolved);
      await env.DB.prepare(
        `INSERT INTO ip_geo_cache (ip, location, updated_at) VALUES (?, ?, ${SQL_BEIJING_NOW})
         ON CONFLICT(ip) DO UPDATE SET location = excluded.location, updated_at = excluded.updated_at`
      ).bind(ip, resolved).run();
    }));
  }
  return map;
}
__name(lookupIpLocations, "lookupIpLocations");
__name2(lookupIpLocations, "lookupIpLocations");
function resolvePublicIpLocation(publicIp, geoMap) {
  const normalized = normalizePublicIp(publicIp);
  if (!normalized) return "\u2014";
  return geoMap.get(normalized) || normalized;
}
__name(resolvePublicIpLocation, "resolvePublicIpLocation");
__name2(resolvePublicIpLocation, "resolvePublicIpLocation");
init_unbanApplications();
init_beijingTime();
init_presence();
var CORRECTION_DEADLINE_HOURS = 48;
var CORRECTION_DEADLINE_MS = CORRECTION_DEADLINE_HOURS * 60 * 60 * 1e3;
var AUTO_CORRECTION_BAN_REASON = "\u672A\u572848\u5C0F\u65F6\u5185\u5B8C\u6210\u4FE1\u606F\u66F4\u6B63\uFF0C\u8D26\u53F7\u5DF2\u81EA\u52A8\u5C01\u7981";
async function enforceCorrectionDeadline(env, userId) {
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  if (!user || user.role === "admin") return user;
  if (user.ban_status === "banned") return user;
  if (user.audit_status !== "correction_required") return user;
  let requestedAt = (user.audit_correction_requested_at || "").trim();
  if (!requestedAt) {
    await env.DB.prepare(
      `UPDATE users SET audit_correction_requested_at = ${SQL_BEIJING_NOW} WHERE id = ? AND audit_status = 'correction_required'`
    ).bind(userId).run();
    return env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  }
  const at = parseBeijingDateTime(requestedAt);
  if (!at) return user;
  if (Date.now() - at.getTime() < CORRECTION_DEADLINE_MS) return user;
  await env.DB.prepare(
    `UPDATE users SET ban_status = 'banned', ban_reason = ?, audit_correction_requested_at = '', audit_inquiry_images = '[]' WHERE id = ?`
  ).bind(AUTO_CORRECTION_BAN_REASON, userId).run();
  await clearLumiPresence(env, userId);
  return env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
}
__name(enforceCorrectionDeadline, "enforceCorrectionDeadline");
__name2(enforceCorrectionDeadline, "enforceCorrectionDeadline");
init_presence();
init_adminActionLog();
init_beijingTime();
init_presence();
init_beijingTime();
async function exchangeDiscordCode(env, code, redirectUri) {
  const clientId = env.DISCORD_CLIENT_ID?.trim();
  const clientSecret = env.DISCORD_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return { ok: false, error: "Discord OAuth \u672A\u914D\u7F6E\uFF08DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET\uFF09" };
  }
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri
  });
  const res = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    const raw = data.error_description || data.error || `Discord token \u4EA4\u6362\u5931\u8D25 (${res.status})`;
    const lower = raw.toLowerCase();
    const detail = data.error === "invalid_client" ? "Discord \u5BA2\u6237\u7AEF\u5BC6\u94A5\u65E0\u6548\uFF1A\u8BF7\u5728 Discord \u5F00\u53D1\u8005\u540E\u53F0\u91CD\u7F6E Client Secret\uFF0C\u5E76\u5728 Worker \u6267\u884C wrangler secret put DISCORD_CLIENT_SECRET \u540E\u91CD\u8BD5" : data.error === "invalid_grant" || lower.includes('invalid "code"') ? `Discord \u6388\u6743\u7801\u65E0\u6548\u6216\u5DF2\u8FC7\u671F\uFF08redirect_uri: ${redirectUri}\uFF09\u3002\u8BF7\u91CD\u65B0\u70B9\u51FB Discord \u767B\u5F55\uFF0C\u52FF\u5237\u65B0\u6388\u6743\u56DE\u8C03\u9875\uFF1B\u5E76\u786E\u8BA4 Discord \u540E\u53F0 Redirect URI \u4E0E\u6B64\u5B8C\u5168\u4E00\u81F4` : raw;
    return { ok: false, error: detail };
  }
  return { ok: true, accessToken: data.access_token };
}
__name(exchangeDiscordCode, "exchangeDiscordCode");
__name2(exchangeDiscordCode, "exchangeDiscordCode");
async function fetchDiscordUser(accessToken) {
  const res = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    return { ok: false, error: data.message || `Discord \u7528\u6237\u4FE1\u606F\u83B7\u53D6\u5931\u8D25 (${res.status})` };
  }
  return {
    ok: true,
    user: {
      id: String(data.id),
      username: String(data.username || ""),
      global_name: data.global_name ?? null
    }
  };
}
__name(fetchDiscordUser, "fetchDiscordUser");
__name2(fetchDiscordUser, "fetchDiscordUser");
async function resolveDiscordIdentity(env, code, redirectUri) {
  const token = await exchangeDiscordCode(env, code, redirectUri);
  if (!token.ok) return token;
  const profile = await fetchDiscordUser(token.accessToken);
  if (!profile.ok) return profile;
  const discordHandle = profile.user.username.trim();
  const discordDisplayName = profile.user.global_name?.trim() || discordHandle;
  return {
    ok: true,
    discordId: profile.user.id,
    discordHandle,
    discordDisplayName,
    discordUsername: discordDisplayName
  };
}
__name(resolveDiscordIdentity, "resolveDiscordIdentity");
__name2(resolveDiscordIdentity, "resolveDiscordIdentity");
init_ipHistory();
init_presence();
init_utils();
var REGISTER_TOKEN_TTL_SEC = 15 * 60;
var enc2 = new TextEncoder();
function b64url2(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64url2, "b64url2");
__name2(b64url2, "b64url");
function ub64url2(input) {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - input.length % 4);
  const b642 = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const binary = atob(b642);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}
__name(ub64url2, "ub64url2");
__name2(ub64url2, "ub64url");
async function hmac2(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc2.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc2.encode(data));
  return b64url2(new Uint8Array(sig));
}
__name(hmac2, "hmac2");
__name2(hmac2, "hmac");
async function signDiscordRegisterToken(env, data) {
  const payload = {
    purpose: "discord_register",
    discordId: data.discordId,
    discordUsername: data.discordUsername,
    discordHandle: data.discordHandle?.trim() || "",
    exp: Math.floor(Date.now() / 1e3) + REGISTER_TOKEN_TTL_SEC
  };
  const body = b64url2(enc2.encode(JSON.stringify(payload)));
  const sig = await hmac2(env.JWT_SECRET, body);
  return `${body}.${sig}`;
}
__name(signDiscordRegisterToken, "signDiscordRegisterToken");
__name2(signDiscordRegisterToken, "signDiscordRegisterToken");
async function verifyDiscordRegisterToken(env, token) {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = await hmac2(env.JWT_SECRET, body);
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(ub64url2(body)));
    if (payload.purpose !== "discord_register") return null;
    if (!payload.discordId?.trim()) return null;
    if (payload.exp < Math.floor(Date.now() / 1e3)) return null;
    return {
      discordId: payload.discordId.trim(),
      discordUsername: (payload.discordUsername || "").trim(),
      discordHandle: (payload.discordHandle || "").trim()
    };
  } catch {
    return null;
  }
}
__name(verifyDiscordRegisterToken, "verifyDiscordRegisterToken");
__name2(verifyDiscordRegisterToken, "verifyDiscordRegisterToken");
async function saveDiscordProfile(env, userId, profile) {
  const handle = profile.discordHandle?.trim() || "";
  const displayName = profile.discordDisplayName?.trim() || "";
  if (handle) {
    await env.DB.prepare("UPDATE users SET discord_handle = ? WHERE id = ?").bind(handle, userId).run();
  }
  if (displayName) {
    await env.DB.prepare("UPDATE users SET discord_display_name = ? WHERE id = ?").bind(displayName, userId).run();
  }
}
__name(saveDiscordProfile, "saveDiscordProfile");
__name2(saveDiscordProfile, "saveDiscordProfile");
async function issueLoginForUser(env, cors, activeUser, trace, discordProfile) {
  if (activeUser.ban_status === "banned" && trace.lumiEntry) {
    return err(
      "\u8D26\u53F7\u5DF2\u88AB\u5C01\u7981" + (activeUser.ban_reason ? "\uFF1A" + activeUser.ban_reason : ""),
      403,
      cors
    );
  }
  await saveDiscordProfile(env, activeUser.id, discordProfile || {});
  await recordUserIpChange(
    env,
    activeUser.id,
    trace.publicIp || "unknown",
    "login",
    trace.deviceId,
    trace.deviceType
  );
  if (activeUser.role !== "admin" && trace.lumiEntry) {
    await setLumiSession(env, activeUser.id, trace.deviceId);
  }
  await env.DB.prepare(
    `UPDATE users SET public_ip = ?, device_id = ?, device_type = ?, last_login_at = ${SQL_BEIJING_NOW} WHERE id = ?`
  ).bind(trace.publicIp || "unknown", trace.deviceId || "unknown", trace.deviceType || "unknown", activeUser.id).run();
  const token = await signToken(env, {
    sub: activeUser.id,
    username: activeUser.username,
    role: activeUser.role === "admin" ? "admin" : "user"
  });
  return ok({
    token,
    status: await buildUserLoginStatus(env, activeUser)
  }, cors);
}
__name(issueLoginForUser, "issueLoginForUser");
__name2(issueLoginForUser, "issueLoginForUser");
function discordIdentityDto(identity) {
  return {
    discordId: identity.discordId,
    discordHandle: identity.discordHandle,
    discordDisplayName: identity.discordDisplayName,
    discordUsername: identity.discordUsername
  };
}
__name(discordIdentityDto, "discordIdentityDto");
__name2(discordIdentityDto, "discordIdentityDto");
async function handleDiscordLoginRequest(request, env, cors) {
  const body = await readJson(request);
  const code = (body.code || "").trim();
  const redirectUri = (body.redirectUri || "").trim();
  const deviceId = (body.deviceId || "").trim();
  const lumiEntry = body.lumiEntry === true;
  if (!code || !redirectUri) return err("\u7F3A\u5C11 code \u6216 redirectUri", 400, cors);
  if (!deviceId) return err("\u65E0\u6CD5\u8BC6\u522B\u8BBE\u5907\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u91CD\u8BD5", 400, cors);
  const identity = await resolveDiscordIdentity(env, code, redirectUri);
  if (!identity.ok) return err(identity.error, 400, cors);
  const user = await env.DB.prepare(
    `SELECT * FROM users WHERE dc_id = ? AND role != 'admin' LIMIT 1`
  ).bind(identity.discordId).first();
  if (!user) {
    const registerToken = await signDiscordRegisterToken(env, {
      discordId: identity.discordId,
      discordUsername: identity.discordUsername,
      discordHandle: identity.discordHandle
    });
    return ok({
      needsRegister: true,
      registerToken,
      ...discordIdentityDto(identity)
    }, cors);
  }
  const activeUser = await enforceCorrectionDeadline(env, user.id);
  if (!activeUser) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
  return issueLoginForUser(env, cors, activeUser, {
    publicIp: (body.publicIp || "").trim(),
    deviceId,
    deviceType: body.deviceType || "unknown",
    lumiEntry
  }, {
    discordHandle: identity.discordHandle,
    discordDisplayName: identity.discordDisplayName
  });
}
__name(handleDiscordLoginRequest, "handleDiscordLoginRequest");
__name2(handleDiscordLoginRequest, "handleDiscordLoginRequest");
async function handleDiscordIdentifyRequest(request, env, cors) {
  const body = await readJson(request);
  const code = (body.code || "").trim();
  const redirectUri = (body.redirectUri || "").trim();
  if (!code || !redirectUri) return err("\u7F3A\u5C11 code \u6216 redirectUri", 400, cors);
  const identity = await resolveDiscordIdentity(env, code, redirectUri);
  if (!identity.ok) return err(identity.error, 400, cors);
  const data = discordIdentityDto(identity);
  if (body.forRegister) {
    data.registerToken = await signDiscordRegisterToken(env, {
      discordId: identity.discordId,
      discordUsername: identity.discordUsername,
      discordHandle: identity.discordHandle
    });
  }
  return ok(data, cors);
}
__name(handleDiscordIdentifyRequest, "handleDiscordIdentifyRequest");
__name2(handleDiscordIdentifyRequest, "handleDiscordIdentifyRequest");
async function handleDiscordRegisterRequest(request, env, cors) {
  const body = await readJson(request);
  const registerToken = (body.registerToken || "").trim();
  const username = (body.username || "").trim();
  const password = body.password || "";
  const qq = (body.qq || "").trim();
  const deviceId = (body.deviceId || "").trim();
  const publicIp = (body.publicIp || "").trim();
  const confirmReplace = body.confirmReplace === true;
  if (!registerToken) return err("Discord \u6388\u6743\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u6CE8\u518C", 400, cors);
  if (!username || !password) return err("\u8BF7\u586B\u5199\u8D26\u53F7\u4E0E\u5BC6\u7801", 400, cors);
  if (!deviceId) return err("\u65E0\u6CD5\u8BC6\u522B\u8BBE\u5907\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u91CD\u8BD5", 400, cors);
  if (password.length < 6) return err("\u5BC6\u7801\u81F3\u5C11 6 \u4F4D", 400, cors);
  const identity = await verifyDiscordRegisterToken(env, registerToken);
  if (!identity) return err("Discord \u6388\u6743\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u4F7F\u7528 Discord \u6CE8\u518C", 400, cors);
  const conflictMap = /* @__PURE__ */ new Map();
  const addConflict = /* @__PURE__ */ __name2((row, reason) => {
    if (row.role === "admin") return;
    const existing = conflictMap.get(row.id);
    if (existing) {
      if (!existing.matchReasons.includes(reason)) existing.matchReasons.push(reason);
      return;
    }
    conflictMap.set(row.id, {
      objectId: String(row.id),
      username: row.username,
      qq: row.qq || "",
      dcId: row.dc_id || "",
      matchReasons: [reason]
    });
  }, "addConflict");
  const byUsername = await env.DB.prepare(
    `SELECT id, username, qq, dc_id, discord_handle, role FROM users WHERE username = ? LIMIT 5`
  ).bind(username).all();
  for (const row of byUsername.results || []) addConflict(row, "\u8D26\u53F7\u540D\u76F8\u540C");
  if (qq) {
    const byQq = await env.DB.prepare(
      `SELECT id, username, qq, dc_id, discord_handle, role FROM users WHERE qq = ? AND qq != '' AND role != 'admin' LIMIT 20`
    ).bind(qq).all();
    for (const row of byQq.results || []) addConflict(row, "QQ \u76F8\u540C");
  }
  const byDcId = await env.DB.prepare(
    `SELECT id, username, qq, dc_id, discord_handle, role FROM users WHERE dc_id = ? AND dc_id != '' AND role != 'admin' LIMIT 20`
  ).bind(identity.discordId).all();
  for (const row of byDcId.results || []) addConflict(row, "Discord \u6570\u5B57 ID \u76F8\u540C");
  if (identity.discordHandle) {
    const handle = identity.discordHandle.trim();
    if (handle) {
      const byHandleField = await env.DB.prepare(
        `SELECT id, username, qq, dc_id, discord_handle, role FROM users
         WHERE role != 'admin' AND (
           discord_handle = ? OR dc_id = ? OR lower(dc_id) = lower(?)
         ) LIMIT 20`
      ).bind(handle, handle, handle).all();
      for (const row of byHandleField.results || []) addConflict(row, "Discord \u7528\u6237\u540D\u76F8\u540C");
    }
  }
  if (identity.discordUsername) {
    const uname = identity.discordUsername.trim();
    if (uname && uname !== identity.discordHandle) {
      const byDisplayAsDc = await env.DB.prepare(
        `SELECT id, username, qq, dc_id, discord_handle, role FROM users
         WHERE role != 'admin' AND (dc_id = ? OR lower(dc_id) = lower(?)) LIMIT 20`
      ).bind(uname, uname).all();
      for (const row of byDisplayAsDc.results || []) addConflict(row, "\u624B\u586B Discord \u4FE1\u606F\u76F8\u540C");
    }
  }
  const conflicts = [...conflictMap.values()];
  if (conflicts.length > 0 && !confirmReplace) {
    return ok({
      needsReplaceConfirm: true,
      conflicts,
      message: "\u68C0\u6D4B\u5230\u4E0E\u5DF2\u6709\u8D26\u53F7\u91CD\u590D\u7684\u4FE1\u606F\uFF08\u8D26\u53F7\u540D / QQ / Discord \u6570\u5B57 ID / \u7528\u6237\u540D\u7B49\uFF09\u3002\u82E5\u786E\u8BA4\u91CD\u65B0\u6CE8\u518C\uFF0C\u4E0B\u5217\u65E7\u767B\u5F55\u8D26\u53F7\u5C06\u88AB\u56DE\u6536\u4E14\u4E0D\u53EF\u518D\u7528\u3002\u672C\u6D4F\u89C8\u5668\u5185\u7684\u5C0F\u624B\u673A\u73A9\u6CD5\u6570\u636E\u4E0D\u4F1A\u4E22\u5931\uFF0C\u53EF\u7528\u65B0\u8D26\u53F7\u7EE7\u7EED\u4F7F\u7528\u3002"
    }, cors);
  }
  if (conflicts.length > 0 && confirmReplace) {
    for (const item of conflicts) {
      const removed = await deleteUserAccount(env, Number(item.objectId));
      if (!removed) {
        return err(`\u56DE\u6536\u65E7\u8D26\u53F7\u5931\u8D25\uFF08${item.username}\uFF09\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458`, 500, cors);
      }
    }
  }
  const contactError = await validateMemberContactAvailable(env, qq, identity.discordId, { forRegister: true });
  if (contactError) return err(contactError, 403, cors);
  const existsAfter = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
  if (existsAfter) return err("\u8D26\u53F7\u5DF2\u5B58\u5728", 400, cors);
  const hash = await hashPassword(password);
  const ins = await env.DB.prepare(
    `INSERT INTO users (
      username, password_hash, password_plain, qq, dc_id, discord_handle, discord_display_name,
      public_ip, device_id, device_type, activation_key, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})`
  ).bind(
    username,
    hash,
    password,
    qq,
    identity.discordId,
    identity.discordHandle,
    identity.discordUsername,
    publicIp || "unknown",
    deviceId,
    body.deviceType || "unknown",
    ""
  ).run();
  const userId = ins.meta.last_row_id;
  await recordUserIpChange(env, Number(userId), publicIp || "unknown", "register", deviceId, body.deviceType || "unknown");
  return ok({
    objectId: String(userId),
    username,
    auditStatus: "pending",
    recycledCount: conflicts.length
  }, cors);
}
__name(handleDiscordRegisterRequest, "handleDiscordRegisterRequest");
__name2(handleDiscordRegisterRequest, "handleDiscordRegisterRequest");
init_communityRole();
function parseJoinAnswer(raw) {
  const text = String(raw || "").trim();
  const dcIds = [];
  const seenId = /* @__PURE__ */ new Set();
  const idRe = /\b(\d{17,20})\b/g;
  let m;
  while (m = idRe.exec(text)) {
    const id = m[1];
    if (isDiscordSnowflakeId(id) && !seenId.has(id)) {
      seenId.add(id);
      dcIds.push(id);
    }
  }
  const cleaned = text.replace(idRe, " ").replace(/[，,；;|／/\\\n\r\t]+/g, " ").replace(/[@＃#]+/g, "").trim();
  const names = [];
  const seenName = /* @__PURE__ */ new Set();
  for (const part of cleaned.split(/\s+/)) {
    const name = part.trim().replace(/^@+/, "");
    if (!name || name.length < 2 || name.length > 32) continue;
    if (/^\d+$/.test(name)) continue;
    const key = name.toLowerCase();
    if (seenName.has(key)) continue;
    seenName.add(key);
    names.push(name);
  }
  return { dcIds, names };
}
__name(parseJoinAnswer, "parseJoinAnswer");
__name2(parseJoinAnswer, "parseJoinAnswer");
async function checkQqGroupJoinAnswer(env, options) {
  const allowedGroups = String(env.QQ_GROUP_IDS || "1084498477").split(/[,，\s]+/).map((x) => x.trim()).filter(Boolean);
  const groupId = String(options.groupId || "").trim();
  if (groupId && allowedGroups.length && !allowedGroups.includes(groupId)) {
    return {
      approve: false,
      reason: "\u975E\u76EE\u6807\u7FA4\uFF0C\u5FFD\u7565",
      matchedBy: null,
      matchedValue: "",
      communityVerifyReason: "wrong_group"
    };
  }
  const parsed = parseJoinAnswer(options.answer);
  if (!parsed.dcIds.length && !parsed.names.length) {
    return {
      approve: false,
      reason: "\u8BF7\u586B\u5199 Discord \u7528\u6237\u540D\u6216\u6570\u5B57 ID",
      matchedBy: null,
      matchedValue: "",
      communityVerifyReason: "empty_answer"
    };
  }
  for (const dcId of parsed.dcIds) {
    const r = await verifyCommunityRole(env, { dcId });
    if (r.communityVerified) {
      return {
        approve: true,
        reason: "",
        matchedBy: "dc_id",
        matchedValue: dcId,
        communityVerifyReason: r.communityVerifyReason
      };
    }
  }
  for (const name of parsed.names) {
    const r = await verifyCommunityRole(env, {
      discordHandle: name,
      discordDisplayName: name
    });
    if (r.communityVerified) {
      return {
        approve: true,
        reason: "",
        matchedBy: "username",
        matchedValue: name,
        communityVerifyReason: r.communityVerifyReason
      };
    }
  }
  const failProbe = parsed.dcIds[0] ? await verifyCommunityRole(env, { dcId: parsed.dcIds[0] }) : await verifyCommunityRole(env, {
    discordHandle: parsed.names[0],
    discordDisplayName: parsed.names[0]
  });
  const reasonMap = {
    not_in_guild: "\u672A\u627E\u5230\u8BE5 Discord \u6210\u5458\uFF0C\u6216\u4E0D\u5728 Lumi \u793E\u533A",
    missing_role: "\u5728\u793E\u533A\u5185\u4F46\u6CA1\u6709 Lumi \u8EAB\u4EFD\u7EC4",
    invalid_dc_id: "Discord \u7528\u6237\u540D\u4E0D\u552F\u4E00\u6216\u65E0\u6548",
    missing_dc_id: "\u8BF7\u586B\u5199 Discord \u7528\u6237\u540D\u6216\u6570\u5B57 ID",
    discord_unavailable: "Discord \u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5",
    bot_unauthorized: "\u6821\u9A8C\u670D\u52A1\u672A\u914D\u7F6E",
    bot_forbidden: "\u6821\u9A8C\u670D\u52A1\u6743\u9650\u4E0D\u8DB3",
    not_configured: "\u6821\u9A8C\u670D\u52A1\u672A\u914D\u7F6E"
  };
  return {
    approve: false,
    reason: reasonMap[failProbe.communityVerifyReason] || "\u6821\u9A8C\u672A\u901A\u8FC7",
    matchedBy: null,
    matchedValue: parsed.dcIds[0] || parsed.names[0] || "",
    communityVerifyReason: failProbe.communityVerifyReason
  };
}
__name(checkQqGroupJoinAnswer, "checkQqGroupJoinAnswer");
__name2(checkQqGroupJoinAnswer, "checkQqGroupJoinAnswer");
init_beijingTime();
var tableReady2 = false;
async function ensureDiscordMemberQqTable(env) {
  if (tableReady2) return;
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS discord_member_qq (
      dc_id TEXT PRIMARY KEY,
      qq TEXT NOT NULL DEFAULT '',
      updated_by TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
  tableReady2 = true;
}
__name(ensureDiscordMemberQqTable, "ensureDiscordMemberQqTable");
__name2(ensureDiscordMemberQqTable, "ensureDiscordMemberQqTable");
function normalizeQq(raw) {
  return String(raw || "").trim().replace(/\s+/g, "");
}
__name(normalizeQq, "normalizeQq");
__name2(normalizeQq, "normalizeQq");
function isValidQq(qq) {
  return /^\d{5,12}$/.test(qq);
}
__name(isValidQq, "isValidQq");
__name2(isValidQq, "isValidQq");
async function getDiscordMemberQqMap(env, dcIds) {
  const map = /* @__PURE__ */ new Map();
  await ensureDiscordMemberQqTable(env);
  const ids = [...new Set(dcIds.map((x) => String(x || "").trim()).filter(Boolean))];
  const chunkSize = 40;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const chunk = ids.slice(i, i + chunkSize);
    if (!chunk.length) continue;
    const placeholders = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(
      `SELECT dc_id, qq FROM discord_member_qq WHERE dc_id IN (${placeholders})`
    ).bind(...chunk).all();
    for (const row of results || []) {
      const qq = normalizeQq(row.qq);
      if (qq) map.set(String(row.dc_id).trim(), qq);
    }
  }
  return map;
}
__name(getDiscordMemberQqMap, "getDiscordMemberQqMap");
__name2(getDiscordMemberQqMap, "getDiscordMemberQqMap");
async function upsertDiscordMemberQq(env, dcId, qq, updatedBy) {
  await ensureDiscordMemberQqTable(env);
  const id = String(dcId || "").trim();
  const value = normalizeQq(qq);
  if (!id) return;
  if (!value) {
    await env.DB.prepare("DELETE FROM discord_member_qq WHERE dc_id = ?").bind(id).run();
    return;
  }
  await env.DB.prepare(`
    INSERT INTO discord_member_qq (dc_id, qq, updated_by, updated_at)
    VALUES (?, ?, ?, ${SQL_BEIJING_NOW})
    ON CONFLICT(dc_id) DO UPDATE SET
      qq = excluded.qq,
      updated_by = excluded.updated_by,
      updated_at = excluded.updated_at
  `).bind(id, value, String(updatedBy || "").trim().slice(0, 64)).run();
}
__name(upsertDiscordMemberQq, "upsertDiscordMemberQq");
__name2(upsertDiscordMemberQq, "upsertDiscordMemberQq");
init_beijingTime();
init_discordModeration();
init_communityRole();
var DISCORD_API3 = "https://discord.com/api/v10";
var EVENT_LABELS = {
  join: "\u52A0\u5165\u793E\u533A",
  leave: "\u9000\u51FA\u793E\u533A",
  role_grant: "\u9886\u53D6\u8EAB\u4EFD\u7EC4",
  role_remove: "\u79FB\u9664\u8EAB\u4EFD\u7EC4",
  kick: "\u88AB\u8E22\u51FA",
  ban: "\u88AB\u6C38\u5C01"
};
var tablesReady = false;
async function ensureDiscordMemberEventsTables(env) {
  if (tablesReady) return;
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS discord_member_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL DEFAULT '',
      dc_id TEXT NOT NULL DEFAULT '',
      username TEXT NOT NULL DEFAULT '',
      display_name TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      meta_json TEXT NOT NULL DEFAULT '',
      occurred_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours')),
      created_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS discord_member_snapshot (
      dc_id TEXT PRIMARY KEY,
      username TEXT NOT NULL DEFAULT '',
      display_name TEXT NOT NULL DEFAULT '',
      has_lumi_role INTEGER NOT NULL DEFAULT 0,
      joined_at TEXT NOT NULL DEFAULT '',
      last_seen_cycle TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS discord_member_sync_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      member_after TEXT NOT NULL DEFAULT '',
      cycle_id TEXT NOT NULL DEFAULT '',
      audit_after TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now', '+8 hours'))
    )
  `).run();
  try {
    await env.DB.prepare(
      "CREATE INDEX IF NOT EXISTS idx_discord_member_events_occurred ON discord_member_events(occurred_at)"
    ).run();
    await env.DB.prepare(
      "CREATE INDEX IF NOT EXISTS idx_discord_member_events_type ON discord_member_events(event_type)"
    ).run();
    await env.DB.prepare(
      "CREATE INDEX IF NOT EXISTS idx_discord_member_events_dc ON discord_member_events(dc_id)"
    ).run();
  } catch {
  }
  const state = await env.DB.prepare("SELECT id FROM discord_member_sync_state WHERE id = 1").first();
  if (!state) {
    await env.DB.prepare(
      `INSERT INTO discord_member_sync_state (id, member_after, cycle_id, audit_after, updated_at)
       VALUES (1, '', ?, '', ${SQL_BEIJING_NOW})`
    ).bind(`seed-${Date.now()}`).run();
  }
  tablesReady = true;
}
__name(ensureDiscordMemberEventsTables, "ensureDiscordMemberEventsTables");
__name2(ensureDiscordMemberEventsTables, "ensureDiscordMemberEventsTables");
function beijingNowSql() {
  return (/* @__PURE__ */ new Date()).toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" }).replace("T", " ");
}
__name(beijingNowSql, "beijingNowSql");
__name2(beijingNowSql, "beijingNowSql");
function snowflakeToBeijingSql(id) {
  try {
    const ms = Number((BigInt(id) >> 22n) + 1420070400000n);
    if (!Number.isFinite(ms)) return beijingNowSql();
    return new Date(ms).toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" }).replace("T", " ");
  } catch {
    return beijingNowSql();
  }
}
__name(snowflakeToBeijingSql, "snowflakeToBeijingSql");
__name2(snowflakeToBeijingSql, "snowflakeToBeijingSql");
async function writeMemberEvent(env, input) {
  try {
    await ensureDiscordMemberEventsTables(env);
    const dcId = String(input.dcId || "").trim();
    const eventType = String(input.eventType || "").trim();
    if (!dcId || !eventType) return;
    const occurredAt = (input.occurredAt || beijingNowSql()).slice(0, 32);
    const dup = await env.DB.prepare(`
      SELECT id FROM discord_member_events
      WHERE event_type = ? AND dc_id = ?
        AND (
          occurred_at = ?
          OR occurred_at >= datetime('now', '+8 hours', '-10 minutes')
        )
      ORDER BY id DESC LIMIT 1
    `).bind(eventType, dcId, occurredAt).first();
    if (dup) return;
    await env.DB.prepare(`
      INSERT INTO discord_member_events (
        event_type, dc_id, username, display_name, detail, source, meta_json, occurred_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})
    `).bind(
      eventType.slice(0, 32),
      dcId.slice(0, 64),
      String(input.username || "").trim().slice(0, 128),
      String(input.displayName || "").trim().slice(0, 128),
      String(input.detail || "").trim().slice(0, 500),
      String(input.source || "system").trim().slice(0, 64),
      input.meta ? JSON.stringify(input.meta).slice(0, 2e3) : "",
      occurredAt
    ).run();
  } catch (e) {
    console.error(JSON.stringify({
      tag: "member_event_write_failed",
      error: e instanceof Error ? e.message : String(e)
    }));
  }
}
__name(writeMemberEvent, "writeMemberEvent");
__name2(writeMemberEvent, "writeMemberEvent");
function memberEventDto(row) {
  let meta = null;
  if (row.meta_json) {
    try {
      meta = JSON.parse(row.meta_json);
    } catch {
      meta = null;
    }
  }
  return {
    id: row.id,
    eventType: row.event_type,
    eventLabel: EVENT_LABELS[row.event_type] || row.event_type,
    dcId: row.dc_id,
    username: row.username,
    displayName: row.display_name,
    detail: row.detail,
    source: row.source,
    meta,
    occurredAt: row.occurred_at,
    createdAt: row.created_at
  };
}
__name(memberEventDto, "memberEventDto");
__name2(memberEventDto, "memberEventDto");
async function listMemberEvents(env, options = {}) {
  await ensureDiscordMemberEventsTables(env);
  const page = Math.max(1, Number(options.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(options.pageSize) || 20));
  const keyword = (options.keyword || "").trim();
  const eventType = (options.eventType || "").trim();
  const whereParts = [];
  const binds = [];
  if (eventType) {
    if (eventType === "leave_all") {
      whereParts.push(`event_type IN ('leave','kick','ban')`);
    } else {
      whereParts.push("event_type = ?");
      binds.push(eventType);
    }
  }
  if (keyword) {
    whereParts.push("(username LIKE ? OR display_name LIKE ? OR dc_id LIKE ? OR detail LIKE ?)");
    const like = `%${keyword}%`;
    binds.push(like, like, like, like);
  }
  const where = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : "";
  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM discord_member_events ${where}`
  ).bind(...binds).first();
  const total = Number(countRow?.total || 0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const offset = (page - 1) * pageSize;
  const { results } = await env.DB.prepare(
    `SELECT * FROM discord_member_events ${where} ORDER BY occurred_at DESC, id DESC LIMIT ? OFFSET ?`
  ).bind(...binds, pageSize, offset).all();
  return {
    events: (results || []).map(memberEventDto),
    pagination: { page, pageSize, total, totalPages },
    eventTypes: Object.keys(EVENT_LABELS).map((value) => ({
      value,
      label: EVENT_LABELS[value]
    }))
  };
}
__name(listMemberEvents, "listMemberEvents");
__name2(listMemberEvents, "listMemberEvents");
async function discordBotFetch(env, path) {
  const token = env.DISCORD_BOT_TOKEN.trim().replace(/^Bot\s+/i, "");
  return fetch(`${DISCORD_API3}${path}`, {
    headers: {
      Authorization: `Bot ${token}`,
      "Content-Type": "application/json"
    }
  });
}
__name(discordBotFetch, "discordBotFetch");
__name2(discordBotFetch, "discordBotFetch");
async function syncAuditLogs(env) {
  const lumiRoleId = (env.DISCORD_VERIFIED_ROLE_ID || "").trim();
  const guildId = env.DISCORD_GUILD_ID.trim();
  let scanned = 0;
  let written = 0;
  for (const actionType of [25, 20, 22]) {
    const res = await discordBotFetch(
      env,
      `/guilds/${guildId}/audit-logs?limit=50&action_type=${actionType}`
    );
    if (!res.ok) continue;
    const data = await res.json();
    const users = new Map(
      (data.users || []).map((u) => [String(u.id || ""), u])
    );
    for (const entry of data.audit_log_entries || []) {
      scanned += 1;
      const targetId = String(entry.target_id || "").trim();
      if (!isDiscordSnowflakeId(targetId)) continue;
      const user = users.get(targetId);
      const username = (user?.username || "").trim();
      const displayName = (user?.global_name || "").trim() || username;
      const occurredAt = entry.id ? snowflakeToBeijingSql(entry.id) : beijingNowSql();
      const reason = (entry.reason || "").trim();
      if (entry.action_type === 20) {
        await writeMemberEvent(env, {
          eventType: "kick",
          dcId: targetId,
          username,
          displayName,
          detail: reason || "\u5BA1\u8BA1\u65E5\u5FD7\uFF1A\u88AB\u8E22\u51FA",
          source: "discord_audit",
          occurredAt,
          meta: { auditId: entry.id, actorId: entry.user_id }
        });
        written += 1;
        continue;
      }
      if (entry.action_type === 22) {
        await writeMemberEvent(env, {
          eventType: "ban",
          dcId: targetId,
          username,
          displayName,
          detail: reason || "\u5BA1\u8BA1\u65E5\u5FD7\uFF1A\u88AB\u6C38\u5C01",
          source: "discord_audit",
          occurredAt,
          meta: { auditId: entry.id, actorId: entry.user_id }
        });
        written += 1;
        continue;
      }
      if (entry.action_type === 25 && lumiRoleId) {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        for (const ch of changes) {
          const list = Array.isArray(ch.new_value) ? ch.new_value : [];
          const hit = list.some((r) => r && typeof r === "object" && String(r.id || "") === lumiRoleId);
          if (!hit) continue;
          if (ch.key === "$add") {
            await writeMemberEvent(env, {
              eventType: "role_grant",
              dcId: targetId,
              username,
              displayName,
              detail: "\u5BA1\u8BA1\u65E5\u5FD7\uFF1A\u83B7\u5F97 Lumi \u8EAB\u4EFD\u7EC4",
              source: "discord_audit",
              occurredAt,
              meta: { auditId: entry.id, actorId: entry.user_id }
            });
            written += 1;
          } else if (ch.key === "$remove") {
            await writeMemberEvent(env, {
              eventType: "role_remove",
              dcId: targetId,
              username,
              displayName,
              detail: "\u5BA1\u8BA1\u65E5\u5FD7\uFF1A\u5931\u53BB Lumi \u8EAB\u4EFD\u7EC4",
              source: "discord_audit",
              occurredAt,
              meta: { auditId: entry.id, actorId: entry.user_id }
            });
            written += 1;
          }
        }
      }
    }
  }
  return { scanned, written };
}
__name(syncAuditLogs, "syncAuditLogs");
__name2(syncAuditLogs, "syncAuditLogs");
async function syncMemberSnapshotBatch(env) {
  await ensureDiscordMemberEventsTables(env);
  const state = await env.DB.prepare(
    "SELECT member_after, cycle_id FROM discord_member_sync_state WHERE id = 1"
  ).first();
  let after = (state?.member_after || "").trim();
  let cycleId = (state?.cycle_id || "").trim() || `seed-${Date.now()}`;
  const seeding = cycleId.startsWith("seed-");
  const page = await fetchGuildMembersPage(env, { after, limit: 100 });
  if (!page.ok) {
    return { scanned: 0, joins: 0, grants: 0, removes: 0, leaves: 0, doneCycle: false };
  }
  let joins = 0;
  let grants = 0;
  let removes = 0;
  let leaves = 0;
  const lumiRoleId = (env.DISCORD_VERIFIED_ROLE_ID || "").trim();
  for (const raw of page.data.members) {
    const user = raw.user;
    const dcId = (user?.id || "").trim();
    if (!dcId || user?.bot) continue;
    const username = (user?.username || "").trim();
    const displayName = (user?.global_name || "").trim() || (raw.nick || "").trim() || username;
    const roleIds = Array.isArray(raw.roles) ? raw.roles : [];
    const hasLumi = !!(lumiRoleId && roleIds.includes(lumiRoleId));
    const joinedAt = (raw.joined_at || "").trim();
    const prev = await env.DB.prepare(
      "SELECT has_lumi_role, last_seen_cycle FROM discord_member_snapshot WHERE dc_id = ?"
    ).bind(dcId).first();
    if (!prev) {
      if (!seeding) {
        await writeMemberEvent(env, {
          eventType: "join",
          dcId,
          username,
          displayName,
          detail: joinedAt ? `\u52A0\u5165\u65F6\u95F4 ${joinedAt}` : "\u9996\u6B21\u51FA\u73B0\u5728\u6210\u5458\u5217\u8868",
          source: "member_sync",
          occurredAt: joinedAt ? new Date(joinedAt).toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" }).replace("T", " ") : beijingNowSql()
        });
        joins += 1;
        if (hasLumi) {
          await writeMemberEvent(env, {
            eventType: "role_grant",
            dcId,
            username,
            displayName,
            detail: "\u540C\u6B65\u53D1\u73B0\u5DF2\u6301\u6709 Lumi \u8EAB\u4EFD\u7EC4",
            source: "member_sync"
          });
          grants += 1;
        }
      }
    } else if (!seeding) {
      const prevHas = !!prev.has_lumi_role;
      if (!prevHas && hasLumi) {
        await writeMemberEvent(env, {
          eventType: "role_grant",
          dcId,
          username,
          displayName,
          detail: "\u540C\u6B65\u53D1\u73B0\u65B0\u83B7\u5F97 Lumi \u8EAB\u4EFD\u7EC4",
          source: "member_sync"
        });
        grants += 1;
      } else if (prevHas && !hasLumi) {
        await writeMemberEvent(env, {
          eventType: "role_remove",
          dcId,
          username,
          displayName,
          detail: "\u540C\u6B65\u53D1\u73B0\u5931\u53BB Lumi \u8EAB\u4EFD\u7EC4",
          source: "member_sync"
        });
        removes += 1;
      }
    }
    await env.DB.prepare(`
      INSERT INTO discord_member_snapshot (
        dc_id, username, display_name, has_lumi_role, joined_at, last_seen_cycle, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})
      ON CONFLICT(dc_id) DO UPDATE SET
        username = excluded.username,
        display_name = excluded.display_name,
        has_lumi_role = excluded.has_lumi_role,
        joined_at = excluded.joined_at,
        last_seen_cycle = excluded.last_seen_cycle,
        updated_at = excluded.updated_at
    `).bind(dcId, username, displayName, hasLumi ? 1 : 0, joinedAt, cycleId).run();
  }
  const nextAfter = page.data.nextAfter;
  const doneCycle = !nextAfter;
  if (doneCycle) {
    if (!seeding) {
      const { results } = await env.DB.prepare(
        `SELECT dc_id, username, display_name FROM discord_member_snapshot
         WHERE last_seen_cycle != ? LIMIT 200`
      ).bind(cycleId).all();
      for (const row of results || []) {
        await writeMemberEvent(env, {
          eventType: "leave",
          dcId: row.dc_id,
          username: row.username,
          displayName: row.display_name,
          detail: "\u6210\u5458\u5217\u8868\u540C\u6B65\uFF1A\u5DF2\u4E0D\u5728\u670D\u52A1\u5668",
          source: "member_sync"
        });
        await env.DB.prepare("DELETE FROM discord_member_snapshot WHERE dc_id = ?").bind(row.dc_id).run();
        leaves += 1;
      }
    }
    cycleId = `cycle-${Date.now()}`;
    after = "";
  } else {
    after = nextAfter || "";
  }
  await env.DB.prepare(`
    UPDATE discord_member_sync_state
    SET member_after = ?, cycle_id = ?, updated_at = ${SQL_BEIJING_NOW}
    WHERE id = 1
  `).bind(after, cycleId).run();
  return {
    scanned: page.data.members.length,
    joins,
    grants,
    removes,
    leaves,
    doneCycle
  };
}
__name(syncMemberSnapshotBatch, "syncMemberSnapshotBatch");
__name2(syncMemberSnapshotBatch, "syncMemberSnapshotBatch");
async function syncDiscordMemberEvents(env, options = {}) {
  if (!isDiscordBotConfigured(env)) {
    return { ok: false, message: "\u672A\u914D\u7F6E Discord Bot" };
  }
  await ensureDiscordMemberEventsTables(env);
  const audit = await syncAuditLogs(env);
  const batches = Math.min(5, Math.max(1, options.memberBatches || 3));
  const memberResults = [];
  for (let i = 0; i < batches; i++) {
    const r = await syncMemberSnapshotBatch(env);
    memberResults.push(r);
    if (r.doneCycle) break;
  }
  return {
    ok: true,
    message: "\u540C\u6B65\u5B8C\u6210",
    audit,
    members: memberResults
  };
}
__name(syncDiscordMemberEvents, "syncDiscordMemberEvents");
__name2(syncDiscordMemberEvents, "syncDiscordMemberEvents");
async function runDiscordMemberEventsScheduled(env) {
  try {
    const r = await syncDiscordMemberEvents(env, { memberBatches: 3 });
    console.log(JSON.stringify({ tag: "discord_member_events_cron", ...r }));
  } catch (e) {
    console.error(JSON.stringify({
      tag: "discord_member_events_cron_failed",
      error: e instanceof Error ? e.message : String(e)
    }));
  }
}
__name(runDiscordMemberEventsScheduled, "runDiscordMemberEventsScheduled");
__name2(runDiscordMemberEventsScheduled, "runDiscordMemberEventsScheduled");
async function handleRequest(request, env) {
  const cors = pickCors(env, request);
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": cors,
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Key",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
      }
    });
  }
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/api/health") return ok({ status: "ok" }, cors);
  try {
    await ensureAdmin(env);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return err(`\u521D\u59CB\u5316\u5931\u8D25: ${msg}`.slice(0, 200), 500, cors);
  }
  try {
    let isValidCheckinDeviceId = function(raw) {
      const id = String(raw || "").trim();
      if (!id || id.length < 8 || id.length > 128) return false;
      return /^mach_[a-zA-Z0-9]+$/.test(id) || /^[a-zA-Z0-9_-]{8,128}$/.test(id);
    }, normalizeCheckinDailyRounds = function(raw, streakHint) {
      if (!Array.isArray(raw)) return [];
      const out = [];
      for (const item of raw) {
        if (!item || typeof item !== "object") continue;
        const dayKey = typeof item.dayKey === "string" ? item.dayKey.trim() : "";
        const rounds = Number(item.rounds);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue;
        out.push({ dayKey, rounds: Number.isFinite(rounds) ? Math.max(0, Math.floor(rounds)) : 0 });
        if (out.length >= Math.max(7, Number(streakHint) || 0, 14)) break;
      }
      return out;
    };
    __name(isValidCheckinDeviceId, "isValidCheckinDeviceId");
    __name(normalizeCheckinDailyRounds, "normalizeCheckinDailyRounds");
    if (path === "/api/health/community-role" && request.method === "GET") {
      const diag = await diagnoseCommunityRoleBot(env);
      return ok({
        status: diag.guildOk ? "ok" : "error",
        ...diag,
        guildIdConfigured: !!env.DISCORD_GUILD_ID?.trim(),
        roleIdConfigured: !!env.DISCORD_VERIFIED_ROLE_ID?.trim(),
        botTokenConfigured: !!env.DISCORD_BOT_TOKEN?.trim()
      }, cors);
    }
    if (path === "/api/qq-bot/group-join-check" && request.method === "POST") {
      const secret = (env.QQ_BOT_SECRET || "").trim();
      if (!secret) return err("\u672A\u914D\u7F6E QQ_BOT_SECRET", 503, cors);
      const headerSecret = (request.headers.get("X-QQ-Bot-Secret") || "").trim();
      if (!headerSecret || headerSecret !== secret) return err("\u5BC6\u94A5\u65E0\u6548", 401, cors);
      const body = await readJson(request);
      const answer = String(body.answer || body.comment || "").trim();
      const result2 = await checkQqGroupJoinAnswer(env, {
        answer,
        groupId: body.groupId != null ? String(body.groupId) : ""
      });
      return ok({
        approve: result2.approve,
        reason: result2.reason,
        matchedBy: result2.matchedBy,
        matchedValue: result2.matchedValue,
        communityVerifyReason: result2.communityVerifyReason,
        groupId: body.groupId != null ? String(body.groupId) : "",
        userId: body.userId != null ? String(body.userId) : ""
      }, cors);
    }
    if (path === "/api/codes/claim" || path.startsWith("/api/device-codes") || path === "/api/auth/device-activation-check" || path.startsWith("/api/admin/codes") || path.startsWith("/api/admin/device-code-applications")) {
      return err("\u6FC0\u6D3B\u7801\u529F\u80FD\u5DF2\u4E0B\u7EBF", 404, cors);
    }
    if (path === "/api/auth/register" && request.method === "POST") {
      const body = await readJson(request);
      const username = body.username?.trim();
      const password = body.password || "";
      const qq = body.qq?.trim();
      const dcId = body.dcId?.trim();
      const deviceId = body.deviceId?.trim();
      const publicIp = (body.publicIp || "").trim();
      if (!username || !password || !qq || !dcId) return err("\u8BF7\u586B\u5199\u5B8C\u6574\u6CE8\u518C\u4FE1\u606F", 400, cors);
      if (!deviceId) return err("\u65E0\u6CD5\u8BC6\u522B\u8BBE\u5907\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u91CD\u8BD5", 400, cors);
      if (password.length < 6) return err("\u5BC6\u7801\u81F3\u5C11 6 \u4F4D", 400, cors);
      if (!isDiscordSnowflakeId(dcId)) {
        return err("Discord ID \u987B\u4E3A 17\u201320 \u4F4D\u7EAF\u6570\u5B57\uFF08\u5F00\u53D1\u8005\u6A21\u5F0F\u590D\u5236\u7684\u7528\u6237 ID\uFF09\uFF0C\u4E0D\u80FD\u586B\u7528\u6237\u540D/\u6635\u79F0", 400, cors);
      }
      const exists = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
      if (exists) return err("\u8D26\u53F7\u5DF2\u5B58\u5728", 400, cors);
      const contactError = await validateMemberContactAvailable(env, qq, dcId, { forRegister: true });
      if (contactError) return err(contactError, 403, cors);
      const hash = await hashPassword(password);
      const ins = await env.DB.prepare(
        `INSERT INTO users (username, password_hash, password_plain, qq, dc_id, public_ip, device_id, device_type, activation_key, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})`
      ).bind(username, hash, password, qq, dcId, publicIp || "unknown", deviceId, body.deviceType || "unknown", "").run();
      const userId = ins.meta.last_row_id;
      await recordUserIpChange(env, Number(userId), publicIp || "unknown", "register", deviceId, body.deviceType || "unknown");
      return ok({ objectId: String(userId), username, auditStatus: "pending" }, cors);
    }
    if (path === "/api/auth/recover-account" && request.method === "POST") {
      const body = await readJson(request);
      const qq = (body.qq || "").trim();
      const dcId = (body.dcId || "").trim();
      const discordHandle = (body.discordHandle || "").trim().replace(/^@+/, "");
      if (!discordHandle) return err("\u8BF7\u586B\u5199 Discord \u7528\u6237\u540D", 400, cors);
      if (!qq && !dcId) return err("\u8BF7\u518D\u586B\u5199 QQ \u53F7\u6216 Discord \u6570\u5B57 ID \u5176\u4E2D\u4E00\u9879", 400, cors);
      let sql = `SELECT username, password_plain FROM users
         WHERE role != 'admin'
           AND discord_handle != ''
           AND lower(discord_handle) = lower(?)`;
      const binds = [discordHandle];
      if (qq) {
        sql += " AND qq = ?";
        binds.push(qq);
      }
      if (dcId) {
        sql += " AND dc_id = ?";
        binds.push(dcId);
      }
      sql += " LIMIT 1";
      const user = await env.DB.prepare(sql).bind(...binds).first();
      if (!user) {
        return err(
          "\u672A\u627E\u5230\u5339\u914D\u8D26\u53F7\u3002\u8BF7\u786E\u8BA4 Discord \u7528\u6237\u540D\uFF0C\u4EE5\u53CA QQ \u53F7 / Discord \u6570\u5B57 ID \u4E0E\u6CE8\u518C\u65F6\u4E00\u81F4",
          404,
          cors
        );
      }
      if (!user.password_plain) return err("\u8BE5\u8D26\u53F7\u6682\u65E0\u5BC6\u7801\u8BB0\u5F55\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u5904\u7406", 400, cors);
      return ok({ username: user.username, password: user.password_plain }, cors);
    }
    if (path === "/api/auth/login" && request.method === "POST") {
      const body = await readJson(request);
      const username = body.username?.trim();
      const password = body.password || "";
      const deviceId = (body.deviceId || "").trim();
      const lumiEntry = body.lumiEntry === true;
      if (!username || !password) return err("\u8BF7\u8F93\u5165\u8D26\u53F7\u548C\u5BC6\u7801", 400, cors);
      const user = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
      if (!user || !await verifyPassword(password, user.password_hash)) return err("\u8D26\u53F7\u6216\u5BC6\u7801\u9519\u8BEF", 401, cors);
      const activeUser = await enforceCorrectionDeadline(env, user.id);
      if (!activeUser) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (activeUser.ban_status === "banned" && lumiEntry) {
        return err("\u8D26\u53F7\u5DF2\u88AB\u5C01\u7981" + (activeUser.ban_reason ? "\uFF1A" + activeUser.ban_reason : ""), 403, cors);
      }
      await recordUserIpChange(
        env,
        activeUser.id,
        body.publicIp || "unknown",
        "login",
        body.deviceId || "",
        body.deviceType || ""
      );
      if (activeUser.role !== "admin" && lumiEntry) {
        await setLumiSession(env, activeUser.id, deviceId);
      }
      await env.DB.prepare(
        `UPDATE users SET public_ip = ?, device_id = ?, device_type = ?, last_login_at = ${SQL_BEIJING_NOW} WHERE id = ?`
      ).bind(body.publicIp || "unknown", body.deviceId || "unknown", body.deviceType || "unknown", activeUser.id).run();
      const token = await signToken(env, {
        sub: activeUser.id,
        username: activeUser.username,
        role: activeUser.role === "admin" ? "admin" : "user"
      });
      return ok({
        token,
        status: await buildUserLoginStatus(env, activeUser)
      }, cors);
    }
    if (path === "/api/auth/discord/login" && request.method === "POST") {
      return handleDiscordLoginRequest(request, env, cors);
    }
    if (path === "/api/auth/discord/identify" && request.method === "POST") {
      return handleDiscordIdentifyRequest(request, env, cors);
    }
    if (path === "/api/auth/discord/register" && request.method === "POST") {
      return handleDiscordRegisterRequest(request, env, cors);
    }
    if (path === "/api/auth/status" && request.method === "GET") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const user = await enforceCorrectionDeadline(env, jwt.sub);
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      return ok({
        status: await buildUserLoginStatus(env, user)
      }, cors);
    }
    if (path === "/api/auth/lumi-heartbeat" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const body = await readJson(request);
      const deviceId = (body.deviceId || "").trim();
      const user = await enforceCorrectionDeadline(env, jwt.sub);
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (user.ban_status === "banned") {
        return err("\u8D26\u53F7\u5DF2\u88AB\u5C01\u7981" + (user.ban_reason ? "\uFF1A" + user.ban_reason : ""), 403, cors);
      }
      const community = await verifyCommunityRole(env, {
        dcId: user.dc_id,
        discordHandle: user.discord_handle,
        discordDisplayName: user.discord_display_name,
        role: user.role,
        skipCommunityCheck: user.skip_community_check
      });
      if (!community.communityVerified) {
        return err(communityDeniedErrorMessage(community), 403, cors);
      }
      if (jwt.role === "admin") return ok({}, cors);
      const sessionRow = await getLumiSessionRow(env, jwt.sub);
      const sessionCheck = assertLumiHeartbeatAllowed(sessionRow, deviceId);
      if (!sessionCheck.ok) return err(sessionCheck.error, 409, cors);
      await touchLumiPresence(env, jwt.sub, deviceId);
      return ok({}, cors);
    }
    if (path === "/api/auth/lumi-session" && request.method === "GET") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const deviceId = (url.searchParams.get("deviceId") || "").trim();
      const sessionRow = await getLumiSessionRow(env, jwt.sub);
      return ok({
        username: jwt.username,
        ...lumiSessionDto(sessionRow, deviceId)
      }, cors);
    }
    if (path === "/api/auth/logout" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      if (jwt.role !== "admin") {
        await clearLumiPresence(env, jwt.sub);
      }
      return ok({ message: "\u5DF2\u9000\u51FA" }, cors);
    }
    if (path === "/api/user/profile" && request.method === "GET") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const user = await enforceCorrectionDeadline(env, jwt.sub);
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      return ok({
        profile: await buildUserProfileDto(env, user, { includeInquiryImages: true })
      }, cors);
    }
    if (path === "/api/user/change-password" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const body = await readJson(request);
      const currentPassword = (body.currentPassword || "").trim();
      const newPassword = (body.newPassword || "").trim();
      if (!currentPassword) return err("\u8BF7\u8F93\u5165\u5F53\u524D\u5BC6\u7801", 400, cors);
      if (!newPassword) return err("\u8BF7\u8F93\u5165\u65B0\u5BC6\u7801", 400, cors);
      if (newPassword.length < 6) return err("\u65B0\u5BC6\u7801\u81F3\u5C11 6 \u4F4D", 400, cors);
      if (currentPassword === newPassword) return err("\u65B0\u5BC6\u7801\u4E0D\u80FD\u4E0E\u5F53\u524D\u5BC6\u7801\u76F8\u540C", 400, cors);
      const user = await env.DB.prepare("SELECT password_hash FROM users WHERE id = ?").bind(jwt.sub).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (!await verifyPassword(currentPassword, user.password_hash)) return err("\u5F53\u524D\u5BC6\u7801\u4E0D\u6B63\u786E", 401, cors);
      const hash = await hashPassword(newPassword);
      await env.DB.prepare("UPDATE users SET password_hash = ?, password_plain = ? WHERE id = ?").bind(hash, newPassword, jwt.sub).run();
      return ok({ message: "\u5BC6\u7801\u5DF2\u4FEE\u6539" }, cors);
    }
    if (path === "/api/user/change-username" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      if (jwt.role === "admin") return err("\u7BA1\u7406\u5458\u8D26\u53F7\u540D\u8BF7\u901A\u8FC7\u73AF\u5883\u53D8\u91CF\u914D\u7F6E\uFF0C\u4E0D\u53EF\u5728\u6B64\u4FEE\u6539", 403, cors);
      const body = await readJson(request);
      const currentPassword = (body.currentPassword || "").trim();
      const newUsername = (body.newUsername || "").trim();
      if (!currentPassword) return err("\u8BF7\u8F93\u5165\u5F53\u524D\u5BC6\u7801", 400, cors);
      if (!newUsername) return err("\u8BF7\u586B\u5199\u65B0\u8D26\u53F7\u540D", 400, cors);
      if (newUsername.length < 2 || newUsername.length > 32) return err("\u8D26\u53F7\u957F\u5EA6\u4E3A 2\u201332 \u4F4D", 400, cors);
      const user = await env.DB.prepare(
        "SELECT id, username, password_hash, role FROM users WHERE id = ?"
      ).bind(jwt.sub).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (user.role === "admin") return err("\u7BA1\u7406\u5458\u8D26\u53F7\u540D\u4E0D\u53EF\u4FEE\u6539", 403, cors);
      if (!await verifyPassword(currentPassword, user.password_hash)) return err("\u5F53\u524D\u5BC6\u7801\u4E0D\u6B63\u786E", 401, cors);
      if (newUsername === user.username) return err("\u65B0\u8D26\u53F7\u540D\u4E0E\u5F53\u524D\u76F8\u540C", 400, cors);
      const exists = await env.DB.prepare("SELECT id FROM users WHERE username = ? AND id != ?").bind(newUsername, jwt.sub).first();
      if (exists) return err("\u8BE5\u8D26\u53F7\u540D\u5DF2\u88AB\u5360\u7528", 400, cors);
      await env.DB.prepare("UPDATE users SET username = ? WHERE id = ?").bind(newUsername, jwt.sub).run();
      await env.DB.prepare("UPDATE activation_codes SET bound_username = ? WHERE bound_user_id = ?").bind(newUsername, jwt.sub).run();
      await env.DB.prepare("UPDATE user_reports SET reporter_username = ? WHERE reporter_user_id = ?").bind(newUsername, jwt.sub).run();
      await env.DB.prepare("UPDATE unban_applications SET username = ? WHERE user_id = ?").bind(newUsername, jwt.sub).run();
      await env.DB.prepare("UPDATE device_code_applications SET username = ? WHERE user_id = ?").bind(newUsername, jwt.sub).run();
      const refreshed = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(jwt.sub).first();
      if (!refreshed) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      const token = await signToken(env, {
        sub: jwt.sub,
        username: newUsername,
        role: "user"
      });
      return ok({
        message: "\u8D26\u53F7\u540D\u5DF2\u4FEE\u6539",
        token,
        status: await buildUserLoginStatus(env, refreshed),
        profile: await buildUserProfileDto(env, refreshed, { includeInquiryImages: true })
      }, cors);
    }
    if (path === "/api/user/profile" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const body = await readJson(request);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(jwt.sub).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (user.audit_status === "correction_required") {
        return err("\u8BF7\u5148\u5B8C\u6210\u4FE1\u606F\u66F4\u6B63\u540E\u518D\u4FEE\u6539\u8D44\u6599", 403, cors);
      }
      const nextQq = body.qq?.trim() || user.qq;
      const nextDcId = body.dcId?.trim() || user.dc_id;
      if (!isDiscordSnowflakeId(nextDcId)) {
        return err("Discord ID \u987B\u4E3A 17\u201320 \u4F4D\u7EAF\u6570\u5B57\uFF08\u5F00\u53D1\u8005\u6A21\u5F0F\u590D\u5236\u7684\u7528\u6237 ID\uFF09\uFF0C\u4E0D\u80FD\u586B\u7528\u6237\u540D/\u6635\u79F0", 400, cors);
      }
      if (nextQq !== user.qq || nextDcId !== user.dc_id) {
        const contactError = await validateMemberContactAvailable(env, nextQq, nextDcId, { excludeUserId: jwt.sub });
        if (contactError) return err(contactError, 403, cors);
      }
      await env.DB.prepare("UPDATE users SET qq = ?, dc_id = ? WHERE id = ?").bind(nextQq, nextDcId, jwt.sub).run();
      const refreshed = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(jwt.sub).first();
      if (!refreshed) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      return ok({
        profile: await buildUserProfileDto(env, refreshed, { includeInquiryImages: true })
      }, cors);
    }
    if (path === "/api/user/correction" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const body = await readJson(request);
      const checkedUser = await enforceCorrectionDeadline(env, jwt.sub);
      if (!checkedUser) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (checkedUser.ban_status === "banned") {
        return err("\u8D26\u53F7\u5DF2\u88AB\u5C01\u7981" + (checkedUser.ban_reason ? "\uFF1A" + checkedUser.ban_reason : ""), 403, cors);
      }
      const user = checkedUser;
      if (user.audit_status !== "correction_required") return err("\u5F53\u524D\u65E0\u9700\u66F4\u6B63\u4FE1\u606F", 400, cors);
      const qq = (body.qq || "").trim();
      const dcId = (body.dcId || "").trim();
      if (!qq || !dcId) return err("\u8BF7\u586B\u5199\u5B8C\u6574\u7684 QQ \u53F7\u4E0E Discord ID", 400, cors);
      if (!isDiscordSnowflakeId(dcId)) {
        return err("Discord ID \u987B\u4E3A 17\u201320 \u4F4D\u7EAF\u6570\u5B57\uFF08\u5F00\u53D1\u8005\u6A21\u5F0F\u590D\u5236\u7684\u7528\u6237 ID\uFF09\uFF0C\u4E0D\u80FD\u586B\u7528\u6237\u540D/\u6635\u79F0", 400, cors);
      }
      if (qq === user.qq && dcId === user.dc_id) {
        return err("\u8BF7\u4FEE\u6539\u6709\u8BEF\u7684\u4FE1\u606F\u540E\u518D\u63D0\u4EA4", 400, cors);
      }
      const contactError = await validateMemberContactAvailable(env, qq, dcId, { excludeUserId: jwt.sub });
      if (contactError) return err(contactError, 403, cors);
      await env.DB.prepare(
        `UPDATE users SET qq = ?, dc_id = ?, audit_status = 'pending', audit_reject_reason = '', audit_inquiry_images = '[]', audit_correction_requested_at = '' WHERE id = ?`
      ).bind(qq, dcId, jwt.sub).run();
      return ok({
        message: "\u4FE1\u606F\u5DF2\u63D0\u4EA4\uFF0C\u8BF7\u7B49\u5F85\u7BA1\u7406\u5458\u91CD\u65B0\u5BA1\u6838",
        status: await buildUserLoginStatus(env, {
          ...user,
          qq,
          dc_id: dcId,
          audit_status: "pending",
          audit_reject_reason: "",
          audit_inquiry_images: "[]",
          audit_correction_requested_at: ""
        })
      }, cors);
    }
    if (path === "/api/unban/status" && request.method === "GET") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const user = await env.DB.prepare("SELECT ban_status, ban_reason, qq, dc_id FROM users WHERE id = ?").bind(jwt.sub).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      const latest = await getLatestUnbanApplication(env, jwt.sub);
      const pending = await hasPendingUnbanApplication(env, jwt.sub);
      return ok({
        banned: user.ban_status === "banned",
        banReason: user.ban_reason || "",
        currentQq: user.qq || "",
        currentDcId: user.dc_id || "",
        pendingApplication: pending,
        latestApplication: latest ? unbanApplicationAdminDto(latest) : null
      }, cors);
    }
    if (path === "/api/unban/apply" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const user = await env.DB.prepare("SELECT id, username, ban_status FROM users WHERE id = ?").bind(jwt.sub).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (user.ban_status !== "banned") return err("\u5F53\u524D\u8D26\u53F7\u672A\u5C01\u7981\uFF0C\u65E0\u9700\u63D0\u4EA4\u89E3\u5C01\u7533\u8BF7", 400, cors);
      if (await hasPendingUnbanApplication(env, user.id)) {
        return err("\u60A8\u5DF2\u6709\u5F85\u5BA1\u6838\u7684\u89E3\u5C01\u7533\u8BF7\uFF0C\u8BF7\u8010\u5FC3\u7B49\u5F85", 403, cors);
      }
      const body = await readJson(request);
      let payload;
      try {
        payload = validateUnbanApplicationPayload(body);
      } catch (e) {
        return err(e instanceof Error ? e.message : "\u7533\u8BF7\u4FE1\u606F\u65E0\u6548", 400, cors);
      }
      const contactError = await validateMemberContactAvailable(
        env,
        payload.correctedQq,
        payload.correctedDcId,
        { excludeUserId: user.id }
      );
      if (contactError) return err(contactError, 403, cors);
      await env.DB.prepare(
        `INSERT INTO unban_applications (user_id, username, reason, evidence_images, corrected_qq, corrected_dc_id)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(
        user.id,
        user.username,
        payload.reason,
        JSON.stringify(payload.evidenceImages),
        payload.correctedQq,
        payload.correctedDcId
      ).run();
      return ok({ message: "\u89E3\u5C01\u7533\u8BF7\u5DF2\u63D0\u4EA4\uFF0C\u8BF7\u7B49\u5F85\u7BA1\u7406\u5458\u5BA1\u6838" }, cors);
    }
    if (path === "/api/admin/users" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const keyword = url.searchParams.get("keyword") || "";
      const auditStatus = url.searchParams.get("auditStatus") || "";
      const banStatus = url.searchParams.get("banStatus") || "";
      const sort = url.searchParams.get("sort") || "id_desc";
      const inactiveDays = Math.max(0, parseInt(url.searchParams.get("inactiveDays") || "0", 10) || 0);
      const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
      const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") || "10", 10) || 10));
      let where = ` WHERE role != 'admin'`;
      const binds = [];
      if (auditStatus) {
        where += ` AND audit_status = ?`;
        binds.push(auditStatus);
      }
      if (banStatus) {
        where += ` AND ban_status = ?`;
        binds.push(banStatus);
      }
      if (keyword) {
        const kw = `%${keyword.trim().replace(/^@+/, "")}%`;
        where += ` AND (username LIKE ? OR qq LIKE ? OR dc_id LIKE ? OR discord_handle LIKE ? OR discord_display_name LIKE ?
          OR activation_key LIKE ? OR public_ip LIKE ? OR device_id LIKE ?
          OR id IN (SELECT user_id FROM user_device_codes WHERE code LIKE ? AND status = 'active'))`;
        binds.push(kw, kw, kw, kw, kw, kw, kw, kw, kw);
      }
      const lastActiveExpr = `COALESCE(NULLIF(TRIM(lumi_last_seen_at), ''), NULLIF(TRIM(last_login_at), ''))`;
      if (inactiveDays > 0) {
        where += ` AND (
          ${lastActiveExpr} IS NULL
          OR ${lastActiveExpr} = ''
          OR datetime(${lastActiveExpr}) < datetime('now', '+8 hours', ?)
        )`;
        binds.push(`-${inactiveDays} days`);
      }
      const orderBy = (() => {
        if (sort === "last_online_desc") {
          return `CASE WHEN ${lastActiveExpr} IS NULL OR ${lastActiveExpr} = '' THEN 1 ELSE 0 END ASC, datetime(${lastActiveExpr}) DESC, id DESC`;
        }
        if (sort === "last_online_asc") {
          return `CASE WHEN ${lastActiveExpr} IS NULL OR ${lastActiveExpr} = '' THEN 1 ELSE 0 END ASC, datetime(${lastActiveExpr}) ASC, id ASC`;
        }
        if (sort === "id_asc" || sort === "created_asc") return "id ASC";
        return "id DESC";
      })();
      const countRow = await env.DB.prepare(`SELECT COUNT(*) AS total FROM users${where}`).bind(...binds).first();
      const total = Number(countRow?.total ?? 0);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.min(page, totalPages);
      const offset = (safePage - 1) * pageSize;
      const statsRow = await env.DB.prepare(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN audit_status = 'pending' THEN 1 ELSE 0 END) AS pending,
          SUM(CASE WHEN ban_status = 'banned' THEN 1 ELSE 0 END) AS banned
        FROM users${where}
      `).bind(...binds).first();
      const { results: seenRows } = await env.DB.prepare(
        `SELECT lumi_last_seen_at FROM users${where}`
      ).bind(...binds).all();
      const online = (seenRows || []).filter((row) => isLumiUserOnline(row.lumi_last_seen_at ?? null)).length;
      const { results } = await env.DB.prepare(
        `SELECT * FROM users${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
      ).bind(...binds, pageSize, offset).all();
      const users = results || [];
      const codeMap = await mapDeviceCodesByUserIds(env, users.map((u) => u.id));
      const autoChannelMap = await mapAutoChannelUsedByUserIds(env, users.map((u) => u.id));
      const userDtos = users.map((u) => {
        const slots = codeMap.get(u.id) ?? [];
        const autoChannelUsed = autoChannelMap.get(u.id) ?? false;
        return {
          ...adminUserDto(u),
          deviceCodeCount: slots.length,
          deviceCodes: slots.map(adminDeviceCodeDto),
          autoChannelUsed,
          autoChannelLabel: autoChannelUsed ? "\u5DF2\u4F7F\u7528" : "\u672A\u4F7F\u7528"
        };
      });
      const geoMap = await lookupIpLocations(env, userDtos.map((u) => u.publicIp));
      return ok({
        users: userDtos.map((u) => ({
          ...u,
          publicIpLocation: resolvePublicIpLocation(u.publicIp, geoMap)
        })),
        pagination: { page: safePage, pageSize, total, totalPages },
        stats: {
          total: Number(statsRow?.total ?? 0),
          pending: Number(statsRow?.pending ?? 0),
          banned: Number(statsRow?.banned ?? 0),
          online
        }
      }, cors);
    }
    if (path === "/api/admin/users/duplicate-devices" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const { results: dupDevices } = await env.DB.prepare(`
        SELECT device_id, COUNT(DISTINCT user_id) AS cnt FROM (
          SELECT TRIM(device_id) AS device_id, id AS user_id
          FROM users
          WHERE role != 'admin'
            AND TRIM(COALESCE(device_id, '')) != ''
            AND LOWER(TRIM(device_id)) != 'unknown'
          UNION
          SELECT TRIM(udc.device_id) AS device_id, udc.user_id AS user_id
          FROM user_device_codes udc
          INNER JOIN users u ON u.id = udc.user_id
          WHERE u.role != 'admin'
            AND TRIM(COALESCE(udc.device_id, '')) != ''
            AND LOWER(TRIM(udc.device_id)) != 'unknown'
        )
        GROUP BY device_id
        HAVING COUNT(DISTINCT user_id) > 1
        ORDER BY cnt DESC
        LIMIT 200
      `).all();
      const groups = [];
      for (const dup of dupDevices || []) {
        const deviceId = String(dup.device_id || "").trim();
        if (!deviceId) continue;
        const { results: userRows } = await env.DB.prepare(`
          SELECT DISTINCT u.id, u.username, u.qq, u.dc_id, u.discord_handle,
                 u.public_ip, u.device_id, u.audit_status, u.ban_status, u.created_at
          FROM users u
          WHERE u.role != 'admin' AND (
            TRIM(COALESCE(u.device_id, '')) = ?
            OR EXISTS (
              SELECT 1 FROM user_device_codes udc
              WHERE udc.user_id = u.id AND TRIM(COALESCE(udc.device_id, '')) = ?
            )
          )
          ORDER BY u.id ASC
          LIMIT 80
        `).bind(deviceId, deviceId).all();
        const users = (userRows || []).map((u) => ({
          objectId: String(u.id),
          username: u.username,
          qq: u.qq || "",
          discordHandle: (u.discord_handle || "").trim(),
          dcId: u.dc_id || "",
          publicIp: u.public_ip || "",
          deviceId: (u.device_id || "").trim(),
          auditStatus: u.audit_status,
          banStatus: u.ban_status,
          createdAt: u.created_at
        }));
        if (users.length < 2) continue;
        groups.push({
          field: "device_id",
          fieldLabel: "\u8BBE\u5907\u6307\u7EB9",
          value: deviceId,
          count: users.length,
          users
        });
      }
      const affectedUserIds = /* @__PURE__ */ new Set();
      groups.forEach((g) => g.users.forEach((u) => affectedUserIds.add(u.objectId)));
      return ok({
        groups,
        summary: {
          totalGroups: groups.length,
          affectedUsers: affectedUserIds.size
        }
      }, cors);
    }
    if (path === "/api/admin/users/duplicates" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const {
        UnionFind: UnionFind2,
        normalizeUsernameCore: normalizeUsernameCore2,
        passwordsSimilar: passwordsSimilar2,
        usernamesSimilar: usernamesSimilar2,
        extractDigitRuns: extractDigitRuns2,
        digitSequencesHighlySimilar: digitSequencesHighlySimilar2,
        userDigitCorpus: userDigitCorpus2,
        findSuspectedBirthdates: findSuspectedBirthdates2,
        WEAK_DIGIT_RUNS: WEAK_DIGIT_RUNS2
      } = await Promise.resolve().then(() => (init_duplicateDetect(), duplicateDetect_exports));
      const groups = [];
      const { results: allRows } = await env.DB.prepare(`
        SELECT id, username, password_plain, qq, dc_id, discord_handle, device_id, public_ip,
               audit_status, ban_status, created_at
        FROM users
        WHERE role != 'admin'
        ORDER BY id ASC
        LIMIT 8000
      `).all();
      const rows = allRows || [];
      const toDupUser = /* @__PURE__ */ __name2((u) => ({
        objectId: String(u.id),
        username: u.username,
        password: u.password_plain || "",
        qq: u.qq || "",
        discordHandle: (u.discord_handle || "").trim(),
        dcId: u.dc_id || "",
        deviceId: (u.device_id || "").trim(),
        publicIp: u.public_ip || "",
        auditStatus: u.audit_status,
        banStatus: u.ban_status,
        createdAt: u.created_at
      }), "toDupUser");
      const byId = new Map(rows.map((u) => [u.id, u]));
      const pushExactGroups = /* @__PURE__ */ __name2((field, fieldLabel, keyOf, skipValue) => {
        const map = /* @__PURE__ */ new Map();
        for (const u of rows) {
          const key = keyOf(u);
          if (!key) continue;
          if (skipValue && skipValue(key)) continue;
          const list = map.get(key) || [];
          list.push(u.id);
          map.set(key, list);
        }
        for (const [value, ids] of map) {
          if (ids.length < 2) continue;
          const users = ids.map((id) => toDupUser(byId.get(id))).filter(Boolean);
          groups.push({ field, fieldLabel, value, count: users.length, users });
        }
      }, "pushExactGroups");
      pushExactGroups("username", "\u8D26\u53F7", (u) => u.username.trim());
      pushExactGroups("qq", "QQ", (u) => (u.qq || "").trim());
      pushExactGroups("discord_handle", "Discord \u7528\u6237\u540D", (u) => (u.discord_handle || "").trim());
      pushExactGroups("dc_id", "Discord \u6570\u5B57 ID", (u) => (u.dc_id || "").trim());
      pushExactGroups(
        "password",
        "\u5BC6\u7801\u76F8\u540C",
        (u) => (u.password_plain || "").trim(),
        (v) => v.length < 4
      );
      const deviceMap = /* @__PURE__ */ new Map();
      const addDevice = /* @__PURE__ */ __name2((deviceId, userId) => {
        const id = (deviceId || "").trim();
        if (!id || id.toLowerCase() === "unknown") return;
        let set = deviceMap.get(id);
        if (!set) {
          set = /* @__PURE__ */ new Set();
          deviceMap.set(id, set);
        }
        set.add(userId);
      }, "addDevice");
      for (const u of rows) addDevice(u.device_id, u.id);
      const { results: slotDevices } = await env.DB.prepare(`
        SELECT udc.user_id, udc.device_id
        FROM user_device_codes udc
        INNER JOIN users u ON u.id = udc.user_id
        WHERE u.role != 'admin'
          AND TRIM(COALESCE(udc.device_id, '')) != ''
          AND LOWER(TRIM(udc.device_id)) != 'unknown'
        LIMIT 20000
      `).all();
      for (const row of slotDevices || []) addDevice(row.device_id, row.user_id);
      for (const [deviceId, idSet] of deviceMap) {
        if (idSet.size < 2) continue;
        const users = [...idSet].map((id) => byId.get(id)).filter(Boolean).map((u) => toDupUser(u));
        if (users.length < 2) continue;
        groups.push({
          field: "device_id",
          fieldLabel: "\u8BBE\u5907\u6307\u7EB9",
          value: deviceId,
          count: users.length,
          users
        });
      }
      {
        const uf = new UnionFind2(rows.length);
        const coreBuckets = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          const core = normalizeUsernameCore2(u.username);
          if (core.length < 3) return;
          const list = coreBuckets.get(core) || [];
          list.push(idx);
          coreBuckets.set(core, list);
        });
        for (const idxs of coreBuckets.values()) {
          for (let i = 1; i < idxs.length; i++) uf.union(idxs[0], idxs[i]);
        }
        const prefixBuckets = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          const key = u.username.trim().toLowerCase().replace(/^@+/, "").slice(0, 3);
          if (key.length < 3) return;
          const list = prefixBuckets.get(key) || [];
          list.push(idx);
          prefixBuckets.set(key, list);
        });
        for (const idxs of prefixBuckets.values()) {
          if (idxs.length < 2 || idxs.length > 80) continue;
          for (let a = 0; a < idxs.length; a++) {
            for (let b = a + 1; b < idxs.length; b++) {
              if (usernamesSimilar2(rows[idxs[a]].username, rows[idxs[b]].username)) {
                uf.union(idxs[a], idxs[b]);
              }
            }
          }
        }
        const rootMap = /* @__PURE__ */ new Map();
        for (let i = 0; i < rows.length; i++) {
          const r = uf.find(i);
          const list = rootMap.get(r) || [];
          list.push(i);
          rootMap.set(r, list);
        }
        for (const idxs of rootMap.values()) {
          if (idxs.length < 2) continue;
          const users = idxs.map((i) => toDupUser(rows[i]));
          if (new Set(users.map((u) => u.username.toLowerCase())).size < 2) continue;
          const core = normalizeUsernameCore2(users[0].username);
          groups.push({
            field: "username_similar",
            fieldLabel: "\u76F8\u4F3C\u8D26\u53F7",
            value: `\u76F8\u8FD1\uFF1A${users.map((u) => u.username).slice(0, 4).join(" / ")}${users.length > 4 ? "\u2026" : ""}${core.length >= 3 ? `\uFF08\u6838 ${core}\uFF09` : ""}`,
            count: users.length,
            users
          });
        }
      }
      {
        const uf = new UnionFind2(rows.length);
        const stemBuckets = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          const pwd = (u.password_plain || "").trim();
          if (pwd.length < 4) return;
          const stem = pwd.toLowerCase().replace(/\d+$/g, "");
          if (stem.length < 4) return;
          const list = stemBuckets.get(stem) || [];
          list.push(idx);
          stemBuckets.set(stem, list);
        });
        for (const idxs of stemBuckets.values()) {
          for (let i = 1; i < idxs.length; i++) uf.union(idxs[0], idxs[i]);
        }
        const prefixBuckets = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          const pwd = (u.password_plain || "").trim().toLowerCase();
          if (pwd.length < 6) return;
          const list = prefixBuckets.get(pwd.slice(0, 3)) || [];
          list.push(idx);
          prefixBuckets.set(pwd.slice(0, 3), list);
        });
        for (const idxs of prefixBuckets.values()) {
          if (idxs.length < 2 || idxs.length > 60) continue;
          for (let a = 0; a < idxs.length; a++) {
            for (let b = a + 1; b < idxs.length; b++) {
              if (passwordsSimilar2(rows[idxs[a]].password_plain || "", rows[idxs[b]].password_plain || "")) {
                uf.union(idxs[a], idxs[b]);
              }
            }
          }
        }
        const rootMap = /* @__PURE__ */ new Map();
        for (let i = 0; i < rows.length; i++) {
          const r = uf.find(i);
          const list = rootMap.get(r) || [];
          list.push(i);
          rootMap.set(r, list);
        }
        for (const idxs of rootMap.values()) {
          if (idxs.length < 2) continue;
          const users = idxs.map((i) => toDupUser(rows[i]));
          const uniqPwd = new Set(users.map((u) => u.password));
          if (uniqPwd.size < 2) continue;
          groups.push({
            field: "password_similar",
            fieldLabel: "\u76F8\u4F3C\u5BC6\u7801",
            value: `\u76F8\u8FD1\u5BC6\u7801\uFF1A${[...uniqPwd].slice(0, 3).join(" / ")}${uniqPwd.size > 3 ? "\u2026" : ""}`,
            count: users.length,
            users
          });
        }
      }
      const userRuns = rows.map((u) => extractDigitRuns2(
        userDigitCorpus2({
          username: u.username,
          password: u.password_plain || "",
          qq: u.qq || ""
        }),
        5
      ));
      {
        const DIGIT_MIN = 5;
        const exactRunMap = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          for (const run of userRuns[idx]) {
            if (run.length < DIGIT_MIN || WEAK_DIGIT_RUNS2.has(run)) continue;
            const list = exactRunMap.get(run) || [];
            list.push(u.id);
            exactRunMap.set(run, list);
          }
        });
        for (const [seq, ids] of exactRunMap) {
          const uniqIds = [...new Set(ids)];
          if (uniqIds.length < 2) continue;
          const users = uniqIds.map((id) => toDupUser(byId.get(id)));
          groups.push({
            field: "digit_seq",
            fieldLabel: "\u8FDE\u7EED\u6570\u5B57\u76F8\u540C",
            value: `\u6574\u6BB5\u6570\u5B57\u300C${seq}\u300D`,
            count: users.length,
            users
          });
        }
        const uf = new UnionFind2(rows.length);
        const pairSamples = /* @__PURE__ */ new Map();
        const prefixBuckets = /* @__PURE__ */ new Map();
        rows.forEach((_u, idx) => {
          for (const run of userRuns[idx]) {
            if (run.length < DIGIT_MIN || WEAK_DIGIT_RUNS2.has(run)) continue;
            const key = run.slice(0, DIGIT_MIN);
            const list = prefixBuckets.get(key) || [];
            list.push(idx);
            prefixBuckets.set(key, list);
          }
        });
        for (const idxs of prefixBuckets.values()) {
          const uniqueIdxs = [...new Set(idxs)];
          if (uniqueIdxs.length < 2 || uniqueIdxs.length > 80) continue;
          for (let a = 0; a < uniqueIdxs.length; a++) {
            for (let b = a + 1; b < uniqueIdxs.length; b++) {
              const i = uniqueIdxs[a];
              const j = uniqueIdxs[b];
              let matched = null;
              for (const ra of userRuns[i]) {
                for (const rb of userRuns[j]) {
                  if (digitSequencesHighlySimilar2(ra, rb, DIGIT_MIN)) {
                    matched = [ra, rb];
                    break;
                  }
                }
                if (matched) break;
              }
              if (!matched) continue;
              uf.union(i, j);
              const rk = `${Math.min(i, j)}:${Math.max(i, j)}`;
              pairSamples.set(rk, `${matched[0]} \u2248 ${matched[1]}`);
            }
          }
        }
        const rootMap = /* @__PURE__ */ new Map();
        for (let i = 0; i < rows.length; i++) {
          if (!userRuns[i].some((r2) => r2.length >= DIGIT_MIN && !WEAK_DIGIT_RUNS2.has(r2))) continue;
          const r = uf.find(i);
          const list = rootMap.get(r) || [];
          list.push(i);
          rootMap.set(r, list);
        }
        for (const idxs of rootMap.values()) {
          if (idxs.length < 2) continue;
          let anyPair = false;
          const samples = [];
          for (let a = 0; a < idxs.length && samples.length < 3; a++) {
            for (let b = a + 1; b < idxs.length && samples.length < 3; b++) {
              for (const ra of userRuns[idxs[a]]) {
                for (const rb of userRuns[idxs[b]]) {
                  if (digitSequencesHighlySimilar2(ra, rb, DIGIT_MIN)) {
                    anyPair = true;
                    samples.push(`${ra} \u2248 ${rb}`);
                  }
                }
              }
            }
          }
          if (!anyPair) continue;
          if (idxs.length > 30) continue;
          const users = idxs.map((i) => toDupUser(rows[i]));
          groups.push({
            field: "digit_seq_similar",
            fieldLabel: "\u8FDE\u7EED\u6570\u5B57\u76F8\u4F3C",
            value: samples[0] || "\u6570\u5B57\u6392\u5217\u76F8\u8FD1",
            count: users.length,
            users
          });
        }
      }
      {
        const uf = new UnionFind2(rows.length);
        const reasons = /* @__PURE__ */ new Map();
        const addReason = /* @__PURE__ */ __name2((i, j, reason) => {
          const a = Math.min(i, j);
          const b = Math.max(i, j);
          const key = `${a}:${b}`;
          let set = reasons.get(key);
          if (!set) {
            set = /* @__PURE__ */ new Set();
            reasons.set(key, set);
          }
          set.add(reason);
        }, "addReason");
        const deviceBuckets = /* @__PURE__ */ new Map();
        const ipBuckets = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          const d = (u.device_id || "").trim();
          if (d && d.toLowerCase() !== "unknown") {
            const list = deviceBuckets.get(d) || [];
            list.push(idx);
            deviceBuckets.set(d, list);
          }
          const ip = (u.public_ip || "").trim();
          if (ip && ip !== "unknown") {
            const list = ipBuckets.get(ip) || [];
            list.push(idx);
            ipBuckets.set(ip, list);
          }
        });
        for (const idxs of deviceBuckets.values()) {
          if (idxs.length < 2 || idxs.length > 40) continue;
          for (let a = 1; a < idxs.length; a++) {
            uf.union(idxs[0], idxs[a]);
            addReason(idxs[0], idxs[a], "\u540C\u8BBE\u5907");
          }
        }
        for (const idxs of ipBuckets.values()) {
          if (idxs.length < 2 || idxs.length > 40) continue;
          for (let a = 0; a < idxs.length; a++) {
            for (let b = a + 1; b < idxs.length; b++) {
              const i = idxs[a];
              const j = idxs[b];
              const nameSim = usernamesSimilar2(rows[i].username, rows[j].username);
              const pwdSim = passwordsSimilar2(rows[i].password_plain || "", rows[j].password_plain || "");
              let digitSim = false;
              for (const ra of userRuns[i]) {
                for (const rb of userRuns[j]) {
                  if (digitSequencesHighlySimilar2(ra, rb, 5)) {
                    digitSim = true;
                    break;
                  }
                }
                if (digitSim) break;
              }
              if (nameSim || pwdSim || digitSim) {
                uf.union(i, j);
                addReason(i, j, "\u540CIP");
                if (nameSim) addReason(i, j, "\u8D26\u53F7\u76F8\u4F3C");
                if (pwdSim) addReason(i, j, "\u5BC6\u7801\u76F8\u4F3C");
                if (digitSim) addReason(i, j, "\u6570\u5B57\u76F8\u4F3C");
              }
            }
          }
        }
        const nameCoreBuckets = /* @__PURE__ */ new Map();
        rows.forEach((u, idx) => {
          const core = normalizeUsernameCore2(u.username);
          if (core.length < 3) return;
          const list = nameCoreBuckets.get(core) || [];
          list.push(idx);
          nameCoreBuckets.set(core, list);
        });
        for (const idxs of nameCoreBuckets.values()) {
          if (idxs.length < 2 || idxs.length > 40) continue;
          for (let a = 0; a < idxs.length; a++) {
            for (let b = a + 1; b < idxs.length; b++) {
              const i = idxs[a];
              const j = idxs[b];
              if (!usernamesSimilar2(rows[i].username, rows[j].username)) continue;
              if (!passwordsSimilar2(rows[i].password_plain || "", rows[j].password_plain || "") && (rows[i].password_plain || "").trim() !== (rows[j].password_plain || "").trim()) {
                continue;
              }
              const samePwd = (rows[i].password_plain || "").trim() === (rows[j].password_plain || "").trim() && !!(rows[i].password_plain || "").trim();
              const pwdSim = samePwd || passwordsSimilar2(rows[i].password_plain || "", rows[j].password_plain || "");
              if (!pwdSim) continue;
              uf.union(i, j);
              addReason(i, j, "\u8D26\u53F7\u76F8\u4F3C");
              addReason(i, j, samePwd ? "\u5BC6\u7801\u76F8\u540C" : "\u5BC6\u7801\u76F8\u4F3C");
            }
          }
        }
        const rootMap = /* @__PURE__ */ new Map();
        for (let i = 0; i < rows.length; i++) {
          const r = uf.find(i);
          if (r === i) continue;
          const list = rootMap.get(r) || [];
          list.push(i);
          rootMap.set(r, list);
        }
        for (let i = 0; i < rows.length; i++) {
          const r = uf.find(i);
          const list = rootMap.get(r) || [];
          if (!list.includes(i)) list.push(i);
          rootMap.set(r, list);
        }
        for (const idxs of rootMap.values()) {
          if (idxs.length < 2) continue;
          if (idxs.length > 25) continue;
          const reasonSet = /* @__PURE__ */ new Set();
          for (let a = 0; a < idxs.length; a++) {
            for (let b = a + 1; b < idxs.length; b++) {
              const key = `${Math.min(idxs[a], idxs[b])}:${Math.max(idxs[a], idxs[b])}`;
              const set = reasons.get(key);
              if (set) set.forEach((x) => reasonSet.add(x));
            }
          }
          const strong = [...reasonSet].some((r) => r === "\u540C\u8BBE\u5907" || r === "\u540CIP" || r === "\u5BC6\u7801\u76F8\u540C" || r === "\u5BC6\u7801\u76F8\u4F3C");
          if (!strong && !reasonSet.has("\u8D26\u53F7\u76F8\u4F3C")) continue;
          if (![...reasonSet].some((r) => r === "\u540C\u8BBE\u5907" || r === "\u540CIP" || r === "\u5BC6\u7801\u76F8\u540C" || r === "\u5BC6\u7801\u76F8\u4F3C")) {
            continue;
          }
          const users = idxs.map((i) => toDupUser(rows[i]));
          const reasonText = [...reasonSet].join(" + ") || "\u5173\u8054\u7EBF\u7D22";
          groups.push({
            field: "suspected_alt",
            fieldLabel: "\u7591\u4F3C\u5C0F\u53F7",
            value: reasonText,
            count: users.length,
            users
          });
        }
      }
      {
        const now = /* @__PURE__ */ new Date();
        const minors = [];
        for (const u of rows) {
          const hits = findSuspectedBirthdates2(u.username, u.password_plain || "", now, 18);
          if (!hits.length) continue;
          const hit = hits[0];
          const src = hit.source === "password" ? "\u5BC6\u7801" : "\u8D26\u53F7";
          minors.push({
            ...toDupUser(u),
            note: `${src}\u542B\u751F\u65E5 ${hit.ymd}\uFF08\u7EA6 ${hit.age} \u5C81\uFF09`
          });
        }
        if (minors.length) {
          groups.push({
            field: "suspected_minor",
            fieldLabel: "\u7591\u4F3C\u672A\u6210\u5E74",
            value: `\u8D26\u53F7/\u5BC6\u7801\u542B\u751F\u65E5\u4E14\u672A\u6EE1 18 \u5C81\uFF08${minors.length} \u4EBA\uFF09`,
            count: minors.length,
            users: minors
          });
        }
      }
      groups.sort((a, b) => {
        const order = /* @__PURE__ */ __name2((f) => ({
          suspected_minor: 0,
          suspected_alt: 1,
          digit_seq_similar: 2,
          digit_seq: 3,
          device_id: 4,
          password: 5,
          username_similar: 6,
          password_similar: 7
        })[f] ?? 50, "order");
        return order(a.field) - order(b.field) || b.count - a.count || a.fieldLabel.localeCompare(b.fieldLabel, "zh-CN");
      });
      const affectedUserIds = /* @__PURE__ */ new Set();
      groups.forEach((g) => g.users.forEach((u) => affectedUserIds.add(u.objectId)));
      const countField = /* @__PURE__ */ __name2((field) => groups.filter((g) => g.field === field).length, "countField");
      return ok({
        groups,
        summary: {
          totalGroups: groups.length,
          affectedUsers: affectedUserIds.size,
          username: countField("username"),
          qq: countField("qq"),
          discordHandle: countField("discord_handle"),
          dcId: countField("dc_id"),
          device: countField("device_id"),
          password: countField("password"),
          usernameSimilar: countField("username_similar"),
          passwordSimilar: countField("password_similar"),
          digitSeq: countField("digit_seq"),
          digitSeqSimilar: countField("digit_seq_similar"),
          suspectedAlt: countField("suspected_alt"),
          suspectedMinor: countField("suspected_minor"),
          scannedUsers: rows.length
        }
      }, cors);
    }
    if (path === "/api/admin/users/ip-history" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const userId = parseInt(url.searchParams.get("userId") || "", 10);
      if (!userId) return err("\u8BF7\u9009\u62E9\u7528\u6237", 400, cors);
      const user = await env.DB.prepare("SELECT username, public_ip FROM users WHERE id = ? AND role != 'admin'").bind(userId).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      const rows = await listUserIpHistory(env, userId);
      const historyDtos = rows.map(ipHistoryDto);
      const geoMap = await lookupIpLocations(env, [
        user.public_ip,
        ...historyDtos.map((h) => h.publicIp)
      ]);
      return ok({
        username: user.username,
        currentIp: user.public_ip,
        currentIpLocation: resolvePublicIpLocation(user.public_ip, geoMap),
        history: historyDtos.map((h) => ({
          ...h,
          publicIpLocation: resolvePublicIpLocation(h.publicIp, geoMap)
        }))
      }, cors);
    }
    if (path === "/api/admin/users/create" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const username = (body.username || "").trim();
      const password = body.password || "";
      const qq = (body.qq || "").trim();
      const dcId = (body.dcId || "").trim();
      const discordHandle = (body.discordHandle || "").trim().replace(/^@+/, "");
      const discordDisplayName = (body.discordDisplayName || "").trim();
      const auditStatus = body.auditStatus === "pending" ? "pending" : "approved";
      const skipCommunityCheck = body.skipCommunityCheck === false ? 0 : 1;
      if (!username) return err("\u8BF7\u586B\u5199\u8D26\u53F7", 400, cors);
      if (username.length < 2 || username.length > 32) return err("\u8D26\u53F7\u957F\u5EA6\u4E3A 2\u201332 \u4F4D", 400, cors);
      if (!password) return err("\u8BF7\u586B\u5199\u5BC6\u7801", 400, cors);
      if (password.length < 6) return err("\u5BC6\u7801\u81F3\u5C11 6 \u4F4D", 400, cors);
      if (dcId && !isDiscordSnowflakeId(dcId)) {
        return err("Discord ID \u987B\u4E3A 17\u201320 \u4F4D\u7EAF\u6570\u5B57\uFF08\u5F00\u53D1\u8005\u6A21\u5F0F\u590D\u5236\u7684\u7528\u6237 ID\uFF09", 400, cors);
      }
      const exists = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(username).first();
      if (exists) return err("\u8D26\u53F7\u5DF2\u5B58\u5728", 400, cors);
      if (qq || dcId) {
        const contactError = await validateMemberContactAvailable(env, qq, dcId, { forRegister: true });
        if (contactError) return err(contactError, 403, cors);
      }
      const hash = await hashPassword(password);
      const ins = await env.DB.prepare(
        `INSERT INTO users (
          username, password_hash, password_plain, qq, dc_id, discord_handle, discord_display_name,
          public_ip, device_id, device_type, activation_key, audit_status, skip_community_check, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${SQL_BEIJING_NOW})`
      ).bind(
        username,
        hash,
        password,
        qq,
        dcId,
        discordHandle,
        discordDisplayName,
        "admin-created",
        "",
        "admin",
        "",
        auditStatus,
        skipCommunityCheck
      ).run();
      const newUserId = Number(ins.meta.last_row_id) || null;
      await writeAdminActionLog(env, {
        adminUsername: admin.username,
        action: "create_user",
        targetUserId: newUserId,
        targetUsername: username,
        targetDcId: dcId,
        detail: `\u5BA1\u6838\u72B6\u6001=${auditStatus}\uFF1B\u514D\u9A8C\u8BC1=${skipCommunityCheck ? "\u662F" : "\u5426"}`,
        meta: { qq, discordHandle, auditStatus, skipCommunityCheck: !!skipCommunityCheck }
      });
      return ok({
        objectId: String(ins.meta.last_row_id),
        username,
        password,
        qq,
        dcId,
        discordHandle,
        discordDisplayName,
        auditStatus,
        skipCommunityCheck: !!skipCommunityCheck
      }, cors);
    }
    if (path === "/api/admin/users/skip-community-check" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      if (!body.userIds?.length) return err("\u8BF7\u9009\u62E9\u7528\u6237", 400, cors);
      if (typeof body.enabled !== "boolean") return err("\u8BF7\u6307\u5B9A enabled", 400, cors);
      const flag = body.enabled ? 1 : 0;
      for (const id of body.userIds) {
        await env.DB.prepare(
          `UPDATE users SET skip_community_check = ? WHERE id = ? AND role != 'admin'`
        ).bind(flag, id).run();
      }
      const nameMap = await lookupUsernamesByIds(env, body.userIds);
      const action = body.enabled ? "skip_community_enable" : "skip_community_disable";
      await writeAdminActionLogs(env, body.userIds.map((id) => {
        const uid = Number(id);
        return {
          adminUsername: admin.username,
          action,
          targetUserId: Number.isFinite(uid) ? uid : null,
          targetUsername: nameMap.get(uid) || "",
          detail: body.enabled ? "\u8DF3\u8FC7 Discord \u793E\u533A\u8EAB\u4EFD\u7EC4\u6821\u9A8C" : "\u6062\u590D\u793E\u533A\u8EAB\u4EFD\u7EC4\u6821\u9A8C"
        };
      }));
      return ok({ updated: body.userIds.length, skipCommunityCheck: body.enabled }, cors);
    }
    if (path === "/api/admin/users/audit" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      if (!body.userIds?.length) return err("\u8BF7\u9009\u62E9\u7528\u6237", 400, cors);
      if (!["approved", "rejected", "correction_required"].includes(body.action || "")) return err("\u65E0\u6548\u64CD\u4F5C", 400, cors);
      if (body.action === "correction_required" && !(body.rejectReason || "").trim()) {
        return err("\u8BF7\u586B\u5199\u8BE2\u95EE\u8BF4\u660E", 400, cors);
      }
      let inquiryImagesJson = "[]";
      if (body.action === "correction_required") {
        let images;
        try {
          images = parseEvidenceImages(body.evidenceImages);
        } catch (e) {
          return err(e instanceof Error ? e.message : "\u622A\u56FE\u65E0\u6548", 400, cors);
        }
        if (images.length > 6) return err("\u6700\u591A\u4E0A\u4F20 6 \u5F20\u622A\u56FE", 400, cors);
        inquiryImagesJson = JSON.stringify(images);
      }
      for (const id of body.userIds) {
        if (body.action === "rejected") {
          await env.DB.prepare(`UPDATE users SET audit_status = 'rejected', audit_reject_reason = ?, audit_inquiry_images = '[]', audit_correction_requested_at = '' WHERE id = ? AND role != 'admin'`).bind(body.rejectReason || "", id).run();
        } else if (body.action === "correction_required") {
          await env.DB.prepare(`UPDATE users SET audit_status = 'correction_required', audit_reject_reason = ?, audit_inquiry_images = ?, audit_correction_requested_at = ${SQL_BEIJING_NOW} WHERE id = ? AND role != 'admin'`).bind((body.rejectReason || "").trim(), inquiryImagesJson, id).run();
        } else {
          await env.DB.prepare(`UPDATE users SET audit_status = 'approved', audit_reject_reason = '', audit_inquiry_images = '[]', audit_correction_requested_at = '' WHERE id = ? AND role != 'admin'`).bind(id).run();
        }
      }
      const nameMap = await lookupUsernamesByIds(env, body.userIds);
      const auditAction = body.action === "rejected" ? "audit_rejected" : body.action === "correction_required" ? "audit_correction" : "audit_approved";
      await writeAdminActionLogs(env, body.userIds.map((id) => {
        const uid = Number(id);
        return {
          adminUsername: admin.username,
          action: auditAction,
          targetUserId: Number.isFinite(uid) ? uid : null,
          targetUsername: nameMap.get(uid) || "",
          detail: (body.rejectReason || "").trim()
        };
      }));
      return ok({ updated: body.userIds.length }, cors);
    }
    if (path === "/api/admin/users/profile" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const userId = parseInt(body.userId || "", 10);
      if (!userId) return err("\u8BF7\u9009\u62E9\u7528\u6237", 400, cors);
      const qq = (body.qq || "").trim();
      const dcId = (body.dcId || "").trim();
      const discordHandle = (body.discordHandle || "").trim().replace(/^@+/, "");
      if (!qq || !dcId || !discordHandle) return err("\u8BF7\u586B\u5199\u5B8C\u6574\u7684 QQ \u53F7\u3001Discord \u7528\u6237\u540D\u4E0E Discord \u6570\u5B57 ID", 400, cors);
      const user = await env.DB.prepare(
        "SELECT id, username, audit_status, qq, dc_id, discord_handle FROM users WHERE id = ? AND role != 'admin'"
      ).bind(userId).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      if (qq === user.qq && dcId === user.dc_id && discordHandle === (user.discord_handle || "").trim()) {
        return err("\u4FE1\u606F\u672A\u53D8\u66F4", 400, cors);
      }
      const contactError = await validateMemberContactAvailable(env, qq, dcId, { excludeUserId: userId });
      if (contactError) return err(contactError, 403, cors);
      if (user.audit_status === "correction_required") {
        await env.DB.prepare(
          `UPDATE users SET qq = ?, dc_id = ?, discord_handle = ?, audit_status = 'pending', audit_reject_reason = '', audit_inquiry_images = '[]', audit_correction_requested_at = '' WHERE id = ?`
        ).bind(qq, dcId, discordHandle, userId).run();
      } else {
        await env.DB.prepare(`UPDATE users SET qq = ?, dc_id = ?, discord_handle = ? WHERE id = ?`).bind(qq, dcId, discordHandle, userId).run();
      }
      await writeAdminActionLog(env, {
        adminUsername: admin.username,
        action: "update_profile",
        targetUserId: userId,
        targetUsername: user.username,
        targetDcId: dcId,
        detail: `QQ/DC \u8D44\u6599\u5DF2\u66F4\u65B0${user.audit_status === "correction_required" ? "\uFF08\u66F4\u6B63\u540E\u91CD\u56DE\u5F85\u5BA1\uFF09" : ""}`,
        meta: {
          before: { qq: user.qq, dcId: user.dc_id, discordHandle: user.discord_handle || "" },
          after: { qq, dcId, discordHandle }
        }
      });
      return ok({ message: "\u7528\u6237\u4FE1\u606F\u5DF2\u66F4\u65B0", username: user.username, qq, dcId, discordHandle }, cors);
    }
    if (path === "/api/admin/users/ban" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      if (!body.userIds?.length) return err("\u8BF7\u9009\u62E9\u7528\u6237", 400, cors);
      for (const id of body.userIds) {
        if (body.action === "ban") {
          await env.DB.prepare(`UPDATE users SET ban_status = 'banned', ban_reason = ? WHERE id = ? AND role != 'admin'`).bind(body.banReason || "", id).run();
        } else {
          await env.DB.prepare(`UPDATE users SET ban_status = 'normal', ban_reason = '' WHERE id = ? AND role != 'admin'`).bind(id).run();
        }
      }
      const nameMap = await lookupUsernamesByIds(env, body.userIds);
      const banAction = body.action === "ban" ? "ban" : "unban";
      await writeAdminActionLogs(env, body.userIds.map((id) => {
        const uid = Number(id);
        return {
          adminUsername: admin.username,
          action: banAction,
          targetUserId: Number.isFinite(uid) ? uid : null,
          targetUsername: nameMap.get(uid) || "",
          detail: body.action === "ban" ? body.banReason || "" : ""
        };
      }));
      return ok({ updated: body.userIds.length }, cors);
    }
    if (path === "/api/admin/users/delete" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      if (!body.userIds?.length) return err("\u8BF7\u9009\u62E9\u7528\u6237", 400, cors);
      let deleted = 0;
      let skipped = 0;
      const nameMap = await lookupUsernamesByIds(env, body.userIds);
      const deletedLogs = [];
      for (const id of body.userIds) {
        const userId = Number(id);
        if (!Number.isFinite(userId)) {
          skipped += 1;
          continue;
        }
        const username = nameMap.get(userId) || "";
        const okDel = await deleteUserAccount(env, userId);
        if (okDel) {
          deleted += 1;
          deletedLogs.push({ userId, username });
        } else {
          skipped += 1;
        }
      }
      if (!deleted) return err("\u672A\u5220\u9664\u4EFB\u4F55\u8D26\u53F7\uFF08\u7BA1\u7406\u5458\u8D26\u53F7\u4E0D\u53EF\u5220\u9664\uFF09", 400, cors);
      await writeAdminActionLogs(env, deletedLogs.map((item) => ({
        adminUsername: admin.username,
        action: "delete_user",
        targetUserId: item.userId,
        targetUsername: item.username,
        detail: "\u7BA1\u7406\u5458\u540E\u53F0\u9500\u53F7"
      })));
      return ok({ deleted, skipped }, cors);
    }
    if (path === "/api/admin/users/trace" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const type = url.searchParams.get("type") || "ip";
      const value = url.searchParams.get("value") || "";
      if (!value) return err("\u8BF7\u8F93\u5165\u67E5\u8BE2\u503C", 400, cors);
      const field = type === "device" ? "device_id" : "public_ip";
      const { results } = await env.DB.prepare(
        `SELECT * FROM users WHERE ${field} = ? AND role != 'admin' LIMIT 500`
      ).bind(value).all();
      const userDtos = (results || []).map((u) => userDto(u));
      const geoMap = await lookupIpLocations(env, userDtos.map((u) => u.publicIp));
      return ok({
        users: userDtos.map((u) => ({
          ...u,
          publicIpLocation: resolvePublicIpLocation(u.publicIp, geoMap)
        }))
      }, cors);
    }
    if (path === "/api/admin/codes/batches" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const createdFrom = url.searchParams.get("createdFrom") || "";
      const createdTo = url.searchParams.get("createdTo") || "";
      const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
      const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") || "5", 10) || 5));
      const offset = (page - 1) * pageSize;
      let having = "";
      const binds = [];
      if (createdFrom) {
        having += ` AND date(MIN(created_at)) >= date(?)`;
        binds.push(createdFrom);
      }
      if (createdTo) {
        having += ` AND date(MIN(created_at)) <= date(?)`;
        binds.push(createdTo);
      }
      const groupSql = `
        SELECT batch_id AS batchId
        FROM activation_codes
        WHERE batch_id IS NOT NULL AND batch_id != ''
        GROUP BY batch_id
        HAVING 1=1${having}`;
      const countRow = await env.DB.prepare(`SELECT COUNT(*) AS total FROM (${groupSql})`).bind(...binds).first();
      const total = Number(countRow?.total ?? 0);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const listSql = `
        SELECT
          batch_id AS batchId,
          MAX(remark) AS remark,
          MIN(created_at) AS createdAt,
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'unused' AND claimed_device_id IS NULL AND claimed_user_id IS NULL THEN 1 ELSE 0 END) AS unusedCount,
          SUM(CASE WHEN status = 'claimed' OR (status = 'unused' AND (claimed_device_id IS NOT NULL OR claimed_user_id IS NOT NULL)) THEN 1 ELSE 0 END) AS claimedCount,
          SUM(CASE WHEN status = 'bound' THEN 1 ELSE 0 END) AS boundCount,
          SUM(CASE WHEN status = 'invalidated' THEN 1 ELSE 0 END) AS invalidatedCount
        FROM activation_codes
        WHERE batch_id IS NOT NULL AND batch_id != ''
        GROUP BY batch_id
        HAVING 1=1${having}
        ORDER BY MIN(id) DESC
        LIMIT ? OFFSET ?`;
      const { results } = await env.DB.prepare(listSql).bind(...binds, pageSize, offset).all();
      const batches = (results || []).map((row) => ({
        batchId: String(row.batchId),
        remark: String(row.remark || ""),
        createdAt: String(row.createdAt || ""),
        total: Number(row.total ?? 0),
        unusedCount: Number(row.unusedCount ?? 0),
        claimedCount: Number(row.claimedCount ?? 0),
        boundCount: Number(row.boundCount ?? 0),
        invalidatedCount: Number(row.invalidatedCount ?? 0)
      }));
      return ok({ batches, pagination: { page, pageSize, total, totalPages } }, cors);
    }
    if (path === "/api/admin/codes" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const keyword = url.searchParams.get("keyword") || "";
      const status = url.searchParams.get("status") || "";
      const createdFrom = url.searchParams.get("createdFrom") || "";
      const createdTo = url.searchParams.get("createdTo") || "";
      const batchId = url.searchParams.get("batchId") || "";
      const claimOrigin = url.searchParams.get("claimOrigin") || "";
      const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
      const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") || "20", 10) || 20));
      const offset = (page - 1) * pageSize;
      const fromJoin = `
        FROM activation_codes c
        LEFT JOIN users u ON u.id = COALESCE(c.claimed_user_id, c.bound_user_id)
        LEFT JOIN user_device_codes udc ON udc.code = c.code AND udc.status = 'active'`;
      let where = ` WHERE 1=1`;
      const binds = [];
      if (status === "claimed") {
        where += ` AND (c.status = 'claimed' OR (c.status = 'unused' AND (c.claimed_device_id IS NOT NULL OR c.claimed_user_id IS NOT NULL)))`;
      } else if (status === "unused") {
        where += ` AND c.status = 'unused' AND c.claimed_device_id IS NULL AND c.claimed_user_id IS NULL`;
      } else if (status) {
        where += ` AND c.status = ?`;
        binds.push(status);
      }
      if (keyword) {
        const kw = `%${keyword.toUpperCase()}%`;
        const kwUser = `%${keyword}%`;
        where += ` AND (c.code LIKE ? OR c.bound_username LIKE ? OR u.username LIKE ? OR u.qq LIKE ? OR u.dc_id LIKE ?)`;
        binds.push(kw, kwUser, kwUser, kwUser, kwUser);
      }
      if (createdFrom) {
        where += ` AND date(c.created_at) >= date(?)`;
        binds.push(createdFrom);
      }
      if (createdTo) {
        where += ` AND date(c.created_at) <= date(?)`;
        binds.push(createdTo);
      }
      if (batchId) {
        where += ` AND c.batch_id = ?`;
        binds.push(batchId);
      }
      if (claimOrigin === "default") {
        where += ` AND udc.id IS NOT NULL AND (udc.claim_origin = 'default' OR (udc.claim_origin IS NULL AND udc.source = 'auto'))`;
      } else if (claimOrigin === "apply_auto") {
        where += ` AND udc.claim_origin = 'apply_auto'`;
      } else if (claimOrigin === "apply_manual") {
        where += ` AND (udc.claim_origin = 'apply_manual' OR (udc.claim_origin IS NULL AND udc.source = 'approved'))`;
      } else if (claimOrigin === "apply") {
        where += ` AND (
          udc.claim_origin IN ('apply_auto', 'apply_manual')
          OR (udc.claim_origin IS NULL AND udc.source = 'approved')
        )`;
      }
      const countRow = await env.DB.prepare(`SELECT COUNT(*) AS total ${fromJoin}${where}`).bind(...binds).first();
      const total = Number(countRow?.total ?? 0);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const listSql = `
        SELECT c.*,
          u.username AS claim_username, u.qq AS claim_qq, u.dc_id AS claim_dc_id,
          COALESCE(NULLIF(udc.device_id, ''), NULLIF(c.claimed_device_id, ''), '') AS slot_device_id,
          udc.source AS udc_source, udc.claim_origin AS udc_claim_origin
        ${fromJoin}${where} ORDER BY c.id DESC LIMIT ? OFFSET ?`;
      const listBinds = [...binds, pageSize, offset];
      const { results } = await env.DB.prepare(listSql).bind(...listBinds).all();
      const codes = (results || []).map((row) => {
        const c = row;
        const claimUser = row.claim_username ? { username: String(row.claim_username), qq: String(row.claim_qq || ""), dc_id: String(row.claim_dc_id || "") } : null;
        const udcSource = String(row.udc_source || "");
        const udcClaimOrigin = row.udc_claim_origin ? String(row.udc_claim_origin) : null;
        return {
          ...codeAdminDto(c, claimUser, String(row.slot_device_id || "")),
          source: udcSource,
          claimOrigin: udcClaimOrigin,
          sourceLabel: udcSource || udcClaimOrigin ? deviceCodeSourceLabel(udcSource, udcClaimOrigin) : "",
          sourceCategory: udcSource || udcClaimOrigin ? deviceCodeSourceCategory(udcSource, udcClaimOrigin) : "",
          applyChannelLabel: udcSource || udcClaimOrigin ? deviceCodeApplyChannelLabel(udcSource, udcClaimOrigin) : ""
        };
      });
      return ok({ codes, pagination: { page, pageSize, total, totalPages } }, cors);
    }
    if (path === "/api/admin/codes/generate" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const count = Math.min(Math.max(body.count || 1, 1), 500);
      const batchId = generateBatchId();
      const remark = body.remark?.trim() || "";
      const generated = [];
      for (let i = 0; i < count; i++) {
        let code = generateCode(16);
        for (let t = 0; t < 5; t++) {
          const dup = await env.DB.prepare("SELECT id FROM activation_codes WHERE code = ?").bind(code).first();
          if (!dup) break;
          code = generateCode(16);
        }
        await env.DB.prepare(`INSERT INTO activation_codes (code, remark, batch_id) VALUES (?, ?, ?)`).bind(code, remark, batchId).run();
        generated.push({ code });
      }
      return ok({ codes: generated, count: generated.length, batchId, remark }, cors);
    }
    if (path === "/api/admin/codes/invalidate" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const ids = body.codeIds?.length ? body.codeIds : body.codeId ? [body.codeId] : [];
      if (!ids.length) return err("\u8BF7\u9009\u62E9\u6FC0\u6D3B\u7801", 400, cors);
      let updated = 0;
      const skippedInvalid = [];
      const skippedFailed = [];
      const notFound = [];
      for (const id of ids) {
        const codeId = parseInt(String(id), 10);
        if (!codeId) {
          notFound.push(id);
          continue;
        }
        const result2 = await invalidateActivationCodeById(env, codeId);
        if (result2.ok) {
          updated += 1;
          continue;
        }
        if (result2.error === "\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728") {
          notFound.push(id);
          continue;
        }
        if (result2.error === "\u6FC0\u6D3B\u7801\u5DF2\u4F5C\u5E9F") {
          const row = await env.DB.prepare("SELECT code FROM activation_codes WHERE id = ?").bind(codeId).first();
          skippedInvalid.push(row?.code || id);
          continue;
        }
        skippedFailed.push({ code: id, error: result2.error });
      }
      return ok({ updated, skippedInvalid, skippedFailed, notFound }, cors);
    }
    if (path === "/api/admin/codes/distribute" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const codeId = parseInt(String(body.codeId || ""), 10);
      const username = (body.username || "").trim();
      if (!codeId) return err("\u8BF7\u9009\u62E9\u6FC0\u6D3B\u7801", 400, cors);
      if (!username) return err("\u8BF7\u8F93\u5165\u76EE\u6807\u8D26\u53F7", 400, cors);
      const result2 = await adminDistributeActivationCode(env, codeId, username);
      if (!result2.ok) return err(result2.error, 400, cors);
      return ok({
        message: `\u5DF2\u5C06\u6FC0\u6D3B\u7801 ${result2.code} \u5206\u53D1\u7ED9\u7528\u6237 ${result2.username}`,
        code: result2.code,
        username: result2.username
      }, cors);
    }
    if (path === "/api/admin/codes/delete" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const ids = body.codeIds?.length ? body.codeIds : body.codeId ? [body.codeId] : [];
      if (!ids.length) return err("\u8BF7\u9009\u62E9\u6FC0\u6D3B\u7801", 400, cors);
      const result2 = await deleteActivationCodesByIds(
        env,
        ids.map((id) => parseInt(String(id), 10)).filter((id) => id > 0)
      );
      return ok(result2, cors);
    }
    if (path === "/api/admin/codes/unbind-device" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const codeId = parseInt(String(body.codeId || ""), 10);
      if (!codeId) return err("\u8BF7\u9009\u62E9\u6FC0\u6D3B\u7801", 400, cors);
      const result2 = await unbindActivationCodeDevice(env, codeId);
      if (!result2.ok) return err(result2.error, 400, cors);
      return ok({ message: "\u5DF2\u89E3\u7ED1\u8BBE\u5907" }, cors);
    }
    if (path === "/api/admin/codes/lookup" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const code = (url.searchParams.get("code") || "").trim().toUpperCase();
      if (!code) return err("\u8BF7\u8F93\u5165\u6FC0\u6D3B\u7801", 400, cors);
      const row = await env.DB.prepare("SELECT * FROM activation_codes WHERE code = ?").bind(code).first();
      if (!row) return err("\u6FC0\u6D3B\u7801\u4E0D\u5B58\u5728", 404, cors);
      let boundUser = null;
      let claimUser = null;
      const uid = row.claimed_user_id || row.bound_user_id;
      if (uid) {
        const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(uid).first();
        if (u) {
          const dto = userDto(u);
          if (row.status === "bound") boundUser = dto;
          else claimUser = dto;
        }
      }
      if (row.bound_user_id && !boundUser) {
        const u = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(row.bound_user_id).first();
        if (u) boundUser = userDto(u);
      }
      const slotRow = await env.DB.prepare(
        `SELECT device_id FROM user_device_codes WHERE code = ? AND status = 'active' LIMIT 1`
      ).bind(code).first();
      const boundDeviceId = resolveActivationCodeBoundDeviceId(
        row,
        slotRow?.device_id || ""
      );
      return ok({
        code: row.code,
        status: row.status,
        displayStatus: codeDisplayStatus(row),
        boundUsername: row.bound_username || (boundUser?.username ?? ""),
        boundUser,
        claimUser,
        remark: row.remark || "",
        claimedAt: row.claimed_at || "",
        boundAt: row.bound_at || "",
        boundDeviceId,
        canUnbindDevice: !!boundDeviceId && row.status !== "invalidated",
        expiresAt: computeActivationCodeExpiresAt(row),
        expiresExpired: isActivationCodePastExpiry(row)
      }, cors);
    }
    if (path === "/api/reports/submit" && request.method === "POST") {
      const jwt = await requireUser(env, request, cors);
      if (jwt instanceof Response) return jwt;
      const bannedUser = await env.DB.prepare("SELECT ban_status FROM users WHERE id = ?").bind(jwt.sub).first();
      if (bannedUser?.ban_status === "banned") return err("\u8D26\u53F7\u5DF2\u5C01\u7981\uFF0C\u6682\u65E0\u6CD5\u63D0\u4EA4\u4E3E\u62A5", 403, cors);
      const body = await readJson(request);
      let payload;
      try {
        payload = validateReportPayload(body);
      } catch (e) {
        return err(e instanceof Error ? e.message : "\u4E3E\u62A5\u4FE1\u606F\u65E0\u6548", 400, cors);
      }
      const reporter = await env.DB.prepare("SELECT username FROM users WHERE id = ?").bind(jwt.sub).first();
      const reporterUsername = reporter?.username || jwt.username || "";
      await env.DB.prepare(
        `INSERT INTO user_reports (
          reporter_user_id, reporter_username, report_type,
          suspect_qq, suspect_dc_id, suspect_platform_info,
          description, evidence_images
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        jwt.sub,
        reporterUsername,
        payload.reportType,
        payload.suspectQq,
        payload.suspectDcId,
        payload.suspectPlatformInfo,
        payload.description,
        JSON.stringify(payload.evidenceImages)
      ).run();
      return ok({ message: "\u4E3E\u62A5\u5DF2\u63D0\u4EA4\uFF0C\u611F\u8C22\u4F60\u7684\u53CD\u9988" }, cors);
    }
    if (path === "/api/admin/reports" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const status = (url.searchParams.get("status") || "").trim();
      const keyword = (url.searchParams.get("keyword") || "").trim();
      const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
      const pageSize = Math.min(50, Math.max(1, parseInt(url.searchParams.get("pageSize") || "20", 10) || 20));
      const offset = (page - 1) * pageSize;
      let where = " WHERE 1=1";
      const binds = [];
      if (status) {
        where += " AND status = ?";
        binds.push(status);
      }
      if (keyword) {
        const kw = `%${keyword}%`;
        where += ` AND (
          reporter_username LIKE ? OR suspect_qq LIKE ? OR suspect_dc_id LIKE ?
          OR suspect_platform_info LIKE ? OR description LIKE ?
        )`;
        binds.push(kw, kw, kw, kw, kw);
      }
      const countRow = await env.DB.prepare(`SELECT COUNT(*) AS total FROM user_reports${where}`).bind(...binds).first();
      const total = Number(countRow?.total ?? 0);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const { results } = await env.DB.prepare(
        `SELECT * FROM user_reports${where} ORDER BY id DESC LIMIT ? OFFSET ?`
      ).bind(...binds, pageSize, offset).all();
      const reports = (results || []).map((row) => reportAdminDto(row));
      return ok({ reports, pagination: { page, pageSize, total, totalPages } }, cors);
    }
    if (path === "/api/admin/reports/update" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const reportId = parseInt(String(body.reportId || ""), 10);
      if (!reportId) return err("\u8BF7\u9009\u62E9\u4E3E\u62A5\u8BB0\u5F55", 400, cors);
      let update;
      try {
        update = validateReportStatusUpdate(body);
      } catch (e) {
        return err(e instanceof Error ? e.message : "\u5904\u7406\u4FE1\u606F\u65E0\u6548", 400, cors);
      }
      const row = await env.DB.prepare("SELECT id FROM user_reports WHERE id = ?").bind(reportId).first();
      if (!row) return err("\u4E3E\u62A5\u8BB0\u5F55\u4E0D\u5B58\u5728", 404, cors);
      await env.DB.prepare(
        `UPDATE user_reports SET status = ?, admin_note = ? WHERE id = ?`
      ).bind(update.status, update.adminNote, reportId).run();
      return ok({ message: "\u5DF2\u66F4\u65B0\u4E3E\u62A5\u72B6\u6001" }, cors);
    }
    if (path === "/api/admin/device-code-applications" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const status = (url.searchParams.get("status") || "").trim();
      const keyword = (url.searchParams.get("keyword") || "").trim();
      let where = " WHERE 1=1";
      const binds = [];
      if (status) {
        where += " AND status = ?";
        binds.push(status);
      }
      if (keyword) {
        const kw = `%${keyword}%`;
        where += " AND (username LIKE ? OR reason LIKE ?)";
        binds.push(kw, kw);
      }
      const { results } = await env.DB.prepare(
        `SELECT * FROM device_code_applications${where} ORDER BY id DESC LIMIT 200`
      ).bind(...binds).all();
      const applications = (results || []).map(
        (row) => deviceCodeApplicationAdminDto(row)
      );
      return ok({ applications }, cors);
    }
    if (path === "/api/admin/device-code-applications/review" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const applicationId = parseInt(String(body.applicationId || ""), 10);
      const action = (body.action || "").trim();
      if (!applicationId) return err("\u8BF7\u9009\u62E9\u7533\u8BF7\u8BB0\u5F55", 400, cors);
      if (action !== "approve" && action !== "reject") return err("\u65E0\u6548\u7684\u64CD\u4F5C", 400, cors);
      const app = await env.DB.prepare("SELECT * FROM device_code_applications WHERE id = ?").bind(applicationId).first();
      if (!app) return err("\u7533\u8BF7\u8BB0\u5F55\u4E0D\u5B58\u5728", 404, cors);
      if (app.status !== "pending") return err("\u8BE5\u7533\u8BF7\u5DF2\u5904\u7406", 400, cors);
      const adminNote = (body.adminNote || "").trim();
      if (action === "reject") {
        await env.DB.prepare(
          `UPDATE device_code_applications SET status = 'rejected', admin_note = ?, reviewed_at = ${SQL_BEIJING_NOW} WHERE id = ?`
        ).bind(adminNote, applicationId).run();
        return ok({ message: "\u5DF2\u9A73\u56DE\u7533\u8BF7" }, cors);
      }
      let grantCount = Math.floor(Number(body.approvedCount ?? app.requested_count));
      if (!Number.isFinite(grantCount) || grantCount < 1) grantCount = app.requested_count;
      grantCount = Math.min(grantCount, app.requested_count, MAX_MANUAL_APPLY_COUNT_PER_REQUEST);
      const user = await env.DB.prepare("SELECT username FROM users WHERE id = ?").bind(app.user_id).first();
      if (!user) return err("\u7528\u6237\u4E0D\u5B58\u5728", 404, cors);
      const grantedCodes = [];
      for (let i = 0; i < grantCount; i++) {
        const codeRow = await allocateUnusedActivationCode(env);
        if (!codeRow) return err(`\u6FC0\u6D3B\u7801\u4E0D\u8DB3\uFF0C\u4EC5\u6210\u529F\u53D1\u653E ${grantedCodes.length} \u4E2A`, 404, cors);
        await assignDeviceCodeToUser(env, app.user_id, user.username, codeRow.code, "approved", "apply_manual");
        grantedCodes.push(codeRow.code);
      }
      await env.DB.prepare(
        `UPDATE device_code_applications SET status = 'approved', admin_note = ?, approved_count = ?,
         reviewed_at = ${SQL_BEIJING_NOW} WHERE id = ?`
      ).bind(adminNote, grantedCodes.length, applicationId).run();
      return ok({
        message: `\u5DF2\u901A\u8FC7\u5E76\u53D1\u653E ${grantedCodes.length} \u4E2A\u8BBE\u5907\u6FC0\u6D3B\u7801`,
        codes: grantedCodes
      }, cors);
    }
    if (path === "/api/admin/unban-applications" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const status = (url.searchParams.get("status") || "").trim();
      const keyword = (url.searchParams.get("keyword") || "").trim();
      let where = " WHERE 1=1";
      const binds = [];
      if (status) {
        where += " AND status = ?";
        binds.push(status);
      }
      if (keyword) {
        const kw = `%${keyword}%`;
        where += " AND (username LIKE ? OR reason LIKE ? OR corrected_qq LIKE ? OR corrected_dc_id LIKE ?)";
        binds.push(kw, kw, kw, kw);
      }
      const { results } = await env.DB.prepare(
        `SELECT * FROM unban_applications${where} ORDER BY id DESC LIMIT 200`
      ).bind(...binds).all();
      const applications = (results || []).map(
        (row) => unbanApplicationAdminDto(row)
      );
      return ok({ applications }, cors);
    }
    if (path === "/api/admin/unban-applications/review" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const applicationId = parseInt(String(body.applicationId || ""), 10);
      const action = (body.action || "").trim();
      if (!applicationId) return err("\u8BF7\u9009\u62E9\u7533\u8BF7\u8BB0\u5F55", 400, cors);
      if (action !== "approve" && action !== "reject") return err("\u65E0\u6548\u7684\u64CD\u4F5C", 400, cors);
      const app = await env.DB.prepare("SELECT * FROM unban_applications WHERE id = ?").bind(applicationId).first();
      if (!app) return err("\u7533\u8BF7\u8BB0\u5F55\u4E0D\u5B58\u5728", 404, cors);
      if (app.status !== "pending") return err("\u8BE5\u7533\u8BF7\u5DF2\u5904\u7406", 400, cors);
      const adminNote = (body.adminNote || "").trim();
      if (action === "reject") {
        await env.DB.prepare(
          `UPDATE unban_applications SET status = 'rejected', admin_note = ?, reviewed_at = ${SQL_BEIJING_NOW} WHERE id = ?`
        ).bind(adminNote, applicationId).run();
        await writeAdminActionLog(env, {
          adminUsername: admin.username,
          action: "unban_reject",
          targetUserId: app.user_id,
          targetUsername: app.username,
          detail: adminNote || "\u9A73\u56DE\u89E3\u5C01\u7533\u8BF7",
          meta: { applicationId }
        });
        return ok({ message: "\u5DF2\u9A73\u56DE\u89E3\u5C01\u7533\u8BF7" }, cors);
      }
      try {
        await approveUnbanApplication(env, applicationId, adminNote);
      } catch (e) {
        return err(e instanceof Error ? e.message : "\u5904\u7406\u5931\u8D25", 400, cors);
      }
      await writeAdminActionLog(env, {
        adminUsername: admin.username,
        action: "unban_approve",
        targetUserId: app.user_id,
        targetUsername: app.username,
        detail: adminNote || "\u901A\u8FC7\u89E3\u5C01\u7533\u8BF7",
        meta: { applicationId }
      });
      return ok({ message: "\u5DF2\u901A\u8FC7\u89E3\u5C01\u7533\u8BF7\uFF0C\u8D26\u53F7\u5DF2\u89E3\u5C01\uFF1BQQ / DC \u4FE1\u606F\u5DF2\u6309\u7533\u8BF7\u5185\u5BB9\u66F4\u65B0\uFF0C\u6210\u5458\u4FE1\u606F\u5F85\u91CD\u65B0\u5BA1\u6838" }, cors);
    }
    if (path === "/api/admin/action-logs" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const data = await listAdminActionLogs(env, {
        keyword: url.searchParams.get("keyword") || "",
        action: url.searchParams.get("action") || "",
        page: parseInt(url.searchParams.get("page") || "1", 10) || 1,
        pageSize: parseInt(url.searchParams.get("pageSize") || "20", 10) || 20
      });
      return ok(data, cors);
    }
    if (path === "/api/admin/discord/member-events" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const data = await listMemberEvents(env, {
        keyword: url.searchParams.get("keyword") || "",
        eventType: url.searchParams.get("eventType") || "",
        page: parseInt(url.searchParams.get("page") || "1", 10) || 1,
        pageSize: parseInt(url.searchParams.get("pageSize") || "20", 10) || 20
      });
      return ok(data, cors);
    }
    if (path === "/api/admin/discord/member-events/sync" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      if (!isDiscordBotConfigured(env)) return err("\u672A\u914D\u7F6E Discord Bot", 400, cors);
      const body = await readJson(request);
      const result2 = await syncDiscordMemberEvents(env, {
        memberBatches: body.memberBatches || 5
      });
      if (!result2.ok) return err(result2.message, 400, cors);
      return ok(result2, cors);
    }
    if (path === "/api/admin/discord/members" && request.method === "GET") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      if (!isDiscordBotConfigured(env)) {
        return err("\u672A\u914D\u7F6E Discord Bot\uFF08DISCORD_BOT_TOKEN / DISCORD_GUILD_ID\uFF09", 400, cors);
      }
      const keyword = (url.searchParams.get("keyword") || "").trim().replace(/^@+/, "");
      const roleFilter = (url.searchParams.get("roleFilter") || "all").trim();
      const after = (url.searchParams.get("after") || "").trim();
      const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10) || 50));
      const hideBots = url.searchParams.get("hideBots") !== "0";
      const rolesRes = await fetchGuildRoles(env);
      if (!rolesRes.ok) {
        return err(discordModerationErrorHint(rolesRes.status, rolesRes.message), rolesRes.status || 502, cors);
      }
      let rawMembers = [];
      let nextAfter = null;
      let filterScanNote = "";
      if (keyword && isDiscordSnowflakeId(keyword)) {
        const one = await fetchGuildMemberById(env, keyword);
        if (!one.ok) {
          return err(discordModerationErrorHint(one.status, one.message), one.status || 502, cors);
        }
        rawMembers = one.data ? [one.data] : [];
        nextAfter = null;
      } else if (keyword) {
        const searched = await searchGuildMembersByQuery(env, keyword, Math.min(100, limit));
        if (!searched.ok) {
          return err(discordModerationErrorHint(searched.status, searched.message), searched.status || 502, cors);
        }
        rawMembers = searched.data;
        nextAfter = null;
      } else if (roleFilter === "none" || roleFilter === "none_linked") {
        const pageSize = 1e3;
        const maxPages = 2;
        const matched = [];
        let cursor = after;
        let pages = 0;
        let scannedMembers = 0;
        let lastNext = null;
        while (pages < maxPages) {
          const page = await fetchGuildMembersPage(env, { after: cursor, limit: pageSize });
          if (!page.ok) {
            return err(discordModerationErrorHint(page.status, page.message), page.status || 502, cors);
          }
          pages += 1;
          scannedMembers += page.data.members.length;
          for (const m of page.data.members) {
            const dto = mapMembersToDto([m], rolesRes.data, env)[0];
            if (!dto) continue;
            if (hideBots && dto.bot) continue;
            if (dto.hasLumiRole) continue;
            matched.push(m);
          }
          lastNext = page.data.nextAfter;
          if (!page.data.nextAfter) break;
          cursor = page.data.nextAfter;
        }
        rawMembers = matched;
        nextAfter = lastNext;
        filterScanNote = nextAfter ? `\u672C\u8F6E\u626B\u7EA6 ${scannedMembers} \u4EBA\uFF0C\u65E0\u8EAB\u4EFD\u7EC4 ${matched.length} \u4EBA\uFF1B\u7EE7\u7EED\u6DF1\u626B\u4E2D\u2026` : `\u5DF2\u626B\u81F3\u5217\u8868\u672B\u5C3E\uFF08\u7EA6 ${scannedMembers} \u4EBA\uFF09\uFF0C\u672C\u8F6E\u65E0\u8EAB\u4EFD\u7EC4 ${matched.length} \u4EBA`;
      } else {
        const page = await fetchGuildMembersPage(env, { after, limit: Math.min(1e3, Math.max(limit, 100)) });
        if (!page.ok) {
          return err(discordModerationErrorHint(page.status, page.message), page.status || 502, cors);
        }
        rawMembers = page.data.members;
        nextAfter = page.data.nextAfter;
      }
      let members = mapMembersToDto(rawMembers, rolesRes.data, env);
      if (hideBots) members = members.filter((m) => !m.bot);
      if (roleFilter === "lumi") members = members.filter((m) => m.hasLumiRole);
      if (roleFilter === "none" || roleFilter === "none_linked") {
        members = members.filter((m) => !m.hasLumiRole);
      }
      const normalizeKey = /* @__PURE__ */ __name2((value) => value.trim().toLowerCase(), "normalizeKey");
      const linkedByDcId = /* @__PURE__ */ new Map();
      const linkedByHandle = /* @__PURE__ */ new Map();
      const linkedByDisplay = /* @__PURE__ */ new Map();
      const linkedByLegacyDcText = /* @__PURE__ */ new Map();
      const nameKeys = /* @__PURE__ */ new Set();
      for (const m of members) {
        [m.username, m.globalName, m.nick, m.displayName].forEach((x) => {
          const k = normalizeKey(x || "");
          if (k) nameKeys.add(k);
        });
      }
      const dcIds = members.map((m) => m.dcId).filter(Boolean);
      const nameList = [...nameKeys];
      const putIfAbsent = /* @__PURE__ */ __name2((map, key, info) => {
        const k = normalizeKey(key);
        if (!k || map.has(k)) return;
        map.set(k, info);
      }, "putIfAbsent");
      const ingestRows = /* @__PURE__ */ __name2((rows) => {
        for (const row of rows) {
          const base = {
            userId: row.id,
            username: row.username,
            qq: normalizeQq(row.qq || ""),
            publicIp: (row.public_ip || "").trim(),
            publicIpLocation: "",
            sameIpUsernames: [],
            deviceId: (row.device_id || "").trim(),
            deviceCodes: [],
            sameDeviceUsernames: [],
            banStatus: row.ban_status,
            auditStatus: row.audit_status,
            matchType: "dc_id",
            matchLabel: ""
          };
          const dc = (row.dc_id || "").trim();
          const handle = (row.discord_handle || "").trim();
          const display = (row.discord_display_name || "").trim();
          if (dc && isDiscordSnowflakeId(dc)) {
            putIfAbsent(linkedByDcId, dc, {
              ...base,
              matchType: "dc_id",
              matchLabel: "\u6388\u6743\u91C7\u96C6\u5339\u914D"
            });
          } else if (dc) {
            putIfAbsent(linkedByLegacyDcText, dc, {
              ...base,
              matchType: "legacy_dc_text",
              matchLabel: "\u624B\u586B DC \u5339\u914D"
            });
          }
          if (handle) {
            putIfAbsent(linkedByHandle, handle, {
              ...base,
              matchType: "handle",
              matchLabel: "\u624B\u586B\u7528\u6237\u540D\u5339\u914D"
            });
          }
          if (display) {
            putIfAbsent(linkedByDisplay, display, {
              ...base,
              matchType: "display_name",
              matchLabel: "\u624B\u586B\u6635\u79F0\u5339\u914D"
            });
          }
        }
      }, "ingestRows");
      const chunkSize = 40;
      const runChunked = /* @__PURE__ */ __name2(async (columnExpr, values) => {
        for (let i = 0; i < values.length; i += chunkSize) {
          const chunk = values.slice(i, i + chunkSize);
          if (!chunk.length) continue;
          const placeholders = chunk.map(() => "?").join(",");
          const { results } = await env.DB.prepare(
            `SELECT id, username, qq, dc_id, discord_handle, discord_display_name, ban_status, audit_status, public_ip, device_id
             FROM users
             WHERE role != 'admin' AND ${columnExpr} IN (${placeholders})`
          ).bind(...chunk).all();
          ingestRows(results || []);
        }
      }, "runChunked");
      if (dcIds.length) {
        await runChunked("dc_id", dcIds);
      }
      if (nameList.length) {
        await runChunked(`lower(TRIM(COALESCE(discord_handle, '')))`, nameList);
        await runChunked(`lower(TRIM(COALESCE(discord_display_name, '')))`, nameList);
        await runChunked(`lower(TRIM(COALESCE(dc_id, '')))`, nameList);
      }
      const resolveLinkedUser = /* @__PURE__ */ __name2((m) => {
        const byId = linkedByDcId.get(normalizeKey(m.dcId));
        if (byId) return byId;
        const uname = normalizeKey(m.username || "");
        if (uname) {
          const byHandle = linkedByHandle.get(uname);
          if (byHandle) return byHandle;
          const byLegacy = linkedByLegacyDcText.get(uname);
          if (byLegacy) return byLegacy;
        }
        return null;
      }, "resolveLinkedUser");
      const botRes = await fetchBoundBotInfo(env);
      let trackingMap = await getNoRoleTrackingMap(env, members.map((m) => m.dcId));
      if ((roleFilter === "none" || roleFilter === "none_linked") && members.length) {
        trackingMap = await syncNoRoleTrackingForMembers(env, members);
      }
      const qqMap = await getDiscordMemberQqMap(env, members.map((m) => m.dcId));
      const linkedForMeta = [];
      const seenLinkedIds = /* @__PURE__ */ new Set();
      for (const m of members) {
        const linked = resolveLinkedUser(m);
        if (!linked || seenLinkedIds.has(linked.userId)) continue;
        seenLinkedIds.add(linked.userId);
        linkedForMeta.push(linked);
      }
      const codeMap = await mapDeviceCodesByUserIds(env, linkedForMeta.map((u) => u.userId));
      for (const linked of linkedForMeta) {
        const slots = codeMap.get(linked.userId) || [];
        linked.deviceCodes = slots.map((s) => String(s.code || "").toUpperCase()).filter(Boolean).slice(0, 6);
        const boundDevice = slots.map((s) => (s.device_id || "").trim()).find(Boolean) || "";
        if (boundDevice) linked.deviceId = boundDevice;
      }
      const ipList = [...new Set(
        linkedForMeta.map((u) => u.publicIp).filter((ip) => ip && ip !== "unknown")
      )];
      const deviceList = [...new Set(
        linkedForMeta.map((u) => u.deviceId).filter(Boolean)
      )];
      const geoMap = ipList.length ? await lookupIpLocations(env, ipList) : /* @__PURE__ */ new Map();
      const sameIpMap = /* @__PURE__ */ new Map();
      for (let i = 0; i < ipList.length; i += chunkSize) {
        const chunk = ipList.slice(i, i + chunkSize);
        if (!chunk.length) continue;
        const placeholders = chunk.map(() => "?").join(",");
        const { results } = await env.DB.prepare(
          `SELECT username, public_ip FROM users
           WHERE role != 'admin' AND TRIM(COALESCE(public_ip, '')) IN (${placeholders})
           ORDER BY id DESC LIMIT 200`
        ).bind(...chunk).all();
        for (const row of results || []) {
          const ip = (row.public_ip || "").trim();
          if (!ip) continue;
          const list = sameIpMap.get(ip) || [];
          if (list.indexOf(row.username) < 0) list.push(row.username);
          sameIpMap.set(ip, list);
        }
      }
      const sameDeviceMap = /* @__PURE__ */ new Map();
      const pushSameDevice = /* @__PURE__ */ __name2((deviceId, username) => {
        const id = (deviceId || "").trim();
        const name = (username || "").trim();
        if (!id || !name) return;
        const list = sameDeviceMap.get(id) || [];
        if (list.indexOf(name) < 0) list.push(name);
        sameDeviceMap.set(id, list);
      }, "pushSameDevice");
      for (let i = 0; i < deviceList.length; i += chunkSize) {
        const chunk = deviceList.slice(i, i + chunkSize);
        if (!chunk.length) continue;
        const placeholders = chunk.map(() => "?").join(",");
        const { results: byLogin } = await env.DB.prepare(
          `SELECT username, device_id FROM users
           WHERE role != 'admin' AND TRIM(COALESCE(device_id, '')) IN (${placeholders})
           ORDER BY id DESC LIMIT 200`
        ).bind(...chunk).all();
        for (const row of byLogin || []) pushSameDevice(row.device_id, row.username);
        const { results: bySlot } = await env.DB.prepare(
          `SELECT u.username, udc.device_id
           FROM user_device_codes udc
           INNER JOIN users u ON u.id = udc.user_id
           WHERE udc.status = 'active' AND u.role != 'admin'
             AND TRIM(COALESCE(udc.device_id, '')) IN (${placeholders})
           ORDER BY udc.id DESC LIMIT 200`
        ).bind(...chunk).all();
        for (const row of bySlot || []) pushSameDevice(row.device_id, row.username);
      }
      const attachTraceMeta = /* @__PURE__ */ __name2((linked) => {
        if (!linked) return null;
        const ip = linked.publicIp;
        const deviceId = linked.deviceId;
        const ipPeers = (sameIpMap.get(ip) || []).filter((name) => name !== linked.username).slice(0, 8);
        const devicePeers = (sameDeviceMap.get(deviceId) || []).filter((name) => name !== linked.username).slice(0, 8);
        return {
          ...linked,
          publicIpLocation: resolvePublicIpLocation(ip, geoMap),
          sameIpUsernames: ipPeers,
          sameDeviceUsernames: devicePeers
        };
      }, "attachTraceMeta");
      let enriched = members.map((m) => {
        const track = trackingMap.get(m.dcId);
        const linkedUser = attachTraceMeta(resolveLinkedUser(m));
        const manualQq = qqMap.get(m.dcId) || "";
        const qq = linkedUser && linkedUser.qq || manualQq || "";
        return {
          ...m,
          qq,
          qqSource: linkedUser && linkedUser.qq ? "account" : manualQq ? "manual" : "",
          publicIp: linkedUser?.publicIp || "",
          publicIpLocation: linkedUser?.publicIpLocation || "",
          sameIpUsernames: linkedUser?.sameIpUsernames || [],
          deviceId: linkedUser?.deviceId || "",
          deviceCodes: linkedUser?.deviceCodes || [],
          sameDeviceUsernames: linkedUser?.sameDeviceUsernames || [],
          linkedUser,
          noRolePolicy: track ? {
            entryCount: track.entry_count,
            status: track.status,
            graceDeadlineAt: track.grace_deadline_at,
            kickCount: track.kick_count,
            lastAction: track.last_action,
            lastActionDetail: track.last_action_detail
          } : null
        };
      });
      if (roleFilter === "none_linked") {
        enriched = enriched.filter((m) => !!m.linkedUser);
      }
      if (roleFilter === "none" || roleFilter === "none_linked") {
        enriched = enriched.filter((m) => !m.hasLumiRole);
      }
      return ok({
        members: enriched,
        roles: rolesRes.data,
        nextAfter,
        filterScanNote: filterScanNote || null,
        lumiRoleId: (env.DISCORD_VERIFIED_ROLE_ID || "").trim(),
        guildId: env.DISCORD_GUILD_ID.trim(),
        boundBot: botRes.ok ? botRes.data : null,
        boundBotError: botRes.ok ? null : discordModerationErrorHint(botRes.status, botRes.message),
        noRolePolicyMeta: {
          policyStart: NO_ROLE_POLICY_START_BEIJING,
          graceHours: NO_ROLE_GRACE_HOURS,
          graceDays: NO_ROLE_GRACE_HOURS / 24,
          banEntryThreshold: NO_ROLE_BAN_ENTRY_THRESHOLD,
          graceMode: "joined_at_72h"
        }
      }, cors);
    }
    if (path === "/api/admin/discord/members/qq" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      const body = await readJson(request);
      const dcId = (body.dcId || "").trim();
      const qq = normalizeQq(body.qq || "");
      if (!isDiscordSnowflakeId(dcId)) return err("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684 Discord \u6570\u5B57 ID", 400, cors);
      if (qq && !isValidQq(qq)) return err("QQ \u53F7\u987B\u4E3A 5\u201312 \u4F4D\u6570\u5B57", 400, cors);
      const linked = await env.DB.prepare(
        `SELECT id, username, qq FROM users WHERE role != 'admin' AND dc_id = ? LIMIT 1`
      ).bind(dcId).first();
      if (qq && linked && body.syncLinkedUser !== false) {
        const contactError = await validateMemberContactAvailable(env, qq, dcId, { excludeUserId: linked.id });
        if (contactError) return err(contactError, 403, cors);
        await env.DB.prepare("UPDATE users SET qq = ? WHERE id = ?").bind(qq, linked.id).run();
      } else if (!qq && linked && body.syncLinkedUser !== false) {
      } else if (qq && !linked) {
        const taken = await env.DB.prepare(
          `SELECT id FROM users WHERE role != 'admin' AND qq = ? LIMIT 1`
        ).bind(qq).first();
        if (taken) return err("\u8BE5 QQ \u53F7\u5DF2\u88AB\u5176\u4ED6 Lumi \u8D26\u53F7\u5360\u7528", 403, cors);
      }
      await upsertDiscordMemberQq(env, dcId, qq, admin.username);
      await writeAdminActionLog(env, {
        adminUsername: admin.username,
        action: "update_profile",
        actionLabel: "\u586B\u5199\u793E\u533A\u6210\u5458 QQ",
        targetUserId: linked?.id ?? null,
        targetUsername: linked?.username || "",
        targetDcId: dcId,
        detail: qq ? `QQ=${qq}` : "\u6E05\u7A7A\u793E\u533A\u6210\u5458 QQ"
      });
      return ok({
        message: qq ? "\u5DF2\u4FDD\u5B58 QQ" : "\u5DF2\u6E05\u7A7A QQ",
        dcId,
        qq,
        syncedUserId: linked && body.syncLinkedUser !== false && qq ? linked.id : null
      }, cors);
    }
    if (path === "/api/admin/discord/kick" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      if (!isDiscordBotConfigured(env)) {
        return err("\u672A\u914D\u7F6E Discord Bot\uFF08DISCORD_BOT_TOKEN / DISCORD_GUILD_ID\uFF09", 400, cors);
      }
      const body = await readJson(request);
      const dcId = (body.dcId || "").trim();
      const reason = (body.reason || "").trim();
      if (!isDiscordSnowflakeId(dcId)) return err("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684 Discord \u6570\u5B57 ID", 400, cors);
      let images = [];
      try {
        images = parseEvidenceImages(body.evidenceImages).slice(0, 4);
      } catch (e) {
        return err(e instanceof Error ? e.message : "\u56FE\u7247\u65E0\u6548", 400, cors);
      }
      const result2 = await kickGuildMember(env, dcId, reason || NO_ROLE_KICK_REASON, {
        dmImages: images,
        includeAltWarning: !!body.includeAltWarning
      });
      if (!result2.ok) {
        return err(discordModerationErrorHint(result2.status, result2.message), result2.status || 502, cors);
      }
      const linked = await env.DB.prepare(
        `SELECT id, username FROM users WHERE role != 'admin' AND dc_id = ? LIMIT 1`
      ).bind(dcId).first();
      await recordManualNoRoleModeration(env, {
        dcId,
        username: linked?.username || "",
        kind: "kick",
        detail: reason || NO_ROLE_KICK_REASON
      });
      await writeAdminActionLog(env, {
        adminUsername: admin.username,
        action: "discord_kick",
        targetUserId: linked?.id ?? null,
        targetUsername: linked?.username || "",
        targetDcId: dcId,
        detail: reason || NO_ROLE_KICK_REASON,
        meta: { dmSent: !!result2.data.dmSent, includeAltWarning: !!body.includeAltWarning }
      });
      await writeMemberEvent(env, {
        eventType: "kick",
        dcId,
        username: linked?.username || "",
        detail: reason || NO_ROLE_KICK_REASON,
        source: "admin"
      });
      return ok({
        message: result2.data.dmSent ? "\u5DF2\u79C1\u4FE1\u5E76\u8E22\u51FA\u670D\u52A1\u5668" : "\u5DF2\u8E22\u51FA\u670D\u52A1\u5668\uFF08\u79C1\u4FE1\u672A\u9001\u8FBE\uFF0C\u53EF\u80FD\u5BF9\u65B9\u5173\u95ED\u4E86\u79C1\u4FE1\uFF09",
        dcId,
        dmSent: !!result2.data.dmSent
      }, cors);
    }
    if (path === "/api/admin/discord/ban" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      if (!isDiscordBotConfigured(env)) {
        return err("\u672A\u914D\u7F6E Discord Bot\uFF08DISCORD_BOT_TOKEN / DISCORD_GUILD_ID\uFF09", 400, cors);
      }
      const body = await readJson(request);
      const dcId = (body.dcId || "").trim();
      const reason = (body.reason || "").trim();
      if (!isDiscordSnowflakeId(dcId)) return err("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684 Discord \u6570\u5B57 ID", 400, cors);
      const result2 = await banGuildMember(
        env,
        dcId,
        reason || NO_ROLE_BAN_REASON,
        body.deleteMessageSeconds ?? 0
      );
      if (!result2.ok) {
        return err(discordModerationErrorHint(result2.status, result2.message), result2.status || 502, cors);
      }
      let lumiBanned = false;
      let linkedUser = null;
      if (body.alsoBanLumi) {
        const user = await env.DB.prepare(
          `SELECT id, username FROM users WHERE role != 'admin' AND dc_id = ? LIMIT 1`
        ).bind(dcId).first();
        if (user) {
          linkedUser = user;
          await env.DB.prepare(
            `UPDATE users SET ban_status = 'banned', ban_reason = ? WHERE id = ?`
          ).bind(reason || "Discord \u793E\u533A\u6C38\u5C01\u540C\u6B65", user.id).run();
          lumiBanned = true;
        }
      } else {
        linkedUser = await env.DB.prepare(
          `SELECT id, username FROM users WHERE role != 'admin' AND dc_id = ? LIMIT 1`
        ).bind(dcId).first();
      }
      await recordManualNoRoleModeration(env, {
        dcId,
        username: linkedUser?.username || "",
        kind: "ban",
        detail: reason || NO_ROLE_BAN_REASON
      });
      await writeAdminActionLog(env, {
        adminUsername: admin.username,
        action: lumiBanned ? "discord_ban_lumi" : "discord_ban",
        targetUserId: linkedUser?.id ?? null,
        targetUsername: linkedUser?.username || "",
        targetDcId: dcId,
        detail: reason || "Discord \u793E\u533A\u6C38\u5C01",
        meta: { alsoBanLumi: !!body.alsoBanLumi, lumiBanned }
      });
      await writeMemberEvent(env, {
        eventType: "ban",
        dcId,
        username: linkedUser?.username || "",
        detail: reason || `\u7BA1\u7406\u5458\u6C38\u5C01 (${admin.username})`,
        source: "admin"
      });
      return ok({
        message: lumiBanned ? "\u5DF2 Discord \u6C38\u5C01\uFF0C\u5E76\u540C\u6B65\u5C01\u7981\u5173\u8054 Lumi \u8D26\u53F7" : "\u5DF2 Discord \u6C38\u5C01",
        dcId,
        lumiBanned
      }, cors);
    }
    if (path === "/api/admin/discord/purge-no-role-accounts" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      if (!isDiscordBotConfigured(env)) {
        return err("\u672A\u914D\u7F6E Discord Bot\uFF08DISCORD_BOT_TOKEN / DISCORD_GUILD_ID\uFF09", 400, cors);
      }
      const body = await readJson(request);
      const dryRun = body.dryRun !== false && !body.confirm;
      const batchSize = Math.min(80, Math.max(1, Number(body.limit) || 50));
      const afterId = Math.max(0, Number(body.afterId) || 0);
      const reasonLabel = /* @__PURE__ */ __name2((reason) => {
        if (reason === "missing_role") return "\u65E0 Lumi \u8EAB\u4EFD\u7EC4\uFF08\u5DF2\u5728\u670D\u4E14\u6709\u5173\u8054\u8D26\u53F7\uFF09";
        return reason;
      }, "reasonLabel");
      const evaluateUser = /* @__PURE__ */ __name2(async (row) => {
        if (row.skip_community_check === 1) return "skip_admin";
        const check = await verifyCommunityRole(env, {
          dcId: row.dc_id,
          discordHandle: row.discord_handle,
          discordDisplayName: row.discord_display_name,
          skipCommunityCheck: row.skip_community_check
        });
        if (check.communityVerified) return "ok";
        if (check.communityVerifyReason === "discord_unavailable" || check.communityVerifyReason === "bot_unauthorized" || check.communityVerifyReason === "bot_forbidden" || check.communityVerifyReason === "not_configured") {
          return "api_error";
        }
        if (check.communityVerifyReason === "missing_role") {
          return {
            userId: row.id,
            username: row.username,
            qq: row.qq || "",
            dcId: row.dc_id || "",
            discordHandle: row.discord_handle || "",
            reason: check.communityVerifyReason,
            reasonLabel: reasonLabel(check.communityVerifyReason)
          };
        }
        return "skip_other";
      }, "evaluateUser");
      if (!dryRun && body.confirm && Array.isArray(body.userIds) && body.userIds.length) {
        const ids = body.userIds.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0).slice(0, 500);
        let deleted = 0;
        const deletedUsers = [];
        let skipped = 0;
        for (const userId of ids) {
          const row = await env.DB.prepare(
            `SELECT id, username, qq, dc_id, discord_handle, discord_display_name, skip_community_check
             FROM users WHERE id = ? AND role != 'admin' LIMIT 1`
          ).bind(userId).first();
          if (!row) {
            skipped += 1;
            continue;
          }
          const evaluated = await evaluateUser(row);
          if (typeof evaluated === "string") {
            skipped += 1;
            continue;
          }
          const okDel = await deleteUserAccount(env, evaluated.userId);
          if (okDel) {
            deleted += 1;
            deletedUsers.push({
              userId: evaluated.userId,
              username: evaluated.username,
              reasonLabel: evaluated.reasonLabel
            });
          } else {
            skipped += 1;
          }
        }
        await writeAdminActionLogs(env, deletedUsers.map((item) => ({
          adminUsername: admin.username,
          action: "purge_delete",
          targetUserId: item.userId,
          targetUsername: item.username,
          detail: item.reasonLabel || "\u65E0\u8EAB\u4EFD\u7EC4\u5173\u8054\u8D26\u53F7\u9500\u53F7"
        })));
        return ok({
          dryRun: false,
          deleted,
          deletedUsers,
          skipped,
          message: deleted ? `\u5DF2\u9500\u53F7 ${deleted} \u4E2A\u65E0\u8EAB\u4EFD\u7EC4\u5173\u8054\u8D26\u53F7` : "\u6CA1\u6709\u53EF\u9500\u53F7\u7684\u8D26\u53F7"
        }, cors);
      }
      const { results } = await env.DB.prepare(
        `SELECT id, username, qq, dc_id, discord_handle, discord_display_name, skip_community_check
         FROM users
         WHERE role != 'admin'
           AND id > ?
           AND (
             TRIM(COALESCE(dc_id, '')) != ''
             OR TRIM(COALESCE(discord_handle, '')) != ''
             OR TRIM(COALESCE(discord_display_name, '')) != ''
           )
         ORDER BY id ASC
         LIMIT ?`
      ).bind(afterId, batchSize).all();
      const rows = results || [];
      const candidates = [];
      let scanned = 0;
      let skippedOk = 0;
      let skippedAdminCreated = 0;
      let skippedApiError = 0;
      let skippedOther = 0;
      for (const row of rows) {
        scanned += 1;
        const evaluated = await evaluateUser(row);
        if (evaluated === "ok") {
          skippedOk += 1;
          continue;
        }
        if (evaluated === "skip_admin") {
          skippedAdminCreated += 1;
          continue;
        }
        if (evaluated === "api_error") {
          skippedApiError += 1;
          continue;
        }
        if (evaluated === "skip_other") {
          skippedOther += 1;
          continue;
        }
        candidates.push(evaluated);
      }
      const lastId = rows.length ? Number(rows[rows.length - 1].id) : afterId;
      const done = rows.length < batchSize;
      const nextAfterId = done ? null : lastId;
      return ok({
        dryRun: true,
        scanned,
        candidateCount: candidates.length,
        candidates,
        skippedOk,
        skippedAdminCreated,
        skippedApiError,
        skippedOther,
        afterId,
        nextAfterId,
        done,
        truncated: !done,
        message: done ? candidates.length ? `\u672C\u6279\u627E\u5230 ${candidates.length} \u4E2A\uFF0C\u626B\u63CF\u5DF2\u5B8C\u6210` : "\u672C\u6279\u65E0\u5339\u914D\uFF0C\u626B\u63CF\u5DF2\u5B8C\u6210" : `\u672C\u6279\u626B\u63CF ${scanned} \u4EBA\uFF0C\u627E\u5230 ${candidates.length} \u4E2A\uFF08\u7EE7\u7EED\u626B\u4E0B\u4E00\u6279\u8BC4\u4F30\uFF09`
      }, cors);
    }
    if (path === "/api/admin/discord/no-role-policy/run" && request.method === "POST") {
      const admin = await requireAdmin(env, request, cors);
      if (admin instanceof Response) return admin;
      if (!isDiscordBotConfigured(env)) {
        return err("\u672A\u914D\u7F6E Discord Bot", 400, cors);
      }
      const body = await readJson(request);
      const dryRun = body.dryRun !== false;
      const mode = String(body.mode || "").trim().toLowerCase();
      if (mode === "expired") {
        const expired = await enforceExpiredWatching(env, {
          dryRun,
          limit: body.limit || 25
        });
        return ok({
          ...expired,
          policyStart: NO_ROLE_POLICY_START_BEIJING,
          graceHours: NO_ROLE_GRACE_HOURS,
          graceDays: NO_ROLE_GRACE_HOURS / 24,
          banEntryThreshold: NO_ROLE_BAN_ENTRY_THRESHOLD,
          message: dryRun ? `\u9884\u89C8\u5230\u671F\uFF1A\u626B\u63CF ${expired.scanned}\uFF0C\u5C06\u8E22\u51FA ${expired.kicked}\uFF0C\u5C06\u6C38\u5C01 ${expired.banned}` : `\u5DF2\u5904\u7406\u5230\u671F\uFF1A\u626B\u63CF ${expired.scanned}\uFF0C\u8E22\u51FA ${expired.kicked}\uFF0C\u6C38\u5C01 ${expired.banned}` + (expired.errors.length ? `\uFF1B\u5931\u8D25 ${expired.errors.length} \u6761\uFF08\u89C1\u64CD\u4F5C\u65E5\u5FD7\uFF09` : "")
        }, cors);
      }
      if (mode === "pre_policy") {
        const cutoff = dryRun ? { updated: 0 } : await applyPrePolicyCutoffDeadlines(env);
        const expired = await enforceExpiredWatching(env, {
          dryRun,
          limit: Math.min(8, body.limit || 8)
        });
        return ok({
          ...expired,
          prePolicyUpdated: cutoff.updated,
          policyStart: NO_ROLE_POLICY_START_BEIJING,
          graceHours: NO_ROLE_GRACE_HOURS,
          graceDays: NO_ROLE_GRACE_HOURS / 24,
          banEntryThreshold: NO_ROLE_BAN_ENTRY_THRESHOLD,
          message: dryRun ? `\u9884\u89C8\uFF1A9/8 \u524D\u5165\u670D\u65E0\u8EAB\u4EFD\u7EC4\u5C06\u7ACB\u5373\u5230\u671F\u8E22\u51FA\uFF08\u672C\u6279\u7EA6 ${expired.kicked + expired.banned}\uFF09` : `\u5DF2\u4FEE\u6B63 ${cutoff.updated} \u6761\u622A\u6B62\u65F6\u95F4\uFF1B\u672C\u6279\u8E22\u51FA ${expired.kicked}\uFF0C\u6C38\u5C01 ${expired.banned}\uFF0C\u9500\u53F7 ${expired.accountsDeleted}\u3002\u5176\u4F59\u5C06\u7531\u6BCF\u5206\u949F\u4EFB\u52A1\u7EE7\u7EED\u6E05\u9000\u3002`
        }, cors);
      }
      const batch = await runNoRolePolicyBatch(env, {
        dryRun,
        after: (body.after || "").trim(),
        limit: body.limit || 100,
        maxActions: 20
      });
      return ok({
        ...batch,
        policyStart: NO_ROLE_POLICY_START_BEIJING,
        graceHours: NO_ROLE_GRACE_HOURS,
        graceDays: NO_ROLE_GRACE_HOURS / 24,
        banEntryThreshold: NO_ROLE_BAN_ENTRY_THRESHOLD,
        message: dryRun ? `\u9884\u89C8\uFF1A\u626B\u63CF ${batch.scanned}\uFF0C\u5C06\u8E22\u51FA ${batch.kicked}\uFF0C\u5C06\u6C38\u5C01 ${batch.banned}` : `\u5DF2\u6267\u884C\uFF1A\u626B\u63CF ${batch.scanned}\uFF0C\u8E22\u51FA ${batch.kicked}\uFF0C\u6C38\u5C01 ${batch.banned}` + (batch.errors.length ? `\uFF1B\u5931\u8D25 ${batch.errors.length} \u6761` : "")
      }, cors);
    }
    async function ensureCheckinBypassTables(env2) {
      await env2.DB.prepare(`CREATE TABLE IF NOT EXISTS daily_gen_rounds (
        user_id TEXT NOT NULL,
        day_key TEXT NOT NULL,
        rounds INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, day_key)
      )`).run();
      await env2.DB.prepare(`CREATE TABLE IF NOT EXISTS checkin_days (
        user_id TEXT NOT NULL,
        day_key TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, day_key)
      )`).run();
      await env2.DB.prepare(`CREATE TABLE IF NOT EXISTS device_auth_bypass (
        device_id TEXT NOT NULL PRIMARY KEY,
        user_id TEXT NOT NULL,
        username TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        revoked INTEGER NOT NULL DEFAULT 0
      )`).run();
      await env2.DB.prepare(`CREATE TABLE IF NOT EXISTS checkin_bypass_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        username TEXT NOT NULL DEFAULT '',
        device_id TEXT NOT NULL,
        streak INTEGER NOT NULL DEFAULT 0,
        daily_rounds_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL,
        active INTEGER NOT NULL DEFAULT 1
      )`).run();
      await env2.DB.prepare(`CREATE TABLE IF NOT EXISTS checkin_bypass_change_logs (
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
      )`).run();
      try {
        await env2.DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_device_auth_bypass_user_active
          ON device_auth_bypass (user_id) WHERE revoked = 0`).run();
      } catch {
      }
      try {
        await env2.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_checkin_bypass_applications_created
          ON checkin_bypass_applications (created_at DESC)`).run();
      } catch {
      }
      try {
        await env2.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_checkin_bypass_change_logs_user
          ON checkin_bypass_change_logs (user_id, created_at DESC)`).run();
      } catch {
      }
      const logCount = await env2.DB.prepare("SELECT COUNT(*) AS c FROM checkin_bypass_change_logs").first();
      if (!(Number(logCount?.c) > 0)) {
        const apps = await env2.DB.prepare(
          `SELECT user_id, username, device_id, streak, daily_rounds_json, created_at
           FROM checkin_bypass_applications ORDER BY created_at ASC, id ASC`
        ).all();
        const prevByUser = /* @__PURE__ */ Object.create(null);
        for (const a of apps.results || []) {
          const prev = prevByUser[a.user_id] || "";
          let dailyRounds = [];
          try {
            dailyRounds = normalizeCheckinDailyRounds(JSON.parse(a.daily_rounds_json || "[]"), a.streak || 0);
          } catch {
          }
          await env2.DB.prepare(
            `INSERT INTO checkin_bypass_change_logs
              (user_id, username, action, device_id, previous_device_id, streak, daily_rounds_json, detail_json, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            a.user_id,
            a.username || "",
            prev ? "rebind" : "bind",
            a.device_id || "",
            prev,
            Number(a.streak) || 0,
            JSON.stringify(dailyRounds),
            JSON.stringify({ source: "backfill_from_applications" }),
            Number(a.created_at) || Date.now()
          ).run();
          if (a.device_id) prevByUser[a.user_id] = a.device_id;
        }
      }
    }
    __name(ensureCheckinBypassTables, "ensureCheckinBypassTables");
    async function insertCheckinBypassChangeLog(env2, row) {
      await env2.DB.prepare(
        `INSERT INTO checkin_bypass_change_logs
          (user_id, username, action, device_id, previous_device_id, streak, daily_rounds_json, detail_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        row.userId,
        row.username || "",
        row.action,
        row.deviceId || "",
        row.previousDeviceId || "",
        Math.max(0, Math.floor(row.streak || 0)),
        JSON.stringify(row.dailyRounds || []),
        JSON.stringify(row.detail || {}),
        row.createdAt
      ).run();
    }
    __name(insertCheckinBypassChangeLog, "insertCheckinBypassChangeLog");
    if (path === "/api/auth/device-bypass" && request.method === "GET") {
      await ensureCheckinBypassTables(env);
      const deviceId = (url.searchParams.get("deviceId") || "").trim();
      if (!isValidCheckinDeviceId(deviceId)) return ok({ bypass: false }, cors);
      const row = await env.DB.prepare(
        "SELECT user_id FROM device_auth_bypass WHERE device_id = ? AND revoked = 0 LIMIT 1"
      ).bind(deviceId).first();
      if (!row?.user_id) return ok({ bypass: false }, cors);
      const userRow = await env.DB.prepare("SELECT ban_status FROM users WHERE id = ?").bind(row.user_id).first();
      if (userRow && String(userRow.ban_status || "") === "banned") return ok({ bypass: false }, cors);
      return ok({ bypass: true, userId: row.user_id }, cors);
    }
    if (path === "/api/checkin/apply-bypass" && request.method === "POST") {
      const user = await requireUser(env, request, cors);
      if (user instanceof Response) return user;
      await ensureCheckinBypassTables(env);
      const userId = String(user.sub || user.id || "").trim();
      const username = String(user.username || "").trim();
      if (!userId) return err("\u672A\u767B\u5F55", 401, cors);
      const banRow = await env.DB.prepare("SELECT ban_status FROM users WHERE id = ?").bind(userId).first();
      if (banRow && String(banRow.ban_status || "") === "banned") return err("\u8D26\u53F7\u5DF2\u88AB\u5C01\u7981", 403, cors);
      const body = await readJson(request);
      const deviceId = String(body.deviceId || "").trim();
      if (!isValidCheckinDeviceId(deviceId)) return err("\u8BBE\u5907\u7801\u683C\u5F0F\u65E0\u6548", 400, cors);
      const clientTrusted = body.clientTrusted === true;
      const clientStreak = typeof body.streak === "number" ? Math.floor(body.streak) : 0;
      if (clientStreak < 7 && clientTrusted) {
        return err("\u9700\u8FDE\u7EED\u7B7E\u5230\u6EE1 7 \u5929\uFF08\u5F53\u524D " + Math.max(0, clientStreak) + " \u5929\uFF09", 403, cors);
      }
      if (!clientTrusted && clientStreak < 7) {
        return err("\u9700\u8FDE\u7EED\u7B7E\u5230\u6EE1 7 \u5929", 403, cors);
      }
      const streakAtApply = Math.max(0, clientStreak);
      const dailyRounds = normalizeCheckinDailyRounds(body.dailyRounds, streakAtApply);
      const now = Date.now();
      const prevRow = await env.DB.prepare(
        "SELECT device_id FROM device_auth_bypass WHERE user_id = ? AND revoked = 0 LIMIT 1"
      ).bind(userId).first();
      const previousDeviceId = String(prevRow?.device_id || "").trim();
      await env.DB.prepare("UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE user_id = ? AND revoked = 0").bind(now, userId).run();
      await env.DB.prepare("UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE device_id = ? AND revoked = 0").bind(now, deviceId).run();
      await env.DB.prepare("UPDATE checkin_bypass_applications SET active = 0 WHERE user_id = ? AND active = 1").bind(userId).run();
      await env.DB.prepare(
        `INSERT INTO device_auth_bypass (device_id, user_id, username, created_at, updated_at, revoked)
         VALUES (?, ?, ?, ?, ?, 0)
         ON CONFLICT(device_id) DO UPDATE SET
           user_id = excluded.user_id,
           username = excluded.username,
           updated_at = excluded.updated_at,
           revoked = 0`
      ).bind(deviceId, userId, username, now, now).run();
      await env.DB.prepare(
        `INSERT INTO checkin_bypass_applications
          (user_id, username, device_id, streak, daily_rounds_json, created_at, active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      ).bind(userId, username, deviceId, streakAtApply, JSON.stringify(dailyRounds), now).run();
      await insertCheckinBypassChangeLog(env, {
        userId,
        username,
        action: previousDeviceId ? "rebind" : "bind",
        deviceId,
        previousDeviceId,
        streak: streakAtApply,
        dailyRounds,
        detail: { source: "user_self_service", clientTrusted, sameDeviceRefresh: previousDeviceId === deviceId },
        createdAt: now
      });
      return ok({
        deviceId,
        message: "\u5DF2\u7ED1\u5B9A\u8BBE\u5907\u514D\u9A8C\u8BC1\uFF0C\u5BF9\u5E94\u8BBE\u5907\u6253\u5F00 Lumi \u53EF\u8DF3\u8FC7\u8D26\u53F7\u9A8C\u8BC1"
      }, cors);
    }
    if (path === "/api/checkin/unbind-bypass" && request.method === "POST") {
      const user = await requireUser(env, request, cors);
      if (user instanceof Response) return user;
      await ensureCheckinBypassTables(env);
      const now = Date.now();
      const userId = String(user.sub || user.id || "").trim();
      const username = String(user.username || "").trim();
      if (!userId) return err("\u672A\u767B\u5F55", 401, cors);
      const prevRow = await env.DB.prepare(
        "SELECT device_id FROM device_auth_bypass WHERE user_id = ? AND revoked = 0 LIMIT 1"
      ).bind(userId).first();
      const previousDeviceId = String(prevRow?.device_id || "").trim();
      const activeApp = await env.DB.prepare(
        `SELECT device_id, streak, daily_rounds_json FROM checkin_bypass_applications
         WHERE user_id = ? AND active = 1 ORDER BY created_at DESC LIMIT 1`
      ).bind(userId).first();
      let dailyRounds = [];
      try {
        dailyRounds = normalizeCheckinDailyRounds(JSON.parse(activeApp?.daily_rounds_json || "[]"), activeApp?.streak || 0);
      } catch {
      }
      await env.DB.prepare("UPDATE device_auth_bypass SET revoked = 1, updated_at = ? WHERE user_id = ? AND revoked = 0").bind(now, userId).run();
      await env.DB.prepare("UPDATE checkin_bypass_applications SET active = 0 WHERE user_id = ? AND active = 1").bind(userId).run();
      await insertCheckinBypassChangeLog(env, {
        userId,
        username,
        action: "unbind",
        deviceId: "",
        previousDeviceId: previousDeviceId || String(activeApp?.device_id || ""),
        streak: Number(activeApp?.streak) || 0,
        dailyRounds,
        detail: { source: "user_self_service", unboundDeviceId: previousDeviceId || String(activeApp?.device_id || "") },
        createdAt: now
      });
      return ok({ message: "\u5DF2\u89E3\u7ED1\u514D\u9A8C\u8BC1\u8BBE\u5907" }, cors);
    }
    if (path === "/api/admin/checkin-bypass/history" && request.method === "GET") {
      await ensureCheckinBypassTables(env);
      const adminKey = String(env.CHECKIN_ADMIN_KEY || "").trim();
      const headerKey = String(request.headers.get("X-Admin-Key") || "").trim();
      let allowed = !!(adminKey && headerKey && headerKey === adminKey);
      if (!allowed) {
        const admin = await requireAdmin(env, request, cors);
        if (admin instanceof Response) return admin;
        allowed = true;
      }
      if (!allowed) return err("\u65E0\u7BA1\u7406\u6743\u9650", 401, cors);
      const userId = String(url.searchParams.get("userId") || "").trim();
      if (!userId) return err("\u7F3A\u5C11 userId", 400, cors);
      const limitRaw = Number(url.searchParams.get("limit") || 200);
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, Math.floor(limitRaw))) : 200;
      const rows = await env.DB.prepare(
        `SELECT id, user_id, username, action, device_id, previous_device_id, streak,
                daily_rounds_json, detail_json, created_at
         FROM checkin_bypass_change_logs
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC
         LIMIT ?`
      ).bind(userId, limit).all();
      const changes = (rows.results || []).map((r) => {
        let dailyRounds = [];
        let detail = {};
        try {
          dailyRounds = normalizeCheckinDailyRounds(JSON.parse(r.daily_rounds_json || "[]"), r.streak || 0);
        } catch {
        }
        try {
          const parsed = JSON.parse(r.detail_json || "{}");
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) detail = parsed;
        } catch {
        }
        const actionRaw = String(r.action || "");
        const action = actionRaw === "unbind" || actionRaw === "rebind" || actionRaw === "bind" ? actionRaw : "bind";
        return {
          id: r.id,
          userId: r.user_id,
          username: r.username || "",
          action,
          deviceId: r.device_id || "",
          previousDeviceId: r.previous_device_id || "",
          streak: Number(r.streak) || 0,
          dailyRounds,
          detail,
          createdAt: Number(r.created_at) || 0
        };
      });
      return ok({
        userId,
        username: changes[0]?.username || "",
        changes,
        count: changes.length
      }, cors);
    }
    if (path === "/api/admin/checkin-bypass" && request.method === "GET") {
      await ensureCheckinBypassTables(env);
      const adminKey = String(env.CHECKIN_ADMIN_KEY || "").trim();
      const headerKey = String(request.headers.get("X-Admin-Key") || "").trim();
      let allowed = !!(adminKey && headerKey && headerKey === adminKey);
      if (!allowed) {
        const admin = await requireAdmin(env, request, cors);
        if (admin instanceof Response) return admin;
        allowed = true;
      }
      if (!allowed) return err("\u65E0\u7BA1\u7406\u6743\u9650", 401, cors);
      const limitRaw = Number(url.searchParams.get("limit") || 200);
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(500, Math.floor(limitRaw))) : 200;
      const activeOnly = url.searchParams.get("active") === "1";
      const rows = await env.DB.prepare(
        activeOnly ? `SELECT id, user_id, username, device_id, streak, daily_rounds_json, created_at, active
             FROM checkin_bypass_applications WHERE active = 1 ORDER BY created_at DESC LIMIT ?` : `SELECT id, user_id, username, device_id, streak, daily_rounds_json, created_at, active
             FROM checkin_bypass_applications ORDER BY created_at DESC LIMIT ?`
      ).bind(limit).all();
      const applications = (rows.results || []).map((r) => {
        let dailyRounds = [];
        try {
          dailyRounds = normalizeCheckinDailyRounds(JSON.parse(r.daily_rounds_json || "[]"), r.streak || 0);
        } catch {
        }
        return {
          id: r.id,
          userId: r.user_id,
          username: r.username || "",
          deviceId: r.device_id,
          streak: Number(r.streak) || 0,
          dailyRounds,
          createdAt: Number(r.created_at) || 0,
          active: Number(r.active) === 1
        };
      });
      return ok({ applications, count: applications.length }, cors);
    }
    return err("Not Found", 404, cors);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return err(msg || "\u670D\u52A1\u5668\u9519\u8BEF", 500, cors);
  }
}
__name(handleRequest, "handleRequest");
__name2(handleRequest, "handleRequest");
var index_default = {
  async fetch(request, env) {
    try {
      return await handleRequest(request, env);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return err(msg || "\u670D\u52A1\u5668\u9519\u8BEF", 500, "*");
    }
  },
  async scheduled(controller, env, _ctx) {
    const cron = String(controller.cron || "");
    if (cron === "* * * * *" || !cron) {
      try {
        await repairJoinedBasedGraceDeadlines(env);
      } catch (e) {
        console.error(JSON.stringify({
          tag: "no_role_deadline_repair_failed",
          error: e instanceof Error ? e.message : String(e)
        }));
      }
      try {
        const r = await enforceExpiredWatching(env, { limit: 8, dryRun: false });
        console.log(JSON.stringify({
          tag: "no_role_expired_tick",
          scanned: r.scanned,
          kicked: r.kicked,
          banned: r.banned,
          accountsDeleted: r.accountsDeleted,
          errors: r.errors.slice(0, 8)
        }));
      } catch (e) {
        console.error(JSON.stringify({
          tag: "no_role_expired_tick_failed",
          error: e instanceof Error ? e.message : String(e)
        }));
      }
      return;
    }
    if (cron === "0 * * * *") {
      await expireUnusedDeviceCodes(env);
      try {
        await runNoRolePolicyScheduled(env);
      } catch (e) {
        console.error(JSON.stringify({
          tag: "no_role_policy_cron_failed",
          error: e instanceof Error ? e.message : String(e)
        }));
      }
      await runDiscordMemberEventsScheduled(env);
    }
  }
};
export {
  index_default as default,
  handleRequest
};
//# sourceMappingURL=_patched-script.js.map
