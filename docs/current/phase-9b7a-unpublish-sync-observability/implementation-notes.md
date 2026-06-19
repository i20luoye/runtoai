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
   - `tx.adminLog.create`: `action='unpublish_tool'`, `metadata` 含 `oldStatus`, `newStatus`, `oldPublishedAt`, `unpublishedAt`, `reviewNotes`, `searchSyncStatus: 'pending'`.
   - 返回 `{ tool: archivedTool, logId: log.id }`.
7. 事务外：`syncSearchIndex(archivedTool)` → 返回 `{ status, errorMessage? }`.
8. `persistSearchSyncStatus(logId, syncResult)` → 更新 AdminLog metadata 中 `searchSyncStatus` 为最终结果.
9. Response 包含 `searchSyncStatus` 和可选 `searchSyncError`.

## 2. PATCH Bypass Prevention (published → non-published)

`apps/api/src/modules/tools/tools.service.ts` → `updateAdminTool`:

当 `dto.status !== undefined` 时：

1. 查询 `prisma.tool.findUnique({ where: { id }, select: { status: true } })`.
2. 不存在 → `NotFoundException`.
3. `dto.status === published && existing.status !== published` → `BadRequestException`（Phase 9B6 已有）.
4. `existing.status === published && dto.status !== published` → `BadRequestException`（Phase 9B7A 新增）.

这意味着普通 PATCH 不能把 published Tool 改成 archived/draft/rejected/pending_review，必须使用专用 `/unpublish` API。

## 3. Search Sync Observability — searchSyncStatus 真实失败感知

### 修复前问题

`SearchSyncService.removeTool` 内部 `try/catch` 吞没 `indexService.deleteTool` 的错误并 `logger.warn`，不向外抛。因此对于 unpublish（archived Tool），即使 Typesense deleteDocument 失败，`syncTool` 也不会抛出，`syncSearchIndex` 误返回 `{ status: 'synced' }`。

### 修复方案

#### 3.1 新增 strict 方法

`apps/api/src/modules/search/search-sync.service.ts`:

- `removeToolStrict(toolId)`: 直接调用 `indexService.deleteTool(toolId)`，不 catch，不吞错。
- `syncToolStrict(tool)`: published → `upsertTool`；非 published → `removeToolStrict`。不吞错。
- `removeTool(toolId)`（宽松版）保留原有行为，供后台手动入口（如 `removeToolById`）使用。

#### 3.2 syncSearchIndex 改用 strict

`apps/api/src/modules/tools/tools.service.ts` → `syncSearchIndex`:

- 返回类型 `Promise<{ status: 'synced' | 'failed'; errorMessage?: string }>`.
- `try { await syncToolStrict(tool); return { status: 'synced' }; }`
- `catch (error) { errorMessage = extractSearchSyncErrorMessage(error); logger.warn(...); return { status: 'failed', errorMessage }; }`

#### 3.3 错误消息提取

`extractSearchSyncErrorMessage(error)`:

Typesense 客户端在连接失败时抛出的错误对象 `message` 为空字符串，但 `code` 属性为 `ECONNREFUSED`。方法按优先级提取：

1. `error.message`（非空时）
2. `error.code`（如 `ECONNREFUSED`）
3. `error.name`（非 `Error` 时）
4. `String(error)` 兜底

#### 3.4 AdminLog 持久化 searchSyncStatus（方案 A）

`persistSearchSyncStatus(logId, syncResult)`:

1. 事务内创建 AdminLog 时 metadata 包含 `searchSyncStatus: 'pending'`.
2. 事务外完成搜索同步后，调用 `persistSearchSyncStatus`:
   - `prisma.adminLog.findUnique({ where: { id: logId }, select: { metadata: true } })`.
   - 合并 metadata，设置 `searchSyncStatus` 为最终结果，可选 `searchSyncError`.
   - `prisma.adminLog.update({ where: { id: logId }, data: { metadata: {...} } })`.
3. 更新失败只 `logger.warn`，不影响 Tool 状态。

`publishAdminTool` 和 `unpublishAdminTool` 都使用此方案。

### 搜索失败不回滚

搜索同步发生在事务之后。即使 `syncSearchIndex` 返回 `failed`，Tool 状态（published/archived）不会回滚。管理员需手动检查 AdminLog 中的 `searchSyncStatus=failed` 记录，并使用 `POST /api/admin/search/sync-tool/:id` 手动重新同步。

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
- `apps/api/src/modules/tools/tools.service.ts` (modified — unpublishAdminTool, updateAdminTool bypass, syncSearchIndex using syncToolStrict, persistSearchSyncStatus 方案 A, extractSearchSyncErrorMessage, publishAdminTool response)
- `apps/api/src/modules/tools/admin-tools.controller.ts` (modified — added unpublish endpoint)
- `apps/api/src/modules/search/search-sync.service.ts` (modified — added removeToolStrict, syncToolStrict)
- `apps/api/src/modules/tools/tools.service.spec.ts` (modified — 24 tests, mock adapted for syncToolStrict + adminLog.findUnique/update)
- `apps/api/test/catalog.e2e-spec.ts` (modified — 17 tests, mock adapted for adminLog.findUnique/update)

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

### Config

- `docker-compose.yml` (modified — Typesense port mapping uses `${TYPESENSE_HOST_PORT:-9108}:8108` to avoid Windows excluded port range 8081-8180)
- `.env` (modified — TYPESENSE_PORT=9108, TYPESENSE_HOST_PORT=9108)
