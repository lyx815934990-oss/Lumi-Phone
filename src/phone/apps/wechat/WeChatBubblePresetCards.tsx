import { useEffect, useMemo, useState } from 'react'
import { Pressable } from '../../components/Pressable'
import { resolvePublicImageUrl } from '../../../publicAssetUrl'
import type { WeChatBubbleTheme, WeChatTheme } from '../../types'
import { wechatChatRoomBgToStyle } from './wechatChatRoomBg'
import {
  type WeChatBubblePreset,
  isTwitterXNightMode,
  isTwitterXPresetActive,
  isWechatClassicNightMode,
  isWechatClassicPresetActive,
  resolveDiscordPreset,
  resolveTwitterXPreset,
  resolveWechatClassicPreset,
  wechatBubblePresetMatchesActive,
} from './wechatBubblePresets'
import { isDiscordNightMode, isDiscordPresetActive } from './wechatBubbleDiscordUi'
import { bubbleTemplateFontFamily } from './wechatBubbleTemplateFonts'

/** 外观 › 聊天气泡模版分组（按风格归类，避免一坨乱摆） */
const PRESET_GROUPS: { id: string; title: string; ids: readonly string[] }[] = [
  {
    id: 'base',
    title: '基础',
    ids: ['wechat-app-default', 'lumi-liquid-glass'],
  },
  {
    id: 'messenger',
    title: '通讯软件',
    ids: [
      'wechat-app-classic',
      'imessage-ios',
      'telegram-mobile',
      'talkmaker-kakao',
      'line-jp',
      'discord-classic-dark',
      'twitter-x',
      'qq-2008-classic',
    ],
  },
  {
    id: 'retro',
    title: '复古怀旧',
    ids: ['pixel-handheld', 'receipt-konbini', 'nokia-lcd-mono', 'win-xp-luna'],
  },
  {
    id: 'atmosphere',
    title: '氛围装饰',
    ids: [
      'magazine-literary',
      'seoul-minimal',
      'pure-black-oled',
      'otome-cream-rose',
      'vapor-neon',
      'y2k-jelly-candy',
      'pop-comic-pow',
      'dessert-menu-patisserie',
      'summer-pool-splash',
      'morandi-fog-haze',
      'sakura-story-monogatari',
    ],
  },
]

function MiniBubbleSwatch({
  selfBg,
  otherBg,
  selfText,
  otherText,
  chatRoomDefaultBg,
  fontFamily,
}: {
  selfBg: string
  otherBg: string
  selfText: string
  otherText: string
  chatRoomDefaultBg: WeChatBubblePreset['chatRoomDefaultBg']
  fontFamily?: string
}) {
  return (
    <div
      className="overflow-hidden rounded-[10px]"
      style={wechatChatRoomBgToStyle(chatRoomDefaultBg, resolvePublicImageUrl)}
    >
      <div
        className="flex items-end justify-center gap-2 px-1 py-2"
        style={fontFamily ? { fontFamily } : undefined}
      >
        <span
          className="inline-block max-w-[72px] rounded-[6px] px-2 py-1 text-[10px] leading-snug"
          style={{ background: otherBg, color: otherText, boxShadow: '0 0 0 1px rgba(0,0,0,0.04)' }}
        >
          对方
        </span>
        <span
          className="inline-block max-w-[72px] rounded-[6px] px-2 py-1 text-[10px] leading-snug"
          style={{ background: selfBg, color: selfText }}
        >
          我方
        </span>
      </div>
    </div>
  )
}

function BubblePresetCard({
  preset,
  active,
  wechatTheme,
  onApply,
  onTwitterNightChange,
  onWechatNightChange,
  onDiscordNightChange,
}: {
  preset: WeChatBubblePreset
  active: boolean
  wechatTheme: WeChatTheme
  onApply: (preset: WeChatBubblePreset) => void
  onTwitterNightChange?: (night: boolean) => void
  onWechatNightChange?: (night: boolean) => void
  onDiscordNightChange?: (night: boolean) => void
}) {
  const showTwitterNightSwatch =
    preset.id === 'twitter-x' &&
    isTwitterXPresetActive(wechatTheme) &&
    isTwitterXNightMode(wechatTheme)
  const showWechatNightSwatch =
    preset.id === 'wechat-app-classic' &&
    isWechatClassicPresetActive(wechatTheme) &&
    isWechatClassicNightMode(wechatTheme)
  const showDiscordNightSwatch =
    preset.id === 'discord-classic-dark' &&
    isDiscordPresetActive(wechatTheme) &&
    isDiscordNightMode(wechatTheme)
  const swatchPreset =
    preset.id === 'twitter-x'
      ? resolveTwitterXPreset(showTwitterNightSwatch)
      : preset.id === 'wechat-app-classic'
        ? resolveWechatClassicPreset(showWechatNightSwatch)
        : preset.id === 'discord-classic-dark'
          ? resolveDiscordPreset(
              isDiscordPresetActive(wechatTheme) ? showDiscordNightSwatch : false,
            )
          : preset

  return (
    <Pressable
      type="button"
      onClick={() => onApply(preset)}
      className="rounded-[16px] border p-3 text-left transition-[background-color,box-shadow] duration-150"
      style={{
        borderColor: active ? 'var(--wx-primary)' : 'var(--wx-border)',
        background: active ? 'rgba(0,0,0,0.04)' : 'var(--wx-surface)',
        boxShadow: active
          ? '0 0 0 1px color-mix(in oklab, var(--wx-primary) 35%, transparent)'
          : undefined,
      }}
      aria-pressed={active}
    >
      <MiniBubbleSwatch
        selfBg={
          preset.id === 'lumi-liquid-glass'
            ? 'rgba(255,255,255,0.42)'
            : swatchPreset.bubble.selfBubbleBg
        }
        otherBg={
          preset.id === 'lumi-liquid-glass'
            ? 'rgba(255,255,255,0.32)'
            : swatchPreset.bubble.otherBubbleBg
        }
        selfText={swatchPreset.selfBubbleText}
        otherText={swatchPreset.otherBubbleText}
        chatRoomDefaultBg={swatchPreset.chatRoomDefaultBg}
        fontFamily={
          preset.bubble.bubbleTailStyle
            ? bubbleTemplateFontFamily(preset.bubble.bubbleTailStyle)
            : undefined
        }
      />
      <p
        className="mt-1 text-[12px] font-medium"
        style={{
          color: 'var(--wx-text)',
          fontFamily: preset.bubble.bubbleTailStyle
            ? bubbleTemplateFontFamily(preset.bubble.bubbleTailStyle)
            : undefined,
        }}
      >
        {preset.name}
        {active ? (
          <span className="ml-1.5 text-[10px] font-normal" style={{ color: 'var(--wx-text-muted)' }}>
            当前
          </span>
        ) : null}
      </p>
      {preset.id === 'twitter-x' && onTwitterNightChange ? (
        <label
          className="mt-2 flex items-center gap-1.5 text-[11px]"
          style={{ color: 'var(--wx-text-muted)' }}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={isTwitterXPresetActive(wechatTheme) && isTwitterXNightMode(wechatTheme)}
            onChange={(e) => {
              e.stopPropagation()
              onTwitterNightChange(e.target.checked)
            }}
            onClick={(e) => e.stopPropagation()}
            className="h-3.5 w-3.5 accent-[#1DA1F2]"
          />
          夜间模式
        </label>
      ) : null}
      {preset.id === 'wechat-app-classic' && onWechatNightChange ? (
        <label
          className="mt-2 flex items-center gap-1.5 text-[11px]"
          style={{ color: 'var(--wx-text-muted)' }}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={
              isWechatClassicPresetActive(wechatTheme) && isWechatClassicNightMode(wechatTheme)
            }
            onChange={(e) => {
              e.stopPropagation()
              onWechatNightChange(e.target.checked)
            }}
            onClick={(e) => e.stopPropagation()}
            className="h-3.5 w-3.5 accent-[#07C160]"
          />
          夜间模式
        </label>
      ) : null}
      {preset.id === 'discord-classic-dark' && onDiscordNightChange ? (
        <label
          className="mt-2 flex items-center gap-1.5 text-[11px]"
          style={{ color: 'var(--wx-text-muted)' }}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={isDiscordPresetActive(wechatTheme) && isDiscordNightMode(wechatTheme)}
            onChange={(e) => {
              e.stopPropagation()
              onDiscordNightChange(e.target.checked)
            }}
            onClick={(e) => e.stopPropagation()}
            className="h-3.5 w-3.5 accent-[#5865F2]"
          />
          夜间模式
        </label>
      ) : null}
    </Pressable>
  )
}

export function WeChatBubblePresetCards({
  presets,
  activeBubble,
  selfBubbleText,
  otherBubbleText,
  wechatTheme,
  bubbleScope,
  onApply,
  onTwitterNightChange,
  onWechatNightChange,
  onDiscordNightChange,
}: {
  presets: WeChatBubblePreset[]
  activeBubble: WeChatBubbleTheme
  selfBubbleText: string
  otherBubbleText: string
  wechatTheme: WeChatTheme
  bubbleScope: 'global' | 'role'
  onApply: (preset: WeChatBubblePreset) => void
  /** Twitter / X 卡片上的夜间模式勾选 */
  onTwitterNightChange?: (night: boolean) => void
  /** 微信 App 卡片上的夜间模式勾选 */
  onWechatNightChange?: (night: boolean) => void
  /** Discord 卡片上的夜间模式勾选 */
  onDiscordNightChange?: (night: boolean) => void
}) {
  const sections = useMemo(() => {
    const byId = new Map(presets.map((p) => [p.id, p]))
    const groupedIds = new Set(PRESET_GROUPS.flatMap((g) => g.ids))
    const leftover = presets.filter((p) => !groupedIds.has(p.id))
    return [
      ...PRESET_GROUPS.map((g) => ({
        id: g.id,
        title: g.title,
        items: g.ids.map((id) => byId.get(id)).filter((p): p is WeChatBubblePreset => !!p),
      })),
      ...(leftover.length ? [{ id: 'other', title: '其它', items: leftover }] : []),
    ].filter((s) => s.items.length > 0)
  }, [presets])

  const activePresetId = useMemo(() => {
    const hit = presets.find((preset) =>
      wechatBubblePresetMatchesActive(
        preset,
        activeBubble,
        selfBubbleText,
        otherBubbleText,
        wechatTheme,
        bubbleScope,
      ),
    )
    return hit?.id ?? null
  }, [presets, activeBubble, selfBubbleText, otherBubbleText, wechatTheme, bubbleScope])

  const tabFromActive = useMemo(() => {
    if (!activePresetId) return sections[0]?.id ?? 'base'
    return (
      sections.find((s) => s.items.some((p) => p.id === activePresetId))?.id ??
      sections[0]?.id ??
      'base'
    )
  }, [activePresetId, sections])

  const [tabId, setTabId] = useState(tabFromActive)

  useEffect(() => {
    setTabId(tabFromActive)
  }, [tabFromActive])

  const activeSection = sections.find((s) => s.id === tabId) ?? sections[0]

  if (!activeSection) return null

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        className="flex gap-1 overflow-x-auto rounded-[12px] p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        style={{ background: 'rgba(0,0,0,0.04)' }}
        role="tablist"
        aria-label="气泡模版分类"
      >
        {sections.map((section) => {
          const on = section.id === activeSection.id
          const hasCurrent = section.items.some((p) => p.id === activePresetId)
          return (
            <button
              key={section.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTabId(section.id)}
              className="relative shrink-0 rounded-[10px] px-3 py-2 text-center text-[12px] font-medium transition-colors"
              style={{
                color: on ? 'var(--wx-text)' : 'var(--wx-text-muted)',
                background: on ? 'var(--wx-surface)' : 'transparent',
                boxShadow: on ? '0 1px 2px rgba(0,0,0,0.06)' : undefined,
              }}
            >
              {section.title}
              {hasCurrent ? (
                <span
                  className="ml-1 inline-block size-1.5 rounded-full align-middle"
                  style={{ background: 'var(--wx-primary)' }}
                  aria-label="当前主题所在分类"
                />
              ) : null}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        aria-label={activeSection.title}
        className="grid grid-cols-2 gap-2 lg:grid-cols-4"
      >
        {activeSection.items.map((preset) => {
          const active = preset.id === activePresetId
          return (
            <BubblePresetCard
              key={preset.id}
              preset={preset}
              active={active}
              wechatTheme={wechatTheme}
              onApply={onApply}
              onTwitterNightChange={onTwitterNightChange}
              onWechatNightChange={onWechatNightChange}
              onDiscordNightChange={onDiscordNightChange}
            />
          )
        })}
      </div>
    </div>
  )
}
