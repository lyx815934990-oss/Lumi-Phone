/**
 * 圣诞彩蛋 · 实体小礼物图（读信后逐个揭开）
 * 资源：仓库根目录 `圣诞节彩蛋/`
 * 每位角色每次从素材库中挑 5 件（见 christmasGiftPickAi）
 */

import giftHairpinsUrl from '../../../../圣诞节彩蛋/4个圣诞发夹.png'
import giftAmuletUrl from '../../../../圣诞节彩蛋/平安符.png'
import giftRingsUrl from '../../../../圣诞节彩蛋/圣诞对戒.png'
import giftBouquetUrl from '../../../../圣诞节彩蛋/圣诞花束.png'
import giftMugUrl from '../../../../圣诞节彩蛋/圣诞马克杯.png'
import giftAppleUrl from '../../../../圣诞节彩蛋/圣诞苹果.png'
import giftNightLightUrl from '../../../../圣诞节彩蛋/圣诞树小夜灯.png'
import giftChocolatesUrl from '../../../../圣诞节彩蛋/圣诞树形状礼盒的巧克力礼盒.png'
import giftMusicBoxUrl from '../../../../圣诞节彩蛋/圣诞树音乐盒.png'
import giftSnowGlobeUrl from '../../../../圣诞节彩蛋/圣诞水晶球.png'
import giftAromaUrl from '../../../../圣诞节彩蛋/圣诞香熏.png'
import giftCakeUrl from '../../../../圣诞节彩蛋/圣诞小蛋糕.png'
import giftWishBottleUrl from '../../../../圣诞节彩蛋/圣诞星星许愿瓶.png'
import giftEnvelopeUrl from '../../../../圣诞节彩蛋/手写信封（待拆）.png'

/** 每次送给对方的实体礼物件数 */
export const CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT = 5

export type ChristmasPhysicalGiftId =
  | 'hairpins'
  | 'amulet'
  | 'rings'
  | 'bouquet'
  | 'mug'
  | 'apple'
  | 'nightLight'
  | 'chocolates'
  | 'musicBox'
  | 'snowGlobe'
  | 'aroma'
  | 'cake'
  | 'wishBottle'

export type ChristmasPhysicalGift = {
  id: ChristmasPhysicalGiftId
  /** 展示名 */
  name: string
  /** 弹层短句（通用，不写死角色） */
  caption: string
  /** 给 AI 写「礼物心思信」/ 小剧场用的物件说明 */
  promptHint: string
  imageUrl: string
}

/** 全量素材库（挑选池；不是每位角色都会送全套） */
export const CHRISTMAS_PHYSICAL_GIFT_CATALOG: readonly ChristmasPhysicalGift[] = [
  {
    id: 'hairpins',
    name: '圣诞发夹',
    caption: '四枚小发卡，想让你头发上也落一点节日。',
    promptHint: '一组圣诞发夹（雪花/红蝴蝶结/星星/冬青铃铛造型，轻巧饰物，适合对方日常佩戴）',
    imageUrl: giftHairpinsUrl,
  },
  {
    id: 'amulet',
    name: '双生平安符',
    caption: '成对的护身符——一枚给你，一枚留给自己。',
    promptHint: '双生平安符（成对护身符/小布袋，互换信物，寓意彼此平安）',
    imageUrl: giftAmuletUrl,
  },
  {
    id: 'rings',
    name: '圣诞对戒',
    caption: '不是喧哗的承诺，是愿意一起走过这个冬天。',
    promptHint: '圣诞对戒（细圈配对戒指造型，非婚礼官宣，侧重陪伴与互换）',
    imageUrl: giftRingsUrl,
  },
  {
    id: 'bouquet',
    name: '圣诞花束',
    caption: '冬日里仍想把一点颜色递到你手里。',
    promptHint: '圣诞花束（冬青/红果/松枝一类节日花束，心意与郑重）',
    imageUrl: giftBouquetUrl,
  },
  {
    id: 'mug',
    name: '圣诞马克杯',
    caption: '想让你热饮也带着一点节日的温度。',
    promptHint: '圣诞马克杯（雪花纹白瓷杯，日常可用，偏生活照顾）',
    imageUrl: giftMugUrl,
  },
  {
    id: 'apple',
    name: '圣诞苹果',
    caption: '平安夜的一点甜，想让你这一年都顺一些。',
    promptHint: '圣诞苹果（平安果，祝福平安、顺遂）',
    imageUrl: giftAppleUrl,
  },
  {
    id: 'nightLight',
    name: '圣诞树小夜灯',
    caption: '夜里留一盏小灯，像有人替你守着亮。',
    promptHint: '圣诞树小夜灯（迷你发光圣诞树，陪伴与安心感）',
    imageUrl: giftNightLightUrl,
  },
  {
    id: 'chocolates',
    name: '圣诞树巧克力礼盒',
    caption: '树形礼盒里的甜，想分你一半。',
    promptHint: '圣诞树形状巧克力礼盒（分享、被投喂的节日甜）',
    imageUrl: giftChocolatesUrl,
  },
  {
    id: 'musicBox',
    name: '圣诞树音乐盒',
    caption: '拧一下，冬天就会轻轻响起来。',
    promptHint: '圣诞树音乐盒（玻璃罩迷你圣诞树，仪式感与纪念）',
    imageUrl: giftMusicBoxUrl,
  },
  {
    id: 'snowGlobe',
    name: '圣诞水晶球',
    caption: '摇一摇，雪就落在你们这一小格世界里。',
    promptHint: '圣诞水晶球（雪景玻璃球，浪漫与收藏）',
    imageUrl: giftSnowGlobeUrl,
  },
  {
    id: 'aroma',
    name: '圣诞香薰',
    caption: '想让房间也记得今晚的味道。',
    promptHint: '圣诞香薰蜡烛（节日香气，氛围与居家陪伴）',
    imageUrl: giftAromaUrl,
  },
  {
    id: 'cake',
    name: '圣诞小蛋糕',
    caption: '小小一块，也算今晚有人为你留了甜。',
    promptHint: '圣诞小蛋糕（节日甜品，分享与被照顾的感觉）',
    imageUrl: giftCakeUrl,
  },
  {
    id: 'wishBottle',
    name: '星星许愿瓶',
    caption: '瓶里装的不只是星星，还有一句想说却没说完的话。',
    promptHint: '圣诞星星许愿瓶（小星星与纸卷，心愿与秘密心意）',
    imageUrl: giftWishBottleUrl,
  },
] as const

/** @deprecated 兼容旧引用：现为全量素材库，展示请用 resolve / 已选列表 */
export const CHRISTMAS_PHYSICAL_GIFTS = CHRISTMAS_PHYSICAL_GIFT_CATALOG

export const CHRISTMAS_GIFT_ENVELOPE = {
  name: '手写信封',
  caption: '这些小礼物背后的心思，都写在这里。',
  imageUrl: giftEnvelopeUrl,
} as const

const CATALOG_BY_ID: ReadonlyMap<string, ChristmasPhysicalGift> = new Map(
  CHRISTMAS_PHYSICAL_GIFT_CATALOG.map((g) => [g.id, g]),
)

export function isChristmasPhysicalGiftId(id: unknown): id is ChristmasPhysicalGiftId {
  return typeof id === 'string' && CATALOG_BY_ID.has(id)
}

export function getChristmasPhysicalGiftById(
  id: string | null | undefined,
): ChristmasPhysicalGift | null {
  if (!id) return null
  return CATALOG_BY_ID.get(id) ?? null
}

/** 按 id 列表解析礼物；去重、保序；非法 id 跳过 */
export function resolveChristmasPhysicalGiftsByIds(
  ids: readonly string[] | null | undefined,
): ChristmasPhysicalGift[] {
  const out: ChristmasPhysicalGift[] = []
  const seen = new Set<string>()
  for (const raw of ids ?? []) {
    const id = String(raw ?? '').trim()
    if (!id || seen.has(id)) continue
    const g = CATALOG_BY_ID.get(id)
    if (!g) continue
    seen.add(id)
    out.push(g)
  }
  return out
}

/** 无 AI / 解析失败时的随机兜底：恰好挑 N 件 */
export function pickRandomChristmasPhysicalGifts(
  count: number = CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT,
): ChristmasPhysicalGift[] {
  const pool = [...CHRISTMAS_PHYSICAL_GIFT_CATALOG]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const a = pool[i]!
    pool[i] = pool[j]!
    pool[j] = a
  }
  const n = Math.min(Math.max(1, count), pool.length)
  return pool.slice(0, n)
}

/**
 * 若已存 ids 有效则用之；不足则用素材库顺序补齐（稳定，避免 UI 每次渲染乱跳）。
 * 旧存档无 ids：取素材库前 N 件（展示用）；新生成请走挑选 API / pickRandom。
 */
export function resolveSelectedChristmasPhysicalGifts(
  ids: readonly string[] | null | undefined,
  count: number = CHRISTMAS_PHYSICAL_GIFT_PICK_COUNT,
): ChristmasPhysicalGift[] {
  const selected = resolveChristmasPhysicalGiftsByIds(ids)
  if (selected.length >= count) return selected.slice(0, count)
  if (selected.length === 0) {
    return CHRISTMAS_PHYSICAL_GIFT_CATALOG.slice(0, Math.min(count, CHRISTMAS_PHYSICAL_GIFT_CATALOG.length))
  }
  const have = new Set(selected.map((g) => g.id))
  const rest = CHRISTMAS_PHYSICAL_GIFT_CATALOG.filter((g) => !have.has(g.id))
  return [...selected, ...rest].slice(0, count)
}

/** 供挑选模型阅读的素材清单 */
export function christmasPhysicalGiftCatalogPickPrompt(): string {
  return CHRISTMAS_PHYSICAL_GIFT_CATALOG.map(
    (g) => `- id=\`${g.id}\`｜${g.name}：${g.promptHint}`,
  ).join('\n')
}

/** 写信 / 小剧场注入：仅列出本轮已选礼物 */
export function christmasPhysicalGiftsPromptBlock(
  gifts?: readonly ChristmasPhysicalGift[] | null,
): string {
  const list =
    gifts && gifts.length > 0
      ? gifts
      : resolveSelectedChristmasPhysicalGifts(null)
  return list.map((g, i) => `${i + 1}. ${g.name}（id=${g.id}）：${g.promptHint}`).join('\n')
}
