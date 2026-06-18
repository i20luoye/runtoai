# Phase 9B4: Tool 草稿发布前只读 QC 检查

## 阶段目标

Phase 9B4 实现 Tool 草稿发布前的只读 QC 检查，用于后台查看某个 Tool 是否存在发布风险。该阶段只生成 publish QC report，展示 blockers、warnings 和 passed checks。

本阶段不发布 Tool，不开发发布 API，不实现 `mark-ready-to-publish`，不新增 `ready_to_publish` 状态，不修改 `Tool.status`，不写入数据库，不新增表，不写 migration，不做 Worker/BullMQ/QueueModule，不自动采集，不调用 AI，不重新抓取网页。

## 实现范围

- 新增只读后端 API：`GET /api/admin/tools/:id/publish-qc`
- 新增 `ToolsPublishQcService`
- 后台工具编辑页新增“发布前 QC 检查”展示区
- 新增共享类型：`PublishQcReport`、`PublishQcItem`、`PublishQcSeverity`
- 新增单元测试和 e2e 测试

## 安全边界

- QC service 只读查询 Tool、关联内容和来源 AI Draft 风险信息。
- 不调用 `tool.update`。
- 不调用 `adminLog.create`。
- 不调用 `$transaction`。
- 不调用外部网络。
- 不调用 AI。
- 前端不显示发布按钮。
- 前端不调用发布 API。

