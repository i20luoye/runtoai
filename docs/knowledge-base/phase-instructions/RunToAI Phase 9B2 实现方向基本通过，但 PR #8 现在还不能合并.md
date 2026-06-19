Phase 9B2 实现方向基本通过，但 PR #8 现在还不能合并。原因是：你还没有完成真实的 approve 落库验证。

本阶段的核心目标是：

```text
AiExtractionDraft -> 人工确认 -> Tool.status = draft
```

目前你只运行了：

```bash
pnpm --filter api ai-drafts:import-poc -- --dry-run
```

这只能证明导入脚本 dry-run 可用，不能证明 approve API / 后台按钮真的能创建 Tool 草稿。

请继续在当前分支：

```text
feat/phase-9b2-ai-draft-to-tool-draft
```

和 Draft PR #8 上完成合并前落库验证。不要合并，不要改 Ready，不要进入 Phase 9B3。

---

## 一、保持 PR Draft

PR #8 继续保持 Draft。

不要合并。
不要改 Ready。
不要进入 Phase 9B3。
不要开发发布工作流。
不要做 Worker / BullMQ / 自动采集。

---

## 二、先运行 Prisma 验证

请在本地数据库可用的前提下运行：

```bash
pnpm --filter api prisma generate
pnpm --filter api prisma migrate dev
```

确认：

1. migration `20260618152732_add_approved_fields_to_ai_drafts` 能正常应用；
2. Prisma Client 正常生成；
3. `AiExtractionDraftStatus.approved_as_tool_draft` 可用；
4. `approvedToolId / approvedById / approvedAt` 字段存在；
5. 没有生成无关 migration；
6. 没有破坏现有表结构。

如果本地数据库不可用，请停止并说明，不要假装完成。

---

## 三、真实导入 AI Draft

如果本地数据库还没有 AI Draft，请运行：

```bash
pnpm --filter api ai-drafts:import-poc -- --apply
```

期望至少导入 Phase 8B Round 3 的 5 条样本：

```text
Claude
Cursor
ElevenLabs
Notion AI
Zapier
```

如果已经导入过，请说明当前数据库中已有多少条 `AiExtractionDraft`，并确认不会重复创建。

---

## 四、真实 approve 验证

请选择其中一条 AI Draft，建议用：

```text
Cursor
```

原因：它是 AI 编程工具，分类和标签比较明确，适合验证字段映射。

请通过后台 UI 或 API 完成一次真实 approve：

```text
POST /api/admin/ai-drafts/:id/approve-as-tool-draft
```

请求体必须包含：

```json
{
  "categoryId": "一个真实存在的 Category ID",
  "tagIds": ["一个或多个真实存在的 Tag ID"],
  "confirmedPricingType": "unknown",
  "confirmedFaqIds": [],
  "reviewNotes": "Phase 9B2 local approval verification"
}
```

注意：

* `categoryId` 必须是数据库已有分类；
* `tagIds` 必须是数据库已有标签；
* 不允许自动创建 Category；
* 不允许自动创建 Tag；
* `confirmedFaqIds` 先传空数组，验证 FAQ 默认不写入；
* Tool.status 必须是 `draft`；
* 不能创建 `published`。

---

## 五、验证创建结果

approve 成功后，请验证数据库结果：

### 1. Tool

确认新建 Tool：

* status = draft；
* name / slug / website / shortDescription 等字段正确；
* pricingType = confirmedPricingType 或 unknown；
* 没有 published 状态。

### 2. ToolContent

确认必要内容按当前 schema 写入：

* whatIs / overview；
* features；
* useCases；
* pros / cons，如实现有写入；
* pricingSummary，如实现有写入则仅作为草稿内容，不能表示已人工发布确认。

### 3. ToolFaq

因为本次 `confirmedFaqIds = []`，必须确认：

```text
ToolFaq 创建数量 = 0
```

FAQ 默认不写入必须真实验证。

### 4. SeoMeta

确认 seoTitle / seoDescription 只作为草稿 SEO 内容写入。

### 5. Category / Tag

确认：

* 只关联已有 Category；
* 只关联已有 Tag；
* Category 总数没有增加；
* Tag 总数没有增加；
* 没有自动创建分类或标签。

### 6. AiExtractionDraft

确认该 draft 已更新为：

```text
status = approved_as_tool_draft
approvedToolId = 新 Tool ID
approvedById = 当前管理员 ID
approvedAt != null
```

---

## 六、幂等验证

对同一条 AI Draft 再次调用：

```text
POST /api/admin/ai-drafts/:id/approve-as-tool-draft
```

必须确认：

* 不会创建第二个 Tool；
* 返回 409 Conflict 或等价的幂等保护响应；
* Tool 数量没有增加；
* approvedToolId 不变。

---

## 七、非法状态验证

请选择或构造 rejected / duplicate / blocked_risk 状态的 AI Draft，验证：

```text
rejected -> approve
duplicate -> approve
blocked_risk -> approve
```

必须全部失败。

要求：

* 返回 400 / 409 / 403 中合理的错误；
* 不能创建 Tool；
* 不能写 ToolContent / ToolFaq / SeoMeta。

---

## 八、FAQ 选择写入验证

如果时间允许，请再用另一条 AI Draft 验证：

```json
{
  "confirmedFaqIds": ["0"]
}
```

确认：

* 只写入被确认的 FAQ；
* 未确认 FAQ 不写入；
* 不会默认写入全部 FAQ。

如果当前样本没有 FAQ，可以说明“样本无 FAQ，未覆盖选择写入”，但必须保留为遗留验证项。

---

## 九、后台 UI 人工验证

请启动前后端并人工验证：

```text
/admin/ai-drafts
/admin/ai-drafts/[id]
```

确认：

1. 列表页可打开；
2. 详情页可打开；
3. 能看到 Tool 草稿预览；
4. category 选择器来自现有分类；
5. tag 多选来自现有标签；
6. pricingType 必须人工选择；
7. FAQ 默认不勾选；
8. 保存成功后显示 Tool draft id；
9. 保存成功后按钮禁用；
10. 能跳转到后台 Tool 编辑 / 详情页；
11. 再次点击不会创建第二个 Tool；
12. 页面不显示 prompt 原文、raw AI response、raw input text、第三方长篇正文。

---

## 十、补充测试或测试报告

如果现有自动化测试已经覆盖 service 层 approve 成功，可以保留。

但请补充或确认测试覆盖：

1. approve 成功创建 Tool draft；
2. Tool.status = draft；
3. AiExtractionDraft.status = approved_as_tool_draft；
4. 重复 approve 返回 Conflict；
5. rejected / duplicate / blocked_risk 不能 approve；
6. categoryId 不存在返回 400；
7. tagIds 不存在返回 400；
8. FAQ 默认不写入；
9. 不自动创建 Category；
10. 不自动创建 Tag；
11. 不创建 published Tool。

如果某些只能人工验证，请写入：

```text
docs/current/phase-9b2-ai-draft-to-tool-draft/test-report.md
```

不要说“无遗留问题”，除非真实 approve 和幂等都验证过。

---

## 十一、重新运行全量验证

完成真实 approve 验证后，重新运行：

```bash
pnpm --filter api prisma generate
pnpm --filter api prisma migrate dev
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api ai-drafts:import-poc -- --dry-run
```

确认全部通过。

---

## 十二、安全自检

确认 Git 中没有：

* API Key；
* `.env`；
* prompt 原文；
* raw AI response；
* raw input text；
* 第三方官网长篇正文；
* `.prompt.txt`；
* `.raw.json`；
* `.readable.txt`；
* `.html`；
* 本地数据库数据；
* root 目录临时 `implementation_plan.md`；
* 无关临时文件。

---

## 十三、文档更新

请更新：

```text
docs/current/phase-9b2-ai-draft-to-tool-draft/test-report.md
```

写入真实验证结果：

1. 是否运行了 migrate dev；
2. 是否运行了 import --apply；
3. approve 的 AI Draft 样本；
4. 使用的 category / tag 是否为已有记录；
5. 创建的 Tool ID；
6. Tool.status 是否为 draft；
7. 是否创建 ToolFaq；
8. FAQ 默认不写入是否验证；
9. 重复 approve 是否阻止；
10. rejected / duplicate / blocked_risk 是否阻止；
11. 是否确认没有创建 published Tool；
12. 是否确认没有自动创建 Category / Tag；
13. 后台 UI 是否人工验证通过。

---

## 十四、完成后输出

完成后请输出：

1. 当前分支；
2. PR #8 状态；
3. `prisma generate` 结果；
4. `prisma migrate dev` 结果；
5. `ai-drafts:import-poc -- --apply` 结果；
6. approve 使用的 AI Draft；
7. 使用的 category / tag 是否为已有记录；
8. 创建的 Tool ID；
9. Tool.status 是否为 draft；
10. 是否确认没有创建 published Tool；
11. 是否确认 ToolFaq 默认不写入；
12. 是否确认没有自动创建 Category / Tag；
13. AiExtractionDraft 是否更新为 approved_as_tool_draft；
14. 重复 approve 幂等验证结果；
15. 非法状态 approve 验证结果；
16. 后台 UI 人工验证结果；
17. 测试覆盖摘要；
18. 验证命令和结果；
19. 文档更新路径；
20. git status；
21. 是否建议 PR #8 进入 Ready for review；
22. 是否建议合并 PR #8；
23. 是否仍未进入 Phase 9B3 / Worker / BullMQ / 自动采集。

再次强调：

* 不进入 Phase 9B3；
* 不自动发布；
* 不做 Worker；
* 不做 BullMQ；
* 不做自动采集；
* 不调用 AI；
* 不重新抓取网页；
* 不提交敏感信息和第三方正文。
