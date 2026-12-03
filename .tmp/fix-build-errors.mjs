import fs from 'fs'
import path from 'path'

const root = process.cwd()

function read(p) {
  return fs.readFileSync(path.join(root, p), 'utf8')
}
function write(p, s) {
  fs.writeFileSync(path.join(root, p), s)
  console.log('patched', p)
}

// 1) Discord ease string -> cubic bezier tuple
{
  const p = 'src/phone/apps/wechat/wechatBubbleDiscordUi.tsx'
  let s = read(p)
  s = s.replace(
    "ease: 'cubic-bezier(0.2, 0, 0, 1)' as const,",
    'ease: [0.2, 0, 0, 1] as [number, number, number, number],',
  )
  s = s.replace(
    'export type DiscordPalette = typeof DISCORD_DARK',
    'export type DiscordPalette = typeof DISCORD_DARK | typeof DISCORD_LIGHT',
  )
  write(p, s)
}

// 2) Sakura ease-in-out -> easeInOut
{
  const p = 'src/phone/apps/wechat/wechatBubbleSakuraStoryUi.tsx'
  let s = read(p)
  s = s.replace("ease: 'ease-in-out',", "ease: 'easeInOut',")
  write(p, s)
}

// 3) psyche_radar in WeChatPlusActionId
{
  const p = 'src/phone/apps/wechat/WeChatChatPlusMenu.tsx'
  let s = read(p)
  if (!s.includes("'psyche_radar'")) {
    s = s.replace("| 'reply_token'", "| 'reply_token'\n  | 'psyche_radar'")
    write(p, s)
  } else if (!s.includes("| 'psyche_radar'")) {
    // only in PAGE3, add to type
    s = s.replace("| 'reply_token'", "| 'reply_token'\n  | 'psyche_radar'")
    write(p, s)
  } else {
    console.log('psyche_radar already in type? check')
    // check type union
    const m = s.match(/export type WeChatPlusActionId =([\s\S]*?)\n\ntype PlusMenuItem/)
    if (m && !m[1].includes('psyche_radar')) {
      s = s.replace("| 'reply_token'", "| 'reply_token'\n  | 'psyche_radar'")
      write(p, s)
    } else console.log('skip plus menu')
  }
}

console.log('phase1 done')
