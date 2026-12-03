import fs from 'fs'

const path = 'd:/示例1/src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
let s = fs.readFileSync(path, 'utf8')
if (!s.includes('sakuraStoryChrome')) throw new Error('phase A missing')

function mustReplace(label, re, next) {
  if (!re.test(s)) throw new Error(`missing: ${label}`)
  s = s.replace(re, next)
  console.log('ok', label)
}

function replaceAllLiteral(label, from, to) {
  if (!s.includes(from)) throw new Error(`missing literal: ${label}`)
  const n = s.split(from).length - 1
  s = s.split(from).join(to)
  console.log('ok', label, 'x' + n)
}

// clockReadout: insert dessert/sakura/pureBlack before summer after pop
mustReplace(
  'clockReadout',
  /: popComicChrome\n        \? popComicFontStyle\(\{\n            fontSize: 22,\n            fontWeight: 900,\n            color: POP_COMIC\.primary,\n            \.\.\.phoneNumStyle,\n          \}\)\n        : summerPoolChrome/,
  `: popComicChrome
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
        : summerPoolChrome`,
)

mustReplace(
  'clockReadout sakura',
  /: morandiFogChrome\n          \? morandiFogFontStyle\(\{\n              fontSize: 22,\n              fontWeight: 700,\n              color: MORANDI_FOG\.fogBlue,\n              \.\.\.phoneNumStyle,\n            \}\)\n        : vaporChrome/,
  `: morandiFogChrome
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
        : vaporChrome`,
)

mustReplace(
  'enterTransition dessert/sakura',
  /: popComicChrome\n          \? \{ duration: POP_COMIC\.enterMs \/ 1000, ease: \[0\.2, 0\.9, 0\.3, 1\] as \[number, number, number, number\] \}\n          : summerPoolChrome/,
  `: popComicChrome
          ? { duration: POP_COMIC.enterMs / 1000, ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number] }
          : dessertMenuChrome
            ? { duration: DESSERT_MENU.enterMs / 1000, ease: DESSERT_MENU.springEase }
          : summerPoolChrome`,
)

mustReplace(
  'enterTransition sakura/pure',
  /: morandiFogChrome\n            \? \{ duration: MORANDI_FOG\.enterMs \/ 1000, ease: MORANDI_FOG\.springEase \}\n          : vaporChrome/,
  `: morandiFogChrome
            ? { duration: MORANDI_FOG.enterMs / 1000, ease: MORANDI_FOG.springEase }
          : sakuraStoryChrome
            ? { duration: SAKURA_STORY.enterMs / 1000, ease: SAKURA_STORY.springEase }
          : pureBlackChrome
            ? { duration: PURE_BLACK.enterMs / 1000, ease: 'linear' as const }
          : vaporChrome`,
)

mustReplace(
  'opaque card styles',
  /  const y2kJellyCardStyle = y2kJellyChrome\n    \? y2kJellySurface\(Y2K_JELLY\.white, \{\n        border: 'rgba\(255,126,200,0\.35\)',\n        radius: Y2K_JELLY\.panelRadius,\n        extraShadow: Y2K_JELLY\.shadowPink,\n      \}\)\n    : null\n  const popComicCardStyle = popComicChrome\n    \? popComicHardSurface\(POP_COMIC\.white, \{ radius: POP_COMIC\.panelRadius \}\)\n    : null\n  const summerPoolCardStyle = summerPoolChrome\n    \? summerPoolGlassSurface\(SUMMER_POOL\.glass, \{\n        border: 'rgba\(255,255,255,0\.55\)',\n        radius: SUMMER_POOL\.radius,\n        blur: 'blur\(14px\)',\n      \}\)\n    : null\n\n  const morandiFogCardStyle = morandiFogChrome\n    \? morandiFogGlassSurface\(MORANDI_FOG\.softWhite, \{\n        radius: MORANDI_FOG\.radius,\n        blur: MORANDI_FOG\.blur,\n        extraShadow: MORANDI_FOG\.shadowSoft,\n      \}\)\n    : null/,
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

replaceAllLiteral(
  'card style spread',
  '...(y2kJellyCardStyle ?? popComicCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? {})',
  '...(y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? {})',
)

// sheet gradient add sakura
mustReplace(
  'sheet bg gradient sakura',
  /: morandiFogChrome\n                    \? morandiFogBgGradient\(\)\n                  : undefined,/,
  `: morandiFogChrome
                    ? morandiFogBgGradient()
                  : sakuraStoryChrome
                    ? sakuraStoryBgGradient()
                  : undefined,`,
)

// sheet fontFamily insert sakura before pureBlack / after morandi
mustReplace(
  'sheet fontFamily sakura',
  /: morandiFogChrome\n                      \? MORANDI_FOG\.font\n                    : vaporChrome/,
  `: morandiFogChrome
                      ? MORANDI_FOG.font
                    : sakuraStoryChrome
                      ? SAKURA_STORY.font
                    : pureBlackChrome
                      ? PURE_BLACK.font
                    : vaporChrome`,
)

// remove duplicate pureBlack font if now doubled
s = s.replace(
  /: pureBlackChrome\n                      \? PURE_BLACK\.font\n                    : summerPoolChrome\n                      \? SUMMER_POOL\.font\n                    : morandiFogChrome\n                      \? MORANDI_FOG\.font\n                    : sakuraStoryChrome\n                      \? SAKURA_STORY\.font\n                    : pureBlackChrome\n                      \? PURE_BLACK\.font\n                    : vaporChrome/,
  `: summerPoolChrome
                      ? SUMMER_POOL.font
                    : morandiFogChrome
                      ? MORANDI_FOG.font
                    : sakuraStoryChrome
                      ? SAKURA_STORY.font
                    : pureBlackChrome
                      ? PURE_BLACK.font
                    : vaporChrome`,
)

mustReplace(
  'sheet color sakura',
  /: morandiFogChrome\n                      \? MORANDI_FOG\.ink\n                    : vaporChrome/,
  `: morandiFogChrome
                      ? MORANDI_FOG.ink
                    : sakuraStoryChrome
                      ? SAKURA_STORY.ink
                    : pureBlackChrome
                      ? PURE_BLACK.ink
                    : vaporChrome`,
)

// dedupe color pureBlack if duplicated with summer order
s = s.replace(
  /: dessertMenuChrome\n                      \? DESSERT_MENU\.ink\n                    : pureBlackChrome\n                      \? PURE_BLACK\.ink\n                    : summerPoolChrome\n                      \? SUMMER_POOL\.ink\n                    : morandiFogChrome\n                      \? MORANDI_FOG\.ink\n                    : sakuraStoryChrome\n                      \? SAKURA_STORY\.ink\n                    : pureBlackChrome\n                      \? PURE_BLACK\.ink\n                    : vaporChrome/,
  `: dessertMenuChrome
                      ? DESSERT_MENU.ink
                    : summerPoolChrome
                      ? SUMMER_POOL.ink
                    : morandiFogChrome
                      ? MORANDI_FOG.ink
                    : sakuraStoryChrome
                      ? SAKURA_STORY.ink
                    : pureBlackChrome
                      ? PURE_BLACK.ink
                    : vaporChrome`,
)

mustReplace(
  'sheet boxShadow sakura',
  /: dessertMenuChrome\n                      \? DESSERT_MENU\.shadow\n                      : pureBlackChrome\n                        \? 'none'\n                      : summerPoolChrome\n                        \? SUMMER_POOL\.shadowSoft\n                      : morandiFogChrome\n                        \? MORANDI_FOG\.shadowSoft\n                      : nokiaLcdChrome/,
  `: dessertMenuChrome
                      ? DESSERT_MENU.shadow
                      : summerPoolChrome
                        ? SUMMER_POOL.shadowSoft
                      : morandiFogChrome
                        ? MORANDI_FOG.shadowSoft
                      : sakuraStoryChrome
                        ? SAKURA_STORY.shadowSoft
                      : pureBlackChrome
                        ? 'none'
                      : nokiaLcdChrome`,
)

mustReplace(
  'data-wx sakura',
  /data-wx-morandi-fog-time=\{morandiFogChrome \? '1' : undefined\}\n            data-wx-vapor-time/,
  `data-wx-morandi-fog-time={morandiFogChrome ? '1' : undefined}
            data-wx-sakura-story-time={sakuraStoryChrome ? '1' : undefined}
            data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}
            data-wx-vapor-time`,
)

// remove duplicate pure-black data attr if exists earlier
s = s.replace(
  /data-wx-pure-black-time=\{pureBlackChrome \? '1' : undefined\}\n            data-wx-summer-pool-time=\{summerPoolChrome \? '1' : undefined\}\n            data-wx-morandi-fog-time=\{morandiFogChrome \? '1' : undefined\}\n            data-wx-sakura-story-time=\{sakuraStoryChrome \? '1' : undefined\}\n            data-wx-pure-black-time=\{pureBlackChrome \? '1' : undefined\}/,
  `data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}
            data-wx-morandi-fog-time={morandiFogChrome ? '1' : undefined}
            data-wx-sakura-story-time={sakuraStoryChrome ? '1' : undefined}
            data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}`,
)

mustReplace(
  'sheet rounded',
  /otomeChrome \|\| y2kJellyChrome \|\| summerPoolChrome \|\| morandiFogChrome\n                        \? 'rounded-t-\[28px\] shadow-\[0_-14px_48px_rgba\(0,0,0,0\.08\)\]'\n                      : 'rounded-t-\[24px\]/,
  `otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                        ? 'rounded-t-[28px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'
                        : pureBlackChrome
                          ? 'rounded-t-[20px] shadow-none'
                      : 'rounded-t-[24px]`,
)

mustReplace(
  'overlay',
  /backgroundColor: y2kJellyChrome\n                \? 'rgba\(255,126,200,0\.18\)'\n                : popComicChrome\n                  \? 'rgba\(17,17,17,0\.28\)'\n                  : vaporChrome/,
  `backgroundColor: y2kJellyChrome
                ? 'rgba(255,126,200,0.18)'
                : popComicChrome
                  ? 'rgba(17,17,17,0.28)'
                  : dessertMenuChrome
                    ? 'rgba(90,58,46,0.28)'
                  : summerPoolChrome
                    ? 'rgba(14,59,82,0.32)'
                  : morandiFogChrome
                    ? 'rgba(74,69,64,0.32)'
                  : sakuraStoryChrome
                    ? 'rgba(90,61,72,0.32)'
                  : pureBlackChrome
                    ? 'rgba(0,0,0,0.62)'
                  : vaporChrome`,
)

mustReplace(
  'font faces order',
  /\{dessertMenuChrome \? <DessertMenuFontFaces \/> : null\}\n          \{pureBlackChrome \? <PureBlackFontFaces \/> : null\}\n          \{summerPoolChrome \? <SummerPoolFontFaces \/> : null\}\n          \{morandiFogChrome \? <MorandiFogFontFaces \/> : null\}/,
  `{dessertMenuChrome ? <DessertMenuFontFaces /> : null}
          {summerPoolChrome ? <SummerPoolFontFaces /> : null}
          {morandiFogChrome ? <MorandiFogFontFaces /> : null}
          {sakuraStoryChrome ? <SakuraStoryFontFaces /> : null}
          {pureBlackChrome ? <PureBlackFontFaces /> : null}`,
)

mustReplace(
  'sakura backdrop',
  /\{morandiFogChrome \? \(\n                <div className="pointer-events-none absolute inset-x-0 top-0 h-\[6px\] overflow-hidden opacity-70" aria-hidden>\n                  <MorandiFogWaveLine color=\{MORANDI_FOG\.fogBlue\} \/>\n                <\/div>\n              \) : null\}\n              \{vaporChrome \?/,
  `{morandiFogChrome ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[6px] overflow-hidden opacity-70" aria-hidden>
                  <MorandiFogWaveLine color={MORANDI_FOG.fogBlue} />
                </div>
              ) : null}
              {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
              {vaporChrome ?`,
)

mustReplace(
  'back btn flags',
  /dessertMenuChrome \|\|\n(\s+)summerPoolChrome \|\|\n(\s+)morandiFogChrome \|\|\n(\s+)vaporChrome \|\|\n(\s+)nokiaLcdChrome/,
  `dessertMenuChrome ||
                    summerPoolChrome ||
                    morandiFogChrome ||
                    sakuraStoryChrome ||
                    pureBlackChrome ||
                    vaporChrome ||
                    nokiaLcdChrome`,
)

mustReplace(
  'back btn color sakura',
  /: dessertMenuChrome\n                            \? DESSERT_MENU\.ink\n                          : summerPoolChrome\n                            \? SUMMER_POOL\.icon\n                          : morandiFogChrome\n                            \? MORANDI_FOG\.icon\n                          : vaporChrome/,
  `: dessertMenuChrome
                            ? DESSERT_MENU.ink
                          : summerPoolChrome
                            ? SUMMER_POOL.icon
                          : morandiFogChrome
                            ? MORANDI_FOG.icon
                          : sakuraStoryChrome
                            ? SAKURA_STORY.accent
                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : vaporChrome`,
)

mustReplace(
  'clock subtitle',
  /\{summerPoolChrome \? \(\n                    <p className="mt-0\.5" style=\{summerPoolMetaStyle\(\{ fontSize: 10, color: SUMMER_POOL\.primary \}\)\}>\n                      ✦ POOL CLOCK\n                    <\/p>\n                  \) : null\}\n                  \{vaporChrome \?/,
  `{summerPoolChrome ? (
                    <p className="mt-0.5" style={summerPoolMetaStyle({ fontSize: 10, color: SUMMER_POOL.primary })}>
                      ✦ POOL CLOCK
                    </p>
                  ) : null}
                  {dessertMenuChrome ? (
                    <p className="mt-0.5" style={dessertMenuMetaStyle({ fontSize: 10, color: DESSERT_MENU.primary })}>
                      MENU CLOCK
                    </p>
                  ) : null}
                  {sakuraStoryChrome ? (
                    <p className="mt-0.5" style={sakuraStoryMetaStyle({ fontSize: 10, color: SAKURA_STORY.accent })}>
                      ✦ SAKURA CLOCK
                    </p>
                  ) : null}
                  {pureBlackChrome ? (
                    <p className="mt-0.5" style={pureBlackMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                      OLED CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ?`,
)

// rounded card classes
replaceAllLiteral(
  'rounded20 a',
  `otomeChrome || y2kJellyChrome || summerPoolChrome || morandiFogChrome
                            ? 'rounded-[20px]'
                            : nokiaLcdChrome
                              ? 'rounded-[2px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
  `otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                            ? 'rounded-[20px]'
                            : pureBlackChrome
                              ? 'rounded-[16px]'
                            : nokiaLcdChrome
                              ? 'rounded-[2px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
)

replaceAllLiteral(
  'rounded20 b',
  `otomeChrome || y2kJellyChrome || summerPoolChrome || morandiFogChrome
                              ? 'rounded-[20px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
  `otomeChrome || y2kJellyChrome || dessertMenuChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                              ? 'rounded-[20px]'
                              : pureBlackChrome
                                ? 'rounded-[16px]'
                              : 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
)

// first-card boxShadow chain insert dessert/sakura
mustReplace(
  'card boxShadow chain',
  /: popComicChrome\n                              \? popComicCardStyle\?\.boxShadow\n                              : summerPoolChrome\n                                \? summerPoolCardStyle\?\.boxShadow\n                              : morandiFogChrome\n                                \? morandiFogCardStyle\?\.boxShadow\n                              : nokiaLcdChrome/,
  `: popComicChrome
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
                              : nokiaLcdChrome`,
)

// Toggle: insert sakura + pureBlack before vapor after morandi (perception)
const togglePerception = `) : morandiFogChrome ? (
                        <MorandiFogOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : sakuraStoryChrome ? (
                        <SakuraStoryOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : pureBlackChrome ? (
                        <PureBlackOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : vaporChrome ? (`

mustReplace(
  'toggle perception',
  /\) : morandiFogChrome \? \(\n                        <MorandiFogOnOffToggle\n                          on=\{lockedByStory \? true : timePerceptionEnabled\}[\s\S]*?\) : vaporChrome \? \(/,
  togglePerception,
)

const toggleCustom = `) : morandiFogChrome ? (
                        <MorandiFogOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : sakuraStoryChrome ? (
                        <SakuraStoryOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : pureBlackChrome ? (
                        <PureBlackOnOffToggle
                          on={lockedByStory ? true : form.mode === 'custom'}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setForm((prev) => ({
                              ...prev,
                              mode: prev.mode === 'custom' ? 'system' : 'custom',
                              customAnchorRealTime: Date.now(),
                            }))
                          }}
                        />
                      ) : vaporChrome ? (`

mustReplace(
  'toggle custom',
  /\) : morandiFogChrome \? \(\n                        <MorandiFogOnOffToggle\n                          on=\{lockedByStory \? true : form\.mode === 'custom'\}[\s\S]*?\) : vaporChrome \? \(/,
  toggleCustom,
)

// Footer bg
mustReplace(
  'footer bg',
  /backgroundColor: otomeChrome\n                    \? OTOME\.white\n                    : y2kJellyChrome\n                      \? Y2K_JELLY\.white\n                      : popComicChrome\n                        \? POP_COMIC\.white\n                        : vaporChrome\n                          \? VAPOR\.glass\n                        : nokiaLcdChrome\n                          \? NOKIA_LCD\.lite\n                          : '#fff',/,
  `backgroundColor: otomeChrome
                    ? OTOME.white
                    : y2kJellyChrome
                      ? Y2K_JELLY.white
                      : popComicChrome
                        ? POP_COMIC.white
                        : dessertMenuChrome
                          ? DESSERT_MENU.bg
                        : summerPoolChrome
                          ? SUMMER_POOL.bgTop
                        : morandiFogChrome
                          ? MORANDI_FOG.panel
                        : sakuraStoryChrome
                          ? SAKURA_STORY.bgTop
                        : pureBlackChrome
                          ? PURE_BLACK.bg
                        : vaporChrome
                          ? VAPOR.glass
                        : nokiaLcdChrome
                          ? NOKIA_LCD.lite
                          : '#fff',`,
)

// Footer buttons: insert sakura + pureBlack before vapor after morandi
mustReplace(
  'footer buttons',
  /\} : morandiFogChrome \? \(\r?\n                  <>\r?\n                    <MorandiFogSolidButton[\s\S]*?<\/MorandiFogSolidButton>\r?\n                  <\/>\r?\n                \) : vaporChrome \? \(/
  `} : morandiFogChrome ? (
                  <>
                    <MorandiFogSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </MorandiFogSolidButton>
                    <MorandiFogSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </MorandiFogSolidButton>
                    <MorandiFogSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </MorandiFogSolidButton>
                    <MorandiFogSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </MorandiFogSolidButton>
                  </>
                ) : sakuraStoryChrome ? (
                  <>
                    <SakuraStorySolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </SakuraStorySolidButton>
                    <SakuraStorySolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </SakuraStorySolidButton>
                    <SakuraStorySolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </SakuraStorySolidButton>
                    <SakuraStorySolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </SakuraStorySolidButton>
                  </>
                ) : pureBlackChrome ? (
                  <>
                    <PureBlackSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </PureBlackSolidButton>
                    <PureBlackSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </PureBlackSolidButton>
                    <PureBlackSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </PureBlackSolidButton>
                    <PureBlackSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </PureBlackSolidButton>
                  </>
                ) : vaporChrome ? (`,
)

// Drop unused glass imports if desired — keep for now to avoid more churn; remove unused to silence lint
s = s.replace(
  /  summerPoolBgGradient,\n  summerPoolFontStyle,\n  summerPoolGlassSurface,\n  summerPoolMetaStyle,/,
  `  summerPoolBgGradient,
  summerPoolFontStyle,
  summerPoolMetaStyle,`,
)
s = s.replace(
  /  morandiFogBgGradient,\n  morandiFogFontStyle,\n  morandiFogGlassSurface,\n  morandiFogMetaStyle,/,
  `  morandiFogBgGradient,
  morandiFogFontStyle,
  morandiFogMetaStyle,`,
)

fs.writeFileSync(path, s)
console.log('phase C written')
