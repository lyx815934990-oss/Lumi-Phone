import type { WeChatChatImage, WeChatImageMime } from './newFriendsPersona/types'

function parseDataUrlParts(dataUrl: string): { mime: string; base64: string } | null {
  const m = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim())
  if (!m) return null
  return { mime: String(m[1] ?? '').toLowerCase(), base64: String(m[2] ?? '').trim() }
}

function isSupportedStickerMime(mime: string): mime is WeChatImageMime {
  return mime === 'image/jpeg' || mime === 'image/png' || mime === 'image/gif' || mime === 'image/webp'
}

export function guessStickerMimeFromUrl(url: string): WeChatImageMime | null {
  const path = url.split('?')[0]?.split('#')[0]?.toLowerCase() ?? ''
  if (path.endsWith('.gif')) return 'image/gif'
  if (path.endsWith('.webp')) return 'image/webp'
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg'
  return null
}

function sniffStickerMimeFromBytes(buf: ArrayBuffer): WeChatImageMime | null {
  const u8 = new Uint8Array(buf.slice(0, 12))
  if (u8.length < 3) return null
  const head6 = String.fromCharCode(...u8.slice(0, 6))
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return 'image/gif'
  if (u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47) return 'image/png'
  if (u8[0] === 0xff && u8[1] === 0xd8 && u8[2] === 0xff) return 'image/jpeg'
  if (u8.length >= 12 && head6.startsWith('RIFF') && String.fromCharCode(...u8.slice(8, 12)) === 'WEBP') {
    return 'image/webp'
  }
  return null
}

function sniffStickerMimeFromBase64(base64: string): WeChatImageMime | null {
  try {
    const sample = atob(base64.slice(0, 24))
    const bytes = new Uint8Array(sample.length)
    for (let i = 0; i < sample.length; i += 1) bytes[i] = sample.charCodeAt(i)
    return sniffStickerMimeFromBytes(bytes.buffer)
  } catch {
    return null
  }
}

function normalizeHttpContentType(raw: string): string {
  const head = raw.split(';')[0]?.trim().toLowerCase() ?? ''
  return head
}

function resolveStickerMime(rawMime: string, url: string, buf: ArrayBuffer): WeChatImageMime | null {
  const mime = normalizeHttpContentType(rawMime)
  if (isSupportedStickerMime(mime)) return mime
  return sniffStickerMimeFromBytes(buf) ?? guessStickerMimeFromUrl(url)
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  let binary = ''
  const bytes = new Uint8Array(buf)
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    const sub = bytes.subarray(i, i + chunk)
    binary += String.fromCharCode(...sub)
  }
  return btoa(binary)
}

export function resolveFetchUrl(raw: string): string {
  const t = raw.trim()
  if (/^https?:\/\//i.test(t) || t.startsWith('blob:') || t.startsWith('data:')) return t
  if (typeof window !== 'undefined' && t.startsWith('/')) {
    return new URL(t, window.location.origin).href
  }
  return t
}

function isDisplayableRemoteStickerUrl(url: string): boolean {
  const t = url.trim()
  if (!t) return false
  if (/^https?:\/\//i.test(t)) return true
  if (t.startsWith('/')) return true
  if (/^data:image\/(?:jpeg|png|gif|webp)/i.test(t)) return true
  return false
}

function loadImageElement(src: string, crossOrigin = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (crossOrigin) img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image_load_failed'))
    img.src = src
  })
}

async function fetchStickerBytes(url: string): Promise<{ base64: string; mime: WeChatImageMime }> {
  const resolved = resolveFetchUrl(url)
  let resp: Response
  try {
    resp = await fetch(resolved, { mode: 'cors', credentials: 'omit', cache: 'force-cache' })
  } catch {
    try {
      resp = await fetch(resolved, { credentials: 'omit' })
    } catch {
      throw new Error('sticker_fetch_network_failed')
    }
  }
  if (!resp.ok) throw new Error(`sticker_fetch_failed:${resp.status}`)
  const buf = await resp.arrayBuffer()
  const mime = resolveStickerMime(resp.headers.get('content-type') ?? '', resolved, buf)
  if (!mime) throw new Error('unsupported_sticker_mime')
  return { base64: arrayBufferToBase64(buf), mime }
}

async function rasterizeStaticImageToJpeg(src: string): Promise<{ base64: string; mime: 'image/jpeg' }> {
  let revokeUrl: string | null = null
  let loadSrc = src
  try {
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      try {
        const fetched = await fetchStickerBytes(src)
        const buf = Uint8Array.from(atob(fetched.base64), (c) => c.charCodeAt(0))
        loadSrc = URL.createObjectURL(new Blob([buf], { type: fetched.mime }))
        revokeUrl = loadSrc
      } catch {
        loadSrc = resolveFetchUrl(src)
      }
    }
    let img: HTMLImageElement
    try {
      img = await loadImageElement(loadSrc, true)
    } catch {
      img = await loadImageElement(loadSrc, false)
    }
    const width = Math.max(1, img.naturalWidth || img.width || 1)
    const height = Math.max(1, img.naturalHeight || img.height || 1)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas_ctx_unavailable')
    // JPEG 无透明通道：先铺白底，避免透明区变成黑边
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92)
    const jpeg = parseDataUrlParts(jpegDataUrl)
    if (!jpeg?.base64) throw new Error('jpeg_encode_failed')
    return { base64: jpeg.base64, mime: 'image/jpeg' }
  } finally {
    if (revokeUrl) URL.revokeObjectURL(revokeUrl)
  }
}

export async function stickerUrlToImagePayload(url: string): Promise<{ base64: string; mime: WeChatImageMime }> {
  const raw = url.trim()
  if (!raw) throw new Error('empty_sticker_url')

  if (raw.startsWith('blob:')) {
    return fetchStickerBytes(raw)
  }

  const parsed = parseDataUrlParts(raw)
  if (parsed?.base64) {
    if (isSupportedStickerMime(parsed.mime)) {
      return { base64: parsed.base64, mime: parsed.mime }
    }
    const sniffed = sniffStickerMimeFromBase64(parsed.base64)
    if (sniffed) return { base64: parsed.base64, mime: sniffed }
  }

  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) {
    try {
      const fetched = await fetchStickerBytes(raw)
      if (fetched.mime === 'image/gif' || fetched.mime === 'image/webp') return fetched
      if (isSupportedStickerMime(fetched.mime)) return fetched
    } catch {
      // 外链无 CORS 时改走 Image 栅格化（动图下一步单独处理）
    }
  }

  const guessed = guessStickerMimeFromUrl(raw)
  if (guessed === 'image/gif' || guessed === 'image/webp') {
    try {
      return await fetchStickerBytes(raw)
    } catch {
      throw new Error('sticker_animated_fetch_failed')
    }
  }

  if (parsed?.base64) {
    try {
      return await rasterizeStaticImageToJpeg(raw)
    } catch {
      throw new Error('sticker_data_url_decode_failed')
    }
  }

  return rasterizeStaticImageToJpeg(raw)
}

export type StickerSendPayload =
  | { mode: 'embedded'; base64: string; mime: WeChatImageMime }
  | { mode: 'remote'; url: string; mime: WeChatImageMime; reason: string }

/**
 * 表情包发送载荷：优先内嵌 base64；GIF/WebP 等外链若因 CORS 读不到字节，
 * 回退为 remoteUrl 展示（浏览器能打开的链接仍可当图发），避免退化成纯文本提示句。
 */
export async function stickerUrlToSendPayload(url: string): Promise<StickerSendPayload> {
  const raw = url.trim()
  if (!raw) throw new Error('empty_sticker_url')
  try {
    const embedded = await stickerUrlToImagePayload(raw)
    return { mode: 'embedded', base64: embedded.base64, mime: embedded.mime }
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e)
    if (!isDisplayableRemoteStickerUrl(raw)) throw e instanceof Error ? e : new Error(reason)
    const mime = guessStickerMimeFromUrl(raw) ?? 'image/gif'
    return { mode: 'remote', url: resolveFetchUrl(raw), mime, reason }
  }
}

export function toWeChatChatImageFromStickerPayload(payload: StickerSendPayload): WeChatChatImage {
  if (payload.mode === 'embedded') {
    return { base64: payload.base64, type: payload.mime }
  }
  return { base64: '', type: payload.mime, remoteUrl: payload.url }
}

/** 气泡 / 相册 / 收藏用的可显示 src */
export function resolveWeChatChatImageSrc(img: {
  base64?: string
  type?: string
  remoteUrl?: string
} | null | undefined): string {
  if (!img) return ''
  const remote = String(img.remoteUrl ?? '').trim()
  if (remote) {
    if (/^https?:\/\//i.test(remote) || remote.startsWith('/') || remote.startsWith('data:') || remote.startsWith('blob:')) {
      return remote.startsWith('/') ? resolveFetchUrl(remote) : remote
    }
  }
  const raw = String(img.base64 ?? '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) return raw
  const mime =
    img.type === 'image/png' || img.type === 'image/gif' || img.type === 'image/webp' || img.type === 'image/jpeg'
      ? img.type
      : 'image/jpeg'
  const clipped = raw.replace(/^data:image\/(?:jpeg|png|gif|webp);base64,/i, '')
  if (!clipped) return ''
  return `data:${mime};base64,${clipped}`
}

/** 是否有可用于 vision / 离线内嵌的真实 base64（排除 remote-only） */
export function hasEmbeddedWeChatChatImage(img: {
  base64?: string
  remoteUrl?: string
} | null | undefined): boolean {
  const b64 = String(img?.base64 ?? '')
    .trim()
    .replace(/^data:image\/(?:jpeg|png|gif|webp);base64,/i, '')
  return b64.length >= 64
}

export function arrayBufferToBase64ForMedia(buf: ArrayBuffer): string {
  return arrayBufferToBase64(buf)
}
