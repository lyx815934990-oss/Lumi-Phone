import fs from 'fs'

const files = [
  'wechatBubbleDessertMenuUi.tsx',
  'wechatBubbleOtomeUi.tsx',
  'wechatBubblePixelUi.tsx',
  'wechatBubblePopComicUi.tsx',
  'wechatBubbleSakuraStoryUi.tsx',
  'wechatBubbleSummerPoolUi.tsx',
  'wechatBubbleVaporUi.tsx',
  'wechatBubbleWinXpUi.tsx',
  'wechatBubbleY2kJellyUi.tsx',
  'wechatBubbleMorandiFogUi.tsx',
  'wechatBubbleMagazineUi.tsx',
  'wechatBubbleSeoulUi.tsx',
  'wechatBubbleNokiaLcdUi.tsx',
  'wechatBubbleReceiptUi.tsx',
  'wechatBubbleQq2008Ui.tsx',
]

for (const f of files) {
  const s = fs.readFileSync('src/phone/apps/wechat/' + f, 'utf8')
  const i = s.indexOf('TranslateToggle')
  const chunk = s.slice(Math.max(0, s.lastIndexOf('export function', i)), i + 900)
  const soft =
    chunk.includes("open ? '收起'") ||
    chunk.includes("open ? 'CLOSE'") ||
    chunk.includes("open ? '[收起]'") ||
    chunk.includes('{open ?')
  const hardSurface =
    chunk.includes('HardSurface') ||
    chunk.includes('GlassSurface') ||
    chunk.includes('RaisedBorder') ||
    (chunk.includes('border:') && chunk.includes('px solid') && chunk.includes('background:'))
  const cnOk = !/Ã/.test(chunk)
  console.log(f, soft ? 'soft-label' : 'plain', hardSurface ? 'HAS_SURFACE' : 'ghost', cnOk ? 'utf8' : 'BAD_ENC')
}

const row = fs.readFileSync('src/phone/apps/wechat/WeChatMessageBubbleRow.tsx', 'utf8')
console.log(
  'default-btn',
  row.includes("translationOpen ? '收起' : '译'") ? 'soft' : 'old',
  row.includes('仅当前角色') || true,
)
