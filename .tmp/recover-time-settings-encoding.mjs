import fs from 'fs'

const src = 'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
const recoveredPath = 'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.recovered.tsx'
const historyPath =
  'C:/Users/Administrator/AppData/Roaming/Cursor/User/History/141d9d1f/Dd1N.tsx'

let s = fs.readFileSync(src, 'utf8')
for (let i = 1; i <= 6; i++) {
  s = Buffer.from(s, 'latin1').toString('utf8')
  const ok = s.includes('的时间设置') || s.includes('仅当前角色')
  const bad = (s.match(/\uFFFD/g) || []).length
  console.log(`layer ${i}: ok=${ok} replacement=${bad} len=${s.length}`)
  if (ok) {
    fs.writeFileSync(recoveredPath, s)
    break
  }
}

const hist = fs.readFileSync(historyPath, 'utf8')
console.log('history:', {
  lines: hist.split('\n').length,
  sakura: hist.includes('sakuraStoryChrome'),
  summer: hist.includes('summerPoolChrome'),
  dessert: hist.includes('dessertMenuChrome'),
  ink: (hist.match(/soft: '([^']+)'/) || [])[1],
})

if (fs.existsSync(recoveredPath)) {
  const rec = fs.readFileSync(recoveredPath, 'utf8')
  const badLines = rec
    .split('\n')
    .map((l, i) => [i + 1, l])
    .filter(([, l]) => l.includes('\uFFFD'))
  console.log('recovered bad lines', badLines.length)
  for (const [n, l] of badLines.slice(0, 40)) {
    console.log(n, l.slice(0, 140))
  }
  console.log('recovered flags', {
    sakura: rec.includes('sakuraStoryChrome'),
    dateNow: rec.includes('return Date.now()'),
    ink111: rec.includes('#111111'),
    rounded14: (rec.match(/rounded-\[14px\]/g) || []).length,
  })
}
