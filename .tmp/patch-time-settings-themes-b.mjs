import fs from 'fs'

const path = 'd:/示例1/src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
let s = fs.readFileSync(path, 'utf8')

function mustReplace(label, re, next) {
  if (!re.test(s)) throw new Error(`missing: ${label}`)
  const n = (s.match(re) || []).length
  s = s.replace(re, next)
  console.log('ok', label, 'matches', n)
}

// Run phase A first if sakura not present
if (!s.includes('isSakuraStoryPresetActive')) {
  throw new Error('run phase A first')
}

mustReplace(
  'clockReadoutStyle',
  /  const clockReadoutStyle = otomeChrome[\s\S]*?: \{ \.\.\.phoneNumStyle, color: ink\.soft \}/,
  `  const clockReadoutStyle = otomeChrome
    ? otomeFontStyle({ fontSize: 20, fontWeight: 600, ...phoneNumStyle })
    : y2kJellyChrome
      ? y2kJellyFontStyle({
          fontSize: 22,
          fontWeight: 700,
          color: Y2K_JELLY.pink,
          ...phoneNumStyle,
        })
      : popComicChrome
        ? popComicFontStyle({
            fontSize: 22,
            fontWeight: 900,
            color: POP_COMIC.primary,
            ...phoneNumStyle,
          })
        : dessertMenuChrome
          ? dessertMenuFontStyle({
              fontSize: 22,
              fontWeight: 700,
              color: DESSERT_MENU.primary,
              ...phoneNumStyle,
            })
        : summerPoolChrome
          ? summerPoolFontStyle({
              fontSize: 22,
              fontWeight: 700,
              color: SUMMER_POOL.primary,
              ...phoneNumStyle,
            })
        : morandiFogChrome
          ? morandiFogFontStyle({
              fontSize: 22,
              fontWeight: 700,
              color: MORANDI_FOG.fogBlue,
              ...phoneNumStyle,
            })
        : sakuraStoryChrome
          ? sakuraStoryFontStyle({
              fontSize: 22,
              fontWeight: 600,
              color: SAKURA_STORY.deep,
              ...phoneNumStyle,
            })
        : pureBlackChrome
          ? pureBlackFontStyle({
              fontSize: 22,
              fontWeight: 600,
              color: PURE_BLACK.ink,
              ...phoneNumStyle,
            })
        : vaporChrome
          ? vaporFontStyle({
              fontSize: 20,
              fontWeight: 600,
              color: VAPOR.cyan,
              textShadow: \`0 0 10px \${VAPOR.cyan}\`,
              ...phoneNumStyle,
            })
          : nokiaLcdChrome
            ? nokiaLcdPixelBoldStyle({ fontSize: 28, ...phoneNumStyle })
            : winXpChrome
              ? winXpFontStyle({ fontSize: 22, fontWeight: 700, color: WIN_XP.select, ...phoneNumStyle })
              : qq2008Chrome
                ? qq2008FontStyle({
                    fontSize: 22,
                    fontWeight: 700,
                    color: QQ_2008.accent,
                    ...phoneNumStyle,
                  })
                : { ...phoneNumStyle, color: ink.soft }`,
)

mustReplace(
  'enterTransition',
  /  const enterTransition = disableTransitions[\s\S]*?: \{ duration: 0\.2, ease: \[0\.22, 1, 0\.36, 1\] as \[number, number, number, number\] \}/,
  `  const enterTransition = disableTransitions
    ? { duration: 0 }
    : otomeChrome
      ? { duration: OTOME.enterMs / 1000, ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number] }
      : y2kJellyChrome
        ? { duration: Y2K_JELLY.enterMs / 1000, ease: Y2K_JELLY.springEase }
        : popComicChrome
          ? { duration: POP_COMIC.enterMs / 1000, ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number] }
          : dessertMenuChrome
            ? { duration: DESSERT_MENU.enterMs / 1000, ease: DESSERT_MENU.springEase }
          : summerPoolChrome
            ? { duration: SUMMER_POOL.enterMs / 1000, ease: SUMMER_POOL.springEase }
          : morandiFogChrome
            ? { duration: MORANDI_FOG.enterMs / 1000, ease: MORANDI_FOG.springEase }
          : sakuraStoryChrome
            ? { duration: SAKURA_STORY.enterMs / 1000, ease: SAKURA_STORY.springEase }
          : pureBlackChrome
            ? { duration: PURE_BLACK.enterMs / 1000, ease: 'linear' as const }
          : vaporChrome
            ? { duration: VAPOR.panelMs / 1000, ease: 'linear' as const }
            : nokiaLcdChrome
              ? { duration: NOKIA_LCD.enterMs / 1000, ease: 'linear' as const }
              : winXpChrome
                ? { duration: WIN_XP.panelMs / 1000, ease: 'easeOut' as const }
                : qq2008Chrome
                  ? { duration: QQ_2008.panelMs / 1000, ease: 'easeOut' as const }
                  : { duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }`,
)

mustReplace(
  'card styles',
  /  const y2kJellyCardStyle = y2kJellyChrome[\s\S]*?const morandiFogCardStyle = morandiFogChrome[\s\S]*?: null/,
  `  const y2kJellyCardStyle = y2kJellyChrome
    ? {
        ...y2kJellySurface(Y2K_JELLY.white, {
          border: 'rgba(255,126,200,0.35)',
          radius: Y2K_JELLY.panelRadius,
          extraShadow: Y2K_JELLY.shadowPink,
        }),
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const popComicCardStyle = popComicChrome
    ? popComicHardSurface(POP_COMIC.white, { radius: POP_COMIC.panelRadius })
    : null
  const dessertMenuCardStyle = dessertMenuChrome
    ? dessertMenuSurface(DESSERT_MENU.white, { radius: DESSERT_MENU.panelRadius })
    : null
  const summerPoolCardStyle = summerPoolChrome
    ? {
        background: SUMMER_POOL.white,
        border: '1px solid rgba(29,167,224,0.22)',
        borderRadius: SUMMER_POOL.radius,
        boxShadow: SUMMER_POOL.shadowSoft,
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const morandiFogCardStyle = morandiFogChrome
    ? {
        background: MORANDI_FOG.softWhite,
        border: '1px solid rgba(155,148,140,0.22)',
        borderRadius: MORANDI_FOG.radius,
        boxShadow: MORANDI_FOG.shadowSoft,
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const sakuraStoryCardStyle = sakuraStoryChrome
    ? {
        ...sakuraStorySurface(SAKURA_STORY.white, {
          radius: SAKURA_STORY.panelRadius,
          border: SAKURA_STORY.glassBorder,
          shadow: SAKURA_STORY.shadowSoft,
          blur: 'none',
        }),
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }
    : null
  const pureBlackCardStyle = pureBlackChrome
    ? pureBlackSurface(PURE_BLACK.surface, { radius: PURE_BLACK.radius })
    : null`,
)

// Spread helper used in sections
s = s.replaceAll(
  '...(y2kJellyCardStyle ?? popComicCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? {})',
  '...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? {})',
)

// boxShadow chain in first card
mustReplace(
  'first card boxShadow',
  /boxShadow: vaporChrome\n([\s\S]*?)nokiaLcdChrome\n(\s+)\? 'none'\n(\s+): undefined,/,
  `boxShadow: vaporChrome
                        ? VAPOR.glowCyanSoft
                        : otomeChrome
                          ? OTOME.shadow
                          : y2kJellyChrome
                            ? y2kJellyCardStyle?.boxShadow
                            : popComicChrome
                              ? popComicCardStyle?.boxShadow
                              : dessertMenuChrome
                                ? dessertMenuCardStyle?.boxShadow
                              : summerPoolChrome
                                ? summerPoolCardStyle?.boxShadow
                              : morandiFogChrome
                                ? morandiFogCardStyle?.boxShadow
                              : sakuraStoryChrome
                                ? sakuraStoryCardStyle?.boxShadow
                              : pureBlackChrome
                                ? 'none'
                              : nokiaLcdChrome
                              ? 'none'
                              : undefined,`,
)

// Font faces
mustReplace(
  'font faces',
  /\{otomeChrome \? <OtomeFontFaces \/> : null\}[\s\S]*?\{qq2008Chrome \? <Qq2008FontFaces \/> : null\}/,
  `{otomeChrome ? <OtomeFontFaces /> : null}
          {y2kJellyChrome ? <Y2kJellyFontFaces /> : null}
          {popComicChrome ? <PopComicFontFaces /> : null}
          {dessertMenuChrome ? <DessertMenuFontFaces /> : null}
          {summerPoolChrome ? <SummerPoolFontFaces /> : null}
          {morandiFogChrome ? <MorandiFogFontFaces /> : null}
          {sakuraStoryChrome ? <SakuraStoryFontFaces /> : null}
          {pureBlackChrome ? <PureBlackFontFaces /> : null}
          {vaporChrome ? <VaporFontFaces /> : null}
          {nokiaLcdChrome ? <NokiaLcdFontFaces /> : null}
          {winXpChrome ? <WinXpFontFaces /> : null}
          {qq2008Chrome ? <Qq2008FontFaces /> : null}`,
)

// Backdrop overlay: stronger for themed sheets / sakura pink tint
mustReplace(
  'overlay bg',
  /backgroundColor: y2kJellyChrome[\s\S]*?: 'rgba\(28,28,28,0\.22\)',/,
  `backgroundColor: y2kJellyChrome
                ? 'rgba(255,126,200,0.18)'
                : popComicChrome
                  ? 'rgba(17,17,17,0.28)'
                  : dessertMenuChrome
                    ? 'rgba(90,58,46,0.22)'
                  : summerPoolChrome
                    ? 'rgba(14,59,82,0.28)'
                  : morandiFogChrome
                    ? 'rgba(74,69,64,0.28)'
                  : sakuraStoryChrome
                    ? 'rgba(90,61,72,0.28)'
                  : pureBlackChrome
                    ? 'rgba(0,0,0,0.55)'
                  : vaporChrome
                  ? 'rgba(13,6,24,0.55)'
                  : nokiaLcdChrome
                    ? 'rgba(46,58,31,0.35)'
                    : winXpChrome
                      ? 'rgba(10,36,106,0.28)'
                      : qq2008Chrome
                        ? 'rgba(74,159,224,0.28)'
                        : 'rgba(28,28,28,0.22)',`,
)

// Sheet class rounded
mustReplace(
  'sheet rounded class',
  /otomeChrome \|\| y2kJellyChrome \|\| summerPoolChrome \|\| morandiFogChrome\n(\s+)\? 'rounded-t-\[28px\] shadow-\[0_-14px_48px_rgba\(0,0,0,0\.08\)\]'/,
  `otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                        ? 'rounded-t-[28px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'
                        : pureBlackChrome
                          ? 'rounded-t-[20px] shadow-none'`,
)

// Sheet style background / font / color / shadow — replace the big style object portion carefully
mustReplace(
  'sheet background gradient',
  /background: y2kJellyChrome\n([\s\S]*?)morandiFogChrome\n(\s+)\? morandiFogBgGradient\(\)\n(\s+): undefined,/,
  `background: y2kJellyChrome
              ? y2kJellyBgGradient()
              : popComicChrome
                ? popComicBgLayers()
                : dessertMenuChrome
                  ? dessertMenuBgLayers()
                  : summerPoolChrome
                    ? summerPoolBgGradient()
                  : morandiFogChrome
                    ? morandiFogBgGradient()
                  : sakuraStoryChrome
                    ? sakuraStoryBgGradient()
                  : undefined,`,
)

mustReplace(
  'sheet fontFamily',
  /fontFamily: otomeChrome[\s\S]*?: undefined,\n(\s+)color: otomeChrome/,
  `fontFamily: otomeChrome
                ? OTOME.font
                : y2kJellyChrome
                  ? Y2K_JELLY.font
                  : popComicChrome
                    ? POP_COMIC.font
                    : dessertMenuChrome
                      ? DESSERT_MENU.font
                    : summerPoolChrome
                      ? SUMMER_POOL.font
                    : morandiFogChrome
                      ? MORANDI_FOG.font
                    : sakuraStoryChrome
                      ? SAKURA_STORY.font
                    : pureBlackChrome
                      ? PURE_BLACK.font
                    : vaporChrome
                      ? VAPOR.font
                    : nokiaLcdChrome
                      ? NOKIA_LCD.font
                      : winXpChrome
                        ? WIN_XP.font
                        : qq2008Chrome
                          ? QQ_2008.font
                          : undefined,
              color: otomeChrome`,
)

mustReplace(
  'sheet color',
  /color: otomeChrome[\s\S]*?: undefined,\n(\s+)boxShadow: vaporChrome/,
  `color: otomeChrome
                ? OTOME.ink
                : y2kJellyChrome
                  ? Y2K_JELLY.ink
                  : popComicChrome
                    ? POP_COMIC.ink
                    : dessertMenuChrome
                      ? DESSERT_MENU.ink
                    : summerPoolChrome
                      ? SUMMER_POOL.ink
                    : morandiFogChrome
                      ? MORANDI_FOG.ink
                    : sakuraStoryChrome
                      ? SAKURA_STORY.ink
                    : pureBlackChrome
                      ? PURE_BLACK.ink
                    : vaporChrome
                      ? VAPOR.ink
                    : nokiaLcdChrome
                      ? NOKIA_LCD.ink
                      : winXpChrome
                        ? WIN_XP.ink
                        : qq2008Chrome
                          ? QQ_2008.ink
                          : undefined,
              boxShadow: vaporChrome`,
)

mustReplace(
  'sheet boxShadow',
  /boxShadow: vaporChrome[\s\S]*?: undefined,\n(\s+)touchAction: 'pan-y',/,
  `boxShadow: vaporChrome
                ? \`0 -14px 48px rgba(0,0,0,0.35), \${VAPOR.glowCyanSoft}\`
                : otomeChrome
                  ? OTOME.shadow
                  : y2kJellyChrome
                    ? Y2K_JELLY.shadowPink
                    : popComicChrome
                      ? POP_COMIC.shadow
                    : dessertMenuChrome
                      ? DESSERT_MENU.shadow
                      : summerPoolChrome
                        ? SUMMER_POOL.shadowSoft
                      : morandiFogChrome
                        ? MORANDI_FOG.shadowSoft
                      : sakuraStoryChrome
                        ? SAKURA_STORY.shadowSoft
                      : pureBlackChrome
                        ? 'none'
                      : nokiaLcdChrome
                      ? 'none'
                      : winXpChrome
                        ? winXpRaisedBorder().boxShadow
                        : qq2008Chrome
                          ? qq2008RaisedBorder().boxShadow
                          : undefined,
              touchAction: 'pan-y',`,
)

mustReplace(
  'data attrs',
  /data-wx-otome-time=\{otomeChrome \? '1' : undefined\}[\s\S]*?data-wx-qq-2008-time=\{qq2008Chrome \? '1' : undefined\}/,
  `data-wx-otome-time={otomeChrome ? '1' : undefined}
            data-wx-y2k-jelly-time={y2kJellyChrome ? '1' : undefined}
            data-wx-pop-comic-time={popComicChrome ? '1' : undefined}
            data-wx-dessert-menu-time={dessertMenuChrome ? '1' : undefined}
            data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}
            data-wx-morandi-fog-time={morandiFogChrome ? '1' : undefined}
            data-wx-sakura-story-time={sakuraStoryChrome ? '1' : undefined}
            data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}
            data-wx-vapor-time={vaporChrome ? '1' : undefined}
            data-wx-nokia-lcd-time={nokiaLcdChrome ? '1' : undefined}
            data-wx-win-xp-time={winXpChrome ? '1' : undefined}
            data-wx-qq-2008-time={qq2008Chrome ? '1' : undefined}`,
)

// Insert sakura/pureblack room backdrop after morandi wave
mustReplace(
  'top deco waves',
  /\{morandiFogChrome \? \([\s\S]*?\) : null\}\n(\s+)\{vaporChrome \? \(/,
  `{morandiFogChrome ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[6px] overflow-hidden opacity-70" aria-hidden>
                  <MorandiFogWaveLine color={MORANDI_FOG.fogBlue} />
                </div>
              ) : null}
              {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
              {vaporChrome ? (`,
)

// Back button chrome list
mustReplace(
  'back btn class',
  /otomeChrome \|\|\n(\s+)y2kJellyChrome \|\|\n(\s+)popComicChrome \|\|\n(\s+)dessertMenuChrome \|\|\n(\s+)summerPoolChrome \|\|\n(\s+)morandiFogChrome \|\|\n(\s+)vaporChrome \|\|\n(\s+)nokiaLcdChrome/,
  `otomeChrome ||
                    y2kJellyChrome ||
                    popComicChrome ||
                    dessertMenuChrome ||
                    summerPoolChrome ||
                    morandiFogChrome ||
                    sakuraStoryChrome ||
                    pureBlackChrome ||
                    vaporChrome ||
                    nokiaLcdChrome`,
)

mustReplace(
  'back btn color',
  /color: otomeChrome[\s\S]*?: ink\.soft,\n(\s+)\}\n(\s+)>\n(\s+)<svg width="20"/,
  `color: otomeChrome
                      ? OTOME.icon
                      : y2kJellyChrome
                        ? Y2K_JELLY.pink
                        : popComicChrome
                          ? POP_COMIC.ink
                          : dessertMenuChrome
                            ? DESSERT_MENU.ink
                          : summerPoolChrome
                            ? SUMMER_POOL.icon
                          : morandiFogChrome
                            ? MORANDI_FOG.icon
                          : sakuraStoryChrome
                            ? SAKURA_STORY.accent
                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : vaporChrome
                            ? VAPOR.cyan
                          : nokiaLcdChrome
                            ? NOKIA_LCD.ink
                            : ink.soft,
                  }}
                >
                  <svg width="20"`,
)

// CLOCK subtitle after summerPool
mustReplace(
  'clock subtitle',
  /\{summerPoolChrome \? \([\s\S]*?POOL CLOCK[\s\S]*?\) : null\}\n(\s+)\{vaporChrome \?/,
  `{summerPoolChrome ? (
                    <p className="mt-0.5" style={summerPoolMetaStyle({ fontSize: 10, color: SUMMER_POOL.primary })}>
                      ✦ POOL CLOCK
                    </p>
                  ) : null}
                  {sakuraStoryChrome ? (
                    <p className="mt-0.5" style={sakuraStoryMetaStyle({ fontSize: 10, color: SAKURA_STORY.accent })}>
                      ✦ SAKURA CLOCK
                    </p>
                  ) : null}
                  {dessertMenuChrome ? (
                    <p className="mt-0.5" style={dessertMenuMetaStyle({ fontSize: 10, color: DESSERT_MENU.primary })}>
                      MENU CLOCK
                    </p>
                  ) : null}
                  {pureBlackChrome ? (
                    <p className="mt-0.5" style={pureBlackMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                      OLED CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ?`,
)

// Card rounded class: include dessert/sakura/pureBlack in themed branch; avoid default white border class
s = s.replaceAll(
  'otomeChrome || y2kJellyChrome || summerPoolChrome || morandiFogChrome\n                            ? \'rounded-[20px]\'\n                            : nokiaLcdChrome\n                              ? \'rounded-[2px]\'\n                              : \'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]\'',
  `otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                            ? 'rounded-[20px]'
                            : pureBlackChrome
                              ? 'rounded-[16px]'
                            : nokiaLcdChrome
                              ? 'rounded-[2px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
)

// Also the variant with different indentation for custom time section
s = s.replaceAll(
  'otomeChrome || y2kJellyChrome || summerPoolChrome || morandiFogChrome\n                              ? \'rounded-[20px]\'\n                              : \'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]\'',
  `otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                              ? 'rounded-[20px]'
                              : pureBlackChrome
                                ? 'rounded-[16px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
)

fs.writeFileSync(path, s)
console.log('phase B ok', s.length)
