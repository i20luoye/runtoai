# Phase 9B7A: Unpublish API & Search Sync Observability

## Summary

Phase 9B7A implements the minimal manual unpublish (archive) API for published Tools,封堵普通 PATCH 把 published Tool 改成 archived/draft/rejected/pending_review 的绕过路径，并为 publish/unpublish 增加搜索同步可观测性。本阶段不做自动下架、不做批量下架、不做自动发布、不做 Worker/BullMQ、不做定时 reindex、不做外部通知。

## Scope

### In scope

- `POST /api/admin/tools/:id/unpublish` — super_admin only, `confirm=true`, `reviewNotes` 必填, `published` → `archived`, `publishedAt=null`, AdminLog, 搜索同步 remove.
- 封堵普通 `PATCH /api/admin/tools/:id` 把 published Tool 改成 archived/draft/rejected/pending_review。
- `syncSearchIndex` 返回 `{ status: 'synced' | 'failed', errorMessage?: string }`。
- `publish` / `unpublish` response 包含 `searchSyncStatus` 和可选 `searchSyncError`。
- 前端新增 `ManualUnpublishPanel`，仅 published Tool 显示，仅 super_admin 可操作，必须填原因 + 二次确认。
- 单元测试 18 项、E2E 测试 12 项。

### Out of scope (explicitly not implemented)

- 自动下架 / 批量下架 / 定时下架。
- 自动发布 / 批量发布 / 定时发布。
- Worker / BullMQ / QueueModule / 自动采集 / AI 调用。
- 新 migration / 新数据库表。
- 已发布工具编辑后再审核（published Tool 仍可直接编辑内容，状态保持 published）。
- 定时 reindex / 外部通知 / sitemap 主动推送。
- `removeTool` 错误传播改造（保持现有 swallow + warn 行为）。

## Implementation documents

- `docs/current/phase-9b7a-unpublish-sync-observability/README.md` (this file)
- `docs/current/phase-9b7a-unpublish-sync-observability/implementation-notes.md`
- `docs/current/phase-9b7a-unpublish-sync-observability/manual-unpublish-guide.md`
- `docs/current/phase-9b7a-unpublish-sync-observability/test-report.md`

## Verification results

- lint: passed
- build: passed
- unit tests: 82 passed (18 new for Phase 9B7A)
- e2e tests: 85 passed (12 new for Phase 9B7A)

## Status

Phase 9B7A implementation complete. Draft PR created, not merged.
