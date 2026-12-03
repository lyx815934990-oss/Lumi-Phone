const fs = require('fs')
const p = 'd:/示例1/src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx'
let s = fs.readFileSync(p, 'utf8')

const replacements = [
  [
`            otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome
              ? 'transparent'`,
`            otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
              ? 'transparent'`
  ],
  [
`                    : dessertMenuChrome
                      ? DESSERT_MENU.headerBg
                    : nokiaLcdChrome`,
`                    : dessertMenuChrome
                      ? DESSERT_MENU.headerBg
                    : sakuraStoryChrome
                      ? SAKURA_STORY.headerBg
                    : nokiaLcdChrome`
  ],
  [
`                        : otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome
                          ? undefined
                          : '#ededed',`,
`                        : otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                          ? undefined
                          : '#ededed',`
  ],
  [
`                      : dessertMenuChrome
                        ? \`1px solid \${DESSERT_MENU.border}\`
                      : summerPoolChrome
                        ? '1px solid rgba(255,255,255,0.45)'
                      : morandiFogChrome
                        ? '1px solid rgba(255,255,255,0.45)'
                      : vaporChrome`,
`                      : dessertMenuChrome
                        ? \`1px solid \${DESSERT_MENU.border}\`
                      : sakuraStoryChrome
                        ? \`1px solid \${SAKURA_STORY.glassBorder}\`
                      : summerPoolChrome
                        ? '1px solid rgba(255,255,255,0.45)'
                      : morandiFogChrome
                        ? '1px solid rgba(255,255,255,0.45)'
                      : vaporChrome`
  ],
  [
`              : dessertMenuChrome
                ? DESSERT_MENU.shadow
                : summerPoolChrome
                  ? SUMMER_POOL.shadowSoft
                : morandiFogChrome
                  ? MORANDI_FOG.shadowSoft
                : undefined,
          ...(summerPoolChrome
            ? summerPoolGlassSurface(SUMMER_POOL.glassHeader, {
                border: 'rgba(255,255,255,0.45)',
                radius: 0,
                blur: SUMMER_POOL.blurHeader,
              })
            : morandiFogChrome
              ? morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                  radius: 0,
                  blur: MORANDI_FOG.blur,
                  extraShadow: MORANDI_FOG.shadowSoft,
                })
            : {}),`,
`              : dessertMenuChrome
                ? DESSERT_MENU.shadow
                : sakuraStoryChrome
                  ? SAKURA_STORY.shadow
                : summerPoolChrome
                  ? SUMMER_POOL.shadowSoft
                : morandiFogChrome
                  ? MORANDI_FOG.shadowSoft
                : undefined,
          ...(summerPoolChrome
            ? summerPoolGlassSurface(SUMMER_POOL.glassHeader, {
                border: 'rgba(255,255,255,0.45)',
                radius: 0,
                blur: SUMMER_POOL.blurHeader,
              })
            : morandiFogChrome
              ? morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                  radius: 0,
                  blur: MORANDI_FOG.blur,
                  extraShadow: MORANDI_FOG.shadowSoft,
                })
            : sakuraStoryChrome
              ? sakuraStorySurface(SAKURA_STORY.headerBg, {
                  radius: 0,
                  border: SAKURA_STORY.glassBorder,
                })
            : {}),`
  ],
  [
`                          : dessertMenuChrome
                            ? dessertMenuFontStyle({
                                fontSize: 16,
                                fontWeight: 600,
                                color: DESSERT_MENU.chocolate,
                              })
                          : summerPoolChrome
                            ? summerPoolFontStyle({
                                fontSize: 16,
                                fontWeight: 700,
                                color: SUMMER_POOL.ink,
                              })
                          : morandiFogChrome
                            ? morandiFogFontStyle({
                                fontSize: 16,
                                fontWeight: 700,
                                color: MORANDI_FOG.ink,
                              })
                          : vaporChrome
                            ? vaporFontStyle({ fontSize: 16, color: VAPOR.cyan })`,
`                          : dessertMenuChrome
                            ? dessertMenuFontStyle({
                                fontSize: 16,
                                fontWeight: 600,
                                color: DESSERT_MENU.chocolate,
                              })
                          : sakuraStoryChrome
                            ? sakuraStoryFontStyle({
                                fontSize: 16,
                                fontWeight: 600,
                                color: SAKURA_STORY.ink,
                              })
                          : summerPoolChrome
                            ? summerPoolFontStyle({
                                fontSize: 16,
                                fontWeight: 700,
                                color: SUMMER_POOL.ink,
                              })
                          : morandiFogChrome
                            ? morandiFogFontStyle({
                                fontSize: 16,
                                fontWeight: 700,
                                color: MORANDI_FOG.ink,
                              })
                          : vaporChrome
                            ? vaporFontStyle({ fontSize: 16, color: VAPOR.cyan })`
  ],
  [
`            dessertMenuChrome ||
            summerPoolChrome ||
            morandiFogChrome ? (
              '←'
            ) : seoulChrome || magazineChrome || otomeChrome || vaporChrome ? (`,
`            dessertMenuChrome ||
            sakuraStoryChrome ||
            summerPoolChrome ||
            morandiFogChrome ? (
              '←'
            ) : seoulChrome || magazineChrome || otomeChrome || vaporChrome ? (`
  ],
  [
`                          : dessertMenuChrome
                            ? dessertMenuFontStyle({
                                fontFamily: DESSERT_MENU.serif,
                                fontSize: 17,
                                fontWeight: 600,
                                color: DESSERT_MENU.chocolate,
                                letterSpacing: '0.02em',
                              })
                          : summerPoolChrome
                            ? summerPoolFontStyle({
                                fontSize: 17,
                                fontWeight: 700,
                                color: SUMMER_POOL.ink,
                              })
                          : morandiFogChrome
                            ? morandiFogFontStyle({
                                fontSize: 17,
                                fontWeight: 700,`,
`                          : dessertMenuChrome
                            ? dessertMenuFontStyle({
                                fontFamily: DESSERT_MENU.serif,
                                fontSize: 17,
                                fontWeight: 600,
                                color: DESSERT_MENU.chocolate,
                                letterSpacing: '0.02em',
                              })
                          : sakuraStoryChrome
                            ? sakuraStoryFontStyle({
                                fontFamily: SAKURA_STORY.rounded,
                                fontSize: 17,
                                fontWeight: 600,
                                color: SAKURA_STORY.ink,
                                letterSpacing: '0.02em',
                              })
                          : summerPoolChrome
                            ? summerPoolFontStyle({
                                fontSize: 17,
                                fontWeight: 700,
                                color: SUMMER_POOL.ink,
                              })
                          : morandiFogChrome
                            ? morandiFogFontStyle({
                                fontSize: 17,
                                fontWeight: 700,`
  ],
  [
`                  : dessertMenuChrome
                    ? '今日特选'
                  : summerPoolChrome
                    ? '泳池柜'
                    : morandiFogChrome
                      ? '雾感柜'
                      : vaporChrome`,
`                  : dessertMenuChrome
                    ? '今日特选'
                  : sakuraStoryChrome
                    ? '樱花物语'
                  : summerPoolChrome
                    ? '泳池柜'
                    : morandiFogChrome
                      ? '雾感柜'
                      : vaporChrome`
  ],
  [
`          {dessertMenuChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={dessertMenuMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: DESSERT_MENU.primary,
              })}
            >
              MENU
            </p>
          ) : null}
          {summerPoolChrome ? (`,
`          {dessertMenuChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={dessertMenuMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: DESSERT_MENU.primary,
              })}
            >
              MENU
            </p>
          ) : null}
          {sakuraStoryChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={sakuraStoryMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: SAKURA_STORY.accent,
              })}
            >
              SAKURA
            </p>
          ) : null}
          {summerPoolChrome ? (`
  ],
  [
`                      : dessertMenuChrome
                        ? {
                            ...dessertMenuSurface(DESSERT_MENU.white, {
                              radius: DESSERT_MENU.panelRadius,
                            }),
                          }
                      : summerPoolChrome
                        ? {
                            ...summerPoolGlassSurface(SUMMER_POOL.glass, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: SUMMER_POOL.radius,
                            }),
                          }
                      : morandiFogChrome
                        ? {
                            ...morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: MORANDI_FOG.radius,
                            }),
                          }
                      : { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }`,
`                      : dessertMenuChrome
                        ? {
                            ...dessertMenuSurface(DESSERT_MENU.white, {
                              radius: DESSERT_MENU.panelRadius,
                            }),
                          }
                      : sakuraStoryChrome
                        ? {
                            ...sakuraStorySurface(SAKURA_STORY.white, {
                              radius: SAKURA_STORY.panelRadius,
                            }),
                          }
                      : summerPoolChrome
                        ? {
                            ...summerPoolGlassSurface(SUMMER_POOL.glass, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: SUMMER_POOL.radius,
                            }),
                          }
                      : morandiFogChrome
                        ? {
                            ...morandiFogGlassSurface(MORANDI_FOG.softWhite, {
                              border: 'rgba(255,255,255,0.55)',
                              radius: MORANDI_FOG.radius,
                            }),
                          }
                      : { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }`
  ],
  [
`              ) : dessertMenuChrome ? (
                <div className="mb-3">
                  <DessertMenuSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : summerPoolChrome ? (`,
`              ) : dessertMenuChrome ? (
                <div className="mb-3">
                  <DessertMenuSegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : sakuraStoryChrome ? (
                <div className="mb-3">
                  <SakuraStorySegmented
                    options={[
                      { id: 'full_text', label: '上下文原文' },
                      { id: 'near_rounds', label: '近端轮数' },
                    ]}
                    value={recentInjectMode}
                    onChange={(id) =>
                      void patch({
                        recentPrivateInjectMode: id as 'full_text' | 'near_rounds',
                      })
                    }
                  />
                </div>
              ) : summerPoolChrome ? (`
  ],
  [
`              {morandiFogChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: MORANDI_FOG.fogBlue }}
                  aria-hidden
                />
              ) : null}
              {vaporChrome && on ? (`,
`              {morandiFogChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: MORANDI_FOG.fogBlue }}
                  aria-hidden
                />
              ) : null}
              {sakuraStoryChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: SAKURA_STORY.accent }}
                  aria-hidden
                />
              ) : null}
              {vaporChrome && on ? (`
  ],
]

let ok = 0
for (const [a, b] of replacements) {
  if (!s.includes(a)) {
    console.error('MISSING chunk starting:', JSON.stringify(a.slice(0, 90)))
    continue
  }
  s = s.replace(a, b)
  ok++
}
fs.writeFileSync(p, s)
console.log('applied', ok, '/', replacements.length)
