# Phase 9B7.5: Publish / Unpublish SOP

## Goal

Phase 9B7.5 整理当前已完成的发布 / 下架闭环的验收清单、管理员操作手册、异常处理手册和回归测试清单。

本阶段**只做文档**，不改代码、不改 API、不改数据库、不写 migration、不改前端组件、不改测试代码。

## Current publish / unpublish loop

当前发布 / 下架闭环状态流：

```text
draft → published → archived
```

- `draft → published`：通过 `POST /api/admin/tools/:id/publish`（Phase 9B6）
- `published → archived`：通过 `POST /api/admin/tools/:id/unpublish`（Phase 9B7A）
- `archived → draft`：通过普通 `PATCH /api/admin/tools/:id`（archived 不是 published，允许状态变更）
- `draft → published`（再次发布）：再次走专用 publish API

## Out of scope

- 不进入 Phase 9B8
- 不做已发布工具编辑后再审核
- 不做 Worker / BullMQ
- 不做自动采集
- 不做自动发布
- 不做批量发布 / 批量下架
- 不做自动重试
- 不做定时 reindex
- 不调用 AI
- 不重新抓取网页

## Documents

| File | Description |
|------|-------------|
| [admin-operation-guide.md](./admin-operation-guide.md) | 管理员操作手册：发布与下架的完整步骤 |
| [acceptance-checklist.md](./acceptance-checklist.md) | 阶段验收清单：发布与下架的所有检查项 |
| [regression-checklist.md](./regression-checklist.md) | 回归测试清单：后续开发改相关模块时必须跑的回归 |
| [failure-handling-guide.md](./failure-handling-guide.md) | 异常处理手册：searchSyncStatus 含义与错误码处理 |
| [phase-9b7-5-conclusion.md](./phase-9b7-5-conclusion.md) | 阶段结论与下一阶段建议 |

## Related phases

| Phase | Description |
|-------|-------------|
| Phase 9B6 | 最小人工发布 API（`POST /api/admin/tools/:id/publish`） |
| Phase 9B6.5 | 发布后影响面审计（设计文档） |
| Phase 9B7A | 最小人工下架 API + searchSyncStatus 可观测性（`POST /api/admin/tools/:id/unpublish`） |
