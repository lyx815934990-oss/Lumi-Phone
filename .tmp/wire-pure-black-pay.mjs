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
    console.error(a.slice(0, 240))
    process.exit(1)
  }
  ctx.s = ctx.s.replace(a, b)
  console.log('ok', name)
}

/** RedPacketBubble */
{
  const ctx = load('src/phone/apps/wechat/redPacket/RedPacketBubble.tsx')
  if (!ctx.s.includes('PureBlackRedPacketBubbleFace')) {
    // import near sakura
    mustReplace(
      ctx,
      `import { SakuraStoryRedPacketBubbleFace } from '../sakuraStoryPayUi'`,
      `import { SakuraStoryRedPacketBubbleFace } from '../sakuraStoryPayUi'
import { PureBlackRedPacketBubbleFace } from '../pureBlackPayUi'`,
      'rp-bubble-import',
    )
    mustReplace(
      ctx,
      `| 'sakura-story'
    | 'pop-comic'
    | null`,
      `| 'sakura-story'
    | 'pure-black'
    | 'pop-comic'
    | null`,
      'rp-bubble-union',
    )
    mustReplace(
      ctx,
      `  if (decorativeVariant === 'sakura-story') {
    return (
      <SakuraStoryRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'pop-comic') {`,
      `  if (decorativeVariant === 'sakura-story') {
    return (
      <SakuraStoryRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'pure-black') {
    return (
      <PureBlackRedPacketBubbleFace
        remark={remark}
        kind={kind}
        perspective={isSelf ? 'outgoing' : 'incoming'}
      />
    )
  }

  if (decorativeVariant === 'pop-comic') {`,
      'rp-bubble-branch',
    )
  }
  save(ctx)
}

/** TransferBubble */
{
  const ctx = load('src/phone/apps/wechat/transfer/TransferBubble.tsx')
  if (!ctx.s.includes('PureBlackTransferBubbleFace')) {
    mustReplace(
      ctx,
      `import { SakuraStoryTransferBubbleFace } from '../sakuraStoryPayUi'`,
      `import { SakuraStoryTransferBubbleFace } from '../sakuraStoryPayUi'
import { PureBlackTransferBubbleFace } from '../pureBlackPayUi'`,
      'tf-bubble-import',
    )
    // both union occurrences
    ctx.s = ctx.s.replaceAll(
      `| 'sakura-story'\n    | 'pop-comic'`,
      `| 'sakura-story'\n    | 'pure-black'\n    | 'pop-comic'`,
    )
    console.log('ok tf-bubble-unions')
    mustReplace(
      ctx,
      `  if (decorativeVariant === 'sakura-story') {
    return (
      <SakuraStoryTransferBubbleFace`,
      `  if (decorativeVariant === 'pure-black') {
    return (
      <PureBlackTransferBubbleFace
        status={status}
        amountYuan={amountYuan}
        remark={remark}
        perspective={perspective}
      />
    )
  }
  if (decorativeVariant === 'sakura-story') {
    return (
      <SakuraStoryTransferBubbleFace`,
      'tf-bubble-branch',
    )
  }
  save(ctx)
}

/** ChatRows decorativeVariant */
for (const file of [
  'src/phone/apps/wechat/redPacket/RedPacketChatRow.tsx',
  'src/phone/apps/wechat/transfer/TransferChatRow.tsx',
]) {
  const ctx = load(file)
  mustReplace(
    ctx,
    `: bubble.bubbleTailStyle === 'sakura-story' || bubble.messengerBubbleStyle === 'sakura-story'
              ? ('sakura-story' as const)
              : bubble.bubbleTailStyle === 'pop-comic' || bubble.messengerBubbleStyle === 'pop-comic'
                ? ('pop-comic' as const)
                : null`,
    `: bubble.bubbleTailStyle === 'sakura-story' || bubble.messengerBubbleStyle === 'sakura-story'
              ? ('sakura-story' as const)
              : bubble.bubbleTailStyle === 'pure-black' || bubble.messengerBubbleStyle === 'pure-black'
                ? ('pure-black' as const)
              : bubble.bubbleTailStyle === 'pop-comic' || bubble.messengerBubbleStyle === 'pop-comic'
                ? ('pop-comic' as const)
                : null`,
    file.includes('Red') ? 'rp-row-variant' : 'tf-row-variant',
  )
  save(ctx)
}

/** ChatRoom open modal */
{
  const ctx = load('src/phone/apps/wechat/ChatRoom.tsx')
  if (!ctx.s.includes('PureBlackRedPacketOpenModal')) {
    mustReplace(
      ctx,
      `import {
  PURE_BLACK,
  PURE_BLACK_PLUS_MENU_HEIGHT_PX,
  PureBlackFontFaces,
  PureBlackRoomBackdrop,
  pureBlackCssVars,
} from './wechatBubblePureBlackUi'`,
      `import {
  PURE_BLACK,
  PURE_BLACK_PLUS_MENU_HEIGHT_PX,
  PureBlackFontFaces,
  PureBlackRoomBackdrop,
  pureBlackCssVars,
} from './wechatBubblePureBlackUi'
import { PureBlackRedPacketOpenModal } from './pureBlackPayUi'`,
      'room-pay-import',
    )
    mustReplace(
      ctx,
      `                    : sakuraStoryActive
                      ? SakuraStoryRedPacketOpenModal
                      : popComicActive
                        ? PopComicRedPacketOpenModal
                        : RedPacketModal`,
      `                    : sakuraStoryActive
                      ? SakuraStoryRedPacketOpenModal
                      : pureBlackActive
                        ? PureBlackRedPacketOpenModal
                      : popComicActive
                        ? PopComicRedPacketOpenModal
                        : RedPacketModal`,
      'room-rp-modal',
    )
    mustReplace(
      ctx,
      `                  : sakuraStoryActive
                    ? 'rp-sakura'
                    : popComicActive
                      ? 'rp-pop'
                      : 'rp'`,
      `                  : sakuraStoryActive
                    ? 'rp-sakura'
                    : pureBlackActive
                      ? 'rp-pure-black'
                    : popComicActive
                      ? 'rp-pop'
                      : 'rp'`,
      'room-rp-key',
    )
  }
  save(ctx)
}

/** Helper to patch pay pages that use sakura chain */
function patchPayDetect(file, opts = {}) {
  const ctx = load(file)
  if (ctx.s.includes('isPureBlackPresetActive') && ctx.s.includes('const pureBlack =')) {
    console.log('skip detect', file)
    save(ctx)
    return ctx
  }
  if (!ctx.s.includes("from '../wechatBubblePureBlackUi'") && !ctx.s.includes('from "../wechatBubblePureBlackUi"')) {
    if (ctx.s.includes("from '../wechatBubbleSakuraStoryUi'")) {
      mustReplace(
        ctx,
        `from '../wechatBubbleSakuraStoryUi'`,
        `from '../wechatBubbleSakuraStoryUi'
import { PURE_BLACK, isPureBlackPresetActive, pureBlackSurface } from '../wechatBubblePureBlackUi'`,
        file + '-ui-import',
      )
    }
  }
  // detect: after sakura =
  if (ctx.s.includes('isSakuraStoryPresetActive') && !ctx.s.includes('const pureBlack =')) {
    // common pattern in RedPacketPage etc
    const patterns = [
      [
        `const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(state.wechatTheme)`,
        `const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(state.wechatTheme)
  const pureBlack = !y2k && !dessert && !pool && !morandi && !sakura && isPureBlackPresetActive(state.wechatTheme)`,
      ],
      [
        `const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(customState.wechatTheme)`,
        `const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(customState.wechatTheme)
  const pureBlack = !y2k && !dessert && !pool && !morandi && !sakura && isPureBlackPresetActive(customState.wechatTheme)`,
      ],
    ]
    let hit = false
    for (const [a, b] of patterns) {
      if (ctx.s.includes(a)) {
        mustReplace(ctx, a, b, file + '-detect')
        hit = true
        break
      }
    }
    if (!hit) console.log('WARN detect pattern', file)
  }
  save(ctx)
  return ctx
}

for (const f of [
  'src/phone/apps/wechat/redPacket/RedPacketPage.tsx',
  'src/phone/apps/wechat/redPacket/RedPacketDetailPage.tsx',
  'src/phone/apps/wechat/redPacket/RedPacketHistoryPage.tsx',
  'src/phone/apps/wechat/redPacket/PasswordPaymentSheet.tsx',
  'src/phone/apps/wechat/transfer/TransferPasswordSheet.tsx',
]) {
  patchPayDetect(f)
}

/** TransferPage / TransferDetailPage — theme map */
for (const file of [
  'src/phone/apps/wechat/transfer/TransferPage.tsx',
  'src/phone/apps/wechat/transfer/TransferDetailPage.tsx',
]) {
  const ctx = load(file)
  if (!ctx.s.includes('PureBlackPayPageShell')) {
    mustReplace(
      ctx,
      `import { SakuraStoryNumericKeyboard, SakuraStoryPayPageShell, SakuraStoryTransferClaimActions } from '../sakuraStoryPayUi'`,
      `import { SakuraStoryNumericKeyboard, SakuraStoryPayPageShell, SakuraStoryTransferClaimActions } from '../sakuraStoryPayUi'
import {
  PureBlackNumericKeyboard,
  PureBlackPayPageShell,
  PureBlackTransferClaimActions,
} from '../pureBlackPayUi'`,
      file + '-pay-import',
    )
  }
  if (!ctx.s.includes('isPureBlackPresetActive')) {
    if (ctx.s.includes("from '../wechatBubbleSakuraStoryUi'")) {
      mustReplace(
        ctx,
        `from '../wechatBubbleSakuraStoryUi'`,
        `from '../wechatBubbleSakuraStoryUi'
import { PURE_BLACK, isPureBlackPresetActive, pureBlackSurface } from '../wechatBubblePureBlackUi'`,
        file + '-ui-import',
      )
    }
  }
  // find sakura detect
  if (!ctx.s.includes('const pureBlack =')) {
    // Transfer pages may use different variable names - grep-like
    const m = ctx.s.match(/const sakura = [^\n]+/)
    if (m) {
      mustReplace(
        ctx,
        m[0],
        `${m[0]}
  const pureBlack = !y2k && !dessert && !pool && !morandi && !sakura && isPureBlackPresetActive(state.wechatTheme)`,
        file + '-detect',
      )
    } else {
      console.log('WARN no sakura const', file)
    }
  }
  // theme object
  if (!ctx.s.includes('Shell: PureBlackPayPageShell')) {
    mustReplace(
      ctx,
      `        ? { Shell: SakuraStoryPayPageShell, Kb: SakuraStoryNumericKeyboard, shapeRp: 'petal' as const, shapeTf: 'round' as const, accent: SAKURA_STORY.accent, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, font: SAKURA_STORY.font, surface: (bg?: string) => sakuraStorySurface(bg ?? SAKURA_STORY.glass, { radius: 20 }), enRp: 'SAKURA', enTf: 'TANZAKU', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: SakuraStoryTransferClaimActions }`,
      `        ? { Shell: SakuraStoryPayPageShell, Kb: SakuraStoryNumericKeyboard, shapeRp: 'petal' as const, shapeTf: 'round' as const, accent: SAKURA_STORY.accent, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, font: SAKURA_STORY.font, surface: (bg?: string) => sakuraStorySurface(bg ?? SAKURA_STORY.glass, { radius: 20 }), enRp: 'SAKURA', enTf: 'TANZAKU', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: SakuraStoryTransferClaimActions }
        : pureBlack
        ? { Shell: PureBlackPayPageShell, Kb: PureBlackNumericKeyboard, shapeRp: 'round' as const, shapeTf: 'round' as const, accent: PURE_BLACK.white, muted: PURE_BLACK.muted, ink: PURE_BLACK.ink, font: PURE_BLACK.font, surface: (bg?: string) => pureBlackSurface(bg ?? PURE_BLACK.elevate, { radius: PURE_BLACK.radius }), enRp: 'GIFT', enTf: 'LEDGER', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: PureBlackTransferClaimActions }`,
      file + '-theme-map',
    )
  }
  // ensure ternary condition includes pureBlack before falling through — the map above inserts after sakura ternary value; need the condition chain too
  // look for `: sakura ?` pattern leading into the sakura object
  if (ctx.s.includes(': sakura\n        ? { Shell: SakuraStoryPayPageShell') || ctx.s.includes(': sakura ? { Shell: SakuraStoryPayPageShell')) {
    // already handled by replacing the object; but need `: pureBlack ?` after sakura object which we did via replacing the sakura object line ending
  }
  save(ctx)
}

/** Password sheets theme map */
for (const file of [
  'src/phone/apps/wechat/redPacket/PasswordPaymentSheet.tsx',
  'src/phone/apps/wechat/transfer/TransferPasswordSheet.tsx',
]) {
  const ctx = load(file)
  if (!ctx.s.includes('PureBlackPinDots')) {
    const payImport =
      file.includes('PasswordPayment')
        ? `import { PureBlackNumericKeyboard, PureBlackPinDots } from '../pureBlackPayUi'`
        : `import { PureBlackNumericKeyboard, PureBlackPinDots } from '../pureBlackPayUi'`
    if (!ctx.s.includes("from '../pureBlackPayUi'")) {
      mustReplace(
        ctx,
        `from '../sakuraStoryPayUi'`,
        `from '../sakuraStoryPayUi'\n${payImport}`,
        file + '-pay-import',
      )
    }
  }
  if (!ctx.s.includes("scope: 'pure-black'")) {
    mustReplace(
      ctx,
      `? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="petal" onKey={onKey} />, amountColor: SAKURA_STORY.ink }`,
      `? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="petal" onKey={onKey} />, amountColor: SAKURA_STORY.ink }
        : pureBlack
        ? { scope: 'pure-black', surface: pureBlackSurface(PURE_BLACK.surface, { radius: 28 }), font: PURE_BLACK.font, muted: PURE_BLACK.muted, ink: PURE_BLACK.ink, accent: PURE_BLACK.white, ease: PURE_BLACK.springEase, Pin: PureBlackPinDots, Kb: () => <PureBlackNumericKeyboard variant="pin" onKey={onKey} />, amountColor: PURE_BLACK.white }`,
      file + '-theme-a',
    )
  }
  // transfer password may use slightly different sakura object (no ink / different shape)
  if (!ctx.s.includes("scope: 'pure-black'") && ctx.s.includes("scope: 'sakura-story'")) {
    mustReplace(
      ctx,
      `? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="round" onKey={onKey} />, amountColor: SAKURA_STORY.accent }`,
      `? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="round" onKey={onKey} />, amountColor: SAKURA_STORY.accent }
        : pureBlack
        ? { scope: 'pure-black', surface: pureBlackSurface(PURE_BLACK.surface, { radius: 28 }), font: PURE_BLACK.font, muted: PURE_BLACK.muted, accent: PURE_BLACK.white, ease: PURE_BLACK.springEase, Pin: PureBlackPinDots, Kb: () => <PureBlackNumericKeyboard variant="pin" onKey={onKey} />, amountColor: PURE_BLACK.white }`,
      file + '-theme-b',
    )
  }
  // data attr
  if (!ctx.s.includes("th.scope === 'pure-black'")) {
    mustReplace(
      ctx,
      `data-wx-sakura-story-scope={th.scope === 'sakura-story' ? '1' : undefined}`,
      `data-wx-sakura-story-scope={th.scope === 'sakura-story' ? '1' : undefined}
              data-wx-pure-black-scope={th.scope === 'pure-black' ? '1' : undefined}`,
      file + '-data',
    )
  }
  save(ctx)
}

console.log('pay wire done')
