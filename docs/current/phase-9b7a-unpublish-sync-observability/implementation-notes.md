# Phase 9B7A Implementation Notes

## 1. New API: POST /api/admin/tools/:id/unpublish

### DTO

`apps/api/src/modules/tools/dto/unpublish-tool.dto.ts`:

- `UnpublishToolDto`: `confirm: boolean` (must be true), `reviewNotes: string` (required).
- `UnpublishToolResponseDto`: `toolId`, `oldStatus: 'published'`, `newStatus: 'archived'`, `unpublishedAt: string`, `searchSyncStatus: 'synced' | 'failed'`, `searchSyncError?: string`.

### Controller

`apps/api/src/modules/tools/admin-tools.controller.ts`:

- `@Post(':id/unpublish')` with `@HttpCode(200)`, `@Roles('super_admin')`.
- Delegates to `toolsService.unpublishAdminTool(id, dto, admin)`.

### Service

`apps/api/src/modules/tools/tools.service.ts` → `unpublishAdminTool`:

1. `admin.role !== 'super_admin'` → `ForbiddenException`.
2. `dto.confirm !== true` → `BadRequestException`.
3. `reviewNotes` trim 后为空 → `BadRequestException`.
4. `prisma.tool.findUnique` → 不存在 → `NotFoundException`.
5. `tool.status !== published` → `ConflictException`.
6. 事务内：
   - `tx.tool.update`: `status=archived`, `publishedAt=null`.
   - `tx.adminLog.create`: `action='unpublish_tool'`, `metadata` 含 `oldStatus`, `newStatus`, `oldPublishedAt`, `unpublishedAt`, `reviewNotes`.
7. 事务外：`syncSearchIndex(updatedTool)` → 返回 `{ status, errorMessage? }`.
8. Response 包含 `searchSyncStatus` 和可选 `searchSyncError`.

## 2. PATCH Bypass Prevention (published → non-published)

`apps/api/src/modules/tools/tools.service.ts` → `updateAdminTool`:

当 `dto.status !== undefined` 时：

1. 查询 `prisma.tool.findUnique({ where: { id }, select: { status: true } })`.
2. 不存在 → `NotFoundException`.
3. `dto.status === published && existing.status !== published` → `BadRequestException`（Phase 9B6 已有）.
4. `existing.status === published && dto.status !== published` → `BadRequestException`（Phase 9B7A 新增）.

这意味着普通 PATCH 不能把 published Tool 改成 archived/draft/rejected/pending_review，必须使用专用 `/unpublish` API。

## 3. Search Sync Observability

`apps/api/src/modules/tools/tools.service.ts` → `syncSearchIndex`:

- 返回类型从 `void` 改为 `Promise<{ status: 'synced' | 'failed'; errorMessage?: string }>`.
- `try { await syncTool(tool); return { status: 'synced' }; }`
- `catch (error) { logger.warn(...); return { status: 'failed', errorMessage }; }`

`publishAdminTool` 和 `unpublishAdminTool` 的 response 都包含 `searchSyncStatus` 和可选 `searchSyncError`。

### 注意：removeTool 错误吞没

`SearchSyncService.removeTool` 内部 `try/catch` 吞没 `indexService.deleteTool` 的错误并 `logger.warn`。因此对于 unpublish（archived Tool），即使 Typesense deleteDocument 失败，`syncTool` 也不会抛出，`syncSearchIndex` 返回 `{ status: 'synced' }`。

这是现有设计（Phase 5 引入），Phase 9B7A 不改变此行为。`searchSyncStatus=failed` 仅在 `syncTool` 本身抛出时出现（例如 `upsertTool` 在 publish 路径失败）。

## 4. Frontend

### Types

`packages/types/src/tool.ts`:

- `PublishToolResponse` 新增 `searchSyncStatus: 'synced' | 'failed'` 和 `searchSyncError?: string`.
- 新增 `UnpublishToolPayload` (`confirm: boolean`, `reviewNotes: string`) 和 `UnpublishToolResponse`.

### API client

`apps/web/lib/api/index.ts`:

- 新增 `unpublishAdminTool(id, payload)` 函数。

### Component

`apps/web/components/catalog/manual-unpublish-panel.tsx`:

- 仅 super_admin 可操作（非 super_admin 不显示按钮）。
- 仅 published Tool 显示面板（由 edit page 控制）。
- 必须填写下架原因（textarea, required）。
- 二次确认（`window.confirm`）。
- 调用 `unpublishAdminTool`，显示 `searchSyncStatus` 信息。
- 成功后 `router.refresh()`.

### Edit page integration

`apps/web/app/admin/(protected)/tools/[id]/edit/page.tsx`:

- 当 `tool.status === 'published'` 时渲染 `ManualUnpublishPanel`.

## 5. Files changed

### Backend

- `apps/api/src/modules/tools/dto/unpublish-tool.dto.ts` (new)
- `apps/api/src/modules/tools/dto/publish-tool.dto.ts` (modified — added searchSyncStatus)
- `apps/api/src/modules/tools/tools.service.ts` (modified — unpublishAdminTool, updateAdminTool bypass, syncSearchIndex observability, publishAdminTool response)
- `apps/api/src/modules/tools/admin-tools.controller.ts` (modified — added unpublish endpoint)
- `apps/api/src/modules/tools/tools.service.spec.ts` (modified — 18 new tests + 1 existing test fixed)
- `apps/api/test/catalog.e2e-spec.ts` (modified — 12 new tests + 2 existing tests fixed)

### Frontend

- `packages/types/src/tool.ts` (modified — added UnpublishToolPayload/Response, searchSyncStatus on PublishToolResponse)
- `apps/web/lib/api/index.ts` (modified — added unpublishAdminTool)
- `apps/web/lib/api/types.ts` (modified — export new types)
- `apps/web/components/catalog/manual-unpublish-panel.tsx` (new)
- `apps/web/app/admin/(protected)/tools/[id]/edit/page.tsx` (modified — integrated ManualUnpublishPanel)

### Docs

- `docs/current/phase-9b7a-unpublish-sync-observability/README.md` (new)
- `docs/current/phase-9b7a-unpublish-sync-observability/implementation-notes.md` (new)
- `docs/current/phase-9b7a-unpublish-sync-observability/manual-unpublish-guide.md` (new)
- `docs/current/phase-9b7a-unpublish-sync-observability/test-report.md` (new)
- `docs/current/README.md` (modified — added Phase 9B7A status)
