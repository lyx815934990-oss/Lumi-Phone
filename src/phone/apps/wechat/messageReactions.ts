/** Discord 主题专属：消息 emoji 贴纸反应（落库于 WeChatChatMessage.ext.reactions） */

export type MessageReactionSide = 'player' | 'character'

export type MessageReactionReactor = {
  id: string
  name: string
  side: MessageReactionSide
  at: number
}

export type MessageReaction = {
  emoji: string
  reactors: MessageReactionReactor[]
}

const MAX_REACTIONS = 24
const MAX_REACTORS_PER_EMOJI = 32

export function normalizeMessageReactions(raw: unknown): MessageReaction[] {
  if (!Array.isArray(raw)) return []
  const out: MessageReaction[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const emoji = typeof o.emoji === 'string' ? o.emoji.trim() : ''
    if (!emoji || emoji.length > 16) continue
    const reactorsRaw = Array.isArray(o.reactors) ? o.reactors : []
    const reactors: MessageReactionReactor[] = []
    for (const r of reactorsRaw) {
      if (!r || typeof r !== 'object') continue
      const rr = r as Record<string, unknown>
      const id = typeof rr.id === 'string' ? rr.id.trim() : ''
      const name = typeof rr.name === 'string' ? rr.name.trim() : ''
      const side = rr.side === 'character' ? 'character' : rr.side === 'player' ? 'player' : null
      const at = typeof rr.at === 'number' && Number.isFinite(rr.at) ? rr.at : Date.now()
      if (!id || !side) continue
      reactors.push({ id, name: name || (side === 'player' ? '你' : '对方'), side, at })
      if (reactors.length >= MAX_REACTORS_PER_EMOJI) break
    }
    if (!reactors.length) continue
    out.push({ emoji, reactors })
    if (out.length >= MAX_REACTIONS) break
  }
  return out
}

/** 切换某人对某 emoji 的反应；若该人已对该 emoji 反应则移除，否则添加（并移除其对该消息的同 emoji 重复）。 */
export function toggleMessageReaction(
  reactions: MessageReaction[] | undefined,
  emoji: string,
  reactor: Omit<MessageReactionReactor, 'at'> & { at?: number },
): MessageReaction[] {
  const em = emoji.trim()
  if (!em) return normalizeMessageReactions(reactions)
  const at = reactor.at ?? Date.now()
  const list = normalizeMessageReactions(reactions).map((r) => ({
    ...r,
    reactors: [...r.reactors],
  }))
  const idx = list.findIndex((r) => r.emoji === em)
  if (idx >= 0) {
    const row = list[idx]!
    const ri = row.reactors.findIndex((x) => x.id === reactor.id)
    if (ri >= 0) {
      row.reactors.splice(ri, 1)
      if (!row.reactors.length) list.splice(idx, 1)
    } else {
      row.reactors.push({
        id: reactor.id,
        name: reactor.name,
        side: reactor.side,
        at,
      })
    }
    return list
  }
  list.push({
    emoji: em,
    reactors: [{ id: reactor.id, name: reactor.name, side: reactor.side, at }],
  })
  return list.slice(0, MAX_REACTIONS)
}

/** 写入 AI 历史用的短标注，如 `[反应: ❤️×2(你,对方) 😂×1(对方)]` */
export function formatReactionsForAiHistory(
  reactions: MessageReaction[] | undefined,
  opts?: { playerLabel?: string; characterLabel?: string },
): string {
  const list = normalizeMessageReactions(reactions)
  if (!list.length) return ''
  const you = opts?.playerLabel?.trim() || '你'
  const them = opts?.characterLabel?.trim() || '对方'
  const parts = list.map((r) => {
    const names = r.reactors.map((x) => (x.side === 'player' ? you : them))
    const uniq = [...new Set(names)]
    return `${r.emoji}×${r.reactors.length}(${uniq.join(',')})`
  })
  return `[反应: ${parts.join(' ')}]`
}

/** 常用快速反应（长按面板 / 快捷条） */
export const DISCORD_QUICK_REACT_EMOJIS = [
  '👍',
  '❤️',
  '😂',
  '😮',
  '😢',
  '🔥',
  '✨',
  '🎉',
  '👀',
  '💯',
] as const
