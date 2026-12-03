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
function insertBefore(ctx, marker, insert, name) {
  marker = marker.replace(/\r\n/g, '\n')
  insert = insert.replace(/\r\n/g, '\n')
  const idx = ctx.s.indexOf(marker)
  if (idx < 0) {
    console.error('MARKER', ctx.file, name)
    console.error(marker.slice(0, 180))
    process.exit(1)
  }
  ctx.s = ctx.s.slice(0, idx) + insert + ctx.s.slice(idx)
  console.log('ok insert', name)
}
function ensureOnce(ctx, needle, fn) {
  if (ctx.s.includes(needle)) {
    console.log('skip', needle.slice(0, 50))
    return
  }
  fn()
}

/** ---------- CommitOnReleaseRangeInput ---------- */
{
  const ctx = load('src/phone/apps/wechat/chatSettings/CommitOnReleaseRangeInput.tsx')
  mustReplace(
    ctx,
    `import { SAKURA_STORY, SakuraStoryRangeTrack } from '../wechatBubbleSakuraStoryUi'`,
    `import { SAKURA_STORY, SakuraStoryRangeTrack } from '../wechatBubbleSakuraStoryUi'
import { PURE_BLACK, PureBlackRangeTrack } from '../wechatBubblePureBlackUi'`,
    'range-import',
  )
  mustReplace(
    ctx,
    `| 'sakura-story' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008'
}`,
    `| 'sakura-story' | 'pure-black' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008'
}`,
    'range-union',
  )
  ensureOnce(ctx, "variant === 'pure-black'", () => {
    insertBefore(
      ctx,
      `\n  if (variant === 'sakura-story') {`,
      `
  if (variant === 'pure-black') {
    return (
      <div className={\`relative h-5 w-full \${className ?? ''}\`}>
        <PureBlackRangeTrack value={draft} min={min} max={max} dragging={draggingUi} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={draft}
          aria-label={ariaLabel}
          className="absolute inset-0 m-0 w-full cursor-pointer appearance-none bg-transparent outline-none [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-transparent [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent"
          style={{ accentColor: PURE_BLACK.white } as CSSProperties}
          {...rangeHandlers}
        />
        <style>{\`
          input[type=range]::-webkit-slider-runnable-track {
            height: 2px;
            background: transparent;
          }
          input[type=range]::-moz-range-track {
            height: 2px;
            background: transparent;
          }
        \`}</style>
      </div>
    )
  }
`,
      'range-branch',
    )
  })
  save(ctx)
}

/** ---------- ChatSettingsScreen ---------- */
{
  const ctx = load('src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx')
  mustReplace(
    ctx,
    `} from '../wechatBubbleSakuraStoryUi'`,
    `} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackChevron,
  PureBlackFontFaces,
  PureBlackOnOffToggle,
  PureBlackRoomBackdrop,
  PureBlackSectionTitle,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'`,
    'settings-import',
  )
  mustReplace(
    ctx,
    `| 'sakura-story'
  | 'vapor'
  | 'nokia-lcd'
  | 'win-xp'
  | 'qq-2008'
const SettingsChromeCtx`,
    `| 'sakura-story'
  | 'pure-black'
  | 'vapor'
  | 'nokia-lcd'
  | 'win-xp'
  | 'qq-2008'
const SettingsChromeCtx`,
    'settings-chrome-type',
  )
  mustReplace(
    ctx,
    `): 'default' | 'magazine' | 'pixel' | 'receipt' | 'seoul' | 'otome' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008' {`,
    `): 'default' | 'magazine' | 'pixel' | 'receipt' | 'seoul' | 'otome' | 'y2k-jelly' | 'pop-comic' | 'dessert-menu' | 'summer-pool' | 'morandi-fog' | 'sakura-story' | 'pure-black' | 'vapor' | 'nokia-lcd' | 'win-xp' | 'qq-2008' {`,
    'settings-range-ret',
  )
  mustReplace(
    ctx,
    `  if (chrome === 'sakura-story') return 'sakura-story'
  if (chrome === 'vapor') return 'vapor'`,
    `  if (chrome === 'sakura-story') return 'sakura-story'
  if (chrome === 'pure-black') return 'pure-black'
  if (chrome === 'vapor') return 'vapor'`,
    'settings-range-map',
  )

  ensureOnce(ctx, "chrome === 'pure-black'", () => {
    insertBefore(
      ctx,
      `\n  if (chrome === 'sakura-story') {
    return (
      <div
        className="mx-4 mt-1 overflow-hidden"
        style={{
          ...sakuraStorySurface(SAKURA_STORY.white, {`,
      `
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
`,
      'settings-listcard',
    )
  })

  // section title
  mustReplace(
    ctx,
    `) : chrome === 'sakura-story' ? (
        <SakuraStorySectionTitle title={title} />
      ) : chrome === 'summer-pool' ? (`,
    `) : chrome === 'sakura-story' ? (
        <SakuraStorySectionTitle title={title} />
      ) : chrome === 'pure-black' ? (
        <PureBlackSectionTitle title={title} />
      ) : chrome === 'summer-pool' ? (`,
    'settings-section-title',
  )

  // toggle
  mustReplace(
    ctx,
    `  if (chrome === 'sakura-story') {
    return (
      <SakuraStoryOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'summer-pool') {`,
    `  if (chrome === 'sakura-story') {
    return (
      <SakuraStoryOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'pure-black') {
    return (
      <PureBlackOnOffToggle
        on={props.on}
        onToggle={props.onToggle}
        disabled={props.disabled || props.pending}
        aria-label={props['aria-label']}
      />
    )
  }
  if (chrome === 'summer-pool') {`,
    'settings-toggle',
  )

  mustReplace(
    ctx,
    `  if (chrome === 'sakura-story') return <SakuraStoryChevron />
  if (chrome === 'summer-pool') return <SummerPoolChevron />`,
    `  if (chrome === 'sakura-story') return <SakuraStoryChevron />
  if (chrome === 'pure-black') return <PureBlackChevron />
  if (chrome === 'summer-pool') return <SummerPoolChevron />`,
    'settings-trail',
  )

  // chrome detection
  mustReplace(
    ctx,
    `  const sakuraStoryChrome =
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
    isSakuraStoryPresetActive(state.wechatTheme)
  const vaporChrome =`,
    `  const sakuraStoryChrome =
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
    isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlackChrome =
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
    isPureBlackPresetActive(state.wechatTheme)
  const vaporChrome =`,
    'settings-detect',
  )

  // vapor chain exclude pureBlack
  mustReplace(
    ctx,
    `    !morandiFogChrome &&
    !sakuraStoryChrome &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcdChrome =`,
    `    !morandiFogChrome &&
    !sakuraStoryChrome &&
    !pureBlackChrome &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcdChrome =`,
    'settings-vapor-exclude',
  )

  // also exclude from nokia/win/qq chains that list sakuraStoryChrome
  ctx.s = ctx.s.replaceAll(
    `!sakuraStoryChrome &&\n    !vaporChrome &&`,
    `!sakuraStoryChrome &&\n    !pureBlackChrome &&\n    !vaporChrome &&`,
  )
  console.log('ok settings-later-excludes')

  mustReplace(
    ctx,
    `                      : sakuraStoryChrome
                        ? 'sakura-story'
                        : vaporChrome
                          ? 'vapor'`,
    `                      : sakuraStoryChrome
                        ? 'sakura-story'
                        : pureBlackChrome
                          ? 'pure-black'
                        : vaporChrome
                          ? 'vapor'`,
    'settings-chrome-assign',
  )

  // color + data attrs + backdrop
  mustReplace(
    ctx,
    `                          : sakuraStoryChrome
                            ? SAKURA_STORY.ink
                          : vaporChrome
                            ? VAPOR.ink`,
    `                          : sakuraStoryChrome
                            ? SAKURA_STORY.ink
                          : pureBlackChrome
                            ? PURE_BLACK.ink
                          : vaporChrome
                            ? VAPOR.ink`,
    'settings-ink',
  )
  mustReplace(
    ctx,
    `      data-wx-sakura-story-settings={sakuraStoryChrome ? '1' : undefined}
      data-wx-vapor-settings={vaporChrome ? '1' : undefined}`,
    `      data-wx-sakura-story-settings={sakuraStoryChrome ? '1' : undefined}
      data-wx-pure-black-settings={pureBlackChrome ? '1' : undefined}
      data-wx-vapor-settings={vaporChrome ? '1' : undefined}`,
    'settings-data-attr',
  )
  mustReplace(
    ctx,
    `      {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
      <header`,
    `      {sakuraStoryChrome ? <SakuraStoryRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackRoomBackdrop /> : null}
      {pureBlackChrome ? <PureBlackFontFaces /> : null}
      <header`,
    'settings-backdrop',
  )
  mustReplace(
    ctx,
    `otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome
              ? 'transparent'`,
    `otomeChrome || vaporChrome || summerPoolChrome || morandiFogChrome || sakuraStoryChrome || pureBlackChrome
              ? 'transparent'`,
    'settings-header-bg',
  )

  save(ctx)
}

/** ---------- ChatEmojiPickerPanel ---------- */
{
  const ctx = load('src/phone/apps/wechat/stickers/ChatEmojiPickerPanel.tsx')
  mustReplace(
    ctx,
    `} from '../wechatBubbleSakuraStoryUi'`,
    `} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackFontFaces,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'`,
    'emoji-import',
  )
  mustReplace(
    ctx,
    `  const sakuraStory =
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
    isSakuraStoryPresetActive(state.wechatTheme)
  const vapor =`,
    `  const sakuraStory =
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
    isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlack =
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
    isPureBlackPresetActive(state.wechatTheme)
  const vapor =`,
    'emoji-detect',
  )
  mustReplace(
    ctx,
    `    !morandiFog &&
    !sakuraStory &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcd =`,
    `    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    isVaporPresetActive(state.wechatTheme)
  const nokiaLcd =`,
    'emoji-vapor-exclude',
  )
  ctx.s = ctx.s.replaceAll(
    `!sakuraStory &&\n    !vapor &&`,
    `!sakuraStory &&\n    !pureBlack &&\n    !vapor &&`,
  )
  console.log('ok emoji-later-excludes')

  ensureOnce(ctx, 'data-wx-pure-black-emoji', () => {
    insertBefore(
      ctx,
      `\n  if (sakuraStory) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? \`全部经典表情 · \${count}\`
      : \`\${activeSticker?.name?.trim() || '表情包'} · \${count}\`
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: SAKURA_STORY.panelMs / 1000, ease: SAKURA_STORY.ease }}`,
      `
  if (pureBlack) {
    const count = showClassic ? classicCount : activeSticker?.items.length ?? 0
    const countLabel = showClassic
      ? \`全部经典表情 · \${count}\`
      : \`\${activeSticker?.name?.trim() || '表情包'} · \${count}\`
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: PURE_BLACK.panelMs / 1000, ease: 'linear' }}
        className="mt-1 overflow-hidden"
        style={{
          height: '40vh',
          maxHeight: '40vh',
          ...pureBlackSurface(PURE_BLACK.surface, {
            radius: \`\${PURE_BLACK.radius}px \${PURE_BLACK.radius}px 0 0\`,
          }),
          background: PURE_BLACK.bg,
          fontFamily: PURE_BLACK.font,
          color: PURE_BLACK.ink,
        }}
        data-wx-pure-black-emoji=""
      >
        <PureBlackFontFaces />
        <div
          className="flex gap-2 overflow-x-auto px-3 pb-1 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map((tab) => {
            const on = tab.id === activeTabId
            return (
              <Pressable
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTabId(tab.id)}
                className="shrink-0 border-0 px-3 py-1.5"
                style={pureBlackFontStyle({
                  fontSize: 12,
                  color: on ? PURE_BLACK.bg : PURE_BLACK.muted,
                  background: on ? PURE_BLACK.white : 'transparent',
                  fontWeight: on ? 600 : 400,
                  borderRadius: PURE_BLACK.pillRadius,
                  border: on ? \`1px solid \${PURE_BLACK.white}\` : \`1px solid \${PURE_BLACK.line}\`,
                  transition: \`background \${PURE_BLACK.panelMs}ms linear, color \${PURE_BLACK.panelMs}ms linear\`,
                })}
              >
                {tab.label}
              </Pressable>
            )
          })}
        </div>
        <p className="px-3 pb-2" style={pureBlackMetaStyle({ fontSize: 12 })}>
          {countLabel}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: PURE_BLACK.panelMs / 1000, ease: 'linear' }}
            className="min-h-0 flex-1 px-3 pb-3"
            style={{ height: 'calc(40vh - 72px)', overflow: 'auto' }}
          >
            {showClassic ? (
              <div className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <WeChatClassicEmojiPickerPanel onInsert={onInsertClassicEmoji} layout="flat" />
                <style>{\`
                  [data-wx-pure-black-emoji] [role="list"] .grid {
                    grid-template-columns: repeat(8, minmax(0, 1fr)) !important;
                    gap: 12px !important;
                  }
                  [data-wx-pure-black-emoji] [role="listitem"] {
                    border-radius: 12px !important;
                    border: 1px solid \${PURE_BLACK.line} !important;
                    background: \${PURE_BLACK.elevate} !important;
                    animation: wxPureBlackEmojiIn \${PURE_BLACK.enterMs}ms linear both;
                  }
                  \${Array.from({ length: 64 }, (_, i) => {
                    const col = i % 8
                    return \`[data-wx-pure-black-emoji] [role="list"] .grid > :nth-child(\${i + 1}) { animation-delay: \${col * 16}ms; }\`
                  }).join('\\n')}
                  @keyframes wxPureBlackEmojiIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                \`}</style>
              </div>
            ) : activeSticker ? (
              <div
                className="h-full overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                role="list"
                aria-label="表情包列表"
              >
                <div className="grid grid-cols-8 gap-3 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderRadius: 12,
                        border: \`1px solid \${PURE_BLACK.line}\`,
                        background: PURE_BLACK.elevate,
                        animation: \`wxPureBlackEmojiIn \${PURE_BLACK.enterMs}ms linear both\`,
                        animationDelay: \`\${(idx % 8) * 16}ms\`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-1 py-6 text-center" style={pureBlackMetaStyle({ fontSize: 12 })}>
                还没有表情包 · 去「我-表情」添加
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    )
  }
`,
      'emoji-branch',
    )
  })
  save(ctx)
}

/** ---------- CharacterPsycheRadarSheet ---------- */
{
  const ctx = load('src/phone/apps/wechat/characterPsyche/CharacterPsycheRadarSheet.tsx')
  mustReplace(
    ctx,
    `} from '../wechatBubbleSakuraStoryUi'`,
    `} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackFontFaces,
  isPureBlackPresetActive,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'`,
    'psyche-import',
  )
  mustReplace(
    ctx,
    `  const sakuraStory =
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
    isSakuraStoryPresetActive(customState.wechatTheme)
  const vapor =`,
    `  const sakuraStory =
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
    isSakuraStoryPresetActive(customState.wechatTheme)
  const pureBlack =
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
    isPureBlackPresetActive(customState.wechatTheme)
  const vapor =`,
    'psyche-detect',
  )
  mustReplace(
    ctx,
    `    !morandiFog &&
    !sakuraStory &&
    isVaporPresetActive(customState.wechatTheme)
  const nokia =`,
    `    !morandiFog &&
    !sakuraStory &&
    !pureBlack &&
    isVaporPresetActive(customState.wechatTheme)
  const nokia =`,
    'psyche-vapor-exclude',
  )
  ctx.s = ctx.s.replaceAll(
    `!sakuraStory &&\n    !vapor &&`,
    `!sakuraStory &&\n    !pureBlack &&\n    !vapor &&`,
  )
  console.log('ok psyche-later-excludes')

  mustReplace(
    ctx,
    `          data-wx-sakura-story-psyche={sakuraStory ? '1' : undefined}`,
    `          data-wx-sakura-story-psyche={sakuraStory ? '1' : undefined}
          data-wx-pure-black-psyche={pureBlack ? '1' : undefined}`,
    'psyche-data',
  )

  // inject font faces near other themed faces if present
  if (ctx.s.includes('{sakuraStory ? <SakuraStoryFontFaces /> : null}') && !ctx.s.includes('PureBlackFontFaces')) {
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

  save(ctx)
}

console.log('panels wire done')
