/** 装饰主题头像框/挂件（手册【头像装饰】） */

import type { CSSProperties, ReactNode } from 'react'
import { DESSERT_MENU } from './wechatBubbleDessertMenuUi'
import { MORANDI_FOG } from './wechatBubbleMorandiFogUi'
import { POP_COMIC } from './wechatBubblePopComicUi'
import { PURE_BLACK } from './wechatBubblePureBlackUi'
import { SAKURA_STORY, SakuraStoryAvatarRing } from './wechatBubbleSakuraStoryUi'
import { SUMMER_POOL } from './wechatBubbleSummerPoolUi'
import { Y2K_JELLY } from './wechatBubbleY2kJellyUi'

function AvatarImgOrFallback({
  src,
  size,
  radius,
  bg,
  extraStyle,
}: {
  src?: string
  size: number
  radius: number | string
  bg: string
  extraStyle?: CSSProperties
}) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className="shrink-0 object-cover"
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          boxSizing: 'border-box',
          background: bg,
          ...extraStyle,
        }}
        aria-hidden
      />
    )
  }
  return (
    <div
      className="shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        boxSizing: 'border-box',
        background: bg,
        ...extraStyle,
      }}
      aria-hidden
    />
  )
}

/** 果冻：彩色糖果框 + 星星角标 + 轻弹 */
export function Y2kJellyAvatarDecor({
  src,
  size = Y2K_JELLY.avatar,
}: {
  src?: string
  size?: number
}) {
  const inner = Math.max(8, size - 4)
  return (
    <span
      className="relative flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${Y2K_JELLY.pink}, ${Y2K_JELLY.blue}, ${Y2K_JELLY.yellow})`,
        padding: 2,
        animation: 'wxY2kAvatarBounce 1.8s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes wxY2kAvatarBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
      `}</style>
      <AvatarImgOrFallback src={src} size={inner} radius={999} bg="#FFE8F6" />
      <span
        className="absolute -right-0.5 -top-0.5 text-[10px] leading-none"
        aria-hidden
        style={{ color: Y2K_JELLY.yellow, textShadow: `0 0 4px ${Y2K_JELLY.pink}` }}
      >
        ★
      </span>
    </span>
  )
}

/** 甜点：奶油花边 + 樱桃/皇冠；首条可带「今日推荐」 */
export function DessertMenuAvatarDecor({
  src,
  size = DESSERT_MENU.avatar,
  showTodayTag = false,
}: {
  src?: string
  size?: number
  showTodayTag?: boolean
}) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <span
        className="absolute inset-[-3px] rounded-full"
        aria-hidden
        style={{
          background: `radial-gradient(circle at 30% 30%, ${DESSERT_MENU.headerBg}, ${DESSERT_MENU.white} 55%, ${DESSERT_MENU.border} 100%)`,
          opacity: 0.95,
        }}
      />
      <span className="relative block" style={{ width: size, height: size }}>
        <AvatarImgOrFallback
          src={src}
          size={size}
          radius={999}
          bg={DESSERT_MENU.headerBg}
          extraStyle={{
            border: `1px solid ${DESSERT_MENU.border}`,
            boxShadow: DESSERT_MENU.shadow,
          }}
        />
      </span>
      <span className="absolute -right-0.5 -top-1 text-[12px] leading-none" aria-hidden>
        🍒
      </span>
      {showTodayTag ? (
        <span
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-1"
          style={{
            fontSize: 8,
            fontWeight: 600,
            color: DESSERT_MENU.chocolate,
            background: DESSERT_MENU.white,
            border: `1px solid ${DESSERT_MENU.border}`,
            borderRadius: 999,
            lineHeight: 1.4,
          }}
        >
          今日推荐
        </span>
      ) : null}
    </span>
  )
}

/** 波普：粗黑方框 + 硬阴影 + 拟声角标 */
export function PopComicAvatarDecor({
  src,
  size = POP_COMIC.avatar,
  badge = 'BAM!',
}: {
  src?: string
  size?: number
  badge?: string
}) {
  return (
    <span className="relative shrink-0">
      <AvatarImgOrFallback
        src={src}
        size={size}
        radius={4}
        bg={POP_COMIC.yellow}
        extraStyle={{
          border: `${POP_COMIC.border}px solid ${POP_COMIC.ink}`,
          boxShadow: POP_COMIC.shadow,
        }}
      />
      <span
        className="absolute -right-1 -top-2 px-0.5 leading-none"
        aria-hidden
        style={{
          fontSize: 8,
          fontWeight: 900,
          color: POP_COMIC.white,
          background: POP_COMIC.primary,
          border: `1.5px solid ${POP_COMIC.ink}`,
          boxShadow: `2px 2px 0 ${POP_COMIC.ink}`,
          transform: 'rotate(8deg)',
          fontFamily: POP_COMIC.font,
        }}
      >
        {badge}
      </span>
    </span>
  )
}

/** 泳池：泳圈框 + 轻漂浮 */
export function SummerPoolAvatarDecor({
  src,
  size = SUMMER_POOL.avatar,
}: {
  src?: string
  size?: number
}) {
  const inner = Math.max(8, size - 8)
  return (
    <span
      className="relative flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 35%, ${SUMMER_POOL.yellow}, ${SUMMER_POOL.primary})`,
        boxShadow: `0 0 0 2px rgba(255,255,255,0.65), 0 2px 8px rgba(29,167,224,0.25)`,
        animation: 'wxPoolAvatarFloat 2.4s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes wxPoolAvatarFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
      `}</style>
      <AvatarImgOrFallback
        src={src}
        size={inner}
        radius={999}
        bg="#9FE0F5"
        extraStyle={{ border: '2px solid rgba(255,255,255,0.7)' }}
      />
    </span>
  )
}

/** 莫兰迪：圆角方、无框、底细线 */
export function MorandiFogAvatarDecor({
  src,
  size = MORANDI_FOG.avatar,
}: {
  src?: string
  size?: number
}) {
  const r = MORANDI_FOG.avatarRadius
  return (
    <span className="relative shrink-0" style={{ width: size, height: size + 3 }}>
      <AvatarImgOrFallback src={src} size={size} radius={r} bg={MORANDI_FOG.oat} />
      <span
        className="absolute inset-x-1 bottom-0"
        aria-hidden
        style={{
          height: 1.5,
          background: MORANDI_FOG.fogBlue,
          opacity: 0.55,
          borderRadius: 1,
        }}
      />
    </span>
  )
}

/** 樱花：五瓣环 + 顶花 */
export function SakuraStoryAvatarDecor({
  src,
  size = SAKURA_STORY.avatar,
}: {
  src?: string
  size?: number
}) {
  return (
    <span className="relative shrink-0">
      <AvatarImgOrFallback
        src={src}
        size={size}
        radius={999}
        bg={SAKURA_STORY.headerBg}
        extraStyle={{
          border: `1px solid ${SAKURA_STORY.glassBorder}`,
          boxShadow: SAKURA_STORY.shadow,
        }}
      />
      <SakuraStoryAvatarRing size={size + 10} />
      <span
        className="absolute left-1/2 -top-1.5 -translate-x-1/2 text-[11px] leading-none"
        aria-hidden
        style={{ filter: 'drop-shadow(0 1px 1px rgba(240,140,175,0.35))' }}
      >
        🌸
      </span>
    </span>
  )
}

/** 纯黑：28px 灰度圆、无装饰 */
export function PureBlackAvatarDecor({
  src,
  size = 28,
}: {
  src?: string
  size?: number
}): ReactNode {
  return (
    <AvatarImgOrFallback
      src={src}
      size={size}
      radius={999}
      bg={PURE_BLACK.elevate}
      extraStyle={{
        border: `1px solid ${PURE_BLACK.line}`,
        filter: 'grayscale(1)',
      }}
    />
  )
}
