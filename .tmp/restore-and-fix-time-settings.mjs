import fs from 'fs'

const target = 'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
const history =
  'C:/Users/Administrator/AppData/Roaming/Cursor/User/History/141d9d1f/Dd1N.tsx'
const recovered =
  'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.recovered.tsx'

let s = fs.readFileSync(history, 'utf8')

function mustReplace(oldStr, newStr, label) {
  if (!s.includes(oldStr)) {
    console.error('MISSING', label)
    console.error(oldStr.slice(0, 200))
    process.exit(1)
  }
  const count = s.split(oldStr).length - 1
  s = s.split(oldStr).join(newStr)
  console.log('ok', label, 'x' + count)
}

// 1) classic default ink palette + black switch
mustReplace(
  `/** 柔和黑白：炭黑 / 雾灰，避免纯黑硬边 */
const ink = {
  soft: '#3a3a3a',
  mid: '#5c5c5c',
  mute: '#8a8a8a',
  line: '#e8e8e8',
  wash: '#f4f4f4',
  card: '#fafafa',
  sheet: '#f6f6f6',
  hint: '#6e6e6e',
} as const

function WxSwitch({
  on,
  onToggle,
  disabled,
}: {
  on: boolean
  onToggle: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={onToggle}
      className="relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200 disabled:opacity-45"
      style={{ backgroundColor: on ? ink.soft : '#d4d4d4' }}
    >
      <span
        className="absolute top-1 h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-[left] duration-200 ease-out"
        style={{ left: on ? 26 : 4 }}
      />
    </button>
  )
}`,
  `/** 默认主题：对齐全局「时间同步」页的微信设置风（白卡片 / 浅灰底 / 黑字） */
const ink = {
  soft: '#111111',
  mid: '#333333',
  mute: '#888888',
  line: '#e5e5e5',
  wash: '#f9f9f9',
  card: '#ffffff',
  sheet: '#f9f9f9',
  hint: '#888888',
} as const

function WxSwitch({
  on,
  onToggle,
  disabled,
}: {
  on: boolean
  onToggle: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={onToggle}
      className="relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200 disabled:opacity-45"
      style={{ backgroundColor: on ? '#000000' : '#cccccc' }}
    >
      <span
        className="absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-[left] duration-200 ease-out"
        style={{ left: on ? 26 : 4 }}
      />
    </button>
  )
}`,
  'ink+switch',
)

mustReplace(
  `className="w-full max-w-[360px] overflow-hidden rounded-[28px] border bg-white shadow-[0_18px_48px_rgba(0,0,0,0.10)]"`,
  `className="w-full max-w-[360px] overflow-hidden rounded-[16px] border bg-white shadow-[0_16px_48px_rgba(0,0,0,0.12)]"`,
  'dialog-shell',
)

mustReplace(
  `style={{ backgroundColor: ink.soft }}
    >
      {children}
    </Pressable>
  )
}

function TimeUnsavedDialog`,
  `style={{ backgroundColor: '#000000' }}
    >
      {children}
    </Pressable>
  )
}

function TimeUnsavedDialog`,
  'primary-btn-black',
)

// 2) system mode display must use wall clock
mustReplace(
  `  // currentTimeMs 每秒 tick，带动自定义时钟按倍率刷新展示
  const displayLiveMs = useMemo(() => {
    if (lockedByStory || form.mode === 'custom') {
      return resolveWeChatCurrentTimeMs(form)
    }
    return currentTimeMs
  }, [currentTimeMs, form, lockedByStory])`,
  `  // currentTimeMs 每秒 tick；system 模式必须走墙钟，勿回落到库里未保存的 custom 基点
  const displayLiveMs = useMemo(() => {
    if (lockedByStory || form.mode === 'custom') {
      return resolveWeChatCurrentTimeMs(form)
    }
    return Date.now()
  }, [currentTimeMs, form, lockedByStory])`,
  'displayLiveMs',
)

// 3) classic default card radius fallbacks (theme keep their own)
mustReplace(
  `: 'rounded-[22px] shadow-[0_1px_4px_rgba(0,0,0,0.03)]'`,
  `: 'rounded-[14px] border border-[#e5e5e5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]'`,
  'card-radius',
)

mustReplace(
  `: 'rounded-t-[32px] shadow-[0_-14px_48px_rgba(0,0,0,0.08)]'`,
  `: 'rounded-t-[24px] shadow-[0_-12px_48px_rgba(0,0,0,0.12)]'`,
  'sheet-radius',
)

// 4) dessert token wiring gaps in Dd1N if missing sheetBg etc.
if (!s.includes('dessertMenuChrome\n          ? DESSERT_MENU.bg') && s.includes('popComicChrome\n        ? POP_COMIC.yellow\n        : summerPoolChrome')) {
  mustReplace(
    `popComicChrome
        ? POP_COMIC.yellow
        : summerPoolChrome
          ? SUMMER_POOL.bgTop`,
    `popComicChrome
        ? POP_COMIC.yellow
        : dessertMenuChrome
          ? DESSERT_MENU.bg
        : summerPoolChrome
          ? SUMMER_POOL.bgTop`,
    'dessert-sheetBg',
  )
}

if (s.includes(`popComicChrome
        ? POP_COMIC.ink
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'`) && !s.includes('dessertMenuChrome\n          ? DESSERT_MENU.border')) {
  // sheetBorder + cardBorder appear twice similarly — do carefully with unique contexts
  mustReplace(
    `const sheetBorder = otomeChrome
    ? OTOME.softPink
    : y2kJellyChrome
      ? Y2K_JELLY.pink
      : popComicChrome
        ? POP_COMIC.ink
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'`,
    `const sheetBorder = otomeChrome
    ? OTOME.softPink
    : y2kJellyChrome
      ? Y2K_JELLY.pink
      : popComicChrome
        ? POP_COMIC.ink
        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'`,
    'dessert-sheetBorder',
  )
  mustReplace(
    `const cardBorder = otomeChrome
    ? OTOME.softStroke
    : y2kJellyChrome
      ? 'rgba(255,126,200,0.35)'
      : popComicChrome
        ? POP_COMIC.ink
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'`,
    `const cardBorder = otomeChrome
    ? OTOME.softStroke
    : y2kJellyChrome
      ? 'rgba(255,126,200,0.35)'
      : popComicChrome
        ? POP_COMIC.ink
        : dessertMenuChrome
          ? DESSERT_MENU.border
        : summerPoolChrome
          ? 'rgba(255,255,255,0.55)'`,
    'dessert-cardBorder',
  )
}

if (s.includes(`popComicChrome
        ? POP_COMIC.white
        : summerPoolChrome
          ? SUMMER_POOL.glass`) && !s.includes('dessertMenuChrome\n          ? DESSERT_MENU.white')) {
  mustReplace(
    `popComicChrome
        ? POP_COMIC.white
        : summerPoolChrome
          ? SUMMER_POOL.glass`,
    `popComicChrome
        ? POP_COMIC.white
        : dessertMenuChrome
          ? DESSERT_MENU.white
        : summerPoolChrome
          ? SUMMER_POOL.glass`,
    'dessert-cardBg',
  )
}

if (s.includes(`: '#fff'
  const washBg`) || s.includes(`: '#fff'\n  const washBg`)) {
  mustReplace(`: '#fff'\n  const washBg`, `: ink.card\n  const washBg`, 'cardBg-fallback')
}

// Prefer sakura from recovered if history lacks it
if (!s.includes('sakuraStoryChrome') && fs.existsSync(recovered)) {
  console.log('NOTE: history lacks sakura; keeping Dd1N base without sakura for encoding safety')
}

fs.writeFileSync(target, s, 'utf8')
console.log('wrote', target, 'lines', s.split('\n').length)

// cleanup temp recovered
for (const p of [recovered]) {
  if (fs.existsSync(p)) fs.unlinkSync(p)
}
console.log('done')
