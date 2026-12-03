import fs from 'fs'

const p = 'src/phone/apps/evolution/evolutionLogData.ts'
let s = fs.readFileSync(p, 'utf8')

const oldPath = '微信 › 外观 / 聊天设置 › 气泡 › 模版 ›'
const newPath = '微信 › 我 › 外观与主题 › 聊天气泡 › 模版 ›'
const n = s.split(oldPath).length - 1
s = s.split(oldPath).join(newPath)
console.log('path replacements', n)

// Also normalize any already-partial updates that used 我 › 外观与主题 but keep consistent
const already = '微信 › 我 › 外观与主题 › 聊天气泡 › 模版 ›'
console.log('new path count', s.split(already).length - 1)

s = s.replace(
  '在人设编辑的世界书档案室，可以把当前全部内容导出成文件备份；也可以把别人的世界书文件导入进来，追加到现有内容后面，不会覆盖你原来写好的部分。',
  '在人设编辑的世界书档案室，可以把当前全部内容导出为 Lumi 世界书文件备份；也可以导入同格式的 Lumi 世界书包，追加到现有内容后面，不会覆盖你原来写好的部分。暂不支持其它来源的 JSON。',
)

s = s.replace(
  '导出：把当前角色（或玩家身份）下全部世界书内容打成一份文件，方便备份、换机或分享设定。',
  '导出：把当前角色（或玩家身份）下全部世界书内容打成 Lumi 世界书文件，方便备份、换机或分享设定。',
)

s = s.replace(
  '导入：支持本应用导出的世界书包，以及常见世界书条目格式。导入后会追加到现有内容前面，不覆盖你原来写好的部分。',
  '导入：目前仅支持 Lumi 内置格式的世界书包（本应用导出的那种）。导入后会追加到现有内容前面，不覆盖你原来写好的部分；暂不支持其它 JSON / 酒馆等格式。',
)

// Soften third item if it implies multi-format (常驻与关键词 is fine)
fs.writeFileSync(p, s)
console.log('remaining old paths', s.split(oldPath).length - 1)
console.log('done')
