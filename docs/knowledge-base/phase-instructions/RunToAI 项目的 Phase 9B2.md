RunToAI 项目的 Phase 9B2

你现在接手 RunToAI 项目的 Phase 9B2。

当前项目状态：

* main 已完成并合并：

  * Phase 8A：采集工具选型与抓取 POC
  * Phase 8B：AI 提取 POC
  * Phase 8C：人工审核成本 POC
  * Phase 9A：AI Draft Review 设计
  * Phase 9B1：AiExtractionDraft 最小数据承接、手动导入、后台列表/详情、审核状态流转
* Phase 9B1 已合并到 main，并验证通过：

  * pnpm lint
  * pnpm build
  * pnpm --filter api test，36 passed
  * pnpm --filter api test:e2e，53 passed
* 当前目标是进入：

# Phase 9B2：人工确认后保存为 Tool 草稿

本阶段目标：

在 AI Draft 详情页中，后台管理员人工确认分类、标签、pricing、FAQ 后，将 `AiExtractionDraft` 转换为 `Tool.status = draft` 的工具草稿。

注意：只创建 Tool 草稿，不发布。

---

## 一、先检查当前工作区

请先执行：

```bash
git status
git branch
```

如果当前已经在：

```text
feat/phase-9b2-ai-draft-to-tool-draft
```

并且只有 Qoder 生成的 `implementation_plan.md`，请把它作为参考，但不要盲目照抄。

如果当前不在该分支，请从 main 创建：

```bash
git checkout main
git pull origin main
git checkout -b feat/phase-9b2-ai-draft-to-tool-draft
```

如果 `implementation_plan.md` 位于项目根目录且只是临时计划文件，不要提交它。可以阅读后删除，或者移动到本地临时目录。

---

## 二、必须先阅读这些文件

请先阅读并理解：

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
apps/web/lib/api/*
packages/types/src/ai-draft.ts
packages/types/src/tool.ts
packages/types/src/category.ts
packages/types/src/tag.ts
```

重点：不要假设字段名。必须以当前 `schema.prisma`、现有 Tool 创建逻辑、现有后台工具管理代码为准。

如果 Qoder 的计划里提到 `Tool.tagline`、`Tool.description`、`websiteUrl` 等字段，但实际 schema 不存在，请不要使用这些字段。必须映射到当前真实字段。

---

## 三、严格边界

本阶段允许做：

1. 给 `AiExtractionDraftStatus` 增加 `approved_as_tool_draft`；
2. 给 `AiExtractionDraft` 增加：

   * `approvedToolId`
   * `approvedById`
   * `approvedAt`
3. 新增 migration；
4. 新增后端 API：

   * `POST /api/admin/ai-drafts/:id/approve-as-tool-draft`
5. 在 transaction 中创建 `Tool.status = draft`；
6. 根据当前 schema 同步创建必要的 ToolContent / ToolFaq / SeoMeta；
7. 只使用人工确认后的 category / tag；
8. pricing 必须人工确认，未确认则使用 `unknown` 或返回校验错误，按当前业务设计选择；
9. FAQ 默认不写入，只有人工勾选确认的 FAQ 才写入；
10. 更新 AI Draft：

    * `status = approved_as_tool_draft`
    * `approvedToolId`
    * `approvedById`
    * `approvedAt`
11. 保证幂等：同一个 AI Draft 不能重复创建多个 Tool；
12. 增加后端测试、e2e 测试；
13. 更新后台详情页 UI；
14. 更新文档。

本阶段禁止做：

* 不创建 published Tool；
* 不自动发布；
* 不自动创建 Category；
* 不自动创建大量 Tag；
* 不跳过人工确认 category / tag；
* 不跳过人工确认 pricing；
* 不默认写入全部 FAQ；
* 不做 Worker；
* 不做 BullMQ；
* 不做 QueueModule；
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

## 四、数据库要求

请检查当前 `AiExtractionDraftStatus` 是否已有：

```text
approved_as_tool_draft
```

如果没有，请新增。

请给 `AiExtractionDraft` 增加最小字段：

```prisma
approvedToolId String?
approvedById String?
approvedAt DateTime?
```

如果当前 Tool 主键类型不是 String，请按实际 schema 调整。

请生成 migration，建议名称：

```bash
pnpm --filter api prisma migrate dev --name add_approved_fields_to_ai_drafts
```

注意：

* 不要修改 Tool 主结构；
* 不要新增 Worker 相关表；
* 不要新增 crawl task 相关表；
* 不要新增自动采集表。

---

## 五、后端 API 要求

新增：

```text
POST /admin/ai-drafts/:id/approve-as-tool-draft
```

前端实际调用路径应是：

```text
POST /api/admin/ai-drafts/:id/approve-as-tool-draft
```

权限：

```text
admin / super_admin
```

请求体建议：

```ts
{
  categoryId?: string
  tagIds?: string[]
  confirmedPricingType?: "free" | "freemium" | "paid" | "unknown"
  confirmedFaqIds?: string[]
  reviewNotes?: string
}
```

如果当前项目已有 DTO 风格，请按现有风格实现。

关键规则：

1. AI Draft 不得是 `rejected / duplicate / blocked_risk`；
2. 如果已有 `approvedToolId`，再次调用必须返回 409 或返回已有 Tool 摘要，不能重复创建；
3. 创建的 Tool 必须是 `status = draft`；
4. 不允许创建 `published`；
5. `categoryId` 必须来自现有 Category；
6. `tagIds` 必须来自现有 Tag；
7. 不允许自动创建 Category；
8. 不允许自动创建 Tag；
9. pricing 必须使用人工确认值；
10. FAQ 默认不写入，只有请求体明确确认的 FAQ 才写入；
11. 创建过程必须使用 transaction；
12. 成功后更新 AiExtractionDraft 的 approved 字段；
13. 如果项目已有 AdminLog，请写入 AdminLog；
14. 返回创建的 Tool 草稿摘要。

---

## 六、字段映射规则

必须按当前 schema 实际字段实现，不要硬套下面字段名。

原则如下：

可自动进入草稿：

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

必须人工确认或仅作为建议：

```text
pricingType
pricingSummary
categorySuggestions
tagSuggestions
faqs
pros
cons
```

具体规则：

* `pricingType` 使用 `confirmedPricingType`；
* 未确认时默认 `unknown` 或返回校验错误，但不能使用 AI 的 pricing 直接发布；
* `pricingSummary` 可以写入草稿内容或内部备注，但发布前必须人工复核；
* `faqs` 默认不写入，只有 `confirmedFaqIds` 指定的 FAQ 才写入；
* `categorySuggestions` 不直接落库；
* `tagSuggestions` 不直接落库；
* category / tag 必须使用现有数据库记录；
* `riskFlags / uncertainFields` 写入审核备注或保留在 AI Draft，不进入前台公开内容。

---

## 七、后台详情页 UI

更新 AI Draft 详情页：

```text
apps/web/app/admin/(protected)/ai-drafts/[id]/page.tsx
apps/web/app/admin/(protected)/ai-drafts/[id]/ai-draft-detail-panel.tsx
```

或按当前实际文件结构调整。

新增“保存为 Tool 草稿”区域。

必须包含：

1. Tool 草稿预览；
2. category 选择器，来自现有分类；
3. tag 多选器，来自现有标签；
4. pricingType 人工确认选择；
5. FAQ 确认区：

   * 默认全部不勾选；
   * 可以勾选确认写入草稿；
   * 可以全部跳过；
6. riskFlags / uncertainFields 警告；
7. 保存为 Tool 草稿按钮。

按钮启用条件：

* 当前 AI Draft 不是 rejected / duplicate / blocked_risk；
* 没有 approvedToolId；
* 当前用户具备 admin / super_admin 权限；
* 满足 Tool 草稿创建所需字段；
* pricingType 已人工确认或明确选择 unknown。

成功后：

* 显示创建的 Tool draft id；
* 显示跳转到后台工具详情 / 编辑页的链接；
* 禁止再次创建。

---

## 八、测试要求

至少覆盖后端：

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

如果 e2e 成本高，优先覆盖 service transaction 和状态机，再补一个最小 e2e。

---

## 九、手动验证流程

如果本地数据库没有 AI Draft，请运行：

```bash
pnpm --filter api ai-drafts:import-poc -- --apply
```

然后：

1. 登录后台；
2. 打开 `/admin/ai-drafts`；
3. 进入一条 AI Draft 详情；
4. 选择已有 Category；
5. 选择少量已有 Tag；
6. pricingType 选择 `unknown` 或人工确认值；
7. FAQ 默认不选；
8. 点击“保存为 Tool 草稿”；
9. 验证 Tool 创建成功且 status=draft；
10. 验证 AiExtractionDraft 更新为 approved_as_tool_draft；
11. 再次点击或调用 API 不会创建第二个 Tool。

---

## 十、文档更新

新增：

```text
docs/current/phase-9b2-ai-draft-to-tool-draft/
  README.md
  implementation-notes.md
  manual-approval-guide.md
  test-report.md
```

同时更新：

```text
docs/current/README.md
```

完成前写：

```text
Phase 9B2 正在进行中：实现 AI Draft 人工确认后保存为 Tool 草稿。该阶段只创建 Tool.status=draft，不自动发布、不做 Worker/BullMQ、不自动采集。
```

完成后如果验证通过，写：

```text
Phase 9B2 已完成：实现 AI Draft 人工确认后保存为 Tool 草稿，包含字段映射、分类/标签人工确认、pricing 人工确认、FAQ 默认不自动写入、幂等保护和后台操作入口。该阶段不自动发布、不做 Worker/BullMQ、不自动采集。
```

---

## 十一、验证命令

完成后必须运行：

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

## 十二、Git / PR 要求

完成后：

1. 当前分支应为：

```text
feat/phase-9b2-ai-draft-to-tool-draft
```

2. 确认：

```bash
git status
```

干净；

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

## 十三、完成后输出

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
* pricing / FAQ / category / tag 必须人工确认；
* 不要提交 root 目录的临时 implementation_plan.md。
