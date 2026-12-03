import fs from 'fs'

const path = 'D:/示例1/src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
let raw = fs.readFileSync(path, 'utf8')
const crlf = raw.includes('\r\n')
let s = raw.replace(/\r\n/g, '\n')

function mustReplace(a, b, label) {
  if (!s.includes(a)) {
    console.error('MISSING ' + label + ':\n' + a.slice(0, 160))
    process.exit(1)
  }
  s = s.split(a).join(b)
}

mustReplace(
  '{y2kJellyChrome ? <Y2kJellyFontFaces /> : null}\n          {vaporChrome ? <VaporFontFaces /> : null}',
  '{y2kJellyChrome ? <Y2kJellyFontFaces /> : null}\n          {popComicChrome ? <PopComicFontFaces /> : null}\n          {vaporChrome ? <VaporFontFaces /> : null}',
  'fontfaces',
)

mustReplace(
  `backgroundColor: y2kJellyChrome
                ? 'rgba(255,126,200,0.18)'
                : vaporChrome`,
  `backgroundColor: y2kJellyChrome
                ? 'rgba(255,126,200,0.18)'
                : popComicChrome
                  ? 'rgba(17,17,17,0.28)'
                  : vaporChrome`,
  'backdrop',
)

mustReplace(
  `: otomeChrome || y2kJellyChrome
                      ? 'rounded-t-[28px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'`,
  `: popComicChrome
                      ? 'rounded-t-[6px] shadow-none'
                      : otomeChrome || y2kJellyChrome
                        ? 'rounded-t-[28px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'`,
  'sheet-round',
)

mustReplace(
  'borderWidth: nokiaLcdChrome ? NOKIA_LCD.border : winXpChrome || qq2008Chrome ? 1 : undefined,',
  'borderWidth: nokiaLcdChrome ? NOKIA_LCD.border : popComicChrome ? POP_COMIC.border : winXpChrome || qq2008Chrome ? 1 : undefined,',
  'borderWidth',
)

mustReplace(
  'background: y2kJellyChrome ? y2kJellyBgGradient() : undefined,',
  "background: y2kJellyChrome ? y2kJellyBgGradient() : popComicChrome ? popComicBgLayers() : undefined,\n              backgroundSize: popComicChrome ? '8px 8px, auto' : undefined,",
  'bg-layers',
)

mustReplace(
  `: y2kJellyChrome
                  ? Y2K_JELLY.font
                  : vaporChrome
                    ? VAPOR.font`,
  `: y2kJellyChrome
                  ? Y2K_JELLY.font
                  : popComicChrome
                    ? POP_COMIC.font
                    : vaporChrome
                      ? VAPOR.font`,
  'fontFamily',
)

mustReplace(
  `: y2kJellyChrome
                  ? Y2K_JELLY.ink
                  : vaporChrome
                    ? VAPOR.ink`,
  `: y2kJellyChrome
                  ? Y2K_JELLY.ink
                  : popComicChrome
                    ? POP_COMIC.ink
                    : vaporChrome
                      ? VAPOR.ink`,
  'color',
)

mustReplace(
  `: y2kJellyChrome
                    ? Y2K_JELLY.shadowPink
                    : nokiaLcdChrome`,
  `: y2kJellyChrome
                    ? Y2K_JELLY.shadowPink
                    : popComicChrome
                      ? POP_COMIC.shadow
                      : nokiaLcdChrome`,
  'boxShadow',
)

mustReplace(
  "data-wx-y2k-jelly-time={y2kJellyChrome ? '1' : undefined}\n            data-wx-vapor-time",
  "data-wx-y2k-jelly-time={y2kJellyChrome ? '1' : undefined}\n            data-wx-pop-comic-time={popComicChrome ? '1' : undefined}\n            data-wx-vapor-time",
  'data-attr',
)

mustReplace(
  'otomeChrome || y2kJellyChrome || vaporChrome || nokiaLcdChrome',
  'otomeChrome || y2kJellyChrome || popComicChrome || vaporChrome || nokiaLcdChrome',
  'back-btn-class',
)

mustReplace(
  `: y2kJellyChrome
                        ? Y2K_JELLY.pink
                        : vaporChrome
                          ? VAPOR.cyan`,
  `: y2kJellyChrome
                        ? Y2K_JELLY.pink
                        : popComicChrome
                          ? POP_COMIC.ink
                          : vaporChrome
                            ? VAPOR.cyan`,
  'back-color',
)

mustReplace(
  `{y2kJellyChrome ? (
                    <p className="mt-0.5" style={y2kJellyMetaStyle({ fontSize: 10, color: Y2K_JELLY.pink })}>
                      ✦ CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ? <p className="mt-0.5" style={vaporDecoEnStyle()}>TIME CODE</p> : null}`,
  `{y2kJellyChrome ? (
                    <p className="mt-0.5" style={y2kJellyMetaStyle({ fontSize: 10, color: Y2K_JELLY.pink })}>
                      ✦ CLOCK
                    </p>
                  ) : null}
                  {popComicChrome ? (
                    <p className="mt-0.5" style={popComicMetaStyle({ fontSize: 10, color: POP_COMIC.primary, textTransform: 'uppercase' })}>
                      CLOCK
                    </p>
                  ) : null}
                  {vaporChrome ? <p className="mt-0.5" style={vaporDecoEnStyle()}>TIME CODE</p> : null}`,
  'clock-sub',
)

const roundedPatterns = [
  [
    `: otomeChrome || y2kJellyChrome
                          ? 'rounded-[20px]'
                          : nokiaLcdChrome
                            ? 'rounded-[2px]'
                            : 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
    `: popComicChrome
                          ? 'rounded-[6px]'
                          : otomeChrome || y2kJellyChrome
                            ? 'rounded-[20px]'
                            : nokiaLcdChrome
                              ? 'rounded-[2px]'
                              : 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
    'round1',
  ],
  [
    `: otomeChrome || y2kJellyChrome
                            ? 'rounded-[20px]'
                            : 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
    `: popComicChrome
                            ? 'rounded-[6px]'
                            : otomeChrome || y2kJellyChrome
                              ? 'rounded-[20px]'
                              : 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
    'round2',
  ],
  [
    `: otomeChrome || y2kJellyChrome
                          ? 'rounded-[20px]'
                          : 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
    `: popComicChrome
                          ? 'rounded-[6px]'
                          : otomeChrome || y2kJellyChrome
                            ? 'rounded-[20px]'
                            : 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
    'round3',
  ],
]

for (const [a, b, label] of roundedPatterns) mustReplace(a, b, label)

mustReplace(
  '...(y2kJellyCardStyle ?? {}),',
  '...(y2kJellyCardStyle ?? popComicCardStyle ?? {}),',
  'card-spread',
)

mustReplace(
  `: y2kJellyChrome
                            ? y2kJellyCardStyle?.boxShadow
                            : nokiaLcdChrome`,
  `: y2kJellyChrome
                            ? y2kJellyCardStyle?.boxShadow
                            : popComicChrome
                              ? popComicCardStyle?.boxShadow
                              : nokiaLcdChrome`,
  'story-shadow',
)

mustReplace(
  `: y2kJellyChrome
                              ? y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.pink })
                              : nokiaLcdChrome
                                ? nokiaLcdMetaStyle({ fontWeight: 700 })
                                : { color: ink.mute }`,
  `: y2kJellyChrome
                              ? y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.pink })
                              : popComicChrome
                                ? popComicMetaStyle({ fontSize: 11, color: POP_COMIC.primary, textTransform: 'uppercase' })
                                : nokiaLcdChrome
                                  ? nokiaLcdMetaStyle({ fontWeight: 700 })
                                  : { color: ink.mute }`,
  'story-label-style',
)

mustReplace(
  "{vaporChrome ? 'STORY ANCHOR' : y2kJellyChrome ? '✦ 剧情时间点' : '剧情时间点'}",
  "{vaporChrome ? 'STORY ANCHOR' : y2kJellyChrome ? '✦ 剧情时间点' : popComicChrome ? 'STORY TIME' : '剧情时间点'}",
  'story-label-text',
)

mustReplace(
  `) : y2kJellyChrome ? (
                        <Y2kJellyOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : vaporChrome ? (`,
  `) : y2kJellyChrome ? (
                        <Y2kJellyOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : popComicChrome ? (
                        <PopComicOnOffToggle
                          on={lockedByStory ? true : timePerceptionEnabled}
                          disabled={lockedByStory}
                          onToggle={() => {
                            if (lockedByStory) return
                            setTimePerceptionEnabled((v) => !v)
                          }}
                        />
                      ) : vaporChrome ? (`,
  'toggle-perception',
)

mustReplace(
  `) : y2kJellyChrome ? (
                        <Y2kJellyOnOffToggle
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
                      ) : vaporChrome ? (`,
  `) : y2kJellyChrome ? (
                        <Y2kJellyOnOffToggle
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
                      ) : popComicChrome ? (
                        <PopComicOnOffToggle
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
                      ) : vaporChrome ? (`,
  'toggle-custom',
)

mustReplace(
  `border: vaporChrome
                          ? \`1px solid \${VAPOR.softCyan}\`
                          : y2kJellyChrome
                            ? \`1px solid rgba(255,126,200,0.28)\`
                            : undefined,
                        ...(y2kJellyChrome
                          ? y2kJellySurface(Y2K_JELLY.track, {
                              border: 'rgba(255,126,200,0.28)',
                              radius: 18,
                              extraShadow: 'none',
                            })
                          : {}),`,
  `border: vaporChrome
                          ? \`1px solid \${VAPOR.softCyan}\`
                          : y2kJellyChrome
                            ? \`1px solid rgba(255,126,200,0.28)\`
                            : popComicChrome
                              ? \`\${POP_COMIC.border}px solid \${POP_COMIC.ink}\`
                              : undefined,
                        ...(y2kJellyChrome
                          ? y2kJellySurface(Y2K_JELLY.track, {
                              border: 'rgba(255,126,200,0.28)',
                              radius: 18,
                              extraShadow: 'none',
                            })
                          : popComicChrome
                            ? popComicHardSurface(POP_COMIC.yellow, { radius: POP_COMIC.radius })
                            : {}),`,
  'live-wash',
)

mustReplace(
  `: y2kJellyChrome
                                ? y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.pink })
                                : { color: ink.mute }`,
  `: y2kJellyChrome
                                ? y2kJellyMetaStyle({ fontSize: 11, color: Y2K_JELLY.pink })
                                : popComicChrome
                                  ? popComicMetaStyle({ fontSize: 11, color: POP_COMIC.primary, textTransform: 'uppercase' })
                                  : { color: ink.mute }`,
  'live-label-style',
)

mustReplace(
  "{vaporChrome ? 'LIVE CLOCK' : y2kJellyChrome ? '✦ 当前线上时间' : '当前线上时间'}",
  "{vaporChrome ? 'LIVE CLOCK' : y2kJellyChrome ? '✦ 当前线上时间' : popComicChrome ? 'LIVE CLOCK' : '当前线上时间'}",
  'live-label-text',
)

const colorChains = [
  [
    `: y2kJellyChrome
                                ? Y2K_JELLY.ink
                                : vaporChrome
                                  ? VAPOR.cyan
                                  : ink.soft`,
    `: y2kJellyChrome
                                ? Y2K_JELLY.ink
                                : popComicChrome
                                  ? POP_COMIC.ink
                                  : vaporChrome
                                    ? VAPOR.cyan
                                    : ink.soft`,
    'input-color-cyan',
  ],
  [
    `: y2kJellyChrome
                                ? Y2K_JELLY.white
                                : vaporChrome
                                  ? VAPOR.track
                                  : '#fff'`,
    `: y2kJellyChrome
                                ? Y2K_JELLY.white
                                : popComicChrome
                                  ? POP_COMIC.white
                                  : vaporChrome
                                    ? VAPOR.track
                                    : '#fff'`,
    'input-bg',
  ],
  [
    `: y2kJellyChrome
                                  ? Y2K_JELLY.font
                                  : undefined`,
    `: y2kJellyChrome
                                  ? Y2K_JELLY.font
                                  : popComicChrome
                                    ? POP_COMIC.font
                                    : undefined`,
    'input-font',
  ],
  [
    `: y2kJellyChrome
                                ? y2kJellyMetaStyle({ fontSize: 12, color: Y2K_JELLY.pink })
                                : vaporChrome
                                  ? vaporMetaStyle({ fontSize: 12, color: VAPOR.pink })
                                  : { color: ink.hint }`,
    `: y2kJellyChrome
                                ? y2kJellyMetaStyle({ fontSize: 12, color: Y2K_JELLY.pink })
                                : popComicChrome
                                  ? popComicMetaStyle({ fontSize: 12, color: POP_COMIC.primary })
                                  : vaporChrome
                                    ? vaporMetaStyle({ fontSize: 12, color: VAPOR.pink })
                                    : { color: ink.hint }`,
    'floor-hint',
  ],
  [
    `: y2kJellyChrome
                                    ? y2kJellyMetaStyle({
                                        fontSize: 13,
                                        color: Y2K_JELLY.pink,
                                        ...phoneNumStyle,
                                      })
                                    : { ...phoneNumStyle, color: ink.mute }`,
    `: y2kJellyChrome
                                    ? y2kJellyMetaStyle({
                                        fontSize: 13,
                                        color: Y2K_JELLY.pink,
                                        ...phoneNumStyle,
                                      })
                                    : popComicChrome
                                      ? popComicMetaStyle({
                                          fontSize: 13,
                                          color: POP_COMIC.primary,
                                          ...phoneNumStyle,
                                        })
                                      : { ...phoneNumStyle, color: ink.mute }`,
    'multiplier-label',
  ],
  [
    `: y2kJellyChrome
                                ? Y2K_JELLY.pink
                                : vaporChrome
                                  ? VAPOR.pink
                                  : ink.soft`,
    `: y2kJellyChrome
                                ? Y2K_JELLY.pink
                                : popComicChrome
                                  ? POP_COMIC.primary
                                  : vaporChrome
                                    ? VAPOR.pink
                                    : ink.soft`,
    'accent',
  ],
  [
    `: y2kJellyChrome
                                ? Y2K_JELLY.ink
                                : vaporChrome
                                  ? VAPOR.ink
                                  : ink.soft`,
    `: y2kJellyChrome
                                ? Y2K_JELLY.ink
                                : popComicChrome
                                  ? POP_COMIC.ink
                                  : vaporChrome
                                    ? VAPOR.ink
                                    : ink.soft`,
    'number-color',
  ],
  [
    `: y2kJellyChrome
                                ? \`1px solid rgba(255,126,200,0.22)\`
                                : undefined`,
    `: y2kJellyChrome
                                ? \`1px solid rgba(255,126,200,0.22)\`
                                : popComicChrome
                                  ? \`\${POP_COMIC.border}px solid \${POP_COMIC.ink}\`
                                  : undefined`,
    'preview-border',
  ],
  [
    `: y2kJellyChrome
                      ? Y2K_JELLY.white
                      : vaporChrome
                        ? VAPOR.glass`,
    `: y2kJellyChrome
                      ? Y2K_JELLY.white
                      : popComicChrome
                        ? POP_COMIC.white
                        : vaporChrome
                          ? VAPOR.glass`,
    'footer-bg',
  ],
]

for (const [a, b, label] of colorChains) mustReplace(a, b, label)

mustReplace(
  `) : y2kJellyChrome ? (
                  <>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </Y2kJellySolidButton>
                  </>
                ) : vaporChrome ? (`,
  `) : y2kJellyChrome ? (
                  <>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </Y2kJellySolidButton>
                    <Y2kJellySolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </Y2kJellySolidButton>
                  </>
                ) : popComicChrome ? (
                  <>
                    <PopComicSolidButton
                      disabled={actionsBusy}
                      onClick={() => setAlignChatConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新线上对话时间
                    </PopComicSolidButton>
                    <PopComicSolidButton
                      disabled={actionsBusy}
                      onClick={() => setRestoreConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      对齐到最新剧情时间
                    </PopComicSolidButton>
                    <PopComicSolidButton
                      disabled={actionsBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      className="mb-2.5 w-full"
                    >
                      重置为手机系统时间
                    </PopComicSolidButton>
                    <PopComicSolidButton
                      primary
                      disabled={actionsBusy}
                      onClick={() => void save()}
                      className="w-full"
                    >
                      {saving ? '保存中…' : lockedByStory ? '保存并推进剧情时间' : '保存'}
                    </PopComicSolidButton>
                  </>
                ) : vaporChrome ? (`,
  'footer-buttons',
)

s = s.split("vaporChrome ? 'rounded-[4px]' : 'rounded-full'").join(
  "vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-full'",
)
s = s.split("vaporChrome ? 'rounded-[4px]' : 'rounded-[14px]'").join(
  "vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-[14px]'",
)
s = s.split("vaporChrome ? 'rounded-[4px]' : 'rounded-[18px]'").join(
  "vaporChrome || popComicChrome ? 'rounded-[4px]' : 'rounded-[18px]'",
)

if (crlf) s = s.replace(/\n/g, '\r\n')
fs.writeFileSync(path, s)
console.log('ChatTimeSettingsScreen patched OK')
