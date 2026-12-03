import fs from 'fs'

const path = 'src/phone/apps/evolution/evolutionLogData.ts'
let s = fs.readFileSync(path, 'utf8')

const start145 = s.indexOf("    version: 'V1.4.5'")
const start144 = s.indexOf("    version: 'V1.4.4'")
if (start145 < 0 || start144 < 0 || start145 > start144) {
  console.error('structure unexpected', start145, start144)
  process.exit(1)
}

// Find opening `{` of V1.4.5 record: walk back from version line
let brace145 = s.lastIndexOf('{', start145)
// Find end of V1.4.5: the `},\n  {` before V1.4.4
const end145 = s.lastIndexOf('},', start144)
const record145 = s.slice(brace145, end145 + 1)

// Extract briefSections items from 1.4.5
const briefMatch = record145.match(/briefSections:\s*\[([\s\S]*?)\],\s*categories:/)
const categoriesMatch = record145.match(/categories:\s*\[([\s\S]*)\]\s*\}\s*$/)
if (!briefMatch || !categoriesMatch) {
  console.error('parse 1.4.5 failed')
  process.exit(1)
}
const brief145 = briefMatch[1].trim()
const cats145 = categoriesMatch[1].trim()

// Remove V1.4.5 record (from brace145 through `},\n` after it)
const after145 = s.slice(end145 + 1).replace(/^\s*/, '')
const before145 = s.slice(0, brace145)
s = before145 + after145

// Now patch V1.4.4 header
s = s.replace(
  /version: 'V1\.4\.4',\s*date: '2026\.11\.26',\s*title:\s*'[^']*',/,
  `version: 'V1.4.4',
    date: '2026.11.27',
    title:
      '多款聊天气泡主题 · VN 衣柜换装与流式体验 · 数据中心 Lumi 分片备份',`,
)

// Insert brief sections after `briefSections: [` of 1.4.4
const briefIdx = s.indexOf('briefSections: [')
if (briefIdx < 0) {
  console.error('no briefSections')
  process.exit(1)
}
const insertAt = briefIdx + 'briefSections: ['.length
s = s.slice(0, insertAt) + '\n      ' + brief145.replace(/\n/g, '\n      ') + '\n' + s.slice(insertAt)

// Insert categories modules into feature and optimization of 1.4.4
// Extract feature module and optimization module from cats145
const featureMod = cats145.match(/type: 'feature',\s*modules:\s*\[([\s\S]*?)\],?\s*\},\s*\{[\s\S]*?type: 'optimization'/)
const optMod = cats145.match(/type: 'optimization',\s*modules:\s*\[([\s\S]*?)\]\s*\}/)

if (!featureMod || !optMod) {
  console.error('cat parse fail', !!featureMod, !!optMod)
  process.exit(1)
}

// Insert feature module after first `type: 'feature',\n        modules: [` in 1.4.4
const featAnchor = s.indexOf("type: 'feature',\n        modules: [")
if (featAnchor < 0) {
  console.error('no feature anchor')
  process.exit(1)
}
const featInsert = featAnchor + "type: 'feature',\n        modules: [".length
s =
  s.slice(0, featInsert) +
  '\n          ' +
  featureMod[1].trim().replace(/\n/g, '\n          ') +
  ',\n' +
  s.slice(featInsert)

const optAnchor = s.indexOf("type: 'optimization',\n        modules: [")
if (optAnchor < 0) {
  console.error('no opt anchor')
  process.exit(1)
}
const optInsert = optAnchor + "type: 'optimization',\n        modules: [".length
s =
  s.slice(0, optInsert) +
  '\n          ' +
  optMod[1].trim().replace(/\n/g, '\n          ') +
  ',\n' +
  s.slice(optInsert)

fs.writeFileSync(path, s)
console.log('merged ok, len', s.length)
console.log('has 1.4.5', s.includes("version: 'V1.4.5'"))
console.log('title snippet', s.match(/version: 'V1\.4\.4'[\s\S]{0,200}/)?.[0])
