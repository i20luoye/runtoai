# Phase 9B3 结论

Phase 9B3 已完成设计：明确 AI Draft 生成的 Tool 草稿在发布前必须经过 pricing、category、tag、FAQ、SEO、riskFlags、uncertainFields、duplicate、website、ToolContent 等人工 QC，不允许自动发布。

## 关键结论

- AI Draft 转换出的 Tool 只能停留在 `draft`。
- 草稿发布前必须运行 publish QC。
- pricing、category、tag、FAQ 是高风险字段，必须人工确认。
- FAQ 默认不应发布，只有逐条确认后才允许展示。
- riskFlags 和 uncertainFields 不应只是展示信息，而应进入发布阻断判断。
- editor 不能最终发布。
- admin 可以提交发布准备，但最终发布应由 super_admin 执行。
- 所有发布相关动作必须写入 AdminLog。

## 后续建议

后续如实现，应先做最小人工发布前检查，不做自动发布。

建议的下一步是 Phase 9B4 或 Phase 9C 的最小实现设计，范围应控制为：

- 只实现 publish QC 只读检查。
- 只给 draft Tool 显示 QC 结果。
- 不自动改为 published。
- 不做 Worker/BullMQ。
- 不做自动采集。

## 仍然禁止

- 不开发自动发布。
- 不让 AI 结果直接上线。
- 不跳过人工 QC。
- 不把 Tool.status 自动改为 `published`。
- 不新增采集队列。
- 不启动 Worker/BullMQ。
