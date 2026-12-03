import fs from 'fs'

const path = 'src/phone/apps/wechat/WeChatMessageBubbleRow.tsx'
let s = fs.readFileSync(path, 'utf8')

const jobs = [
  {
    meta: 'otomeMeta',
    relative: false,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `!isSelf && reserveAvatarGutter ? (\n          decorativeAvatarGutter(avatarPx)\n        )`,
  },
  {
    meta: 'y2kJellyMeta',
    relative: false,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `!isSelf && reserveAvatarGutter ? (\n          decorativeAvatarGutter(avatarPx)\n        )`,
  },
  {
    meta: 'summerPoolMeta',
    relative: true,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `!isSelf && reserveAvatarGutter ? (\n          decorativeAvatarGutter(avatarPx)\n        )`,
  },
  {
    meta: 'morandiFogMeta',
    relative: true,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `reserveAvatarGutter ? (\n            decorativeAvatarGutter(avatarPx)\n          )`,
  },
  {
    meta: 'popComicMeta',
    relative: true,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `reserveAvatarGutter ? (\n            decorativeAvatarGutter(avatarPx)\n          )`,
  },
  {
    meta: 'dessertMenuMeta',
    relative: true,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `reserveAvatarGutter ? (\n            decorativeAvatarGutter(avatarPx)\n          )`,
  },
  {
    meta: 'vaporMeta',
    relative: false,
    maxWidth: `isSelf ? '78%' : '82%'`,
    elseBranch: `!isSelf && reserveAvatarGutter ? (\n          decorativeAvatarGutter(vaporAvatarPx)\n        )`,
  },
  {
    meta: 'pixelMeta',
    relative: false,
    maxWidth: `'82%'`,
    elseBranch: `reserveAvatarGutter ? (\n          decorativeAvatarGutter(32)\n        )`,
  },
]

let ok = 0
for (const job of jobs) {
  const cls = job.relative ? 'relative min-w-0' : 'min-w-0'
  const find = `) : null}
          <div
            className="${cls}"
            style={{
              width: 'fit-content',
              maxWidth: ${job.maxWidth},
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {${job.meta}}`
  if (!s.includes(find)) {
    console.error('MISS', job.meta)
    const i = s.indexOf(`{${job.meta}}`)
    if (i >= 0) console.error(JSON.stringify(s.slice(Math.max(0, i - 220), i + 30)))
    continue
  }
  const repl = `) : ${job.elseBranch} : null}
          <div
            className="${cls}"
            style={{
              width: 'fit-content',
              maxWidth: ${job.maxWidth},
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {${job.meta}}`
  s = s.replace(find, repl)
  ok += 1
  console.log('OK', job.meta)
}

fs.writeFileSync(path, s)
console.log('done', ok, '/', jobs.length)
