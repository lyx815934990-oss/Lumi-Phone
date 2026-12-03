import fs from 'fs'

function load(file) {
  let s = fs.readFileSync(file, 'utf8')
  const crlf = s.includes('\r\n')
  if (crlf) s = s.replace(/\r\n/g, '\n')
  return { s, crlf, file }
}
function save(ctx) {
  let s = ctx.s
  if (ctx.crlf) s = s.replace(/\n/g, '\r\n')
  fs.writeFileSync(ctx.file, s, 'utf8')
}
function mustReplace(ctx, a, b, name) {
  a = a.replace(/\r\n/g, '\n')
  b = b.replace(/\r\n/g, '\n')
  if (!ctx.s.includes(a)) {
    console.error('MISSING', ctx.file, name)
    console.error(a.slice(0, 220))
    process.exit(1)
  }
  ctx.s = ctx.s.replace(a, b)
  console.log('ok', name)
}

{
  const ctx = load('src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx')
  if (!ctx.s.includes("chrome === 'pure-black'") || !ctx.s.includes('pureBlackSurface(PURE_BLACK.surface')) {
    mustReplace(
      ctx,
      `  if (chrome === 'sakura-story') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...sakuraStorySurface(SAKURA_STORY.white, {
            radius: SAKURA_STORY.panelRadius,
          }),
          fontFamily: SAKURA_STORY.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'summer-pool') {`,
      `  if (chrome === 'sakura-story') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...sakuraStorySurface(SAKURA_STORY.white, {
            radius: SAKURA_STORY.panelRadius,
          }),
          fontFamily: SAKURA_STORY.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'pure-black') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...pureBlackSurface(PURE_BLACK.surface, {
            radius: PURE_BLACK.radius,
          }),
          fontFamily: PURE_BLACK.font,
        }}
      >
        {children}
      </div>
    )
  }
  if (chrome === 'summer-pool') {`,
      'settings-listcard',
    )
  } else {
    console.log('skip settings-listcard')
  }
  save(ctx)
}

{
  const ctx = load('src/phone/apps/wechat/characterPsyche/CharacterPsycheRadarSheet.tsx')
  if (!ctx.s.includes('{pureBlack ? <PureBlackFontFaces /> : null}')) {
    mustReplace(
      ctx,
      `{sakuraStory ? <SakuraStoryFontFaces /> : null}`,
      `{sakuraStory ? <SakuraStoryFontFaces /> : null}
          {pureBlack ? <PureBlackFontFaces /> : null}`,
      'psyche-fontfaces',
    )
  } else {
    console.log('skip psyche-fontfaces')
  }

  // light surface tint for pure black sheet if sakura has themed colors nearby
  // Add background overrides in a few common sakura ternary chains is too fragile;
  // at least ensure data attr + fonts. Optional: force sheet bg when pureBlack.
  if (!ctx.s.includes('pureBlack ? PURE_BLACK.bg')) {
    // Try a common pattern near sheet style backgroundColor assignments
    const marker = 'backgroundColor: pixel\n'
    // soft approach: wrap root style if there's a known sakura branch for bg
  }
  save(ctx)
}

/** ChatTimeSettings — dessert-adjacent pure-black */
{
  const ctx = load('src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx')
  if (!ctx.s.includes('isPureBlackPresetActive')) {
    // find dessert import block end
    mustReplace(
      ctx,
      `  isDessertMenuPresetActive,
  dessertMenuBgLayers,
  dessertMenuFontStyle,
  dessertMenuMetaStyle,
  dessertMenuSurface,
  dessertMenuTitleStyle,`,
      `  isDessertMenuPresetActive,
  dessertMenuBgLayers,
  dessertMenuFontStyle,
  dessertMenuMetaStyle,
  dessertMenuSurface,
  dessertMenuTitleStyle,`,
      'time-noop-keep',
    )
    // actually add import after dessert block - search for from dessert ui
  }

  // Find dessert menu ui import closing and add pure black
  if (!ctx.s.includes("from '../wechatBubblePureBlackUi'")) {
    const m = ctx.s.match(/from '\.\.\/wechatBubbleDessertMenuUi'/)
    if (!m) {
      console.error('dessert import missing in time settings')
      process.exit(1)
    }
    ctx.s = ctx.s.replace(
      `from '../wechatBubbleDessertMenuUi'`,
      `from '../wechatBubbleDessertMenuUi'
import {
  PURE_BLACK,
  PureBlackFontFaces,
  PureBlackOnOffToggle,
  PureBlackSolidButton,
  PureBlackGhostButton,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'`,
    )
    console.log('ok time-import')
  }

  if (!ctx.s.includes('pureBlackChrome')) {
    mustReplace(
      ctx,
      `  const dessertMenuChrome =
    !otomeChrome && !y2kJellyChrome && !popComicChrome && isDessertMenuPresetActive(state.wechatTheme)
  const summerPoolChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    isSummerPoolPresetActive(state.wechatTheme)`,
      `  const dessertMenuChrome =
    !otomeChrome && !y2kJellyChrome && !popComicChrome && isDessertMenuPresetActive(state.wechatTheme)
  const pureBlackChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    isPureBlackPresetActive(state.wechatTheme)
  const summerPoolChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !pureBlackChrome &&
    isSummerPoolPresetActive(state.wechatTheme)`,
      'time-detect',
    )
    // exclude pureBlack from later chains that exclude dessertMenu
    ctx.s = ctx.s.replaceAll(
      `!dessertMenuChrome &&\n    !summerPoolChrome &&`,
      `!dessertMenuChrome &&\n    !pureBlackChrome &&\n    !summerPoolChrome &&`,
    )
    console.log('ok time-excludes')
  }

  // sheet tokens
  mustReplace(
    ctx,
    `        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'
        : morandiFogChrome
          ? 'rgba(255,255,255,0.55)'
        : vaporChrome
          ? VAPOR.cyan`,
    `        : dessertMenuChrome
          ? DESSERT_MENU.border
        : pureBlackChrome
          ? PURE_BLACK.line
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'
        : morandiFogChrome
          ? 'rgba(255,255,255,0.55)'
        : vaporChrome
          ? VAPOR.cyan`,
    'time-sheet-border',
  )
  mustReplace(
    ctx,
    `        : dessertMenuChrome
          ? DESSERT_MENU.bg
        : summerPoolChrome
          ? SUMMER_POOL.bgTop`,
    `        : dessertMenuChrome
          ? DESSERT_MENU.bg
        : pureBlackChrome
          ? PURE_BLACK.bg
        : summerPoolChrome
          ? SUMMER_POOL.bgTop`,
    'time-sheet-bg',
  )
  mustReplace(
    ctx,
    `        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'
        : morandiFogChrome
          ? 'rgba(255,255,255,0.55)'
        : vaporChrome
          ? VAPOR.softCyan`,
    `        : dessertMenuChrome
          ? DESSERT_MENU.border
        : pureBlackChrome
          ? PURE_BLACK.line
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'
        : morandiFogChrome
          ? 'rgba(255,255,255,0.55)'
        : vaporChrome
          ? VAPOR.softCyan`,
    'time-card-border',
  )
  mustReplace(
    ctx,
    `        : dessertMenuChrome
          ? DESSERT_MENU.white
        : summerPoolChrome
          ? SUMMER_POOL.glass`,
    `        : dessertMenuChrome
          ? DESSERT_MENU.white
        : pureBlackChrome
          ? PURE_BLACK.surface
        : summerPoolChrome
          ? SUMMER_POOL.glass`,
    'time-card-bg',
  )

  mustReplace(
    ctx,
    `          {dessertMenuChrome ? <DessertMenuFontFaces /> : null}
          {summerPoolChrome ? <SummerPoolFontFaces /> : null}`,
    `          {dessertMenuChrome ? <DessertMenuFontFaces /> : null}
          {pureBlackChrome ? <PureBlackFontFaces /> : null}
          {summerPoolChrome ? <SummerPoolFontFaces /> : null}`,
    'time-fontfaces',
  )

  mustReplace(
    ctx,
    `            data-wx-dessert-menu-time={dessertMenuChrome ? '1' : undefined}
            data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}`,
    `            data-wx-dessert-menu-time={dessertMenuChrome ? '1' : undefined}
            data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}
            data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}`,
    'time-data',
  )

  // fontFamily / color / shadow — add pureBlack next to dessert where present
  if (ctx.s.includes('dessertMenuChrome\n                    ? DESSERT_MENU.font') || ctx.s.includes("dessertMenuChrome\n                  ? DESSERT_MENU.font")) {
    // may not exist - dessert font might be missing from chains
  }
  // Add fontFamily branch after popComic or dessert
  if (!ctx.s.includes('pureBlackChrome\n                      ? PURE_BLACK.font') && !ctx.s.includes('pureBlackChrome\n                    ? PURE_BLACK.font')) {
    mustReplace(
      ctx,
      `                  : popComicChrome
                    ? POP_COMIC.font
                    : summerPoolChrome
                      ? SUMMER_POOL.font`,
      `                  : popComicChrome
                    ? POP_COMIC.font
                    : dessertMenuChrome
                      ? DESSERT_MENU.font
                    : pureBlackChrome
                      ? PURE_BLACK.font
                    : summerPoolChrome
                      ? SUMMER_POOL.font`,
      'time-font',
    )
  }
  if (!ctx.s.includes('pureBlackChrome\n                      ? PURE_BLACK.ink') && !ctx.s.includes('pureBlackChrome\n                    ? PURE_BLACK.ink')) {
    mustReplace(
      ctx,
      `                  : popComicChrome
                    ? POP_COMIC.ink
                    : summerPoolChrome
                      ? SUMMER_POOL.ink`,
      `                  : popComicChrome
                    ? POP_COMIC.ink
                    : dessertMenuChrome
                      ? DESSERT_MENU.ink
                    : pureBlackChrome
                      ? PURE_BLACK.ink
                    : summerPoolChrome
                      ? SUMMER_POOL.ink`,
      'time-ink',
    )
  }

  mustReplace(
    ctx,
    `                    : dessertMenuChrome
                      ? DESSERT_MENU.shadow
                      : summerPoolChrome
                        ? SUMMER_POOL.shadowSoft`,
    `                    : dessertMenuChrome
                      ? DESSERT_MENU.shadow
                      : pureBlackChrome
                        ? 'none'
                      : summerPoolChrome
                        ? SUMMER_POOL.shadowSoft`,
    'time-shadow',
  )

  save(ctx)
}

console.log('panels fix done')
