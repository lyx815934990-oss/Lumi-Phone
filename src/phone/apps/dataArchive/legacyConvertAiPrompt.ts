/**
 * 给手机用户：打开豆包 / ChatGPT / Kimi 等 → 上传旧 .json + 粘贴本提示词
 * → AI 转成可下载的 .lumi。
 */

export const LEGACY_JSON_CONVERT_AI_PROMPT = `我上传了一个 Lumi Phone 数据中心导出的旧版备份（.json）。请读取这个文件，转换成 Lumi v3 的 .lumi 文件，并提供下载。

【输出】
一个 .lumi 文件（ZIP 压缩包）。转换完成后说明文件名和大约体积，并提醒我：打开 Lumi → 数据中心 → 恢复导入 → 选择这个 .lumi。

【源文件结构】
{
  "kind": "lumi-cloud-archive",
  "version": 1 或 2,
  "exportedAt": 数字,
  "localStorage": { "键": 值, ... },
  "wechatIndexedDb": {
    "dbName": "wechat-personas-v1",
    "dbVersion": 数字,
    "stores": {
      "chatMessages": [ {...}, ... ],
      "characters": [ {...}, ... ],
      "phoneKv": [ {"key":"...","value":...}, ... ]
    }
  }
}
（以实际上传文件里的 store 名为准。）

【目标 .lumi = ZIP，内含】

1) manifest.json
{
  "kind": "lumi-cloud-archive",
  "version": 3,
  "exportedAt": <源 exportedAt 或当前时间戳>,
  "dbName": "<源 dbName，缺省 wechat-personas-v1>",
  "dbVersion": <源 dbVersion 或 null>,
  "stores": {
    "<store名>": { "rows": <行数>, "approxChars": <约计字符数> }
  },
  "localStorageRows": <行数>,
  "meta": {
    "generator": "mobile-ai-convert",
    "note": "由 AI 从旧版 JSON 转为 v3"
  }
}

2) localStorage.ndjson
每行：{"k":"键名","v": 字符串或 null}
若源值是对象/数组，先 JSON.stringify 成字符串再写入 v。

3) idb/<store名>.ndjson
对 wechatIndexedDb.stores 里每个 store 各建一个文件；
每行一条原始记录（与源数组元素相同的 JSON）。

【体积较大时精简 phoneKv】
丢掉 key 以下列前缀开头的条目，其余（含聊天、人设）全部保留：
wechat-dating-plot-font-
wechat-bubble-side-font-
phone-global-font-
wechat-dating-plot-img-
wechat-album-image-
wechat-user-moment-image-
wechat-favorite-voice-audio-
wechat-shared-record-voice-audio-
wechat-avatar-chrome-
listen-together-
wechat-local-embedding-model-cache-
wechat-dating-vn-line-voice-cache-
wechat-dating-vn-line-tts-req-
wx-pv-anchor-grp:
wx-grp-anchor-pv:
wechat-dm-bullets-v1

【做法】
用代码执行环境读取我上传的 json，按上面规则写出 ZIP（Python zipfile 或 JS jszip/fflate 均可），把 .lumi 文件发给我下载。

请开始转换。`.trim()

export async function copyLegacyConvertAiPrompt(): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(LEGACY_JSON_CONVERT_AI_PROMPT)
      return true
    }
  } catch {
    /* fall through */
  }
  try {
    const { copyTextToClipboard } = await import('../../utils/copyToClipboard')
    return await copyTextToClipboard(LEGACY_JSON_CONVERT_AI_PROMPT)
  } catch {
    return false
  }
}
