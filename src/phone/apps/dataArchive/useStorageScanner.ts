import { useCallback, useEffect, useRef, useState } from 'react'
import { LUMI_SYS_TOKENS_TOTAL_KEY } from './constants'
import {
  mergeStorageSegments,
  scanLocalStorageSegments,
  type StorageSegment,
} from './scanLocalStorage'
import { scanWeChatPersonaIndexedDbSegments } from './scanWeChatPersonaIndexedDb'

function readTokensTotal(): number {
  if (typeof localStorage === 'undefined') return 0
  const raw = localStorage.getItem(LUMI_SYS_TOKENS_TOTAL_KEY)
  const n = raw ? Number(raw) : 0
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0
}

/** 打开数据中心时扫一次；之后仅手动 refresh（删除/导入后由页面显式调用） */
export function useStorageScanner() {
  const [segmentsIndexedDb, setSegmentsIndexedDb] = useState<StorageSegment[]>([])
  const [segmentsLocalStorage, setSegmentsLocalStorage] = useState<StorageSegment[]>([])
  const [segmentsMerged, setSegmentsMerged] = useState<StorageSegment[]>([])
  const [indexedDbTotalBytes, setIndexedDbTotalBytes] = useState(0)
  const [localStorageTotalBytes, setLocalStorageTotalBytes] = useState(0)
  const [rebuildableCacheBytes, setRebuildableCacheBytes] = useState(0)
  const [tokensTotal, setTokensTotal] = useState(0)
  const refreshGen = useRef(0)
  const didMountScan = useRef(false)

  const refresh = useCallback(async () => {
    const id = ++refreshGen.current
    const ls = scanLocalStorageSegments()
    let idb = { segments: [] as StorageSegment[], totalBytes: 0, rebuildableCacheBytes: 0 }
    try {
      idb = await scanWeChatPersonaIndexedDbSegments()
    } catch {
      /* IndexedDB 统计失败时环图为空 */
    }
    if (id !== refreshGen.current) return

    setSegmentsIndexedDb(idb.segments)
    setSegmentsLocalStorage(ls.segments)
    setSegmentsMerged(mergeStorageSegments([...ls.segments, ...idb.segments]))
    setIndexedDbTotalBytes(idb.totalBytes)
    setLocalStorageTotalBytes(ls.totalBytes)
    setRebuildableCacheBytes(idb.rebuildableCacheBytes)
    setTokensTotal(readTokensTotal())
  }, [])

  useEffect(() => {
    if (didMountScan.current) return
    didMountScan.current = true
    void refresh()
  }, [refresh])

  return {
    segmentsIndexedDb,
    segmentsLocalStorage,
    segmentsMerged,
    indexedDbTotalBytes,
    localStorageTotalBytes,
    rebuildableCacheBytes,
    tokensTotal,
    refresh,
  }
}
