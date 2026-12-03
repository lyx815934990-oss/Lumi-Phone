/**
 * Pass 2: fix char-hint misfires, align partE 十分钟 to main track,
 * resolve 对象→具体角色 in filler parts, enrich micro-options.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));

const SHORT = {
  沈予舟: "沈",
  顾野: "顾",
  梁知夏: "梁",
  陆景深: "陆",
  乔晚星: "乔",
  唐可微: "唐",
  温以安: "温",
};
const FULLS = Object.keys(SHORT);

function fixFakeFreedomSection(text) {
  // Within each ### 【分支 · 假自由-NAME】 ... next ## or ### 【分支
  return text.replace(
    /(### 【分支 · 假自由-(沈予舟|顾野|梁知夏|陆景深|乔晚星|唐可微|温以安)】)([\s\S]*?)(?=\n## |\n### 【分支 · 假自由-|\n## 自我介绍|$)/g,
    (_, head, name, body) => {
      const s = SHORT[name];
      let b = body;
      // Fix wrong character attribution on 只点头 / 帮忙
      b = b.replace(
        /(\*\*B｜只点头\*\*[\s\S]*?- 关系：)[^\n]+/,
        `$1${s}好感+1`,
      );
      b = b.replace(
        /(\*\*B｜只点头\*\*[\s\S]*?- 角色状态：)[^\n]+/,
        `$1${s}开放+0`,
      );
      b = b.replace(
        /(\*\*B｜只点头\*\*[\s\S]*?- User：)[^\n]+/,
        `$1—`,
      );
      b = b.replace(
        /(\*\*C｜帮忙一件具体小事\*\*[\s\S]*?- 关系：)[^\n]+/,
        `$1${s}好感+3｜${s}信任+1`,
      );
      b = b.replace(
        /(\*\*C｜帮忙一件具体小事\*\*[\s\S]*?- User：)[^\n]+/,
        `$1共情+1｜边界+1`,
      );
      b = b.replace(
        /(\*\*C｜帮忙一件具体小事\*\*[\s\S]*?- 角色状态：)[^\n]+/,
        `$1${s}开放+2｜防备-1｜依赖+1`,
      );
      // Enrich A｜接话 User dims
      b = b.replace(
        /(\*\*A｜接话\*\*[\s\S]*?- User：)热度\+1/,
        `$1热度+1｜镜头感+1`,
      );
      return head + b;
    },
  );
}

function patchPartETenMin(text) {
  const patches = [
    // 沈
    [
      /\*\*A｜亮得像真的\*\*\n(?:- .+\n){4}/,
      `**A｜亮得像真的**
- 关系：沈好感+5｜信任+3
- User：共情+2｜镜头感+1
- 角色状态：沈开放+3｜防备-2｜裂痕-2｜依赖+2
- 旗标：十分钟·沈A
`,
    ],
    [
      /\*\*B｜想看热闹背后\*\*\n(?:- .+\n){4}/,
      `**B｜想看热闹背后**
- 关系：沈好感+3｜信任+4
- User：清醒+2｜共情+2
- 角色状态：沈开放+2｜防备-1｜裂痕+1（被看见）
- 旗标：十分钟·沈B
`,
    ],
    [
      /\*\*C｜打趣挡镜头\*\*\n(?:- .+\n){4}/,
      `**C｜打趣挡镜头**
- 关系：沈好感+1｜信任-1
- User：热度+2｜镜头感+2｜共情-1
- 角色状态：沈防备+2｜裂痕+1｜开放-1
- 旗标：十分钟·沈C
`,
    ],
    // 顾
    [
      /\*\*A｜清楚否认\*\*\n(?:- .+\n){4}/,
      `**A｜清楚否认**
- 关系：顾好感+4｜信任+5
- User：共情+3｜边界+1
- 角色状态：顾防备-3｜裂痕-2｜开放+2｜依赖+2
- 旗标：十分钟·顾A
`,
    ],
    [
      /\*\*B｜说气氛组也重要\*\*\n(?:- .+\n){4}/,
      `**B｜说气氛组也重要**
- 关系：顾好感+1｜信任-2
- User：镜头感+1｜共情-2
- 角色状态：顾防备+2｜裂痕+2｜开放-1
- 旗标：十分钟·顾B
`,
    ],
    [
      /\*\*C｜问伤\*\*\n(?:- .+\n){4}/,
      `**C｜问伤**
- 关系：顾信任+6｜好感+3
- User：共情+3｜胆识+1
- 角色状态：顾开放+3｜防备-2｜裂痕-1｜依赖+2
- 旗标：十分钟·顾C
`,
    ],
    // 梁
    [
      /\*\*A｜现在说\*\*\n(?:- .+\n){4}/,
      `**A｜现在说**
- 关系：梁好感+4｜信任+3
- User：共情+2｜胆识+1
- 角色状态：梁开放+2｜防备-1｜依赖+1
- 旗标：十分钟·梁A
`,
    ],
    [
      /\*\*B｜今晚想\*\*\n(?:- .+\n){4}/,
      `**B｜今晚想**
- 关系：梁好感+5｜信任+5｜解锁夜条
- User：边界+2｜共情+3｜策略+1
- 角色状态：梁开放+3｜防备-3｜依赖+2｜裂痕-1
- 旗标：十分钟·梁B
`,
    ],
    // 陆
    [
      /\*\*A｜看漂亮话\*\*\n(?:- .+\n){4}/,
      `**A｜看漂亮话**
- 关系：陆好感+5｜信任+1
- User：警惕+1｜胆识+2｜清醒+2
- 角色状态：陆开放+2｜防备-1｜裂痕+1
- 旗标：十分钟·陆A
`,
    ],
    [
      /\*\*B｜不想当素材\*\*\n(?:- .+\n){4}/,
      `**B｜不想当素材**
- 关系：陆信任+5｜好感+4
- User：共情+3｜清醒+2｜策略+1
- 角色状态：陆开放+3｜防备-3｜裂痕-2｜依赖+2
- 旗标：十分钟·陆B
`,
    ],
    [
      /\*\*C｜好玩\*\*\n(?:- .+\n){4}/,
      `**C｜好玩**
- 关系：陆信任-2｜好感+1
- User：热度+3｜镜头感+2｜共情-2
- 角色状态：陆防备+2｜配合+1｜依赖-1｜开放-1
- 旗标：十分钟·陆C
`,
    ],
    // 乔
    [
      /\*\*A｜具体\*\*\n(?:- .+\n){4}/,
      `**A｜具体**
- 关系：乔好感+5｜信任+4
- User：边界+3｜清醒+2
- 角色状态：乔开放+2｜防备-3｜依赖+1
- 旗标：十分钟·乔A
`,
    ],
    [
      /\*\*B｜空\*\*\n(?:- .+\n){4}/,
      `**B｜空**
- 关系：乔好感+1｜信任-1
- User：镜头感+1｜边界-1
- 角色状态：乔防备+2｜开放-1
- 旗标：十分钟·乔B
`,
    ],
    [
      /\*\*C｜反问\*\*\n(?:- .+\n){4}/,
      `**C｜反问**
- 关系：乔信任+5｜好感+3
- User：胆识+2｜共情+1｜策略+1
- 角色状态：乔开放+3｜防备-2｜裂痕+1（露半句真）
- 旗标：十分钟·乔C
`,
    ],
    // 唐
    [
      /\*\*A｜先问她累不累\*\*\n(?:- .+\n){4}/,
      `**A｜先问她累不累**
- 关系：唐好感+6｜信任+3
- User：共情+3｜边界+1
- 角色状态：唐开放+2｜防备-2｜依赖+3｜裂痕-1
- 旗标：十分钟·唐A
`,
    ],
    [
      /\*\*C｜让她安排一切\*\*\n(?:- .+\n){4}/,
      `**C｜让她安排一切**
- 关系：唐好感+1｜信任-2
- User：共情-2｜边界-1
- 角色状态：唐防备+2｜依赖-1｜裂痕+1（可微姐陷阱）
- 旗标：十分钟·唐C
`,
    ],
    // 温
    [
      /\*\*A｜问手艺\*\*\n(?:- .+\n){4}/,
      `**A｜问手艺**
- 关系：温好感+6｜信任+5
- User：共情+3｜清醒+1
- 角色状态：温开放+3｜裂痕-3｜防备-2｜依赖+2
- 旗标：十分钟·温A
`,
    ],
    [
      /\*\*B｜只夸可爱\*\*\n(?:- .+\n){4}/,
      `**B｜只夸可爱**
- 关系：温好感+2｜信任+0
- User：镜头感+1｜共情-1
- 角色状态：温裂痕+1｜开放+0｜防备+1
- 旗标：十分钟·温B
`,
    ],
    [
      /\*\*C｜不确定但想知道\*\*\n(?:- .+\n){4}/,
      `**C｜不确定但想知道**
- 关系：温好感+4｜信任+4
- User：边界+2｜共情+2｜策略+1
- 角色状态：温开放+2｜防备-1｜依赖+1｜裂痕-1
- 旗标：十分钟·温C
`,
    ],
    // night micro
    [
      /\*\*A｜起来倒水\*\*\n(?:- .+\n){4}/g,
      `**A｜起来倒水**
- 关系：—
- User：体力-1
- 角色状态：—
- 旗标：可能偶遇
`,
    ],
    [
      /\*\*B｜继续躺\*\*\n(?:- .+\n){4}/g,
      `**B｜继续躺**
- 关系：—
- User：体力+1
- 角色状态：—
- 旗标：—
`,
    ],
    [
      /\*\*A｜继续听\*\*\n(?:- .+\n){4}/g,
      `**A｜继续听**
- 关系：—
- User：体力-1｜策略+2｜清醒+1
- 角色状态：—
- 旗标：演播室情报+
`,
    ],
  ];

  let t = text;
  for (const [re, rep] of patches) {
    t = t.replace(re, rep);
  }
  return t;
}

function resolve对象InFiller(text) {
  // Split by ## 补场 / ## scenes; find nearest character before each ### 【分支】
  const parts = text.split(/(?=^## )/m);
  return parts
    .map((part) => {
      let char = null;
      for (const full of FULLS) {
        if (part.includes(full)) {
          // prefer first dialogue tag character
          const m = part.match(
            new RegExp(`【对白·(${FULLS.join("|")})`),
          );
          if (m) char = m[1];
          else if (!char) char = full;
        }
      }
      if (!char) {
        // also check short mentions in first lines
        for (const [full, s] of Object.entries(SHORT)) {
          if (part.includes(full)) {
            char = full;
            break;
          }
        }
      }
      if (!char) return part;
      const s = SHORT[char];
      return part
        .replace(/对象好感/g, `${s}好感`)
        .replace(/对象信任/g, `${s}信任`)
        .replace(/对象开放/g, `${s}开放`)
        .replace(/对象防备/g, `${s}防备`)
        .replace(/对象依赖/g, `${s}依赖`)
        .replace(/对象配合/g, `${s}配合`)
        .replace(/对象裂痕/g, `${s}裂痕`);
    })
    .join("");
}

function enrichMicroABC(text) {
  // Standard filler A/B/C after dual-track
  return text
    .replace(
      /(\*\*A｜点头\*\*\n- 关系：[^\n]+\n- User：)—(\n- 角色状态：[^\n]+)/g,
      `$1边界+0$2`,
    )
    .replace(
      /(\*\*B｜帮忙\*\*\n- 关系：[^\n]+\n- User：)—(\n- 角色状态：)([^\n]+)/g,
      `$1共情+1｜边界+1$2$3｜防备-1｜依赖+1`,
    )
    .replace(
      /(\*\*A｜保持表情\*\*\n(?:- .+\n)*?- User：)[^\n]*/g,
      `$1热度+1｜镜头感+1`,
    )
    .replace(
      /(\*\*A｜留下多聊两句\*\*\n- 关系：([^\n]+)\n- User：)[^\n]+(\n- 角色状态：)[^\n]+/g,
      (_, p1, rel, p3) => {
        const who = (rel.match(/([沈顾梁陆乔唐温])好感/) || [])[1] || "对象";
        return `${p1}体力-1｜共情+1${p3}${who}开放+1｜依赖+1`;
      },
    )
    .replace(
      /(\*\*B｜点头离开\*\*\n- 关系：([^\n]+)\n- User：)[^\n]+(\n- 角色状态：)[^\n]+/g,
      (_, p1, rel, p3) => {
        const who = (rel.match(/([沈顾梁陆乔唐温])好感/) || [])[1] || "对象";
        return `${p1}—${p3}${who}开放+0`;
      },
    )
    .replace(
      /(\*\*C｜帮忙一件具体事\*\*\n- 关系：([^\n]+)\n- User：)[^\n]+(\n- 角色状态：)[^\n]+/g,
      (_, p1, rel, p3) => {
        const who = (rel.match(/([沈顾梁陆乔唐温])好感/) || [])[1] || "对象";
        return `${p1}共情+1｜边界+1${p3}${who}开放+2｜防备-1｜依赖+1`;
      },
    );
}

function patchPartDNight(text) {
  // Align 分支 08 style private message options
  return text
    .replace(
      /(- 关系：对象好感\+3｜对象信任\+3\n- User：)—(\n- 角色状态：)[^\n]+(\n- 旗标：)—/g,
      `- 关系：对象好感+3｜信任+3\n- User：共情+2｜人设→会记得$2对象开放+1｜防备-1｜依赖+2$3具体谢谢`,
    )
    .replace(
      /- 关系：—\n- User：边界\+1｜人设→干净\n- 角色状态：—\n- 旗标：干净｜热度-1/g,
      `- 关系：—\n- User：热度-1｜边界+1｜人设→干净\n- 角色状态：—\n- 旗标：不发私信`,
    )
    .replace(
      /- 关系：—\n- User：清醒\+1｜边界\+1\n- 角色状态：对象依赖\+1｜开放\+1\n- 旗标：说怕镜头/g,
      `- 关系：对象信任+2｜好感+1\n- User：清醒+1｜边界+1\n- 角色状态：对象依赖+1｜开放+1\n- 旗标：说怕镜头`,
    )
    .replace(
      /- 关系：—\n- User：策略\+3｜共情-1\n- 角色状态：视对象；梁类防备\+2\n- 旗标：问站队/g,
      `- 关系：视对象\n- User：策略+3｜共情-1\n- 角色状态：视对象；梁类防备+2\n- 旗标：问站队`,
    );
}

function dedupeCharStateLines(text) {
  return text.replace(/^- 角色状态：(.+)$/gm, (_, body) => {
    if (body === "—") return `- 角色状态：—`;
    const parts = body.split("｜").map((s) => s.trim());
    const seen = new Set();
    const out = [];
    for (const p of parts) {
      // normalize key without number for soft dedupe of exact dupes
      if (seen.has(p)) continue;
      seen.add(p);
      out.push(p);
    }
    return `- 角色状态：${out.join("｜")}`;
  });
}

function patchPartGBallot(text) {
  // 写票 +6 trust+2 → full dual like main
  return text.replace(
    /- 关系：(沈|顾|梁|陆|乔|唐|温)好感\+6｜\1信任\+2\n- User：—\n- 角色状态：[^\n]+\n- 旗标：—/g,
    (_, s) => {
      const map = {
        沈: "沈开放+2｜依赖+2｜裂痕-1",
        顾: "顾开放+2｜防备-2｜裂痕-1｜依赖+1",
        梁: "梁开放+3｜防备-2｜依赖+2",
        陆: "陆开放+2｜防备-1｜裂痕+1｜依赖+1",
        乔: "乔开放+2｜防备-2｜依赖+1",
        唐: "唐开放+2｜依赖+2｜配合+1",
        温: "温开放+2｜裂痕-2｜依赖+2",
      };
      const userMap = {
        沈: "热度+2｜共情+1｜镜头感+1",
        顾: "热度+3｜共情+2",
        梁: "热度+1｜共情+3｜胆识+1",
        陆: "热度+4｜警惕+1｜胆识+3｜策略+1",
        乔: "边界+3｜清醒+1",
        唐: "共情+2｜边界+1",
        温: "热度+3｜共情+2",
      };
      return `- 关系：${s}好感+6｜信任+2\n- User：${userMap[s]}\n- 角色状态：${map[s]}\n- 旗标：第一印象站队=${s}`;
    },
  );
}

const files = {
  "love-show-ch1-v2-partA.md": (t) =>
    dedupeCharStateLines(fixFakeFreedomSection(t)),
  "love-show-ch1-v2-partB.md": (t) => dedupeCharStateLines(t),
  "love-show-ch1-v2-partC.md": (t) => dedupeCharStateLines(t),
  "love-show-ch1-v2-partD.md": (t) =>
    dedupeCharStateLines(patchPartDNight(resolve对象InFiller(t))),
  "love-show-ch1-v2-partE.md": (t) =>
    dedupeCharStateLines(patchPartETenMin(t)),
  "love-show-ch1-v2-partF.md": (t) =>
    dedupeCharStateLines(enrichMicroABC(resolve对象InFiller(t))),
  "love-show-ch1-v2-partG.md": (t) =>
    dedupeCharStateLines(patchPartGBallot(t)),
  "love-show-ch1-v2-partH.md": (t) => dedupeCharStateLines(t),
  "love-show-ch1-v2-partI.md": (t) => dedupeCharStateLines(t),
  "love-show-ch1-v2-partJ.md": (t) =>
    dedupeCharStateLines(enrichMicroABC(resolve对象InFiller(t))),
  "love-show-ch1-v2-partK.md": (t) =>
    dedupeCharStateLines(enrichMicroABC(t)),
  "love-show-ch1-v2-partL.md": (t) =>
    dedupeCharStateLines(enrichMicroABC(resolve对象InFiller(t))),
};

for (const [name, fn] of Object.entries(files)) {
  const fp = path.join(DIR, name);
  const before = fs.readFileSync(fp, "utf8");
  const after = fn(before);
  fs.writeFileSync(fp, after, "utf8");
  console.log(name, before === after ? "no-op" : "updated");
}
console.log("pass2 done");
