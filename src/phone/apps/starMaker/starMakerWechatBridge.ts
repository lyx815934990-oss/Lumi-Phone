/**
 * 造星厂 → 微信私聊回复偏向桥接。
 * 当前仓库尚未接入造星厂运行时；返回空串，由 ChatRoom 合并 replyBias 时自然跳过。
 */
export function loadStarMakerAgencyReplyBias(_characterId: string | null | undefined): string {
  return ''
}
