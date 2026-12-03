import fs from 'fs'

function load(file) {
  let s = fs.readFileSync(file, 'utf8')
  const crlf = s.includes('\r\n')
  if (crlf) s = s.replace(/\r\n/g, '\n')
  return { s, crlf, file }
}

function save({ file, s, crlf }) {
  if (crlf) s = s.replace(/\n/g, '\r\n')
  fs.writeFileSync(file, s, 'utf8')
}

function mustReplace(ctx, oldStr, neu, name) {
  const a = oldStr.replace(/\r\n/g, '\n')
  const b = neu.replace(/\r\n/g, '\n')
  if (!ctx.s.includes(a)) {
    console.error('MISSING', ctx.file, name)
    console.error(a.slice(0, 220))
    process.exit(1)
  }
  ctx.s = ctx.s.replace(a, b)
  console.log('ok', name)
}

function insertBefore(ctx, marker, insert, name) {
  const m = marker.replace(/\r\n/g, '\n')
  const i = insert.replace(/\r\n/g, '\n')
  const idx = ctx.s.indexOf(m)
  if (idx < 0) {
    console.error('MARKER MISSING', ctx.file, name)
    console.error(m.slice(0, 180))
    process.exit(1)
  }
  ctx.s = ctx.s.slice(0, idx) + i + ctx.s.slice(idx)
  console.log('ok insert', name)
}

function ensureOnce(ctx, needle, apply) {
  if (ctx.s.includes(needle)) {
    console.log('skip exists', needle.slice(0, 60))
    return
  }
  apply()
}

/** ---------- CustomizationContext ---------- */
{
  const ctx = load('src/phone/CustomizationContext.tsx')
  mustReplace(
    ctx,
    `r.bubbleTailStyle === 'sakura-story'
        ? r.bubbleTailStyle
        : fallback.bubbleTailStyle`,
    `r.bubbleTailStyle === 'sakura-story' ||
      r.bubbleTailStyle === 'pure-black'
        ? r.bubbleTailStyle
        : fallback.bubbleTailStyle`,
    'ctx-tail',
  )
  mustReplace(
    ctx,
    `r.messengerBubbleStyle === 'sakura-story'
        ? { messengerBubbleStyle: r.messengerBubbleStyle }`,
    `r.messengerBubbleStyle === 'sakura-story' ||
      r.messengerBubbleStyle === 'pure-black'
        ? { messengerBubbleStyle: r.messengerBubbleStyle }`,
    'ctx-messenger',
  )
  save(ctx)
}

/** ---------- resolveDecorativeChatSkinVars ---------- */
{
  const ctx = load('src/phone/apps/wechat/resolveDecorativeChatSkinVars.ts')
  mustReplace(
    ctx,
    `import { isSakuraStoryPresetActive, sakuraStoryCssVars } from './wechatBubbleSakuraStoryUi'`,
    `import { isSakuraStoryPresetActive, sakuraStoryCssVars } from './wechatBubbleSakuraStoryUi'
import { isPureBlackPresetActive, pureBlackCssVars } from './wechatBubblePureBlackUi'`,
    'resolve-import',
  )
  mustReplace(
    ctx,
    `if (isSakuraStoryPresetActive(wechatTheme)) Object.assign(out, sakuraStoryCssVars())`,
    `if (isSakuraStoryPresetActive(wechatTheme)) Object.assign(out, sakuraStoryCssVars())
  if (isPureBlackPresetActive(wechatTheme)) Object.assign(out, pureBlackCssVars())`,
    'resolve-assign',
  )
  save(ctx)
}

/** ---------- bubblePack/parse ---------- */
{
  const ctx = load('src/phone/apps/wechat/bubblePack/parse.ts')
  // add pure-black next to sakura-story in three places
  mustReplace(
    ctx,
    `tail === 'sakura-story'`,
    `tail === 'sakura-story' ||\n    tail === 'pure-black'`,
    'parse-tail',
  )
  mustReplace(
    ctx,
    `messengerRaw === 'sakura-story'`,
    `messengerRaw === 'sakura-story' ||\n    messengerRaw === 'pure-black'`,
    'parse-messenger',
  )
  mustReplace(
    ctx,
    `ibRaw.layout === 'sakura-story'`,
    `ibRaw.layout === 'sakura-story' ||\n    ibRaw.layout === 'pure-black'`,
    'parse-layout',
  )
  save(ctx)
}

/** ---------- WeChatApp header variant ---------- */
{
  const ctx = load('src/phone/apps/wechat/WeChatApp.tsx')
  mustReplace(
    ctx,
    `chatActiveBubble.bubbleTailStyle === 'sakura-story'
                                        ? 'sakura-story'
                            : chatActiveBubble.bubbleTailStyle === 'vapor'`,
    `chatActiveBubble.bubbleTailStyle === 'sakura-story'
                                        ? 'sakura-story'
                                        : chatActiveBubble.bubbleTailStyle === 'pure-black'
                                          ? 'pure-black'
                            : chatActiveBubble.bubbleTailStyle === 'vapor'`,
    'app-header-variant',
  )
  mustReplace(
    ctx,
    `const sakuraStoryHeaderActive = chatMessengerHeaderVariant === 'sakura-story'`,
    `const sakuraStoryHeaderActive = chatMessengerHeaderVariant === 'sakura-story'
  const pureBlackHeaderActive = chatMessengerHeaderVariant === 'pure-black'`,
    'app-header-active',
  )
  // onOpenVoiceCall chain — add pureBlackHeaderActive next to sakura
  if (ctx.s.includes('sakuraStoryHeaderActive ||') && !ctx.s.includes('pureBlackHeaderActive ||')) {
    ctx.s = ctx.s.replaceAll('sakuraStoryHeaderActive ||', 'sakuraStoryHeaderActive ||\n            pureBlackHeaderActive ||')
    console.log('ok app-voice-call-flags')
  }
  save(ctx)
}

/** ---------- WeChatChatPlusMenu ---------- */
{
  const ctx = load('src/phone/apps/wechat/WeChatChatPlusMenu.tsx')
  mustReplace(
    ctx,
    `} from './wechatBubbleSakuraStoryUi'`,
    `} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PURE_BLACK_PLUS_MENU_HEIGHT_PX,
  PureBlackMenuEntryRow,
  pureBlackFontStyle,
  pureBlackMetaStyle,
  pureBlackSurface,
} from './wechatBubblePureBlackUi'`,
    'plus-import',
  )
  mustReplace(
    ctx,
    `| 'sakura-story' | 'vapor'`,
    `| 'sakura-story' | 'pure-black' | 'vapor'`,
    'plus-variant-union',
  )
  ensureOnce(ctx, "variant === 'pure-black'", () => {
    insertBefore(
      ctx,
      `\n  if (variant === 'sakura-story') {`,
      `
  if (variant === 'pure-black') {
    return (
      <div
        data-wx-plus-menu-surface
        data-wx-plus-pure-black=""
        className="mx-3 flex h-full min-h-0 w-[calc(100%-1.5rem)] flex-col select-none overflow-hidden"
        style={{
          height: PURE_BLACK_PLUS_MENU_HEIGHT_PX,
          ...pureBlackSurface(PURE_BLACK.surface, { radius: PURE_BLACK.radius }),
          fontFamily: PURE_BLACK.font,
          background: PURE_BLACK.bg,
        }}
      >
        <div className="shrink-0 px-4 pb-1 pt-3">
          <p style={pureBlackFontStyle({ fontSize: 15, fontWeight: 600, color: PURE_BLACK.white })}>
            功能
          </p>
          <p style={pureBlackMetaStyle({ marginTop: 2, fontSize: 11, letterSpacing: '0.28em', textTransform: 'uppercase' })}>
            MENU
          </p>
        </div>
        <div
          ref={scrollerRef}
          className="min-h-0 flex-1 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onScroll={onScroll}
          role="presentation"
        >
          <div className="flex h-full min-w-0 w-full">
            {PLUS_MENU_PAGES.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="flex h-full basis-full shrink-0 snap-start flex-col justify-start overflow-y-auto px-1"
              >
                {pageItems.map((it, idx) => {
                  const Icon = it.Icon
                  return (
                    <PureBlackMenuEntryRow
                      key={it.id}
                      index={pageIdx * 8 + idx}
                      label={it.label}
                      hint="›"
                      icon={<Icon size={18} strokeWidth={1.4} aria-hidden />}
                      onClick={() => {
                        if (suppressClickRef.current) return
                        if (it.disabled) return
                        onAction(it.id)
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 justify-center gap-2 pb-3 pt-1">
          {PLUS_MENU_PAGES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={\`第 \${i + 1} 页\`}
              onClick={() => snapTo(i)}
              className="border-0 p-0"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                background: i === page ? PURE_BLACK.white : PURE_BLACK.line,
              }}
            />
          ))}
        </div>
      </div>
    )
  }
`,
      'plus-branch',
    )
  })
  save(ctx)
}

/** ---------- BubbleRow ---------- */
{
  const ctx = load('src/phone/apps/wechat/WeChatMessageBubbleRow.tsx')
  mustReplace(
    ctx,
    `} from './wechatBubbleSakuraStoryUi'`,
    `} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PURE_BLACK_ENTER_ANIMATE,
  PURE_BLACK_ENTER_INITIAL,
  PURE_BLACK_ENTER_TRANSITION,
  PureBlackMsgMeta,
  PureBlackQuoteBlock,
  PureBlackTranslateToggle,
  PureBlackTranslationPanel,
  formatPureBlackTimeLabel,
  pureBlackFontStyle,
  pureBlackSurface,
} from './wechatBubblePureBlackUi'`,
    'bubble-import',
  )
  mustReplace(
    ctx,
    `| 'sakura-story'
}) {
  if (tailStyle === 'magazine') {`,
    `| 'sakura-story'
    | 'pure-black'
}) {
  if (tailStyle === 'magazine') {`,
    'bubble-quote-union',
  )
  ensureOnce(ctx, `tailStyle === 'pure-black'`, () => {
    insertBefore(
      ctx,
      `\n  if (tailStyle === 'sakura-story') {
    return (
      <SakuraStoryQuoteBlock`,
      `
  if (tailStyle === 'pure-black') {
    return (
      <PureBlackQuoteBlock
        senderName={preview.senderName}
        content={preview.content}
        onClick={preview.onClick}
      />
    )
  }
`,
      'bubble-quote',
    )
  })
  mustReplace(
    ctx,
    `const isSakuraStoryTail = !cssSkin && tailStyle === 'sakura-story'`,
    `const isSakuraStoryTail = !cssSkin && tailStyle === 'sakura-story'
  const isPureBlackTail = !cssSkin && tailStyle === 'pure-black'`,
    'bubble-flag',
  )

  // enter motion chains — insert pure-black after sakura
  for (const [from, to, name] of [
    [
      `: isSakuraStoryTail
                  ? SAKURA_STORY_ENTER_INITIAL
            : isY2kJellyTail
              ? Y2K_JELLY_ENTER_INITIAL`,
      `: isSakuraStoryTail
                  ? SAKURA_STORY_ENTER_INITIAL
                  : isPureBlackTail
                    ? PURE_BLACK_ENTER_INITIAL
            : isY2kJellyTail
              ? Y2K_JELLY_ENTER_INITIAL`,
      'enter-initial',
    ],
    [
      `: isSakuraStoryTail
                  ? SAKURA_STORY_ENTER_ANIMATE
            : isY2kJellyTail
              ? Y2K_JELLY_ENTER_ANIMATE`,
      `: isSakuraStoryTail
                  ? SAKURA_STORY_ENTER_ANIMATE
                  : isPureBlackTail
                    ? PURE_BLACK_ENTER_ANIMATE
            : isY2kJellyTail
              ? Y2K_JELLY_ENTER_ANIMATE`,
      'enter-animate',
    ],
    [
      `: isSakuraStoryTail
                  ? SAKURA_STORY_ENTER_TRANSITION
            : isY2kJellyTail
              ? Y2K_JELLY_ENTER_TRANSITION`,
      `: isSakuraStoryTail
                  ? SAKURA_STORY_ENTER_TRANSITION
                  : isPureBlackTail
                    ? PURE_BLACK_ENTER_TRANSITION
            : isY2kJellyTail
              ? Y2K_JELLY_ENTER_TRANSITION`,
      'enter-transition',
    ],
  ]) {
    mustReplace(ctx, from, to, name)
  }

  mustReplace(
    ctx,
    `!isSakuraStoryTail &&
      !isVaporTail &&
      !isNokiaLcdTail &&
      !isWinXpTail &&
      !isQq2008Tail &&
      (tailStyle === 'wechat' || (Boolean(showBubbleTail) && !tailStyle)))`,
    `!isSakuraStoryTail &&
      !isPureBlackTail &&
      !isVaporTail &&
      !isNokiaLcdTail &&
      !isWinXpTail &&
      !isQq2008Tail &&
      (tailStyle === 'wechat' || (Boolean(showBubbleTail) && !tailStyle)))`,
    'wechat-tail-exclude',
  )

  // avatarEnterDelay / bubbleEnterDelay / wrapAvatarEnter: add !isPureBlackTail next to sakura
  ctx.s = ctx.s.replaceAll('!isSakuraStoryTail &&', '!isSakuraStoryTail &&\n    !isPureBlackTail &&')
  ctx.s = ctx.s.replaceAll('isSakuraStoryTail ||', 'isSakuraStoryTail ||\n      isPureBlackTail ||')
  console.log('ok bubble-sakura-adjacent-flags')

  // bubble face style
  ensureOnce(ctx, 'isPureBlackTail\n      ? {', () => {
    insertBefore(
      ctx,
      `\n    ...(isSakuraStoryTail
      ? {
          ...sakuraStoryFontStyle({`,
      `
    ...(isPureBlackTail
      ? {
          ...pureBlackFontStyle({
            color: isSelf ? PURE_BLACK.selfText : PURE_BLACK.ink,
            fontSize: PURE_BLACK.bodySize,
            lineHeight: PURE_BLACK.bodyLh,
          }),
          ...pureBlackSurface(isSelf ? PURE_BLACK.selfBubble : PURE_BLACK.otherBubble, {
            radius: PURE_BLACK.radius,
            border: isSelf ? 'transparent' : PURE_BLACK.line,
          }),
          padding: '10px 14px',
          position: 'relative' as const,
        }
      : null),
`,
      'bubble-face',
    )
  })

  // meta
  ensureOnce(ctx, 'const pureBlackTimeLabel', () => {
    insertBefore(
      ctx,
      `\n  const sakuraStoryTimeLabel =`,
      `
  const pureBlackTimeLabel =
    isPureBlackTail && typeof messageTimestampMs === 'number'
      ? formatPureBlackTimeLabel(messageTimestampMs)
      : isPureBlackTail && variant === 'preview'
        ? '21:08'
        : null
  const pureBlackMeta =
    isPureBlackTail && pureBlackTimeLabel ? (
      <PureBlackMsgMeta
        timeLabel={pureBlackTimeLabel}
        readLabel={isSelf && telegramShowReadChecks !== false ? 'READ' : undefined}
        align={isSelf ? 'right' : 'left'}
      />
    ) : null
`,
      'bubble-meta',
    )
  })

  // translation panel
  ensureOnce(ctx, 'wx-pure-black-translation-panel', () => {
    insertBefore(
      ctx,
      `\n        ) : isSakuraStoryTail ? (
          <motion.div
            key="wx-sakura-story-translation-panel"`,
      `
        ) : isPureBlackTail ? (
          <motion.div
            key="wx-pure-black-translation-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: PURE_BLACK.translateMs / 1000, ease: 'linear' }}
            className="w-full max-w-full overflow-hidden"
          >
            <PureBlackTranslationPanel text={translationTrimmed} langHint={translationSourceLabel} />
          </motion.div>
`,
      'bubble-translate-panel',
    )
  })

  ensureOnce(ctx, 'isPureBlackTail && onTranslationToggle', () => {
    insertBefore(
      ctx,
      `\n    ) : isSakuraStoryTail && onTranslationToggle ? (
      <SakuraStoryTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />`,
      `
    ) : isPureBlackTail && onTranslationToggle ? (
      <PureBlackTranslateToggle open={translationOpen} onToggle={onTranslationToggle} />
`,
      'bubble-translate-toggle',
    )
  })

  // chat row layout
  ensureOnce(ctx, "variant === 'chat' && isPureBlackTail", () => {
    insertBefore(
      ctx,
      `\n  if (variant === 'chat' && isSakuraStoryTail) {`,
      `
  if (variant === 'chat' && isPureBlackTail) {
    const pureBlackAvatarSrc = isSelf ? selfChatAvatarSrc?.trim() : otherChatAvatarSrc?.trim()
    const avatarPx = PURE_BLACK.avatar
    return (
      <div
        className={\`w-full max-w-full shrink-0 overflow-visible px-4 \${rowClassName}\`}
        style={{
          paddingTop: 8,
          paddingBottom: 8 + (hasTranslation ? 22 : 0),
          fontFamily: PURE_BLACK.font,
        }}
      >
        <div
          className={\`flex max-w-full gap-2.5 \${isSelf ? 'flex-row-reverse' : 'flex-row'} items-end\`}
        >
          {showAvatarVisual ? (
            wrapAvatarEnter(
              pureBlackAvatarSrc ? (
                <span className="relative shrink-0">
                  <img
                    src={pureBlackAvatarSrc}
                    alt=""
                    width={avatarPx}
                    height={avatarPx}
                    className="shrink-0 object-cover"
                    style={{
                      width: avatarPx,
                      height: avatarPx,
                      borderRadius: 999,
                      border: \`1px solid \${PURE_BLACK.line}\`,
                      boxSizing: 'border-box',
                      background: PURE_BLACK.elevate,
                    }}
                    aria-hidden
                  />
                </span>
              ) : (
                <span className="relative shrink-0">
                  <div
                    className="shrink-0"
                    style={{
                      width: avatarPx,
                      height: avatarPx,
                      borderRadius: 999,
                      border: \`1px solid \${PURE_BLACK.line}\`,
                      boxSizing: 'border-box',
                      background: PURE_BLACK.elevate,
                    }}
                    aria-hidden
                  />
                </span>
              ),
            )
          ) : reserveAvatarGutter ? (
            decorativeAvatarGutter(avatarPx)
          ) : null}
          <div
            className="relative min-w-0"
            style={{
              width: 'fit-content',
              maxWidth: isSelf ? '78%' : '82%',
              textAlign: isSelf ? 'right' : 'left',
            }}
          >
            {pureBlackMeta}
            <div className="relative">{renderedBubble}</div>
          </div>
          {chatAccessory ? <div className="shrink-0 self-end">{chatAccessory}</div> : null}
        </div>
      </div>
    )
  }
`,
      'bubble-chat-row',
    )
  })

  save(ctx)
}

/** ---------- ChatRoom ---------- */
{
  const ctx = load('src/phone/apps/wechat/ChatRoom.tsx')
  mustReplace(
    ctx,
    `} from './wechatBubbleSakuraStoryUi'`,
    `} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PURE_BLACK_PLUS_MENU_HEIGHT_PX,
  PureBlackFontFaces,
  PureBlackRoomBackdrop,
} from './wechatBubblePureBlackUi'`,
    'room-import',
  )
  mustReplace(
    ctx,
    `const sakuraStoryActive = !cssSkinEngine && bubbleTailStyle === 'sakura-story'`,
    `const sakuraStoryActive = !cssSkinEngine && bubbleTailStyle === 'sakura-story'
  const pureBlackActive = !cssSkinEngine && bubbleTailStyle === 'pure-black'`,
    'room-active',
  )
  mustReplace(
    ctx,
    `bubbleTailStyle === 'sakura-story' ||
      bubbleTailStyle === 'vapor' ||
      bubbleTailStyle === 'nokia-lcd' ||
      bubbleTailStyle === 'win-xp' ||
      bubbleTailStyle === 'qq-2008')
  const showTimestamp =`,
    `bubbleTailStyle === 'sakura-story' ||
      bubbleTailStyle === 'pure-black' ||
      bubbleTailStyle === 'vapor' ||
      bubbleTailStyle === 'nokia-lcd' ||
      bubbleTailStyle === 'win-xp' ||
      bubbleTailStyle === 'qq-2008')
  const showTimestamp =`,
    'room-messenger-time',
  )
  mustReplace(
    ctx,
    `bubbleTailStyle !== 'sakura-story' &&
    bubbleTailStyle !== 'vapor' &&
    bubbleTailStyle !== 'nokia-lcd' &&
    bubbleTailStyle !== 'win-xp' &&
    bubbleTailStyle !== 'qq-2008'
  const twitterDmActive`,
    `bubbleTailStyle !== 'sakura-story' &&
    bubbleTailStyle !== 'pure-black' &&
    bubbleTailStyle !== 'vapor' &&
    bubbleTailStyle !== 'nokia-lcd' &&
    bubbleTailStyle !== 'win-xp' &&
    bubbleTailStyle !== 'qq-2008'
  const twitterDmActive`,
    'room-hide-timestamp',
  )

  // second roomBgActive block around 5707
  if (ctx.s.includes("const sakuraStoryRoomBgActive = !cssSkinEngine && bubbleTailStyle === 'sakura-story'")) {
    mustReplace(
      ctx,
      `const sakuraStoryRoomBgActive = !cssSkinEngine && bubbleTailStyle === 'sakura-story'`,
      `const sakuraStoryRoomBgActive = !cssSkinEngine && bubbleTailStyle === 'sakura-story'
  const pureBlackRoomBgActive = !cssSkinEngine && bubbleTailStyle === 'pure-black'`,
      'room-bg-active',
    )
  }

  mustReplace(
    ctx,
    `const sakuraStoryComposer = inputBarLayout === 'sakura-story'`,
    `const sakuraStoryComposer = inputBarLayout === 'sakura-story'
  const pureBlackComposer = inputBarLayout === 'pure-black'`,
    'room-composer-flag',
  )

  mustReplace(
    ctx,
    `{...(sakuraStoryActive ? { 'data-wx-sakura-story-scope': '1' } : {})}`,
    `{...(sakuraStoryActive ? { 'data-wx-sakura-story-scope': '1' } : {})}
      {...(pureBlackActive ? { 'data-wx-pure-black-scope': '1' } : {})}`,
    'room-scope',
  )
  mustReplace(
    ctx,
    `{sakuraStoryActive ? <SakuraStoryFontFaces /> : null}`,
    `{sakuraStoryActive ? <SakuraStoryFontFaces /> : null}
      {pureBlackActive ? <PureBlackFontFaces /> : null}`,
    'room-fontfaces',
  )
  mustReplace(
    ctx,
    `) : sakuraStoryActive ? (
          <SakuraStoryRoomBackdrop />
        ) : y2kJellyActive ? (`,
    `) : sakuraStoryActive ? (
          <SakuraStoryRoomBackdrop />
        ) : pureBlackActive ? (
          <PureBlackRoomBackdrop />
        ) : y2kJellyActive ? (`,
    'room-backdrop',
  )

  // shutter flash — optional; skip state if none, just no-op
  // plus menu height
  mustReplace(
    ctx,
    `: sakuraStoryActive
                                ? SAKURA_STORY_PLUS_MENU_HEIGHT_PX
                        : vaporActive`,
    `: sakuraStoryActive
                                ? SAKURA_STORY_PLUS_MENU_HEIGHT_PX
                              : pureBlackActive
                                ? PURE_BLACK_PLUS_MENU_HEIGHT_PX
                        : vaporActive`,
    'room-plus-height',
  )
  mustReplace(
    ctx,
    `data-wx-sakura-story-plus={sakuraStoryActive ? '1' : undefined}`,
    `data-wx-sakura-story-plus={sakuraStoryActive ? '1' : undefined}
                data-wx-pure-black-plus={pureBlackActive ? '1' : undefined}`,
    'room-plus-data',
  )
  mustReplace(
    ctx,
    `) : sakuraStoryActive ? (
                  <WeChatChatPlusMenuPanel onAction={handlePlusAction} variant="sakura-story" />
                ) : vaporActive ? (`,
    `) : sakuraStoryActive ? (
                  <WeChatChatPlusMenuPanel onAction={handlePlusAction} variant="sakura-story" />
                ) : pureBlackActive ? (
                  <WeChatChatPlusMenuPanel onAction={handlePlusAction} variant="pure-black" />
                ) : vaporActive ? (`,
    'room-plus-panel',
  )
  mustReplace(
    ctx,
    `: sakuraStoryActive
                        ? 'sakura-story'
                  : seoulActive`,
    `: sakuraStoryActive
                        ? 'sakura-story'
                        : pureBlackActive
                          ? 'pure-black'
                  : seoulActive`,
    'room-action-chrome',
  )

  // duplicate messenger-time / showTimestamp blocks later in file (around 18708)
  // replace remaining sakura-only exclusions carefully via global adjacent inserts
  ctx.s = ctx.s.replaceAll(
    `bubbleTailStyle === 'sakura-story' ||\n        bubbleTailStyle === 'vapor'`,
    `bubbleTailStyle === 'sakura-story' ||\n        bubbleTailStyle === 'pure-black' ||\n        bubbleTailStyle === 'vapor'`,
  )
  ctx.s = ctx.s.replaceAll(
    `bubbleTailStyle !== 'sakura-story' &&\n        bubbleTailStyle !== 'vapor'`,
    `bubbleTailStyle !== 'sakura-story' &&\n        bubbleTailStyle !== 'pure-black' &&\n        bubbleTailStyle !== 'vapor'`,
  )
  console.log('ok room-dup-messenger-flags')

  save(ctx)
}

console.log('chrome2 done')
