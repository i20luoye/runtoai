Phase 9B6：最小人工发布 API 实现

当前 RunToAI 已完成 Phase 9B5，并已合并到 main。

已完成状态：

* Phase 9B1：AiExtractionDraft 最小数据承接与后台审核队列已完成；
* Phase 9B2：AI Draft 人工确认后保存为 `Tool.status=draft` 已完成；
* Phase 9B3：Tool 草稿发布前 QC 与人工发布防线设计已完成；
* Phase 9B4：Tool 草稿发布前只读 QC 检查已完成；
* Phase 9B5：最小人工 Tool 发布动作设计已完成；
* main 分支验证通过：

  * `pnpm lint`
  * `pnpm build`
  * `pnpm --filter api test`
  * `pnpm --filter api test:e2e`
* 当前已有只读 QC API：

  * `GET /api/admin/tools/:id/publish-qc`
* 当前尚未开发发布 API；
* 当前没有自动发布；
* 当前没有 Worker / BullMQ / QueueModule；
* 当前没有自动采集；
* 当前没有 AI 调用；
* 当前没有重新抓取网页。

现在进入：

# Phase 9B6：最小人工发布 API 实现

本阶段目标：

实现最小、人工、可审计的 Tool 草稿发布动作。

只允许实现：

```text id="4xcwra"
Tool.status=draft
-> super_admin 人工二次确认
-> 服务端重新运行 publish QC
-> blockerCount = 0
-> Tool.status=published
-> publishedAt=now
-> AdminLog
```

本阶段不做自动发布，不做批量发布。

---

## 一、严格边界

本阶段允许做：

1. 新增最小发布 API：

   * `POST /api/admin/tools/:id/publish`
2. 只允许 `super_admin` 调用；
3. 发布前服务端必须重新运行 Phase 9B4 的 publish QC；
4. `blockerCount > 0` 必须阻断；
5. `Tool.status` 必须从 `draft` 改为 `published`；
6. 写入 `publishedAt = now`；
7. 写入 `AdminLog`；
8. 后台 Tool 编辑页增加最小“人工发布”区域；
9. 发布按钮只在满足条件时显示或启用；
10. 有 warnings 时必须要求填写 `reviewNotes`；
11. 增加单元测试、e2e 测试和文档。

本阶段禁止做：

* 不做自动发布；
* 不做批量发布；
* 不做定时发布；
* 不做 `ready_to_publish` 状态；
* 不新增数据库表；
* 不写 migration，除非现有 schema 明确缺少发布所需字段；如果缺字段请先停止说明；
* 不修改 ToolStatus enum，除非现有 enum 没有 `published`；如果没有请先停止说明；
* 不创建 Tool；
* 不创建 Tool 草稿；
* 不修改 ToolContent；
* 不修改 ToolFaq；
* 不修改 SeoMeta；
* 不自动创建 Category；
* 不自动创建 Tag；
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

请从 main 创建新分支：

```bash id="0xiv2k"
git checkout main
git pull origin main
git checkout -b feat/phase-9b6-manual-tool-publish
```

如果当前不在 main，请先说明并停止。

---

## 三、先阅读上下文

请先阅读：

```text id="vi2sju"
docs/current/README.md
docs/current/phase-9b5-manual-tool-publish-design/*
docs/current/phase-9b4-tool-publish-qc-readonly/*
docs/current/phase-9b3-tool-draft-publish-qc-design/*
docs/current/phase-9b2-ai-draft-to-tool-draft/*
docs/current/data-entry-guidelines.md

apps/api/prisma/schema.prisma
apps/api/src/modules/tools/*
apps/api/src/modules/admin/*
apps/web/app/admin/(protected)/tools/*
apps/web/lib/api/*
packages/types/src/tool.ts
```

重点确认：

1. ToolStatus 是否已有 `draft` / `published`；
2. Tool 是否已有 `publishedAt`；
3. AdminLog 当前写入方式；
4. Phase 9B4 的 `ToolsPublishQcService` 如何调用；
5. 后台 Tool 编辑页的当前结构；
6. 当前角色体系中 `super_admin` 如何判断。

如果发现 schema 中没有 `published` 或没有 `publishedAt`，先停止并说明，不要自行大改 schema。

---

## 四、后端 API

新增：

```text id="kptdtd"
POST /admin/tools/:id/publish
```

实际路径：

```text id="1eo2mo"
POST /api/admin/tools/:id/publish
```

权限：

```text id="o0u8ca"
super_admin only
```

请求体：

```ts id="0m8uf5"
{
  confirm: true;
  reviewNotes?: string;
}
```

响应：

```ts id="pz4elp"
{
  toolId: string;
  oldStatus: "draft";
  newStatus: "published";
  publishedAt: string;
}
```

### 后端规则

必须按顺序校验：

1. Tool 存在；
2. 当前用户是 `super_admin`；
3. `confirm === true`；
4. Tool.status 必须是 `draft`；
5. 服务端重新运行 `getPublishQcReport(toolId)`；
6. 如果 `blockerCount > 0`，返回 400，不发布；
7. 如果 `warningCount > 0` 且 `reviewNotes` 为空，返回 400，不发布；
8. 通过后在 transaction 中：

   * `Tool.status = published`
   * `Tool.publishedAt = now`
   * 写入 AdminLog
9. 返回发布结果；
10. 不允许批量发布；
11. 不修改 ToolContent / ToolFaq / SeoMeta；
12. 不创建任何新 Category / Tag。

---

## 五、AdminLog 要求

如果项目已有 AdminLog，请复用现有结构。

至少记录：

```text id="5w6uxf"
action: publish_tool
entityType: tool
entityId: tool.id
adminId: current user id
metadata:
  oldStatus
  newStatus
  publishedAt
  blockerCount
  warningCount
  reviewNotes
```

如果当前 AdminLog 字段名不同，请按现有 schema 调整。

如果没有 AdminLog，请先停止说明，不要自行新增表。

---

## 六、前端 UI

在后台 Tool 编辑页增加最小“人工发布”区域。

要求：

1. 复用 Phase 9B4 的 QC 面板；
2. 如果 Tool.status 不是 draft，显示“当前状态不可发布”；
3. 如果 blockerCount > 0，显示“存在阻断项，不能发布”；
4. 如果 warningCount > 0，要求填写发布备注；
5. 发布按钮只对 `super_admin` 显示或启用；
6. 发布前必须二次确认；
7. 二次确认文案必须明确：

   ```text id="8xm85p"
   发布后该工具将在前台可见。请确认价格、分类、标签、FAQ、SEO 均已人工审核。
   ```
8. 成功后显示 published 状态；
9. 不显示批量发布；
10. 不调用任何自动发布逻辑。

如果前端当前拿不到用户角色，请后端权限兜底必须严格；前端可只做保守展示。

---

## 七、测试要求

### 单元测试至少覆盖

1. 成功发布 draft Tool；
2. 成功后 Tool.status = published；
3. 成功后 publishedAt 不为空；
4. 成功后写 AdminLog；
5. 非 draft Tool 不能发布；
6. confirm 缺失或 false 不能发布；
7. QC blockerCount > 0 不能发布；
8. warningCount > 0 且无 reviewNotes 不能发布；
9. warningCount > 0 且有 reviewNotes 可以发布；
10. 非 super_admin 不能发布；
11. 不修改 ToolContent / ToolFaq / SeoMeta；
12. 不创建 Category / Tag；
13. 不支持批量发布；
14. 不调用外部网络 / AI / crawler。

### e2e 至少覆盖

1. 未登录访问返回 401；
2. editor / admin 访问返回 403；
3. super_admin 可发布符合条件的 draft Tool；
4. 有 blocker 的 draft Tool 返回 400；
5. 发布成功后再次发布返回 400 / 409；
6. 调用发布后 Tool.status 变为 published；
7. AdminLog 存在。

---

## 八、真实本地验证

如果本地数据库可用，请创建或使用一个安全的本地 draft Tool 做验证。

必须确认：

1. 发布前 status=draft；
2. publish QC blockerCount=0；
3. 用 super_admin 调用 publish；
4. 发布后 status=published；
5. publishedAt 不为空；
6. AdminLog 写入；
7. 再次 publish 失败；
8. 没有自动创建 Category / Tag；
9. 没有改 ToolContent / ToolFaq / SeoMeta；
10. 没有 Worker / BullMQ / 自动采集 / AI 调用。

注意：这只是本地验证数据，不要提交数据库数据。

---

## 九、文档更新

新增：

```text id="tj64m9"
docs/current/phase-9b6-manual-tool-publish/
```

新增文档：

```text id="h4hcnx"
README.md
implementation-notes.md
manual-publish-guide.md
test-report.md
```

同时更新：

```text id="58fpgn"
docs/current/README.md
```

完成前写：

```text id="yw3phj"
Phase 9B6 正在进行中：实现最小人工 Tool 发布 API。该阶段仅允许 super_admin 在 publish QC 无 blocker、二次确认后将 Tool.status 从 draft 改为 published，并写入 AdminLog；不做自动发布、不做批量发布、不做 Worker/BullMQ、不自动采集。
```

完成后如果通过，写：

```text id="1bzw8x"
Phase 9B6 已完成：实现最小人工 Tool 发布 API，要求 super_admin、publish QC 无 blocker、二次确认、warning 需备注，并写入 AdminLog。该阶段不做自动发布、不做批量发布、不做 Worker/BullMQ、不自动采集。
```

---

## 十、验证命令

完成后运行：

```bash id="b1xkzb"
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

Windows 环境可使用：

```bash id="5k4l5s"
pnpm.cmd lint
pnpm.cmd build
pnpm.cmd --filter api test
pnpm.cmd --filter api test:e2e
```

---

## 十一、Git / PR 要求

完成后：

1. 当前分支应为：

```text id="hde15h"
feat/phase-9b6-manual-tool-publish
```

2. `git status` clean；
3. commit；
4. push；
5. 创建 Draft PR；
6. 不要合并到 main。

commit message 建议：

```text id="8z1c67"
feat: add manual tool publish api
```

PR 标题建议：

```text id="gpeth9"
[Phase 9B6] Add manual Tool publish API
```

---

## 十二、完成后输出

完成后请输出：

1. 当前分支；
2. 修改文件列表；
3. 新增 / 修改 API；
4. 新增 / 修改 service；
5. 前端页面修改；
6. 发布 gate 实现摘要；
7. 权限实现摘要；
8. AdminLog 实现摘要；
9. 是否确认只允许 super_admin；
10. 是否确认 publish QC blockerCount > 0 会阻断；
11. 是否确认 warningCount > 0 需要 reviewNotes；
12. 是否确认成功后 Tool.status = published；
13. 是否确认 publishedAt 写入；
14. 是否确认没有自动发布 / 批量发布；
15. 是否确认没有 Worker / BullMQ / 自动采集；
16. 是否确认没有调用 AI / crawler；
17. 测试覆盖摘要；
18. 真实本地 publish 验证结果；
19. 验证命令和结果；
20. 文档路径；
21. Draft PR 链接；
22. 是否有遗留问题。

再次强调：

* 本阶段会真正实现发布，所以必须最小、人工、可审计；
* 只允许 super_admin；
* 必须依赖 publish QC；
* blocker 必须阻断；
* 有 warning 必须填写 reviewNotes；
* 不自动发布；
* 不批量发布；
* 不做 Worker / BullMQ；
* 不自动采集；
* 不调用 AI；
* 不重新抓取网页。
