import type { SpriteCustomEmotionDef } from './vnSpriteEmotion'
import { VN_SPRITE_EMOTION_LABELS, VN_SPRITE_EMOTIONS } from './vnSpriteEmotion'

/** 仅需衣柜名与自定义情绪；避免与 useVNStore 循环依赖 */
type WardrobeSnap = {
  outfits?: Array<{ name?: string }>
  customEmotions?: Array<{ id?: string; name?: string; description?: string }>
}

/** VNStore 写入的同步快照，供生成提示词读取衣柜/自定义情绪（无需再打 idb） */
let spriteConfigCache: Record<string, WardrobeSnap> = {}

export function setVnSpriteConfigCache(configs: Record<string, WardrobeSnap>) {
  spriteConfigCache = configs && typeof configs === 'object' ? configs : {}
}

export function getVnSpriteConfigCache(): Record<string, WardrobeSnap> {
  return spriteConfigCache
}

export function listOutfitNamesForChar(charId: string): string[] {
  const cfg = spriteConfigCache[String(charId || '').trim()]
  if (!cfg?.outfits?.length) return []
  return cfg.outfits.map((o) => String(o.name || '').trim()).filter(Boolean)
}

export function listCustomEmotionsForChar(charId: string): SpriteCustomEmotionDef[] {
  const cfg = spriteConfigCache[String(charId || '').trim()]
  if (!cfg?.customEmotions?.length) return []
  return cfg.customEmotions
    .map((c) => ({
      id: String(c.id || '').trim(),
      name: String(c.name || '').trim(),
      description: String(c.description || '').trim(),
    }))
    .filter((c) => c.id && c.name)
}

const PRESET_EMOTION_HINT = VN_SPRITE_EMOTIONS.map((e) => VN_SPRITE_EMOTION_LABELS[e]).join('、')

/**
 * 注入 VN 提示：衣柜换装 + 内置/自定义表情语义，要求模型在合适位置植入控制行。
 */
export function buildVnWardrobePromptBlock(
  actors: Array<{ id: string; name: string }>,
): string {
  const outfitLines: string[] = []
  const customLines: string[] = []

  for (const a of actors) {
    const label = String(a.name || a.id || '').trim() || a.id
    const names = listOutfitNamesForChar(a.id)
    if (names.length >= 2) {
      outfitLines.push(`- ${label}：${names.map((n) => `「${n}」`).join(' / ')}`)
    }
    const customs = listCustomEmotionsForChar(a.id)
    if (customs.length) {
      for (const c of customs) {
        const desc = c.description || '（用户未写说明；按名称字面理解该姿态/情绪）'
        customLines.push(`- ${label} ·「${c.name}」：${desc}`)
      }
    }
  }

  // 缓存里有、但 actors 未列出的角色（如仅配了立绘的 NPC）
  const known = new Set(actors.map((a) => a.id))
  for (const [cid, cfg] of Object.entries(spriteConfigCache)) {
    if (known.has(cid)) continue
    const names = (cfg.outfits || []).map((o) => String(o.name || '').trim()).filter(Boolean)
    const customs = listCustomEmotionsForChar(cid)
    if (names.length < 2 && !customs.length) continue
    const label = `角色(${cid.slice(0, 8)})`
    if (names.length >= 2) {
      outfitLines.push(`- ${label}：${names.map((n) => `「${n}」`).join(' / ')}`)
    }
    for (const c of customs) {
      const desc = c.description || '（按名称字面理解）'
      customLines.push(`- ${label} ·「${c.name}」：${desc}`)
    }
  }

  const parts: string[] = []

  parts.push(
    `12) 【立绘表情·内置+自定义】角色情绪/姿态相对上一句明显变化时，可在对白/内心**之前**单独输出一行控制行（不进对话框、不计入 idx）：\n` +
      `   - 格式：\`【立绘表情】开心\` 或 \`【立绘表情】咬唇\`（名称须与用户自定义表一致）\n` +
      `   - 内置中文：${PRESET_EMOTION_HINT}（也可用英文键 calm/happy/sad/angry/surprised/fearful/shy/thoughtful）\n` +
      (customLines.length
        ? `   - **本局用户自定义立绘表情（必须按描述选用，禁止乱用）**：\n${customLines.join('\n')}\n` +
          `     输出时写：\`【立绘表情】自定义名\`，名须与上列「」内原文完全一致。例如角色咬唇隐忍时写 \`【立绘表情】咬唇\`，不要用开心/害羞代替。\n`
        : `   - 若用户尚未配置自定义表情，仅使用内置键。\n`) +
      `   - 该控制行从**紧接着的下一条有说话人的气泡**起生效，直到下一次表情/换装控制行。\n` +
      `   - 若本轮写了【VN语音参数】，同 idx 的 emotion **优先**覆盖内置表情；**自定义表情只能靠 \`【立绘表情】自定义名\`**（语音 emotion 无此键）。\n` +
      `   - **禁止**把「【立绘表情】…」写进【旁白】【对白】正文里；必须单独成行。`,
  )

  if (outfitLines.length) {
    parts.push(
      `13) 【立绘衣柜·换装铁律】客户端已为部分角色准备多套服装立绘。你必须按剧情判断穿哪套，但**禁止无故跳变**。\n` +
        `可用衣柜：\n${outfitLines.join('\n')}\n` +
        `规则：\n` +
        `- 需要换装时，在对白/内心**之前**单独输出一行：\`【立绘服装】套装名\`（可写 \`【立绘服装】套装名｜开心\` 或 \`【立绘服装】套装名｜咬唇\` 同时切表情）。套装名必须与上列「」内原文一致。\n` +
        `- **允许换装的叙事依据**（满足其一才可输出换装行）：隔夜/隔天醒来；明确说去换衣服再出来；出门前换装；洗澡后换睡衣/便装；正式换场后已有时间间隔的换装。\n` +
        `- **绝对禁止**：同一连续对话里，上一句还是服装 A、下一句无换装交代就变成服装 B；禁止为「好看」或情绪波动随意换装。\n` +
        `- 未输出 \`【立绘服装】\` 时，客户端保持上场服装不变；表情仍可用 \`【立绘表情】\` 或语音参数 emotion 切换。\n` +
        `- 换装控制行不进对话框、不计入气泡 idx。`,
    )
  }

  return parts.join('\n')
}
