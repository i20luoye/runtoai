# Phase 9B8A.5: published edit review 验收与操作手册补齐 — README

## 1. 本阶段目标
本阶段为 Phase 9B8A 的文档收口阶段。其核心目标是将 Phase 9B8A 已实现的“已发布工具编辑后待复核机制”沉淀为管理员操作手册、验收清单、回归清单、上线迁移注意事项和故障处理说明，为平台真实运营和生产环境部署提供标准化指引。

## 2. 严格的开发边界
* **本阶段仅编写文档**：不修改任何业务代码、不修改 API、不修改数据库、不编写新的 migration 脚本。
* **无额外功能开发**：不引入版本控制 (revision / versioning)、不开发 Diff 对比、不引入 Worker / BullMQ 队列系统，不做自动采集、自动发布和自动下线。

## 3. 文档索引
本目录下包含以下 7 篇核心文档，分别应对不同的运营及运维场景：

1. **[SOP 索引 / 概览](./README.md)** (本文档)：说明阶段目标、文档地图、能力边界与下一阶段前置条件。
2. **[管理员操作手册 (admin-operation-guide.md)](./admin-operation-guide.md)**：说明 editor、admin、super_admin 三种角色在“已发布编辑-复核”流转中的权限、操作步骤及备注撰写规范。
3. **[系统验收清单 (acceptance-checklist.md)](./acceptance-checklist.md)**：以 checkbox 形式梳理的已发布工具待复核功能的黑盒与白盒验收标准。
4. **[回归测试清单 (regression-checklist.md)](./regression-checklist.md)**：开发和测试人员执行自动回归、手动 DB 验证、前端交互及 Typesense 同步状态的回归路径。
5. **[数据库迁移上线说明 (migration-rollout-notes.md)](./migration-rollout-notes.md)**：指导运维和开发人员如何安全执行 Prisma 数据库迁移，评估对存量工具的影响。
6. **[故障处理手册 (failure-handling-guide.md)](./failure-handling-guide.md)**：针对“未出现黄色提示”、“未打标待复核”、“mark-reviewed 接口报错”以及“搜索同步失败”等高频故障进行链路排查。
7. **[阶段结论总结 (phase-9b8a-5-conclusion.md)](./phase-9b8a-5-conclusion.md)**：明确当前已实现的功能边界，并建议下一步走向。

## 4. 当前能力边界
通过 Phase 9B8A，RunToAI 已实现了如下**最小待复核闭环**：
* **自动打标**：处于 `published` 状态的 Tool，在任意字段被 `PATCH /api/admin/tools/:id` 修改后，系统将自动设置 `reviewRequired=true`，并将 `lastEditedAfterPublishAt` 更新为当前时间。
* **审计日志**：编辑已发布工具后，在同一数据库事务中写入 action 为 `edit_tool_published` 的 AdminLog，同时在事务外记录 Typesense 同步结果 (`searchSyncStatus`)。
* **人工复核**：admin 或 super_admin 可以通过专用面板输入 `reviewNotes`，调用 `POST /api/admin/tools/:id/mark-reviewed` 接口将 `reviewRequired` 恢复为 `false`，并更新 `lastReviewedAt` 且写入 `review_tool_edit` 审计日志。
* **状态解耦**：当 Typesense 同步失败时，搜索状态会被记录为 `failed` 并包含错误日志，但不会回滚数据库中的 Tool 状态，避免数据不一致。
* **前端展示**：前端工具编辑页顶部集成了 `ManualReviewPanel`。当工具需要复核时，展示黄色警示条。对于 admin / super_admin 账号，显示复核备注输入框和确认复核按钮；对于 editor 账号，按钮置灰并提示联系主管。

## 5. 下一阶段前置条件
在进入下一阶段（如 Phase 9B8B：更细粒度的变更对比或版本隔离草稿）之前，必须满足以下前置条件：
1. **本阶段文档审核通过**：PR #21 (docs/phase-9b8a-5-published-edit-review-sop) 被合并至 `main` 分支。
2. **人工验收通过**：根据 [验收清单](./acceptance-checklist.md) 完成测试环境的走查。
3. **运营政策明确**：由运营主管明确是否需要继续补强版本 Diff 对比或草稿隔离机制，或者直接向下一核心业务模块推进。
