# Phase 9B7A Test Report

## Verification commands

| Command | Result |
|---------|--------|
| `pnpm run lint` | Passed |
| `pnpm run build` | Passed |
| `pnpm test` (apps/api unit) | 84 passed |
| `pnpm run test:e2e` (apps/api e2e) | 90 passed |

## Unit tests (24 for Phase 9B7A, including 6 new for searchSyncStatus fix)

### ToolsService manual unpublish (13 tests)

1. `unpublishes a published tool, writes AdminLog, and syncs search` — 验证完整下架流程：status→archived, publishedAt→null, AdminLog action=unpublish_tool, syncToolStrict 被调用, response 包含 searchSyncStatus=synced.
2. `rejects non-super_admin users` — editor 角色 → ForbiddenException.
3. `rejects missing confirmation` — confirm=false → BadRequestException.
4. `rejects missing reviewNotes` — 空字符串 → BadRequestException.
5. `rejects whitespace-only reviewNotes` — 纯空白 → BadRequestException.
6. `rejects draft tools` — draft 状态 → ConflictException.
7. `rejects archived tools` — archived 状态 → ConflictException.
8. `rejects pending_review tools` — pending_review 状态 → ConflictException.
9. `rejects rejected tools` — rejected 状态 → ConflictException.
10. `throws NotFound when tool does not exist` — null → NotFoundException.
11. `returns searchSyncStatus=failed and does not roll back when sync fails` — syncToolStrict mock reject → response searchSyncStatus=failed, toolUpdate 和 adminLogCreate 仍被调用.
12. `sets publishedAt to null in the update data` — 验证 update data 中 publishedAt=null.
13. `does not run publish QC` — 验证 publishQcService.getPublishQcReport 未被调用.

### ToolsService manual publish — searchSyncStatus (2 new tests)

14. `returns searchSyncStatus=failed when publish sync fails` — syncToolStrict mock reject → response searchSyncStatus=failed, searchSyncError 包含错误信息.
15. `persists searchSyncStatus=failed to AdminLog metadata when publish sync fails` — 验证 adminLog.update 被调用，metadata 中 searchSyncStatus=failed, searchSyncError 包含错误信息.

### ToolsService create/update publish bypass prevention (6 tests)

16. `updateAdminTool rejects status=archived for a published tool` — BadRequestException.
17. `updateAdminTool rejects status=draft for a published tool` — BadRequestException.
18. `updateAdminTool rejects status=rejected for a published tool` — BadRequestException.
19. `updateAdminTool rejects status=pending_review for a published tool` — BadRequestException.
20. `updateAdminTool throws NotFound when tool does not exist and status=archived` — NotFoundException.

### Existing tests fixed

- `updateAdminTool allows non-published status changes without publishedAt` — 添加 `toolFindUnique.mockResolvedValue({ status: ToolStatus.draft })` 以适配新的 status 检查逻辑。
- `publishes a draft tool, writes AdminLog, and syncs search` — response 期望添加 `searchSyncStatus: 'synced'`, mock 从 `syncTool` 改为 `syncToolStrict`.
- `unpublishes a published tool, writes AdminLog, and syncs search` — mock 从 `syncTool` 改为 `syncToolStrict`, AdminLog metadata 初始包含 `searchSyncStatus: 'pending'`, 验证 `adminLog.findUnique` 和 `adminLog.update` 被调用.

## E2E tests (17 for Phase 9B7A, including 5 new for searchSyncStatus fix)

### Phase 9B7A original E2E tests (12)

1. `POST /api/admin/tools/:id/unpublish rejects requests without an admin token` — 401.
2. `POST /api/admin/tools/:id/unpublish rejects editor role access` — 403.
3. `POST /api/admin/tools/:id/unpublish rejects admin role access` — 403.
4. `POST /api/admin/tools/:id/unpublish rejects missing confirmation` — 400.
5. `POST /api/admin/tools/:id/unpublish rejects missing reviewNotes` — 400.
6. `POST /api/admin/tools/:id/unpublish rejects whitespace-only reviewNotes` — 400.
7. `POST /api/admin/tools/:id/unpublish rejects non-published tools with 409` — 409.
8. `POST /api/admin/tools/:id/unpublish returns 404 for missing tools` — 404.
9. `POST /api/admin/tools/:id/unpublish unpubishes a published tool for super_admin` — 200, 验证 status=archived, publishedAt=null, AdminLog action=unpublish_tool, typesenseDeleteDocument 被调用, searchSyncStatus=synced.
10. `POST /api/admin/tools/:id/unpublish succeeds and reports failed when search index delete fails` — 200, searchSyncStatus=failed（removeToolStrict 不吞没错误）, AdminLog metadata 记录 failed + error, toolUpdate 和 adminLogCreate 仍被调用.
11. `PATCH /api/admin/tools/:id rejects status=archived for a published tool (unpublish bypass prevention)` — 400.
12. `PATCH /api/admin/tools/:id rejects status=draft for a published tool (unpublish bypass prevention)` — 400.

### Phase 9B7A searchSyncStatus fix E2E tests (5 new)

13. `POST /api/admin/tools/:id/publish returns searchSyncStatus=failed when search upsert fails but still succeeds` — 200, newStatus=published, searchSyncStatus=failed, searchSyncError 包含错误信息.
14. `POST /api/admin/tools/:id/publish AdminLog records searchSyncStatus=failed when sync fails` — 验证 adminLog.update metadata 中 searchSyncStatus=failed, searchSyncError 包含错误信息.
15. `POST /api/admin/tools/:id/publish AdminLog records searchSyncStatus=synced when sync succeeds` — 验证 adminLog.update metadata 中 searchSyncStatus=synced.
16. `POST /api/admin/tools/:id/unpublish AdminLog records searchSyncStatus=synced when sync succeeds` — 验证 adminLog.update metadata 中 searchSyncStatus=synced.
17. `POST /api/admin/tools/:id/unpublish does not roll back Tool status when search sync fails` — 200, newStatus=archived, searchSyncStatus=failed, toolUpdate data 中 status=archived, publishedAt=null.

### Existing E2E tests fixed

- `PATCH /api/admin/tools/:id removes archived tools from the search index without failing the save` — 改为从 draft 状态 PATCH 到 archived（因为 published→archived 现在被封堵）。
- `POST /api/admin/tools/:id/publish publishes a valid draft for super_admin` — response 期望添加 `searchSyncStatus: 'synced'`.

## Real DB / Typesense verification

### A. Typesense 正常可用

| # | Verification | Result |
|---|-------------|--------|
| A.1 | publish 返回 `searchSyncStatus=synced` | ✅ Passed |
| A.2 | search 能搜到 published Tool | ✅ Passed (found=1, id matched) |
| A.3 | unpublish 返回 `searchSyncStatus=synced` | ✅ Passed |
| A.4 | search 搜不到 archived Tool | ✅ Passed (found=0) |
| A.5 | AdminLog publish_tool metadata 有 `searchSyncStatus=synced` | ✅ Passed |
| A.6 | AdminLog unpublish_tool metadata 有 `searchSyncStatus=synced` | ✅ Passed |

Test tool: Agnes AI (id: 2a95a431-3d38-449b-9ba2-6d71ffac25b9), draft→published→archived.

### B. Typesense 不可用（docker stop runtoai-typesense）

| # | Verification | Result |
|---|-------------|--------|
| B.1 | publish 状态仍成功变成 published | ✅ Passed (newStatus=published) |
| B.2 | publish response 返回 `searchSyncStatus=failed` | ✅ Passed |
| B.3 | publish_tool AdminLog metadata 有 failed 和 error | ✅ Passed (searchSyncStatus=failed, searchSyncError=ECONNREFUSED) |
| B.4 | unpublish 状态仍成功变成 archived | ✅ Passed (newStatus=archived) |
| B.5 | unpublish response 返回 `searchSyncStatus=failed` | ✅ Passed |
| B.6 | unpublish_tool AdminLog metadata 有 failed 和 error | ✅ Passed (searchSyncStatus=failed, searchSyncError=ECONNREFUSED) |
| B.7 | Tool 状态不因搜索失败回滚 | ✅ Passed (Zapier=published, ChatGPT=archived after DB check) |

Test tools: Zapier (id: afbc8ab6-7e20-4b6c-b7b1-95d30f3428fa) for publish, ChatGPT (id: c3c6d633-9d5d-4e45-b328-82aac9096b6f) for unpublish.

Note: Typesense client throws errors with empty `message` but non-empty `code` (e.g. `ECONNREFUSED`) for connection failures. The `extractSearchSyncErrorMessage` method handles this by falling back to `error.code` or `error.name` when `error.message` is empty.

## Test coverage summary

| Area | Tests | Status |
|------|-------|--------|
| unpublishAdminTool — success path | 1 | Passed |
| unpublishAdminTool — role guard | 1 | Passed |
| unpublishAdminTool — confirm guard | 1 | Passed |
| unpublishAdminTool — reviewNotes guard | 2 | Passed |
| unpublishAdminTool — status guard | 4 | Passed |
| unpublishAdminTool — not found | 1 | Passed |
| unpublishAdminTool — sync failure (strict) | 1 | Passed |
| unpublishAdminTool — publishedAt null | 1 | Passed |
| unpublishAdminTool — no QC | 1 | Passed |
| publishAdminTool — sync failure (strict) | 1 | Passed |
| publishAdminTool — AdminLog persistence | 1 | Passed |
| updateAdminTool — published→archived/draft/rejected/pending_review block | 4 | Passed |
| updateAdminTool — not found with status change | 1 | Passed |
| E2E — unpublish auth/role/confirm/reviewNotes/status/notfound | 8 | Passed |
| E2E — unpublish success | 1 | Passed |
| E2E — unpublish sync failure (strict, not swallowed) | 1 | Passed |
| E2E — publish sync failure + AdminLog | 2 | Passed |
| E2E — publish/unpublish sync success + AdminLog | 2 | Passed |
| E2E — unpublish no rollback | 1 | Passed |
| E2E — PATCH bypass prevention | 2 | Passed |
| Real DB — Typesense available (publish+unpublish+search+AdminLog) | 6 | Passed |
| Real DB — Typesense unavailable (publish+unpublish+AdminLog+no rollback) | 7 | Passed |

## Known limitations

- 搜索同步仍为同步调用（非队列），Typesense 不可用时 API 响应会延迟至 Typesense 客户端超时（约 3 秒 connection timeout + 重试）。未来如需异步化，应引入 Worker/BullMQ，但 Phase 9B7A 明确不引入。
- `SearchSyncService.removeTool`（宽松版）仍保留原有吞错行为，供后台手动入口（如 `removeToolById`）使用。`removeToolStrict` / `syncToolStrict` 仅用于 publish/unpublish/create/update 路径。
- 搜索失败不自动重试、不自动 reindex。管理员需手动检查 AdminLog 中的 `searchSyncStatus=failed` 记录，并使用 `POST /api/admin/search/sync-tool/:id` 手动重新同步。
