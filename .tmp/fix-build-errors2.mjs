import fs from 'fs'
import path from 'path'

const root = process.cwd()
function read(p) {
  return fs.readFileSync(path.join(root, p), 'utf8')
}
function write(p, s) {
  fs.writeFileSync(path.join(root, p), s)
  console.log('patched', p)
}

// TransferBubble: add discord to decorativeVariant on TransferBubble props
{
  const p = 'src/phone/apps/wechat/transfer/TransferBubble.tsx'
  let s = read(p)
  // Only the second occurrence (TransferBubble export) lacks discord — replace carefully
  s = s.replace(
    `decorativeVariant?:
    | 'y2k-jelly'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'pop-comic'
    | null
  onAction?: () => void
  replyPreview?: { senderName: string; content: string; onClick?: () => void }
  replyIsSelf?: boolean
}) {
  const [rec, setRec]`,
    `decorativeVariant?:
    | 'y2k-jelly'
    | 'dessert-menu'
    | 'summer-pool'
    | 'morandi-fog'
    | 'sakura-story'
    | 'pure-black'
    | 'discord'
    | 'pop-comic'
    | null
  onAction?: () => void
  replyPreview?: { senderName: string; content: string; onClick?: () => void }
  replyIsSelf?: boolean
}) {
  const [rec, setRec]`,
  )
  write(p, s)
}

// RedPacketPage: import missing Claim actions
{
  const p = 'src/phone/apps/wechat/redPacket/RedPacketPage.tsx'
  let s = read(p)
  s = s.replace(
    "import { SummerPoolNumericKeyboard, SummerPoolPayPageShell } from '../summerPoolPayUi'",
    "import { SummerPoolNumericKeyboard, SummerPoolPayPageShell, SummerPoolTransferClaimActions } from '../summerPoolPayUi'",
  )
  s = s.replace(
    "import { MorandiFogNumericKeyboard, MorandiFogPayPageShell } from '../morandiFogPayUi'",
    "import { MorandiFogNumericKeyboard, MorandiFogPayPageShell, MorandiFogTransferClaimActions } from '../morandiFogPayUi'",
  )
  s = s.replace(
    "import { SakuraStoryNumericKeyboard, SakuraStoryPayPageShell } from '../sakuraStoryPayUi'",
    "import { SakuraStoryNumericKeyboard, SakuraStoryPayPageShell, SakuraStoryTransferClaimActions } from '../sakuraStoryPayUi'",
  )
  s = s.replace(
    "import { PopComicNumericKeyboard, PopComicPayPageShell } from '../popComicPayUi'",
    "import { PopComicNumericKeyboard, PopComicPayPageShell, PopComicTransferClaimActions } from '../popComicPayUi'",
  )
  // Fix Kb never: cast
  s = s.replace(
    'const Kb = th.Kb\n    return (',
    'const Kb = th.Kb as React.ComponentType<any>\n    return (',
  )
  if (!s.includes("import React") && !s.includes("from 'react'")) {
    // already has react import
  }
  // Ensure React namespace available — file uses named imports from react
  if (!s.includes('import React') && s.includes("from 'react'")) {
    s = s.replace(
      "import { useCallback, useEffect, useMemo, useState } from 'react'",
      "import React, { useCallback, useEffect, useMemo, useState } from 'react'",
    )
  }
  write(p, s)
}

// TransferPage: same Kb cast
{
  const p = 'src/phone/apps/wechat/transfer/TransferPage.tsx'
  let s = read(p)
  if (s.includes('const Kb = th.Kb')) {
    s = s.replace(
      'const Kb = th.Kb\n    return (',
      'const Kb = th.Kb as React.ComponentType<any>\n    return (',
    )
    if (!s.includes('import React') && s.includes("from 'react'")) {
      s = s.replace(
        /import \{([^}]+)\} from 'react'/,
        (m, inner) => `import React, {${inner}} from 'react'`,
      )
    }
    write(p, s)
  } else console.log('TransferPage Kb pattern not found')
}

// ChatRoom: remove unused normalizeMessageReactions; add voiceCallOpenSignal
{
  const p = 'src/phone/apps/wechat/ChatRoom.tsx'
  let s = read(p)
  s = s.replace(
    `import {
  formatReactionsForAiHistory,
  normalizeMessageReactions,
  toggleMessageReaction,
  type MessageReaction,
} from './messageReactions'`,
    `import {
  formatReactionsForAiHistory,
  toggleMessageReaction,
  type MessageReaction,
} from './messageReactions'`,
  )

  // Add prop to destructuring after multiSelectExitSignal
  if (!s.includes('voiceCallOpenSignal')) {
    s = s.replace(
      '  multiSelectExitSignal = 0,\n  onOpenChatHistoryViewer,',
      '  multiSelectExitSignal = 0,\n  voiceCallOpenSignal = 0,\n  onOpenChatHistoryViewer,',
    )
    s = s.replace(
      '  multiSelectExitSignal?: number\n  /** 打开全屏聊天记录阅读器',
      '  multiSelectExitSignal?: number\n  /** 顶栏「更多 › 通话」：递增后打开语音通话选择面板 */\n  voiceCallOpenSignal?: number\n  /** 打开全屏聊天记录阅读器',
    )
    // Add effect near other voice call effects — after voiceCallOpen state
    const marker = '  const [voiceCallOpen, setVoiceCallOpen] = useState(false)'
    const idx = s.indexOf(marker)
    if (idx < 0) throw new Error('voiceCallOpen state not found')
    const insertAt = s.indexOf('\n', idx) + 1
    const effect = `
  useEffect(() => {
    if (!voiceCallOpenSignal) return
    setCallSheetOpen(true)
  }, [voiceCallOpenSignal])
`
    s = s.slice(0, insertAt) + effect + s.slice(insertAt)
  }
  write(p, s)
}

// ChatTimeSettingsScreen: remove unused DISCORD import
{
  const p = 'src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx'
  let s = read(p)
  s = s.replace(
    `import {
  DISCORD,
  DiscordFontFaces,`,
    `import {
  DiscordFontFaces,`,
  )
  write(p, s)
}

// dessertMenuPayUi: remove unused CSSProperties
{
  const p = 'src/phone/apps/wechat/dessertMenuPayUi.tsx'
  let s = read(p)
  s = s.replace(
    "import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'",
    "import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'",
  )
  write(p, s)
}

// morandiFogPayUi: remove unused morandiFogGlassSurface
{
  const p = 'src/phone/apps/wechat/morandiFogPayUi.tsx'
  let s = read(p)
  s = s.replace(
    `import {
  MORANDI_FOG as T,
  MorandiFogFontFaces,
  morandiFogBgGradient,
  morandiFogGlassSurface,
} from './wechatBubbleMorandiFogUi'`,
    `import {
  MORANDI_FOG as T,
  MorandiFogFontFaces,
  morandiFogBgGradient,
} from './wechatBubbleMorandiFogUi'`,
  )
  write(p, s)
}

// RedPacketHistoryPage: remove unused dessertMenuSurface
{
  const p = 'src/phone/apps/wechat/redPacket/RedPacketHistoryPage.tsx'
  let s = read(p)
  s = s.replace(
    `import {
  DESSERT_MENU,
  dessertMenuSurface,
  isDessertMenuPresetActive,
} from '../wechatBubbleDessertMenuUi'`,
    `import {
  DESSERT_MENU,
  isDessertMenuPresetActive,
} from '../wechatBubbleDessertMenuUi'`,
  )
  write(p, s)
}

// WeChatApp: remove unused discordHeaderActive
{
  const p = 'src/phone/apps/wechat/WeChatApp.tsx'
  let s = read(p)
  s = s.replace(
    "  const discordHeaderActive = chatMessengerHeaderVariant === 'discord'\n",
    '',
  )
  write(p, s)
}

// WeChatMessageBubbleRow: remove unused imports + singleLine assign
{
  const p = 'src/phone/apps/wechat/WeChatMessageBubbleRow.tsx'
  let s = read(p)
  s = s.replace(
    `  DISCORD_ENTER_TRANSITION,
  DiscordFontFaces,
  DiscordMsgMeta,`,
    `  DISCORD_ENTER_TRANSITION,
  DiscordMsgMeta,`,
  )
  s = s.replace(
    `  DessertMenuQuoteBlock,
  DessertMenuTranslateToggle,
  DessertMenuTranslationPanel,`,
    `  DessertMenuQuoteBlock,
  DessertMenuTranslationPanel,`,
  )
  s = s.replace(
    '  const singleLine = useMessageBubbleSingleLine(contentRef, messageText)\n',
    '  useMessageBubbleSingleLine(contentRef, messageText)\n',
  )
  write(p, s)
}

// Header unused icons / props / missing tokens
{
  const p = 'src/phone/apps/wechat/WeChatMessengerChatHeader.tsx'
  let s = read(p)
  const removals = [
    '  MagazinePulseNote,\n',
    '  PixelStatBars,\n',
    '  ReceiptMemberStatus,\n',
    '  SeoulClockIcon,\n',
    '  SeoulHeartIcon,\n',
    '  OtomeClockIcon,\n',
    '  OtomeEcgIcon,\n',
    '  Y2kJellyHeartIcon,\n',
    '  Y2kJellyHourglassIcon,\n',
    '  PopComicClockIcon,\n',
    '  PopComicHeartIcon,\n',
    '  DessertMenuClockIcon,\n',
    '  DessertMenuStrawberryIcon,\n',
    '  dessertMenuFontStyle,\n',
    '  SakuraStoryBudIcon,\n',
    '  SakuraStoryClockIcon,\n',
    '  PureBlackClockText,\n',
    '  PureBlackVitalsDot,\n',
    '  pureBlackCaptionStyle,\n',
    '  SummerPoolSodaCupIcon,\n',
    '  SummerPoolSunIcon,\n',
    '  MorandiFogSodaCupIcon,\n',
    '  MorandiFogSunIcon,\n',
    '  VaporHeartIcon,\n',
    '  VaporVhsClockIcon,\n',
    '  NokiaLcdBatteryIcon,\n',
  ]
  for (const r of removals) s = s.replace(r, '')

  // Prefix unused destructured props
  s = s.replace(
    `  magazinePulse,
  magazineMood,
  magazinePulseAbnormal = false,
  magazineShowAvatar = true,
  pixelMoodPct = 72,
  pixelStaminaPct = 58,`,
    `  magazinePulse: _magazinePulse,
  magazineMood: _magazineMood,
  magazinePulseAbnormal: _magazinePulseAbnormal = false,
  magazineShowAvatar = true,
  pixelMoodPct: _pixelMoodPct = 72,
  pixelStaminaPct: _pixelStaminaPct = 58,`,
  )

  s = s.replace('muted: NOKIA_LCD.muted,', 'muted: NOKIA_LCD.ink,')
  s = s.replace('popout: VAPOR.deep,', 'popout: VAPOR.bgBottom,')
  s = s.replace('popout: OTOME.cream,', 'popout: OTOME.page,')
  write(p, s)
}

console.log('phase2 done')
