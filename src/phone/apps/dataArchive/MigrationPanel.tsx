import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Copy, Download, Eraser, FileJson, RotateCcw, Upload } from 'lucide-react'
import { clearAllUserData } from './clearAllUserData'
import { LUMI_ARCHIVE_IMPORT_BEGIN_EVENT, PLATINUM } from './constants'
import {
  cleanupRedundantLocalData,
  formatFreedBytes,
} from './cleanupRedundantLocalData'
import {
  buildLumiArchiveDownloadFilename,
  convertLegacyJsonBlobToV3Lumi,
  defaultLumiArchiveBaseName,
  beginShareFileFromUserGesture,
  buildShareableArchiveFile,
  estimateLocalStorageChars,
  exportDataToFile,
  importDataFromFileBlob,
} from './exportImport'
import { copyLegacyConvertAiPrompt } from './legacyConvertAiPrompt'

/** 超过此体积：导入前提示较耗内存（不再强制整页刷新） */
const LARGE_IMPORT_WARN_BYTES = 25 * 1024 * 1024
/** 超过此体积：转换/导入旧 JSON 自动精简（去字体/大图/语音），避免内存爆 */
const LEGACY_JSON_AUTO_SLIM_BYTES = 40 * 1024 * 1024

const CONVERT_LINES = ['Streaming legacy JSON...', 'Sharding into v3 pack...', 'Conversion ready.']

function dispatchArchiveImportBegin() {
  try {
    window.dispatchEvent(new CustomEvent(LUMI_ARCHIVE_IMPORT_BEGIN_EVENT))
  } catch {
    /* ignore */
  }
}

const EXPORT_LINES = ['Packaging memories...', 'Compressing timelines...', 'Archive sealed.']
const IMPORT_LINES = ['Unpacking archive...', 'Rebinding local state...', 'Memory merge complete.']

function CeremonyOverlay({
  open,
  lines,
  activeLine,
  lightweight,
}: {
  open: boolean
  lines: readonly string[]
  activeLine: number
  /** 导出大数据时关掉 blur，避免和 JSON 拼装一起把手机内存顶爆 */
  lightweight?: boolean
}) {
  if (typeof document === 'undefined') return null
  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[62000] flex items-center justify-center px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          style={{
            background: lightweight ? 'rgba(243, 239, 234, 0.92)' : 'rgba(243, 239, 234, 0.72)',
            backdropFilter: lightweight ? undefined : 'blur(18px)',
            WebkitBackdropFilter: lightweight ? undefined : 'blur(18px)',
          }}
        >
          <div className="relative flex max-w-[320px] flex-col items-center text-center">
            <motion.div
              className="mb-8 size-[120px] rounded-full border-2"
              style={{ borderColor: `${PLATINUM.gold}55` }}
              animate={{ rotate: 360 }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
            >
              <motion.div
                className="absolute inset-2 rounded-full border border-dashed"
                style={{ borderColor: PLATINUM.gold }}
                animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.85, 0.35] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
            <p className="min-h-[44px] text-[14px] font-medium leading-relaxed tracking-wide" style={{ color: PLATINUM.ink }}>
              {lines[Math.min(activeLine, lines.length - 1)] ?? ''}
            </p>
            <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-black/5">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${PLATINUM.ink}, ${PLATINUM.gold})` }}
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}

/** 数据中心弹层：必须 portal 到 body，避免被 PhoneApp transform / overflow 裁切成「点了没反应」 */
function ArchiveModalPortal({ children }: { children: ReactNode }) {
  if (typeof document === 'undefined') return null
  return createPortal(children, document.body)
}

export function MigrationPanel() {
  const [ceremonyOpen, setCeremonyOpen] = useState(false)
  const [ceremonyLines, setCeremonyLines] = useState<readonly string[]>(EXPORT_LINES)
  const [lineIdx, setLineIdx] = useState(0)
  const [importConfirmOpen, setImportConfirmOpen] = useState(false)
  const [importSuccessOpen, setImportSuccessOpen] = useState(false)
  const [importSuccessDetail, setImportSuccessDetail] = useState('')
  /** 大备份不进 useState；ZIP 必须保留 File，确认后再 arrayBuffer 分流 */
  const pendingImportFileRef = useRef<File | null>(null)
  const [pendingImportLabel, setPendingImportLabel] = useState('')
  const [exportNameOpen, setExportNameOpen] = useState(false)
  const [exportNameDraft, setExportNameDraft] = useState('')
  const exportNameInputRef = useRef<HTMLInputElement>(null)
  /** 打包完成后挂起 File + 下载链接，由用户再点保存（恢复闪退修复前的可用机制） */
  const pendingExportFileRef = useRef<File | null>(null)
  const pendingExportUrlRef = useRef<string | null>(null)
  const [exportSaveReady, setExportSaveReady] = useState<{
    filename: string
    url: string
    bytes: number
  } | null>(null)
  const [exportSaveStatus, setExportSaveStatus] = useState('')
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)
  const [busy, setBusy] = useState<'export' | 'import' | 'cleanup' | 'clear' | 'convert' | null>(null)
  const convertInputRef = useRef<HTMLInputElement>(null)
  const lineTimer = useRef<number>(0)

  const clearLineTimers = () => {
    window.clearInterval(lineTimer.current)
    lineTimer.current = 0
  }

  const openExportNameDialog = useCallback(() => {
    setExportNameDraft(defaultLumiArchiveBaseName())
    setExportNameOpen(true)
  }, [])

  const clearPendingExportBlob = useCallback(() => {
    pendingExportFileRef.current = null
    if (pendingExportUrlRef.current) {
      try {
        URL.revokeObjectURL(pendingExportUrlRef.current)
      } catch {
        /* ignore */
      }
      pendingExportUrlRef.current = null
    }
    setExportSaveReady(null)
    setExportSaveStatus('')
  }, [])

  const armPendingExportFile = useCallback((file: File) => {
    if (pendingExportUrlRef.current) {
      try {
        URL.revokeObjectURL(pendingExportUrlRef.current)
      } catch {
        /* ignore */
      }
      pendingExportUrlRef.current = null
    }
    const url = URL.createObjectURL(file)
    pendingExportFileRef.current = file
    pendingExportUrlRef.current = url
    setExportSaveStatus('')
    setExportSaveReady({ filename: file.name, url, bytes: file.size })
  }, [])

  /** 系统分享（可选）；主路径请用弹窗里的下载链接 */
  const trySystemShareFromGesture = useCallback(() => {
    const file = pendingExportFileRef.current
    if (!file) {
      setExportSaveStatus('备份已失效，请关闭后重新点「备份导出」。')
      return
    }
    let pending: Promise<'saved' | 'aborted' | 'triggered' | 'not-allowed'>
    try {
      pending = beginShareFileFromUserGesture(file)
    } catch (e) {
      setExportSaveStatus(e instanceof Error ? e.message : '无法启动系统分享，请改用「下载备份文件」。')
      return
    }
    setExportSaveStatus('若出现系统分享，请选「存储到文件」。')
    void pending
      .then((dl) => {
        if (dl === 'saved') setExportSaveStatus('系统分享已完成。可点「关闭」。')
        else if (dl === 'triggered') setExportSaveStatus('已触发下载。可点「关闭」。')
        else if (dl === 'not-allowed') setExportSaveStatus('系统未允许分享，请改用「下载备份文件」。')
        else setExportSaveStatus('已关闭分享。可改用「下载备份文件」。')
      })
      .catch((e) => {
        setExportSaveStatus(
          `${e instanceof Error ? e.message : '分享失败'}。请改用「下载备份文件」。`,
        )
      })
  }, [])

  const runExportWithChosenName = useCallback(async (displayName: string) => {
    setExportNameOpen(false)
    clearPendingExportBlob()

    // 桌面组件大图 / 名片字体会把归档撑到几十 MB，iPhone 上易 OOM 并触发「模块加载失败」整页崩
    const lsChars = estimateLocalStorageChars()
    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const warnAt = isIos ? 6_000_000 : 12_000_000
    if (lsChars > warnAt) {
      const mb = (lsChars / (1024 * 1024)).toFixed(1)
      const ok = window.confirm(
        `当前本机数据约 ${mb} MB，在手机上导出可能因内存不足失败（会误报「模块加载失败」）。\n\n建议：删掉部分组件大图或名片自定义字体后再试，或换电脑浏览器导出。\n\n仍要继续吗？`,
      )
      if (!ok) return
    }

    setBusy('export')
    setCeremonyLines(EXPORT_LINES)
    setLineIdx(0)
    setCeremonyOpen(true)
    clearLineTimers()
    lineTimer.current = window.setInterval(() => {
      setLineIdx((i) => Math.min(i + 1, EXPORT_LINES.length - 1))
    }, 900)

    try {
      // 边做导出边播仪式动画，避免先空等 2.8s 再一次性撑爆内存
      const result = await exportDataToFile({ displayName })
      clearLineTimers()
      setCeremonyOpen(false)
      setBusy(null)
      setLineIdx(0)
      // 打包完成后预建 File + 下载链接
      armPendingExportFile(buildShareableArchiveFile(result.blob, result.filename))
    } catch (e) {
      window.alert(e instanceof Error ? e.message : '导出失败')
      clearLineTimers()
      setCeremonyOpen(false)
      setBusy(null)
      setLineIdx(0)
    }
  }, [armPendingExportFile, clearPendingExportBlob])

  const runLocalCleanup = useCallback(async () => {
    const ok = window.confirm(
      '将清理本机可重建缓存，以及已不在剧情里引用的约会附图、已删除角色留下的字体文件。\n\n不会删除聊天记录、人设、仍在用的图片/字体。\n\n继续？',
    )
    if (!ok) return
    setBusy('cleanup')
    try {
      const result = await cleanupRedundantLocalData()
      try {
        window.dispatchEvent(new CustomEvent('wechat-storage-changed'))
      } catch {
        /* ignore */
      }
      if (result.removedKeys <= 0) {
        window.alert('没有发现可清理的冗余数据。')
      } else {
        window.alert(
          `已清理 ${result.removedKeys} 项，约释放 ${formatFreedBytes(result.approxFreedBytes)}。\n` +
            `其中：缓存 ${result.cacheKeys}、孤儿剧情图 ${result.orphanPlotImages}、孤儿字体 ${result.orphanFonts}、本地标记 ${result.localStorageKeys}。\n` +
            `饼图将稍后刷新；可点右上角刷新查看最新占用。`,
        )
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : '清理失败'
      if (/quota|setItem|Storage/i.test(msg)) {
        window.alert(
          '设置区（localStorage）空间不够，约会剧情已改存 IndexedDB。\n请再点一次「清理本机冗余缓存」清理旧副本；主数据不会因此丢失。',
        )
      } else {
        window.alert(msg)
      }
    } finally {
      setBusy(null)
    }
  }, [])

  useEffect(() => {
    if (!exportNameOpen) return
    const t = window.setTimeout(() => {
      const el = exportNameInputRef.current
      if (el) {
        el.focus()
        el.select()
      }
    }, 50)
    return () => window.clearTimeout(t)
  }, [exportNameOpen])

  const executeClearAllUserData = useCallback(async () => {
    setClearConfirmOpen(false)
    setBusy('clear')
    try {
      await clearAllUserData()
      // 整页刷新，避免内存里的人设/聊天/外观态残留
      window.location.reload()
    } catch (e) {
      window.alert(e instanceof Error ? e.message : '清除失败，请刷新页面后重试。')
      setBusy(null)
    }
  }, [])

  const finishImportCeremony = useCallback(async () => {
    setCeremonyLines(IMPORT_LINES)
    setLineIdx(0)
    setCeremonyOpen(true)
    clearLineTimers()
    lineTimer.current = window.setInterval(() => {
      setLineIdx((i) => Math.min(i + 1, IMPORT_LINES.length - 1))
    }, 850)
    await new Promise((r) => window.setTimeout(r, 2600))
    clearLineTimers()
    setCeremonyOpen(false)
    const flash = document.createElement('div')
    flash.style.cssText =
      'position:fixed;inset:0;z-index:3000;background:#fff;pointer-events:none;opacity:1;transition:opacity 0.45s ease'
    document.body.appendChild(flash)
    requestAnimationFrame(() => {
      flash.style.opacity = '0'
    })
    await new Promise<void>((resolve) => {
      window.setTimeout(() => {
        flash.remove()
        resolve()
      }, 480)
    })
  }, [])

  const executeImport = useCallback(async () => {
    const file = pendingImportFileRef.current
    setImportConfirmOpen(false)
    pendingImportFileRef.current = null
    setPendingImportLabel('')
    if (!file) return

    dispatchArchiveImportBegin()
    setBusy('import')
    setCeremonyLines(IMPORT_LINES)
    setLineIdx(0)
    setCeremonyOpen(true)
    clearLineTimers()
    lineTimer.current = window.setInterval(() => {
      setLineIdx((i) => Math.min(i + 1, IMPORT_LINES.length - 1))
    }, 1200)

    try {
      const result = await importDataFromFileBlob(file)
      clearLineTimers()
      setCeremonyOpen(false)
      await finishImportCeremony()
      const parts: string[] = []
      if (result.indexedDbRestored) {
        parts.push('已写入 IndexedDB 主库（聊天 / 人设 / 媒体等）')
      }
      if (result.keysRestored > 0) {
        parts.push(`另恢复 ${result.keysRestored} 项设置键（localStorage）`)
      } else if (!result.indexedDbRestored) {
        parts.push('未写入任何数据')
      }
      if (result.convertedFromLegacyJson) {
        parts.push(`已自动将旧版 JSON（v${result.legacyJsonVersion ?? '?'}）转为 v3 分片包`)
      } else if (result.format === 'zip') {
        parts.push('格式为 Lumi v3 分片包')
      }
      if (result.keysSkippedIdbMirror > 0) {
        parts.push(`${result.keysSkippedIdbMirror} 项大媒体键已落在 IndexedDB，未再塞进 localStorage`)
      }
      if (result.keysSkippedQuota > 0) {
        parts.push(
          `${result.keysSkippedQuota} 项设置键因 localStorage 空间不足已跳过（主数据在 IndexedDB，可再点「清理本机冗余缓存」腾空间）`,
        )
      }
      parts.push('相关界面将自动同步，无需刷新页面')
      setImportSuccessDetail(`${parts.join('。')}。`)
      setImportSuccessOpen(true)
    } catch (e) {
      clearLineTimers()
      setCeremonyOpen(false)
      const raw = e instanceof Error ? e.message : '导入失败'
      if (/quota|exceeded|存储空间|空间不足/i.test(raw)) {
        window.alert(
          '部分设置键未能写入 localStorage（空间不足）。\n聊天 / 人设等主数据走 IndexedDB，通常仍已恢复。\n可先点「清理本机冗余缓存」再重试导入设置项。',
        )
      } else {
        window.alert(raw)
      }
    } finally {
      setBusy(null)
    }
  }, [finishImportCeremony])

  const executeConvertOnly = useCallback(async (file: File) => {
    dispatchArchiveImportBegin()
    setBusy('convert')
    setCeremonyLines(CONVERT_LINES)
    setLineIdx(0)
    setCeremonyOpen(true)
    clearLineTimers()
    lineTimer.current = window.setInterval(() => {
      setLineIdx((i) => Math.min(i + 1, CONVERT_LINES.length - 1))
    }, 1100)

    try {
      const slim = file.size >= LEGACY_JSON_AUTO_SLIM_BYTES
      const { blob, filename, fromVersion, slimDropped } = await convertLegacyJsonBlobToV3Lumi(file, {
        slim,
      })
      clearLineTimers()
      setCeremonyOpen(false)
      const slimNote = slim
        ? `\n已自动精简（去掉字体/大图/语音等 ${slimDropped} 项），聊天与人设保留。`
        : ''
      armPendingExportFile(buildShareableArchiveFile(blob, filename))
      setExportSaveStatus(
        `已转为 v3（源 v${fromVersion}）。${slimNote}请用下方按钮或蓝色链接保存，再「恢复导入」。`,
      )
    } catch (e) {
      clearLineTimers()
      setCeremonyOpen(false)
      const raw = e instanceof Error ? e.message : '转换失败'
      const wantPrompt = window.confirm(
        `${raw}\n\n手机浏览器转大档容易闪退。\n点「确定」复制提示词：打开豆包/ChatGPT/Kimi → 上传旧 .json → 粘贴提示词，让 AI 直接给你下载 .lumi。`,
      )
      if (wantPrompt) {
        const ok = await copyLegacyConvertAiPrompt()
        window.alert(
          ok
            ? '提示词已复制。打开豆包（或任意 AI）→ 上传你的旧 .json → 粘贴提示词发送，等 AI 给你下载 .lumi，再回 Lumi 恢复导入。'
            : '复制失败，请点下方按钮手动复制提示词。',
        )
      }
    } finally {
      setBusy(null)
    }
  }, [armPendingExportFile])

  const copyAiConvertPrompt = useCallback(async () => {
    const ok = await copyLegacyConvertAiPrompt()
    window.alert(
      ok
        ? '已复制。\n1. 打开豆包 / ChatGPT / Kimi 等\n2. 上传你的旧 .json\n3. 粘贴提示词发送\n4. 下载 AI 给的 .lumi\n5. 回 Lumi → 数据中心 → 恢复导入（只选 .lumi）'
        : '复制失败，请检查剪贴板权限后重试。',
    )
  }, [])

  useEffect(() => () => clearLineTimers(), [])

  return (
    <div id="data-archive-migration-panel" className="mt-6 space-y-3">
      <CeremonyOverlay
        open={ceremonyOpen}
        lines={ceremonyLines}
        activeLine={lineIdx}
        lightweight={busy === 'export' || busy === 'import' || busy === 'convert'}
      />

      {exportNameOpen ? (
        <ArchiveModalPortal>
          <div
            className="fixed inset-0 z-[62000] flex items-center justify-center px-5"
            style={{ background: 'rgba(28,28,30,0.35)', backdropFilter: 'blur(10px)' }}
            role="dialog"
            aria-modal="true"
            aria-label="命名备份文件"
          >
            <form
              className="w-full max-w-[320px] rounded-2xl border px-5 py-5 shadow-xl"
              style={{
                borderColor: PLATINUM.line,
                background: 'rgba(255,255,255,0.92)',
              }}
              onSubmit={(e) => {
                e.preventDefault()
                void runExportWithChosenName(exportNameDraft)
              }}
            >
              <p className="text-[15px] font-semibold" style={{ color: PLATINUM.ink }}>
                命名备份文件
              </p>
              <p className="mt-2 text-[12px] leading-relaxed" style={{ color: PLATINUM.ash }}>
                只保存用户活动数据（不含代码默认资源与临时缓存）。手机上请在分享面板选「存储到文件」。预览：
                <span className="mt-1 block font-mono text-[11px]" style={{ color: PLATINUM.ink }}>
                  {buildLumiArchiveDownloadFilename(exportNameDraft)}
                </span>
              </p>
              <input
                ref={exportNameInputRef}
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={exportNameDraft}
                onChange={(e) => setExportNameDraft(e.target.value)}
                className="mt-3 w-full rounded-xl border px-3 py-2.5 text-[14px] outline-none ring-0 focus:border-opacity-80"
                style={{ borderColor: PLATINUM.line, color: PLATINUM.ink }}
                placeholder={defaultLumiArchiveBaseName()}
              />
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-xl border py-2.5 text-[13px] font-medium"
                  style={{ borderColor: PLATINUM.line, color: PLATINUM.ink }}
                  onClick={() => {
                    setExportNameOpen(false)
                    setExportNameDraft('')
                  }}
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl py-2.5 text-[13px] font-semibold text-white"
                  style={{ background: PLATINUM.ink }}
                >
                  开始导出
                </button>
              </div>
            </form>
          </div>
        </ArchiveModalPortal>
      ) : null}

      {exportSaveReady ? (
        <ArchiveModalPortal>
          <div
            className="fixed inset-0 z-[62000] flex items-center justify-center px-5"
            style={{ background: 'rgba(28,28,30,0.45)', backdropFilter: 'blur(10px)' }}
            role="dialog"
            aria-modal="true"
            aria-label="保存备份文件"
          >
            <div
              className="w-full max-w-[320px] rounded-2xl border px-5 py-5 shadow-xl"
              style={{
                borderColor: PLATINUM.line,
                background: 'rgba(255,255,255,0.96)',
              }}
            >
              <p className="text-[15px] font-semibold" style={{ color: PLATINUM.ink }}>
                备份已打包完成
              </p>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: PLATINUM.ash }}>
                请先点「下载备份文件」保存。iPhone 上若打开了新页，存好后从多任务切回 Lumi 即可；也可再试「系统分享」。
                <span className="mt-1.5 block font-mono text-[11px]" style={{ color: PLATINUM.ink }}>
                  {exportSaveReady.filename}
                  {exportSaveReady.bytes > 0
                    ? ` · ${(exportSaveReady.bytes / (1024 * 1024)).toFixed(2)} MB`
                    : ''}
                </span>
              </p>
              {exportSaveStatus ? (
                <p
                  className="mt-3 rounded-xl px-3 py-2 text-[12px] leading-relaxed"
                  style={{ background: 'rgba(197,168,128,0.16)', color: PLATINUM.ink }}
                >
                  {exportSaveStatus}
                </p>
              ) : null}
              <a
                href={exportSaveReady.url}
                download={exportSaveReady.filename}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center rounded-xl py-3.5 text-[14px] font-semibold text-white no-underline"
                style={{ background: PLATINUM.ink }}
                onClick={() => {
                  setExportSaveStatus(
                    '已点击下载。若未开始：请长按此按钮 →「下载已链接的文件」/「存储到文件」。',
                  )
                }}
              >
                下载备份文件
              </a>
              <button
                type="button"
                className="mt-2 w-full rounded-xl border py-3 text-[13px] font-semibold"
                style={{
                  borderColor: PLATINUM.gold,
                  color: PLATINUM.ink,
                  background: 'rgba(255,255,255,0.9)',
                }}
                onClick={trySystemShareFromGesture}
              >
                尝试系统分享
              </button>
              <button
                type="button"
                className="mt-2 w-full rounded-xl py-2.5 text-[13px] font-medium"
                style={{ color: PLATINUM.ash }}
                onClick={() => clearPendingExportBlob()}
              >
                关闭
              </button>
            </div>
          </div>
        </ArchiveModalPortal>
      ) : null}

      {importConfirmOpen ? (
        <ArchiveModalPortal>
          <div
            className="fixed inset-0 z-[62000] flex items-center justify-center px-5"
            style={{ background: 'rgba(28,28,30,0.35)', backdropFilter: 'blur(10px)' }}
          >
            <div
              className="max-w-[320px] rounded-2xl border px-5 py-5 shadow-xl"
              style={{
                borderColor: PLATINUM.line,
                background: 'rgba(255,255,255,0.92)',
              }}
            >
              <p className="text-[15px] font-semibold" style={{ color: PLATINUM.ink }}>
                检测到世界线变动
              </p>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: PLATINUM.ash }}>
                主数据写入 IndexedDB（聊天 / 人设 / 媒体等）；设置类小键再写入 localStorage。若是旧版整包
                JSON，会先自动转为 v3 分片包再写入。
                {pendingImportLabel ? (
                  <span className="mt-1.5 block" style={{ color: PLATINUM.ink }}>
                    当前文件：{pendingImportLabel}
                  </span>
                ) : null}
                是否确认？
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-xl border py-2.5 text-[13px] font-medium"
                  style={{ borderColor: PLATINUM.line, color: PLATINUM.ink }}
                  onClick={() => {
                    setImportConfirmOpen(false)
                    pendingImportFileRef.current = null
                    setPendingImportLabel('')
                  }}
                >
                  取消
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-xl py-2.5 text-[13px] font-semibold text-white"
                  style={{ background: PLATINUM.ink }}
                  onClick={() => void executeImport()}
                >
                  确认覆盖
                </button>
              </div>
            </div>
          </div>
        </ArchiveModalPortal>
      ) : null}

      {importSuccessOpen ? (
        <ArchiveModalPortal>
          <div
            className="fixed inset-0 z-[62000] flex items-center justify-center px-5"
            style={{ background: 'rgba(28,28,30,0.35)', backdropFilter: 'blur(10px)' }}
          >
            <div
              className="max-w-[320px] rounded-2xl border px-5 py-5 shadow-xl"
              style={{
                borderColor: PLATINUM.line,
                background: 'rgba(255,255,255,0.92)',
              }}
            >
              <p className="text-[15px] font-semibold" style={{ color: PLATINUM.ink }}>
                导入数据成功
              </p>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: PLATINUM.ash }}>
                {importSuccessDetail || '备份已写入本机。'}
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  className="w-full rounded-xl py-2.5 text-[13px] font-semibold text-white"
                  style={{ background: PLATINUM.ink }}
                  onClick={() => setImportSuccessOpen(false)}
                >
                  知道了
                </button>
              </div>
            </div>
          </div>
        </ArchiveModalPortal>
      ) : null}

      {clearConfirmOpen ? (
        <ArchiveModalPortal>
          <div
            className="fixed inset-0 z-[62000] flex items-center justify-center px-5"
            style={{ background: 'rgba(28,28,30,0.35)', backdropFilter: 'blur(10px)' }}
          >
            <div
              className="max-w-[320px] rounded-2xl border px-5 py-5 shadow-xl"
              style={{
                borderColor: 'rgba(196, 72, 72, 0.35)',
                background: 'rgba(255,255,255,0.94)',
              }}
            >
              <p className="text-[15px] font-semibold" style={{ color: '#B42318' }}>
                确认清除全部使用数据？
              </p>
              <p className="mt-2 text-[13px] leading-relaxed" style={{ color: PLATINUM.ash }}>
                将清空本浏览器中的聊天、人设、外观、约会剧情、缓存等全部使用数据，网页恢复为初始状态。此操作不可撤销。
                <span className="mt-1.5 block" style={{ color: PLATINUM.ink }}>
                  若需要保留，请先点「备份导出」。
                </span>
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-xl border py-2.5 text-[13px] font-medium"
                  style={{ borderColor: PLATINUM.line, color: PLATINUM.ink }}
                  onClick={() => setClearConfirmOpen(false)}
                >
                  取消
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-xl py-2.5 text-[13px] font-semibold text-white"
                  style={{ background: '#B42318' }}
                  onClick={() => void executeClearAllUserData()}
                >
                  确认清除
                </button>
              </div>
            </div>
          </div>
        </ArchiveModalPortal>
      ) : null}

      <button
        type="button"
        disabled={busy !== null || exportNameOpen || !!exportSaveReady || clearConfirmOpen}
        onClick={() => void runLocalCleanup()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border py-3.5 text-[14px] font-semibold transition-opacity disabled:opacity-50"
        style={{
          borderColor: PLATINUM.line,
          color: PLATINUM.ink,
          background: 'rgba(255,255,255,0.55)',
          boxShadow: '0 6px 24px rgba(28,28,30,0.04)',
        }}
      >
        <Eraser className="size-4" style={{ color: PLATINUM.gold }} />
        {busy === 'cleanup' ? '正在清理本机冗余…' : '清理本机冗余缓存（不是压缩备份文件）'}
      </button>
      <p className="px-1 text-center text-[10px] leading-relaxed" style={{ color: PLATINUM.ash }}>
        只删可重建缓存 / 无人引用附图字体，不会把备份文件变小。超大旧 .json 请用下方「复制提示词」丢给豆包等 AI 转成 .lumi。
      </p>

      <button
        type="button"
        disabled={busy !== null || exportNameOpen || !!exportSaveReady || clearConfirmOpen}
        onClick={() => openExportNameDialog()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border py-3.5 text-[14px] font-semibold transition-opacity disabled:opacity-50"
        style={{
          borderColor: PLATINUM.gold,
          color: PLATINUM.ink,
          background: 'rgba(255,255,255,0.55)',
          boxShadow: '0 6px 24px rgba(197,168,128,0.12)',
        }}
      >
        <Download className="size-4" style={{ color: PLATINUM.gold }} />
        {exportSaveReady ? '请先完成上方保存' : '备份导出 · Lumi 数据包'}
      </button>

      <label
        id="data-archive-import-restore"
        className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border py-3.5 text-[14px] font-semibold ${
          busy || clearConfirmOpen ? 'pointer-events-none opacity-50' : ''
        }`}
        style={{
          borderColor: PLATINUM.gold,
          color: PLATINUM.ink,
          background: 'rgba(255,255,255,0.55)',
          boxShadow: '0 6px 24px rgba(197,168,128,0.12)',
        }}
      >
        <Upload className="size-4" style={{ color: PLATINUM.gold }} />
        恢复导入 · Restore
        <input
          type="file"
          accept=".lumi,.zip,.json,application/json,application/zip,application/octet-stream"
          className="hidden"
          onChange={(e) => {
            const input = e.currentTarget
            const f = input.files?.[0]
            input.value = ''
            if (!f) return
            const mb = f.size / (1024 * 1024)
            const looksJson =
              /\.json$/i.test(f.name) || f.type === 'application/json' || f.type === 'text/json'
            if (looksJson && f.size >= LARGE_IMPORT_WARN_BYTES) {
              const slimHint =
                f.size >= LEGACY_JSON_AUTO_SLIM_BYTES
                  ? '将流式转换并自动精简（去字体/大图/语音），主数据写入 IndexedDB。\n'
                  : '将流式转为 v3 再写入 IndexedDB。\n'
              const ok = window.confirm(
                `该文件是约 ${mb.toFixed(0)} MB 的旧版整包 JSON。\n\n` +
                  slimHint +
                  `手机上若仍吃力，可先用下方「转换旧 JSON 为 .lumi」只转不导入。\n\n仍要直接导入？`,
              )
              if (!ok) return
            } else if (f.size >= LARGE_IMPORT_WARN_BYTES) {
              const ok = window.confirm(
                `该备份约 ${mb.toFixed(0)} MB，导入较慢且可能较耗内存。\n\n` +
                  `导入时会先卸掉后台微信，完成后界面会自动同步，无需刷新页面。\n\n仍要继续？`,
              )
              if (!ok) return
            } else if (looksJson) {
              // 小体积旧 JSON：提示会自动转码，无需用户先手动转换
              setPendingImportLabel(`${f.name} · ${mb.toFixed(1)} MB · 将自动转 v3`)
            }
            dispatchArchiveImportBegin()
            pendingImportFileRef.current = f
            if (!looksJson) setPendingImportLabel(`${f.name} · ${mb.toFixed(1)} MB`)
            else if (f.size >= LEGACY_JSON_AUTO_SLIM_BYTES) {
              setPendingImportLabel(`${f.name} · ${mb.toFixed(1)} MB · 流式转 v3 + 精简`)
            } else if (f.size >= LARGE_IMPORT_WARN_BYTES) {
              setPendingImportLabel(`${f.name} · ${mb.toFixed(1)} MB · 流式转 v3`)
            }
            setImportConfirmOpen(true)
          }}
        />
      </label>

      <label
        className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border py-3.5 text-[14px] font-semibold ${
          busy || clearConfirmOpen || exportNameOpen ? 'pointer-events-none opacity-50' : ''
        }`}
        style={{
          borderColor: PLATINUM.line,
          color: PLATINUM.ink,
          background: 'rgba(255,255,255,0.55)',
          boxShadow: '0 6px 24px rgba(28,28,30,0.04)',
        }}
      >
        <FileJson className="size-4" style={{ color: PLATINUM.gold }} />
        {busy === 'convert' ? '正在转换旧 JSON…' : '转换旧 JSON 为 .lumi · 不导入'}
        <input
          ref={convertInputRef}
          type="file"
          accept=".json,application/json,text/json"
          className="hidden"
          onChange={(e) => {
            const input = e.currentTarget
            const f = input.files?.[0]
            input.value = ''
            if (!f) return
            const mb = f.size / (1024 * 1024)
            if (f.size >= LEGACY_JSON_AUTO_SLIM_BYTES) {
              const ok = window.confirm(
                `该 JSON 约 ${mb.toFixed(0)} MB，手机浏览器很容易闪退。\n\n` +
                  `更稳：点下方复制提示词 → 打开豆包等 AI → 上传这个 .json + 粘贴提示词，让 AI 直接给你 .lumi。\n\n仍要在浏览器里硬转？`,
              )
              if (!ok) return
            } else if (f.size >= LARGE_IMPORT_WARN_BYTES) {
              const ok = window.confirm(
                `该 JSON 约 ${mb.toFixed(0)} MB，将流式转换并下载 .lumi（不写入本机）。\n\n继续？`,
              )
              if (!ok) return
            }
            void executeConvertOnly(f)
          }}
        />
      </label>

      <button
        type="button"
        disabled={busy !== null || exportNameOpen || clearConfirmOpen}
        onClick={() => void copyAiConvertPrompt()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border py-3.5 text-[14px] font-semibold transition-opacity disabled:opacity-50"
        style={{
          borderColor: PLATINUM.line,
          color: PLATINUM.ink,
          background: 'rgba(255,255,255,0.55)',
          boxShadow: '0 6px 24px rgba(28,28,30,0.04)',
        }}
      >
        <Copy className="size-4" style={{ color: PLATINUM.gold }} />
        复制提示词 · 丢给豆包等 AI 转成 .lumi
      </button>
      <p className="px-1 text-center text-[10px] leading-relaxed" style={{ color: PLATINUM.ash }}>
        手机打开豆包 / ChatGPT / Kimi → 上传旧 .json → 粘贴提示词 → 下载 AI 生成的 .lumi → 回这里「恢复导入」。
      </p>

      <button
        type="button"
        disabled={busy !== null || exportNameOpen || clearConfirmOpen}
        onClick={() => setClearConfirmOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border py-3.5 text-[14px] font-semibold transition-opacity disabled:opacity-50"
        style={{
          borderColor: 'rgba(196, 72, 72, 0.45)',
          color: '#B42318',
          background: 'rgba(255, 245, 245, 0.72)',
          boxShadow: '0 6px 24px rgba(180, 35, 24, 0.08)',
        }}
      >
        <RotateCcw className="size-4" />
        {busy === 'clear' ? '正在清除并恢复初始…' : '一键清除全部使用数据 · 恢复初始'}
      </button>
    </div>
  )
}
