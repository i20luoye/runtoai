# Phase 9B2: AI Draft 人工确认后保存为 Tool 草稿

## 目标

在 AI Draft 详情页中，后台管理员人工确认分类、标签、pricing、FAQ 后，将 `AiExtractionDraft` 转换为 `Tool.status = draft` 的工具草稿。

本阶段只创建 Tool 草稿，不发布。

## 严格边界

- 只创建 `Tool.status = draft`，不创建 `published`
- 不自动创建 Category / Tag，必须使用现有记录
- pricing 必须人工确认，未确认时使用 `unknown`
- FAQ 默认不写入，只有人工勾选确认的 FAQ 才写入
- 不做 Worker / BullMQ / QueueModule / 自动采集 / AI 调用 / 网页抓取
- 不做支付 / 普通用户登录注册
- 不提交 prompt 原文 / raw AI response / raw input text / 第三方官网长篇正文

## 数据库变更

### `AiExtractionDraftStatus` 枚举

新增 `approved_as_tool_draft` 状态。

### `AiExtractionDraft` 模型

新增字段：

```prisma
approvedToolId String?
approvedById   String?
approvedAt     DateTime?
```

Migration: `20260618152732_add_approved_fields_to_ai_drafts`

## 后端 API

### 新增接口

```text
POST /api/admin/ai-drafts/:id/approve-as-tool-draft
```

权限：`admin` / `super_admin`

请求体（`ApproveAiDraftDto`）：

```ts
{
  categoryId?: string;
  tagIds?: string[];
  confirmedPricingType?: "free" | "freemium" | "paid" | "unknown";
  confirmedFaqIds?: string[];
  reviewNotes?: string;
}
```

响应（`ApproveAiDraftResponseDto`）：

```ts
{
  toolId: string;
  name: string;
  slug: string;
}
```

### 关键规则

1. AI Draft 状态不得是 `rejected` / `duplicate` / `blocked_risk`
2. 如果已有 `approvedToolId`，再次调用抛出 `ConflictException`（幂等保护）
3. 创建的 Tool 必须是 `status = draft`
4. `categoryId` 必须来自现有 Category，不存在返回 400
5. `tagIds` 必须来自现有 Tag，不存在返回 400
6. 不允许自动创建 Category / Tag
7. `pricingType` 使用 `confirmedPricingType`，未提供时默认 `unknown`
8. FAQ 默认不写入，只有 `confirmedFaqIds` 指定的 FAQ 才写入
9. 创建过程使用 `prisma.$transaction`
10. 成功后更新 AiExtractionDraft 的 `status` / `approvedToolId` / `approvedById` / `approvedAt`
11. 写入 AdminLog（`action: ai_draft.approve_as_tool_draft`）

## 字段映射规则

| Tool 字段 | 来源 |
|-----------|------|
| `name` | `aiResult.name` |
| `slug` | `aiResult.slug` |
| `tagline` | `aiResult.shortDescription` |
| `description` | `aiResult.whatIs` |
| `websiteUrl` | `aiResult.website` 或 `draft.sourceUrl` |
| `pricingType` | `confirmedPricingType`（默认 `unknown`） |
| `status` | 固定 `draft` |

| ToolContent 字段 | 来源 |
|------------------|------|
| `overview` | `aiResult.whatIs` |
| `features` | `aiResult.features` |
| `useCases` | `aiResult.useCases` |
| `pros` | `aiResult.pros` |
| `cons` | `aiResult.cons` |
| `pricingSummary` | `aiResult.pricingSummary` |

| SeoMeta 字段 | 来源 |
|--------------|------|
| `title` | `aiResult.seoTitle` |
| `description` | `aiResult.seoDescription` |

| ToolFaq 字段 | 来源 |
|--------------|------|
| `question` / `answer` | `aiResult.faqs` 中被 `confirmedFaqIds` 选中的条目 |

`categorySuggestions` / `tagSuggestions` / `riskFlags` / `uncertainFields` 不直接落库到 Tool 公开内容。

## 前端 UI

### AI Draft 详情页

路径：`/admin/ai-drafts/[id]`

新增"人工确认并保存为 Tool 草稿"区域，包含：

1. 主分类选择器（下拉，来自现有分类）
2. 标签多选器（复选框，来自现有标签）
3. 定价模式确认（下拉：unknown / free / freemium / paid）
4. FAQ 勾选列表（默认全部不勾选）
5. riskFlags / uncertainFields 警告展示
6. "确认并保存为 Tool 草稿"按钮

按钮启用条件：

- 当前 AI Draft 不是 `rejected` / `duplicate` / `blocked_risk`
- 没有 `approvedToolId`
- 已选择 `categoryId`

成功后：

- 显示创建的 Tool draft id 和名称
- 提供跳转到后台工具编辑页的链接
- 禁止再次创建

## 文档列表

- `README.md`：本文件，阶段总览
- `implementation-notes.md`：实现细节
- `manual-approval-guide.md`：人工审核操作指南
- `test-report.md`：测试覆盖报告
