/**
 * V1.4.4：主题预设相关条目整合进「新增」，去掉主题侧的优化/修复表述。
 */
import fs from 'node:fs'

const path = 'src/phone/apps/evolution/evolutionLogData.ts'
let s = fs.readFileSync(path, 'utf8')

const vStart = s.indexOf("version: 'V1.4.4'")
const vNext = s.indexOf("version: 'V1.4.3'")
if (vStart < 0 || vNext < 0) throw new Error('V1.4.4 block not found')
const before = s.slice(0, vStart)
const block = s.slice(vStart, vNext)
const after = s.slice(vNext)

function mustReplace(hay, from, to, label) {
  if (!hay.includes(from)) throw new Error(`missing: ${label}`)
  return hay.replace(from, to)
}

let b = block

// ---- brief: remove theme fix/opt; enrich theme briefs; add Discord + 共用能力 ----
b = mustReplace(
  b,
  `      {
        title: '微信私聊 · 复古像素主题',
        body:
          '新增深蓝绿掌机皮：像素字体与 4px 网格底；硬边对话框气泡；顶栏时钟/血条/齿轮；底栏 MENU·相机·输入·表情·麦·A 键全常驻，快门闪白「咔嚓」。',
      },`,
  `      {
        title: '微信私聊 · 复古像素主题',
        body:
          '新增深蓝绿掌机皮：像素字体与 4px 网格底；硬边对话框气泡；顶栏时钟/血条/齿轮；底栏 MENU·相机·输入·表情·麦·A 键全常驻，快门闪白「咔嚓」；刷新 / 重进后仍保持像素皮。',
      },`,
  'brief pixel',
)

b = mustReplace(
  b,
  `      {
        title: '微信私聊 · 便利店小票主题',
        body:
          '新增米黄小票皮：等宽字体、虚线分割与商品点线行；顶栏店名/营业中/剧情日期/会员状态/SET；底栏 MENU·CAM·输入·:)·MIC·PRINT 全常驻；出纸入场与 REPRINT 快门；跨满 7 个日历日时底部打出周结算彩蛋。',
      },`,
  `      {
        title: '微信私聊 · 便利店小票主题',
        body:
          '新增米黄小票皮：等宽字体、虚线分割与商品点线行；顶栏店名/营业中/剧情日期/会员状态/SET；底栏 MENU·CAM·输入·:)·MIC·PRINT 全常驻；出纸入场与 REPRINT 快门；跨满 7 日周结算彩蛋；刷新 / 重进后仍保持小票皮。',
      },`,
  'brief receipt',
)

b = mustReplace(
  b,
  `      {
        title: '微信私聊 · 甜点店主题',
        body:
          '新增奶油格纹菜单皮：草莓/巧克力配色、蕾丝顶栏与糖霜气泡；底栏六键常驻（想点些什么… / 叮）；设置、时间、表情、体征共用甜点店皮肤。',
      },
      {
        title: '线下约会 · VN/IF/平行流式',`,
  `      {
        title: '微信私聊 · 甜点店主题',
        body:
          '新增奶油格纹菜单皮：草莓/巧克力配色、蕾丝顶栏与糖霜气泡；底栏六键常驻（想点些什么… / 叮）；设置、时间、表情、体征共用甜点店皮肤。',
      },
      {
        title: '微信私聊 · Discord 主题',
        body:
          '新增 Discord 经典风：Blurple 列表流、频道感顶栏与日夜切换；翻译为贴近时间戳的「译 / 收起」淡色文字链；设置 / 心语 / 时间 / 红包转账跟皮。',
      },
      {
        title: '微信私聊 · 气泡主题共用能力',
        body:
          '各气泡主题顶栏统一「更多」（剧情时间 / 日夜 / 通话 / 聊天设置），体征进加号页；连续消息补齐头像占位，文字与表情包左右对齐；设置、心语、时间与支付页跟随当前主题皮。',
      },
      {
        title: '线下约会 · VN/IF/平行流式',`,
  'brief insert discord+shared',
)

b = mustReplace(
  b,
  `      {
        title: '修复 · 像素主题刷新丢失',
        body:
          '修复套用「复古像素」后刷新 / 重进聊天又退回默认皮：主题归一化原先丢掉 pixel 尾巴字段，现已可正确持久化与恢复。',
      },
`,
  '',
  'remove brief pixel fix',
)

b = mustReplace(
  b,
  `      {
        title: '优化 · Discord 主题翻译按钮',
        body:
          'Discord 皮的「翻译」从带底色边框的小按钮改成贴近时间戳的淡色文字链（译 / 收起），不那么抢戏。',
      },
`,
  '',
  'remove brief discord opt',
)

// ---- feature: enrich pixel / receipt; add Discord + shared theme modules after 波普 ----
b = mustReplace(
  b,
  `              d(
                '底栏常驻：MENU / 相机 /「输入指令…」/ 表情 / 声波麦 / 黄色 A 键；快门整屏闪白 +「咔嚓」；MENU 面板像素标题。',
              ),
            ],
          },
          {
            moduleName: '外观 · 便利店小票主题',`,
  `              d(
                '底栏常驻：MENU / 相机 /「输入指令…」/ 表情 / 声波麦 / 黄色 A 键；快门整屏闪白 +「咔嚓」；MENU 面板像素标题。',
              ),
              d(
                '持久化：套用后刷新页面或重进私聊仍保持像素尾巴与常驻六键底栏，不会退回默认皮。',
              ),
            ],
          },
          {
            moduleName: '外观 · 便利店小票主题',`,
  'feature pixel persist',
)

b = mustReplace(
  b,
  `              d(
                '底栏常驻：MENU / CAM / 点线输入 / :) / MIC|REC /「PRINT →」；发送轻下沉；快门叠字 REPRINT；跨满 7 日底部周结算彩蛋。',
              ),
            ],
          },
          {
            moduleName: '外观 · 首尔极简主题',`,
  `              d(
                '底栏常驻：MENU / CAM / 点线输入 / :) / MIC|REC /「PRINT →」；发送轻下沉；快门叠字 REPRINT；跨满 7 日底部周结算彩蛋。',
              ),
              d(
                '持久化：套用后刷新 / 重进私聊仍保持小票尾巴与 MENU·PRINT 六键布局。',
              ),
            ],
          },
          {
            moduleName: '外观 · 首尔极简主题',`,
  'feature receipt persist',
)

b = mustReplace(
  b,
  `              d(
                '底栏六键常驻：+ / 相机 / 输入 / 表情 / 麦 / BAM!；设置、时间、表情、体征面板共用硬边黄网点皮。',
              ),
            ],
          },
          {
            moduleName: '线下约会 · IF 线 HTML 网页格式',`,
  `              d(
                '底栏六键常驻：+ / 相机 / 输入 / 表情 / 麦 / BAM!；设置、时间、表情、体征面板共用硬边黄网点皮。',
              ),
            ],
          },
          {
            moduleName: '外观 · Discord 经典主题',
            entryPath: '微信 › 外观 / 聊天设置 › 气泡 › 模版 › Discord',
            items: [
              d(
                '一键套用：Blurple 紫蓝、无气泡纯列表流排版、频道感顶栏；可勾选夜间模式（未勾选为日间）。',
              ),
              d(
                '翻译：贴近时间戳的淡色文字链；未展开显示「译」，展开显示「收起」并带下划线，日夜间色板跟皮。',
              ),
              d(
                '二级页跟皮：聊天设置、心语、时间设置与红包 / 转账页跟随 Discord 色板。',
              ),
            ],
          },
          {
            moduleName: '微信私聊 · 气泡主题共用能力',
            entryPath: '微信 › 私聊 › 标题栏 › 更多 · 气泡模版',
            items: [
              d(
                '顶栏更多：各气泡主题顶栏右侧统一为「更多」，收纳剧情时间、日夜切换（支持的主题）、音视频通话与聊天设置；菜单挂到手机壳层。',
              ),
              d(
                '体征监测：改到加号功能面板，私聊角色会话内使用，顶栏不再堆一排按钮。',
              ),
              d(
                '头像与对齐：装饰主题连续消息无头像行仍保留头像槽；图片 / 表情包与文字气泡左右缘对齐。',
              ),
              d(
                '二级页跟皮：设置、心语、时间与红包转账跟随当前气泡主题色板（含 LINE / iMessage / Telegram / Talkmaker 等）。',
              ),
            ],
          },
          {
            moduleName: '线下约会 · IF 线 HTML 网页格式',`,
  'feature insert discord+shared',
)

// ---- optimization: remove Discord / 顶栏三点 / 装饰对齐 ----
b = mustReplace(
  b,
  `          {
            moduleName: '外观 · Discord 主题翻译按钮',
            entryPath: '微信 › 外观 / 聊天设置 › 气泡 › 模版 › Discord',
            items: [
              d(
                '去掉翻译钮的底色与描边，改成与时间戳同级的淡色文字链；未展开显示「译」，展开显示「收起」并带下划线，日夜间色板一并正确。',
              ),
            ],
          },
          {
            moduleName: '微信私聊 · 顶栏三点菜单',
            entryPath: '微信 › 私聊 › 标题栏 › 更多',
            items: [
              d(
                '入口收拢：各气泡主题（含微信 / iMessage / Telegram / LINE / Discord / Twitter 与装饰皮）顶栏右侧统一为「更多」，不再并排堆时钟、体征、设置等多枚按钮。',
              ),
              d(
                '菜单内容：弹出项含剧情时间、日夜切换（支持的主题）、音视频通话与聊天设置；菜单挂到手机壳层，避免被毛玻璃顶栏裁切。',
              ),
              d(
                '体征监测搬家：生理 / 体征监测改到加号功能面板第 3 页，私聊角色会话内使用。',
              ),
            ],
          },
`,
  '',
  'remove opt discord+header',
)

b = mustReplace(
  b,
  `          {
            moduleName: '微信私聊 · 装饰主题头像与气泡对齐',
            entryPath: '微信 › 私聊 › 气泡主题',
            items: [
              d(
                '合并气泡占位：波普 / 甜点 / WinXP / 首尔 / 乙女 / Y2K / 夏日 / 莫兰迪 / 蒸汽波 / 像素等主题，无头像行仍保留头像槽宽度。',
              ),
              d(
                '表情包对齐：图片/表情包行与文字气泡共用同一条左右缘，不再忽左忽右。',
              ),
            ],
          },
`,
  '',
  'remove opt align',
)

// ---- fix: remove pixel / receipt theme persistence ----
b = mustReplace(
  b,
  `          {
            moduleName: '外观 · 复古像素主题刷新后丢失',
            entryPath: '微信 › 外观 / 聊天设置 › 气泡 › 模版 › 复古像素',
            items: [
              d(
                '问题：已套用「复古像素」掌机皮，刷新页面或重新进入私聊后，聊天室又变回默认样式，选中态也不再显示。',
              ),
              d(
                '原因：定制主题加载归一化时，bubbleTailStyle / messengerBubbleStyle 白名单未收录 pixel，读库后被丢弃并回落到默认尾巴，输入栏布局也随之失配。',
              ),
              d(
                '修复：归一化白名单补上 pixel，套用后的气泡尾巴与 messenger 标记可正确落库并在重进时恢复；输入栏会按尾巴再次对齐为像素常驻六键布局。',
              ),
            ],
          },
          {
            moduleName: '外观 · 便利店小票主题可持久化',
            entryPath: '微信 › 外观 / 聊天设置 › 气泡 › 模版 › 便利店小票',
            items: [
              d(
                '同步修复：主题归一化白名单已收录 receipt，套用小票皮后刷新 / 重进聊天不会退回默认尾巴，输入栏仍保持 MENU·PRINT 六键布局。',
              ),
            ],
          },
`,
  '',
  'remove fix pixel+receipt',
)

fs.writeFileSync(path, before + b + after)
console.log('ok')
