import fs from 'fs'

/** @type {Array<{file:string, old:string, neu:string, label:string}>} */
const patches = [
  {
    file: 'src/phone/apps/wechat/wechatBubbleDessertMenuUi.tsx',
    label: 'dessert',
    old: `export function DessertMenuTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-dessert-menu-press shrink-0 border-0 px-2.5 py-1"
      style={{
        ...dessertMenuFontStyle({
          fontSize: 11,
          color: DESSERT_MENU.chocolate,
          opacity: open ? 1 : 0.6,
        }),
        background: DESSERT_MENU.bg,
        border: \`1px dashed \${DESSERT_MENU.chocolate}\`,
        borderRadius: DESSERT_MENU.pillRadius,
        marginLeft: 6,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function DessertMenuTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-dessert-menu-press shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...dessertMenuMetaStyle({
          fontSize: 10,
          color: open ? DESSERT_MENU.primary : DESSERT_MENU.muted,
          opacity: open ? 1 : 0.5,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginLeft: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleOtomeUi.tsx',
    label: 'otome',
    old: `export function OtomeTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="shrink-0 border-0 px-2 py-0.5"
      style={otomeFontStyle({
        fontSize: 11,
        color: OTOME.icon,
        background: OTOME.translateFill,
        border: \`1px solid \${OTOME.softStroke}\`,
        borderRadius: 999,
        opacity: open ? 1 : 0.55,
        transition: \`opacity \${OTOME.hoverMs}ms ease-out\`,
        marginLeft: 6,
      })}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.55'
      }}
    >
      翻译
    </button>
  )
}`,
    neu: `export function OtomeTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={otomeMetaStyle({
        fontSize: 10,
        color: open ? OTOME.accent : OTOME.icon,
        opacity: open ? 1 : 0.45,
        textDecoration: open ? 'underline' : 'none',
        transition: \`opacity \${OTOME.hoverMs}ms ease-out\`,
        marginLeft: 4,
      })}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.45'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubblePixelUi.tsx',
    label: 'pixel',
    old: `export function PixelTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-pixel-translate-btn inline-block shrink-0 whitespace-nowrap"
      style={{
        ...pixelFontStyle({
          fontSize: 14,
          lineHeight: '20px',
          color: PIXEL.yellow,
          background: PIXEL.chrome,
          border: \`2px solid \${PIXEL.yellow}\`,
          borderRadius: 0,
          padding: '2px 6px',
          opacity: open ? 1 : 0.55,
          transition: \`opacity \${PIXEL.enterMs}ms steps(\${PIXEL.steps})\`,
        }),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.55'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function PixelTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-pixel-translate-btn inline-block shrink-0 whitespace-nowrap border-0 bg-transparent px-0.5 py-0"
      style={{
        ...pixelFontStyle({
          fontSize: 11,
          lineHeight: '14px',
          color: open ? PIXEL.yellow : PIXEL.mint,
          opacity: open ? 1 : 0.5,
          transition: \`opacity \${PIXEL.enterMs}ms steps(\${PIXEL.steps})\`,
        }),
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.5'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '[收起]' : '[译]'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubblePopComicUi.tsx',
    label: 'pop',
    old: `export function PopComicTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-pop-comic-press shrink-0 border-0 px-2 py-1"
      style={{
        ...popComicFontStyle({
          fontSize: 11,
          color: POP_COMIC.ink,
          textTransform: 'uppercase',
          opacity: open ? 1 : 0.6,
        }),
        ...popComicHardSurface(POP_COMIC.yellow, { radius: 0 }),
        marginLeft: 6,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function PopComicTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-pop-comic-press shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...popComicMetaStyle({
          fontSize: 10,
          color: open ? POP_COMIC.primary : POP_COMIC.ink,
          textTransform: 'uppercase',
          opacity: open ? 1 : 0.45,
          letterSpacing: '0.04em',
        }),
        marginLeft: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? 'CLOSE' : 'TR.'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleSakuraStoryUi.tsx',
    label: 'sakura',
    old: `export function SakuraStoryTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-sakura-story-press shrink-0 border-0 px-2.5 py-1"
      style={{
        ...sakuraStoryFontStyle({
          fontSize: 11,
          color: SAKURA_STORY.deep,
          opacity: open ? 1 : 0.6,
        }),
        background: SAKURA_STORY.white,
        border: \`1px solid \${SAKURA_STORY.glassBorder}\`,
        borderRadius: SAKURA_STORY.pillRadius,
        marginLeft: 6,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function SakuraStoryTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-sakura-story-press shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...sakuraStoryMetaStyle({
          fontSize: 10,
          color: open ? SAKURA_STORY.accent : SAKURA_STORY.muted,
          opacity: open ? 1 : 0.5,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginLeft: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleSummerPoolUi.tsx',
    label: 'pool',
    old: `export function SummerPoolTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-summer-pool-press inline-flex items-center px-2 py-0.5"
      style={{
        ...summerPoolMetaStyle({
          fontSize: 11,
          color: SUMMER_POOL.primary,
          opacity: open ? 1 : 0.6,
        }),
        ...summerPoolGlassSurface(SUMMER_POOL.otherBubble, {
          border: 'rgba(29,167,224,0.55)',
          radius: SUMMER_POOL.pillRadius,
          extraShadow: 'none',
          blur: 'blur(8px)',
        }),
        minHeight: 22,
        marginInline: 6,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function SummerPoolTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-summer-pool-press inline-flex items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...summerPoolMetaStyle({
          fontSize: 10,
          color: open ? SUMMER_POOL.primary : SUMMER_POOL.muted,
          opacity: open ? 1 : 0.5,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginInline: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleVaporUi.tsx',
    label: 'vapor',
    old: `export function VaporTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="shrink-0 border-0 px-2 py-0.5"
      style={vaporFontStyle({
        fontSize: 11,
        letterSpacing: '0.12em',
        color: VAPOR.cyan,
        background: 'transparent',
        border: \`1px solid \${VAPOR.cyan}\`,
        borderRadius: VAPOR.pillRadius,
        opacity: open ? 1 : 0.55,
        boxShadow: open ? VAPOR.glowCyanSoft : 'none',
        transition: \`opacity \${VAPOR.hoverMs}ms ease-out, box-shadow \${VAPOR.hoverMs}ms ease-out\`,
        marginLeft: 6,
      })}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
        e.currentTarget.style.boxShadow = VAPOR.glowCyan
      }}
      onMouseLeave={(e) => {
        if (!open) {
          e.currentTarget.style.opacity = '0.55'
          e.currentTarget.style.boxShadow = 'none'
        }
      }}
    >
      TRANSLATE
    </button>
  )
}`,
    neu: `export function VaporTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="shrink-0 border-0 bg-transparent px-0.5 py-0 leading-none"
      style={vaporMetaStyle({
        fontSize: 9,
        letterSpacing: '0.14em',
        color: open ? VAPOR.pink : VAPOR.cyan,
        opacity: open ? 1 : 0.45,
        textShadow: open ? VAPOR.glowCyanSoft : 'none',
        transition: \`opacity \${VAPOR.hoverMs}ms ease-out, text-shadow \${VAPOR.hoverMs}ms ease-out\`,
        marginLeft: 4,
      })}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '1'
      }}
      onMouseLeave={(e) => {
        if (!open) e.currentTarget.style.opacity = '0.45'
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? 'CLOSE' : 'TR'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleWinXpUi.tsx',
    label: 'winxp',
    old: `export function WinXpTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="inline-block px-1.5 py-0.5"
      style={{
        ...winXpMetaStyle({ color: open ? WIN_XP.white : WIN_XP.ink, fontSize: 11 }),
        background: open ? WIN_XP.select : WIN_XP.face,
        ...winXpRaisedBorder({ borderWidth: 1 }),
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function WinXpTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="inline-block border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...winXpMetaStyle({
          color: open ? WIN_XP.select : WIN_XP.muted,
          fontSize: 10,
          opacity: open ? 1 : 0.55,
          textDecoration: open ? 'underline' : 'none',
        }),
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleY2kJellyUi.tsx',
    label: 'y2k',
    old: `export function Y2kJellyTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-y2k-jelly-press inline-flex items-center px-2 py-0.5"
      style={{
        ...y2kJellyMetaStyle({
          fontSize: 11,
          color: Y2K_JELLY.pink,
          opacity: open ? 1 : 0.6,
        }),
        ...y2kJellySurface(Y2K_JELLY.white, {
          border: Y2K_JELLY.pink,
          radius: Y2K_JELLY.pillRadius,
          extraShadow: 'none',
        }),
        minHeight: 22,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function Y2kJellyTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-y2k-jelly-press inline-flex items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...y2kJellyMetaStyle({
          fontSize: 10,
          color: open ? Y2K_JELLY.pink : Y2K_JELLY.blue,
          opacity: open ? 1 : 0.45,
          textDecoration: open ? 'underline' : 'none',
        }),
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleMorandiFogUi.tsx',
    label: 'morandi',
    old: `export function MorandiFogTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-morandi-fog-press inline-flex items-center px-2 py-0.5"
      style={{
        ...morandiFogMetaStyle({
          fontSize: 11,
          color: MORANDI_FOG.muted,
          opacity: open ? 1 : 0.6,
        }),
        background: 'transparent',
        border: 'none',
        borderRadius: MORANDI_FOG.pillRadius,
        minHeight: 22,
        marginInline: 6,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      翻译
    </button>
  )
}`,
    neu: `export function MorandiFogTranslateToggle({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className="wx-morandi-fog-press inline-flex items-center border-0 bg-transparent px-0.5 py-0 leading-none"
      style={{
        ...morandiFogMetaStyle({
          fontSize: 10,
          color: open ? MORANDI_FOG.fogBlue : MORANDI_FOG.muted,
          opacity: open ? 1 : 0.45,
          textDecoration: open ? 'underline' : 'none',
        }),
        marginInline: 4,
      }}
      aria-label={open ? '收起译文' : '展开译文'}
    >
      {open ? '收起' : '译'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleMagazineUi.tsx',
    label: 'magazine',
    old: `      译 TRANSLATE
    </button>
  )
}`,
    neu: `      {open ? 'CLOSE' : 'TR'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleSeoulUi.tsx',
    label: 'seoul',
    old: `      译 TRANSLATE
    </button>
  )
}`,
    neu: `      {open ? 'CLOSE' : 'TR'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleNokiaLcdUi.tsx',
    label: 'nokia',
    old: `      [翻译]
    </button>
  )
}`,
    neu: `      {open ? '[收起]' : '[译]'}
    </button>
  )
}`,
  },
  {
    file: 'src/phone/apps/wechat/wechatBubbleReceiptUi.tsx',
    label: 'receipt',
    old: `      [译]
    </button>
  )
}`,
    neu: `      {open ? '[收起]' : '[译]'}
    </button>
  )
}`,
  },
]

let failed = 0
for (const p of patches) {
  let s = fs.readFileSync(p.file, 'utf8')
  // normalize CRLF compare by working on \n form
  const crlf = s.includes('\r\n')
  if (crlf) s = s.replace(/\r\n/g, '\n')
  const old = p.old.replace(/\r\n/g, '\n')
  const neu = p.neu.replace(/\r\n/g, '\n')
  if (!s.includes(old)) {
    console.error('MISSING', p.label, p.file)
    failed++
    continue
  }
  s = s.split(old).join(neu)
  if (crlf) s = s.replace(/\n/g, '\r\n')
  fs.writeFileSync(p.file, s, 'utf8')
  console.log('ok', p.label)
}

if (failed) process.exit(1)
console.log('done')
