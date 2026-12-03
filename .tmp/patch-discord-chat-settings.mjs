import fs from 'fs'

const path = 'd:/示例1/src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx'
let s = fs.readFileSync(path, 'utf8')
const nl = s.includes('\r\n') ? '\r\n' : '\n'

function mustReplace(label, from, to) {
  if (!s.includes(from)) {
    console.error('MISS:', label)
    process.exitCode = 1
    return false
  }
  s = s.replace(from, to)
  console.log('OK:', label)
  return true
}

function mustReplaceAll(label, from, to) {
  if (!s.includes(from)) {
    console.error('MISS ALL:', label)
    process.exitCode = 1
    return false
  }
  const before = s.split(from).length - 1
  s = s.replaceAll(from, to)
  console.log('OK ALL:', label, 'x' + before)
  return true
}

// --- TabBar: discordChrome flag + themedChrome ---
mustReplace(
  'tab discordChrome const',
  `  const pureBlackChrome = chrome === 'pure-black'${nl}  const vaporChrome = chrome === 'vapor'`,
  `  const pureBlackChrome = chrome === 'pure-black'${nl}  const discordChrome = chrome === 'discord'${nl}  const vaporChrome = chrome === 'vapor'`,
)

mustReplace(
  'tab themedChrome',
  `    pureBlackChrome ||${nl}    vaporChrome ||`,
  `    pureBlackChrome ||${nl}    discordChrome ||${nl}    vaporChrome ||`,
)

// Tab bar container style after pureBlack
mustReplace(
  'tab container style',
  `                      : pureBlackChrome
                        ? {
                            ...pureBlackSurface(PURE_BLACK.elevate, {
                              radius: PURE_BLACK.radius,
                            }),
                            fontFamily: PURE_BLACK.font,
                          }
                      : summerPoolChrome`.replaceAll('\n', nl),
  `                      : pureBlackChrome
                        ? {
                            ...pureBlackSurface(PURE_BLACK.elevate, {
                              radius: PURE_BLACK.radius,
                            }),
                            fontFamily: PURE_BLACK.font,
                          }
                      : discordChrome
                        ? {
                            ...discordSurface(DISCORD.surface, {
                              radius: DISCORD.radius,
                              border: DISCORD.line,
                            }),
                            fontFamily: DISCORD.font,
                          }
                      : summerPoolChrome`.replaceAll('\n', nl),
)

// Tab button style after pureBlack
mustReplace(
  'tab button style',
  `                              : pureBlackChrome
                                ? pureBlackFontStyle({
                                    fontSize: 13,
                                    color: on ? PURE_BLACK.bg : PURE_BLACK.muted,
                                    background: on ? PURE_BLACK.white : 'transparent',
                                    fontWeight: on ? 600 : 400,
                                    borderRadius: PURE_BLACK.pillRadius,
                                    border: on
                                      ? \`1px solid \${PURE_BLACK.white}\`
                                      : \`1px solid transparent\`,
                                    transition: \`background \${PURE_BLACK.panelMs}ms linear, color \${PURE_BLACK.panelMs}ms linear\`,
                                  })
                              : summerPoolChrome`.replaceAll('\n', nl),
  `                              : pureBlackChrome
                                ? pureBlackFontStyle({
                                    fontSize: 13,
                                    color: on ? PURE_BLACK.bg : PURE_BLACK.muted,
                                    background: on ? PURE_BLACK.white : 'transparent',
                                    fontWeight: on ? 600 : 400,
                                    borderRadius: PURE_BLACK.pillRadius,
                                    border: on
                                      ? \`1px solid \${PURE_BLACK.white}\`
                                      : \`1px solid transparent\`,
                                    transition: \`background \${PURE_BLACK.panelMs}ms linear, color \${PURE_BLACK.panelMs}ms linear\`,
                                  })
                              : discordChrome
                                ? discordFontStyle({
                                    fontSize: 13,
                                    color: on ? DISCORD.white : DISCORD.muted,
                                    background: on ? DISCORD.blurple : 'transparent',
                                    fontWeight: on ? 600 : 500,
                                    borderRadius: DISCORD.radiusSm,
                                    transition: \`background \${DISCORD.hoverMs}ms \${DISCORD.ease}, color \${DISCORD.hoverMs}ms \${DISCORD.ease}\`,
                                  })
                              : summerPoolChrome`.replaceAll('\n', nl),
)

// Page root backgroundColor after pureBlack
mustReplace(
  'page bgColor',
  `                : pureBlackChrome
                  ? PURE_BLACK.bg
                : nokiaLcdChrome`.replaceAll('\n', nl),
  `                : pureBlackChrome
                  ? PURE_BLACK.bg
                : discordChrome
                  ? DISCORD.chatBg
                : nokiaLcdChrome`.replaceAll('\n', nl),
)

// Page fontFamily after pureBlack
mustReplace(
  'page fontFamily',
  `                          : pureBlackChrome
                            ? PURE_BLACK.font
                          : vaporChrome`.replaceAll('\n', nl),
  `                          : pureBlackChrome
                            ? PURE_BLACK.font
                          : discordChrome
                            ? DISCORD.font
                          : vaporChrome`.replaceAll('\n', nl),
)

// Page color after pureBlack
mustReplace(
  'page color',
  `                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : vaporChrome`.replaceAll('\n', nl),
  `                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : discordChrome
                            ? DISCORD.ink
                          : vaporChrome`.replaceAll('\n', nl),
)

// data attrs + backdrop + font faces
mustReplace(
  'data + backdrop + fonts',
  `      data-wx-pure-black-settings={pureBlackChrome ? '1' : undefined}
      data-wx-vapor-settings={vaporChrome ? '1' : undefined}
      data-wx-nokia-lcd-settings={nokiaLcdChrome ? '1' : undefined}
      data-wx-win-xp-settings={winXpChrome ? '1' : undefined}
      data-wx-qq-2008-settings={qq2008Chrome ? '1' : undefined}
    >
      {summerPoolChrome ? <SummerPoolRoomBackdrop /> : null}
      {morandiFogChrome ? <MorandiFogRoomBackdrop /> : null}
      {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackFontFaces /> : null}
      <header`.replaceAll('\n', nl),
  `      data-wx-pure-black-settings={pureBlackChrome ? '1' : undefined}
      data-wx-discord-settings={discordChrome ? '1' : undefined}
      data-wx-vapor-settings={vaporChrome ? '1' : undefined}
      data-wx-nokia-lcd-settings={nokiaLcdChrome ? '1' : undefined}
      data-wx-win-xp-settings={winXpChrome ? '1' : undefined}
      data-wx-qq-2008-settings={qq2008Chrome ? '1' : undefined}
    >
      {summerPoolChrome ? <SummerPoolRoomBackdrop /> : null}
      {morandiFogChrome ? <MorandiFogRoomBackdrop /> : null}
      {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackFontFaces /> : null}
      {discordChrome ? <DiscordRoomBackdrop /> : null}
      {discordChrome ? <DiscordFontFaces /> : null}
      <header`.replaceAll('\n', nl),
)

// Header transparent background list
mustReplace(
  'header transparent bg',
  `otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome || pureBlackChrome`,
  `otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome || pureBlackChrome || discordChrome`,
)

// Header backgroundColor after pureBlack
mustReplace(
  'header bgColor',
  `                    : pureBlackChrome
                      ? PURE_BLACK.bg
                    : nokiaLcdChrome`.replaceAll('\n', nl),
  `                    : pureBlackChrome
                      ? PURE_BLACK.bg
                    : discordChrome
                      ? DISCORD.deep
                    : nokiaLcdChrome`.replaceAll('\n', nl),
)

// Header borderBottom after pureBlack
mustReplace(
  'header border',
  `                      : pureBlackChrome
                        ? \`1px solid \${PURE_BLACK.line}\`
                      : summerPoolChrome`.replaceAll('\n', nl),
  `                      : pureBlackChrome
                        ? \`1px solid \${PURE_BLACK.line}\`
                      : discordChrome
                        ? \`1px solid \${DISCORD.headerLine}\`
                      : summerPoolChrome`.replaceAll('\n', nl),
)

// Header surface spread after pureBlack
mustReplace(
  'header surface',
  `            : pureBlackChrome
              ? pureBlackSurface(PURE_BLACK.bg, {
                  radius: 0,
                  border: PURE_BLACK.line,
                })
            : {}`.replaceAll('\n', nl),
  `            : pureBlackChrome
              ? pureBlackSurface(PURE_BLACK.bg, {
                  radius: 0,
                  border: PURE_BLACK.line,
                })
            : discordChrome
              ? discordSurface(DISCORD.deep, {
                  radius: 0,
                  border: DISCORD.headerLine,
                })
            : {}`.replaceAll('\n', nl),
)

// Back button style after pureBlack
mustReplace(
  'back btn style',
  `                          : pureBlackChrome
                            ? pureBlackFontStyle({
                                fontSize: 16,
                                fontWeight: 500,
                                color: PURE_BLACK.ink,
                              })
                          : summerPoolChrome`.replaceAll('\n', nl),
  `                          : pureBlackChrome
                            ? pureBlackFontStyle({
                                fontSize: 16,
                                fontWeight: 500,
                                color: PURE_BLACK.ink,
                              })
                          : discordChrome
                            ? discordFontStyle({
                                fontSize: 16,
                                fontWeight: 500,
                                color: DISCORD.ink,
                              })
                          : summerPoolChrome`.replaceAll('\n', nl),
)

// Back arrow glyph list
mustReplace(
  'back arrow list',
  `            pureBlackChrome ||
            summerPoolChrome ||
            morandiFogChrome ? (`.replaceAll('\n', nl),
  `            pureBlackChrome ||
            discordChrome ||
            summerPoolChrome ||
            morandiFogChrome ? (`.replaceAll('\n', nl),
)

// Title style after pureBlack
mustReplace(
  'title style',
  `                          : pureBlackChrome
                            ? pureBlackFontStyle({
                                fontSize: 17,
                                fontWeight: 600,
                                color: PURE_BLACK.ink,
                                letterSpacing: '0.04em',
                              })
                          : summerPoolChrome`.replaceAll('\n', nl),
  `                          : pureBlackChrome
                            ? pureBlackFontStyle({
                                fontSize: 17,
                                fontWeight: 600,
                                color: PURE_BLACK.ink,
                                letterSpacing: '0.04em',
                              })
                          : discordChrome
                            ? discordFontStyle({
                                fontSize: 17,
                                fontWeight: 600,
                                color: DISCORD.title,
                              })
                          : summerPoolChrome`.replaceAll('\n', nl),
)

// Title text after pureBlack
mustReplace(
  'title text',
  `                  : pureBlackChrome
                    ? '设置'
                  : summerPoolChrome`.replaceAll('\n', nl),
  `                  : pureBlackChrome
                    ? '设置'
                  : discordChrome
                    ? '设置'
                  : summerPoolChrome`.replaceAll('\n', nl),
)

// OLED meta badge → Discord badge
mustReplace(
  'meta badge',
  `          {pureBlackChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={pureBlackMetaStyle({
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: PURE_BLACK.muted,
              })}
            >
              OLED
            </p>
          ) : null}
          {summerPoolChrome ? (`.replaceAll('\n', nl),
  `          {pureBlackChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={pureBlackMetaStyle({
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: PURE_BLACK.muted,
              })}
            >
              OLED
            </p>
          ) : null}
          {discordChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={discordMetaStyle({
                fontSize: 10,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: DISCORD.blurple,
              })}
            >
              DISCORD
            </p>
          ) : null}
          {summerPoolChrome ? (`.replaceAll('\n', nl),
)

// Peer card surface after pureBlack
mustReplace(
  'peer card',
  `                      : pureBlackChrome
                        ? {
                            ...pureBlackSurface(PURE_BLACK.elevate, {
                              radius: PURE_BLACK.radius,
                            }),
                          }
                      : summerPoolChrome`.replaceAll('\n', nl),
  `                      : pureBlackChrome
                        ? {
                            ...pureBlackSurface(PURE_BLACK.elevate, {
                              radius: PURE_BLACK.radius,
                            }),
                          }
                      : discordChrome
                        ? {
                            ...discordSurface(DISCORD.surface, {
                              radius: DISCORD.radius,
                              border: DISCORD.line,
                            }),
                          }
                      : summerPoolChrome`.replaceAll('\n', nl),
)

// Avatar className (both occurrences)
mustReplaceAll(
  'avatar className',
  `\${pureBlackChrome ? '' : 'bg-[#f2f2f7]'}`,
  `\${pureBlackChrome || discordChrome ? '' : 'bg-[#f2f2f7]'}`,
)

// Avatar borderColor / bg / name color / font — both peer blocks share patterns
mustReplaceAll(
  'avatar borderColor',
  `                        : pureBlackChrome
                          ? PURE_BLACK.line
                          : '#e5e5e5'`.replaceAll('\n', nl),
  `                        : pureBlackChrome
                          ? PURE_BLACK.line
                          : discordChrome
                            ? DISCORD.line
                          : '#e5e5e5'`.replaceAll('\n', nl),
)

mustReplaceAll(
  'avatar bg',
  `backgroundColor: pureBlackChrome ? PURE_BLACK.surface : undefined,`,
  `backgroundColor: pureBlackChrome
                        ? PURE_BLACK.surface
                        : discordChrome
                          ? DISCORD.slot
                          : undefined,`,
)

mustReplaceAll(
  'name color',
  `                        : pureBlackChrome
                          ? PURE_BLACK.ink
                          : '#000'`.replaceAll('\n', nl),
  `                        : pureBlackChrome
                          ? PURE_BLACK.ink
                          : discordChrome
                            ? DISCORD.ink
                          : '#000'`.replaceAll('\n', nl),
)

mustReplaceAll(
  'name font',
  `                        : pureBlackChrome
                          ? PURE_BLACK.font
                          : undefined`.replaceAll('\n', nl),
  `                        : pureBlackChrome
                          ? PURE_BLACK.font
                          : discordChrome
                            ? DISCORD.font
                          : undefined`.replaceAll('\n', nl),
)

// Invite group button
mustReplace(
  'invite className',
  `                  className={\`flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] border border-dashed \${
                    pureBlackChrome
                      ? 'border-[var(--wx-pure-black-line,#1F1F1F)] bg-transparent text-[var(--wx-pure-black-ink,#F5F5F5)]'
                      : 'border-[#9CA3AF] bg-white text-[#111827]'
                  }\`}
                  style={
                    pureBlackChrome
                      ? {
                          borderColor: PURE_BLACK.line,
                          color: PURE_BLACK.ink,
                          backgroundColor: PURE_BLACK.elevate,
                          borderRadius: PURE_BLACK.radius,
                        }
                      : undefined
                  }`.replaceAll('\n', nl),
  `                  className={\`flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[12px] border border-dashed \${
                    pureBlackChrome || discordChrome
                      ? 'bg-transparent'
                      : 'border-[#9CA3AF] bg-white text-[#111827]'
                  }\`}
                  style={
                    pureBlackChrome
                      ? {
                          borderColor: PURE_BLACK.line,
                          color: PURE_BLACK.ink,
                          backgroundColor: PURE_BLACK.elevate,
                          borderRadius: PURE_BLACK.radius,
                        }
                      : discordChrome
                        ? {
                            borderColor: DISCORD.line,
                            color: DISCORD.ink,
                            backgroundColor: DISCORD.slot,
                            borderRadius: DISCORD.radius,
                          }
                      : undefined
                  }`.replaceAll('\n', nl),
)

mustReplace(
  'invite label',
  `                  className={\`mt-1 line-clamp-2 text-center text-[12px] \${pureBlackChrome ? '' : 'text-[#9CA3AF]'}\`}
                  style={{
                    marginTop: 4,
                    color: pureBlackChrome ? PURE_BLACK.muted : undefined,
                    fontFamily: pureBlackChrome ? PURE_BLACK.font : undefined,
                  }}`.replaceAll('\n', nl),
  `                  className={\`mt-1 line-clamp-2 text-center text-[12px] \${pureBlackChrome || discordChrome ? '' : 'text-[#9CA3AF]'}\`}
                  style={{
                    marginTop: 4,
                    color: pureBlackChrome
                      ? PURE_BLACK.muted
                      : discordChrome
                        ? DISCORD.muted
                        : undefined,
                    fontFamily: pureBlackChrome
                      ? PURE_BLACK.font
                      : discordChrome
                        ? DISCORD.font
                        : undefined,
                  }}`.replaceAll('\n', nl),
)

// DiscordSegmented after PureBlackSegmented
mustReplace(
  'segmented',
  `              ) : pureBlackChrome ? (
                <div className="mb-3">
                  <PureBlackSegmented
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
              ) : summerPoolChrome ? (`.replaceAll('\n', nl),
  `              ) : pureBlackChrome ? (
                <div className="mb-3">
                  <PureBlackSegmented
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
              ) : discordChrome ? (
                <div className="mb-3">
                  <DiscordSegmented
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
              ) : summerPoolChrome ? (`.replaceAll('\n', nl),
)

fs.writeFileSync(path, s)
console.log('wrote', path)
console.log('discordChrome count', (s.match(/discordChrome/g) || []).length)
console.log('data-wx-discord-settings', s.includes('data-wx-discord-settings'))
console.log('DiscordRoomBackdrop usage', (s.match(/DiscordRoomBackdrop/g) || []).length)
