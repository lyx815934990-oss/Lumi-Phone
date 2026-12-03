import fs from 'fs'

const path = 'd:/示例1/src/phone/apps/wechat/WeChatMessengerChatHeader.tsx'
let s = fs.readFileSync(path, 'utf8')

function replaceOnce(label, oldStr, newStr) {
  const i = s.indexOf(oldStr)
  if (i < 0) {
    console.error('FAIL missing:', label)
    process.exitCode = 1
    return false
  }
  const j = s.indexOf(oldStr, i + 1)
  if (j >= 0) {
    console.error('FAIL duplicate:', label)
    process.exitCode = 1
    return false
  }
  s = s.slice(0, i) + newStr + s.slice(i + oldStr.length)
  console.log('OK', label)
  return true
}

replaceOnce(
  'dessert-menu',
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <DessertMenuIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <DessertMenuClockIcon />
                  </DessertMenuIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <DessertMenuIconBtn
                    aria-label="体征与心理监测"
                    onClick={onOpenPsycheRadar}
                    className={magazinePulseAbnormal ? 'wx-dessert-menu-shake' : ''}
                  >
                    <DessertMenuStrawberryIcon alert={magazinePulseAbnormal} />
                  </DessertMenuIconBtn>
                ) : null}
                <DessertMenuIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <DessertMenuCandyDots />
                </DessertMenuIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: DESSERT_MENU.ink,
                  muted: DESSERT_MENU.muted,
                  soft: DESSERT_MENU.chocolate,
                  surface: DESSERT_MENU.white,
                  line: DESSERT_MENU.border,
                  popout: DESSERT_MENU.white,
                  font: DESSERT_MENU.font,
                  radius: DESSERT_MENU.radius,
                  shadow: DESSERT_MENU.shadowSoft,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <DessertMenuIconBtn aria-label="更多" onClick={toggle}>
                    <DessertMenuCandyDots />
                  </DessertMenuIconBtn>
                )}
              />
            )}
          </div>`,
)

const discordStart = s.indexOf('          <div className="relative flex shrink-0 items-center" ref={discordMenuWrapRef}>')
if (discordStart < 0) {
  console.error('FAIL missing discord start')
  process.exit(1)
}
const discordEndMarker = '          </div>\n        </div>\n      </header>\n    )\n  }\n\n  if (variant === \'pure-black\')'
const discordEnd = s.indexOf(discordEndMarker, discordStart)
if (discordEnd < 0) {
  console.error('FAIL missing discord end')
  process.exit(1)
}
s =
  s.slice(0, discordStart) +
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: D.ink,
                  muted: D.muted,
                  soft: D.soft,
                  surface: D.surface,
                  line: D.line,
                  popout: D.popout,
                  font: D.font,
                  radius: D.radius,
                  shadow: discordNight
                    ? '0 8px 24px rgba(0,0,0,0.45)'
                    : '0 8px 24px rgba(0,0,0,0.12)',
                  toggleOn: D.online,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                nightMode={
                  onDiscordNightChange
                    ? { on: discordNight, onChange: onDiscordNightChange }
                    : undefined
                }
                timeLabel={clockLabel.replace(/^今天\\s*/, '')}
                renderTrigger={({ toggle, triggerRef }) => (
                  <Pressable
                    ref={triggerRef as never}
                    type="button"
                    aria-label="更多"
                    onClick={toggle}
                    className="flex h-10 w-10 items-center justify-center"
                  >
                    <ChatHeaderMoreDots color={D.soft} />
                  </Pressable>
                )}
              />
            )}
          </div>
` +
  s.slice(discordEnd)
console.log('OK discord')

replaceOnce(
  'pure-black',
  `          <div className="flex shrink-0 items-center gap-0.5">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <PureBlackIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <PureBlackClockText label={clockLabel} />
                  </PureBlackIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <PureBlackIconBtn aria-label="体征与心理监测" onClick={onOpenPsycheRadar}>
                    <span className="inline-flex items-center gap-1">
                      <PureBlackVitalsDot alert={magazinePulseAbnormal} />
                      <span style={pureBlackCaptionStyle({ fontSize: 9, letterSpacing: '0.16em', color: PURE_BLACK.white })}>
                        VITALS
                      </span>
                    </span>
                  </PureBlackIconBtn>
                ) : null}
                <PureBlackIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <PureBlackSettingsLines />
                </PureBlackIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center gap-0.5">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: PURE_BLACK.white,
                  muted: PURE_BLACK.muted,
                  soft: PURE_BLACK.muted,
                  surface: PURE_BLACK.bg,
                  line: PURE_BLACK.line,
                  popout: PURE_BLACK.surface,
                  font: PURE_BLACK.font,
                  radius: 8,
                  shadow: '0 8px 24px rgba(0,0,0,0.55)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                timeLabel={clockLabel}
                renderTrigger={({ toggle }) => (
                  <PureBlackIconBtn aria-label="更多" onClick={toggle}>
                    <PureBlackSettingsLines />
                  </PureBlackIconBtn>
                )}
              />
            )}
          </div>`,
)

replaceOnce(
  'sakura-story',
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <SakuraStoryIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <SakuraStoryClockIcon />
                  </SakuraStoryIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <SakuraStoryIconBtn
                    aria-label="体征与心理监测"
                    onClick={onOpenPsycheRadar}
                    className={magazinePulseAbnormal ? 'wx-sakura-story-bud-alert' : ''}
                  >
                    <SakuraStoryBudIcon alert={magazinePulseAbnormal} />
                  </SakuraStoryIconBtn>
                ) : null}
                <SakuraStoryIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <SakuraStoryPetalDots />
                </SakuraStoryIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: SAKURA_STORY.deep,
                  muted: SAKURA_STORY.muted,
                  soft: SAKURA_STORY.accent,
                  surface: SAKURA_STORY.bgTop,
                  line: SAKURA_STORY.glassBorder,
                  popout: SAKURA_STORY.white,
                  font: SAKURA_STORY.font,
                  radius: 12,
                  shadow: '0 8px 24px rgba(120,60,90,0.16)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <SakuraStoryIconBtn aria-label="更多" onClick={toggle}>
                    <SakuraStoryPetalDots />
                  </SakuraStoryIconBtn>
                )}
              />
            )}
          </div>`,
)

replaceOnce(
  'summer-pool',
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <SummerPoolIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <SummerPoolSunIcon />
                  </SummerPoolIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <SummerPoolIconBtn
                    aria-label="体征与心理监测"
                    onClick={onOpenPsycheRadar}
                    className={magazinePulseAbnormal ? 'wx-summer-pool-soda-alert' : ''}
                  >
                    <SummerPoolSodaCupIcon alert={magazinePulseAbnormal} />
                  </SummerPoolIconBtn>
                ) : null}
                <SummerPoolIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <SummerPoolBubbleDots />
                </SummerPoolIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: SUMMER_POOL.ink,
                  muted: SUMMER_POOL.muted,
                  soft: SUMMER_POOL.icon,
                  surface: SUMMER_POOL.white,
                  line: 'rgba(40,120,160,0.18)',
                  popout: SUMMER_POOL.white,
                  font: SUMMER_POOL.font,
                  radius: 14,
                  shadow: '0 8px 24px rgba(40,140,180,0.18)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <SummerPoolIconBtn aria-label="更多" onClick={toggle}>
                    <SummerPoolBubbleDots />
                  </SummerPoolIconBtn>
                )}
              />
            )}
          </div>`,
)

replaceOnce(
  'morandi-fog',
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <MorandiFogIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <MorandiFogSunIcon />
                  </MorandiFogIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <MorandiFogIconBtn
                    aria-label="体征与心理监测"
                    onClick={onOpenPsycheRadar}
                    className={magazinePulseAbnormal ? 'wx-morandi-fog-soda-alert' : ''}
                  >
                    <MorandiFogSodaCupIcon alert={magazinePulseAbnormal} />
                  </MorandiFogIconBtn>
                ) : null}
                <MorandiFogIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <MorandiFogBubbleDots />
                </MorandiFogIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: MORANDI_FOG.ink,
                  muted: MORANDI_FOG.muted,
                  soft: MORANDI_FOG.icon,
                  surface: MORANDI_FOG.oat,
                  line: 'rgba(90,90,100,0.16)',
                  popout: MORANDI_FOG.softWhite,
                  font: MORANDI_FOG.font,
                  radius: 12,
                  shadow: '0 8px 24px rgba(80,80,90,0.14)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <MorandiFogIconBtn aria-label="更多" onClick={toggle}>
                    <MorandiFogBubbleDots />
                  </MorandiFogIconBtn>
                )}
              />
            )}
          </div>`,
)

replaceOnce(
  'pop-comic',
  `          <div className="flex shrink-0 items-center gap-1">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <PopComicIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <PopComicClockIcon />
                  </PopComicIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <PopComicIconBtn
                    aria-label="体征与心理监测"
                    onClick={onOpenPsycheRadar}
                    className={magazinePulseAbnormal ? 'wx-pop-comic-shake' : ''}
                  >
                    <PopComicHeartIcon alert={magazinePulseAbnormal} />
                  </PopComicIconBtn>
                ) : null}
                <PopComicIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <PopComicMoreDots />
                </PopComicIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center gap-1">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: POP_COMIC.ink,
                  muted: POP_COMIC.muted,
                  soft: POP_COMIC.ink,
                  surface: POP_COMIC.white,
                  line: POP_COMIC.ink,
                  popout: POP_COMIC.white,
                  font: POP_COMIC.font,
                  radius: 0,
                  shadow: POP_COMIC.shadow,
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <PopComicIconBtn aria-label="更多" onClick={toggle}>
                    <PopComicMoreDots />
                  </PopComicIconBtn>
                )}
              />
            )}
          </div>`,
)

replaceOnce(
  'y2k-jelly',
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <>
                {onOpenTimeSettings ? (
                  <Y2kJellyIconBtn aria-label="剧情时间设置" onClick={onOpenTimeSettings}>
                    <Y2kJellyHourglassIcon />
                  </Y2kJellyIconBtn>
                ) : null}
                {showPsycheRadar && onOpenPsycheRadar ? (
                  <Y2kJellyIconBtn
                    aria-label="体征与心理监测"
                    onClick={onOpenPsycheRadar}
                    className={magazinePulseAbnormal ? 'wx-y2k-jelly-heart-beat' : ''}
                  >
                    <Y2kJellyHeartIcon alert={magazinePulseAbnormal} />
                  </Y2kJellyIconBtn>
                ) : null}
                <Y2kJellyIconBtn aria-label="聊天设置" onClick={onOpenSettings}>
                  <Y2kJellyCandyDots />
                </Y2kJellyIconBtn>
              </>
            )}
          </div>`,
  `          <div className="flex shrink-0 items-center">
            {customRight ?? (
              <ChatHeaderOverflowMenu
                tokens={{
                  ink: Y2K_JELLY.ink,
                  muted: Y2K_JELLY.muted,
                  soft: Y2K_JELLY.pink,
                  surface: Y2K_JELLY.white,
                  line: 'rgba(255,126,200,0.28)',
                  popout: Y2K_JELLY.white,
                  font: Y2K_JELLY.font,
                  radius: 14,
                  shadow: '0 8px 24px rgba(255,126,200,0.22)',
                }}
                onOpenSettings={onOpenSettings}
                onOpenTimeSettings={onOpenTimeSettings}
                onOpenVoiceCall={onOpenVoiceCall}
                renderTrigger={({ toggle }) => (
                  <Y2kJellyIconBtn aria-label="更多" onClick={toggle}>
                    <Y2kJellyCandyDots />
                  </Y2kJellyIconBtn>
                )}
              />
            )}
          </div>`,
)

fs.writeFileSync(path, s)
console.log('batch1 done, lines', s.split(/\\r?\\n/).length)
