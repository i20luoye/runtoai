# Phase 9B5: 最小人工 Tool 发布动作设计

## 阶段目标

Phase 9B5 只做设计：定义一个最小、人工、可审计的 Tool 草稿发布动作，为后续实现 `Tool.status=draft -> published` 做准备。

本阶段不开发发布 API，不实现 `POST /publish`，不修改任何 Tool.status，不写数据库，不创建 AdminLog，不新增表，不写 migration，不修改 ToolStatus enum，不自动发布，不做 Worker/BullMQ/QueueModule，不自动采集，不调用 AI，不重新抓取网页。

## 当前前提

- Phase 9B4 已实现只读 publish QC：`GET /api/admin/tools/:id/publish-qc`。
- `PublishQcReport` 已包含 `blockerCount`、`warningCount`、`passCount`、`canPublish`、`blockers`、`warnings`、`passed`。
- 当前 `ToolStatus` 包含 `draft`、`pending_review`、`published`、`rejected`、`archived`。
- 当前没有 `ready_to_publish`、`hidden` 或发布请求表。

## 最小设计结论

- 发布动作必须从后台工具编辑页手动触发。
- 发布前必须实时运行 Phase 9B4 publish QC。
- `blockerCount > 0` 必须阻断发布。
- `warningCount > 0` 可以进入二次确认，但必须填写审核备注。
- `editor` 不能发布。
- `admin` 可以编辑和准备发布请求，但最小实现中不直接发布。
- `super_admin` 才能执行最终发布。
- 成功发布时才允许将 `Tool.status` 从 `draft` 改为 `published`，并设置 `publishedAt=now`。
- 所有发布成功、失败、阻断和覆盖 warning 的动作都必须写入 `AdminLog`。

## 文档索引

- `manual-publish-flow.md`: 最小人工发布流程。
- `publish-gate-rules.md`: publish gate 和阻断规则。
- `api-design.md`: 发布 API 草案。
- `permission-audit-spec.md`: 权限和审计规范。
- `rollback-unpublish-design.md`: 误发布后的回滚 / 下架设计。
- `frontend-ui-design.md`: 后台发布 UI 设计。
- `phase-9b5-conclusion.md`: 本阶段结论。

