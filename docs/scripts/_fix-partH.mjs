import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const fp = path.join(path.dirname(fileURLToPath(import.meta.url)), "love-show-ch1-v2-partH.md");
let t = fs.readFileSync(fp, "utf8");

const map = {
  泳池边: "顾",
  车库坡道: "陆",
  员工通道: null,
  客房阳台连廊: "乔",
  化妆间角落: "温",
  储物间外: "沈",
  餐厅后门: "唐",
};

function block(s) {
  if (!s) {
    return `**C｜帮忙**
- 动作：搬/拧/按/递
- 关系：阿泽弱好感+2｜弱信任+1
- User：共情+1｜策略+1
- 角色状态：—
- 旗标：后勤互动`;
  }
  return `**C｜帮忙**
- 动作：搬/拧/按/递
- 关系：${s}好感+2｜${s}信任+1
- User：共情+1｜边界+1
- 角色状态：${s}开放+1｜防备-1｜依赖+1
- 旗标：—`;
}

const sections = t.split(/(?=^## )/m);
const rebuilt = sections
  .map((sec) => {
    const title = (sec.match(/^## (.+)$/m) || [])[1];
    if (!title || !(title in map)) return sec;
    const b = block(map[title]);
    return sec.replace(/\*\*C｜帮忙\*\*[\s\S]*?(?=\n## |\n*$)/, b + "\n\n");
  })
  .join("");

fs.writeFileSync(fp, rebuilt);
const samples = rebuilt.match(/\*\*C｜帮忙\*\*\n(?:- .+\n){5}/g);
console.log(samples?.join("\n---\n"));
console.log("backslash artifacts", (rebuilt.match(/\\+/g) || []).length);
