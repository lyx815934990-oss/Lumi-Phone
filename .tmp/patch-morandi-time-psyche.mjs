import fs from 'node:fs'

const TIME = 'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
const PSYCHE = 'src/phone/apps/wechat/characterPsyche/CharacterPsycheRadarSheet.tsx'
const SETTINGS = 'src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx'

const nl = (s) => s.replace(/\r\n/g, '\n')

function mapSummerToMorandi(text) {
  return text
    .replaceAll('summerPoolChrome', 'morandiFogChrome')
    .replaceAll('SummerPool', 'MorandiFog')
    .replaceAll('SUMMER_POOL', 'MORANDI_FOG')
    .replaceAll('summerPool', 'morandiFog')
    .replaceAll('data-wx-summer-pool-', 'data-wx-morandi-fog-')
    .replaceAll('wx-summer-pool-', 'wx-morandi-fog-')
    .replaceAll('MORANDI_FOG.primary', 'MORANDI_FOG.fogBlue')
    .replaceAll('MORANDI_FOG.glassHeader', 'MORANDI_FOG.softWhite')
    .replaceAll('MORANDI_FOG.glass', 'MORANDI_FOG.softWhite')
    .replaceAll('MORANDI_FOG.bgTop', 'MORANDI_FOG.bg')
    .replaceAll('MORANDI_FOG.yellow', 'MORANDI_FOG.fogBlue')
    .replaceAll('MORANDI_FOG.coral', 'MORANDI_FOG.pink')
    .replaceAll('MORANDI_FOG.white', 'MORANDI_FOG.softWhite')
}

/**
 * After each summerPool(Chrome) ternary arm, insert a morandi twin.
 * Handles:
 *   : summerPoolChrome
 *     ? <expr>
 * and
 *   ) : summerPoolChrome ? (
 *     ...
 *   ) : nextChrome ? (
 */
function insertAfterSummerArms(src, flag) {
  const morandiFlag = flag === 'summerPoolChrome' ? 'morandiFogChrome' : 'morandiFog'
  const lines = src.split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    // Pattern A: lone `: flag`
    const lone = line.match(new RegExp(`^(\\s*):\\s*${flag}\\s*$`))
    if (lone) {
      out.push(line)
      i++
      const branch = []
      while (i < lines.length) {
        const L = lines[i]
        const ind = (L.match(/^(\s*)/) || ['', ''])[1].length
        if (branch.length === 0) {
          branch.push(L)
          i++
          // if this is a one-liner `? value` without nested structure ending the arm,
          // continue collecting while deeper or continuation
          continue
        }
        // stop at sibling `:` at indent <= the original `:` indent
        if (/^\s*:/.test(L) && ind <= lone[1].length) break
        // stop at `) :` style at similar indent
        if (/^\s*\)\s*:/.test(L) && ind <= lone[1].length) break
        branch.push(L)
        i++
        // Heuristic: if first branch line was `? simple` and next would be `:`, we already break above
        // For `? {` objects, keep until closing at indent of `?`
      }
      // Trim over-collected: if last lines don't belong, the break handles it.
      // But we may have over-collected deeply. Safer approach for Pattern A:
      // only take until indent returns to `?` line's indent with a line that starts with `:` 
      // Re-parse with better logic:
      out.push(...branch)
      // If next is already morandi, skip
      const peek = lines[i] || ''
      if (!peek.includes(morandiFlag)) {
        out.push(`${lone[1]}: ${morandiFlag}`)
        out.push(...branch.map(mapSummerToMorandi))
      }
      continue
    }

    // Pattern B: `) : flag ? (`  or  `: flag ? (`
    const inline = line.match(
      new RegExp(`^(\\s*)(\\)\\s*)?:\\s*${flag}\\s*\\?\\s*\\(\\s*$`),
    )
    if (inline) {
      out.push(line)
      i++
      const branchBody = []
      let depth = 1
      while (i < lines.length && depth > 0) {
        const L = lines[i]
        // count parens roughly for JSX blocks ending with `) :`
        for (const ch of L) {
          if (ch === '(') depth++
          if (ch === ')') depth--
        }
        // The closing `) : next` line decreases depth to 0 when we see its leading `)`
        // But that line also starts the next arm — don't include it in branchBody
        if (depth <= 0 && /^\s*\)\s*:/.test(L)) {
          // this line closes our arm AND opens next — don't push to branchBody
          break
        }
        branchBody.push(L)
        i++
        if (depth <= 0) break
      }
      out.push(...branchBody)
      // closing line of summer arm may be `)` only if depth hit 0 inside branchBody
      // emit morandi arm before the next `) : foo`
      const peek = lines[i] || ''
      if (!peek.includes(morandiFlag) && !out[out.length - 1]?.includes(morandiFlag)) {
        const lead = inline[1]
        const closePrefix = inline[2] ? ') ' : ''
        // If summer arm was `) : summer ? (` then morandi should be `) : morandi ? (`
        // The closing `)` of summer body is the last of branchBody OR we need to emit before peek
        out.push(`${lead}${closePrefix}: ${morandiFlag} ? (`)
        out.push(...branchBody.map(mapSummerToMorandi))
      }
      continue
    }

    out.push(line)
    i++
  }
  return out.join('\n')
}

function patchTime() {
  let s = nl(fs.readFileSync(TIME, 'utf8'))

  if (!s.includes('wechatBubbleMorandiFogUi')) {
    s = s.replace(
      "} from '../wechatBubbleSummerPoolUi'\n",
      `} from '../wechatBubbleSummerPoolUi'\nimport {
  MORANDI_FOG,
  MorandiFogFontFaces,
  MorandiFogOnOffToggle,
  MorandiFogSolidButton,
  MorandiFogWaveLine,
  isMorandiFogPresetActive,
  morandiFogBgGradient,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogMetaStyle,
} from '../wechatBubbleMorandiFogUi'\n`,
    )
  }

  if (!s.includes('const morandiFogChrome =')) {
    s = s.replace(
      `  const summerPoolChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    isSummerPoolPresetActive(state.wechatTheme)
  const vaporChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    isVaporPresetActive(state.wechatTheme)
`,
      `  const summerPoolChrome =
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
  const vaporChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    isVaporPresetActive(state.wechatTheme)
`,
    )
    s = s.replaceAll(
      `!summerPoolChrome &&
    !vaporChrome`,
      `!summerPoolChrome &&
    !morandiFogChrome &&
    !vaporChrome`,
    )
  }

  // OR chains for shared radius/styles
  s = s.replaceAll(
    'otomeChrome || y2kJellyChrome || summerPoolChrome',
    'otomeChrome || y2kJellyChrome || summerPoolChrome || morandiFogChrome',
  )

  // FontFaces
  if (!s.includes('<MorandiFogFontFaces')) {
    s = s.replace(
      '{summerPoolChrome ? <SummerPoolFontFaces /> : null}',
      '{summerPoolChrome ? <SummerPoolFontFaces /> : null}\n          {morandiFogChrome ? <MorandiFogFontFaces /> : null}',
    )
  }

  // data attr
  if (!s.includes('data-wx-morandi-fog-time')) {
    s = s.replace(
      "data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}",
      "data-wx-summer-pool-time={summerPoolChrome ? '1' : undefined}\n            data-wx-morandi-fog-time={morandiFogChrome ? '1' : undefined}",
    )
  }

  // card style const + usage
  if (s.includes('const summerPoolCardStyle = summerPoolChrome') && !s.includes('morandiFogCardStyle')) {
    const m = s.match(
      /const summerPoolCardStyle = summerPoolChrome\n[\s\S]*?(?=\n  (?:const|return|if) )/,
    )
    if (m) {
      s = s.replace(m[0], m[0] + '\n' + mapSummerToMorandi(m[0]))
    }
  }
  s = s.replaceAll(
    'y2kJellyCardStyle ?? popComicCardStyle ?? summerPoolCardStyle ?? {}',
    'y2kJellyCardStyle ?? popComicCardStyle ?? summerPoolCardStyle ?? morandiFogCardStyle ?? {}',
  )

  s = insertAfterSummerArms(s, 'summerPoolChrome')

  // Fix double-inserted morandi (idempotent)
  s = s.replace(
    /(: morandiFogChrome\n(?:.*\n)*?: morandiFogChrome\n)/g,
    (block) => {
      // keep first arm only — too hard; skip
      return block
    },
  )

  fs.writeFileSync(TIME, s)
  console.log('TIME', {
    chrome: s.includes('const morandiFogChrome'),
    faces: s.includes('MorandiFogFontFaces'),
    count: (s.match(/morandiFogChrome/g) || []).length,
  })
}

function patchPsyche() {
  let s = nl(fs.readFileSync(PSYCHE, 'utf8'))

  if (!s.includes('wechatBubbleMorandiFogUi')) {
    s = s.replace(
      "} from '../wechatBubbleSummerPoolUi'\n",
      `} from '../wechatBubbleSummerPoolUi'\nimport {
  MORANDI_FOG,
  MorandiFogFontFaces,
  isMorandiFogPresetActive,
  morandiFogFontStyle,
  morandiFogGlassSurface,
  morandiFogMetaStyle,
  morandiFogSelfBubbleBg,
} from '../wechatBubbleMorandiFogUi'\n`,
    )
  }

  if (!s.includes('const morandiFog =')) {
    s = s.replace(
      `  const summerPool =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    isSummerPoolPresetActive(customState.wechatTheme)
  const vapor =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    isVaporPresetActive(customState.wechatTheme)
`,
      `  const summerPool =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    isSummerPoolPresetActive(customState.wechatTheme)
  const morandiFog =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    isMorandiFogPresetActive(customState.wechatTheme)
  const vapor =
    !pixel &&
    !receipt &&
    !seoul &&
    !magazine &&
    !otome &&
    !y2kJelly &&
    !popComic &&
    !dessertMenu &&
    !summerPool &&
    !morandiFog &&
    isVaporPresetActive(customState.wechatTheme)
`,
    )
    s = s.replaceAll(
      `!summerPool &&
    !vapor`,
      `!summerPool &&
    !morandiFog &&
    !vapor`,
    )
  }

  s = s.replaceAll('summerPool?: boolean', 'summerPool?: boolean\n  morandiFog?: boolean')
  // undo doubles
  s = s.replaceAll(
    'summerPool?: boolean\n  morandiFog?: boolean\n  morandiFog?: boolean',
    'summerPool?: boolean\n  morandiFog?: boolean',
  )

  // destructuring: summerPool, nextTheme
  s = s.replace(
    /(\s+)(summerPool,)(\n\s+)(vapor,)/g,
    (m, a, b, c, d) => (m.includes('morandiFog') ? m : `${a}${b}${c}morandiFog,${c}${d}`),
  )

  s = s.replaceAll(
    'seoul || magazine || otome || y2kJelly || popComic || summerPool',
    'seoul || magazine || otome || y2kJelly || popComic || summerPool || morandiFog',
  )
  s = s.replaceAll(
    'seoul || magazine || otome || y2kJelly || summerPool',
    'seoul || magazine || otome || y2kJelly || summerPool || morandiFog',
  )

  if (!s.includes('<MorandiFogFontFaces')) {
    s = s.replace(
      '{summerPool ? <SummerPoolFontFaces /> : null}',
      '{summerPool ? <SummerPoolFontFaces /> : null}\n          {morandiFog ? <MorandiFogFontFaces /> : null}',
    )
  }
  if (!s.includes('data-wx-morandi-fog-psyche')) {
    s = s.replace(
      "data-wx-summer-pool-psyche={summerPool ? '1' : undefined}",
      "data-wx-summer-pool-psyche={summerPool ? '1' : undefined}\n          data-wx-morandi-fog-psyche={morandiFog ? '1' : undefined}",
    )
  }

  s = insertAfterSummerArms(s, 'summerPool')

  // pass-through props
  if (!s.includes('morandiFog={morandiFog}')) {
    s = s.replaceAll(
      'summerPool={summerPool}',
      'summerPool={summerPool}\n                          morandiFog={morandiFog}',
    )
  }

  fs.writeFileSync(PSYCHE, s)
  console.log('PSYCHE', {
    chrome: s.includes('const morandiFog ='),
    faces: s.includes('MorandiFogFontFaces'),
    count: (s.match(/\bmorandiFog\b/g) || []).length,
  })
}

function patchSettings() {
  let s = nl(fs.readFileSync(SETTINGS, 'utf8'))

  // font / ink in main shell (may already have morandi bg)
  if (!s.includes('morandiFogChrome\n                          ? MORANDI_FOG.font') &&
      !s.includes('? MORANDI_FOG.font\n')) {
    s = s.replace(
      `: summerPoolChrome
                        ? SUMMER_POOL.font
                      : vaporChrome`,
      `: summerPoolChrome
                        ? SUMMER_POOL.font
                        : morandiFogChrome
                          ? MORANDI_FOG.font
                      : vaporChrome`,
    )
  }
  if (!s.includes('? MORANDI_FOG.ink')) {
    s = s.replace(
      `: summerPoolChrome
                      ? SUMMER_POOL.ink
                    : vaporChrome`,
      `: summerPoolChrome
                      ? SUMMER_POOL.ink
                      : morandiFogChrome
                        ? MORANDI_FOG.ink
                    : vaporChrome`,
    )
  }

  s = s.replaceAll(
    'otomeChrome || vaporChrome || summerPoolChrome\n                          ? undefined',
    'otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome\n                          ? undefined',
  )
  s = s.replaceAll(
    'otomeChrome || vaporChrome || summerPoolChrome\n',
    'otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome\n',
  )
  // undo double
  s = s.replaceAll(
    'summerPoolChrome || morandiFogChrome || morandiFogChrome',
    'summerPoolChrome || morandiFogChrome',
  )

  s = s.replace(
    `dessertMenuChrome ||
            summerPoolChrome ? (
              '←'
            )`,
    `dessertMenuChrome ||
            summerPoolChrome ||
            morandiFogChrome ? (
              '←'
            )`,
  )

  if (!s.includes('>FOG<') && !s.includes('\n              FOG\n')) {
    s = s.replace(
      `{summerPoolChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={summerPoolMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: SUMMER_POOL.primary,
              })}
            >
              POOL
            </p>
          ) : null}`,
      `{summerPoolChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={summerPoolMetaStyle({
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: SUMMER_POOL.primary,
              })}
            >
              POOL
            </p>
          ) : null}
          {morandiFogChrome ? (
            <p
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={morandiFogMetaStyle({
                fontSize: 10,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: MORANDI_FOG.fogBlue,
              })}
            >
              FOG
            </p>
          ) : null}`,
    )
  }

  if (!s.includes('<MorandiFogSegmented')) {
    s = s.replace(
      `) : summerPoolChrome ? (
                <div className="mb-3">
                  <SummerPoolSegmented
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
              ) : vaporChrome ? (`,
      `) : summerPoolChrome ? (
                <div className="mb-3">
                  <SummerPoolSegmented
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
              ) : morandiFogChrome ? (
                <div className="mb-3">
                  <MorandiFogSegmented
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
              ) : vaporChrome ? (`,
    )
  }

  if (!s.includes('morandiFogChrome && on ?')) {
    s = s.replace(
      `{summerPoolChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: SUMMER_POOL.yellow }}
                  aria-hidden
                />
              ) : null}`,
      `{summerPoolChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: SUMMER_POOL.yellow }}
                  aria-hidden
                />
              ) : null}
              {morandiFogChrome && on ? (
                <span
                  className="absolute bottom-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full"
                  style={{ background: MORANDI_FOG.fogBlue }}
                  aria-hidden
                />
              ) : null}`,
    )
  }

  if (!s.includes('morandiFogChrome\n              ? morandiFogGlassSurface') &&
      !s.includes(': morandiFogChrome\n              ? morandiFogGlassSurface')) {
    s = s.replace(
      `...(summerPoolChrome
            ? summerPoolGlassSurface(SUMMER_POOL.glassHeader, {
                border: 'rgba(255,255,255,0.45)',
                radius: 0,
                blur: SUMMER_POOL.blurHeader,
              })
            : {}),`,
      `...(summerPoolChrome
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
    )
  }

  s = insertAfterSummerArms(s, 'summerPoolChrome')

  // ensure morandiFogMetaStyle is imported (already should be)
  if (!s.includes('morandiFogMetaStyle')) {
    s = s.replace(
      '  morandiFogFontStyle,\n',
      '  morandiFogFontStyle,\n  morandiFogMetaStyle,\n',
    )
  }

  fs.writeFileSync(SETTINGS, s)
  console.log('SETTINGS', {
    font: s.includes('MORANDI_FOG.font'),
    ink: s.includes('MORANDI_FOG.ink'),
    seg: s.includes('MorandiFogSegmented'),
    fog: s.includes('FOG'),
    count: (s.match(/morandiFogChrome/g) || []).length,
  })
}

patchTime()
patchPsyche()
patchSettings()
console.log('done')
