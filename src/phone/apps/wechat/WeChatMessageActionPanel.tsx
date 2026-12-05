import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import {
  CornerUpLeft,
  CheckSquare,
  Copy,
  Edit,
  ImageDown,
  Languages,
  MessageCircleHeart,
  RefreshCcw,
  Share,
  SmilePlus,
  Star,
  Trash2,
} from 'lucide-react'

import { Pressable } from '../../components/Pressable'

/** 长按菜单弹簧弹出 */
const ACTION_PANEL_SPRING = { type: 'spring' as const, stiffness: 420, damping: 22, mass: 0.85 }

export type WeChatMessageActionId =
  | 'copy'
  | 'forward'
  | 'favorite'
  | 'saveToAlbum'
  | 'delete'
  | 'multiSelect'
  | 'quote'
  | 'translate'
  | 'viewInnerOs'
  | 'edit'
  | 'recall'
  | 'resynthesizeVoice'
  | 'addReaction'

export type WeChatMessageActionChrome =
  | 'default'
  | 'wechat'
  | 'imessage'
  | 'telegram'
  | 'talkmaker'
  | 'line'
  | 'magazine'
  | 'pixel'
  | 'receipt'
  | 'seoul'
  | 'otome'
  | 'y2k-jelly'
  | 'pop-comic'
  | 'dessert-menu'
  | 'summer-pool'
  | 'morandi-fog'
  | 'sakura-story'
  | 'pure-black'
  | 'vapor'
  | 'nokia-lcd'
  | 'win-xp'
  | 'qq-2008'
  | 'discord'

type Action = {
  id: WeChatMessageActionId
  label: string
  Icon: React.ComponentType<{ size?: number; color?: string }>
}

function QuoteRightSvg({ size = 20, color = '#000000' }: { size?: number; color?: string }) {
  const s = Math.max(14, Math.min(28, size))
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      focusable="false"
    >
      <path
        d="M8.2 6.5c-2.1 1.6-3.4 3.7-3.7 6.4-.2 1.7.1 3.1.9 4.1.8 1.1 1.9 1.6 3.2 1.6 1 0 1.9-.3 2.6-1 .7-.7 1-1.6 1-2.7 0-1-.3-1.9-1-2.6-.6-.7-1.5-1-2.6-1h-.4c.2-1.4.9-2.6 2.1-3.6.2-.2.2-.5 0-.7l-.8-.9c-.1-.2-.4-.2-.6-.1Zm9.6 0c-2.1 1.6-3.4 3.7-3.7 6.4-.2 1.7.1 3.1.9 4.1.8 1.1 1.9 1.6 3.2 1.6 1 0 1.9-.3 2.6-1 .7-.7 1-1.6 1-2.7 0-1-.3-1.9-1-2.6-.6-.7-1.5-1-2.6-1h-.4c.2-1.4.9-2.6 2.1-3.6.2-.2.2-.5 0-.7l-.8-.9c-.1-.2-.4-.2-.6-.1Z"
        fill={color}
      />
    </svg>
  )
}

const ACTIONS: Action[] = [
  { id: 'copy', label: '复制', Icon: Copy },
  { id: 'forward', label: '转发', Icon: Share },
  { id: 'favorite', label: '收藏', Icon: Star },
  { id: 'saveToAlbum', label: '存相册', Icon: ImageDown },
  { id: 'delete', label: '删除', Icon: Trash2 },
  { id: 'multiSelect', label: '多选', Icon: CheckSquare },
  { id: 'quote', label: '引用', Icon: QuoteRightSvg },
  { id: 'translate', label: '翻译', Icon: Languages },
  { id: 'viewInnerOs', label: '内心OS', Icon: MessageCircleHeart },
  { id: 'edit', label: '编辑', Icon: Edit },
  { id: 'recall', label: '撤回', Icon: CornerUpLeft },
  { id: 'resynthesizeVoice', label: '重合成', Icon: RefreshCcw },
  { id: 'addReaction', label: '添加贴纸', Icon: SmilePlus },
]

export type PanelAnchor = {
  rect: DOMRect
  preferBelow: boolean
}

type ChromeSkin = {
  panelClass: string
  panelStyle?: CSSProperties
  cellClass: string
  cellHoverBg: string
  iconColor: string
  labelStyle: CSSProperties
  enterAnim: string
  keyframes: string
  fontFaces?: string
}

function resolveChromeSkin(chrome: WeChatMessageActionChrome): ChromeSkin {
  switch (chrome) {
    case 'pixel':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[196px] p-1',
        panelStyle: {
          background: '#1A2429',
          border: '2px solid #F5F7F6',
          boxShadow: '4px 4px 0 #0A1012',
          borderRadius: 0,
          fontFamily:
            '"Zpix", "Fusion Pixel", "Fusion Pixel 12px Proportional Simplified Chinese", ui-monospace, monospace',
          WebkitFontSmoothing: 'none',
          imageRendering: 'pixelated',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: '#0A1012',
        iconColor: '#7FD1B9',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#F5F7F6',
          letterSpacing: 0,
        },
        enterAnim: 'wxActionPanelPixelIn 180ms steps(3)',
        keyframes: `@keyframes wxActionPanelPixelIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`,
      }
    case 'receipt':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[196px] p-1.5',
        panelStyle: {
          background: '#F7F4EE',
          borderTop: '1px dashed #C9C2B6',
          borderBottom: '1px dashed #C9C2B6',
          borderLeft: 'none',
          borderRight: 'none',
          borderRadius: 0,
          boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
          fontFamily:
            '"SF Mono", "JetBrains Mono", "Courier New", "PingFang SC", "Microsoft YaHei", monospace',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: 'rgba(0,0,0,0.04)',
        iconColor: '#3A3A3A',
        labelStyle: {
          marginTop: 4,
          fontSize: 10,
          lineHeight: 1,
          color: '#5C5C5C',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        },
        enterAnim: 'wxActionPanelReceiptIn 220ms ease-out',
        keyframes: `@keyframes wxActionPanelReceiptIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }`,
      }
    case 'seoul':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[188px] p-1',
        panelStyle: {
          background: '#F7F5F1',
          border: '1px solid #E6E1D8',
          borderRadius: 2,
          boxShadow: 'none',
          fontWeight: 300,
        },
        cellClass: 'flex h-[42px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: 'rgba(0,0,0,0.03)',
        iconColor: '#2C2A27',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#8A847A',
          fontWeight: 300,
          letterSpacing: '0.04em',
        },
        enterAnim: 'wxActionPanelSeoulIn 240ms ease-out',
        keyframes: `@keyframes wxActionPanelSeoulIn { from { opacity: 0; } to { opacity: 1; } }`,
      }
    case 'magazine':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-2',
        panelStyle: {
          background: '#FFFFFF',
          border: '1px solid #E5E5E0',
          borderRadius: 0,
          boxShadow: '0 10px 28px rgba(28,25,22,0.08)',
          fontFamily: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: '#F3EEE4',
        iconColor: '#1C1916',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#8C8C8C',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        },
        enterAnim: 'wxActionPanelMagazineIn 280ms ease-out',
        keyframes: `@keyframes wxActionPanelMagazineIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`,
      }
    case 'otome':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[196px] p-1.5',
        panelStyle: {
          background: 'rgba(255,255,255,0.96)',
          border: '1px solid #F2DFE0',
          borderRadius: 18,
          boxShadow: '0 8px 28px rgba(183,110,121,0.14)',
          backdropFilter: 'blur(10px)',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: '#F8ECEC',
        iconColor: '#B76E79',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#6B4A4E',
        },
        enterAnim: 'wxActionPanelOtomeIn 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: `@keyframes wxActionPanelOtomeIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }`,
      }
    case 'y2k-jelly':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[196px] p-1.5',
        panelStyle: {
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 55%), linear-gradient(180deg, #FFFFFF, #FFFFFF)',
          border: '1px solid #FF7EC8',
          borderRadius: 18,
          boxShadow: 'inset 0 -3px 6px rgba(255,126,200,0.18), 0 4px 16px rgba(255,126,200,0.22)',
          fontFamily:
            '"Nunito", "Varela Round", -apple-system, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[14px] px-1.5',
        cellHoverBg: 'rgba(255,126,200,0.12)',
        iconColor: '#FF7EC8',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          fontWeight: 600,
          color: '#4B3A5E',
        },
        enterAnim: 'wxActionPanelY2kJellyIn 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: `@keyframes wxActionPanelY2kJellyIn { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }`,
      }
    case 'dessert-menu':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-2',
        panelStyle: {
          background: '#FFF5E6',
          border: '1px solid rgba(90,58,46,0.2)',
          borderRadius: 14,
          boxShadow: '0 2px 0 rgba(90,58,46,0.1)',
          fontFamily: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: 'rgba(232,85,109,0.1)',
        iconColor: '#5A3A2E',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#4A332A',
        },
        enterAnim: 'wxActionPanelDessertMenuIn 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: `@keyframes wxActionPanelDessertMenuIn { from { opacity: 0; transform: translateY(12px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }`,
      }
    case 'sakura-story':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-2',
        panelStyle: {
          background: 'rgba(255,255,255,0.7)',
          border: '1px solid rgba(240,140,175,0.35)',
          borderRadius: 20,
          boxShadow: '0 8px 28px rgba(224,112,154,0.1)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          fontFamily: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center rounded-[16px] px-1.5',
        cellHoverBg: 'rgba(240,140,175,0.14)',
        iconColor: '#E0709A',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#5A3D48',
        },
        enterAnim: 'wxActionPanelSakuraStoryIn 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: `@keyframes wxActionPanelSakuraStoryIn { from { opacity: 0; transform: translateY(-8px) rotate(-2deg); } to { opacity: 1; transform: translateY(0) rotate(0deg); } }`,
      }
    case 'pure-black':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-2',
        panelStyle: {
          background: '#0A0A0A',
          border: '1px solid #1F1F1F',
          borderRadius: 14,
          boxShadow: 'none',
          fontFamily: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: 'rgba(255,255,255,0.08)',
        iconColor: '#FFFFFF',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#F5F5F5',
        },
        enterAnim: 'wxActionPanelPureBlackIn 150ms linear',
        keyframes: `@keyframes wxActionPanelPureBlackIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }`,
      }
    case 'summer-pool':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-2',
        panelStyle: {
          background: 'rgba(255,255,255,0.55)',
          border: '1px solid rgba(255,255,255,0.65)',
          borderRadius: 20,
          boxShadow: '0 4px 18px rgba(29,167,224,0.18)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          fontFamily: '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center rounded-[16px] px-1.5',
        cellHoverBg: 'rgba(29,167,224,0.12)',
        iconColor: '#0E6FA0',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          fontWeight: 600,
          color: '#0E3B52',
        },
        enterAnim: 'wxActionPanelSummerPoolIn 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: `@keyframes wxActionPanelSummerPoolIn { from { opacity: 0; transform: translateY(-10px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }`,
      }
    case 'pop-comic':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[196px] p-1.5',
        panelStyle: {
          background: '#FFD93B',
          border: '3px solid #111111',
          borderRadius: 4,
          boxShadow: '4px 4px 0 #111111',
          fontFamily: '"Impact", "Arial Black", "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: '#FFFFFF',
        iconColor: '#111111',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          fontWeight: 900,
          color: '#111111',
          textTransform: 'uppercase' as const,
          letterSpacing: '0.04em',
        },
        enterAnim: 'wxActionPanelPopComicIn 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: `@keyframes wxActionPanelPopComicIn { from { opacity: 0; transform: scale(0.5) rotate(-6deg); } to { opacity: 1; transform: scale(1) rotate(0deg); } }`,
      }
    case 'vapor':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-1.5',
        panelStyle: {
          background: '#2A1548',
          border: '1px solid #00F0FF',
          borderRadius: 4,
          boxShadow: '0 0 18px rgba(0,240,255,0.35), 0 8px 28px rgba(0,0,0,0.35)',
          fontFamily: 'ui-monospace, "SF Mono", Consolas, monospace',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: 'rgba(255,110,199,0.16)',
        iconColor: '#00F0FF',
        labelStyle: {
          marginTop: 4,
          fontSize: 10,
          lineHeight: 1,
          color: '#FF6EC7',
          letterSpacing: '0.1em',
          textShadow: '0 0 6px rgba(255,110,199,0.55)',
        },
        enterAnim: 'wxActionPanelVaporIn 180ms linear',
        keyframes: `@keyframes wxActionPanelVaporIn { from { opacity: 0; filter: hue-rotate(40deg); } to { opacity: 1; filter: none; } }`,
      }
    case 'nokia-lcd':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[196px] p-1',
        panelStyle: {
          background: '#C5D18A',
          border: '2px solid #2E3A1F',
          borderRadius: 2,
          boxShadow: 'none',
          fontFamily: '"Courier New", "PingFang SC", "Microsoft YaHei", monospace',
          WebkitFontSmoothing: 'none',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: '#9CB23E',
        iconColor: '#2E3A1F',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#2E3A1F',
          letterSpacing: 0,
          fontFamily: '"Courier New", "PingFang SC", "Microsoft YaHei", monospace',
        },
        enterAnim: 'wxActionPanelNokiaLcdIn 100ms linear',
        keyframes: `@keyframes wxActionPanelNokiaLcdIn { from { opacity: 0; } to { opacity: 1; } }`,
      }
    case 'win-xp':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-1',
        panelStyle: {
          background: '#ECE9D8',
          borderStyle: 'solid',
          borderWidth: 2,
          borderTopColor: '#FFFFFF',
          borderLeftColor: '#FFFFFF',
          borderRightColor: '#716F64',
          borderBottomColor: '#716F64',
          borderRadius: 3,
          boxShadow: 'inset -1px -1px 0 #ACA899, inset 1px 1px 0 #F5F4EA',
          fontFamily: 'Tahoma, "MS Sans Serif", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: '#316AC5',
        iconColor: '#000000',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#000000',
          fontFamily: 'Tahoma, "MS Sans Serif", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        enterAnim: 'wxActionPanelWinXpIn 160ms ease-out',
        keyframes: `@keyframes wxActionPanelWinXpIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`,
      }
    case 'qq-2008':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-1',
        panelStyle: {
          background: '#EAF5FC',
          borderStyle: 'solid',
          borderWidth: 1,
          borderTopColor: '#FFFFFF',
          borderLeftColor: '#FFFFFF',
          borderRightColor: '#6A8FA8',
          borderBottomColor: '#6A8FA8',
          borderRadius: 2,
          boxShadow: 'inset -1px -1px 0 #9DBDD6, inset 1px 1px 0 #F7FBFE',
          fontFamily: 'Tahoma, SimSun, "Songti SC", "Microsoft YaHei", "PingFang SC", sans-serif',
        },
        cellClass: 'flex h-[46px] min-w-0 flex-col items-center justify-center px-1.5',
        cellHoverBg: '#D6E8F5',
        iconColor: '#000000',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#000000',
          fontFamily: 'Tahoma, SimSun, "Songti SC", "Microsoft YaHei", "PingFang SC", sans-serif',
        },
        enterAnim: 'wxActionPanelQq2008In 160ms ease-out',
        keyframes: `@keyframes wxActionPanelQq2008In { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`,
      }
    case 'discord':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[200px] p-1.5',
        panelStyle: {
          background: '#111214',
          border: '1px solid #2B2D31',
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          fontFamily:
            '"gg sans", "Noto Sans", "Helvetica Neue", Helvetica, Arial, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        cellClass: 'flex h-[40px] min-w-0 flex-col items-center justify-center rounded px-1.5',
        cellHoverBg: '#5865F2',
        iconColor: '#DBDEE1',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#DBDEE1',
        },
        enterAnim: 'wxActionPanelDiscordIn 150ms cubic-bezier(0.2, 0, 0, 1)',
        keyframes: `@keyframes wxActionPanelDiscordIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`,
      }
    case 'talkmaker':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[188px] rounded-2xl p-1.5',
        panelStyle: {
          background: '#FEE500',
          border: 'none',
          boxShadow: '0 8px 22px rgba(0,0,0,0.12)',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: 'rgba(0,0,0,0.06)',
        iconColor: '#191919',
        labelStyle: {
          marginTop: 4,
          fontSize: 12,
          lineHeight: 1,
          color: '#191919',
        },
        enterAnim: 'wxActionPanelIn 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        keyframes: `@keyframes wxActionPanelIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`,
      }
    case 'line':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[188px] rounded-2xl border p-1.5',
        panelStyle: {
          background: '#FFFFFF',
          borderColor: 'rgba(0,0,0,0.06)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: '#F0F0F0',
        iconColor: '#06C755',
        labelStyle: {
          marginTop: 4,
          fontSize: 12,
          lineHeight: 1,
          color: '#111111',
        },
        enterAnim: 'wxActionPanelIn 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        keyframes: `@keyframes wxActionPanelIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`,
      }
    case 'telegram':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[188px] rounded-2xl p-1.5',
        panelStyle: {
          background: '#FFFFFF',
          border: 'none',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: '#F1F5F9',
        iconColor: '#3390EC',
        labelStyle: {
          marginTop: 4,
          fontSize: 12,
          lineHeight: 1,
          color: '#222222',
        },
        enterAnim: 'wxActionPanelIn 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        keyframes: `@keyframes wxActionPanelIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`,
      }
    case 'imessage':
      return {
        panelClass: 'max-w-[calc(100vw-32px)] min-w-[188px] rounded-[18px] border p-1.5',
        panelStyle: {
          background: 'rgba(255,255,255,0.92)',
          borderColor: 'rgba(0,0,0,0.08)',
          boxShadow: '0 10px 28px rgba(0,0,0,0.12)',
          backdropFilter: 'blur(16px)',
        },
        cellClass: 'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[12px] px-1.5',
        cellHoverBg: 'rgba(11,147,246,0.08)',
        iconColor: '#0B93F6',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#3A3A3C',
        },
        enterAnim: 'wxActionPanelIn 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        keyframes: `@keyframes wxActionPanelIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`,
      }
    case 'wechat':
      return {
        panelClass:
          'max-w-[calc(100vw-32px)] min-w-[188px] rounded-[10px] border border-[#e5e5e5] bg-[#4c4c4c] p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.18)]',
        panelStyle: undefined,
        cellClass:
          'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[8px] px-1.5 transition-colors duration-150 ease-out',
        cellHoverBg: 'rgba(255,255,255,0.08)',
        iconColor: '#FFFFFF',
        labelStyle: {
          marginTop: 4,
          fontSize: 11,
          lineHeight: 1,
          color: '#FFFFFF',
        },
        enterAnim: 'wxActionPanelIn 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        keyframes: `@keyframes wxActionPanelIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`,
      }
    default:
      return {
        panelClass:
          'max-w-[calc(100vw-32px)] min-w-[188px] rounded-2xl border border-[#e5e5e5] bg-white/96 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md',
        panelStyle: undefined,
        cellClass:
          'flex h-[44px] min-w-0 flex-col items-center justify-center rounded-[10px] px-2 transition-colors duration-150 ease-out',
        cellHoverBg: '#f5f5f5',
        iconColor: '#000000',
        labelStyle: {
          marginTop: 4,
          fontSize: 12,
          lineHeight: 1,
          color: '#000000',
        },
        enterAnim: 'wxActionPanelIn 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        keyframes: `@keyframes wxActionPanelIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`,
      }
  }
}

export function WeChatMessageActionPanel({
  open,
  anchor,
  onAction,
  onClose,
  actionIds,
  chrome = 'default',
}: {
  open: boolean
  anchor: PanelAnchor | null
  onAction: (id: WeChatMessageActionId) => void
  /** 点模糊背景关闭；不传则仅靠外层 pointerdown */
  onClose?: () => void
  actionIds?: WeChatMessageActionId[]
  chrome?: WeChatMessageActionChrome
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelSize, setPanelSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 })
  const skin = useMemo(() => resolveChromeSkin(chrome), [chrome])

  useLayoutEffect(() => {
    if (!open) return
    const el = panelRef.current
    if (!el) return
    const measure = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      setPanelSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, chrome])

  const style = useMemo(() => {
    if (!open || !anchor) return { display: 'none' as const }
    const r = anchor.rect
    const vw = window.innerWidth
    const vh = window.innerHeight
    const margin = 16
    const gap = 10
    const w = panelSize.w || 188
    const h = panelSize.h || 240
    const leftRaw = r.left + r.width / 2 - w / 2
    const left = Math.min(vw - margin - w, Math.max(margin, leftRaw))
    const topRaw = anchor.preferBelow ? r.bottom + gap : r.top - gap - h
    const top = Math.min(vh - margin - h, Math.max(margin, topRaw))
    return {
      position: 'fixed' as const,
      left,
      top,
      zIndex: 1190,
      transformOrigin: anchor.preferBelow ? 'center top' : 'center bottom',
    }
  }, [open, anchor, panelSize])

  const actions = actionIds?.length ? ACTIONS.filter((a) => actionIds.includes(a.id)) : ACTIONS
  const preferBelow = anchor?.preferBelow === true

  /** 聚光灯挖空：四周模糊压暗，中间留出选中气泡（含 1.04 放大余量） */
  const spotlight = useMemo(() => {
    if (!open || !anchor) return null
    const pad = 10
    const scaleExtra = 0.04
    const r = anchor.rect
    const growX = (r.width * scaleExtra) / 2 + pad
    const growY = (r.height * scaleExtra) / 2 + pad
    const left = Math.max(0, r.left - growX)
    const top = Math.max(0, r.top - growY)
    const right = Math.min(window.innerWidth, r.right + growX)
    const bottom = Math.min(window.innerHeight, r.bottom + growY)
    return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top), right, bottom }
  }, [open, anchor])

  const veilStyle: CSSProperties = {
    background: 'rgba(0,0,0,0.34)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
  }

  return createPortal(
    <AnimatePresence>
      {open && anchor && spotlight ? (
        <>
          <motion.div
            key="wx-action-spotlight"
            className="pointer-events-none fixed inset-0 z-[1180]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden
          >
            {/* 上 */}
            <button
              type="button"
              aria-label="关闭消息菜单"
              className="pointer-events-auto absolute left-0 right-0 top-0 border-0 p-0"
              style={{ ...veilStyle, height: spotlight.top }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onClose?.()
              }}
            />
            {/* 下 */}
            <button
              type="button"
              aria-label="关闭消息菜单"
              className="pointer-events-auto absolute bottom-0 left-0 right-0 border-0 p-0"
              style={{
                ...veilStyle,
                top: spotlight.bottom,
                height: Math.max(0, window.innerHeight - spotlight.bottom),
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onClose?.()
              }}
            />
            {/* 左 */}
            <button
              type="button"
              aria-label="关闭消息菜单"
              className="pointer-events-auto absolute left-0 border-0 p-0"
              style={{
                ...veilStyle,
                top: spotlight.top,
                width: spotlight.left,
                height: spotlight.height,
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onClose?.()
              }}
            />
            {/* 右 */}
            <button
              type="button"
              aria-label="关闭消息菜单"
              className="pointer-events-auto absolute border-0 p-0"
              style={{
                ...veilStyle,
                top: spotlight.top,
                left: spotlight.right,
                width: Math.max(0, window.innerWidth - spotlight.right),
                height: spotlight.height,
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onClose?.()
              }}
            />
          </motion.div>
          <motion.div
            key="wx-action-panel"
            ref={panelRef}
            data-wx-message-action-panel=""
            data-wx-action-chrome={chrome}
            className={skin.panelClass}
            initial={{ opacity: 0, scale: 0.86, y: preferBelow ? -8 : 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: preferBelow ? -4 : 4 }}
            transition={ACTION_PANEL_SPRING}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              ...style,
              ...skin.panelStyle,
            }}
          >
            <div className="grid grid-cols-4 gap-1">
              {actions.map(({ id, label, Icon }) => {
                return (
                  <Pressable
                    key={id}
                    type="button"
                    className={skin.cellClass}
                    style={{ ['--wx-action-hover' as string]: skin.cellHoverBg }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = skin.cellHoverBg
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent'
                    }}
                    onClick={() => onAction(id)}
                  >
                    <Icon size={id === 'quote' ? 20 : 18} color={skin.iconColor} aria-hidden />
                    <span style={skin.labelStyle}>{label}</span>
                  </Pressable>
                )
              })}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
