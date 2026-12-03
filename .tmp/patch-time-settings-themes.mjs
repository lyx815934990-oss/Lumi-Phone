import fs from 'fs'

const path = 'd:/示例1/src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
let s = fs.readFileSync(path, 'utf8')

function mustReplace(label, re, next) {
  if (!re.test(s)) throw new Error(`missing: ${label}`)
  s = s.replace(re, next)
}

// --- imports ---
if (!s.includes('isSakuraStoryPresetActive')) {
  mustReplace(
    'pure-black import',
    /import \{\n  PURE_BLACK,\n  PureBlackFontFaces,\n  isPureBlackPresetActive,\n\} from '\.\.\/wechatBubblePureBlackUi'/,
    `import {
  PURE_BLACK,
  PureBlackFontFaces,
  PureBlackOnOffToggle,
  PureBlackSolidButton,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  SAKURA_STORY,
  SakuraStoryFontFaces,
  SakuraStoryOnOffToggle,
  SakuraStoryRoomBackdrop,
  SakuraStorySolidButton,
  isSakuraStoryPresetActive,
  sakuraStoryBgGradient,
  sakuraStoryFontStyle,
  sakuraStoryMetaStyle,
  sakuraStorySurface,
  sakuraStoryTitleStyle,
} from '../wechatBubbleSakuraStoryUi'`,
  )
}

// --- chrome detection ---
mustReplace(
  'chrome block',
  /  const otomeChrome = isOtomePresetActive\(state\.wechatTheme\)[\s\S]*?isQq2008PresetActive\(state\.wechatTheme\)/,
  `  const otomeChrome = isOtomePresetActive(state.wechatTheme)
  const y2kJellyChrome = !otomeChrome && isY2kJellyPresetActive(state.wechatTheme)
  const popComicChrome =
    !otomeChrome && !y2kJellyChrome && isPopComicPresetActive(state.wechatTheme)
  const dessertMenuChrome =
    !otomeChrome && !y2kJellyChrome && !popComicChrome && isDessertMenuPresetActive(state.wechatTheme)
  const summerPoolChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    isSummerPoolPresetActive(state.wechatTheme)
  const morandiFogChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    isMorandiFogPresetActive(state.wechatTheme)
  const sakuraStoryChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlackChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    isPureBlackPresetActive(state.wechatTheme)
  const vaporChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcdChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !vaporChrome &&
    isNokiaLcdPresetActive(state.wechatTheme)
  const winXpChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    isWinXpPresetActive(state.wechatTheme)
  const qq2008Chrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)`,
)

// Helper: insert a chrome branch before vaporChrome / nokia / fallback in ternary chains
function insertBeforeVapor(src, branch) {
  // Many chains go: morandiFogChrome ? X : vaporChrome ?
  return src.replace(
    /: morandiFogChrome\n(\s+)\? ([^\n]+)\n(\s+): vaporChrome/g,
    `: morandiFogChrome\n$1? $2\n$1: sakuraStoryChrome\n$1  ? ${branch}\n$1: pureBlackChrome\n$1  ? ${branch.replace(/SAKURA_STORY|sakuraStory/g, (m) =>
      m.startsWith('sakura') ? m.replace('sakuraStory', 'pureBlack').replace('SAKURA_STORY', 'PURE_BLACK') : m,
    )}\n$3: vaporChrome`,
  )
}

// Better to do explicit replacements for colors/styles rather than fragile generic insert.

// sheetBorder
mustReplace(
  'sheetBorder',
  /  const sheetBorder = otomeChrome[\s\S]*?: ink\.line/,
  `  const sheetBorder = otomeChrome
    ? OTOME.softPink
    : y2kJellyChrome
      ? Y2K_JELLY.pink
      : popComicChrome
        ? POP_COMIC.ink
        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(29,167,224,0.28)'
        : morandiFogChrome
          ? 'rgba(155,148,140,0.28)'
        : sakuraStoryChrome
          ? SAKURA_STORY.glassBorder
        : pureBlackChrome
          ? PURE_BLACK.line
        : vaporChrome
          ? VAPOR.cyan
          : nokiaLcdChrome
            ? NOKIA_LCD.ink
            : winXpChrome
              ? WIN_XP.faceDk
              : qq2008Chrome
                ? QQ_2008.faceDk
                : ink.line`,
)

// sheetBg
mustReplace(
  'sheetBg',
  /  const sheetBg = otomeChrome[\s\S]*?: ink\.sheet/,
  `  const sheetBg = otomeChrome
    ? OTOME.bg
    : y2kJellyChrome
      ? Y2K_JELLY.bgTop
      : popComicChrome
        ? POP_COMIC.yellow
        : dessertMenuChrome
          ? DESSERT_MENU.bg
        : summerPoolChrome
          ? SUMMER_POOL.bgTop
        : morandiFogChrome
          ? MORANDI_FOG.bg
        : sakuraStoryChrome
          ? SAKURA_STORY.bgTop
        : pureBlackChrome
          ? PURE_BLACK.bg
        : vaporChrome
          ? VAPOR.bg
          : nokiaLcdChrome
            ? NOKIA_LCD.lite
            : winXpChrome
              ? WIN_XP.face
              : qq2008Chrome
                ? QQ_2008.face
                : ink.sheet`,
)

// cardBorder
mustReplace(
  'cardBorder',
  /  const cardBorder = otomeChrome[\s\S]*?: ink\.line/,
  `  const cardBorder = otomeChrome
    ? OTOME.softStroke
    : y2kJellyChrome
      ? 'rgba(255,126,200,0.35)'
      : popComicChrome
        ? POP_COMIC.ink
        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(29,167,224,0.22)'
        : morandiFogChrome
          ? 'rgba(155,148,140,0.22)'
        : sakuraStoryChrome
          ? SAKURA_STORY.glassBorder
        : pureBlackChrome
          ? PURE_BLACK.line
        : vaporChrome
          ? VAPOR.softCyan
          : nokiaLcdChrome
            ? NOKIA_LCD.ink
            : winXpChrome
              ? WIN_XP.faceDark
              : qq2008Chrome
                ? QQ_2008.faceDark
                : ink.line`,
)

// cardBg — opaque solids, no glass
mustReplace(
  'cardBg',
  /  const cardBg = otomeChrome[\s\S]*?: ink\.card/,
  `  const cardBg = otomeChrome
    ? OTOME.white
    : y2kJellyChrome
      ? Y2K_JELLY.white
      : popComicChrome
        ? POP_COMIC.white
        : dessertMenuChrome
          ? DESSERT_MENU.white
        : summerPoolChrome
          ? SUMMER_POOL.white
        : morandiFogChrome
          ? MORANDI_FOG.softWhite
        : sakuraStoryChrome
          ? SAKURA_STORY.white
        : pureBlackChrome
          ? PURE_BLACK.surface
        : vaporChrome
          ? VAPOR.page
          : nokiaLcdChrome
            ? NOKIA_LCD.bg
            : winXpChrome
              ? WIN_XP.white
              : qq2008Chrome
                ? QQ_2008.white
                : ink.card`,
)

// washBg
mustReplace(
  'washBg',
  /  const washBg = otomeChrome[\s\S]*?: ink\.wash/,
  `  const washBg = otomeChrome
    ? OTOME.softPink
    : y2kJellyChrome
      ? Y2K_JELLY.track
      : popComicChrome
        ? POP_COMIC.yellow
        : dessertMenuChrome
          ? DESSERT_MENU.headerBg
        : summerPoolChrome
          ? SUMMER_POOL.track
        : morandiFogChrome
          ? MORANDI_FOG.track
        : sakuraStoryChrome
          ? 'rgba(245,163,184,0.16)'
        : pureBlackChrome
          ? PURE_BLACK.elevate
        : vaporChrome
          ? VAPOR.track
          : nokiaLcdChrome
            ? NOKIA_LCD.lite
            : winXpChrome
              ? WIN_XP.track
              : qq2008Chrome
                ? QQ_2008.track
                : ink.wash`,
)

// titleStyle
mustReplace(
  'titleStyle',
  /  const titleStyle = otomeChrome[\s\S]*?: \{ color: ink\.soft \}/,
  `  const titleStyle = otomeChrome
    ? otomeFontStyle({ fontSize: 17, fontWeight: 600 })
    : y2kJellyChrome
      ? y2kJellyFontStyle({ fontSize: 17, fontWeight: 700 })
      : popComicChrome
        ? popComicFontStyle({ fontSize: 17, fontWeight: 900, textTransform: 'uppercase' })
        : dessertMenuChrome
          ? dessertMenuTitleStyle({ fontSize: 17 })
        : summerPoolChrome
          ? summerPoolFontStyle({ fontSize: 17, fontWeight: 700 })
        : morandiFogChrome
          ? morandiFogFontStyle({ fontSize: 17, fontWeight: 700 })
        : sakuraStoryChrome
          ? sakuraStoryTitleStyle({ fontSize: 17, color: SAKURA_STORY.deep })
        : pureBlackChrome
          ? pureBlackFontStyle({ fontSize: 17, fontWeight: 600, color: PURE_BLACK.ink })
        : vaporChrome
          ? vaporFontStyle({
              fontSize: 16,
              color: VAPOR.cyan,
              textShadow: \`0 0 8px \${VAPOR.cyan}\`,
            })
          : nokiaLcdChrome
            ? nokiaLcdFontStyle({ fontSize: 16, fontWeight: 700 })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 16, fontWeight: 700 })
              : qq2008Chrome
                ? qq2008FontStyle({ fontSize: 16, fontWeight: 700 })
                : { color: ink.soft }`,
)

// mutedStyle
mustReplace(
  'mutedStyle',
  /  const mutedStyle = otomeChrome[\s\S]*?: \{ color: ink\.mute \}/,
  `  const mutedStyle = otomeChrome
    ? otomeMetaStyle({ fontSize: 12 })
    : y2kJellyChrome
      ? y2kJellyMetaStyle({ fontSize: 12 })
      : popComicChrome
        ? popComicMetaStyle({ fontSize: 12 })
        : dessertMenuChrome
          ? dessertMenuMetaStyle({ fontSize: 12 })
        : summerPoolChrome
          ? summerPoolMetaStyle({ fontSize: 12 })
        : morandiFogChrome
          ? morandiFogMetaStyle({ fontSize: 12 })
        : sakuraStoryChrome
          ? sakuraStoryMetaStyle({ fontSize: 12 })
        : pureBlackChrome
          ? pureBlackMetaStyle({ fontSize: 12 })
        : vaporChrome
          ? vaporMetaStyle({ fontSize: 12 })
          : nokiaLcdChrome
            ? nokiaLcdMetaStyle()
            : winXpChrome
              ? winXpMetaStyle()
              : qq2008Chrome
                ? qq2008MetaStyle()
                : { color: ink.mute }`,
)

// bodyStyle
mustReplace(
  'bodyStyle',
  /  const bodyStyle = otomeChrome[\s\S]*?: \{ color: ink\.soft \}/,
  `  const bodyStyle = otomeChrome
    ? otomeFontStyle({ fontSize: 16 })
    : y2kJellyChrome
      ? y2kJellyFontStyle({ fontSize: 16 })
      : popComicChrome
        ? popComicFontStyle({ fontSize: 16 })
        : dessertMenuChrome
          ? dessertMenuFontStyle({ fontSize: 16 })
        : summerPoolChrome
          ? summerPoolFontStyle({ fontSize: 16 })
        : morandiFogChrome
          ? morandiFogFontStyle({ fontSize: 16 })
        : sakuraStoryChrome
          ? sakuraStoryFontStyle({ fontSize: 16 })
        : pureBlackChrome
          ? pureBlackFontStyle({ fontSize: 16, color: PURE_BLACK.ink })
        : vaporChrome
          ? vaporFontStyle({ fontSize: 15 })
          : nokiaLcdChrome
            ? nokiaLcdFontStyle({ fontSize: 14 })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 14 })
              : qq2008Chrome
                ? qq2008FontStyle({ fontSize: 14 })
                : { color: ink.soft }`,
)

// midStyle
mustReplace(
  'midStyle',
  /  const midStyle = otomeChrome[\s\S]*?: \{ color: ink\.mid \}/,
  `  const midStyle = otomeChrome
    ? otomeMetaStyle({ fontSize: 13, color: OTOME.ink })
    : y2kJellyChrome
      ? y2kJellyMetaStyle({ fontSize: 13, color: Y2K_JELLY.ink })
      : popComicChrome
        ? popComicMetaStyle({ fontSize: 13, color: POP_COMIC.ink })
        : dessertMenuChrome
          ? dessertMenuMetaStyle({ fontSize: 13, color: DESSERT_MENU.ink })
        : summerPoolChrome
          ? summerPoolMetaStyle({ fontSize: 13, color: SUMMER_POOL.ink })
        : morandiFogChrome
          ? morandiFogMetaStyle({ fontSize: 13, color: MORANDI_FOG.ink })
        : sakuraStoryChrome
          ? sakuraStoryMetaStyle({ fontSize: 13, color: SAKURA_STORY.ink })
        : pureBlackChrome
          ? pureBlackMetaStyle({ fontSize: 13, color: PURE_BLACK.ink })
        : vaporChrome
          ? vaporMetaStyle({ fontSize: 13, color: VAPOR.ink })
          : nokiaLcdChrome
            ? nokiaLcdFontStyle({ fontSize: 13, fontWeight: 700 })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 13, fontWeight: 700 })
              : qq2008Chrome
                ? qq2008FontStyle({ fontSize: 13, fontWeight: 700 })
                : { color: ink.mid }`,
)

fs.writeFileSync(path, s)
console.log('phase A ok')
