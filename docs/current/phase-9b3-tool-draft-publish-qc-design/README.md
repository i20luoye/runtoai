# Phase 9B3: Tool 草稿发布前 QC 与人工发布防线设计

## 阶段目标

Phase 9B3 只做设计：定义 AI Draft 生成的 `Tool.status=draft` 在发布到前台之前必须经过哪些人工 QC、哪些风险会阻断发布、哪些角色可以执行发布相关动作，以及后续最小实现时应如何记录审计日志。

本阶段不开发发布功能，不修改 `Tool.status`，不创建 Tool，不创建 Tool 草稿，不新增数据库表，不写 migration，不调用 AI，不抓取网页，不做 Worker/BullMQ，也不做自动采集或自动发布。

## 设计原则

- AI Draft 只能作为 Tool 草稿来源，不能直接作为发布来源。
- 发布前必须由人工确认 pricing、category、tag、FAQ、SEO、重复工具和风险项。
- 任何高风险或未确认字段都应阻断发布，而不是依赖发布后修正。
- editor 可以编辑草稿，但不能最终发布。
- admin 可以提交发布准备，但最终发布需要 super_admin。
- 所有发布相关动作必须写入 `AdminLog`，便于追责和回溯。

## 文档索引

- `publish-qc-checklist.md`: 发布前 QC 清单。
- `draft-readiness-rules.md`: 草稿可发布状态和阻断规则。
- `field-risk-rules.md`: 字段级风险判断规则。
- `admin-publish-flow-design.md`: 后台人工发布流程设计。
- `api-design.md`: 发布前 QC API 草案。
- `permission-audit-spec.md`: 权限与审计设计。
- `phase-9b3-conclusion.md`: 本阶段结论和后续建议。

## 非目标

- 不实现 `GET /admin/tools/:id/publish-qc`。
- 不实现 `POST /admin/tools/:id/mark-ready-to-publish`。
- 不实现 `POST /admin/tools/:id/publish`。
- 不实现 `POST /admin/tools/:id/block-publish`。
- 不将任何草稿改为 `published`。
- 不新增 `ready_to_publish` 状态字段或迁移。
- 不开发完整发布中心。
- 不做 Worker/BullMQ 自动流程。
