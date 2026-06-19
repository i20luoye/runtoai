当前 RunToAI 已完成 Phase 8C，并已合并到 main。

已完成状态：

* Phase 8A：采集工具选型与抓取 POC 已完成；
* Phase 8B：AI 提取 POC 已完成；
* Phase 8C：人工审核成本 POC 已完成；
* 结论：AI 提取结果可作为 Tool 草稿来源，但不得自动发布；
* pricing / FAQ / category / tag 必须人工审核；
* 基于 5 个样本的 POC 估算，AI 提取可能明显降低人工整理时间，但该结论仍需更多样本和真实运营流程验证；
* main 分支验证通过：

  * pnpm lint
  * pnpm build
  * pnpm --filter api test
  * pnpm --filter api test:e2e
* 当前尚未进入 Phase 9，没有 Worker、BullMQ、QueueModule、正式采集系统、数据库新表、后台审核页面、Tool 草稿写入或自动发布。

现在进入：

# Phase 9A：AI 提取结果草稿化与人工审核队列设计

本阶段目标：

把 Phase 8A / 8B / 8C 的 POC 结果转成正式系统设计，明确 AI 提取结果以后如何进入“待审核草稿”，运营人员如何审核，字段如何映射，哪些字段必须人工确认，以及后续实现顺序。

注意：本阶段优先做设计文档和接口/数据流方案，不直接开发完整系统。

---

## 一、严格边界

本阶段允许做：

1. 设计 AI 提取结果到 Tool 草稿的承接流程；
2. 设计人工审核队列的数据状态流；
3. 设计字段映射规则；
4. 设计分类 / 标签人工确认规则；
5. 设计审核后台页面结构；
6. 设计 API 草案；
7. 设计安全、权限、日志、回滚、幂等规则；
8. 判断是否复用现有 ToolSubmission，还是未来新增 AI extraction draft 表；
9. 输出 Phase 9A 设计文档；
10. 给出后续 Phase 9B 最小实现建议。

本阶段禁止做：

* 不写数据库 migration；
* 不新增正式数据库表；
* 不开发 Worker；
* 不开发 BullMQ；
* 不开发 QueueModule；
* 不开发正式采集系统；
* 不开发后台审核页面；
* 不写入 Tool；
* 不创建 Tool 草稿；
* 不自动发布；
* 不做 AI 真实调用；
* 不重新采集网页；
* 不改现有投稿流程逻辑；
* 不做支付；
* 不做普通用户登录注册；
* 不大范围重构；
* 不提交 API Key；
* 不提交 prompt 原文；
* 不提交 raw AI response；
* 不提交第三方官网长篇正文。

---

## 二、创建分支

不要在 main 上直接开发。

```bash
git checkout main
git pull origin main
git checkout -b docs/phase-9a-ai-draft-review-design
```

如果当前不在 main，请先说明当前分支并停止。

---

## 三、先阅读上下文

请先阅读：

```text
docs/current/README.md
docs/current/data-entry-guidelines.md
docs/current/phase-8c-manual-review-poc/README.md
docs/current/phase-8c-manual-review-poc/review-worksheet.md
docs/current/phase-8c-manual-review-poc/review-worksheet.json
docs/current/phase-8c-manual-review-poc/field-quality-summary.md
docs/current/phase-8c-manual-review-poc/phase-8c-conclusion.md
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.md
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.json
apps/api/prisma/schema.prisma
apps/api/src/modules/tools/*
apps/api/src/modules/submissions/*
apps/api/src/modules/admin/*
packages/types/src/tool.ts
packages/types/src/category.ts
packages/types/src/tag.ts
```

重点理解：

* 现有 Tool / ToolContent / ToolFaq / SeoMeta 模型；
* 现有 ToolSubmission 投稿流程；
* 后台工具管理流程；
* Phase 8C 结论里哪些字段可作为草稿；
* 哪些字段必须人工确认；
* 哪些字段不能自动发布。

---

## 四、核心设计问题

请重点回答以下问题。

### 1. AI 提取结果应该复用 ToolSubmission，还是新增 AI Draft？

请比较两种方案：

#### 方案 A：复用 ToolSubmission

优点可能包括：

* 少建表；
* 投稿审核和 AI 草稿审核可走同一队列；
* 后台审核 UI 可复用；
* 更快落地。

风险可能包括：

* 用户投稿和 AI 提取来源混在一起；
* AI 提取字段更多，ToolSubmission 字段可能不够；
* 审核状态和风险字段可能不够细；
* 后续统计 AI 提取质量不方便。

#### 方案 B：新增 AiExtractionDraft / AiReviewItem

优点可能包括：

* AI 来源清晰；
* 可记录模型、promptVersion、confidenceScore、riskFlags、fieldReview；
* 适合后续 Worker / BullMQ；
* 审核质量统计更清晰。

风险可能包括：

* 表更多；
* 后台更复杂；
* 需要设计转换到 ToolSubmission 或 Tool 的流程。

请给出推荐方案。

如果建议先复用 ToolSubmission，也要说明未来什么时候拆成独立表。

如果建议新增表，也只做设计，不要写 migration。

---

### 2. AI 草稿审核状态流

请设计状态流，例如：

```text
ai_extracted
pending_review
in_review
needs_rewrite
approved_as_tool_draft
rejected
duplicate
blocked_risk
```

或者你认为更合适的状态。

必须说明：

* 每个状态含义；
* 谁能操作；
* 可以流转到哪些状态；
* 哪些状态不能直接发布；
* 哪些状态必须 super_admin 处理；
* 如何避免重复审核；
* 如何记录审核人和审核时间。

---

### 3. 字段映射规则

请设计 AI 输出字段到现有模型的映射。

至少覆盖：

```text
AI name -> Tool.name
AI slug -> Tool.slug
AI website -> Tool.website
AI shortDescription -> Tool.shortDescription
AI pricingType -> Tool.pricingType
AI whatIs -> ToolContent.whatIs / overview
AI features -> ToolContent.features
AI useCases -> ToolContent.useCases
AI pros -> ToolContent.pros
AI cons -> ToolContent.cons
AI faqs -> ToolFaq
AI seoTitle -> SeoMeta.title
AI seoDescription -> SeoMeta.description
AI categorySuggestions -> Category manual mapping
AI tagSuggestions -> Tag manual mapping
AI uncertainFields -> review notes
AI riskFlags -> review warnings
AI confidenceScore -> review confidence
```

必须明确：

* 哪些字段可自动填入草稿；
* 哪些字段只能作为建议；
* 哪些字段必须人工确认；
* 哪些字段不能自动发布；
* 哪些字段如果缺失会阻断创建 Tool 草稿。

---

### 4. 分类 / 标签人工确认规则

请设计规则：

* AI 只能给 categorySuggestions / tagSuggestions；
* 系统需要匹配现有 Category / Tag；
* 匹配不到时，不自动创建分类 / 标签；
* 后台给运营人员选择：

  * 使用现有分类；
  * 使用现有标签；
  * 新建标签建议；
  * 忽略 AI 建议；
* 主分类必须人工确认；
* 标签最多建议 5-8 个；
* 不允许 AI 自动创建大量标签。

---

### 5. pricing / FAQ 风险规则

Phase 8C 已确认：

* pricingType / pricingSummary 必须人工审核；
* FAQ 不允许自动发布。

请设计规则：

#### pricing

* AI 可以填 `pricingType` 作为建议；
* 如果 AI 为 `unknown`，后台默认保持 unknown；
* 如果 AI 为 free / freemium / paid，必须人工确认；
* pricingSummary 只能作为参考，不直接发布；
* 后台应提示“价格信息可能变化，请人工核验官网”。

#### FAQ

* AI 生成 FAQ 只能作为草稿；
* 默认不自动勾选发布；
* 每条 FAQ 必须人工确认；
* 可一键删除全部 FAQ；
* 如果 FAQ 缺少明确依据，应标记为 needs_review。

---

### 6. 后台审核 UI 设计

请设计后台页面，但不要实现。

建议页面：

```text
/admin/ai-drafts
/admin/ai-drafts/[id]
```

列表页包含：

* 工具名；
* 来源 URL；
* confidenceScore；
* riskFlags；
* manualEditLevel；
* draftReadiness；
* 状态；
* 创建时间；
* 审核人；
* 操作按钮。

详情页包含：

* AI 原始结构化结果；
* 字段映射预览；
* Tool 草稿预览；
* 分类 / 标签选择器；
* pricing 人工确认；
* FAQ 人工确认；
* riskFlags 提示；
* uncertainFields 提示；
* 审核备注；
* 操作按钮：

  * 保存为 Tool 草稿；
  * 标记需要重写；
  * 拒绝；
  * 标记重复；
  * 返回队列。

注意：只做设计，不实现页面。

---

### 7. API 设计草案

请设计 API 草案，但不要实现。

例如：

```text
GET /admin/ai-drafts
GET /admin/ai-drafts/:id
PATCH /admin/ai-drafts/:id
POST /admin/ai-drafts/:id/approve-as-tool-draft
POST /admin/ai-drafts/:id/reject
POST /admin/ai-drafts/:id/mark-duplicate
```

每个 API 说明：

* 用途；
* 权限；
* 请求参数；
* 响应结构；
* 关键校验；
* 是否会写 Tool；
* 是否需要事务；
* 是否需要审计日志。

---

### 8. 权限与审计

请设计：

* 哪些角色可以查看 AI 草稿；
* 哪些角色可以编辑；
* 哪些角色可以批准为 Tool 草稿；
* 是否需要 super_admin；
* 如何记录审核日志；
* 如何记录字段修改；
* 如何记录 reject 原因；
* 如何记录 duplicate 原因；
* 如何避免误发布。

---

### 9. 后续 Phase 9B 最小实现建议

Phase 9A 结束后，不要直接建议完整 Worker / BullMQ。

请给出最小下一步：

```text
Phase 9B：AI Draft Review Minimal Implementation
```

范围可以是：

* 最小表或复用 ToolSubmission；
* 手动导入 Phase 8B parsed JSON；
* 后台最小审核列表；
* 后台最小审核详情；
* 人工确认后保存为 Tool 草稿；
* 不做自动采集；
* 不做队列；
* 不做定时任务；
* 不做自动发布。

---

## 五、输出目录

请新增：

```text
docs/current/phase-9a-ai-draft-review-design/
```

新增文件：

```text
docs/current/phase-9a-ai-draft-review-design/
  README.md
  data-flow.md
  data-model-options.md
  field-mapping-spec.md
  review-state-machine.md
  admin-ui-spec.md
  api-design.md
  permission-audit-spec.md
  risk-control-spec.md
  phase-9a-conclusion.md
```

---

## 六、各文件要求

### README.md

说明本阶段目标、边界、交付件、不是正式开发。

### data-flow.md

描述流程：

```text
crawler result / submitted URL
-> AI extraction
-> AI draft
-> manual review
-> Tool draft
-> final publish
```

并明确哪些步骤本阶段不实现。

### data-model-options.md

比较复用 ToolSubmission vs 新增 AiExtractionDraft / AiReviewItem。

必须给出推荐。

### field-mapping-spec.md

详细字段映射表。

表格：

```text
AI Field | Target Model | Target Field | Auto-fill Level | Human Review Required | Blocking Risk | Notes
```

Auto-fill Level 使用：

```text
auto_draft
suggestion_only
manual_only
do_not_use
```

### review-state-machine.md

状态机设计，包含状态、流转、操作人、阻断条件。

### admin-ui-spec.md

后台审核页面设计说明，不实现。

### api-design.md

API 草案，不实现。

### permission-audit-spec.md

权限和审计日志设计。

### risk-control-spec.md

风险控制：

* 不自动发布；
* pricing 必须人工确认；
* FAQ 必须人工确认；
* category / tag 必须人工确认；
* duplicate 检查；
* low confidence 阻断；
* riskFlags 阻断；
* audit log；
* 回滚方案。

### phase-9a-conclusion.md

明确回答：

1. 是否建议进入 Phase 9B；
2. Phase 9B 应该先做什么；
3. 是否建议直接做完整 Worker / BullMQ；
4. 是否建议自动采集；
5. 是否建议自动发布；
6. 是否需要新增数据库表；
7. 是否可以先复用 ToolSubmission；
8. 哪些字段可自动进入草稿；
9. 哪些字段必须人工确认；
10. 最大风险是什么；
11. 最小可上线闭环是什么。

---

## 七、README 更新

更新：

```text
docs/current/README.md
```

写入：

```text
Phase 9A 正在进行中：基于 Phase 8C 结论，设计 AI 提取结果草稿化与人工审核队列。Phase 9A 仅做设计，不写数据库、不创建 Tool、不开发 Worker/BullMQ、不自动发布。
```

如果完成后，请写：

```text
Phase 9A 已完成设计：明确 AI 提取结果应先进入人工审核草稿队列，pricing / FAQ / category / tag 必须人工确认，不自动发布。建议后续进入 Phase 9B：AI Draft Review Minimal Implementation，而不是直接开发完整 Worker / BullMQ 自动采集系统。
```

---

## 八、验证命令

本阶段主要是文档设计，但完成后仍运行：

```bash
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

---

## 九、Git / PR 要求

完成后：

1. 确认当前分支是 `docs/phase-9a-ai-draft-review-design`；
2. 确认 git status clean；
3. commit；
4. push；
5. 创建 Draft PR；
6. 不要合并到 main。

commit message 建议：

```text
docs: add phase 9a ai draft review design
```

PR 标题建议：

```text
[Phase 9A] Add AI draft review design
```

---

## 十、完成后输出

完成后请输出：

1. 当前分支；
2. 修改文件列表；
3. 各设计文档路径；
4. 推荐复用 ToolSubmission 还是新增 AI Draft 表；
5. 推荐理由；
6. 字段映射策略摘要；
7. 审核状态机摘要；
8. 后台 UI 设计摘要；
9. API 设计摘要；
10. 权限与审计设计摘要；
11. 风险控制摘要；
12. 是否建议进入 Phase 9B；
13. Phase 9B 最小范围；
14. 是否仍不建议 Worker / BullMQ；
15. 是否仍不建议自动发布；
16. 验证命令和结果；
17. Draft PR 链接；
18. 是否有遗留问题。

再次强调：

* 不写数据库；
* 不新增 migration；
* 不创建 Tool；
* 不自动发布；
* 不开发后台页面；
* 不做 Worker；
* 不做 BullMQ；
* 不做正式采集系统；
* 只做 Phase 9A 设计。
