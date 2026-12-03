/** Light Platinum palette — chart & chrome only */
export const PLATINUM = {
  ink: '#1C1C1E',
  gold: '#C5A880',
  mist: '#F3EFEA',
  ash: '#9A9A9E',
  line: 'rgba(28, 28, 30, 0.12)',
} as const

/** 须与 `apps/wechat/newFriendsPersona/idb.ts` 中 `DB_NAME` 一致 */
export const WECHAT_PERSONA_DB_NAME = 'wechat-personas-v1'

export const LUMI_SYS_FIRST_BOOT_KEY = 'lumi_sys_first_boot'
export const LUMI_SYS_TOKENS_TOTAL_KEY = 'lumi_sys_tokens_total'

export const ARCHIVE_KIND = 'lumi-cloud-archive' as const
/**
 * 导出默认版本。
 * v1：仅 localStorage JSON；v2：JSON + wechatIndexedDb；
 * v3：ZIP（manifest + localStorage.ndjson + idb/*.ndjson）
 */
export const ARCHIVE_VERSION = 3 as const
/** 仍可导入的旧整包 JSON 版本 */
export const ARCHIVE_JSON_VERSIONS = [1, 2] as const

/** 数据中心选中大备份、即将读入内存前派发：先卸掉微信保活，避免解析/回写时 OOM */
export const LUMI_ARCHIVE_IMPORT_BEGIN_EVENT = 'lumi-archive-import-begin'

/** 数据中心完成 .lumi 导入后派发，供外观等内存态从存储重新水合（无需整页刷新） */
export const LUMI_ARCHIVE_IMPORTED_EVENT = 'lumi-archive-imported'

export function utf8ByteLength(s: string): number {
  try {
    return new TextEncoder().encode(s).length
  } catch {
    return s.length * 2
  }
}
