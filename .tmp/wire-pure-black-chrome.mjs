import fs from 'fs'

function patch(file, pairs, label) {
  let s = fs.readFileSync(file, 'utf8')
  const crlf = s.includes('\r\n')
  if (crlf) s = s.replace(/\r\n/g, '\n')
  for (const [oldStr, neu, name] of pairs) {
    const a = oldStr.replace(/\r\n/g, '\n')
    const b = neu.replace(/\r\n/g, '\n')
    if (!s.includes(a)) {
      console.error('MISSING', label, name)
      console.error(a.slice(0, 180))
      process.exit(1)
    }
    if (s.split(a).length - 1 > 1 && !name.startsWith('all:')) {
      // allow replace_all for marked
    }
    s = name.startsWith('all:') ? s.split(a).join(b) : s.replace(a, b)
    console.log('ok', label, name)
  }
  if (crlf) s = s.replace(/\n/g, '\r\n')
  fs.writeFileSync(file, s, 'utf8')
}

/** Header: extend variant union + import + branch before sakura return end — insert after dessert block start pattern */
{
  const file = 'src/phone/apps/wechat/WeChatMessengerChatHeader.tsx'
  patch(
    file,
    [
      [
        `} from './wechatBubbleSakuraStoryUi'
import {
  SUMMER_POOL,`,
        `} from './wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackBackArrow,
  PureBlackClockText,
  PureBlackIconBtn,
  PureBlackSettingsLines,
  PureBlackVitalsDot,
  formatPureBlackTimeLabel,
  pureBlackFontStyle,
  pureBlackMetaStyle,
} from './wechatBubblePureBlackUi'
import {
  SUMMER_POOL,`,
        'import',
      ],
      [
        `| 'morandi-fog'
    | 'sakura-story'
  title: string`,
        `| 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
  title: string`,
        'variant-union',
      ],
    ],
    'header',
  )

  let s = fs.readFileSync(file, 'utf8')
  const crlf = s.includes('\r\n')
  if (crlf) s = s.replace(/\r\n/g, '\n')
  if (!s.includes("variant === 'pure-black'")) {
    const marker = `\n  if (variant === 'sakura-story') {`
    const idx = s.indexOf(marker)
    if (idx < 0) {
      console.error('sakura header marker missing')
      process.exit(1)
    }
    const insert = `
  if (variant === 'pure-black') {
    const statusCaption =
      showTyping || (pendingCount != null && pendingCount > 0)
        ? showTyping
          ? typingText || '正在输入…'
          : \`队列 \${pendingCount}\`
        : magazineSubLabel || 'ONLINE'
    const clockLabel = formatPureBlackTimeLabel()
    return (
      <header
        className="relative z-50 shrink-0"
        data-wx-chat-header
        data-wx-pure-black-header=""
        style={{
          backgroundColor: PURE_BLACK.bg,
          borderBottom: \`1px solid \${PURE_BLACK.line}\`,
          paddingTop: 'max(0px, env(safe-area-inset-top, 0px))',
          fontFamily: fontFamily || PURE_BLACK.font,
          boxShadow: 'none',
        }}
      >
        <div className="relative z-[1] flex items-center gap-1 px-2" style={{ minHeight: PURE_BLACK.headerH }}>
          <Pressable
            type="button"
            aria-label="返回"
            onClick={onBack}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center"
          >
            <PureBlackBackArrow />
          </Pressable>

          <Pressable
            type="button"
            onClick={onCenterClick ?? onOpenSettings}
            className="flex min-w-0 flex-1 items-center gap-2.5 px-1 text-left active:opacity-80"
          >
            <span className="relative shrink-0" style={{ width: PURE_BLACK.avatar, height: PURE_BLACK.avatar }}>
              <HeaderAvatar
                url={avatarUrl}
                name={title}
                sizePx={PURE_BLACK.avatar}
                radiusPx={999}
                border={\`1px solid \${PURE_BLACK.line}\`}
                placeholderBg={PURE_BLACK.elevate}
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="truncate" style={pureBlackFontStyle({ fontSize: 16, color: PURE_BLACK.white, fontWeight: 600, lineHeight: 1.25 })}>
                  {title}
                </p>
                {titleAfterName}
              </div>
              <p className="mt-0.5 truncate" style={pureBlackMetaStyle({ fontSize: 11 })}>
                {statusCaption}
              </p>
            </div>
          </Pressable>

          <div className="flex shrink-0 items-center gap-0.5">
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
          </div>
        </div>
      </header>
    )
  }
`
    // need pureBlackCaptionStyle in import
    s = s.replace(
      `formatPureBlackTimeLabel,
  pureBlackFontStyle,
  pureBlackMetaStyle,
} from './wechatBubblePureBlackUi'`,
      `formatPureBlackTimeLabel,
  pureBlackCaptionStyle,
  pureBlackFontStyle,
  pureBlackMetaStyle,
} from './wechatBubblePureBlackUi'`,
    )
    s = s.slice(0, idx) + insert + s.slice(idx)
    if (crlf) s = s.replace(/\n/g, '\r\n')
    fs.writeFileSync(file, s, 'utf8')
    console.log('ok header pure-black branch')
  } else {
    console.log('skip header branch exists')
  }
}

/** ChatInputBar */
{
  const file = 'src/phone/apps/wechat/voiceInput/ChatInputBar.tsx'
  patch(
    file,
    [
      [
        `} from '../wechatBubbleSakuraStoryUi'
import {
  SUMMER_POOL,`,
        `} from '../wechatBubbleSakuraStoryUi'
import {
  PURE_BLACK,
  PureBlackIconBtn,
  PureBlackPlusBtn,
  PureBlackSendBtn,
  pureBlackFontStyle,
  pureBlackSurface,
} from '../wechatBubblePureBlackUi'
import {
  SUMMER_POOL,`,
        'import',
      ],
      [
        `| 'morandi-fog'
    | 'sakura-story',
  sendButtonColor?: string,
): string {`,
        `| 'morandi-fog'
    | 'sakura-story'
    | 'pure-black',
  sendButtonColor?: string,
): string {`,
        'resolve-layout-union',
      ],
      [
        `  if (layout === 'sakura-story') return SAKURA_STORY.accent
  return '#07C160'
}`,
        `  if (layout === 'sakura-story') return SAKURA_STORY.accent
  if (layout === 'pure-black') return PURE_BLACK.white
  return '#07C160'
}`,
        'resolve-color',
      ],
      [
        `| 'morandi-fog'
    | 'sakura-story'
  /** 微信模版：仅回车 / 回车+发送按钮 */`,
        `| 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
  /** 微信模版：仅回车 / 回车+发送按钮 */`,
        'props-layout',
      ],
      [
        `    layout === 'dessert-menu' ||
    layout === 'sakura-story'
      ? resolveSendButtonColor(layout, sendButtonColor)
      : undefined`,
        `    layout === 'dessert-menu' ||
    layout === 'sakura-story' ||
    layout === 'pure-black'
      ? resolveSendButtonColor(layout, sendButtonColor)
      : undefined`,
        'send-btn-color-gate',
      ],
    ],
    'input',
  )

  let s = fs.readFileSync(file, 'utf8')
  const crlf = s.includes('\r\n')
  if (crlf) s = s.replace(/\r\n/g, '\n')
  if (!s.includes("layout === 'pure-black'")) {
    // find dessert-menu composer start to insert before it, or after sakura block
    const marker = `\n  if (layout === 'dessert-menu') {`
    const idx = s.indexOf(marker)
    if (idx < 0) {
      console.error('dessert composer marker missing')
      process.exit(1)
    }
    const insert = `
  if (layout === 'pure-black') {
    const [pureBlackFocused, setPureBlackFocused] = useState(false)
    const handlePureBlackSend = () => {
      if (sendBusy || !planeCanAct || !hasDraft) return
      onSend()
    }
    return (
      <div
        className="relative flex w-full items-end gap-1.5 px-2 py-2"
        style={{
          background: PURE_BLACK.bg,
          minHeight: PURE_BLACK.inputH,
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          fontFamily: PURE_BLACK.font,
          borderTop: \`1px solid \${PURE_BLACK.line}\`,
          boxShadow: 'none',
        }}
        data-wx-pure-black-composer=""
      >
        <PureBlackPlusBtn onClick={onTogglePlus} active={plusMenuOpen} />
        <PureBlackIconBtn aria-label="拍摄" onClick={() => onQuickCamera?.()}>
          <Camera size={20} strokeWidth={1.4} color={PURE_BLACK.white} aria-hidden />
        </PureBlackIconBtn>

        <div
          className="relative box-border flex min-w-0 flex-1 items-center overflow-hidden"
          style={{
            height: PURE_BLACK.composerH,
            minHeight: PURE_BLACK.composerH,
            ...pureBlackSurface(PURE_BLACK.elevate, {
              radius: PURE_BLACK.composerRadius,
              border: pureBlackFocused ? PURE_BLACK.white : PURE_BLACK.line,
            }),
            transition: \`border-color \${PURE_BLACK.panelMs}ms linear\`,
          }}
        >
          {inputMode === 'voice' ? (
            <motion.button
              type="button"
              onPointerDown={onVoicePointerDown}
              onPointerMove={onVoicePointerMove}
              onPointerUp={onVoicePointerUp}
              onPointerCancel={onVoicePointerUp}
              className="flex w-full items-center justify-center gap-1 bg-transparent px-3 outline-none"
              style={{ touchAction: 'none', minHeight: PURE_BLACK.composerH }}
            >
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="inline-block w-0.5 rounded-full"
                  style={{
                    height: 6 + ((i * 3) % 12),
                    background: PURE_BLACK.white,
                    opacity: 0.45 + (i % 3) * 0.18,
                  }}
                />
              ))}
            </motion.button>
          ) : (
            <WeChatComposerField
              ref={textareaRef}
              className="min-w-0 w-full resize-none bg-transparent px-3 outline-none"
              maxHeightPx={WECHAT_COMPOSER_MAX_HEIGHT_PX}
              style={{
                ...composerTextareaStyle(),
                ...pureBlackFontStyle({ color: PURE_BLACK.ink, fontSize: 15 }),
                minHeight: WECHAT_COMPOSER_LINE_HEIGHT_PX,
                paddingTop: 8,
                paddingBottom: 8,
                lineHeight: \`\${WECHAT_COMPOSER_LINE_HEIGHT_PX}px\`,
              }}
              placeholder="输入消息"
              aria-label="输入消息"
              value={draft}
              onChange={onDraftChange}
              onKeyDown={onComposerKeyDown}
              onFocus={() => setPureBlackFocused(true)}
              onBlur={() => setPureBlackFocused(false)}
            />
          )}
        </div>

        <PureBlackIconBtn
          aria-label={emojiPanelOpen ? '键盘' : '表情'}
          onClick={onEmojiOrKeyboardClick}
        >
          {emojiPanelOpen ? (
            <Keyboard size={20} strokeWidth={1.4} color={PURE_BLACK.white} aria-hidden />
          ) : (
            <Smile size={20} strokeWidth={1.4} color={PURE_BLACK.white} aria-hidden />
          )}
        </PureBlackIconBtn>
        <PureBlackIconBtn aria-label="语音输入" onClick={onToggleInputMode}>
          <Mic
            size={20}
            strokeWidth={1.4}
            color={inputMode === 'voice' ? PURE_BLACK.white : PURE_BLACK.muted}
            aria-hidden
          />
        </PureBlackIconBtn>
        <PureBlackSendBtn
          onClick={handlePureBlackSend}
          disabled={sendBusy || !planeCanAct || !hasDraft}
        />
      </div>
    )
  }
`
    s = s.slice(0, idx) + insert + s.slice(idx)
    // ensure Smile import if missing
    if (!s.includes('Smile')) {
      s = s.replace(
        /import \{([^}]+)\} from 'lucide-react'/,
        (m, inner) => {
          if (inner.includes('Smile')) return m
          return `import {${inner.replace(/\s+$/, '')}, Smile } from 'lucide-react'`
        },
      )
    }
    if (crlf) s = s.replace(/\n/g, '\r\n')
    fs.writeFileSync(file, s, 'utf8')
    console.log('ok input pure-black branch')
  } else {
    console.log('skip input branch exists')
  }
}

console.log('chrome wire done')
