import fs from 'fs'

const path = 'd:/示例1/src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
let s = fs.readFileSync(path, 'utf8')
const nl = s.includes('\r\n') ? '\r\n' : '\n'

if (s.includes('isDiscordPresetActive')) {
  console.log('already has discord')
  process.exit(0)
}

const importBlock = `import {
  DISCORD,
  DiscordFontFaces,
  DiscordOnOffToggle,
  DiscordSolidButton,
  discordFontStyle,
  discordMetaStyle,
  discordSurface,
  isDiscordPresetActive,
} from '../wechatBubbleDiscordUi'
`

s = s.replace(`} from '../wechatBubbleQq2008Ui'${nl}`, `} from '../wechatBubbleQq2008Ui'${nl}${importBlock}`)

const pureBlackChromeBlock = `  const pureBlackChrome =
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
    isVaporPresetActive(state.wechatTheme)`.replaceAll('\n', nl)

const withDiscordChrome = `  const pureBlackChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    isPureBlackPresetActive(state.wechatTheme)
  const discordChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    isDiscordPresetActive(state.wechatTheme)
  const vaporChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    isVaporPresetActive(state.wechatTheme)`.replaceAll('\n', nl)

if (!s.includes(pureBlackChromeBlock)) {
  console.error('pureBlackChrome block not found')
  process.exit(1)
}
s = s.replace(pureBlackChromeBlock, withDiscordChrome)

s = s.replaceAll(
  `!pureBlackChrome &&${nl}    !vaporChrome &&`,
  `!pureBlackChrome &&${nl}    !discordChrome &&${nl}    !vaporChrome &&`,
)

if (!s.includes(`!qq2008Chrome &&${nl}    !discordChrome`)) {
  s = s.replace(
    `!qq2008Chrome${nl}  /** 无主题预设`,
    `!qq2008Chrome &&${nl}    !discordChrome${nl}  /** 无主题预设`,
  )
}

function insertBetween(src, pureExpr, discordExpr, indent = '          ') {
  const needle = `: pureBlackChrome${nl}${indent}? ${pureExpr}${nl}${indent.slice(0, -2)}: vaporChrome`
  // try multiple indent variants
  const variants = [
    [indent, indent.slice(0, -2)],
    ['          ', '        '],
    ['            ', '          '],
    ['                      ', '                    '],
    ['                        ', '                      '],
  ]
  let out = src
  let hit = false
  for (const [a, b] of variants) {
    const n = `: pureBlackChrome${nl}${a}? ${pureExpr}${nl}${b}: vaporChrome`
    const r = `: pureBlackChrome${nl}${a}? ${pureExpr}${nl}${b}: discordChrome${nl}${a}? ${discordExpr}${nl}${b}: vaporChrome`
    if (out.includes(n)) {
      out = out.replaceAll(n, r)
      hit = true
    }
  }
  if (!hit) console.warn('miss', pureExpr.slice(0, 50))
  return out
}

const pairs = [
  ['PURE_BLACK.line', 'DISCORD.line'],
  ['PURE_BLACK.bg', 'DISCORD.chatBg'],
  ['PURE_BLACK.surface', 'DISCORD.surface'],
  ['PURE_BLACK.elevate', 'DISCORD.deep'],
  ['PURE_BLACK.font', 'DISCORD.font'],
  ['PURE_BLACK.ink', 'DISCORD.ink'],
  [`'rgba(0,0,0,0.72)'`, `'rgba(0,0,0,0.72)'`],
  [`'none'`, `'none'`],
]
for (const [p, d] of pairs) s = insertBetween(s, p, d)

// complex style objects with exact snippets
const stylePairs = [
  [
    `pureBlackFontStyle({ fontSize: 17, fontWeight: 600, color: PURE_BLACK.ink })`,
    `discordFontStyle({ fontSize: 17, fontWeight: 600, color: DISCORD.title })`,
  ],
  [`pureBlackMetaStyle({ fontSize: 12 })`, `discordMetaStyle({ fontSize: 12 })`],
  [
    `pureBlackFontStyle({ fontSize: 16, color: PURE_BLACK.ink })`,
    `discordFontStyle({ fontSize: 16, color: DISCORD.ink })`,
  ],
  [
    `pureBlackMetaStyle({ fontSize: 13, color: PURE_BLACK.ink })`,
    `discordMetaStyle({ fontSize: 13, color: DISCORD.ink })`,
  ],
]
for (const [p, d] of stylePairs) s = insertBetween(s, p, d)

// multiline clock + transition via regex
s = s.replace(
  new RegExp(
    String.raw`: pureBlackChrome\r?\n\s+\? pureBlackFontStyle\(\{\r?\n\s+fontSize: 22,\r?\n\s+fontWeight: 600,\r?\n\s+color: PURE_BLACK\.ink,\r?\n\s+\.\.\.phoneNumStyle,\r?\n\s+\}\)\r?\n\s+: vaporChrome`,
  ),
  `: pureBlackChrome${nl}          ? pureBlackFontStyle({${nl}              fontSize: 22,${nl}              fontWeight: 600,${nl}              color: PURE_BLACK.ink,${nl}              ...phoneNumStyle,${nl}            })${nl}        : discordChrome${nl}          ? discordFontStyle({${nl}              fontSize: 22,${nl}              fontWeight: 600,${nl}              color: DISCORD.blurple,${nl}              ...phoneNumStyle,${nl}            })${nl}        : vaporChrome`,
)

s = s.replace(
  new RegExp(
    String.raw`: pureBlackChrome\r?\n\s+\? \{ duration: PURE_BLACK\.enterMs / 1000, ease: 'linear' as const \}\r?\n\s+: vaporChrome`,
  ),
  `: pureBlackChrome${nl}            ? { duration: PURE_BLACK.enterMs / 1000, ease: 'linear' as const }${nl}          : discordChrome${nl}            ? { duration: DISCORD.panelMs / 1000, ease: DISCORD.ease }${nl}          : vaporChrome`,
)

s = s.replace(
  `  const pureBlackCardStyle = pureBlackChrome${nl}    ? pureBlackSurface(PURE_BLACK.surface, { radius: PURE_BLACK.radius })${nl}    : null`,
  `  const pureBlackCardStyle = pureBlackChrome${nl}    ? pureBlackSurface(PURE_BLACK.surface, { radius: PURE_BLACK.radius })${nl}    : null${nl}  const discordCardStyle = discordChrome${nl}    ? discordSurface(DISCORD.surface, { radius: DISCORD.radius })${nl}    : null`,
)

s = s.replace(
  `{pureBlackChrome ? <PureBlackFontFaces /> : null}${nl}          {vaporChrome ? <VaporFontFaces /> : null}`,
  `{pureBlackChrome ? <PureBlackFontFaces /> : null}${nl}          {discordChrome ? <DiscordFontFaces /> : null}${nl}          {vaporChrome ? <VaporFontFaces /> : null}`,
)

s = s.replace(
  `: pureBlackChrome${nl}                                ? 'rounded-t-[20px] shadow-none'${nl}                                : 'rounded-t-[24px]`,
  `: pureBlackChrome${nl}                                ? 'rounded-t-[20px] shadow-none'${nl}                                : discordChrome${nl}                                  ? 'rounded-t-[8px] shadow-none'${nl}                                : 'rounded-t-[24px]`,
)

s = s.replace(
  `data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}${nl}            data-wx-vapor-time={vaporChrome ? '1' : undefined}`,
  `data-wx-pure-black-time={pureBlackChrome ? '1' : undefined}${nl}            data-wx-discord-time={discordChrome ? '1' : undefined}${nl}            data-wx-vapor-time={vaporChrome ? '1' : undefined}`,
)

s = s.replace(
  `{pureBlackChrome ? (
                    <p className="mt-0.5" style={pureBlackMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                      OLED CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ? <p className="mt-0.5" style={vaporDecoEnStyle()}>TIME CODE</p> : null}`.replaceAll(
    '\n',
    nl,
  ),
  `{pureBlackChrome ? (
                    <p className="mt-0.5" style={pureBlackMetaStyle({ fontSize: 10, letterSpacing: '0.14em' })}>
                      OLED CLOCK
                    </p>
                  ) : null}
                  {discordChrome ? (
                    <p className="mt-0.5" style={discordMetaStyle({ fontSize: 10, letterSpacing: '0.08em', color: DISCORD.blurple })}>
                      DISCORD CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ? <p className="mt-0.5" style={vaporDecoEnStyle()}>TIME CODE</p> : null}`.replaceAll(
    '\n',
    nl,
  ),
)

s = s.replaceAll(
  `y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? {}`,
  `y2kJellyCardStyle ?? popComicCardStyle ?? dessertMenuCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? sakuraStoryCardStyle ?? pureBlackCardStyle ?? discordCardStyle ?? {}`,
)

s = s.replaceAll(
  `: pureBlackChrome${nl}                              ? 'rounded-[16px]'${nl}                            : nokiaLcdChrome`,
  `: pureBlackChrome${nl}                              ? 'rounded-[16px]'${nl}                            : discordChrome${nl}                              ? 'rounded-[8px]'${nl}                            : nokiaLcdChrome`,
)

// toggles: match short PureBlackOnOffToggle blocks only
let toggleCount = 0
const toggleRe = new RegExp(
  String.raw`\) : pureBlackChrome \? \(\r?\n                        <PureBlackOnOffToggle\r?\n((?:                          .*\r?\n){1,8})                        />\r?\n                      \) : vaporChrome \? \(`,
  'g',
)
s = s.replace(toggleRe, (full, props) => {
  toggleCount++
  return `) : pureBlackChrome ? (${nl}                        <PureBlackOnOffToggle${nl}${props}                        />${nl}                      ) : discordChrome ? (${nl}                        <DiscordOnOffToggle${nl}${props}                        />${nl}                      ) : vaporChrome ? (`
})
console.log('inserted toggles', toggleCount)

const btnNeedle = `) : pureBlackChrome ? (
                  <>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </PureBlackGhostButton>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </PureBlackGhostButton>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </PureBlackGhostButton>
                    <PureBlackSolidButton
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </PureBlackSolidButton>
                  </>
                ) : vaporChrome ? (`.replaceAll('\n', nl)

const btnRepl = `) : pureBlackChrome ? (
                  <>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </PureBlackGhostButton>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </PureBlackGhostButton>
                    <PureBlackGhostButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </PureBlackGhostButton>
                    <PureBlackSolidButton
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </PureBlackSolidButton>
                  </>
                ) : discordChrome ? (
                  <>
                    <DiscordSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </DiscordSolidButton>
                    <DiscordSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </DiscordSolidButton>
                    <DiscordSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </DiscordSolidButton>
                    <DiscordSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </DiscordSolidButton>
                  </>
                ) : vaporChrome ? (`.replaceAll('\n', nl)

if (!s.includes(btnNeedle)) console.warn('btn miss')
else s = s.replace(btnNeedle, btnRepl)

s = s.replaceAll(`!discordChrome &&${nl}    !discordChrome &&`, `!discordChrome &&`)
s = s.replaceAll(
  `pureBlackChrome ||${nl}                    vaporChrome ||`,
  `pureBlackChrome ||${nl}                    discordChrome ||${nl}                    vaporChrome ||`,
)

fs.writeFileSync(path, s)
console.log('done, discordChrome count', (s.match(/discordChrome/g) || []).length)
