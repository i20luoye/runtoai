# Phase 9B7A Test Report

## Verification commands

| Command | Result |
|---------|--------|
| `pnpm run lint` | Passed |
| `pnpm run build` | Passed |
| `pnpm test` (apps/api unit) | 82 passed |
| `pnpm run test:e2e` (apps/api e2e) | 85 passed |

## Unit tests (18 new for Phase 9B7A)

### ToolsService manual unpublish (12 tests)

1. `unpublishes a published tool, writes AdminLog, and syncs search` — 验证完整下架流程：status→archived, publishedAt→null, AdminLog action=unpublish_tool, syncTool 被调用, response 包含 searchSyncStatus=synced.
2. `rejects non-super_admin users` — editor 角色 → ForbiddenException.
3. `rejects missing confirmation` — confirm=false → BadRequestException.
4. `rejects missing reviewNotes` — 空字符串 → BadRequestException.
5. `rejects whitespace-only reviewNotes` — 纯空白 → BadRequestException.
6. `rejects draft tools` — draft 状态 → ConflictException.
7. `rejects archived tools` — archived 状态 → ConflictException.
8. `rejects pending_review tools` — pending_review 状态 → ConflictException.
9. `rejects rejected tools` — rejected 状态 → ConflictException.
10. `throws NotFound when tool does not exist` — null → NotFoundException.
11. `returns searchSyncStatus=failed and does not roll back when sync fails` — syncTool mock reject → response searchSyncStatus=failed, toolUpdate 和 adminLogCreate 仍被调用.
12. `sets publishedAt to null in the update data` — 验证 update data 中 publishedAt=null.
13. `does not run publish QC` — 验证 publishQcService.getPublishQcReport 未被调用.

### ToolsService create/update publish bypass prevention (6 tests)

14. `updateAdminTool rejects status=archived for a published tool` — BadRequestException.
15. `updateAdminTool rejects status=draft for a published tool` — BadRequestException.
16. `updateAdminTool rejects status=rejected for a published tool` — BadRequestException.
17. `updateAdminTool rejects status=pending_review for a published tool` — BadRequestException.
18. `updateAdminTool throws NotFound when tool does not exist and status=archived` — NotFoundException.

### Existing test fixed

- `updateAdminTool allows non-published status changes without publishedAt` — 添加 `toolFindUnique.mockResolvedValue({ status: ToolStatus.draft })` 以适配新的 status 检查逻辑。
- `publishes a draft tool, writes AdminLog, and syncs search` — response 期望添加 `searchSyncStatus: 'synced'`.

## E2E tests (12 new for Phase 9B7A)

1. `POST /api/admin/tools/:id/unpublish rejects requests without an admin token` — 401.
2. `POST /api/admin/tools/:id/unpublish rejects editor role access` — 403.
3. `POST /api/admin/tools/:id/unpublish rejects admin role access` — 403.
4. `POST /api/admin/tools/:id/unpublish rejects missing confirmation` — 400.
5. `POST /api/admin/tools/:id/unpublish rejects missing reviewNotes` — 400.
6. `POST /api/admin/tools/:id/unpublish rejects whitespace-only reviewNotes` — 400.
7. `POST /api/admin/tools/:id/unpublish rejects non-published tools with 409` — 409.
8. `POST /api/admin/tools/:id/unpublish returns 404 for missing tools` — 404.
9. `POST /api/admin/tools/:id/unpublish unpubishes a published tool for super_admin` — 200, 验证 status=archived, publishedAt=null, AdminLog action=unpublish_tool, typesenseDeleteDocument 被调用, searchSyncStatus=synced.
10. `POST /api/admin/tools/:id/unpublish succeeds and reports synced even when search index delete fails` — 200, searchSyncStatus=synced（removeTool 吞没错误）, toolUpdate 和 adminLogCreate 仍被调用.
11. `PATCH /api/admin/tools/:id rejects status=archived for a published tool (unpublish bypass prevention)` — 400.
12. `PATCH /api/admin/tools/:id rejects status=draft for a published tool (unpublish bypass prevention)` — 400.

### Existing E2E tests fixed

- `PATCH /api/admin/tools/:id removes archived tools from the search index without failing the save` — 改为从 draft 状态 PATCH 到 archived（因为 published→archived 现在被封堵）。
- `POST /api/admin/tools/:id/publish publishes a valid draft for super_admin` — response 期望添加 `searchSyncStatus: 'synced'`.

## Test coverage summary

| Area | Tests | Status |
|------|-------|--------|
| unpublishAdminTool — success path | 1 | Passed |
| unpublishAdminTool — role guard | 1 | Passed |
| unpublishAdminTool — confirm guard | 1 | Passed |
| unpublishAdminTool — reviewNotes guard | 2 | Passed |
| unpublishAdminTool — status guard | 4 | Passed |
| unpublishAdminTool — not found | 1 | Passed |
| unpublishAdminTool — sync failure | 1 | Passed |
| unpublishAdminTool — publishedAt null | 1 | Passed |
| unpublishAdminTool — no QC | 1 | Passed |
| updateAdminTool — published→archived/draft/rejected/pending_review block | 4 | Passed |
| updateAdminTool — not found with status change | 1 | Passed |
| E2E — unpublish auth/role/confirm/reviewNotes/status/notfound | 8 | Passed |
| E2E — unpublish success | 1 | Passed |
| E2E — unpublish sync failure (swallowed) | 1 | Passed |
| E2E — PATCH bypass prevention | 2 | Passed |

## Known limitations

- `SearchSyncService.removeTool` 内部吞没 `deleteTool` 错误，因此 unpublish 路径的 `searchSyncStatus` 始终为 `"synced"`，即使 Typesense deleteDocument 失败。这是现有设计（Phase 5），Phase 9B7A 不改变此行为。单元测试通过直接 mock `syncTool` 来验证 `syncSearchIndex` 的 failed 路径。
- 真实 DB / Typesense 验证需要 Docker 环境（PostgreSQL + Typesense），如环境不可用则跳过。
