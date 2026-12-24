import fs from 'node:fs'
import dns from 'node:dns'
import https from 'node:https'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { defineConfig, loadEnv, type Plugin, type ResolvedConfig } from 'vite'

import { buildNeteaseDevProxyTable } from './viteNeteaseDevProxy'
import { hfMirrorDevProxyPlugin } from './viteHfMirrorDevProxy'

/** 国内环境连 api.bgm.tv 常因 IPv6 先握手超时；优先 IPv4 */
try {
  dns.setDefaultResultOrder('ipv4first')
} catch {
  /* older node */
}

const bgmHttpsAgent = new https.Agent({
  family: 4,
  keepAlive: true,
  timeout: 20_000,
})


function ttfTableChecksum(buf: Buffer, offset: number, length: number): number {
  let sum = 0
  const end = offset + length
  for (let i = offset; i < end; i += 4) {
    let v = 0
    if (i + 4 <= end) v = buf.readUInt32BE(i)
    else {
      const pad = Buffer.alloc(4)
      buf.copy(pad, 0, i, end)
      v = pad.readUInt32BE(0)
    }
    sum = (sum + v) >>> 0
  }
  return sum
}

/** Chrome OTS 拒绝 vhea 0x00010001；改成 1.0 才能当网页字体用。 */
function patchTtfVheaForBrowser(srcBuf: Buffer): Buffer {
  const buf = Buffer.from(srcBuf)
  if (buf.length < 12) return buf
  const numTables = buf.readUInt16BE(4)
  let vheaDir = -1
  let vheaOff = 0
  let vheaLen = 0
  let headDir = -1
  let headOff = 0
  let headLen = 0
  for (let i = 0; i < numTables; i += 1) {
    const o = 12 + i * 16
    const tag = buf.toString('ascii', o, o + 4)
    const off = buf.readUInt32BE(o + 8)
    const len = buf.readUInt32BE(o + 12)
    if (tag === 'vhea') {
      vheaDir = o
      vheaOff = off
      vheaLen = len
    }
    if (tag === 'head') {
      headDir = o
      headOff = off
      headLen = len
    }
  }
  if (vheaDir < 0 || vheaLen < 4) return buf
  if (buf.readUInt32BE(vheaOff) !== 0x00010001) return buf
  buf.writeUInt32BE(0x00010000, vheaOff)
  buf.writeUInt32BE(ttfTableChecksum(buf, vheaOff, vheaLen), vheaDir + 4)
  if (headDir >= 0 && headLen >= 12) {
    buf.writeUInt32BE(0, headOff + 8)
    buf.writeUInt32BE(ttfTableChecksum(buf, headOff, headLen), headDir + 4)
    const whole = ttfTableChecksum(buf, 0, buf.length)
    buf.writeUInt32BE((0xb1b0afba - whole) >>> 0, headOff + 8)
  }
  return buf
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const PWA_MANIFEST_SRC = path.resolve(__dirname, 'pwa-manifest.template.json')

/**
 * 构建期：按微信入口 chunk 闭包产出带字节的下载清单，供开屏/进微信做真实网速与体积进度。
 * 写入 dist/boot-download-manifest.json
 */
function bootDownloadManifestPlugin(): Plugin {
  const ENTRY_HINTS = [/WeChatApp\.[tj]sx?$/i, /[\\/]apps[\\/]wechat[\\/]WeChatApp\./i]
  let outDir = 'dist'

  const isWeChatEntry = (id: string | null | undefined) => {
    if (!id) return false
    const norm = id.replace(/\\/g, '/')
    return ENTRY_HINTS.some((re) => re.test(norm))
  }

  return {
    name: 'boot-download-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    writeBundle(_options, bundle) {
      type ChunkLike = {
        type: string
        fileName: string
        facadeModuleId?: string | null
        modules?: Record<string, unknown>
        imports?: string[]
        dynamicImports?: string[]
        viteMetadata?: { importedCss?: Set<string> | string[] }
      }

      const chunks: ChunkLike[] = []
      for (const item of Object.values(bundle)) {
        const c = item as ChunkLike
        if (c && c.type === 'chunk' && c.fileName) chunks.push(c)
      }

      const byFile = new Map<string, ChunkLike>()
      for (const c of chunks) byFile.set(c.fileName, c)

      const entryNames: string[] = []
      for (const c of chunks) {
        const ids = [c.facadeModuleId, ...Object.keys(c.modules ?? {})].filter(Boolean) as string[]
        if (ids.some(isWeChatEntry)) entryNames.push(c.fileName)
      }
      if (entryNames.length === 0) {
        console.warn('[boot-download-manifest] WeChatApp chunk not found; skip manifest')
        return
      }

      const needed = new Set<string>()
      const queue = [...entryNames]
      while (queue.length) {
        const name = queue.pop()!
        if (needed.has(name)) continue
        needed.add(name)
        const chunk = byFile.get(name)
        if (!chunk) continue
        for (const dep of [...(chunk.imports ?? []), ...(chunk.dynamicImports ?? [])]) {
          if (dep && !needed.has(dep)) queue.push(dep)
        }
        const css = chunk.viteMetadata?.importedCss
        if (css) {
          for (const href of css) {
            if (href) needed.add(String(href))
          }
        }
      }

      const files: Array<{ file: string; bytes: number }> = []
      for (const fileName of needed) {
        const abs = path.join(outDir, fileName)
        let bytes = 0
        try {
          if (fs.existsSync(abs)) bytes = fs.statSync(abs).size
        } catch {
          bytes = 0
        }
        // bundle 里的 asset 也可能只有 name
        if (bytes <= 0) {
          const asset = bundle[fileName] as { type?: string; source?: string | Uint8Array } | undefined
          if (asset?.type === 'asset' && asset.source != null) {
            bytes =
              typeof asset.source === 'string'
                ? Buffer.byteLength(asset.source)
                : asset.source.byteLength
          }
        }
        if (bytes > 0) files.push({ file: fileName.replace(/\\/g, '/'), bytes })
      }

      files.sort((a, b) => a.file.localeCompare(b.file))
      const totalBytes = files.reduce((s, f) => s + f.bytes, 0)
      // 稳定指纹：发版 hash 文件名一变 revision 就会变，客户端据此判断是否有更新
      const fingerprint = files.map((f) => `${f.file}:${f.bytes}`).join('|')
      let revisionHash = 5381
      for (let i = 0; i < fingerprint.length; i += 1) {
        revisionHash = (revisionHash * 33) ^ fingerprint.charCodeAt(i)
      }
      const revision = (revisionHash >>> 0).toString(16)
      const payload = {
        generatedAt: new Date().toISOString(),
        revision,
        totalBytes,
        files,
      }
      fs.mkdirSync(outDir, { recursive: true })
      fs.writeFileSync(
        path.join(outDir, 'boot-download-manifest.json'),
        `${JSON.stringify(payload, null, 2)}\n`,
        'utf8',
      )
      console.log(
        `[boot-download-manifest] ${files.length} files · ${Math.round(totalBytes / 1024)} KB · rev=${revision}`,
      )
    },
  }
}

/** 按 Vite base 生成 manifest，避免 iOS 把「添加到主屏幕」当成普通书签（scope/start_url 不匹配） */
function pwaManifestPlugin(): Plugin {
  let resolvedBase = '/'

  const normalizeBase = (base: string) => (base === '/' ? '/' : base.endsWith('/') ? base : `${base}/`)

  const buildManifestJson = (base: string) => {
    const b = normalizeBase(base)
    const raw = JSON.parse(fs.readFileSync(PWA_MANIFEST_SRC, 'utf-8')) as {
      icons: { src: string; [k: string]: unknown }[]
      [k: string]: unknown
    }
    const withBase = (p: string) => (p.startsWith('/') ? p : `${b}${p}`)
    return {
      ...raw,
      id: b,
      start_url: '.',
      scope: '/',
      icons: raw.icons.map((icon) => ({ ...icon, src: withBase(icon.src) })),
    }
  }

  const manifestReqPath = (base: string) => {
    const b = normalizeBase(base)
    return b === '/' ? '/manifest.webmanifest' : `${b}manifest.webmanifest`.replace(/\/+/g, '/')
  }

  return {
    name: 'pwa-manifest',
    configResolved(config: ResolvedConfig) {
      resolvedBase = config.base
    },
    configureServer(server) {
      const serveManifest = (reqPath: string) => reqPath === manifestReqPath(server.config.base)
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url ?? '').split('?')[0]
        if (!serveManifest(reqPath)) return next()
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-cache')
        res.end(JSON.stringify(buildManifestJson(server.config.base)))
      })
    },
    writeBundle() {
      const outDir = path.resolve(this.environment.config.build.outDir)
      const outFile = path.join(outDir, 'manifest.webmanifest')
      fs.mkdirSync(outDir, { recursive: true })
      fs.writeFileSync(outFile, `${JSON.stringify(buildManifestJson(resolvedBase), null, 2)}\n`)
    },
  }
}

/** 在 HTML 解析最早阶段注册 SW，提高刷新后被接管概率（安卓 dev 尤其需要） */
function injectEarlyServiceWorkerPlugin(): Plugin {
  let resolvedBase = '/'

  const buildRegisterSnippet = (base: string, isDev: boolean) => {
    /** 本机 dev：iOS「添加到主屏幕」与早期 SW 抢首屏易白屏，开发期不注入 */
    if (isDev) return ''
    const scope = base === '/' ? '/' : base.endsWith('/') ? base : `${base}/`
    const swUrl = `${base}sw.js`.replace(/([^:]\/)\/+/g, '$1')
    return `<script>(function(){if(!('serviceWorker'in navigator))return;var u=${JSON.stringify(swUrl)},s=${JSON.stringify(scope)},go=function(){navigator.serviceWorker.register(u,{scope:s,updateViaCache:'none'}).catch(function(){});};var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);if(ios){window.addEventListener('load',function(){setTimeout(go,2000);},{once:true});}else{go();}})();</script>`
  }

  return {
    name: 'inject-early-service-worker',
    configResolved(config: ResolvedConfig) {
      resolvedBase = config.base
    },
    transformIndexHtml(html, ctx) {
      const isDev = !!ctx.server
      const snippet = buildRegisterSnippet(resolvedBase, isDev)
      if (!snippet) return html
      return html.replace('</head>', `${snippet}\n</head>`)
    },
  }
}

/** 将仓库根目录 `image/` 同步到 `dist/image/`；开发期在中间件中提供同源路径（与 `resolveMeetDefaultEncounterChatBgUrl` 一致） */
function copyRootImageDirToDist(): Plugin {
  const rootImage = path.resolve(__dirname, 'image')
  return {
    name: 'copy-root-image-dir-to-dist',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const full = req.url ?? ''
        let urlPath = ''
        try {
          const u = new URL(full, 'http://localhost')
          // 源码里 `import ... from '.../image/xx.png?import'` 等必须由 Vite 转成 JS；若此处返回裸图会触发 MIME 报错
          if (u.searchParams.has('import') || u.searchParams.has('url') || u.searchParams.has('raw')) {
            return next()
          }
          urlPath = u.pathname
        } catch {
          urlPath = full.split('?')[0] ?? ''
          if (full.includes('?import') || full.includes('?url')) return next()
        }
        const rawBase = server.config.base
        const base = rawBase === '/' ? '' : rawBase.replace(/\/$/, '')
        const expectedPrefix = base ? `${base}/image/` : '/image/'
        if (!urlPath.startsWith(expectedPrefix)) return next()
        const rel = decodeURIComponent(urlPath.slice(expectedPrefix.length))
        if (!rel || rel.includes('..')) return next()
        const file = path.resolve(rootImage, rel.replace(/\\/g, '/'))
        const rootResolved = path.resolve(rootImage)
        if (!file.startsWith(rootResolved + path.sep) && file !== rootResolved) return next()
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return next()
        const ext = path.extname(file).toLowerCase()
        const ct =
          ext === '.png'
            ? 'image/png'
            : ext === '.jpg' || ext === '.jpeg'
              ? 'image/jpeg'
              : ext === '.webp'
                ? 'image/webp'
                : 'application/octet-stream'
        res.setHeader('Content-Type', ct)
        fs.createReadStream(file).pipe(res)
      })
    },
    closeBundle() {
      const src = path.resolve(__dirname, 'image')
      const dest = path.resolve(__dirname, 'dist', 'image')
      if (!fs.existsSync(src) || !fs.statSync(src).isDirectory()) return
      fs.cpSync(src, dest, { recursive: true })
    },
  }
}

/** 构建/开发前同步 BGM 到 public/BGM（避免 Rolldown 打包中文路径 mp3） */
function syncBgmToPublicPlugin(): Plugin {
  const bgmSrc = path.resolve(__dirname, 'BGM')
  const bgmPublic = path.resolve(__dirname, 'public/BGM')
  const audioExt = /\.(mp3|wav|ogg|m4a|flac|aac)$/i

  const copyBgm = () => {
    if (!fs.existsSync(bgmSrc)) return
    fs.mkdirSync(bgmPublic, { recursive: true })
    for (const ent of fs.readdirSync(bgmSrc, { withFileTypes: true })) {
      if (!ent.isFile() || !audioExt.test(ent.name)) continue
      const srcFile = path.join(bgmSrc, ent.name)
      const destFile = path.join(bgmPublic, ent.name)
      fs.writeFileSync(destFile, fs.readFileSync(srcFile))
    }
  }

  return {
    name: 'sync-bgm-to-public',
    buildStart: copyBgm,
    configureServer: copyBgm,
  }
}

/**
 * 同步 wechat-emojis 全套 PNG 到 public/wechat-emojis（避免 import.meta.glob 丢中文路径图）。
 * 完整 109 枚：face / gesture / animal / blessing / other。
 */
function syncWechatEmojisToPublicPlugin(): Plugin {
  const srcRoot = path.resolve(__dirname, 'node_modules/wechat-emojis/assets')
  const destRoot = path.resolve(__dirname, 'public/wechat-emojis')

  const copyTree = () => {
    if (!fs.existsSync(srcRoot)) return
    fs.mkdirSync(destRoot, { recursive: true })
    const walk = (dir: string, rel = '') => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const from = path.join(dir, ent.name)
        const toRel = rel ? `${rel}/${ent.name}` : ent.name
        const to = path.join(destRoot, toRel)
        if (ent.isDirectory()) {
          fs.mkdirSync(to, { recursive: true })
          walk(from, toRel)
          continue
        }
        if (!ent.isFile() || !/\.png$/i.test(ent.name)) continue
        fs.mkdirSync(path.dirname(to), { recursive: true })
        fs.writeFileSync(to, fs.readFileSync(from))
      }
    }
    walk(srcRoot)
  }

  return {
    name: 'sync-wechat-emojis-to-public',
    buildStart: copyTree,
    configureServer: copyTree,
  }
}

/**
 * 手写体拷到 public/fonts/*.ttf（英文路径）。
 * 直接 import 中文目录 ttf 会被 Rolldown 丢掉，线上就会回落到系统黑体。
 */
function syncHandwritingFontsToPublicPlugin(): Plugin {
  const destDir = path.resolve(__dirname, 'public/fonts')
  const copies: Array<{ src: string; dest: string }> = [
    { src: path.resolve(__dirname, '中文字体', '七夕字体.ttf'), dest: 'qixi-letter.ttf' },
    { src: path.resolve(__dirname, '日语字体', '日语手写体.ttf'), dest: 'christmas-ja-letter.ttf' },
    { src: path.resolve(__dirname, '韩文字体', 'Griun_Oksooni-Rg.ttf'), dest: 'christmas-ko-letter.ttf' },
    { src: path.resolve(__dirname, '英文字体', 'Love-is-free-2.ttf'), dest: 'christmas-en-letter.ttf' },
    { src: path.resolve(__dirname, '中文字体', 'AaShiGeMingXinPian-2.ttf'), dest: 'obs-aa-shige-mingxinpian.ttf' },
    {
      src: path.resolve(__dirname, '写字好看的行书字体', 'YunFengJingLongXingShu', 'YunFengJingLongXingShu-2.ttf'),
      dest: 'diary-yun-feng-jing-long.ttf',
    },
    {
      src: path.resolve(__dirname, '写字好看的行书字体', 'PingFangChangAnTi', 'PingFangChangAnTi-2.ttf'),
      dest: 'diary-ping-fang-chang-an.ttf',
    },
    {
      src: path.resolve(__dirname, '写字好看的行书字体', 'PingFangJiangJunTi', 'PingFangJiangJunTi-2.ttf'),
      dest: 'diary-ping-fang-jiang-jun.ttf',
    },
    {
      src: path.resolve(__dirname, '写字好看的楷体字体', 'HongLeiZhuoShuJianTi', 'HongLeiZhuoShuJianTi-2.ttf'),
      dest: 'diary-hong-lei-zhuo-shu.ttf',
    },
    {
      src: path.resolve(__dirname, '写字好看的楷体字体', 'PingFangJiangNanTi', 'PingFangJiangNanTi-2.ttf'),
      dest: 'diary-ping-fang-jiang-nan.ttf',
    },
    {
      src: path.resolve(__dirname, '写字好看的楷体字体', 'ShouShuTi', 'ShouShuTi-2.ttf'),
      dest: 'diary-shou-shu.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'QingSongShouXieTi2', 'QingSongShouXieTi2-2.ttf'),
      dest: 'diary-qing-song-shou-xie.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'XingQiBadeDianZiRiJi', 'XingQiBadeDianZiRiJi-2.ttf'),
      dest: 'diary-xing-qi-ba.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'PingFangXingChenTi', 'PingFangXingChenTi-2.ttf'),
      dest: 'diary-ping-fang-xing-chen.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'PingFangQingChunTi', 'PingFangQingChunTi-2.ttf'),
      dest: 'diary-ping-fang-qing-chun.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'FuLuLingGanHeChaTi', 'FuLuLingGanHeChaTi-2.ttf'),
      dest: 'diary-fu-lu-ling-gan.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'JinNianYeYaoJiaYouYa', 'JinNianYeYaoJiaYouYa-2.ttf'),
      dest: 'diary-jin-nian-ye-yao.ttf',
    },
    {
      src: path.resolve(__dirname, '不怎么会写字的字体', 'FuLuGuoQiTi', 'FuLuGuoQiTi-2.ttf'),
      dest: 'diary-fu-lu-guo-qi.ttf',
    },
  ]

  const copyOne = (src: string, destName: string) => {
    if (!fs.existsSync(src)) {
      console.warn('[hand-fonts] missing', src)
      return
    }
    const dest = path.join(destDir, destName)
    try {
      if (fs.existsSync(dest)) {
        const a = fs.statSync(src)
        const b = fs.statSync(dest)
        if (a.size === b.size && b.mtimeMs >= a.mtimeMs) return
      }
    } catch {
      /* copy anyway */
    }
    fs.copyFileSync(src, dest)
  }

  const qixiModuleTtf = path.resolve(__dirname, 'src/phone/apps/qixi/qixi-letter.ttf')
  const qixiModuleWoff2 = path.resolve(__dirname, 'src/phone/apps/qixi/qixi-letter.woff2')
  const obsModuleWoff2 = path.resolve(
    __dirname,
    'src/phone/apps/wechat/observationNotes/obs-aa-shige-mingxinpian.woff2',
  )
  const obsSrc = path.resolve(__dirname, '中文字体', 'AaShiGeMingXinPian-2.ttf')

  const christmasLangFonts: Array<{ id: string; src: string; moduleBase: string }> = [
    {
      id: 'christmas-ja',
      src: path.resolve(__dirname, '日语字体', '日语手写体.ttf'),
      moduleBase: path.resolve(__dirname, 'src/phone/apps/christmas/christmas-ja-letter'),
    },
    {
      id: 'christmas-ko',
      src: path.resolve(__dirname, '韩文字体', 'Griun_Oksooni-Rg.ttf'),
      moduleBase: path.resolve(__dirname, 'src/phone/apps/christmas/christmas-ko-letter'),
    },
    {
      id: 'christmas-en',
      src: path.resolve(__dirname, '英文字体', 'Love-is-free-2.ttf'),
      moduleBase: path.resolve(__dirname, 'src/phone/apps/christmas/christmas-en-letter'),
    },
  ]

  const prepareQixiModuleFont = async () => {
    const qixiSrc = copies[0]?.src
    if (!qixiSrc || !fs.existsSync(qixiSrc)) return
    fs.mkdirSync(path.dirname(qixiModuleTtf), { recursive: true })
    const patched = patchTtfVheaForBrowser(fs.readFileSync(qixiSrc))
    fs.writeFileSync(qixiModuleTtf, patched)
    fs.mkdirSync(destDir, { recursive: true })
    fs.writeFileSync(path.join(destDir, 'qixi-letter.ttf'), patched)

    const srcStat = fs.statSync(qixiSrc)
    let needWoff2 = !fs.existsSync(qixiModuleWoff2)
    if (!needWoff2) {
      try {
        needWoff2 = fs.statSync(qixiModuleWoff2).mtimeMs < srcStat.mtimeMs
      } catch {
        needWoff2 = true
      }
    }
    if (!needWoff2) return
    try {
      const { compress } = await import('wawoff2')
      const woff2 = Buffer.from(await compress(patched))
      fs.writeFileSync(qixiModuleWoff2, woff2)
      fs.writeFileSync(path.join(destDir, 'qixi-letter.woff2'), woff2)
      console.log(`[hand-fonts] qixi woff2 ${Math.round(woff2.length / 1024)}KB`)
    } catch (err) {
      console.warn('[hand-fonts] woff2 compress failed', err)
    }
  }

  /** 圣诞多语言手写体：TTF → 修 vhea → woff2（模块内 + public/fonts） */
  const prepareChristmasLangModuleFont = async (item: {
    id: string
    src: string
    moduleBase: string
  }) => {
    if (!fs.existsSync(item.src)) {
      console.warn(`[hand-fonts] missing ${item.id} source`, item.src)
      return
    }
    const moduleTtf = `${item.moduleBase}.ttf`
    const moduleWoff2 = `${item.moduleBase}.woff2`
    const publicName = path.basename(item.moduleBase)
    fs.mkdirSync(path.dirname(moduleTtf), { recursive: true })
    const patched = patchTtfVheaForBrowser(fs.readFileSync(item.src))
    fs.writeFileSync(moduleTtf, patched)
    fs.mkdirSync(destDir, { recursive: true })
    fs.writeFileSync(path.join(destDir, `${publicName}.ttf`), patched)

    const srcStat = fs.statSync(item.src)
    let needWoff2 = !fs.existsSync(moduleWoff2)
    if (!needWoff2) {
      try {
        needWoff2 = fs.statSync(moduleWoff2).mtimeMs < srcStat.mtimeMs
      } catch {
        needWoff2 = true
      }
    }
    if (!needWoff2) return
    try {
      const { compress } = await import('wawoff2')
      const woff2 = Buffer.from(await compress(patched))
      fs.writeFileSync(moduleWoff2, woff2)
      fs.writeFileSync(path.join(destDir, `${publicName}.woff2`), woff2)
      console.log(`[hand-fonts] ${item.id} woff2 ${Math.round(woff2.length / 1024)}KB`)
    } catch (err) {
      console.warn(`[hand-fonts] ${item.id} woff2 compress failed`, err)
    }
  }

  const prepareChristmasLangModuleFonts = async () => {
    for (const item of christmasLangFonts) {
      await prepareChristmasLangModuleFont(item)
    }
  }

  /** 私藏侧写手记体：TTF → woff2（模块内 + public/fonts） */
  const prepareObsHandFont = async () => {
    if (!fs.existsSync(obsSrc)) {
      console.warn('[hand-fonts] missing obs source', obsSrc)
      return
    }
    fs.mkdirSync(destDir, { recursive: true })
    fs.mkdirSync(path.dirname(obsModuleWoff2), { recursive: true })
    const srcStat = fs.statSync(obsSrc)
    let needWoff2 = !fs.existsSync(obsModuleWoff2)
    if (!needWoff2) {
      try {
        needWoff2 = fs.statSync(obsModuleWoff2).mtimeMs < srcStat.mtimeMs
      } catch {
        needWoff2 = true
      }
    }
    // 仍拷贝 ttf 到 public，兼容旧缓存；运行时优先用 woff2
    copyOne(obsSrc, 'obs-aa-shige-mingxinpian.ttf')
    if (!needWoff2) return
    try {
      const { compress } = await import('wawoff2')
      const raw = fs.readFileSync(obsSrc)
      const woff2 = Buffer.from(await compress(raw))
      fs.writeFileSync(obsModuleWoff2, woff2)
      fs.writeFileSync(path.join(destDir, 'obs-aa-shige-mingxinpian.woff2'), woff2)
      console.log(
        `[hand-fonts] obs woff2 ${Math.round(woff2.length / 1024)}KB (from ${Math.round(raw.length / 1024)}KB ttf)`,
      )
    } catch (err) {
      console.warn('[hand-fonts] obs woff2 compress failed', err)
    }
  }

  const copy = () => {
    fs.mkdirSync(destDir, { recursive: true })
    for (const item of copies) copyOne(item.src, item.dest)
    void prepareQixiModuleFont()
    void prepareChristmasLangModuleFonts()
    void prepareObsHandFont()
  }

  return {
    name: 'sync-handwriting-fonts-to-public',
    enforce: 'pre',
    async buildStart() {
      fs.mkdirSync(destDir, { recursive: true })
      for (const item of copies) copyOne(item.src, item.dest)
      await prepareQixiModuleFont()
      await prepareChristmasLangModuleFonts()
      await prepareObsHandFont()
    },
    configureServer() {
      copy()
    },
  }
}

/** dev：浏览器 PUT 头像 blob，供 iOS 通知栏直接拉取（绕过自签证书下 /assets 拉取失败） */
function notifyIconDevServerPlugin(): Plugin {
  const marker = '/__lumi_notify_icon__/'
  const store = new Map<string, { body: Buffer; mime: string }>()

  return {
    name: 'notify-icon-dev-server',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const full = req.url ?? ''
        let urlPath = ''
        try {
          const u = new URL(full, 'http://localhost')
          urlPath = u.pathname
        } catch {
          urlPath = full.split('?')[0] ?? ''
        }
        if (!urlPath.includes(marker)) return next()

        const iconId = urlPath.slice(urlPath.indexOf(marker) + marker.length).split('/')[0]?.trim()
        if (!iconId || iconId.includes('..')) return next()

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, PUT, OPTIONS')
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
          res.end()
          return
        }

        if (req.method === 'PUT' || req.method === 'POST') {
          const chunks: Buffer[] = []
          req.on('data', (chunk: Buffer) => chunks.push(chunk))
          req.on('end', () => {
            const body = Buffer.concat(chunks)
            const mime = (req.headers['content-type'] as string | undefined)?.trim() || 'image/png'
            store.set(iconId, { body, mime })
            res.statusCode = 204
            res.end()
          })
          return
        }

        if (req.method === 'GET' || req.method === 'HEAD') {
          const hit = store.get(iconId)
          if (!hit) {
            res.statusCode = 404
            res.end()
            return
          }
          res.statusCode = 200
          res.setHeader('Content-Type', hit.mime)
          res.setHeader('Cache-Control', 'max-age=31536000, immutable')
          if (req.method === 'HEAD') {
            res.end()
            return
          }
          res.end(hit.body)
          return
        }

        next()
      })
    },
  }
}

// https://vite.dev/config/
// 默认生产 base 为 /Lumi-Phone/（GitHub Pages，github.io 链接继续可用）
// Cloudflare Pages / 自定义域名：构建时设 VITE_BASE=/
// 本地 dev 用 /，便于局域网 IP 直接访问并正确安装 PWA
function resolveAppBase(command: 'build' | 'serve') {
  const fromEnv = (process.env.VITE_BASE ?? '').trim()
  if (fromEnv) {
    return fromEnv.endsWith('/') ? fromEnv : `${fromEnv}/`
  }
  if (command === 'build') return '/Lumi-Phone/'
  if (process.env.npm_lifecycle_event === 'preview') return '/Lumi-Phone/'
  return '/'
}

export default defineConfig(({ command, mode }) => {
  const base = resolveAppBase(command)
  const env = loadEnv(mode, __dirname, '')
  const neteaseDevProxies = buildNeteaseDevProxyTable(env)
  /** 默认 dev 走自签 https（桌面 Chrome 可点继续）；手机 Safari 常连不上，可设 VITE_DEV_HTTPS=false 改用 http */
  const devHttps =
    command === 'serve' &&
    env.VITE_DEV_HTTPS !== 'false' &&
    env.VITE_DEV_HTTPS !== '0'

  return {
  base,
  /** Rolldown reporter 对中文路径截断会 panic；产物名只用 hash，并关闭 gzip 体积报告 */
  build: {
    reportCompressedSize: false,
    rolldownOptions: {
      output: {
        assetFileNames: 'assets/[hash][extname]',
      },
    },
  },
  plugins: [
    hfMirrorDevProxyPlugin(),
    react(),
    tailwindcss(),
    ...(devHttps ? [basicSsl()] : []),
    injectEarlyServiceWorkerPlugin(),
    notifyIconDevServerPlugin(),
    copyRootImageDirToDist(),
    syncBgmToPublicPlugin(),
    syncWechatEmojisToPublicPlugin(),
    syncHandwritingFontsToPublicPlugin(),
    bootDownloadManifestPlugin(),
    pwaManifestPlugin(),
    {
      name: 'dev-lan-hint',
      configureServer(server) {
        server.httpServer?.once('listening', () => {
          const addr = server.httpServer?.address()
          const port =
            typeof addr === 'object' && addr && 'port' in addr ? addr.port : server.config.server.port ?? 5173
          const protocol = devHttps ? 'https' : 'http'
          const lan = (server.resolvedUrls?.network ?? []).filter(Boolean)
          const local = (server.resolvedUrls?.local ?? []).filter(Boolean)
          const lines = [
            '',
            '──────────────── 本机调试 ────────────────',
            `  电脑浏览器：${local[0] ?? `${protocol}://localhost:${port}`}`,
            ...(lan.length ? lan.map((u) => `  手机同一 WiFi：${u}`) : [`  手机同一 WiFi：${protocol}://<本机IPv4>:${port}`]),
            ...(devHttps
              ? [
                  '  iOS Safari 若打不开：先在手机访问上面局域网地址，',
                  '  点「显示详细信息」→「访问此网站」信任自签证书；',
                  '  仍不行则在 .env.local 加一行 VITE_DEV_HTTPS=false 后重启，改 http 访问。',
                  '  切勿在手机输入 localhost（会连到手机自己）。',
                ]
              : ['  当前为 HTTP 局域网模式（便于 iOS 真机调试）。']),
            '────────────────────────────────────────',
            '',
          ]
          // eslint-disable-next-line no-console
          console.log(lines.join('\n'))
        })
      },
    },
  ],
  /** 监听 0.0.0.0，同一局域网（同一 WiFi）内设备可通过本机 IP 访问 */
  server: {
    host: true,
    port: 5173,
    /**
     * Vite 默认只认 localhost；经 NATAPP 等穿透时 Host 是公网域名会被拦。
     * `.natappfree.cc` = 该后缀下任意子域（免费隧道域名常变）。
     */
    allowedHosts: ['.natappfree.cc', '.natapp1.cc', '.natapp2.cc'],
    fs: {
      allow: [__dirname, path.resolve(__dirname, '剧本杀'), path.resolve(__dirname, '店铺菜品图')],
    },
    ...(devHttps ? { https: {} } : {}),
    proxy: {
      /**
       * MiniMax：前端直连大概率遇到 CORS，这里提供 dev proxy。
       * - /minimax/* -> https://api.minimax.chat/*
       * - /minimaxi/* -> https://api.minimaxi.com/*
       */
      '/minimax': {
        target: 'https://api.minimax.chat',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/minimax/, ''),
      },
      '/minimaxi': {
        target: 'https://api.minimaxi.com',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/minimaxi/, ''),
      },
      /**
       * 听一听 · 网易云 API 开发代理（/ncm-api-0… 对应不同公共节点，502 时自动切换）
       */
      ...neteaseDevProxies,
      /** 极数本源：浏览器直连会 CORS，开发期走同源代理 */
      '/apizero-proxy': {
        target: 'https://v1.apizero.cn',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/apizero-proxy/, ''),
      },
      /**
       * 免费 Google 网页翻译（无需 Key）。浏览器直连会 CORS。
       * /gtx-proxy/* -> https://translate.googleapis.com/*
       */
      '/gtx-proxy': {
        target: 'https://translate.googleapis.com',
        changeOrigin: true,
        secure: true,
        timeout: 12_000,
        proxyTimeout: 12_000,
        rewrite: (p) => p.replace(/^\/gtx-proxy/, ''),
      },
      /**
       * Bangumi：浏览器直连会 CORS，且 UA 受限。
       * /bgm-proxy/* -> https://api.bgm.tv/*
       */
      '/bgm-proxy': {
        target: 'https://api.bgm.tv',
        changeOrigin: true,
        secure: true,
        timeout: 20_000,
        proxyTimeout: 20_000,
        agent: bgmHttpsAgent,
        rewrite: (p) => p.replace(/^\/bgm-proxy/, ''),
        headers: {
          'User-Agent': 'LumiFanficForum/1.0 (fanfic character picker; +https://github.com/bangumi/api)',
          Accept: 'application/json',
        },
      },
    },
  },
  preview: {
    host: true,
    port: 4173,
    proxy: {
      '/apizero-proxy': {
        target: 'https://v1.apizero.cn',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/apizero-proxy/, ''),
      },
      '/gtx-proxy': {
        target: 'https://translate.googleapis.com',
        changeOrigin: true,
        secure: true,
        timeout: 12_000,
        proxyTimeout: 12_000,
        rewrite: (p) => p.replace(/^\/gtx-proxy/, ''),
      },
      '/bgm-proxy': {
        target: 'https://api.bgm.tv',
        changeOrigin: true,
        secure: true,
        timeout: 20_000,
        proxyTimeout: 20_000,
        agent: bgmHttpsAgent,
        rewrite: (p) => p.replace(/^\/bgm-proxy/, ''),
        headers: {
          'User-Agent': 'LumiFanficForum/1.0 (fanfic character picker; +https://github.com/bangumi/api)',
          Accept: 'application/json',
        },
      },
    },
  },
  }
})
