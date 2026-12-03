/**
 * Wire LINE/iMessage/Telegram/Talkmaker secondary chrome into settings / time / psyche.
 * Idempotent: skips if already patched.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8')
}
function write(rel, s) {
  fs.writeFileSync(path.join(root, rel), s, 'utf8')
  console.log('patched', rel)
}

function once(haystack, needle, insert, where = 'after') {
  if (haystack.includes(insert.trim().slice(0, 40))) return haystack
  const i = haystack.indexOf(needle)
  if (i < 0) throw new Error(`needle not found: ${needle.slice(0, 80)}`)
  if (where === 'after') {
    return haystack.slice(0, i + needle.length) + insert + haystack.slice(i + needle.length)
  }
  return haystack.slice(0, i) + insert + haystack.slice(i)
}

function replaceOnce(haystack, from, to) {
  if (!haystack.includes(from)) {
    if (haystack.includes(to.trim().slice(0, Math.min(40, to.length)))) return haystack
    throw new Error(`from not found: ${from.slice(0, 100)}`)
  }
  return haystack.replace(from, to)
}

/* -------------------- ChatSettingsScreen -------------------- */
{
  const rel = 'src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx'
  let s = read(rel)
  if (s.includes('messengerSecondaryChrome')) {
    console.log('skip', rel, '(already)')
  } else {
    s = once(
      s,
      `} from '../wechatBubbleQq2008Ui'\n`,
      `\nimport {\n  isMessengerChromeId,\n  messengerCardSurface,\n  messengerHeaderStyle,\n  messengerPageShellStyle,\n  messengerPalette,\n  messengerTabPillStyle,\n  MessengerChevron,\n  MessengerOnOffToggle,\n  MessengerSectionTitle,\n  resolveMessengerChromeId,\n  type MessengerChromeId,\n} from '../messengerSecondaryChrome'\n`,
    )

    s = replaceOnce(
      s,
      `  | 'qq-2008'\nconst SettingsChromeCtx`,
      `  | 'qq-2008'\n  | MessengerChromeId\nconst SettingsChromeCtx`,
    )

    // SettingsListCard — messenger early return before default
    s = replaceOnce(
      s,
      `  if (chrome === 'qq-2008') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: QQ_2008.faceLite,
          fontFamily: QQ_2008.font,
          borderRadius: QQ_2008.radius,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      >
        {children}
      </div>
    )
  }
  return (
    <div
      className="mx-4 mt-2 overflow-hidden rounded-[12px] bg-white"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
    >
      {children}
    </div>`,
      `  if (chrome === 'qq-2008') {
    return (
      <div
        className="mx-3 mt-1 overflow-hidden"
        style={{
          backgroundColor: QQ_2008.faceLite,
          fontFamily: QQ_2008.font,
          borderRadius: QQ_2008.radius,
          ...qq2008RaisedBorder({ borderWidth: 1 }),
        }}
      >
        {children}
      </div>
    )
  }
  if (isMessengerChromeId(chrome)) {
    const pal = messengerPalette(chrome)
    return (
      <div className="mx-3 mt-1 overflow-hidden" style={messengerCardSurface(pal)}>
        {children}
      </div>
    )
  }
  return (
    <div
      className="mx-4 mt-2 overflow-hidden rounded-[12px] bg-white"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
    >
      {children}
    </div>`,
    )

    // SettingsSection title
    s = replaceOnce(
      s,
      `      ) : chrome === 'qq-2008' ? (
        <Qq2008SectionTitle title={title} />
      ) : (
        <p className="mx-6 mt-5 text-[13px] text-[#8e8e8e]">{title}</p>
      )}`,
      `      ) : chrome === 'qq-2008' ? (
        <Qq2008SectionTitle title={title} />
      ) : isMessengerChromeId(chrome) ? (
        <MessengerSectionTitle title={title} pal={messengerPalette(chrome)} />
      ) : (
        <p className="mx-6 mt-5 text-[13px] text-[#8e8e8e]">{title}</p>
      )}`,
    )

    // SettingsSwitch
    s = replaceOnce(
      s,
      `  if (chrome === 'qq-2008') {
    return (
      <Qq2008OnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  return <WxSwitch {...props} />`,
      `  if (chrome === 'qq-2008') {
    return (
      <Qq2008OnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (isMessengerChromeId(chrome)) {
    return (
      <MessengerOnOffToggle
        pal={messengerPalette(chrome)}
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  return <WxSwitch {...props} />`,
    )

    // SettingsTrail
    s = replaceOnce(
      s,
      `  if (chrome === 'qq-2008') return <Qq2008Chevron />
  return <ChevronRight className="size-4 shrink-0 text-[#c7c7cc]" aria-hidden />`,
      `  if (chrome === 'qq-2008') return <Qq2008Chevron />
  if (isMessengerChromeId(chrome)) return <MessengerChevron pal={messengerPalette(chrome)} />
  return <ChevronRight className="size-4 shrink-0 text-[#c7c7cc]" aria-hidden />`,
    )

    // TabBar flags
    s = replaceOnce(
      s,
      `  const qq2008Chrome = chrome === 'qq-2008'
  const themedChrome =
    receiptChrome ||
    pixelChrome ||
    seoulChrome ||
    magazineChrome ||
    otomeChrome ||
    y2kJellyChrome ||
    popComicChrome ||
    dessertMenuChrome ||
    summerPoolChrome ||
    morandiFogChrome ||
    sakuraStoryChrome ||
    pureBlackChrome ||
    discordChrome ||
    vaporChrome ||
    nokiaLcdChrome ||
    winXpChrome ||
    qq2008Chrome`,
      `  const qq2008Chrome = chrome === 'qq-2008'
  const messengerChrome = isMessengerChromeId(chrome) ? chrome : null
  const messengerPal = messengerChrome ? messengerPalette(messengerChrome) : null
  const themedChrome =
    receiptChrome ||
    pixelChrome ||
    seoulChrome ||
    magazineChrome ||
    otomeChrome ||
    y2kJellyChrome ||
    popComicChrome ||
    dessertMenuChrome ||
    summerPoolChrome ||
    morandiFogChrome ||
    sakuraStoryChrome ||
    pureBlackChrome ||
    discordChrome ||
    vaporChrome ||
    nokiaLcdChrome ||
    winXpChrome ||
    qq2008Chrome ||
    !!messengerChrome`,
    )

    // TabBar container style — insert before default shadow
    s = replaceOnce(
      s,
      `                            : qq2008Chrome
                              ? {
                                  backgroundColor: QQ_2008.faceLite,
                                  fontFamily: QQ_2008.font,
                                  borderRadius: QQ_2008.radius,
                                  ...qq2008RaisedBorder({ borderWidth: 1 }),
                                }
                              : { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }`,
      `                            : qq2008Chrome
                              ? {
                                  backgroundColor: QQ_2008.faceLite,
                                  fontFamily: QQ_2008.font,
                                  borderRadius: QQ_2008.radius,
                                  ...qq2008RaisedBorder({ borderWidth: 1 }),
                                }
                              : messengerPal
                                ? messengerCardSurface(messengerPal)
                                : { boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }`,
    )

    // Tab pill style — before default
    s = replaceOnce(
      s,
      `                                    : qq2008Chrome
                                      ? qq2008FontStyle({
                                          fontSize: 12,
                                          fontWeight: on ? 700 : 400,
                                          color: on ? QQ_2008.white : QQ_2008.ink,
                                          background: on ? QQ_2008.accent : QQ_2008.btnFace,
                                          ...(on
                                            ? { border: \`1px solid \${QQ_2008.accent}\` }
                                            : qq2008RaisedBorder({ borderWidth: 1 })),
                                        })
                                      : {
                                          color: on ? '#111111' : '#8e8e8e',
                                          background: on ? '#f2f2f7' : 'transparent',
                                        }`,
      `                                    : qq2008Chrome
                                      ? qq2008FontStyle({
                                          fontSize: 12,
                                          fontWeight: on ? 700 : 400,
                                          color: on ? QQ_2008.white : QQ_2008.ink,
                                          background: on ? QQ_2008.accent : QQ_2008.btnFace,
                                          ...(on
                                            ? { border: \`1px solid \${QQ_2008.accent}\` }
                                            : qq2008RaisedBorder({ borderWidth: 1 })),
                                        })
                                      : messengerPal
                                        ? messengerTabPillStyle(messengerPal, on)
                                        : {
                                          color: on ? '#111111' : '#8e8e8e',
                                          background: on ? '#f2f2f7' : 'transparent',
                                        }`,
    )

    // SettingsRow border / font / color — soft-add messenger via helpers after qq branches
    // Detection after qq2008Chrome
    s = replaceOnce(
      s,
      `  const qq2008Chrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)
  const settingsChrome: SettingsChrome = pixelChrome`,
      `  const qq2008Chrome =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)
  const messengerChromeId =
    !pixelChrome &&
    !receiptChrome &&
    !seoulChrome &&
    !magazineChrome &&
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome
      ? resolveMessengerChromeId(state.wechatTheme)
      : null
  const messengerPal = messengerChromeId ? messengerPalette(messengerChromeId) : null
  const settingsChrome: SettingsChrome = pixelChrome`,
    )

    s = replaceOnce(
      s,
      `                                  : qq2008Chrome
                                    ? 'qq-2008'
                                    : 'default'
  const themedChrome = settingsChrome !== 'default'`,
      `                                  : qq2008Chrome
                                    ? 'qq-2008'
                                    : messengerChromeId
                                      ? messengerChromeId
                                      : 'default'
  const themedChrome = settingsChrome !== 'default'`,
    )

    // Page shell backgroundColor — extend qq branch
    s = replaceOnce(
      s,
      `                    : qq2008Chrome
                      ? QQ_2008.face
                      : otomeChrome ||
                          y2kJellyChrome ||
                          popComicChrome ||
                          dessertMenuChrome ||
                          summerPoolChrome ||
                          morandiFogChrome ||
                          sakuraStoryChrome ||
                          vaporChrome
                        ? undefined
                        : '#ededed',`,
      `                    : qq2008Chrome
                      ? QQ_2008.face
                      : messengerPal
                        ? messengerPal.pageBg
                      : otomeChrome ||
                          y2kJellyChrome ||
                          popComicChrome ||
                          dessertMenuChrome ||
                          summerPoolChrome ||
                          morandiFogChrome ||
                          sakuraStoryChrome ||
                          vaporChrome
                        ? undefined
                        : '#ededed',`,
    )

    // fontFamily page
    s = replaceOnce(
      s,
      `                                : qq2008Chrome
                                  ? QQ_2008.font
                                  : undefined,
        color: pixelChrome`,
      `                                : qq2008Chrome
                                  ? QQ_2008.font
                                  : messengerPal
                                    ? messengerPal.font
                                  : undefined,
        color: pixelChrome`,
    )

    // color page
    s = replaceOnce(
      s,
      `                                : qq2008Chrome
                                  ? QQ_2008.ink
                                  : undefined,
      }}
      data-wx-receipt-settings={receiptChrome ? '1' : undefined}`,
      `                                : qq2008Chrome
                                  ? QQ_2008.ink
                                  : messengerPal
                                    ? messengerPal.ink
                                  : undefined,
        ...(messengerPal ? messengerPageShellStyle(messengerPal) : null),
      }}
      data-wx-receipt-settings={receiptChrome ? '1' : undefined}`,
    )

    // data attr
    s = replaceOnce(
      s,
      `      data-wx-qq-2008-settings={qq2008Chrome ? '1' : undefined}
    >`,
      `      data-wx-qq-2008-settings={qq2008Chrome ? '1' : undefined}
      data-wx-messenger-settings={messengerChromeId ?? undefined}
    >`,
    )

    // header backgroundColor default chain — after qq undefined chain, inject messenger
    s = replaceOnce(
      s,
      `                      : winXpChrome || qq2008Chrome
                        ? undefined
                        : otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                          ? undefined
                          : '#ededed',
          borderBottom: pixelChrome`,
      `                      : winXpChrome || qq2008Chrome
                        ? undefined
                        : messengerPal
                          ? messengerPal.headerBg
                        : otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
                          ? undefined
                          : '#ededed',
          borderBottom: pixelChrome`,
    )

    s = replaceOnce(
      s,
      `                            : qq2008Chrome
                              ? \`1px solid \${QQ_2008.chromeTop}\`
                              : '1px solid #e5e5e5',`,
      `                            : qq2008Chrome
                              ? \`1px solid \${QQ_2008.chromeTop}\`
                              : messengerPal
                                ? \`1px solid \${messengerPal.headerBorder}\`
                              : '1px solid #e5e5e5',`,
    )

    // SettingsRow: soft color/font when messenger — add after win-xp color undefined fallthrough
    // Use a helper at start of SettingsRow style building
    s = replaceOnce(
      s,
      `  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  const discordPal = resolveDiscordPalette(discordNight)
  const [hover, setHover] = useState(false)
  const style: React.CSSProperties = {
    borderBottom: borderBottom
      ? chrome === 'receipt'`,
      `  const chrome = useSettingsChrome()
  const discordNight = useDiscordNight()
  const discordPal = resolveDiscordPalette(discordNight)
  const messengerPalRow = isMessengerChromeId(chrome) ? messengerPalette(chrome) : null
  const [hover, setHover] = useState(false)
  const style: React.CSSProperties = {
    borderBottom: borderBottom
      ? chrome === 'receipt'`,
    )

    s = replaceOnce(
      s,
      `                        : chrome === 'win-xp'
                        ? \`1px solid \${WIN_XP.faceDark}\`
                        : '1px solid #f2f2f7'
      : undefined,
    fontFamily:
      chrome === 'receipt'`,
      `                        : chrome === 'win-xp'
                        ? \`1px solid \${WIN_XP.faceDark}\`
                        : messengerPalRow
                          ? \`1px solid \${messengerPalRow.cardBorder}\`
                        : '1px solid #f2f2f7'
      : undefined,
    fontFamily:
      chrome === 'receipt'`,
    )

    s = replaceOnce(
      s,
      `                      : chrome === 'win-xp'
                        ? WIN_XP.font
                        : undefined,
    color:
      chrome === 'receipt'`,
      `                      : chrome === 'win-xp'
                        ? WIN_XP.font
                        : messengerPalRow
                          ? messengerPalRow.font
                        : undefined,
    color:
      chrome === 'receipt'`,
    )

    s = replaceOnce(
      s,
      `                      : chrome === 'win-xp'
                        ? hover
                          ? WIN_XP.white
                          : WIN_XP.ink
                        : undefined,
    background:`,
      `                      : chrome === 'win-xp'
                        ? hover
                          ? WIN_XP.white
                          : WIN_XP.ink
                        : messengerPalRow
                          ? messengerPalRow.ink
                        : undefined,
    background:`,
    )

    write(rel, s)
  }
}

/* -------------------- ChatTimeSettingsScreen -------------------- */
{
  const rel = 'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
  let s = read(rel)
  if (s.includes('messengerSecondaryChrome')) {
    console.log('skip', rel, '(already)')
  } else {
    s = once(
      s,
      `} from '../wechatBubbleQq2008Ui'\n`,
      `\nimport {\n  isMessengerChromeId,\n  messengerDialogChrome,\n  messengerPalette,\n  MessengerOnOffToggle,\n  resolveMessengerChromeId,\n} from '../messengerSecondaryChrome'\n`,
    )

    // Dialog chrome — insert before default return
    s = replaceOnce(
      s,
      `  if (isVaporPresetActive(theme)) {
    return {
      overlay: 'rgba(13,6,24,0.55)',
      cardBg: VAPOR.page,
      cardBorder: VAPOR.softCyan,
      radius: 8,
      title: VAPOR.cyan,
      body: VAPOR.ink,
      ghostBg: VAPOR.bg,
      ghostBorder: VAPOR.softCyan,
      ghostText: VAPOR.ink,
      primaryBg: VAPOR.cyan,
      primaryText: VAPOR.bg,
    }
  }
  return {
    overlay: 'rgba(0,0,0,0.55)',`,
      `  if (isVaporPresetActive(theme)) {
    return {
      overlay: 'rgba(13,6,24,0.55)',
      cardBg: VAPOR.page,
      cardBorder: VAPOR.softCyan,
      radius: 8,
      title: VAPOR.cyan,
      body: VAPOR.ink,
      ghostBg: VAPOR.bg,
      ghostBorder: VAPOR.softCyan,
      ghostText: VAPOR.ink,
      primaryBg: VAPOR.cyan,
      primaryText: VAPOR.bg,
    }
  }
  {
    const mid = resolveMessengerChromeId(theme)
    if (mid) return messengerDialogChrome(messengerPalette(mid))
  }
  return {
    overlay: 'rgba(0,0,0,0.55)',`,
    )

    // Detection + classicChrome exclusion
    s = replaceOnce(
      s,
      `  const qq2008Chrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)
  /** 无主题预设：全屏实心微信灰白皮，不走半透明底栏浮层 */
  const classicChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome`,
      `  const qq2008Chrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    isQq2008PresetActive(state.wechatTheme)
  const messengerChromeId =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome
      ? resolveMessengerChromeId(state.wechatTheme)
      : null
  const messengerPal = messengerChromeId ? messengerPalette(messengerChromeId) : null
  /** 无主题预设：全屏实心微信灰白皮，不走半透明底栏浮层 */
  const classicChrome =
    !otomeChrome &&
    !y2kJellyChrome &&
    !popComicChrome &&
    !dessertMenuChrome &&
    !summerPoolChrome &&
    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    !discordChrome &&
    !vaporChrome &&
    !nokiaLcdChrome &&
    !winXpChrome &&
    !qq2008Chrome &&
    !messengerChromeId`,
    )

    // data attr
    s = replaceOnce(
      s,
      `            data-wx-qq-2008-time={qq2008Chrome ? '1' : undefined}
            drag={false}`,
      `            data-wx-qq-2008-time={qq2008Chrome ? '1' : undefined}
            data-wx-messenger-time={messengerChromeId ?? undefined}
            drag={false}`,
    )

    // Overlay color for messenger
    s = replaceOnce(
      s,
      `                        : qq2008Chrome
                          ? 'rgba(30,70,110,0.5)'
                          : 'rgba(0,0,0,0.55)',`,
      `                        : qq2008Chrome
                          ? 'rgba(30,70,110,0.5)'
                          : messengerPal
                            ? messengerDialogChrome(messengerPal).overlay
                          : 'rgba(0,0,0,0.55)',`,
    )

    // Sheet bg/color — find sheetBackground / style block. Inject messenger into bgColor chain.
    // Look for common pattern with qq2008Chrome face
    if (s.includes('qq2008Chrome\n                          ? QQ_2008.face') || s.includes('qq2008Chrome ? QQ_2008.face')) {
      // try several patterns
    }
    // Background color in sheet style — search for QQ_2008.face near time sheet
    const bgNeedle = `: qq2008Chrome
                          ? QQ_2008.face`
    if (s.includes(bgNeedle)) {
      s = replaceOnce(
        s,
        bgNeedle,
        `: qq2008Chrome
                          ? QQ_2008.face
                          : messengerPal
                            ? messengerPal.pageBg`,
      )
    } else {
      // alternate indentation
      const alt = `qq2008Chrome\n                        ? QQ_2008.face`
      if (s.includes(`? QQ_2008.face`)) {
        // find first occurrence after classicChrome sheet
        const idx = s.indexOf('data-wx-qq-2008-time')
        const before = s.lastIndexOf('QQ_2008.face', idx)
        if (before > 0) {
          // replace that specific occurrence carefully via slice
          const start = s.lastIndexOf('qq2008Chrome', before)
          // simpler: global replace unique longer context around sheetBorder
        }
      }
      console.warn('time sheet QQ_2008.face pattern not exact; will patch via regex')
      s = s.replace(
        /(qq2008Chrome\s*\n\s*\? QQ_2008\.face)/,
        `$1\n                          : messengerPal\n                            ? messengerPal.pageBg`,
      )
    }

    // Toggle: find Qq2008OnOffToggle usages in time settings and add messenger branch where chrome toggles are chosen
    // Soft: if there's a chain ending in WxSwitch or default for toggles
    // Many time toggles use theme-specific OnOff — search pattern
    s = s.replace(
      /(\)\s*:\s*qq2008Chrome\s*\?\s*\(\s*<Qq2008OnOffToggle[\s\S]*?\/>\s*\)\s*:\s*\()/g,
      (m) => {
        if (m.includes('MessengerOnOffToggle')) return m
        return m.replace(
          /:\s*\($/,
          `: messengerPal ? (
                        <MessengerOnOffToggle
                          pal={messengerPal}
                          on={$ON$}
                          onToggle={$TOGGLE$}
                          disabled={false}
                        />
                      ) : (`.replace('$ON$', 'FIXME').replace('$TOGGLE$', 'FIXME'),
        )
      },
    )
    // That FIXMEs approach is too fragile — revert if we introduced FIXMEs
    if (s.includes('FIXME')) {
      console.warn('reverting fragile toggle patch')
      s = s.replace(/: messengerPal \? \(\s*<MessengerOnOffToggle[\s\S]*?\) : \(/g, ': (')
    }

    write(rel, s)
  }
}

/* -------------------- CharacterPsycheRadarSheet -------------------- */
{
  const rel = 'src/phone/apps/wechat/characterPsyche/CharacterPsycheRadarSheet.tsx'
  let s = read(rel)
  if (s.includes('messengerSecondaryChrome')) {
    console.log('skip', rel, '(already)')
  } else {
    s = once(
      s,
      `} from '../wechatBubbleQq2008Ui'\n`,
      `\nimport {\n  messengerPalette,\n  resolveMessengerChromeId,\n} from '../messengerSecondaryChrome'\n`,
    )

    s = replaceOnce(
      s,
      `  const qq2008 =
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
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    !vapor &&
    !nokia &&
    !winXp &&
    isQq2008PresetActive(customState.wechatTheme)`,
      `  const qq2008 =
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
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    !vapor &&
    !nokia &&
    !winXp &&
    isQq2008PresetActive(customState.wechatTheme)
  const messengerChromeId =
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
    !sakuraStory &&
    !pureBlack &&
    !discord &&
    !vapor &&
    !nokia &&
    !winXp &&
    !qq2008
      ? resolveMessengerChromeId(customState.wechatTheme)
      : null
  const messengerPal = messengerChromeId ? messengerPalette(messengerChromeId) : null`,
    )

    s = replaceOnce(
      s,
      `          data-wx-qq-2008-psyche={qq2008 ? '1' : undefined}
        >`,
      `          data-wx-qq-2008-psyche={qq2008 ? '1' : undefined}
          data-wx-messenger-psyche={messengerChromeId ?? undefined}
        >`,
    )

    // Sheet className — messenger uses rounded like default-themed
    s = replaceOnce(
      s,
      `                : winXp || qq2008
                  ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[3px]'
                  : seoul || magazine || otome || y2kJelly || summerPool || morandiFog || sakuraStory`,
      `                : winXp || qq2008
                  ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[3px]'
                  : messengerPal
                    ? 'relative mx-auto flex h-[78vh] max-h-[78vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[16px]'
                  : seoul || magazine || otome || y2kJelly || summerPool || morandiFog || sakuraStory`,
    )

    // Sheet style — after qq2008 style block, before seoul
    s = replaceOnce(
      s,
      `                      : qq2008
                        ? {
                            backgroundColor: QQ_2008.face,
                            fontFamily: QQ_2008.font,
                            color: QQ_2008.ink,
                            borderTop: \`1px solid \${QQ_2008.btnHi}\`,
                            ...qq2008RaisedBorder({ borderWidth: 0 }),
                          }
                        : seoul`,
      `                      : qq2008
                        ? {
                            backgroundColor: QQ_2008.face,
                            fontFamily: QQ_2008.font,
                            color: QQ_2008.ink,
                            borderTop: \`1px solid \${QQ_2008.btnHi}\`,
                            ...qq2008RaisedBorder({ borderWidth: 0 }),
                          }
                        : messengerPal
                          ? {
                              backgroundColor: messengerPal.pageBg,
                              fontFamily: messengerPal.font,
                              color: messengerPal.ink,
                              borderTop: \`1px solid \${messengerPal.headerBorder}\`,
                              boxShadow: '0 -10px 36px rgba(0,0,0,0.12)',
                            }
                        : seoul`,
    )

    write(rel, s)
  }
}

/* -------------------- Fix messenger pay skins -------------------- */
{
  const rel = 'src/phone/apps/wechat/resolveDecorativeChatSkinVars.ts'
  let s = read(rel)
  const talkmakerOld = `  if (style === 'talkmaker') {
    return buildPaySkinOverrides({
      pageBg: '#FFF5F7',
      headerBg: '#FFFFFF',
      headerBorder: '#F3D6DE',
      headerText: '#4A3038',
      cardBg: '#FFFFFF',
      cardBorder: '#F3D6DE',
      ink: '#4A3038',
      muted: '#B08996',
      accent: '#FF8FAB',
      ctaBg: '#FF8FAB',
      ctaText: '#FFFFFF',
      locale: 'zh',
    })
  }`
  const talkmakerNew = `  if (style === 'talkmaker') {
    return buildPaySkinOverrides({
      pageBg: '#BACEE0',
      headerBg: '#FFFFFF',
      headerBorder: 'rgba(0,0,0,0.08)',
      headerText: '#191919',
      cardBg: '#FFFFFF',
      cardBorder: 'rgba(0,0,0,0.06)',
      ink: '#191919',
      muted: '#8E8E8E',
      accent: '#FEE500',
      ctaBg: '#FEE500',
      ctaText: '#191919',
      locale: 'zh',
    })
  }`
  if (s.includes(talkmakerOld)) {
    s = s.replace(talkmakerOld, talkmakerNew)
  }
  const tgOld = `  if (style === 'telegram') {
    return buildPaySkinOverrides({
      pageBg: '#0E1621',
      headerBg: '#17212B',
      headerBorder: 'rgba(255,255,255,0.06)',
      headerText: '#F5F5F5',
      cardBg: '#182533',
      cardBorder: 'rgba(255,255,255,0.08)',
      ink: '#F5F5F5',
      muted: '#8B9AA8',
      accent: '#2AABEE',
      ctaBg: '#2AABEE',
      ctaText: '#FFFFFF',
      locale: 'en',
    })
  }`
  const tgNew = `  if (style === 'telegram') {
    return buildPaySkinOverrides({
      pageBg: '#8CAABF',
      headerBg: '#517591',
      headerBorder: 'rgba(0,0,0,0.12)',
      headerText: '#FFFFFF',
      cardBg: '#FFFFFF',
      cardBorder: 'rgba(0,0,0,0.06)',
      ink: '#1C2733',
      muted: '#6D7F8F',
      accent: '#3390EC',
      ctaBg: '#3390EC',
      ctaText: '#FFFFFF',
      locale: 'en',
    })
  }`
  if (s.includes(tgOld)) {
    s = s.replace(tgOld, tgNew)
  }
  write(rel, s)
}

console.log('done')
