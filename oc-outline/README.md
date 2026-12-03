# 织章 · 章节大纲写作台

独立的本地写作网页：以**章节大纲树**为主，轻量角色作出场引用。数据保存在浏览器 `localStorage`，与 Lumi / 手机壳等系统无关。

## 功能

- 多项目大厅（新建 / 复制 / 删除 / 导入）
- **章节大纲**：三栏写作台（树 · 节点 · 出场快捷挂载）
- **OC 档案**：完整人设圣经（名片 / 外貌 / 声音 / 性格 / 口语 / 背景 / 好感 / 反差·关系 / 弧线·日常 / 成人向 / 补笔）
- 节点：目标 / 冲突 / 结果 / 正文，状态草稿·写作中·定稿
- 树操作：同级 / 子级、上移下移、升降级、复制删除
- 自动保存；导出 Markdown（含完整档案）/ JSON；备份全部项目

## 开发

```bash
cd oc-outline
npm install
npm run dev
```

若本机 C 盘空间不足，可将 npm 缓存指到 D 盘后再安装：

```powershell
$env:npm_config_cache = "D:\npm-cache"
$env:TEMP = "D:\temp"
$env:TMP = "D:\temp"
npm install
```

## 构建

```bash
npm run build
npm run preview
```

构建产物在 `dist/`，可直接静态托管。
