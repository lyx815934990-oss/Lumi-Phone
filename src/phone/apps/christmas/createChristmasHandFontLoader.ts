/**
 * 圣诞手写信多语言手写体：统一 preload / @font-face / IndexedDB / FontFace 注册。
 */

export type ChristmasHandFontLoader = {
  family: string
  stack: string
  fontUrl: () => string
  isReady: () => boolean
  warm: () => void
  ensureLoaded: () => Promise<boolean>
}

export function createChristmasHandFontLoader(opts: {
  family: string
  woff2Url: string
  idbName: string
  /** DOM id 前缀，如 christmas-ja-letter-font */
  domIdPrefix: string
  sampleText: string
}): ChristmasHandFontLoader {
  const FONT_STORE = 'bin'
  const FONT_KEY = 'woff2-v1'
  let injectPromise: Promise<boolean> | null = null
  let loaded = false
  let warmStarted = false

  const fontUrl = () => String(opts.woff2Url || '').trim()

  const injectPreload = (url: string) => {
    if (typeof document === 'undefined') return
    const id = `${opts.domIdPrefix}-preload-v1`
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'preload'
    link.as = 'font'
    link.type = 'font/woff2'
    link.href = url
    document.head.appendChild(link)
  }

  const injectFace = (url: string) => {
    if (typeof document === 'undefined') return
    const id = `${opts.domIdPrefix}-face-v1`
    if (document.getElementById(id)) return
    const el = document.createElement('style')
    el.id = id
    el.textContent = `@font-face{font-family:'${opts.family}';src:url('${url}') format('woff2');font-display:swap;font-weight:400;font-style:normal;}`
    document.head.appendChild(el)
  }

  const openFontDb = (): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('no idb'))
        return
      }
      const req = indexedDB.open(opts.idbName, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(FONT_STORE)) db.createObjectStore(FONT_STORE)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error ?? new Error('idb open failed'))
    })

  const readCachedFont = async (): Promise<ArrayBuffer | null> => {
    try {
      const db = await openFontDb()
      const buf = await new Promise<ArrayBuffer | null>((resolve, reject) => {
        const tx = db.transaction(FONT_STORE, 'readonly')
        const req = tx.objectStore(FONT_STORE).get(FONT_KEY)
        req.onsuccess = () => {
          const v = req.result
          resolve(v instanceof ArrayBuffer ? v : null)
        }
        req.onerror = () => reject(req.error ?? new Error('idb get failed'))
      })
      db.close()
      return buf
    } catch {
      return null
    }
  }

  const writeCachedFont = async (buf: ArrayBuffer): Promise<void> => {
    try {
      const db = await openFontDb()
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(FONT_STORE, 'readwrite')
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error ?? new Error('idb put failed'))
        tx.objectStore(FONT_STORE).put(buf, FONT_KEY)
      })
      db.close()
    } catch {
      /* ignore quota */
    }
  }

  const registerFontBuffer = async (buf: ArrayBuffer): Promise<boolean> => {
    if (typeof document === 'undefined' || !('fonts' in document)) return true
    const face = new FontFace(opts.family, buf, {
      style: 'normal',
      weight: '400',
      display: 'swap',
    })
    const loadedFace = await face.load()
    document.fonts.add(loadedFace)
    try {
      await document.fonts.load(`21px '${opts.family}'`, opts.sampleText)
    } catch {
      /* already added */
    }
    return true
  }

  const ensureLoaded = async (): Promise<boolean> => {
    if (loaded) return true
    if (!injectPromise) {
      injectPromise = (async () => {
        const url = fontUrl()
        if (!url) return false
        injectPreload(url)
        injectFace(url)
        if (typeof document === 'undefined' || !('fonts' in document)) {
          loaded = true
          return true
        }
        try {
          const cached = await readCachedFont()
          if (cached && cached.byteLength > 1000) {
            await registerFontBuffer(cached)
            loaded = true
            return true
          }
          const res = await fetch(url)
          if (!res.ok) throw new Error(`font http ${res.status}`)
          const buf = await res.arrayBuffer()
          if (buf.byteLength < 1000) throw new Error('font too small')
          await registerFontBuffer(buf)
          void writeCachedFont(buf)
          try {
            if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
              const reg = await navigator.serviceWorker.ready
              reg.active?.postMessage({ type: 'lumi-cache-urls', urls: [url] })
            }
          } catch {
            /* ignore */
          }
          loaded = true
          return true
        } catch {
          injectPromise = null
          loaded = false
          return false
        }
      })()
    }
    return injectPromise
  }

  return {
    family: opts.family,
    stack: `'${opts.family}'`,
    fontUrl,
    isReady: () => loaded,
    warm: () => {
      if (warmStarted || loaded) return
      warmStarted = true
      void ensureLoaded()
    },
    ensureLoaded,
  }
}
