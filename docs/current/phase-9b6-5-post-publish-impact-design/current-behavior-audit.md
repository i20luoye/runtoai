# Current Behavior Audit

本文档审计 Phase 9B6 发布动作的真实行为，基于 main 分支代码（commit `a17d8de`）。

---

## 1. 发布 API 的真实行为

### 入口

`POST /api/admin/tools/:id/publish`（`admin-tools.controller.ts:64-75`）

- `@Roles('super_admin')` — 仅 super_admin 可调用。
- `@HttpCode(200)` — 成功返回 200。
- 请求体：`PublishToolDto { confirm: boolean, reviewNotes?: string }`。

### publishAdminTool 流程（`tools.service.ts:221-304`）

1. **角色校验**：`admin.role !== 'super_admin'` → `ForbiddenException`。
2. **二次确认**：`dto.confirm !== true` → `BadRequestException`。
3. **查询 Tool**：`findUnique` + `toolInclude`，不存在 → `NotFoundException`。
4. **状态校验**：`tool.status !== ToolStatus.draft` → `ConflictException`。
5. **重新运行 publish QC**：`this.toolsPublishQcService.getPublishQcReport(id)`。
6. **Blocker 阻断**：`publishQcReport.blockerCount > 0` → `BadRequestException`。
7. **Warning 需 reviewNotes**：`publishQcReport.warningCount > 0 && !reviewNotes` → `BadRequestException`。
8. **事务写入**（`$transaction`）：
   - `tx.tool.update` → `status: ToolStatus.published`, `publishedAt: new Date()`。
   - `tx.adminLog.create` → `action: 'publish_tool'`, `entityType: 'tool'`, `entityId: id`, `metadata` 含 oldStatus/newStatus/publishedAt/blockerCount/warningCount/reviewNotes。
9. **搜索索引同步**：`await this.syncSearchIndex(updatedTool)`（事务外）。
10. **返回**：`PublishToolResponseDto { toolId, oldStatus, newStatus, publishedAt }`。

### 关键结论

- `Tool.status = published` ✓
- `publishedAt` 写入 ✓
- `AdminLog(action=publish_tool)` 写入 ✓
- publish QC gate ✓
- warning reviewNotes gate ✓
- search sync 已调用 ✓
- 普通 create/update 绕行已封堵 ✓

---

## 2. publish QC 行为

### 入口

`ToolsPublishQcService.getPublishQcReport(toolId)`（`tools-publish-qc.service.ts`）

### 返回结构

```
{
  toolId, status, canPublish,
  blockerCount, warningCount, passCount,
  blockers: PublishQcItemDto[],
  warnings: PublishQcItemDto[],
  passed: PublishQcItemDto[],
}
```

### QC 检查项

| 类别 | 检查 key | 严重度 |
|------|----------|--------|
| 状态 | `status.not_draft` / `status.draft` | blocker / pass |
| 工具名称 | `name.missing` / `name.present` | blocker / pass |
| slug | `slug.missing` / `slug.conflict` / `slug.unique` | blocker / pass |
| 官网 | `website.missing` / `website.present` | blocker / pass |
| 一句话简介 | `tagline.missing` / `tagline.length` / `tagline.present` | blocker / warning / pass |
| 定价 | `pricing.invalid` / `pricing.valid` | blocker / pass |
| 分类 | `categories.missing` / `categories.present` | blocker / pass |
| 标签 | `tags.missing` / `tags.present` | warning / pass |
| ToolContent | `content.missing` / `content.present` | blocker / pass |
| 主体介绍 | `content.overview_missing` / `content.overview_present` | blocker / pass |
| features | `content.features_empty` | warning |
| useCases | `content.use_cases_empty` | warning |
| pros | `content.pros_empty` | warning |
| cons | `content.cons_empty` | warning |
| 定价摘要 | `content.pricing_summary_short` / `content.pricing_summary_present` | warning / pass |
| FAQ | `faqs.empty` / `faq.invalid` / `faqs.valid` | warning / blocker / pass |
| SEO | `seo.missing` / `seo.title_length` / `seo.description_length` / `seo.present` | blocker / warning / pass |
| AI Draft 来源 | `ai_draft.blocked_source` / `ai_draft.review_notes_missing` / `ai_draft.risk_flags_unhandled` / `ai_draft.uncertain_fields_unhandled` / `ai_draft.reviewed` | blocker / warning / pass |

### blocker vs warning 判定原则

- **Blocker**：必填字段缺失、slug 冲突、状态非 draft、pricingType 非法、无分类、无 ToolContent、overview 缺失、FAQ 结构不完整、SeoMeta 缺失、AI Draft 来源处于 rejected/blocked_risk。
- **Warning**：可选内容为空、无标签、无 FAQ、SEO 长度不达标、AI Draft 来源缺少审核备注。
- **Pass**：对应检查通过。

---

## 3. AdminLog 行为

### 写入时机

发布事务内写入（`tools.service.ts:275-290`）。

### 写入内容

```
{
  adminId: admin.id,
  action: 'publish_tool',
  entityType: 'tool',
  entityId: id,
  metadata: {
    oldStatus: 'draft',
    newStatus: 'published',
    publishedAt: ISO string,
    blockerCount: number,
    warningCount: number,
    reviewNotes: string | null,
  },
}
```

### 可追踪性

- `AdminLog` 有 `@@index([adminId, createdAt])` 和 `@@index([entityType, entityId])`。
- 可按 `entityType='tool'` + `entityId` 查询某 Tool 的所有操作日志。
- 可按 `action='publish_tool'` 查询所有发布动作。
- `adminId` 关联 `Admin` 表（`onDelete: SetNull`）。

---

## 4. SearchSync 行为

### 调用时机

`ToolsService.syncSearchIndex(tool)`（`tools.service.ts:306-320`）在以下三处自动调用：

1. `createAdminTool()` — 创建工具后。
2. `updateAdminTool()` — 更新工具后。
3. `publishAdminTool()` — 发布工具后（事务外）。

### syncTool 逻辑（`search-sync.service.ts`）

- `tool.status === ToolStatus.published` → `upsertTool()` 写入 Typesense 索引。
- `tool.status !== ToolStatus.published` → `removeTool()` 从索引删除。

### 错误处理

- `syncSearchIndex()` 用 try/catch 包裹，失败仅 `logger.warn`，**不阻断发布流程**。
- `removeTool()` 内部也 try/catch，失败仅 warn。
- `upsertTool()` 不捕获错误，但被外层 `syncSearchIndex()` 的 try/catch 保护。

### 查询侧过滤

Typesense 搜索有三重 published 过滤：
1. `buildFilter()` 始终附加 `status:=published`。
2. Prisma 回查时过滤 `status: ToolStatus.published`。
3. `importTools()` 导入前过滤 `status === published`。

### 管理员入口

`AdminSearchController`（`admin/search`，需 super_admin）提供：
- `GET /admin/search/status` — Typesense 健康与文档数。
- `POST /admin/search/reindex-tools` — 全量重建索引。
- `POST /admin/search/sync-tool/:id` — 同步单个工具。
- `DELETE /admin/search/tools/:id` — 删除单个工具索引。

---

## 5. create/update bypass prevention 行为

### createAdminTool（`tools.service.ts:121-154`）

- `dto.status === ToolStatus.published` → `BadRequestException: Tools cannot be created as published.`
- 不写 `publishedAt`。
- 默认 `status = dto.status ?? ToolStatus.draft`。

### updateAdminTool（`tools.service.ts:156-218`）

- `dto.status === ToolStatus.published` 时：
  - 查询现有 Tool 状态。
  - Tool 不存在 → `NotFoundException`。
  - `existing.status !== ToolStatus.published` → `BadRequestException: Tools cannot be published through the update API.`
  - 已 published Tool 传 `status=published` → 允许（用于内容编辑），不写 `publishedAt`，不写 AdminLog。
- 普通 PATCH 不写 `publishedAt`，不写 `publish_tool` AdminLog。

### 前端 ToolForm

- `editableStatuses` 不含 `published`。
- 已 published Tool 显示只读 "published (已发布，使用发布面板管理)" 选项。
- 普通状态下拉不能选择 `published`。

---

## 6. Sitemap 行为

### 实现位置

Next.js Web 层路由处理器（`apps/web/app/sitemap*.xml/route.ts`），**不在 API 模块中**。

### 生成方式

- 所有 sitemap 路由均为 `force-dynamic`，每次 HTTP 请求重新生成。
- **无缓存、无 ISR、无构建时静态生成。**
- 工具 sitemap 通过 `/tools` API 获取，API 层强制 `status: published` 过滤。
- **不由发布事件触发**，仅在被请求时被动生成。

### 文件列表

| 路由 | 内容 | published 过滤 |
|------|------|----------------|
| `/sitemap.xml` | 索引，列出 4 个子 sitemap | 不适用 |
| `/sitemap-tools.xml` | 所有已发布工具 | 是（API 层） |
| `/sitemap-categories.xml` | 所有分类 | 不适用 |
| `/sitemap-tags.xml` | 所有标签 | 不适用 |
| `/sitemap-geo.xml` | 所有已发布 GEO 页 | 是（API 层） |

---

## 7. llms.txt / llms-full.txt 行为

### 实现位置

Next.js Web 层路由处理器（`apps/web/app/llms*.txt/route.ts`）。

### 生成方式

- `force-dynamic`，每次请求重新生成，无缓存。
- **不由发布事件触发。**

| 路由 | 内容 | published 过滤 |
|------|------|----------------|
| `/llms.txt` | 标题、核心页面、精选分类、精选 GEO 页 | GEO 页是 |
| `/llms-full.txt` | 标题、所有分类、精选标签、已发布 GEO 页、精选工具 | 工具是、GEO 页是 |

---

## 8. 前台可见性行为

### 页面缓存

**全站零缓存**：所有页面（前台 + admin + sitemap + llms）均为 `force-dynamic` + `cache: "no-store"`。无 ISR、无 `generateStaticParams`、无 `revalidate`、无 `unstable_cache`。

### published 过滤

前台公开 API（`ToolsController`）强制 `status: ToolStatus.published`：
- `findPublishedTools()` → `buildPublishedWhere()` 固定 `status: published`。
- `findPublishedToolBySlug()` → `where: { slug, status: published }`，找不到抛 `NotFoundException`。

### 关键结论

- 前台工具列表只读取 published ✓
- 工具详情只展示 published ✓
- 发布后立即可见（无缓存延迟）✓
- 非 published Tool 在前台 404 ✓
