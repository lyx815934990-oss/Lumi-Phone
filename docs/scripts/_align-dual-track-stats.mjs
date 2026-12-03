/**
 * Align love-show-ch1-v2-part*.md settlements to dual-track format
 * (关系 / User / 角色状态 / 旗标), matching love-show-ch1-v2.md + stat-sheet.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR = __dirname;

const CHAR_FULL = {
  沈: "沈予舟",
  顾: "顾野",
  梁: "梁知夏",
  陆: "陆景深",
  乔: "乔晚星",
  唐: "唐可微",
  温: "温以安",
  沈予舟: "沈予舟",
  顾野: "顾野",
  梁知夏: "梁知夏",
  陆景深: "陆景深",
  乔晚星: "乔晚星",
  唐可微: "唐可微",
  温以安: "温以安",
};

const CHAR_SHORT = {
  沈予舟: "沈",
  顾野: "顾",
  梁知夏: "梁",
  陆景深: "陆",
  乔晚星: "乔",
  唐可微: "唐",
  温以安: "温",
};

const FULL_NAMES = Object.keys(CHAR_SHORT);
const SHORT_NAMES = Object.keys(CHAR_FULL).filter((k) => k.length === 1);

function shortOf(name) {
  if (!name) return null;
  if (CHAR_SHORT[name]) return CHAR_SHORT[name];
  if (CHAR_FULL[name]) return CHAR_SHORT[CHAR_FULL[name]] || name;
  return name;
}

function fullOf(name) {
  if (!name) return null;
  return CHAR_FULL[name] || name;
}

function block(rel, user, charSt, flag) {
  const lines = [
    `- 关系：${rel || "—"}`,
    `- User：${user || "—"}`,
    `- 角色状态：${charSt || "—"}`,
    `- 旗标：${flag || "—"}`,
  ];
  return lines.join("\n");
}

function parseTokens(raw) {
  return String(raw)
    .split("｜")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Convert a flat old settlement string into dual-track fields.
 * @param {string} raw
 * @param {{ charHint?: string }} ctx
 */
function expandSettlement(raw, ctx = {}) {
  const hint = shortOf(ctx.charHint) || null;
  let rel = [];
  let user = [];
  let charSt = [];
  let flag = [];

  const tokens = parseTokens(raw);

  for (const t of tokens) {
    // Bare zero / empty
    if (t === "0" || t === "—" || t === "-") continue;

    // 成功情报／失败警惕+3
    if (/成功情报/.test(t) || /失败警惕/.test(t)) {
      user.push("警惕+2（失败再+1）｜六维策略+3｜清醒+1");
      flag.push("偷看尝试");
      continue;
    }

    // 干净+｜警惕+0 / 干净｜热度-1
    if (/^干净/.test(t)) {
      user.push("边界+1｜人设→干净");
      if (/热度([+-]\d+)/.test(t)) user.push(`热度${RegExp.$1}`);
      flag.push("干净");
      continue;
    }

    // 保护欲型+
    if (/保护欲/.test(t)) {
      user.push("清醒+1｜边界+1");
      charSt.push("对象依赖+1｜开放+1");
      flag.push("说怕镜头");
      continue;
    }

    // 策略感+
    if (/策略感/.test(t)) {
      user.push("策略+3｜共情-1");
      charSt.push("视对象；梁类防备+2");
      flag.push("问站队");
      continue;
    }

    // 犹豫旗+｜热度潜在+
    if (/犹豫旗/.test(t)) {
      flag.push("犹豫票");
      user.push("热度潜在+");
      continue;
    }
    if (/热度潜在/.test(t)) {
      user.push("热度潜在+");
      continue;
    }

    // 后勤弱同盟+
    if (/后勤/.test(t)) {
      user.push("策略+1");
      flag.push("后勤弱同盟+");
      continue;
    }

    // 情报+｜体力-1 / 省时间 / 损失提示
    if (/^情报/.test(t)) {
      user.push("策略+2｜清醒+1");
      if (/体力([+-]\d+)/.test(t)) user.push(`体力${RegExp.$1}`);
      else user.push("体力-1");
      flag.push("演播室情报+");
      continue;
    }
    if (/省时间|损失提示/.test(t)) {
      flag.push(t.includes("损失") ? "损失一句提示" : "省时间");
      continue;
    }

    // 清醒标签｜梁乔陆+｜警惕+1
    if (/清醒标签|清醒真诚/.test(t) || t === "清醒") {
      user.push("六维清醒+4｜共情+2｜人设→清醒真诚");
      continue;
    }
    if (/好说话/.test(t)) {
      user.push("六维镜头感+3｜清醒-1｜人设→好说话/轻");
      continue;
    }
    if (/软标签|^软$/.test(t)) {
      user.push("六维共情+2｜边界-1｜人设→软/需保护");
      continue;
    }
    if (/危险有戏|锋利/.test(t)) {
      user.push("六维胆识+4｜策略+2｜共情-1｜人设→危险有戏");
      continue;
    }

    // 梁乔陆+ / 陆乔+ / 温唐梁+ / 沈顾易接
    const multiPlus = t.match(
      /^([沈顾梁陆乔唐温]{2,})(\+?)$/,
    );
    if (multiPlus) {
      const chars = [...multiPlus[1]];
      for (const c of chars) {
        rel.push(`${c}好感+3`);
        charSt.push(`${c}开放+1`);
      }
      continue;
    }
    if (/沈顾易接/.test(t)) {
      rel.push("沈好感+1｜顾好感+1");
      user.push("热度+2｜镜头感+1");
      charSt.push("沈配合+1｜顾配合+1");
      continue;
    }

    // 对象+2｜热度+1
    if (/^对象([+-]\d+)$/.test(t)) {
      const n = RegExp.$1;
      rel.push(`对象好感${n}`);
      charSt.push(`对象依赖+1｜开放+1`);
      continue;
    }

    // 人设稳
    if (/人设稳/.test(t)) {
      user.push("边界+1｜人设→稳");
      continue;
    }

    // 拖鞋闷响 — flavor only → flag
    if (/拖鞋|闷响/.test(t)) {
      flag.push(t);
      continue;
    }

    // 可能偶遇｜体力-1
    if (/偶遇/.test(t)) {
      flag.push("可能偶遇");
      continue;
    }

    // 信任+ N / 信任- N / 信任0 / 信任试探+
    if (/^信任(试探)?([+-]\d+|0)$/.test(t)) {
      const n = RegExp.$2 === "0" ? "+0" : RegExp.$2;
      const who = hint || "对象";
      rel.push(`${who}信任${n}`);
      if (n.startsWith("+") && parseInt(n, 10) >= 2) {
        charSt.push(`${who}开放+1｜防备-1`);
      }
      continue;
    }
    if (/信任\+?起/.test(t)) {
      rel.push(`${hint || "对象"}信任+3`);
      charSt.push(`${hint || "对象"}开放+2｜防备-1`);
      continue;
    }

    // 好感±N
    if (/^好感([+-]\d+)$/.test(t)) {
      const n = RegExp.$1;
      const who = hint || "对象";
      rel.push(`${who}好感${n}`);
      if (n.startsWith("+")) charSt.push(`${who}开放+1`);
      continue;
    }

    // User resources
    if (/^(体力|热度|警惕)([+-]\d+)$/.test(t)) {
      user.push(`${RegExp.$1}${RegExp.$2}`);
      continue;
    }
    // 热度+ / 热度+（bare plus without number）
    if (/^(体力|热度|警惕)\+$/.test(t)) {
      user.push(`${RegExp.$1}+2`);
      continue;
    }

    // 六维 already
    if (/^(清醒|胆识|共情|镜头感|边界|策略)([+-]\d+)$/.test(t)) {
      user.push(`六维${RegExp.$1}${RegExp.$2}`);
      continue;
    }

    // Character name +N  (沈+3, 沈予舟+6, 顾野+2)
    let m = t.match(
      /^(沈予舟|顾野|梁知夏|陆景深|乔晚星|唐可微|温以安|沈|顾|梁|陆|乔|唐|温|阿泽|林夏)([+-]\d+)$/,
    );
    if (m) {
      const name = m[1];
      const n = m[2];
      if (name === "阿泽" || name === "林夏") {
        rel.push(`${name}弱好感${n}`);
        flag.push(`${name}互动`);
      } else {
        const s = shortOf(name);
        rel.push(`${s}好感${n}`);
        const abs = Math.abs(parseInt(n, 10));
        if (n.startsWith("+")) {
          if (abs >= 5) charSt.push(`${s}开放+2｜依赖+2｜防备-1`);
          else if (abs >= 3) charSt.push(`${s}开放+1｜依赖+1`);
          else charSt.push(`${s}开放+1`);
        } else {
          charSt.push(`${s}防备+1｜开放-1`);
        }
      }
      continue;
    }

    // 梁+0｜信任+1（空间） style already split — leftover notes in paren
    if (/（.+）/.test(t) && !/好感|信任|热度/.test(t.replace(/（.+）/, ""))) {
      flag.push(t.replace(/[（）]/g, ""));
      continue;
    }

    // Fallback: keep as flag note
    flag.push(t);
  }

  // Deduplicate loosely
  const uniq = (arr) => [...new Set(arr.filter(Boolean))];
  rel = uniq(rel);
  user = uniq(user);
  charSt = uniq(charSt);
  flag = uniq(flag);

  // If still empty everything, dash
  return block(
    rel.join("｜") || "—",
    user.join("｜") || "—",
    charSt.join("｜") || "—",
    flag.join("｜") || "—",
  );
}

/** Infer character hint from nearby heading text */
function inferCharFromContext(before) {
  const slice = before.slice(-400);
  for (const full of FULL_NAMES) {
    if (slice.includes(full)) return full;
  }
  for (const s of SHORT_NAMES) {
    if (new RegExp(`假自由[·\\-]?\\s*${CHAR_FULL[s]}|分支[^\\n]*${CHAR_FULL[s]}`).test(slice)) {
      return CHAR_FULL[s];
    }
  }
  // last mentioned romanceable
  let last = null;
  for (const full of FULL_NAMES) {
    const idx = slice.lastIndexOf(full);
    if (idx >= 0 && (last == null || idx > last.idx)) last = { full, idx };
  }
  return last?.full || null;
}

function transformFile(text) {
  let out = text;
  let changes = 0;

  // 1) Inline: **Label** → stats   (single line)
  out = out.replace(
    /^(\*\*[^*\n]+?\*\*)\s*→\s*(.+)$/gm,
    (full, label, stats) => {
      // Skip if already dual-track on next lines (won't match this pattern for those)
      if (/关系：|角色状态：/.test(stats)) return full;
      changes++;
      // Try extract char from label or leave to context — use stats content
      let hint = null;
      for (const fullN of FULL_NAMES) {
        if (stats.includes(fullN) || label.includes(fullN)) hint = fullN;
      }
      for (const s of SHORT_NAMES) {
        if (new RegExp(`${s}[好感+]|${s}\\+`).test(stats) || label.includes(CHAR_FULL[s])) {
          hint = CHAR_FULL[s];
        }
      }
      const body = expandSettlement(stats, { charHint: hint });
      return `${label}\n${body}`;
    },
  );

  // 2) Bullet: - 数值：... (pass nearby context for char hint)
  out = out.replace(/^- 数值：(.+)$/gm, (full, stats, offset) => {
    if (/关系：/.test(stats)) return full;
    changes++;
    const hint = inferCharFromContext(out.slice(Math.max(0, offset - 500), offset));
    return expandSettlement(stats.trim(), { charHint: hint });
  });

  // 3) Bare: 数值：... (no dash) — partC style
  out = out.replace(/^数值：(.+)$/gm, (full, stats, offset) => {
    if (/关系：/.test(stats)) return full;
    changes++;
    const hint = inferCharFromContext(out.slice(Math.max(0, offset - 500), offset));
    return expandSettlement(stats.trim(), { charHint: hint });
  });

  // 4) 【系统】建议存档：【写票后】｜体力-2
  out = out.replace(
    /【系统】建议存档：【写票后】｜体力-2/g,
    () => {
      changes++;
      return [
        "【系统】建议存档：【写票后】",
        "- 关系：—",
        "- User：体力-2",
        "- 角色状态：—",
        "- 旗标：写票后存档",
      ].join("\n");
    },
  );

  // Second pass: refine contextual charHint for generic 好感 lines
  // Re-expand blocks that still say 对象好感 when context has a clear character
  // (optional polish — skip if too risky)

  // Add dual-track note at top if missing
  if (!out.includes("双轨结算") && !out.includes("love-show-stat-sheet")) {
    const firstHeading = out.indexOf("\n## ");
    const insertAt = out.indexOf("\n");
    if (insertAt > 0) {
      const note =
        "\n\n> 结算字段对齐双轨（详见 `love-show-stat-sheet.md`）：关系 / User / 角色状态 / 旗标。\n";
      out = out.slice(0, insertAt) + note + out.slice(insertAt);
      changes++;
    }
  }

  return { out, changes };
}

/** Hard overrides for key branches that should match main track exactly */
const HARD_PATCHES = [
  // partA seating — align to 分支 02
  {
    files: ["love-show-ch1-v2-partA.md"],
    find: `- 动作后果：沈予舟把外套下摆扯开让座，顾野抬脚把茶几边的充电线拨开
- 关系：`,
    // after first transform 数值 becomes 关系 already — patch whole option blocks after transform via dedicated function
  },
];

function patchPartA(text) {
  // After generic expand, overwrite seating / intro / peek with main-track values
  let t = text;

  const seating = [
    {
      oldStart: "**A｜往沈予舟顾野那边走**",
      block: `**A｜往沈予舟顾野那边走**
- 动作后果：沈予舟把外套下摆扯开让座，顾野抬脚把茶几边的充电线拨开
- 关系：沈好感+4｜顾好感+3｜沈信任+1
- User：热度+3｜六维镜头感+3｜人设→热闹
- 角色状态：沈开放+1｜顾配合+1｜陆防备+1（记你会靠噪音）
- 旗标：热闹侧落点`,
    },
    {
      oldStart: "**B｜往梁知夏那边靠**",
      block: `**B｜往梁知夏那边靠**
- 动作后果：他挪杯子，杯底在玻璃茶几上刮出细声，给你留出半个坐位
- 关系：梁好感+5｜梁信任+2｜温好感+2
- User：热度+1｜六维共情+3｜人设→安静
- 角色状态：梁开放+2｜梁防备-1｜温开放+1
- 旗标：安静落点`,
    },
    {
      oldStart: "**C｜去乔晚星唐可微一侧**",
      block: `**C｜去乔晚星唐可微一侧**
- 动作后果：唐可微把果盘转半圈，乔晚星把带盖水杯推到你手边
- 关系：乔好感+3｜唐好感+4｜陆好感+2｜乔信任+1
- User：六维边界+3｜人设→礼貌/难拿捏
- 角色状态：乔开放+1｜唐配合+1｜唐依赖+1
- 旗标：礼貌落点`,
    },
    {
      oldStart: "**D｜先帮温以安按名牌**",
      block: `**D｜先帮温以安按名牌**
- 动作后果：你拇指按住她名牌翘角，胶重新贴平；她耳尖一下子红了
- 关系：温好感+5｜温信任+1｜顾好感+1
- User：热度+2｜六维共情+2｜人设→温柔
- 角色状态：温开放+2｜温裂痕-1｜温依赖+1
- 旗标：接住小慌张`,
    },
    {
      oldStart: "**E｜跟陆景深并排靠窗**",
      block: `**E｜跟陆景深并排靠窗**
- 动作后果：他让出一点窗台宽度，口香糖包装纸在指间折得很齐
- 关系：陆好感+4｜陆信任试探+2
- User：热度+4｜警惕+2｜六维胆识+4｜人设→大胆
- 角色状态：陆开放+2｜陆防备-1｜陆裂痕+1（被点到）
- 旗标：狐狸线预咬合`,
    },
  ];

  for (const { oldStart, block } of seating) {
    const re = new RegExp(
      escapeRe(oldStart) +
        "[\\s\\S]*?(?=\\n【对白|\\n\\*\\*[A-E]｜|\\n## )",
    );
    if (re.test(t)) {
      t = t.replace(re, block + "\n\n");
    }
  }

  // Intro options
  const intros = [
    {
      start: "**A｜怕被剪，也想认真**",
      block: `**A｜怕被剪，也想认真**
- 动作后果：你说话时手指按着杯盖，指节发白；陆景深多看你两秒
- 关系：梁/乔/陆好感+3~+4｜梁乔信任+2
- User：热度+3｜警惕+1｜六维清醒+4｜共情+2｜人设→清醒真诚
- 角色状态：陆开放+2｜梁开放+1｜乔防备-1
- 旗标：自我介绍·清醒`,
    },
    {
      start: "**B｜轻松体验**",
      block: `**B｜轻松体验**
- 动作后果：你笑了一下，顾野立刻接梗式点头；乔晚星眼神淡半寸
- 关系：沈顾好感+3｜乔好感-1
- User：热度+4｜六维镜头感+3｜清醒-1｜人设→好说话/轻
- 角色状态：沈配合+1｜顾配合+1｜乔防备+1
- 旗标：自我介绍·轻松`,
    },
    {
      start: "**C｜锋利**",
      block: `**C｜锋利**
- 动作后果：客厅静半拍；秦川画外似乎笑了一声
- 关系：陆好感+5｜乔好感+4｜梁好感-1｜温好感-1
- User：热度+5｜警惕+3｜六维胆识+4｜策略+2｜共情-1｜人设→危险有戏
- 角色状态：陆开放+2｜陆裂痕+1｜梁防备+2｜温防备+1
- 旗标：自我介绍·锋利`,
    },
    {
      start: "**D｜软**",
      block: `**D｜软**
- 动作后果：唐可微把纸巾盒无声推近；温以安看着你，点了很小的头
- 关系：温/唐/梁好感+4｜顾好感+2｜陆好感+1
- User：热度+2｜六维共情+2｜边界-1（过软风险）｜人设→软/需保护
- 角色状态：温依赖+2｜唐依赖+1｜梁开放+1
- 旗标：自我介绍·软`,
    },
  ];
  for (const { start, block } of intros) {
    const re = new RegExp(
      escapeRe(start) + "[\\s\\S]*?(?=\\n【对白|\\n\\*\\*[A-D]｜|\\n## )",
    );
    if (re.test(t)) t = t.replace(re, block + "\n\n");
  }

  // Peek
  t = t.replace(
    /\*\*A｜不看\*\*[\s\S]*?(?=\n\*\*B｜)/,
    `**A｜不看**
- 动作后果：你盯着自己的纸，把名字写完，折痕压过笔画
- 关系：梁/唐隐性好感+1
- User：六维边界+1｜人设→干净
- 角色状态：—
- 旗标：不偷看

`,
  );
  t = t.replace(
    /\*\*B｜余光扫邻座\*\*[\s\S]*?(?=\n你若写)/,
    `**B｜余光扫邻座**
- 动作后果：你看见半个字；阿泽抬头，眼神刀一样扫过——或者他没发现
- 关系：失败则林夏弱好感-1
- User：警惕+2（失败再+1）｜六维策略+3｜清醒+1
- 角色状态：—
- 旗标：偷看尝试

`,
  );

  return t;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function patchPartE(text) {
  // Ten-minute options — align to main 8.x
  const map = [
    [
      /\*\*A｜亮得像真的\*\*[\s\S]*?(?=\n\*\*B｜)/,
      `**A｜亮得像真的**
- 关系：沈好感+5｜信任+3
- User：共情+2｜镜头感+1
- 角色状态：沈开放+3｜防备-2｜裂痕-2｜依赖+2
- 旗标：十分钟·沈A

`,
    ],
    [
      /\*\*B｜想看热闹背后\*\*[\s\S]*?(?=\n\*\*C｜)/,
      `**B｜想看热闹背后**
- 关系：沈好感+3｜信任+4
- User：清醒+2｜共情+2
- 角色状态：沈开放+2｜防备-1｜裂痕+1（被看见）
- 旗标：十分钟·沈B

`,
    ],
    [
      /\*\*C｜打趣挡镜头\*\*[\s\S]*?(?=\n## |\n【)/,
      `**C｜打趣挡镜头**
- 关系：沈好感+1｜信任-1
- User：热度+2｜镜头感+2｜共情-1
- 角色状态：沈防备+2｜裂痕+1｜开放-1
- 旗标：十分钟·沈C

`,
    ],
  ];
  // Broader replacements for partE character sections using simpler line-level already done by expand
  return text;
}

const FILES = [
  "love-show-ch1-v2-partA.md",
  "love-show-ch1-v2-partB.md",
  "love-show-ch1-v2-partC.md",
  "love-show-ch1-v2-partD.md",
  "love-show-ch1-v2-partE.md",
  "love-show-ch1-v2-partF.md",
  "love-show-ch1-v2-partG.md",
  "love-show-ch1-v2-partH.md",
  "love-show-ch1-v2-partI.md",
  "love-show-ch1-v2-partJ.md",
  "love-show-ch1-v2-partK.md",
  "love-show-ch1-v2-partL.md",
];

let total = 0;
for (const name of FILES) {
  const fp = path.join(DIR, name);
  if (!fs.existsSync(fp)) {
    console.warn("skip missing", name);
    continue;
  }
  let text = fs.readFileSync(fp, "utf8");
  // Skip if already fully converted? Still run — idempotent-ish for - 数值： and → lines
  if (!text.includes("- 数值：") && !text.includes(" → ") && !/^数值：/m.test(text)) {
    // May still have old inline; check arrow pattern with stats
    if (!/\*\*[^*\n]+?\*\*\s*→\s*.*(好感|信任|热度|警惕|体力|\+\d)/.test(text)) {
      console.log(name, "already clean-ish, ensure header note");
      if (!text.includes("love-show-stat-sheet")) {
        const insertAt = text.indexOf("\n");
        text =
          text.slice(0, insertAt) +
          "\n\n> 结算字段对齐双轨（详见 `love-show-stat-sheet.md`）：关系 / User / 角色状态 / 旗标。\n" +
          text.slice(insertAt);
        fs.writeFileSync(fp, text, "utf8");
        console.log(name, "header only");
      }
      continue;
    }
  }

  let { out, changes } = transformFile(text);
  if (name === "love-show-ch1-v2-partA.md") out = patchPartA(out);
  if (name === "love-show-ch1-v2-partE.md") out = patchPartE(out);

  fs.writeFileSync(fp, out, "utf8");
  total += changes;
  console.log(name, "changes≈", changes);
}
console.log("done, total≈", total);
