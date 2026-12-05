# 私聊长按删除修不好

- [x] 定位：confirm 依赖 actionMessageId，被 document pointerdown → closeActionPanel 清掉
- [x] ChatRoom：pendingDeleteMessageIdRef 写入/读取；关面板不误清确认态
- [x] document pointerdown 忽略面板/确认框内部点击
- [x] WeChatConfirmDialog portal 到 body
- [x] 面板加 data-wx-message-action-panel
- [x] 打开新面板 / 全局 dismiss 时清 pending + confirm
