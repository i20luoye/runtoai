Phase 9B2：人工确认后保存为 Tool 草稿

当前 RunToAI 已完成 Phase 9B1，并已合并到 main。

已完成状态：

* Phase 8A：采集工具选型与抓取 POC 已完成；
* Phase 8B：AI 提取 POC 已完成；
* Phase 8C：人工审核成本 POC 已完成；
* Phase 9A：AI Draft Review 设计已完成；
* Phase 9B1：AiExtractionDraft 最小数据承接、手动导入、后台列表/详情、审核状态流转已完成；
* main 分支验证通过：

  * pnpm lint
  * pnpm build
  * pnpm --filter api test
  * pnpm --filter api test:e2e
* 当前尚未进入 Phase 9B2；
* 当前没有创建 Tool 草稿；
* 当前没有 Worker / BullMQ / QueueModule；
* 当前没有自动采集；
* 当前没有自动发布。

现在进入：

# Phase 9B2：人工确认后保存为 Tool 草稿

本阶段目标：

在 Phase 9B1 的 AI Draft 审核队列基础上，实现最小闭环：

```text
AiExtractionDraft
-> 后台人工审核确认
-> 保存为 Tool.status = draft
```

注意：本阶段只允许创建 **Tool 草稿**，不允许发布。

---

## 一、严格边界

本阶段允许做：

1. 在 AI Draft 详情页增加“保存为 Tool 草稿”功能；
2. 后端新增 `approve-as-tool-draft` API；
3. 根据 AI Draft 的结构化字段创建 `Tool.status = draft`；
4. 同步创建必要的 ToolContent / ToolFaq / SeoMeta 草稿数据；
5. 人工确认 category / tag 后再关联；
6. 创建成功后，将 AiExtractionDraft 状态标记为 `approved_as_tool_draft` 或等价状态；
7. 保存 `approvedToolId` / `approvedAt` / `approvedById` 等关联信息；
8. 保证幂等：同一个 AI Draft 不能重复创建多个 Tool；
9. 增加测试和文档；
10. 继续保持人工审核，不自动发布。

本阶段禁止做：

* 不做自动发布；
* 不把 Tool.status 设置为 published；
* 不自动创建分类；
* 不自动创建大量标签；
* 不跳过人工确认 category / tag；
* 不跳过人工确认 pricing；
* 不跳过人工确认 FAQ；
* 不做 Worker；
* 不做 BullMQ；
* 不做 QueueModule；
* 不做自动采集；
* 不调用 AI；
* 不重新抓取网页；
* 不做批量自动导入；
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
git checkout -b feat/phase-9b2-ai-draft-to-tool-draft
```

如果当前不在 main，请先说明当前分支并停止。

---

## 三、先阅读上下文

请先阅读：

```text
docs/current/README.md
docs/current/phase-9a-ai-draft-review-design/*
docs/current/phase-9b1-ai-draft-review-minimal/*
docs/current/data-entry-guidelines.md
docs/current/phase-8c-manual-review-poc/field-quality-summary.md
docs/current/phase-8c-manual-review-poc/phase-8c-conclusion.md
apps/api/prisma/schema.prisma
apps/api/src/modules/ai-drafts/*
apps/api/src/modules/tools/*
apps/api/src/modules/submissions/*
apps/api/src/modules/admin/*
apps/web/app/admin/(protected)/ai-drafts/*
apps/web/app/admin/(protected)/tools/*
packages/types/src/ai-draft.ts
packages/types/src/tool.ts
packages/types/src/category.ts
packages/types/src/tag.ts
```

重点理解：

* Tool / ToolContent / ToolFaq / SeoMeta 的创建方式；
* Tool.status 的枚举或字段约束；
* category / tag 的关联方式；
* 后台工具草稿创建逻辑是否已有可复用 service；
* AiExtractionDraft 当前状态机；
* AdminLog 是否已有可复用方式。

---

## 四、数据库调整

请检查当前 `AiExtractionDraftStatus` 是否已有：

```text
approved_as_tool_draft
```

如果没有，请新增状态。

同时建议给 `AiExtractionDraft` 增加最小关联字段：

```prisma
approvedToolId String?
approvedById String?
approvedAt DateTime?
```

如果当前项目 Tool 主键不是 String，请按现有 schema 调整。

注意：

* 只新增必要字段；
* 不要修改 Tool 主结构；
* 不要新增 Worker 相关表；
* 不要新增 crawl task 相关表；
* 不要新增正式采集系统表。

---

## 五、后端 API

新增 API：

```text
POST /admin/ai-drafts/:id/approve-as-tool-draft
```

前端实际路径按现有全局前缀应为：

```text
POST /api/admin/ai-drafts/:id/approve-as-tool-draft
```

### 权限

只允许：

```text
admin
super_admin
```

如果当前角色体系不同，请遵循现有最接近的高级后台权限。

### 请求体建议

```ts
{
  categoryId?: string
  tagIds?: string[]

  confirmedPricingType?: "free" | "freemium" | "paid" | "unknown"
  confirmedFaqIds?: string[]

  reviewNotes?: string
}
```

可根据现有 Tool 创建接口调整。

### 关键规则

1. 必须确认 `AiExtractionDraft.status` 不是 rejected / duplicate / blocked_risk；
2. 如果已存在 `approvedToolId`，再次调用必须返回已有 Tool 或 409，不能重复创建；
3. `Tool.status` 必须是 draft；
4. 不允许创建 published；
5. `categoryId` 必须来自现有 Category；
6. `tagIds` 必须来自现有 Tag；
7. 如果未传 `categoryId`，允许创建 Tool draft 但必须标记为待补分类，或直接返回 400。请根据现有 Tool 是否强制 category 决定；
8. 不允许 AI 自动创建新 Category；
9. 不允许 AI 自动批量创建新 Tag；
10. pricing 必须使用人工确认值；
11. FAQ 默认不自动全量写入，除非请求体明确确认；
12. 创建过程必须使用 transaction；
13. 成功后更新 AiExtractionDraft：

    * status = approved_as_tool_draft
    * approvedToolId = tool.id
    * approvedById = current admin id
    * approvedAt = now
14. 写入 AdminLog，如果项目已有；
15. 返回创建的 Tool draft 摘要。

---

## 六、字段映射规则

从 `aiResult` 到 Tool 草稿的映射必须遵循 Phase 9A / 8C 结论。

### 可以自动进入草稿的字段

```text
name
slug
website
shortDescription
whatIs
features
useCases
seoTitle
seoDescription
```

### 只能作为建议或需要人工确认的字段

```text
pricingType
pricingSummary
categorySuggestions
tagSuggestions
faqs
pros
cons
```

### 本阶段建议

* `pricingType` 使用请求体中的 `confirmedPricingType`；
* 如果未确认，默认 `unknown`；
* `pricingSummary` 可写入内部备注或草稿内容，但前台发布前必须人工复核；
* `faqs` 默认不写入，除非请求体明确传入确认的 FAQ；
* `categorySuggestions` 不直接落库，只用于 UI 提示；
* `tagSuggestions` 不直接落库，只用于 UI 提示；
* `pros / cons` 可以进入草稿，但前台发布前仍需人工校对；
* `riskFlags / uncertainFields` 写入审核备注，不进入前台公开内容。

---

## 七、后台详情页 UI

更新：

```text
apps/web/app/admin/(protected)/ai-drafts/[id]/page.tsx
```

新增最小“保存为 Tool 草稿”区域。

### UI 必须包含

1. 当前 AI Draft 状态；
2. Tool 草稿预览；
3. category 选择器，必须从现有分类中选择；
4. tag 多选，必须从现有标签中选择；
5. pricingType 人工确认选择；
6. FAQ 确认区：

   * 默认全部不勾选；
   * 可勾选确认写入草稿；
   * 可全部跳过；
7. riskFlags / uncertainFields 警告；
8. 保存为 Tool 草稿按钮。

### 按钮规则

按钮仅在以下条件满足时可用：

* 状态不是 rejected / duplicate / blocked_risk；
* 没有 approvedToolId；
* 当前用户有 admin / super_admin 权限；
* 必填字段满足现有 Tool 草稿要求；
* pricingType 已人工确认或明确选择 unknown。

成功后：

* 显示 created Tool draft id；
* 显示跳转到后台工具详情 / 编辑页的链接；
* 禁止再次点击创建。

---

## 八、后端测试要求

至少覆盖：

1. 成功从 AiExtractionDraft 创建 Tool draft；
2. 创建后的 Tool.status = draft；
3. 创建后 AiExtractionDraft.status = approved_as_tool_draft；
4. 重复 approve 不会创建第二个 Tool；
5. rejected / duplicate / blocked_risk 不能 approve；
6. 非 admin 不能 approve；
7. 不传 confirmedPricingType 时默认为 unknown 或返回校验错误；
8. categoryId 不存在时返回 400；
9. tagIds 不存在时返回 400；
10. 不会创建 Category；
11. 不会创建 Tag；
12. 不会创建 published Tool；
13. 不会写入 prompt / raw response / raw input。

如果 e2e 成本过高，优先覆盖 service 层 transaction 和状态机，再补一个最小 e2e。

---

## 九、前端测试 / 验证要求

至少人工验证：

1. `/admin/ai-drafts` 列表页仍可打开；
2. `/admin/ai-drafts/[id]` 详情页可打开；
3. 详情页可看到 Tool 草稿预览；
4. category 选择器使用现有分类；
5. tag 多选使用现有标签；
6. pricingType 必须人工选择；
7. FAQ 默认不自动写入；
8. 保存成功后 Tool 是 draft；
9. 不能重复保存。

如项目已有前端测试体系，可补最小测试；没有则记录人工验证。

---

## 十、手动验证流程

如果本地数据库已有 5 条 AiExtractionDraft，可以直接用。
如果没有，请运行：

```bash
pnpm --filter api ai-drafts:import-poc -- --apply
```

然后：

1. 登录后台；
2. 打开 `/admin/ai-drafts`；
3. 进入一条 draft 详情；
4. 选择已有 Category；
5. 选择少量已有 Tag；
6. pricingType 选择 `unknown` 或人工确认值；
7. FAQ 默认不选；
8. 点击保存为 Tool 草稿；
9. 验证 Tool 创建成功且 status=draft；
10. 验证 AiExtractionDraft 更新为 approved_as_tool_draft；
11. 再次点击或调用 API 不会创建第二个 Tool。

---

## 十一、文档更新

新增：

```text
docs/current/phase-9b2-ai-draft-to-tool-draft/
  README.md
  implementation-notes.md
  manual-approval-guide.md
  test-report.md
```

### README.md

说明本阶段范围：

* AI Draft 人工确认后保存为 Tool 草稿；
* 不自动发布；
* 不做 Worker / BullMQ；
* 不自动采集。

### implementation-notes.md

说明：

* migration；
* API；
* 字段映射；
* 幂等规则；
* 风险字段处理；
* 为什么不自动发布。

### manual-approval-guide.md

说明后台如何操作：

```text
/admin/ai-drafts -> 详情 -> 选择分类/标签/pricing -> 保存为 Tool 草稿
```

### test-report.md

记录验证命令和人工验证结果。

同时更新：

```text
docs/current/README.md
```

写入：

```text
Phase 9B2 正在进行中：实现 AI Draft 人工确认后保存为 Tool 草稿。该阶段只创建 Tool.status=draft，不自动发布、不做 Worker/BullMQ、不自动采集。
```

完成后如果通过，改为：

```text
Phase 9B2 已完成：实现 AI Draft 人工确认后保存为 Tool 草稿，包含字段映射、分类/标签人工确认、pricing 人工确认、FAQ 默认不自动写入、幂等保护和后台操作入口。该阶段不自动发布、不做 Worker/BullMQ、不自动采集。
```

---

## 十二、验证命令

完成后运行：

```bash
pnpm --filter api prisma generate
pnpm --filter api prisma migrate dev
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api ai-drafts:import-poc -- --dry-run
```

如果本地数据库可用，请额外完成一次人工 approve 验证。

---

## 十三、Git / PR 要求

完成后：

1. 确认当前分支是 `feat/phase-9b2-ai-draft-to-tool-draft`；
2. 确认 git status clean；
3. commit；
4. push；
5. 创建 Draft PR；
6. 不要合并到 main。

commit message 建议：

```text
feat: add phase 9b2 ai draft to tool draft approval
```

PR 标题建议：

```text
[Phase 9B2] Add AI draft to Tool draft approval
```

---

## 十四、完成后输出

完成后请输出：

1. 当前分支；
2. 修改文件列表；
3. 新增 migration 文件名；
4. 新增 / 修改 API；
5. 后台页面修改；
6. 字段映射摘要；
7. category / tag 人工确认实现；
8. pricing 人工确认实现；
9. FAQ 默认不自动写入是否实现；
10. 幂等保护实现；
11. 手动 approve 验证结果；
12. 创建的 Tool 是否为 draft；
13. 是否确认没有创建 published Tool；
14. 是否确认没有自动创建 Category / Tag；
15. 是否确认没有 Worker / BullMQ / 自动采集；
16. 测试覆盖摘要；
17. 验证命令和结果；
18. 文档路径；
19. Draft PR 链接；
20. 是否有遗留问题。

再次强调：

* 只创建 Tool 草稿；
* 不自动发布；
* 不做 Worker；
* 不做 BullMQ；
* 不做自动采集；
* 不调用 AI；
* 不重新抓取网页；
* pricing / FAQ / category / tag 必须人工确认。
