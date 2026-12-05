# 摘要

## 原因
长按面板 portal 在 `document.body`，同时 `document` 上挂了 `pointerdown → closeActionPanel`。
点「删除」时 pointerdown 先清掉 `actionMessageId`，确认框虽打开，确认时 `mid` 为空，表现为删不掉。

## 修复
1. `pendingDeleteMessageIdRef` 在点删除时同步写入，确认时优先用它
2. `closeActionPanel` 不再清 `confirmDeleteOpen`
3. 外侧点击忽略面板/确认框内部
4. `WeChatConfirmDialog` portal 到 body，避免被手机壳 transform 盖住
