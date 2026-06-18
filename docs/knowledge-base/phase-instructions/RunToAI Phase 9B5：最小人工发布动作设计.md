Phase 9B5：最小人工发布动作设计

当前 RunToAI 已完成 Phase 9B4，并已合并到 main。

已完成状态：

* Phase 9B1：AiExtractionDraft 最小数据承接与后台审核队列已完成；
* Phase 9B2：AI Draft 人工确认后保存为 `Tool.status=draft` 已完成；
* Phase 9B3：Tool 草稿发布前 QC 与人工发布防线设计已完成；
* Phase 9B4：Tool 草稿发布前只读 QC 检查已完成；
* main 分支验证通过：

  * `pnpm lint`
  * `pnpm build`
  * `pnpm --filter api test`
  * `pnpm --filter api test:e2e`
* 当前只有只读 QC API：

  * `GET /api/admin/tools/:id/publish-qc`
* 当前没有发布 API；
* 当前没有自动发布；
* 当前没有 Worker / BullMQ / QueueModule；
* 当前没有自动采集；
* 当前没有 AI 调用；
* 当前没有重新抓取网页。

现在进入：

# Phase 9B5：最小人工发布动作设计

本阶段目标：

设计一个最小、人工、可审计的 Tool 草稿发布动作，为后续实现做准备。

注意：本阶段只做设计文档，不写代码。

---

## 一、严格边界

本阶段允许做：

1. 设计 Tool 草稿如何从 `draft` 人工发布为 `published`；
2. 设计发布前必须依赖 Phase 9B4 的 publish QC；
3. 设计哪些 blocker 必须阻断发布；
4. 设计 admin / super_admin 权限边界；
5. 设计 AdminLog 审计内容；
6. 设计发布 API 草案；
7. 设计发布后的前台可见性规则；
8. 设计误发布后的回滚 / 下架策略；
9. 更新文档。

本阶段禁止做：

* 不开发发布 API；
* 不实现 `POST /publish`；
* 不实现 `mark-ready-to-publish`；
* 不把任何 Tool.status 改为 `published`；
* 不新增数据库表；
* 不写 migration；
* 不修改 ToolStatus enum；
* 不写入 Tool；
* 不写入 ToolContent；
* 不写入 ToolFaq；
* 不写入 SeoMeta；
* 不创建 AdminLog；
* 不自动发布；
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

## 二、创建分支

请从 main 创建文档分支：

```bash
git checkout main
git pull origin main
git checkout -b docs/phase-9b5-manual-tool-publish-design
```

如果当前不在 main，请先说明并停止。

---

## 三、先阅读上下文

请先阅读：

```text
docs/current/README.md
docs/current/phase-9b3-tool-draft-publish-qc-design/*
docs/current/phase-9b4-tool-publish-qc-readonly/*
docs/current/phase-9b2-ai-draft-to-tool-draft/*
docs/current/data-entry-guidelines.md

apps/api/prisma/schema.prisma
apps/api/src/modules/tools/*
apps/api/src/modules/admin/*
apps/web/app/admin/(protected)/tools/*
packages/types/src/tool.ts
```

重点理解：

* 现有 Tool.status 枚举；
* 现有后台工具编辑页；
* Phase 9B4 的只读 QC report 结构；
* 现有 AdminLog 设计；
* 当前是否已有 published / draft 状态逻辑；
* 不要写实现代码。

---

## 四、新增设计文档目录

新增：

```text
docs/current/phase-9b5-manual-tool-publish-design/
```

新增文档：

```text
README.md
manual-publish-flow.md
publish-gate-rules.md
api-design.md
permission-audit-spec.md
rollback-unpublish-design.md
frontend-ui-design.md
phase-9b5-conclusion.md
```

---

## 五、设计重点

### 1. 最小人工发布流程

设计流程：

```text
Tool.status=draft
-> admin 打开 Tool 编辑页
-> 查看 publish QC report
-> blockerCount 必须为 0
-> admin 点击“提交发布确认”或 super_admin 点击“发布”
-> 二次确认弹窗
-> Tool.status=published
-> publishedAt=now
-> AdminLog 写入发布动作
```

注意：这只是设计，不实现。

### 2. 发布 gate 规则

设计哪些情况必须阻断发布：

* Tool.status 不是 draft；
* publish QC report 中 blockerCount > 0；
* name / slug / website 缺失；
* category 未确认；
* pricingType 未确认；
* ToolContent 缺失；
* SeoMeta 缺失；
* FAQ 存在但未审核；
* riskFlags / uncertainFields 未处理；
* duplicate 风险未排除；
* 当前用户权限不足；
* 二次确认未完成。

### 3. 权限规则

设计：

* editor：可编辑 Tool 草稿，可查看 QC，不可发布；
* admin：可提交发布请求或发布低风险草稿，具体按设计选择；
* super_admin：可最终发布，可覆盖部分 warning，但不能覆盖 blocker；
* 所有发布动作必须记录 AdminLog；
* 如果设计 admin 可直接发布，必须明确限制：blocker=0 且二次确认完成。

### 4. API 草案

只设计，不实现。

建议 API 草案：

```text
POST /api/admin/tools/:id/publish
```

请求体示例：

```ts
{
  confirm: true;
  reviewNotes?: string;
}
```

响应示例：

```ts
{
  toolId: string;
  oldStatus: "draft";
  newStatus: "published";
  publishedAt: string;
}
```

必须设计：

* 调用发布前先运行 publish QC；
* blockerCount > 0 时返回 400；
* 非 draft 状态返回 400 / 409；
* 权限不足返回 403；
* 成功后写 AdminLog；
* 不允许批量发布；
* 不允许自动发布。

### 5. 前端 UI 设计

设计后台工具编辑页的发布区域：

* 显示 QC 面板；
* 如果 blockerCount > 0，显示“不可发布”；
* 如果 blockerCount = 0，但 warningCount > 0，显示 warnings，需要人工确认；
* 发布按钮只对 admin / super_admin 显示；
* 发布前必须二次确认；
* 二次确认文案明确：

  * “发布后该工具将在前台可见”
  * “请确认价格、分类、标签、FAQ、SEO 均已人工审核”
* 发布成功后显示状态变更；
* 不设计自动发布按钮；
* 不设计批量发布按钮。

### 6. 回滚 / 下架设计

只设计，不实现。

考虑：

```text
published -> draft
published -> archived
published -> hidden
```

如果当前 ToolStatus 已有 archived / hidden，则基于现有状态设计；如果没有，不要建议立刻新增 migration，只作为后续选项。

必须说明：

* 误发布后如何处理；
* 是否保留 publishedAt；
* 是否记录 AdminLog；
* 是否影响 SEO / sitemap；
* 是否需要重新提交索引。

---

## 六、README 更新

更新：

```text
docs/current/README.md
```

完成前写：

```text
Phase 9B5 正在进行中：设计最小人工 Tool 发布动作，明确 publish gate、权限、审计、二次确认和回滚策略。该阶段仅做设计，不开发发布 API、不改变 Tool.status、不自动发布。
```

设计完成后写：

```text
Phase 9B5 已完成设计：明确 Tool 草稿在 publish QC 无 blocker 后，需经人工二次确认与权限校验才可发布；所有发布动作必须审计。该阶段仅做设计，未开发发布 API，未改变 Tool.status，未自动发布。
```

不要写成已经实现发布功能。
不要写成已经支持自动发布。
不要写成已经进入 Worker / BullMQ / 自动采集。

---

## 七、验证命令

本阶段主要是文档，但仍运行：

```bash
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

如果 Windows 环境需要：

```bash
pnpm.cmd lint
pnpm.cmd build
pnpm.cmd --filter api test
pnpm.cmd --filter api test:e2e
```

---

## 八、Git / PR 要求

完成后：

1. 当前分支应为：

```text
docs/phase-9b5-manual-tool-publish-design
```

2. `git status` clean；
3. commit；
4. push；
5. 创建 Draft PR；
6. 不要合并到 main。

commit message 建议：

```text
docs: add phase 9b5 manual tool publish design
```

PR 标题建议：

```text
[Phase 9B5] Add manual Tool publish design
```

---

## 九、完成后输出

完成后请输出：

1. 当前分支；
2. 修改文件列表；
3. 新增设计文档路径；
4. 最小人工发布流程摘要；
5. publish gate 规则摘要；
6. 权限与审计摘要；
7. API 草案摘要；
8. 前端 UI 设计摘要；
9. 回滚 / 下架设计摘要；
10. 是否确认只做设计；
11. 是否确认没有开发发布 API；
12. 是否确认没有改变 Tool.status；
13. 是否确认没有自动发布；
14. 是否确认没有 Worker / BullMQ / 自动采集；
15. 验证命令和结果；
16. Draft PR 链接；
17. 是否有遗留问题。

再次强调：

* 本阶段只做设计；
* 不实现发布；
* 不改变 Tool.status；
* 不自动发布；
* 不做 Worker / BullMQ；
* 不自动采集；
* 不调用 AI；
* 不重新抓取网页。
