import { generateMomentsImage } from '../../../components/moments/momentsImageGen'
import type { MomentsImageGenSettings } from '../../../components/moments/useMomentsSettingsStore'
import { loadResolvedImageGenSettings } from '../api/loadResolvedImageGenSettings'
import { loadResolvedImageGenSettingsForChat } from './chatImageGenStyleOverride'
import { buildCharacterMediaImageGenParams } from './characterAppearanceImageGen'
import type { Character, WeChatImageMime } from './newFriendsPersona/types'
import { personaDb } from './newFriendsPersona/idb'
import { imageGenDataUrlToPayload } from './wechatCharacterImageGen'
import { normalizeAppearanceRefPlayerIdentityId } from './appearanceRefContextStore'
import { wechatConversationKey } from './wechatConversationKey'
import {
  appearanceBundleToCharacterPatch,
  resolveScopedAppearanceRefs,
} from './resolveScopedAppearanceRefs'
import {
  isImageGenRateLimitError,
  markImageGenQuotaOrRateLimitBlocked,
} from './wechatMediaSendFrequency'

async function waitForWeChatChatMessageRow(messageId: string, maxMs = 15000): Promise<boolean> {
  const started = Date.now()
  while (Date.now() - started < maxMs) {
    const row = await personaDb.getWeChatChatMessageById(messageId)
    if (row) return true
    await new Promise((resolve) => window.setTimeout(resolve, 120))
  }
  return false
}

export type WeChatImageGenUiPatch = {
  images?: { base64: string; type: WeChatImageMime }[]
  imageGenPending?: boolean
  imageGenAwaitingConfirm?: boolean
  imageGenFailed?: boolean
  /** 「保存并生成」改过的英文提示词；须同步进内存，否则重开编辑器仍读旧值 */
  imageGenPrompt?: string
}

/** 跨 ChatRoom 重挂载与生图回调的全局 UI patch；生图预览直接 setState，聊天室靠此兜底 */
const globalImageGenUiPatches = new Map<string, WeChatImageGenUiPatch>()

export function rememberWeChatImageGenUiPatch(messageId: string, patch: WeChatImageGenUiPatch): void {
  const id = messageId.trim()
  if (!id) return
  globalImageGenUiPatches.set(id, patch)
}

export function getWeChatImageGenUiPatch(messageId: string): WeChatImageGenUiPatch | undefined {
  return globalImageGenUiPatches.get(messageId.trim())
}

export function getWeChatImageGenUiPatchMap(): ReadonlyMap<string, WeChatImageGenUiPatch> {
  return globalImageGenUiPatches
}

export function clearWeChatImageGenUiPatch(messageId: string): void {
  globalImageGenUiPatches.delete(messageId.trim())
}

export function isWeChatImageGenUiPatchResolved(patch: WeChatImageGenUiPatch): boolean {
  return !!patch.images?.[0]?.base64?.trim() || patch.imageGenFailed === true
}

export const WECHAT_IMAGE_GEN_UI_PATCH_EVENT = 'wechat-image-gen-ui-patch'

export function dispatchWeChatImageGenUiPatch(messageId: string, patch: WeChatImageGenUiPatch): void {
  const id = messageId.trim()
  if (!id) return
  rememberWeChatImageGenUiPatch(id, patch)
  window.dispatchEvent(
    new CustomEvent(WECHAT_IMAGE_GEN_UI_PATCH_EVENT, {
      detail: { messageId: id, patch },
    }),
  )
}

export type WeChatCharacterImageGenFailureKind = 'rate_limit' | 'safety' | 'other'

export function classifyWeChatCharacterImageGenFailure(err: unknown): {
  kind: WeChatCharacterImageGenFailureKind
  message: string
} {
  const message = err instanceof Error ? err.message : String(err)
  if (isImageGenRateLimitError(err)) {
    markImageGenQuotaOrRateLimitBlocked(err)
    return { kind: 'rate_limit', message }
  }
  if (/安全审核|content policy|safety|审核未通过|sexual/i.test(message)) {
    return { kind: 'safety', message }
  }
  return { kind: 'other', message }
}

async function markWeChatImageGenFailed(messageId: string): Promise<void> {
  const id = messageId.trim()
  if (!id) return
  try {
    await personaDb.patchWeChatChatMessageById(id, {
      imageGenPending: false,
      imageGenAwaitingConfirm: false,
      imageGenFailed: true,
    })
  } catch {
    /* ignore patch failure */
  }
  dispatchWeChatImageGenUiPatch(id, {
    imageGenPending: false,
    imageGenAwaitingConfirm: false,
    imageGenFailed: true,
  })
}

async function markWeChatImageGenRetrying(messageId: string): Promise<void> {
  const id = messageId.trim()
  if (!id) return
  try {
    // 保留已有图：大图预览重新生成时继续显示旧图 + loading，避免气泡切到占位导致遮罩状态错乱
    await personaDb.patchWeChatChatMessageById(id, {
      imageGenPending: true,
      imageGenAwaitingConfirm: false,
      imageGenFailed: false,
    })
  } catch {
    /* ignore patch failure */
  }
  dispatchWeChatImageGenUiPatch(id, {
    imageGenPending: true,
    imageGenAwaitingConfirm: false,
    imageGenFailed: false,
  })
}

export async function retryWeChatCharacterImageGenMessage(params: {
  messageId: string
  prompt?: string | null
  playerIdentityId?: string | null
}): Promise<
  | { ok: true; images: { base64: string; type: WeChatImageMime }[] }
  | { ok: false; failure: ReturnType<typeof classifyWeChatCharacterImageGenFailure> }
> {
  const messageId = params.messageId.trim()
  if (!messageId) {
    return { ok: false, failure: { kind: 'other', message: 'missing_message_id' } }
  }
  const row = await personaDb.getWeChatChatMessageById(messageId)
  const prompt = params.prompt?.trim() || row?.imageGenPrompt?.trim() || ''
  if (!prompt) {
    return { ok: false, failure: { kind: 'other', message: 'missing_image_gen_prompt' } }
  }
  const characterId = row?.characterId?.trim() || ''
  const character = characterId ? await personaDb.getCharacter(characterId) : null
  const playerIdentityId =
    normalizeAppearanceRefPlayerIdentityId(params.playerIdentityId) ||
    normalizeAppearanceRefPlayerIdentityId(row?.playerIdentityId)
  const conversationKey =
    row?.conversationKey?.trim() ||
    (characterId && playerIdentityId ? wechatConversationKey(characterId, playerIdentityId) : '')
  const globalSettings = await loadResolvedImageGenSettings()
  const settings = await loadResolvedImageGenSettingsForChat({
    conversationKey,
    characterId,
    playerIdentityId,
    globalSettings,
  })
  await markWeChatImageGenRetrying(messageId)
  return finalizeWeChatCharacterImageGenMessage({
    messageId,
    prompt,
    character,
    settings,
    playerIdentityId: playerIdentityId || null,
  })
}

export async function finalizeWeChatCharacterImageGenMessage(params: {
  messageId: string
  prompt: string
  character: Character | null
  settings: MomentsImageGenSettings
  playerIdentityId?: string | null
}): Promise<{ ok: true; images: { base64: string; type: WeChatImageMime }[] } | { ok: false; failure: ReturnType<typeof classifyWeChatCharacterImageGenFailure> }> {
  const messageId = params.messageId.trim()
  if (!messageId) {
    return { ok: false, failure: { kind: 'other', message: 'missing_message_id' } }
  }
  const rowReady = await waitForWeChatChatMessageRow(messageId)
  if (!rowReady) {
    await markWeChatImageGenFailed(messageId)
    return { ok: false, failure: { kind: 'other', message: 'message_not_persisted' } }
  }
  let promptForGen = params.prompt.trim().slice(0, 4000)
  if (promptForGen) {
    try {
      await personaDb.patchWeChatChatMessageById(messageId, { imageGenPrompt: promptForGen })
    } catch {
      /* ignore */
    }
  }
  try {
    let characterForGen = params.character
    const characterId = params.character?.id?.trim() || ''
    let playerIdentityId =
      normalizeAppearanceRefPlayerIdentityId(params.playerIdentityId) ||
      normalizeAppearanceRefPlayerIdentityId(params.character?.playerIdentityId)
    if (characterForGen && characterId) {
      if (!playerIdentityId) {
        try {
          const ch = await personaDb.getCharacter(characterId)
          playerIdentityId = normalizeAppearanceRefPlayerIdentityId(ch?.playerIdentityId)
          if (ch && !params.character?.appearanceRefImages?.length && ch.appearanceRefImages?.length) {
            characterForGen = ch
          }
        } catch {
          /* ignore */
        }
      }
      let playerIdentity = null as Awaited<ReturnType<typeof personaDb.getPlayerIdentity>>
      if (playerIdentityId) {
        try {
          playerIdentity = await personaDb.getPlayerIdentity(playerIdentityId)
        } catch {
          playerIdentity = null
        }
      }
      // 与 Pulse/约会一致：只要有角色就解析本页独立参考图（勿因缺少玩家身份整段跳过）
      const scopedRefs = await resolveScopedAppearanceRefs({
        context: 'chat',
        playerIdentityId: playerIdentityId || null,
        characterId,
        character: characterForGen,
        playerIdentity,
      })
      characterForGen = {
        ...characterForGen,
        ...appearanceBundleToCharacterPatch(scopedRefs.character),
      }
    }
    const dataUrl = await generateMomentsImage(
      buildCharacterMediaImageGenParams({
        prompt: promptForGen || params.prompt,
        settings: params.settings,
        character: characterForGen,
      }),
    )
    const payloadImage = imageGenDataUrlToPayload(dataUrl)
    const images = [{ base64: payloadImage.base64, type: payloadImage.mime }] as {
      base64: string
      type: WeChatImageMime
    }[]
    await personaDb.patchWeChatChatMessageById(messageId, {
      images,
      imageGenPending: false,
      imageGenAwaitingConfirm: false,
      imageGenFailed: false,
    })
    const stored = await personaDb.getWeChatChatMessageById(messageId)
    if (!stored?.images?.length) {
      await markWeChatImageGenFailed(messageId)
      return {
        ok: false,
        failure: { kind: 'other', message: 'image_patch_not_persisted' },
      }
    }
    dispatchWeChatImageGenUiPatch(messageId, {
      images: stored.images,
      imageGenPending: false,
      imageGenAwaitingConfirm: false,
      imageGenFailed: false,
    })
    return { ok: true, images: stored.images }
  } catch (err) {
    const failure = classifyWeChatCharacterImageGenFailure(err)
    await markWeChatImageGenFailed(messageId)
    return { ok: false, failure }
  }
}

export function startWeChatCharacterImageGenInBackground(params: {
  messageId: string
  prompt: string
  character: Character | null
  settings: MomentsImageGenSettings
  playerIdentityId?: string | null
  onComplete?: (result: Awaited<ReturnType<typeof finalizeWeChatCharacterImageGenMessage>>) => void
}): void {
  void finalizeWeChatCharacterImageGenMessage(params).then((result) => {
    params.onComplete?.(result)
  })
}
