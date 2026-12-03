import fs from 'fs'

const file = 'src/phone/apps/wechat/voiceInput/ChatInputBar.tsx'
let s = fs.readFileSync(file, 'utf8')
const crlf = s.includes('\r\n')
if (crlf) s = s.replace(/\r\n/g, '\n')

if (s.includes('data-wx-pure-black-composer')) {
  console.log('composer already present')
  process.exit(0)
}

const marker = `\n  if (layout === 'sakura-story') {`
const idx = s.indexOf(marker)
if (idx < 0) {
  console.error('marker missing')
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
if (crlf) s = s.replace(/\n/g, '\r\n')
fs.writeFileSync(file, s, 'utf8')
console.log('composer inserted')
