# Phase 9B8A Technical Implementation Notes

本阶段根据 [TUNTOAIPhase 9B8A.md](file:///f:/codex/AI%E5%AF%BC%E8%88%AA%E5%B9%B3%E5%8F%B0/runtoai/docs/TUNTOAIPhase%209B8A.md) 完成了最小化的 "Published Tool Edit Review" 标记功能，避免引入复杂的历史版本库或自动下架风险。

## 1. 数据库模型扩展 (Schema & Migration)

在 `apps/api/prisma/schema.prisma` 的 `Tool` 模型中追加了 3 个轻量字段以追踪待复核状态：

```prisma
reviewRequired           Boolean   @default(false)
lastEditedAfterPublishAt DateTime?
lastReviewedAt           DateTime?
```

- 字段迁移方案基于 **方案 B**，对物理数据库进行了安全更新。
- 存量数据已由迁移文件 `20260619165131_add_published_edit_review_fields` 统一回填默认值：`reviewRequired` 回填为 `false`，两处时间戳为 `null`。

## 2. 后端核心逻辑实现

### 2.1 PATCH 已发布工具自动打标
- **更新 API**: `PATCH /api/admin/tools/:id`
- **变动检测与打标**:
  当检测到目标工具的当前状态为 `published` 时，在应用普通更新字段的同时：
  - 对比 `UpdateToolDto` 传入的内容与 `Tool` 原存量数据（包含嵌套的 `content`、`faqs`、`seoMeta`、`categoryIds` 和 `tagIds`），以识别出是否存在真实的实质性编辑行为（避开无变化的空提交或冗余 PATCH）。
  - 若存在字段变动，则在同一事务中强制将 `reviewRequired` 设为 `true`，且 `lastEditedAfterPublishAt` 设为 `now()`。
  - 在同一事务中，创建 `AdminLog`，其中 `action = edit_tool_published`。其 metadata 记录当前更新的字段集合 `changedFields`，以及 `lastEditedAfterPublishAt` 等审核元数据。
- **Search Sync**:
  搜索更新仍然采用既有同步路径。在事务外调用 `SearchSyncService.syncToolStrict()` 完成 Typesense 数据热同步。若同步成功/失败，将搜索同步状态（`synced` / `failed`）异步持久化回先前创建的该条 `AdminLog` metadata 中，不因搜索同步故障回滚数据库更改。

### 2.2 新增 Manual Review API
- **接口路径**: `POST /api/admin/tools/:id/mark-reviewed`
- **输入参数**:
  - `confirm: true` (二次确认标志，必传且必须为 true)
  - `reviewNotes: string` (复核备注，必传且去空后非空)
- **安全与权限约束**:
  - 只有 `admin` / `super_admin` 角色有权访问。`editor` 角色调用该接口时将返回 `403 Forbidden`。
- **状态约束**:
  - 目标工具必须存在且 `status === 'published'`，否则报错。
- **事务内更新**:
  - 设置 `reviewRequired = false` 且 `lastReviewedAt = now()`。
  - 写入 `AdminLog` (`action = review_tool_edit`)。metadata 至少保存：`toolId`, `reviewNotes`, `previousReviewRequired: true`, `lastReviewedAt`, `reviewedById`。

### 2.3 生命周期字段演进
- **Publish 阶段**: 当工具从 `draft` 发布到 `published` 时，事务内将 `reviewRequired` 设为 `false`，`lastReviewedAt` 设为发布时刻 `publishedAt`，`lastEditedAfterPublishAt` 设为 `null`。
- **Unpublish 阶段**: 当工具从 `published` 下架（即归档为 `archived`）时，事务内自动将 `reviewRequired` 设为 `false`。

### 2.4 Publish QC 兼容
为了让编辑页上的只读 QC 面板可以对已发布工具进行日常常规检查：
- 修改了 `ToolsPublishQcService` 中对状态的检查：当 `tool.status === 'published'` 时，不再返回 `status.not_draft` 拦截器（即 blocker），而是直接判定通过。
- 该修改仅用于 `getPublishQcReport` 的只读渲染与调用；而专用的 `publish` 接口内部依然具有极其严格的状态准入逻辑（即仅能发布 draft 态工具），两相结合，在保证日常只读 QC 面板正常渲染的同时，严防了已发布工具被二次/重复发布漏洞。

## 3. 前端交互设计

在工具的编辑页面 ([page.tsx](file:///f:/codex/AI%E5%AF%BC%E8%88%AA%E5%B9%B3%E5%8F%B0/runtoai/apps/web/app/admin/(protected)/tools/%5Bid%5D/edit/page.tsx)) 中集成了新增的前端组件 `ManualReviewPanel`：

- **黄色预警横幅**: 当检测到当前工具是已发布态 (`status === 'published'`) 且需要复核 (`reviewRequired === true`) 时，在页面顶部醒目渲染质量控制警示：
  > ⚠️ 该已发布工具有发布后编辑，尚未人工复核。
- **高权限确认面板**:
  - 如果登录用户的角色是 `admin` 或 `super_admin`，会提供人工复核备注输入区域（必填）和 "确认已复核" 提交按钮。
  - 输入复核原因并确认提交时，系统会跳出二次确认框，通过后调用 `POST /api/admin/tools/:id/mark-reviewed`。
  - 复核请求成功后，系统在页面上显示反馈信息并调用 `router.refresh()`，实时重置组件展现，警告条自动消失。
  - 如果登录用户是 `editor`，则面板会以只读方式渲染，警告显示：“🔒 您目前以 Editor 角色登录，无人工复核确认权限。请联系主管（Admin 或 Super Admin）进行交叉审核。”，且输入框和提交按钮均被隐藏或屏蔽。
