import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const fp = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "love-show-ch1-v2-partJ.md",
);
let t = fs.readFileSync(fp, "utf8");

const FULLS = ["沈予舟", "顾野", "梁知夏", "陆景深", "乔晚星", "唐可微", "温以安"];
const SHORT = {
  沈予舟: "沈",
  顾野: "顾",
  梁知夏: "梁",
  陆景深: "陆",
  乔晚星: "乔",
  唐可微: "唐",
  温以安: "温",
};
const NPC = ["林夏", "阿泽", "秦川", "米露", "裴舟", "阮青", "禾禾", "许澄"];

const parts = t.split(/(?=^## )/m);
const out = parts
  .map((sec) => {
    const dm = sec.match(/【对白·([^｜\]]+)/);
    const who = dm && dm[1];
    if (!who) return sec;
    if (NPC.includes(who)) {
      return sec
        .replace(
          /\*\*A｜伸手帮忙\*\*\n- 关系：[^\n]+\n- User：[^\n]+\n- 角色状态：[^\n]+/g,
          `**A｜伸手帮忙**\n- 关系：${who}弱好感+2｜弱信任+1\n- User：共情+1｜边界+1\n- 角色状态：—`,
        )
        .replace(
          /\*\*B｜点头路过\*\*\n- 关系：[^\n]+\n- User：[^\n]+\n- 角色状态：[^\n]+/g,
          `**B｜点头路过**\n- 关系：${who}弱好感+1\n- User：—\n- 角色状态：—`,
        );
    }
    if (FULLS.includes(who)) {
      const s = SHORT[who];
      return sec
        .replace(/邻座好感/g, `${s}好感`)
        .replace(/邻座信任/g, `${s}信任`)
        .replace(/邻座开放/g, `${s}开放`)
        .replace(/邻座依赖/g, `${s}依赖`);
    }
    return sec;
  })
  .join("");

fs.writeFileSync(fp, out);
console.log("邻座 left", (out.match(/邻座/g) || []).length);
console.log("林夏弱", (out.match(/林夏弱好感/g) || []).length);
console.log("阿泽弱", (out.match(/阿泽弱好感/g) || []).length);
