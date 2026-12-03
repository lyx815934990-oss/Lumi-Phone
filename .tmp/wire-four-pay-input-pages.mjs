/**
 * Add compact themed branches for RedPacketPage / TransferPage /
 * RedPacketDetailPage / RedPacketHistoryPage / TransferDetailPage.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('src/phone/apps/wechat')

const detectSnippet = `
  const pool = !y2k && !dessert && isSummerPoolPresetActive(state.wechatTheme)
  const morandi = !y2k && !dessert && !pool && isMorandiFogPresetActive(state.wechatTheme)
  const sakura = !y2k && !dessert && !pool && !morandi && isSakuraStoryPresetActive(state.wechatTheme)
  const pop = !y2k && !dessert && !pool && !morandi && !sakura && isPopComicPresetActive(state.wechatTheme)
`

const themeImports = `
import { SummerPoolNumericKeyboard, SummerPoolPayPageShell, SummerPoolTransferClaimActions } from '../summerPoolPayUi'
import { MorandiFogNumericKeyboard, MorandiFogPayPageShell, MorandiFogTransferClaimActions } from '../morandiFogPayUi'
import { SakuraStoryNumericKeyboard, SakuraStoryPayPageShell, SakuraStoryTransferClaimActions } from '../sakuraStoryPayUi'
import { PopComicNumericKeyboard, PopComicPayPageShell, PopComicTransferClaimActions } from '../popComicPayUi'
import { SUMMER_POOL, summerPoolGlassSurface, isSummerPoolPresetActive } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, morandiFogGlassSurface, isMorandiFogPresetActive } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, sakuraStorySurface, isSakuraStoryPresetActive } from '../wechatBubbleSakuraStoryUi'
import { POP_COMIC, popComicHardSurface, isPopComicPresetActive } from '../wechatBubblePopComicUi'
`

function patchDetect(s) {
  if (s.includes('const pool =')) return s
  if (!s.includes('const dessert =')) throw new Error('no dessert detect')
  return s.replace(
    /const dessert = !y2k && isDessertMenuPresetActive\(state\.wechatTheme\)/,
    `const dessert = !y2k && isDessertMenuPresetActive(state.wechatTheme)${detectSnippet}`,
  )
}

function addImports(s, which) {
  // which: 'rp' | 'tf' | 'detail-only'
  let imp = themeImports
  if (which === 'rp') {
    imp = imp
      .replace(', SummerPoolTransferClaimActions', '')
      .replace(', MorandiFogTransferClaimActions', '')
      .replace(', SakuraStoryTransferClaimActions', '')
      .replace(', PopComicTransferClaimActions', '')
  }
  if (which === 'detail-only') {
    imp = `
import { SummerPoolPayPageShell } from '../summerPoolPayUi'
import { MorandiFogPayPageShell } from '../morandiFogPayUi'
import { SakuraStoryPayPageShell } from '../sakuraStoryPayUi'
import { PopComicPayPageShell } from '../popComicPayUi'
import { SUMMER_POOL, isSummerPoolPresetActive } from '../wechatBubbleSummerPoolUi'
import { MORANDI_FOG, isMorandiFogPresetActive } from '../wechatBubbleMorandiFogUi'
import { SAKURA_STORY, isSakuraStoryPresetActive } from '../wechatBubbleSakuraStoryUi'
import { POP_COMIC, isPopComicPresetActive } from '../wechatBubblePopComicUi'
`
  }
  if (s.includes('isSummerPoolPresetActive')) return s
  const anchor = `} from '../wechatBubbleDessertMenuUi'\n`
  const i = s.indexOf(anchor)
  if (i < 0) {
    // try after y2k import
    const a2 = `} from '../y2kJellyPayUi'\n`
    const j = s.indexOf(a2)
    if (j < 0) throw new Error('no import anchor')
    return s.slice(0, j + a2.length) + imp + s.slice(j + a2.length)
  }
  return s.slice(0, i + anchor.length) + imp + s.slice(i + anchor.length)
}

function resolveShellHelper() {
  return `
  const themedShell = pool
    ? { Shell: SummerPoolPayPageShell, Kb: SummerPoolNumericKeyboard, shapeRp: 'ring' as const, shapeTf: 'droplet' as const, accent: SUMMER_POOL.primary, muted: SUMMER_POOL.muted, ink: SUMMER_POOL.ink, font: SUMMER_POOL.font, surface: (bg?: string) => summerPoolGlassSurface(bg ?? SUMMER_POOL.glass, { radius: 20 }), enRp: 'POOL GIFT', enTf: 'BUOY PAY', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: SummerPoolTransferClaimActions }
    : morandi
      ? { Shell: MorandiFogPayPageShell, Kb: MorandiFogNumericKeyboard, shapeRp: 'soft' as const, shapeTf: 'flat' as const, accent: MORANDI_FOG.fogBlue, muted: MORANDI_FOG.muted, ink: MORANDI_FOG.ink, font: MORANDI_FOG.font, surface: (bg?: string) => morandiFogGlassSurface(bg ?? MORANDI_FOG.softWhite, { radius: 16 }), enRp: 'SOFT GIFT', enTf: 'FOG PAY', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: MorandiFogTransferClaimActions }
      : sakura
        ? { Shell: SakuraStoryPayPageShell, Kb: SakuraStoryNumericKeyboard, shapeRp: 'petal' as const, shapeTf: 'round' as const, accent: SAKURA_STORY.accent, muted: SAKURA_STORY.muted, ink: SAKURA_STORY.ink, font: SAKURA_STORY.font, surface: (bg?: string) => sakuraStorySurface(bg ?? SAKURA_STORY.glass, { radius: 20 }), enRp: 'SAKURA', enTf: 'TANZAKU', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: SakuraStoryTransferClaimActions }
        : pop
          ? { Shell: PopComicPayPageShell, Kb: PopComicNumericKeyboard, shapeRp: 'boom' as const, shapeTf: 'square' as const, accent: POP_COMIC.primary, muted: POP_COMIC.muted, ink: POP_COMIC.ink, font: POP_COMIC.font, surface: (bg?: string) => popComicHardSurface(bg ?? POP_COMIC.white, { radius: 4 }), enRp: 'POW GIFT', enTf: 'CASH!', titleRp: zh ? '发红包' : 'Send', titleTf: zh ? 'Lumi转账' : 'Transfer', Claim: PopComicTransferClaimActions }
          : null
`
}

// ---- RedPacketPage ----
{
  const f = path.join(root, 'redPacket/RedPacketPage.tsx')
  let s = fs.readFileSync(f, 'utf8')
  s = addImports(s, 'rp')
  s = patchDetect(s)

  if (!s.includes('themedShell') && !s.includes('if (pool || morandi || sakura || pop)')) {
    const branch = `
  ${resolveShellHelper()}
  if (themedShell) {
    const th = themedShell
    const Shell = th.Shell
    const Kb = th.Kb
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3 }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="red-packet-themed"
      >
        <Shell title={th.titleRp} enLabel={th.enRp} onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div className="flex items-center gap-3 px-4 py-4" style={th.surface()}>
              {peerAvatarUrl?.trim() ? (
                <img src={peerAvatarUrl.trim()} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px]" style={{ color: th.accent }}>🎁</div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-bold" style={{ color: th.ink, fontFamily: th.font }}>{peerRemarkName.trim() || (zh ? '对方' : 'Peer')}</p>
                <p className="mt-1 text-[12px]" style={{ color: th.muted }}>{zh ? \`实名 REAL NAME（\${masked}）\` : \`Real name (\${masked})\`}</p>
              </div>
            </div>
            <div className="mt-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>AMOUNT</p>
              <div className="mt-3 flex items-baseline justify-center gap-1">
                <span className="text-[22px] font-bold" style={{ color: th.accent }}>¥</span>
                <span className="text-[56px] font-bold tabular-nums" style={{ color: th.ink }}>{displayAmount}</span>
              </div>
              <div className="mx-auto mt-3 h-px max-w-[240px]" style={{ background: th.muted, opacity: 0.35 }} />
              <p className="mt-2 text-center text-[13px]" style={{ color: th.muted }}>
                {zh ? \`单个红包金额范围：¥\${MIN_RED_PACKET_YUAN.toFixed(2)} - ¥\${MAX_RED_PACKET_YUAN.toFixed(2)}\` : \`¥\${MIN_RED_PACKET_YUAN.toFixed(2)} – ¥\${MAX_RED_PACKET_YUAN.toFixed(2)}\`}
              </p>
            </div>
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>REMARK</p>
                <Pressable type="button" onClick={() => setRemarkSheet(true)} className="text-[13px] font-semibold" style={{ color: th.accent }}>{zh ? '更换' : 'Change'}</Pressable>
              </div>
              <p className="mt-2 text-[17px] font-semibold" style={{ color: th.ink }}>{remark}</p>
            </div>
          </div>
          <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <div className="pb-3"><Kb variant="amount" shape={th.shapeRp as any} onKey={onAmountKey} /></div>
            <Pressable
              type="button"
              onClick={startPay}
              disabled={parseAmountYuan(amountStr) == null}
              className="flex h-[52px] w-full items-center justify-center rounded-full text-[16px] font-bold tracking-[0.2em] text-white disabled:opacity-40"
              style={{ background: th.accent, fontFamily: th.font }}
            >
              SEND
            </Pressable>
          </div>
        </Shell>
        {remarkSheetUi}
        <PasswordPaymentSheet open={pwdOpen} amountYuan={parseAmountYuan(amountStr) ?? 0} onClose={() => setPwdOpen(false)} onComplete={handlePwdComplete} />
        {toastUi}
      </motion.div>
    )
  }
`
    // insert before `if (dessert)` or after dessert block before default return
    if (s.includes('if (dessert)')) {
      s = s.replace('  if (dessert) {', branch + '\n  if (dessert) {')
    } else {
      throw new Error('RedPacketPage: no dessert branch to anchor')
    }
  }
  fs.writeFileSync(f, s)
  console.log('patched RedPacketPage')
}

// ---- TransferPage ----
{
  const f = path.join(root, 'transfer/TransferPage.tsx')
  let s = fs.readFileSync(f, 'utf8')
  s = addImports(s, 'tf')
  s = patchDetect(s)

  if (!s.includes('if (themedShell)')) {
    const branch = `
  ${resolveShellHelper()}
  if (themedShell) {
    const th = themedShell
    const Shell = th.Shell
    const Kb = th.Kb
    const canSend = parseAmountYuan(amountStr) != null
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.3 }}
        className="flex h-full min-h-0 flex-col"
        data-wx-pay-page="transfer-themed"
      >
        <Shell title={th.titleTf} enLabel={th.enTf} onBack={onBack}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div className="flex items-center justify-between px-4 py-3.5" style={th.surface()}>
              <div className="flex min-w-0 items-center gap-3">
                {peerAvatarUrl?.trim() ? (
                  <img src={peerAvatarUrl.trim()} alt="" className="h-11 w-11 shrink-0 rounded-[12px] object-cover" />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ color: th.accent }}>¥</div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-bold" style={{ color: th.ink }}>{peerRemarkName.trim() || (zh ? '对方' : 'Peer')}</p>
                  <p className="mt-0.5 text-[12px]" style={{ color: th.muted }}>{masked}</p>
                </div>
              </div>
              <span className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>TRANSFER</span>
            </div>
            <div className="mt-6 px-4 pb-6 pt-6" style={th.surface()}>
              <p className="text-center text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>AMOUNT</p>
              <div className="mt-4 flex items-baseline justify-center gap-1">
                <span className="text-[26px] font-bold" style={{ color: th.accent }}>¥</span>
                <span className="text-[56px] font-bold tabular-nums" style={{ color: th.ink }}>{displayAmount}</span>
              </div>
              <p className="mt-3 text-center text-[13px]" style={{ color: th.muted }}>{zh ? '最低 ¥0.01 · 无单笔上限' : 'Min ¥0.01 · No cap'}</p>
            </div>
            <div className="mt-5 px-4 py-4" style={th.surface()}>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em]" style={{ color: th.muted }}>REMARK</p>
                <span className="text-[11px] tabular-nums" style={{ color: th.muted }}>{remark.trim().length}/40</span>
              </div>
              <input
                className="mt-3 w-full rounded-[14px] border px-3 py-3 text-[15px] outline-none"
                style={{ background: 'transparent', color: th.ink, borderColor: 'rgba(0,0,0,0.08)', fontFamily: th.font }}
                placeholder={zh ? '备注说明（可选）' : 'Optional note'}
                value={remark}
                maxLength={40}
                onChange={(e) => setRemark(e.target.value)}
              />
            </div>
          </div>
          <div className="shrink-0 px-4 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <div className="pb-3"><Kb variant="amount" shape={th.shapeTf as any} onKey={onAmountKey} /></div>
            <Pressable
              type="button"
              onClick={startPay}
              disabled={!canSend}
              className="flex h-[52px] w-full items-center justify-center text-[16px] font-bold text-white disabled:opacity-40"
              style={{ background: th.accent, fontFamily: th.font, borderRadius: pop ? 4 : 12 }}
            >
              {zh ? '转账' : 'Transfer'}
            </Pressable>
          </div>
        </Shell>
        <TransferPasswordSheet open={pwdOpen} amountYuan={parseAmountYuan(amountStr) ?? 0} onClose={() => setPwdOpen(false)} onComplete={handlePwdComplete} />
        {toastUi}
      </motion.div>
    )
  }
`
    if (s.includes('if (dessert)')) {
      s = s.replace('  if (dessert) {', branch + '\n  if (dessert) {')
    } else {
      throw new Error('TransferPage: no dessert branch')
    }
  }
  fs.writeFileSync(f, s)
  console.log('patched TransferPage')
}

// ---- TransferDetailPage ----
{
  const f = path.join(root, 'transfer/TransferDetailPage.tsx')
  let s = fs.readFileSync(f, 'utf8')
  s = addImports(s, 'tf')
  s = patchDetect(s)

  if (!s.includes('if (themedShell && rec)') && !s.includes('Themed transfer detail')) {
    const branch = `
  ${resolveShellHelper()}
  if (themedShell) {
    const th = themedShell
    const Shell = th.Shell
    const Claim = th.Claim
    const statusLine =
      rec.status === 'pending'
        ? zh ? '待对方领取 · Pending' : 'Pending'
        : rec.status === 'accepted'
          ? zh ? '已领取 · Paid' : 'Accepted'
          : zh ? '已退还 · Returned' : 'Returned'
    return (
      <Shell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-8">
          <p className="text-center text-[11px] uppercase tracking-[0.28em]" style={{ color: th.muted }}>AMOUNT</p>
          <p className="mt-2 text-center text-[56px] font-bold tabular-nums" style={{ color: th.ink }}>
            <span style={{ color: th.accent, fontSize: '0.55em' }}>¥</span>{rec.amount.toFixed(2)}
          </p>
          {rec.remark?.trim() ? <p className="mt-3 text-center text-[14px]" style={{ color: th.muted }}>{rec.remark.trim()}</p> : null}
          <div className="mt-8 overflow-hidden" style={th.surface()}>
            <div className="flex h-16 items-center justify-between px-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
              <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: th.muted }}>STATUS</span>
              <span className="text-[15px] font-semibold" style={{ color: th.ink }}>{statusLine}</span>
            </div>
            <div className="flex h-16 items-center justify-between px-4">
              <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: th.muted }}>TO</span>
              <span className="text-[15px] font-semibold" style={{ color: th.ink }}>{peerName.trim() || (zh ? '对方' : 'Peer')}</span>
            </div>
          </div>
          {rec.status === 'pending' && timeLeft > 0 ? (
            <>
              <p className="mt-8 text-center text-[22px] font-bold tabular-nums" style={{ color: th.ink }}>{formatCountdown(timeLeft)}</p>
              {canConfirmAsReceiver ? <Claim onAccept={onConfirm} onReturn={onReturn} /> : isSender ? (
                <p className="mt-10 text-center text-[14px]" style={{ color: th.muted }}>{zh ? '等待对方收款' : 'Waiting…'}</p>
              ) : null}
            </>
          ) : null}
          {rec.status === 'accepted' ? (
            <p className="mt-10 text-center text-[15px] font-semibold" style={{ color: th.accent }}>{zh ? '已存入零钱' : 'In wallet'} · {acceptedTimeLabel}</p>
          ) : null}
          {rec.status === 'returned' ? (
            <p className="mt-10 text-center text-[15px] font-semibold" style={{ color: th.muted }}>{zh ? '已退还' : 'Returned'}</p>
          ) : null}
        </div>
      </Shell>
    )
  }
`
    // insert after dessert block - look for `if (dessert) {` detail return end
    const marker = `  if (dessert) {`
    // TransferDetail already has dessert after y2k - insert themed before dessert or after
    // Better: after dessert block ends, before default return. Find unique dessert end.
    if (s.includes('Themed transfer detail')) {
      // skip
    } else if (s.includes(`if (dessert) {\n    const statusLine =`)) {
      s = s.replace(`  if (dessert) {\n    const statusLine =`, branch + `\n  if (dessert) {\n    const statusLine =`)
    } else {
      // insert before final `return (` of default page - risky. Insert before dessert.
      s = s.replace(`  if (dessert) {`, branch + `\n  if (dessert) {`)
    }
  }

  // also not-found dessert case for themed
  if (!s.includes('if (pool || morandi || sakura || pop) {') && s.includes('if (dessert) {\n      return (\n        <DessertMenuPayPageShell title={zh ? \'转账详情\'')) {
    s = s.replace(
      `    if (dessert) {\n      return (\n        <DessertMenuPayPageShell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>`,
      `    if (pool || morandi || sakura || pop) {
      const Shell = pool ? SummerPoolPayPageShell : morandi ? MorandiFogPayPageShell : sakura ? SakuraStoryPayPageShell : PopComicPayPageShell
      const muted = pool ? SUMMER_POOL.muted : morandi ? MORANDI_FOG.muted : sakura ? SAKURA_STORY.muted : POP_COMIC.muted
      return (
        <Shell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>
          <div className="flex flex-1 items-center justify-center px-6 text-[14px]" style={{ color: muted }}>
            {zh ? '未找到该转账' : 'Transfer not found'}
          </div>
        </Shell>
      )
    }
    if (dessert) {
      return (
        <DessertMenuPayPageShell title={zh ? '转账详情' : 'Transfer'} enLabel="DETAIL" onBack={onBack}>`,
    )
  }

  fs.writeFileSync(f, s)
  console.log('patched TransferDetailPage')
}

// ---- RedPacketDetailPage ----
{
  const f = path.join(root, 'redPacket/RedPacketDetailPage.tsx')
  let s = fs.readFileSync(f, 'utf8')
  s = addImports(s, 'detail-only')
  s = patchDetect(s)

  if (!s.includes('Themed red packet detail')) {
    const branch = `
  // Themed red packet detail
  const DetailShell = pool
    ? SummerPoolPayPageShell
    : morandi
      ? MorandiFogPayPageShell
      : sakura
        ? SakuraStoryPayPageShell
        : pop
          ? PopComicPayPageShell
          : null
  if (DetailShell) {
    const accent = pool ? SUMMER_POOL.primary : morandi ? MORANDI_FOG.fogBlue : sakura ? SAKURA_STORY.accent : POP_COMIC.primary
    const muted = pool ? SUMMER_POOL.muted : morandi ? MORANDI_FOG.muted : sakura ? SAKURA_STORY.muted : POP_COMIC.muted
    const ink = pool ? SUMMER_POOL.ink : morandi ? MORANDI_FOG.ink : sakura ? SAKURA_STORY.ink : POP_COMIC.ink
    return (
      <DetailShell
        title={zh ? '红包详情' : 'Gift Detail'}
        enLabel="DETAIL"
        onBack={onBack}
        right={
          <Pressable type="button" aria-label="红包收发记录" onClick={onOpenHistory} className="flex h-10 w-10 items-center justify-center">
            <MoreHorizontal className="size-5" strokeWidth={1.8} style={{ color: accent }} />
          </Pressable>
        }
      >
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            {senderAvatarUrl?.trim() ? (
              <img src={senderAvatarUrl.trim()} alt="" className="h-[76px] w-[76px] rounded-[24px] object-cover" />
            ) : (
              <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] text-[26px]">🎁</div>
            )}
            <p className="mt-4 text-[20px] font-bold" style={{ color: ink }}>{senderName}</p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.3em]" style={{ color: accent }}>{fromSelf ? 'OUTGOING' : 'INCOMING'}</p>
          </div>
          <p className="mt-8 text-center text-[11px] uppercase tracking-[0.28em]" style={{ color: muted }}>AMOUNT</p>
          <p className="mt-2 text-center text-[56px] font-bold tabular-nums" style={{ color: ink }}>
            <span style={{ color: accent, fontSize: '0.55em' }}>¥</span>{amountYuan.toFixed(2)}
          </p>
          <div className="mt-10 space-y-0 overflow-hidden rounded-[16px]" style={{ background: 'rgba(255,255,255,0.55)' }}>
            {rows.map((r) => (
              <div key={r.label} className="flex h-16 items-center justify-between gap-4 border-b px-4 last:border-b-0" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                <span className="text-[11px] uppercase tracking-[0.28em]" style={{ color: muted }}>{r.label}</span>
                <span className="min-w-0 text-right text-[15px] font-semibold" style={{ color: ink }}>{r.value}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-[12px]" style={{ color: muted }}>{zh ? '领取记录' : 'Claims'}</p>
          <div className="mt-3 rounded-[14px] px-4 py-4" style={{ background: 'rgba(255,255,255,0.55)' }}>
            {opened ? (
              <div className="flex justify-between gap-2">
                <span className="font-semibold" style={{ color: ink }}>{claimRecordLabel}</span>
                <span className="tabular-nums font-bold" style={{ color: accent }}>¥{amountYuan.toFixed(2)}</span>
              </div>
            ) : (
              <p className="text-center text-[13px]" style={{ color: muted }}>
                {fromSelf ? (zh ? '对方领取后将显示在此 · Awaiting recipient' : 'Awaiting recipient') : (zh ? '尚未拆开' : 'Not opened yet')}
              </p>
            )}
          </div>
        </div>
      </DetailShell>
    )
  }
`
    s = s.replace('  if (dessert) {', branch + '\n  if (dessert) {')
  }
  fs.writeFileSync(f, s)
  console.log('patched RedPacketDetailPage')
}

// ---- RedPacketHistoryPage ----
{
  const f = path.join(root, 'redPacket/RedPacketHistoryPage.tsx')
  let s = fs.readFileSync(f, 'utf8')
  s = addImports(s, 'detail-only')
  s = patchDetect(s)

  if (!s.includes('Themed red packet history')) {
    const branch = `
  // Themed red packet history
  const HistoryShell = pool
    ? SummerPoolPayPageShell
    : morandi
      ? MorandiFogPayPageShell
      : sakura
        ? SakuraStoryPayPageShell
        : pop
          ? PopComicPayPageShell
          : null
  if (HistoryShell) {
    const accent = pool ? SUMMER_POOL.primary : morandi ? MORANDI_FOG.fogBlue : sakura ? SAKURA_STORY.accent : POP_COMIC.primary
    const muted = pool ? SUMMER_POOL.muted : morandi ? MORANDI_FOG.muted : sakura ? SAKURA_STORY.muted : POP_COMIC.muted
    const ink = pool ? SUMMER_POOL.ink : morandi ? MORANDI_FOG.ink : sakura ? SAKURA_STORY.ink : POP_COMIC.ink
    const sumYuan = list.reduce((acc, it) => acc + (Number.isFinite(it.amountYuan) ? it.amountYuan : 0), 0)
    return (
      <HistoryShell title={zh ? '红包记录' : 'Gift Log'} enLabel="RECORDS" onBack={onBack}>
        <div className="flex shrink-0 gap-0 px-4" style={{ borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          {([
            { id: 'received' as const, en: 'RECEIVED', zh: zh ? '收到的红包' : 'Received' },
            { id: 'sent' as const, en: 'SENT', zh: zh ? '发出的红包' : 'Sent' },
          ]).map((t) => (
            <Pressable key={t.id} type="button" onClick={() => setTab(t.id)} className="relative flex-1 py-3.5 text-center">
              <span className="block text-[11px] uppercase tracking-[0.28em]" style={{ color: tab === t.id ? accent : muted }}>{t.en}</span>
              <span className="mt-0.5 block text-[12px] font-semibold" style={{ color: tab === t.id ? accent : muted }}>{t.zh}</span>
              {tab === t.id ? <span className="absolute bottom-0 left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full" style={{ background: accent }} /> : null}
            </Pressable>
          ))}
        </div>
        <p className="px-5 pt-3 text-[12px]" style={{ color: muted }}>{zh ? \`共 \${list.length} 个 · ¥\${sumYuan.toFixed(2)}\` : \`\${list.length} · ¥\${sumYuan.toFixed(2)}\`}</p>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {list.length === 0 ? (
            <p className="py-14 text-center text-[15px]" style={{ color: muted }}>{zh ? '暂无红包记录' : 'No gift records'}</p>
          ) : (
            <ul>
              {list.map((item) => (
                <li key={item.id} className="flex h-[72px] items-center gap-3 border-b px-1" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
                  {item.peerAvatarUrl?.trim() ? (
                    <img src={item.peerAvatarUrl.trim()} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px]" style={{ color: accent }}>🎁</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold" style={{ color: ink }}>{item.peerLabel}</p>
                    <p className="mt-0.5 text-[12px] tabular-nums" style={{ color: muted }}>{item.timeLabel}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[17px] font-bold tabular-nums" style={{ color: ink }}>
                      <span style={{ color: accent, fontSize: '0.65em' }}>¥</span>{item.amountYuan.toFixed(2)}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold" style={{ color: item.status === 'Opened' ? accent : muted }}>{statusLabel(item.status, zh)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </HistoryShell>
    )
  }
`
    s = s.replace('  if (dessert) {', branch + '\n  if (dessert) {')
  }
  fs.writeFileSync(f, s)
  console.log('patched RedPacketHistoryPage')
}

console.log('all page patches done')
