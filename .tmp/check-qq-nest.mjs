import fs from 'node:fs'
const lines = fs.readFileSync('src/phone/apps/wechat/ChatRoom.tsx', 'utf8').split(/\n/)
for (const n of [20509, 20510, 20511, 20567, 20568, 20569, 20570, 20577, 20578, 20579, 20941, 20942, 20943, 20944, 20945]) {
  console.log(n + ': ' + (lines[n - 1] || '').trim().slice(0, 110))
}
