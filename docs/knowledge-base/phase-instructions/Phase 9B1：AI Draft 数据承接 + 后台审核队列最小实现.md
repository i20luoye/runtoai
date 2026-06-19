Phase 9B1：AI Draft 数据承接 + 后台审核队列最小实现

当前 RunToAI 已完成 Phase 9A，并已合并到 main。

已完成状态：

* Phase 8A：采集工具选型与抓取 POC 已完成；
* Phase 8B：AI 提取 POC 已完成；
* Phase 8C：人工审核成本 POC 已完成；
* Phase 9A：AI 提取结果草稿化与人工审核队列设计已完成；
* Phase 9A 推荐新增独立 `AiExtractionDraft`，不建议用 `ToolSubmission` 作为 AI 草稿主承接表；
* Phase 9A 明确：pricing / FAQ / category / tag 必须人工确认，不自动发布；
* main 分支验证通过：

  * pnpm lint
  * pnpm build
  * pnpm --filter api test
  * pnpm --filter api test:e2e
* 当前尚未进入 Phase 9B，没有 migration、没有新表、没有后台审核页、没有写入 Tool、没有 Worker/BullMQ、没有自动采集、没有自动发布。

现在进入：

# Phase 9B1：AI Draft 数据承接 + 后台审核队列最小实现

本阶段目标：

实现最小可用的 AI Draft Review 队列，让 Phase 8B 的 AI parsed JSON 可以被手动导入为 `AiExtractionDraft`，并在后台最小页面中查看、开始审核、标记重写、标记拒绝、标记重复。

注意：本阶段只实现“AI Draft 承接和审核队列”，**不创建 Tool 草稿**。
“批准为 Tool 草稿”留到 Phase 9B2。

---

## 一、严格边界

本阶段允许做：

1. 新增最小 `AiExtractionDraft` Prisma model；
2. 新增必要 enum；
3. 新增 migration；
4. 新增 AI Draft 后端模块；
5. 新增手动导入 Phase 8B parsed JSON 的脚本；
6. 新增后台 `/admin/ai-drafts` 列表页；
7. 新增后台 `/admin/ai-drafts/[id]` 详情页；
8. 支持状态流转：

   * pending_review
   * in_review
   * needs_rewrite
   * rejected
   * duplicate
   * blocked_risk
9. 支持审核备注；
10. 支持查看 AI 结构化结果、riskFlags、uncertainFields、confidenceScore、manualEditLevel；
11. 支持最小权限控制；
12. 支持审计日志，如果项目已有 AdminLog；
13. 支持测试和文档更新。

本阶段禁止做：

* 不创建 Tool；
* 不创建 Tool 草稿；
* 不写入 ToolContent；
* 不写入 ToolFaq；
* 不写入 SeoMeta；
* 不做 approve-as-tool-draft；
* 不做自动发布；
* 不做 Worker；
* 不做 BullMQ；
* 不做 QueueModule；
* 不做正式采集系统；
* 不做自动采集；
* 不调用 AI；
* 不重新抓取网页；
* 不做支付；
* 不做普通用户登录注册；
* 不大范围重构；
* 不提交 API Key；
* 不提交 `.env`；
* 不提交 prompt 原文；
* 不提交 raw AI response；
* 不提交 raw input text；
* 不提交第三方官网长篇正文。

---

## 二、创建分支

不要在 main 上直接开发。

```bash
git checkout main
git pull origin main
git checkout -b feat/phase-9b1-ai-draft-review-minimal
```

如果当前不在 main，请先说明当前分支并停止。

---

## 三、先阅读上下文

请先阅读：

```text
docs/current/README.md
docs/current/phase-9a-ai-draft-review-design/README.md
docs/current/phase-9a-ai-draft-review-design/data-flow.md
docs/current/phase-9a-ai-draft-review-design/data-model-options.md
docs/current/phase-9a-ai-draft-review-design/field-mapping-spec.md
docs/current/phase-9a-ai-draft-review-design/review-state-machine.md
docs/current/phase-9a-ai-draft-review-design/admin-ui-spec.md
docs/current/phase-9a-ai-draft-review-design/api-design.md
docs/current/phase-9a-ai-draft-review-design/permission-audit-spec.md
docs/current/phase-9a-ai-draft-review-design/risk-control-spec.md
docs/current/phase-9a-ai-draft-review-design/phase-9a-conclusion.md
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.json
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/parsed/
docs/current/phase-8c-manual-review-poc/review-worksheet.json
apps/api/prisma/schema.prisma
apps/api/src/modules/tools/*
apps/api/src/modules/submissions/*
apps/api/src/modules/admin/*
apps/web/app/admin/*
packages/types/src/tool.ts
packages/types/src/category.ts
packages/types/src/tag.ts
```

重点理解：

* 现有 Admin 权限结构；
* 现有 Tool / ToolContent / ToolFaq / SeoMeta 模型；
* 现有后台页面组织方式；
* Phase 9A 设计结论；
* Phase 8B Round 3 parsed JSON 结构；
* Phase 8C 人工审核结论。

---

## 四、数据库设计

请新增最小 `AiExtractionDraft`。

建议 enum：

```prisma
enum AiExtractionDraftStatus {
  pending_review
  in_review
  needs_rewrite
  rejected
  duplicate
  blocked_risk
}
```

注意：本阶段不需要 `approved_as_tool_draft`，因为 Phase 9B1 不创建 Tool 草稿。
如果你认为需要预留，也可以设计但不要使用。

建议 model：

```prisma
model AiExtractionDraft {
  id String @id @default(cuid())

  sourceType String @default("phase_8b_poc")
  sourceName String?
  sourceUrl String?

  aiProvider String?
  aiModel String?
  promptVersion String?

  aiConfidenceScore Int?
  aiManualEditLevel String?
  humanManualEditLevel String?
  draftReadiness String?

  status AiExtractionDraftStatus @default(pending_review)

  aiResult Json
  fieldReviews Json?
  riskFlags Json?
  uncertainFields Json?
  lowInfoMode Boolean @default(false)
  lowInfoReasons Json?

  reviewNotes String?
  reviewedById String?
  reviewedAt DateTime?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([status])
  @@index([sourceUrl])
  @@index([createdAt])
}
```

请根据当前 schema 风格微调命名、大小写、map 规则和 relation。
如果项目已有 AdminUser relation 且容易接入，可以关联；如果接入复杂，本阶段先用 `reviewedById String?`，不要大改 Admin 体系。

不要新增 Tool 相关写入字段。
不要写 Tool 草稿转换逻辑。

---

## 五、后端模块

建议新增：

```text
apps/api/src/modules/ai-drafts/
  ai-drafts.module.ts
  ai-drafts.controller.ts
  ai-drafts.service.ts
  dto/
    list-ai-drafts.dto.ts
    update-ai-draft.dto.ts
    transition-ai-draft.dto.ts
```

API 路径使用 admin 前缀，按现有项目习惯实现。建议：

```text
GET /admin/ai-drafts
GET /admin/ai-drafts/:id
PATCH /admin/ai-drafts/:id
POST /admin/ai-drafts/:id/start-review
POST /admin/ai-drafts/:id/needs-rewrite
POST /admin/ai-drafts/:id/reject
POST /admin/ai-drafts/:id/mark-duplicate
POST /admin/ai-drafts/:id/block-risk
```

如果全局 API 前缀是 `/api`，前端实际调用应为：

```text
/api/admin/ai-drafts
```

### API 要求

`GET /admin/ai-drafts` 支持：

* status 筛选；
* keyword 搜索；
* 分页；
* 按 createdAt 倒序。

列表返回字段：

```text
id
sourceName
sourceUrl
status
aiConfidenceScore
aiManualEditLevel
draftReadiness
riskFlags
uncertainFields
createdAt
updatedAt
reviewedAt
```

`GET /admin/ai-drafts/:id` 返回完整结构化结果，但不要返回任何 prompt 原文或 raw input。

`PATCH /admin/ai-drafts/:id` 仅允许更新：

* humanManualEditLevel；
* draftReadiness；
* fieldReviews；
* reviewNotes。

状态流转 API 只允许合法流转。

---

## 六、状态流转规则

请实现最小状态机：

```text
pending_review -> in_review
pending_review -> rejected
pending_review -> duplicate
pending_review -> blocked_risk

in_review -> needs_rewrite
in_review -> rejected
in_review -> duplicate
in_review -> blocked_risk
in_review -> pending_review

needs_rewrite -> in_review
needs_rewrite -> rejected

blocked_risk -> rejected
duplicate -> rejected
```

不允许：

```text
rejected -> in_review
duplicate -> in_review
blocked_risk -> pending_review
```

除非 super_admin 特殊覆盖。
如果当前权限体系不方便实现 super_admin 覆盖，本阶段先禁止。

所有非法状态流转必须返回 400。

---

## 七、手动导入脚本

新增脚本，用于把 Phase 8B Round 3 parsed JSON 导入为 AiExtractionDraft。

建议：

```text
apps/api/src/scripts/ai-drafts/import-phase-8b-poc.ts
```

package script：

```json
{
  "ai-drafts:import-poc": "tsx src/scripts/ai-drafts/import-phase-8b-poc.ts"
}
```

支持：

```bash
pnpm --filter api ai-drafts:import-poc -- --dry-run
pnpm --filter api ai-drafts:import-poc -- --apply
```

输入来源：

```text
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/parsed/
docs/current/phase-8c-manual-review-poc/review-worksheet.json
```

导入要求：

1. dry-run 默认，不写数据库；
2. `--apply` 才写数据库；
3. 通过 `sourceUrl` 或 `sourceName` 做幂等，重复导入不创建重复记录；
4. 导入时状态默认为 `pending_review`；
5. 不导入 prompt 原文；
6. 不导入 raw response；
7. 不导入 raw input text；
8. 不导入第三方正文；
9. 打印导入数量、跳过数量、重复数量。

---

## 八、后台页面

新增最小后台页面，不做复杂 UI。

建议：

```text
apps/web/app/admin/ai-drafts/page.tsx
apps/web/app/admin/ai-drafts/[id]/page.tsx
```

根据当前项目路由结构微调。

### 列表页

显示：

* 工具名；
* 来源 URL；
* status；
* confidenceScore；
* manualEditLevel；
* draftReadiness；
* riskFlags；
* createdAt；
* 操作：查看详情。

支持：

* status filter；
* keyword search；
* pagination，如果现有后台列表有通用模式就复用。

### 详情页

显示：

* 基础信息；
* AI 结构化结果；
* confidenceScore；
* uncertainFields；
* riskFlags；
* fieldReviews；
* reviewNotes；
* 状态；
* 状态流转按钮：

  * 开始审核；
  * 需要重写；
  * 拒绝；
  * 标记重复；
  * 阻断风险；
  * 返回待审核，如果当前 in_review。

注意：

* 本阶段不要实现“保存为 Tool 草稿”按钮；
* 如果设计上想预留按钮，必须 disabled，并写明 Phase 9B2；
* 不要创建 Tool。

---

## 九、权限与审计

请按现有后台权限体系接入。

要求：

* 只有后台管理员可访问；
* editor/admin/super_admin 可查看；
* admin/super_admin 可执行状态流转；
* 如果当前角色体系不同，请遵循现有最接近的后台权限模式；
* 状态变更尽量写 AdminLog，如果当前 AdminLog 容易复用；
* 如果 AdminLog 接入成本较高，本阶段可以在 reviewNotes 或服务日志中记录，但必须在文档里说明 Phase 9B2 前要补审计。

---

## 十、测试要求

请补充测试。

至少覆盖：

1. 状态流转合法：

   * pending_review -> in_review
   * in_review -> needs_rewrite
   * in_review -> rejected
2. 状态流转非法：

   * rejected -> in_review 返回 400
   * duplicate -> in_review 返回 400
3. 导入脚本解析：

   * dry-run 不写数据库；
   * 重复 sourceName / sourceUrl 不重复创建；
4. API 权限：

   * 未登录不能访问；
   * 非 admin 不能访问，如果项目测试体系支持。
5. 列表分页：

   * 返回结构包含 status / confidence / sourceName。

如果 e2e 架构不方便覆盖全部，请优先覆盖 service 层状态流转和 controller 基本接口，不要大改测试体系。

---

## 十一、文档更新

新增：

```text
docs/current/phase-9b1-ai-draft-review-minimal/
  README.md
  implementation-notes.md
  manual-import-guide.md
  test-report.md
```

### README.md

说明本阶段实现范围、边界、不是完整 Phase 9。

### implementation-notes.md

说明：

* 新增 model；
* API；
* 后台页面；
* 状态机；
* 为什么不创建 Tool 草稿；
* 为什么不做 Worker/BullMQ。

### manual-import-guide.md

说明如何运行：

```bash
pnpm --filter api ai-drafts:import-poc -- --dry-run
pnpm --filter api ai-drafts:import-poc -- --apply
```

并说明不要导入 prompt/raw/第三方正文。

### test-report.md

记录验证命令结果。

同时更新：

```text
docs/current/README.md
```

写入：

```text
Phase 9B1 正在进行中：实现 AI Draft 数据承接与后台审核队列最小闭环。该阶段仅支持手动导入 Phase 8B parsed JSON、后台查看与状态流转，不创建 Tool 草稿、不自动发布、不做 Worker/BullMQ。
```

完成后如果通过，改为：

```text
Phase 9B1 已完成：实现 AiExtractionDraft 最小数据承接、Phase 8B parsed JSON 手动导入、后台 AI Draft 列表/详情和审核状态流转。该阶段不创建 Tool 草稿、不自动发布、不做 Worker/BullMQ。
```

---

## 十二、验证命令

完成后运行：

```bash
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api ai-drafts:import-poc -- --dry-run
```

如果本地数据库环境可用，可以额外运行：

```bash
pnpm --filter api prisma migrate dev
pnpm --filter api ai-drafts:import-poc -- --apply
```

但不要把本地数据库数据提交。

---

## 十三、Git / PR 要求

完成后：

1. 确认当前分支是 `feat/phase-9b1-ai-draft-review-minimal`；
2. 确认 git status clean；
3. commit；
4. push；
5. 创建 Draft PR；
6. 不要合并到 main。

commit message 建议：

```text
feat: add phase 9b1 ai draft review minimal implementation
```

PR 标题建议：

```text
[Phase 9B1] Add AI draft review minimal implementation
```

---

## 十四、完成后输出

完成后请输出：

1. 当前分支；
2. 修改文件列表；
3. 新增 Prisma model / enum 摘要；
4. migration 文件名；
5. 后端 API 列表；
6. 后台页面路径；
7. 手动导入脚本路径；
8. dry-run 导入结果；
9. 如果运行了 apply，输出导入数量；
10. 状态机实现摘要；
11. 权限控制摘要；
12. 测试覆盖摘要；
13. 文档路径；
14. 验证命令和结果；
15. Draft PR 链接；
16. 是否确认没有 API Key / raw text / prompt / 第三方正文；
17. 是否仍未创建 Tool 草稿；
18. 是否仍未进入 Worker / BullMQ / 自动采集；
19. 遗留问题。

再次强调：

* Phase 9B1 不创建 Tool；
* 不自动发布；
* 不做 Worker；
* 不做 BullMQ；
* 不做正式采集系统；
* 不调用 AI；
* 不重新抓取网页；
* 不提交敏感信息和第三方正文。
