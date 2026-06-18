# Phase 9B2 实现笔记

## 概述

Phase 9B2 在 Phase 9B1 的 AI Draft 审核队列基础上，实现了人工确认后保存为 Tool 草稿的最小闭环。本阶段不自动发布、不做 Worker/BullMQ、不自动采集。

## 数据库实现

### Schema 变更

`apps/api/prisma/schema.prisma`:

1. `AiExtractionDraftStatus` 枚举新增 `approved_as_tool_draft`
2. `AiExtractionDraft` 模型新增三个审计字段：
   - `approvedToolId String?` — 创建的 Tool ID
   - `approvedById String?` — 操作管理员 ID
   - `approvedAt DateTime?` — 批准时间

### Migration

文件：`apps/api/prisma/migrations/20260618152732_add_approved_fields_to_ai_drafts/migration.sql`

```sql
-- AlterEnum
ALTER TYPE "AiExtractionDraftStatus" ADD VALUE 'approved_as_tool_draft';

-- AlterTable
ALTER TABLE "ai_extraction_drafts" ADD COLUMN "approvedAt" TIMESTAMP(3),
ADD COLUMN "approvedById" TEXT,
ADD COLUMN "approvedToolId" TEXT;
```

## 后端实现

### 状态机扩展

`ai-drafts.service.ts` 的 `allowedTransitions` 新增：

- `pending_review` → `approved_as_tool_draft`
- `in_review` → `approved_as_tool_draft`
- `needs_rewrite` → `approved_as_tool_draft`
- `approved_as_tool_draft` → []（终态）

### `approveAsToolDraft` 方法

核心业务逻辑（`ai-drafts.service.ts`）：

1. 查询 AI Draft，校验状态不是 `rejected` / `duplicate` / `blocked_risk`
2. 幂等保护：如果 `approvedToolId` 已存在，抛出 `ConflictException`
3. 校验 `categoryId` 存在于 Category 表（必填）
4. 校验 `tagIds` 全部存在于 Tag 表
5. 解析 `aiResult` JSON
6. 在 `prisma.$transaction` 中：
   - 校验 slug 唯一性
   - 创建 Tool（`status = draft`）及关联的 ToolContent / SeoMeta / ToolFaq / ToolCategory / ToolTag
   - 更新 AiExtractionDraft（`status = approved_as_tool_draft`，写入审计字段）
   - 写入 AdminLog（`action = ai_draft.approve_as_tool_draft`）
7. 返回 `{ toolId, name, slug }`

### 字段映射

基于实际 `schema.prisma` 中的 Tool 模型字段：

- `Tool.tagline` ← `aiResult.shortDescription`（schema 中确实存在 `tagline` 字段）
- `Tool.description` ← `aiResult.whatIs`（schema 中确实存在 `description` 字段）
- `Tool.websiteUrl` ← `aiResult.website`（schema 中确实存在 `websiteUrl` 字段）

### Controller 路由

`ai-drafts.controller.ts`:

```ts
@Post(':id/approve-as-tool-draft')
@Roles('admin', 'super_admin')
@ApiParam({ name: 'id' })
@ApiOkResponse({ type: ApproveAiDraftResponseDto })
approveAsToolDraft(
  @Param('id') id: string,
  @Body() dto: ApproveAiDraftDto,
  @CurrentAdmin() admin: CurrentAdminPayload,
): Promise<ApproveAiDraftResponseDto> {
  return this.aiDraftsService.approveAsToolDraft(id, dto, admin.id);
}
```

### DTO

`approve-ai-draft.dto.ts`:

- `ApproveAiDraftDto`：请求体，包含 categoryId / tagIds / confirmedPricingType / confirmedFaqIds / reviewNotes
- `ApproveAiDraftResponseDto`：响应体，包含 toolId / name / slug

## 前端实现

### API Client

`apps/web/lib/api/index.ts` 新增 `approveAdminAiDraftAsTool(id, payload)` 方法。

### 详情页

`apps/web/app/admin/(protected)/ai-drafts/[id]/page.tsx`:

- 服务端拉取 `getCategories()` 和 `getTags()`，注入 `AiDraftDetailPanel`

`ai-draft-detail-panel.tsx`:

- 新增"人工确认并保存为 Tool 草稿"区域
- 分类选择器：下拉，来自现有分类
- 标签多选器：复选框，来自现有标签
- 定价确认：下拉（unknown / free / freemium / paid）
- FAQ 勾选：默认全部不勾选，使用索引（`"0"`, `"1"`）作为 FAQ 标识
- 成功后显示 Tool ID 和编辑链接，禁用重复创建
- AI 建议的分类/标签会自动预选匹配项（按名称模糊匹配）

## 类型同步

`packages/types/src/ai-draft.ts`:

- `AiDraftStatus` 类型新增 `'approved_as_tool_draft'`
- `AiDraftListItem` 和 `AiDraftDetail` 新增 `approvedToolId` / `approvedById` / `approvedAt` 字段

`apps/api/src/modules/ai-drafts/dto/ai-draft-response.dto.ts`:

- `AiDraftListItemDto` 新增三个审计字段的 Swagger 装饰器

## 测试实现

### 单元测试（`ai-drafts.service.spec.ts`）

新增 `approveAsToolDraft` describe 块，覆盖：

1. 成功创建 Tool draft 并验证 `status = draft` / `pricingType = freemium`
2. 重复批准抛出 `ConflictException`
3. `rejected` 状态抛出 `BadRequestException`
4. `categoryId` 不存在抛出 `BadRequestException`
5. `tagIds` 不存在抛出 `BadRequestException`

### E2E 测试（`ai-drafts.e2e-spec.ts`）

新增：

1. 未登录访问 `POST /api/admin/ai-drafts/:id/approve-as-tool-draft` 返回 401
2. 登录后成功创建 Tool draft，返回 `{ toolId, name, slug }`

## 安全与合规

- 不提交 prompt 原文
- 不提交 raw AI response
- 不提交 raw input text
- 不提交第三方官网长篇正文
- 不提交 `.env` / API Key
- Tool 创建强制 `status = draft`，不创建 `published`
- 不自动创建 Category / Tag
- FAQ 默认不写入
