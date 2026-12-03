/**
 * Patch PasswordPaymentSheet / TransferPasswordSheet / RedPacketPage /
 * TransferPage / RedPacketDetailPage / RedPacketHistoryPage / TransferDetailPage
 * to support summer-pool, morandi-fog, sakura-story, pop-comic like dessert.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('src/phone/apps/wechat')

function insertAfter(src, needle, insert) {
  const i = src.indexOf(needle)
  if (i < 0) throw new Error('needle not found: ' + needle.slice(0, 80))
  return src.slice(0, i + needle.length) + insert + src.slice(i + needle.length)
}

function ensureImport(src, importLine) {
  if (src.includes(importLine.trim())) return src
  // insert after last import block start
  const m = src.match(/^import .+$/m)
  if (!m) return importLine + '\n' + src
  // after dessert/y2k imports area - append near top imports
  const lastImport = [...src.matchAll(/^import[\s\S]*? from ['"][^'"]+['"]\s*\n/gm)].pop()
  if (!lastImport) return importLine + '\n' + src
  const idx = lastImport.index + lastImport[0].length
  return src.slice(0, idx) + importLine + '\n' + src.slice(idx)
}

const themeDetect = `
  const pool = !y2k && !dessert && isSummerPoolPresetActive(state.wechatTheme)
  const morandi = !y2k && !dessert && !pool && isMorandiFogPresetActive(state.wechatTheme)
  const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(state.wechatTheme)
  const pop = !y2k && !dessert && !pool && !morandi && !sakura && isPopComicPresetActive(state.wechatTheme)
`

// ---------- PasswordPaymentSheet (red packet) ----------
{
  let f = path.join(root, 'redPacket/PasswordPaymentSheet.tsx')
  let s = fs.readFileSync(f, 'utf8')
  const imports = `
import { SummerPoolNumericKeyboard, SummerPoolPinDots } from '../summerPoolPayUi'
import { MorandiFogNumericKeyboard, MorandiFogPinDots } from '../morandiFogPayUi'
import { SakuraStoryNumericKeyboard, SakuraStoryPinDots } from '../sakuraStoryPayUi'
import { PopComicNumericKeyboard, PopComicPinDots } from '../popComicPayUi'
import { SUMMER_POOL, summerPoolGlassSurface, isSummerPoolPresetActive } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, morandiFogGlassSurface, isMorandiFogPresetActive } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, sakuraStorySurface, isSakuraStoryPresetActive } from '../wechatBubbleSakuraStoryUi'
import { POP_COMIC, popComicHardSurface, isPopComicPresetActive } from '../wechatBubblePopComicUi'
`
  if (!s.includes('isSummerPoolPresetActive')) {
    s = insertAfter(s, `} from '../wechatBubbleDessertMenuUi'\n`, imports)
  }
  if (!s.includes('const pool =')) {
    s = s.replace(
      `const dessert = !y2k && isDessertMenuPresetActive(state.wechatTheme)`,
      `const dessert = !y2k && isDessertMenuPresetActive(state.wechatTheme)` + themeDetect,
    )
  }

  const themedSheets = `
  const themedPin = pool
    ? { scope: 'summer-pool', surface: summerPoolGlassSurface(SUMMER_POOL.glass, { radius: 28 }), font: SUMMER_POOL.font, muted: SUMMER_POOL.muted, ink: SUMMER_POOL.ink, accent: SUMMER_POOL.primary, ease: SUMMER_POOL.springEase, Pin: SummerPoolPinDots, Kb: () => <SummerPoolNumericKeyboard variant="pin" shape="ring" onKey={onKey} />, amountColor: SUMMER_POOL.ink }
    : morandi
      ? { scope: 'morandi-fog', surface: morandiFogGlassSurface(MORANDI_FOG.panel, { radius: 28 }), font: MORANDI_FOG.font, muted: MORANDI_FOG.muted, ink: MORANDI_FOG.ink, accent: MORANDI_FOG.fogBlue, ease: MORANDI_FOG.springEase, Pin: MorandiFogPinDots, Kb: () => <MorandiFogNumericKeyboard variant="pin" shape="soft" onKey={onKey} />, amountColor: MORANDI_FOG.ink }
      : sakura
        ? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="petal" onKey={onKey} />, amountColor: SAKURA_STORY.ink }
        : pop
          ? { scope: 'pop-comic', surface: popComicHardSurface(POP_COMIC.white, { radius: 6 }), font: POP_COMIC.font, muted: POP_COMIC.muted, ink: POP_COMIC.ink, accent: POP_COMIC.primary, ease: [0.2, 0.9, 0.3, 1], Pin: PopComicPinDots, Kb: () => <PopComicNumericKeyboard variant="pin" shape="boom" onKey={onKey} />, amountColor: POP_COMIC.ink }
          : null

  if (themedPin) {
    const th = themedPin
    const Pin = th.Pin
    return (
      <AnimatePresence>
        {open ? (
          <motion.div
            key={'pwd-sheet-' + th.scope}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex flex-col justify-end"
            style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)' }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: th.ease as any }}
              className="rounded-t-[28px] px-5 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-5"
              style={{
                ...th.surface,
                fontFamily: th.font,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
              data-wx-summer-pool-scope={th.scope === 'summer-pool' ? '1' : undefined}
              data-wx-morandi-fog-scope={th.scope === 'morandi-fog' ? '1' : undefined}
              data-wx-sakura-story-scope={th.scope === 'sakura-story' ? '1' : undefined}
              data-wx-pop-comic-scope={th.scope === 'pop-comic' ? '1' : undefined}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="mb-1 text-center text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>
                SECURE PAY
              </div>
              <div className="text-center text-[15px]" style={{ color: th.muted }}>
                支付金额 · AMOUNT
              </div>
              <div className="mt-2 text-center text-[48px] font-bold tabular-nums leading-none" style={{ color: th.amountColor }}>
                <span style={{ color: th.accent, fontSize: '0.55em' }}>¥</span>
                {fmt}
              </div>
              <Pin filled={pin.length} />
              <div className="mt-7">{th.Kb()}</div>
              <Pressable type="button" onClick={onClose} className="mt-4 w-full py-3 text-center text-[14px] font-semibold" style={{ color: th.muted }}>
                取消
              </Pressable>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    )
  }
`

  if (!s.includes('themedPin')) {
    s = s.replace(
      `  if (dessert) {`,
      themedSheets + `\n  if (dessert) {`,
    )
  }

  fs.writeFileSync(f, s)
  console.log('patched PasswordPaymentSheet')
}

// ---------- TransferPasswordSheet ----------
{
  let f = path.join(root, 'transfer/TransferPasswordSheet.tsx')
  let s = fs.readFileSync(f, 'utf8')
  const imports = `
import { SummerPoolNumericKeyboard, SummerPoolPinDots } from '../summerPoolPayUi'
import { MorandiFogNumericKeyboard, MorandiFogPinDots } from '../morandiFogPayUi'
import { SakuraStoryNumericKeyboard, SakuraStoryPinDots } from '../sakuraStoryPayUi'
import { PopComicNumericKeyboard, PopComicPinDots } from '../popComicPayUi'
import { SUMMER_POOL, summerPoolGlassSurface, isSummerPoolPresetActive } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, morandiFogGlassSurface, isMorandiFogPresetActive } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, sakuraStorySurface, isSakuraStoryPresetActive } from '../wechatBubbleSakuraStoryUi'
import { POP_COMIC, popComicHardSurface, isPopComicPresetActive } from '../wechatBubblePopComicUi'
`
  if (!s.includes('isSummerPoolPresetActive')) {
    s = insertAfter(s, `} from '../wechatBubbleDessertMenuUi'\n`, imports)
  }
  if (!s.includes('const pool =')) {
    s = s.replace(
      `const dessert = !y2k && isDessertMenuPresetActive(state.wechatTheme)`,
      `const dessert = !y2k && isDessertMenuPresetActive(state.wechatTheme)` + themeDetect,
    )
  }

  const themedSheets = `
  const themedPin = pool
    ? { scope: 'summer-pool', surface: summerPoolGlassSurface(SUMMER_POOL.glass, { radius: 28 }), font: SUMMER_POOL.font, muted: SUMMER_POOL.muted, accent: SUMMER_POOL.primary, ease: SUMMER_POOL.springEase, Pin: SummerPoolPinDots, Kb: () => <SummerPoolNumericKeyboard variant="pin" shape="droplet" onKey={onKey} />, amountColor: SUMMER_POOL.primary }
    : morandi
      ? { scope: 'morandi-fog', surface: morandiFogGlassSurface(MORANDI_FOG.panel, { radius: 28 }), font: MORANDI_FOG.font, muted: MORANDI_FOG.muted, accent: MORANDI_FOG.fogBlue, ease: MORANDI_FOG.springEase, Pin: MorandiFogPinDots, Kb: () => <MorandiFogNumericKeyboard variant="pin" shape="flat" onKey={onKey} />, amountColor: MORANDI_FOG.fogBlue }
      : sakura
        ? { scope: 'sakura-story', surface: sakuraStorySurface(SAKURA_STORY.glass, { radius: 28 }), font: SAKURA_STORY.font, muted: SAKURA_STORY.muted, accent: SAKURA_STORY.accent, ease: SAKURA_STORY.springEase, Pin: SakuraStoryPinDots, Kb: () => <SakuraStoryNumericKeyboard variant="pin" shape="round" onKey={onKey} />, amountColor: SAKURA_STORY.accent }
        : pop
          ? { scope: 'pop-comic', surface: popComicHardSurface(POP_COMIC.white, { radius: 6 }), font: POP_COMIC.font, muted: POP_COMIC.muted, accent: POP_COMIC.primary, ease: [0.2, 0.9, 0.3, 1], Pin: PopComicPinDots, Kb: () => <PopComicNumericKeyboard variant="pin" shape="square" onKey={onKey} />, amountColor: POP_COMIC.primary }
          : null

  if (themedPin) {
    const th = themedPin
    const Pin = th.Pin
    return (
      <AnimatePresence>
        {open ? (
          <motion.div
            key={'transfer-pwd-' + th.scope}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex flex-col justify-end"
            style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)' }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: th.ease as any }}
              className="rounded-t-[28px] px-5 pb-[max(16px,env(safe-area-inset-bottom,0px))] pt-5"
              style={{
                ...th.surface,
                fontFamily: th.font,
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
              data-wx-summer-pool-scope={th.scope === 'summer-pool' ? '1' : undefined}
              data-wx-morandi-fog-scope={th.scope === 'morandi-fog' ? '1' : undefined}
              data-wx-sakura-story-scope={th.scope === 'sakura-story' ? '1' : undefined}
              data-wx-pop-comic-scope={th.scope === 'pop-comic' ? '1' : undefined}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="mb-1 text-center text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>
                SECURE PAY
              </div>
              <div className="text-center text-[15px]" style={{ color: th.muted }}>支付金额</div>
              <div className="mt-2 text-center text-[48px] font-bold tabular-nums leading-none" style={{ color: th.amountColor }}>
                <span style={{ fontSize: '0.55em' }}>¥</span>
                {fmt}
              </div>
              <Pin filled={pin.length} />
              <div className="mt-7">{th.Kb()}</div>
              <Pressable type="button" onClick={onClose} className="mt-3 w-full py-2 text-center text-[14px] font-semibold" style={{ color: th.muted }}>
                取消
              </Pressable>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    )
  }
`

  if (!s.includes('themedPin')) {
    s = s.replace(`  if (dessert) {`, themedSheets + `\n  if (dessert) {`)
  }
  fs.writeFileSync(f, s)
  console.log('patched TransferPasswordSheet')
}

console.log('password sheets done')
