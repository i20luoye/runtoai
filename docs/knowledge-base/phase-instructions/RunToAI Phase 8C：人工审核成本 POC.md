当前 RunToAI 已完成 Phase 8B，并已合并到 main。

已完成状态：

* Phase 8A：采集工具选型与抓取 POC 已完成；
* Phase 8B：AI 提取 POC 已完成；
* Phase 8B 已完成 dry-run、live run、Prompt 校准、评估器校准、AI 输入构建器验证；
* 5 个样本均通过 schema；
* manualEditLevel 达到 medium；
* 未发现明显价格编造、FAQ 编造或国内可用性乱断言；
* Phase 8B 没有写入数据库，没有创建 Tool，没有自动发布；
* main 分支验证通过：

  * pnpm lint
  * pnpm build
  * pnpm --filter api test
  * pnpm --filter api test:e2e
  * pnpm --filter api ai:poc:dry-run -- --limit 3

现在进入：

# Phase 8C：人工审核成本 POC

本阶段目标：

验证 AI 提取结果距离“可人工审核成 Tool 草稿”还有多远，评估人工审核成本、字段可信度、修改量和是否值得进入正式采集 / 审核系统开发。

---

## 一、严格边界

本阶段允许做：

1. 基于 Phase 8B 的 5 个 parsed JSON 做人工审核模拟；
2. 对照 `docs/current/data-entry-guidelines.md` 判断字段质量；
3. 对照现有 Tool / Category / Tag / SEO 数据模型判断映射可行性；
4. 产出人工审核表；
5. 产出字段接受率、修改率、风险项、人工耗时估算；
6. 给出是否进入 Phase 9 的判断建议。

本阶段禁止做：

* 不写数据库；
* 不创建 Tool；
* 不创建 Tool 草稿；
* 不创建 ToolSubmission；
* 不做后台审核页面；
* 不做 Worker；
* 不做 BullMQ；
* 不做 QueueModule；
* 不做正式采集系统；
* 不做自动发布；
* 不做支付；
* 不做普通用户登录注册；
* 不做大范围重构；
* 不进入 Phase 9；
* 不提交 API Key；
* 不提交 prompt 原文；
* 不提交 raw AI response；
* 不提交第三方官网长篇正文。

---

## 二、创建分支

不要在 main 上直接开发。

```bash id="cjps04"
git checkout main
git pull origin main
git checkout -b docs/phase-8c-manual-review-poc
```

如果当前不在 main，请先说明当前分支并停止。

---

## 三、先阅读上下文

请先阅读：

```text id="n11u4v"
docs/current/README.md
docs/current/data-entry-guidelines.md
docs/current/crawler-tool-evaluation.md
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.md
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.json
docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/parsed/
apps/api/prisma/schema.prisma
packages/types/src/tool.ts
packages/types/src/category.ts
packages/types/src/tag.ts
```

重点理解：

* AI 输出字段；
* 当前 Tool / ToolContent / ToolFaq / SeoMeta 可承接字段；
* Category / Tag 目前是否能精确映射；
* 哪些字段必须人工确认；
* 哪些字段不能直接入库。

---

## 四、审核样本

本阶段只审核 Phase 8B Round 3 的 5 个样本：

```text id="x2ly2n"
Claude
Cursor
ElevenLabs
Notion AI
Zapier
```

请不要新增样本，不要重新调用 AI，不要重新抓取网页。

只使用已有 parsed JSON 和 summary。

---

## 五、人工审核维度

请对每个工具逐字段审核。

字段分组如下：

### 1. 基础字段

```text id="nnvtri"
name
slug
website
shortDescription
pricingType
pricingSummary
```

判断：

* 是否准确；
* 是否可直接用于 Tool；
* 是否需要轻微修改；
* 是否需要重写；
* 是否必须人工查官网确认。

### 2. 内容字段

```text id="tzput3"
whatIs
features
useCases
targetUsers
pros
cons
```

判断：

* 是否基于输入内容；
* 是否自然；
* 是否过度营销；
* 是否过度推断；
* 是否适合中文站；
* 是否需要人工重写。

### 3. 分类与标签

```text id="biou8w"
categorySuggestions
tagSuggestions
```

判断：

* 是否能映射到现有分类；
* 是否需要新增分类；
* 是否需要新增标签；
* 是否存在奇怪分类；
* 主分类是否明确；
* 标签是否堆砌。

### 4. FAQ

```text id="t9xcn9"
faqs
```

判断：

* 是否有依据；
* 是否存在幻觉风险；
* 是否适合前台展示；
* 是否建议全部人工审核后再启用。

### 5. SEO / GEO 字段

```text id="4v37vu"
seoTitle
seoDescription
geoSummary
answerSnippet
```

判断：

* 是否自然；
* 是否堆关键词；
* 是否过度承诺；
* 是否可作为草稿；
* 是否需要编辑优化。

### 6. 风险字段

```text id="y4xt20"
uncertainFields
riskFlags
confidenceScore
manualEditLevel
```

判断：

* uncertainFields 是否真实；
* riskFlags 是否合理；
* confidenceScore 是否符合人工观感；
* manualEditLevel 是否准确。

---

## 六、输出文件

请新增目录：

```text id="fl1n5l"
docs/current/phase-8c-manual-review-poc/
```

新增文件：

```text id="tui5ya"
docs/current/phase-8c-manual-review-poc/
  README.md
  review-worksheet.md
  review-worksheet.json
  field-quality-summary.md
  phase-8c-conclusion.md
```

---

## 七、review-worksheet.md 要求

请为 5 个工具分别建立人工审核表。

每个工具格式：

```text id="hp9d55"
## Claude

### Overall
- AI confidenceScore:
- AI manualEditLevel:
- Human manualEditLevel:
- Estimated review time:
- Draft readiness: ready_with_minor_edits / needs_medium_edit / needs_heavy_rewrite / not_ready

### Field Review

| Field | AI Value Summary | Human Decision | Edit Level | Notes |
|---|---|---|---|---|
| name | ... | accept / edit / rewrite / reject | none / low / medium / high | ... |
```

Human Decision 只能使用：

```text id="9aw2xb"
accept
edit
rewrite
reject
verify_required
```

Edit Level 只能使用：

```text id="z0485o"
none
low
medium
high
```

Draft readiness 只能使用：

```text id="hmq1tp"
ready_with_minor_edits
needs_medium_edit
needs_heavy_rewrite
not_ready
```

Estimated review time 使用分钟估算：

```text id="4fz35p"
5min / 10min / 15min / 20min / 30min+
```

---

## 八、review-worksheet.json 要求

结构化输出，方便以后做后台审核系统参考。

建议结构：

```ts id="a1dqhw"
{
  phase: "8C",
  sampleCount: 5,
  tools: [
    {
      toolName: string,
      aiConfidenceScore: number,
      aiManualEditLevel: "low" | "medium" | "high",
      humanManualEditLevel: "low" | "medium" | "high",
      draftReadiness: "ready_with_minor_edits" | "needs_medium_edit" | "needs_heavy_rewrite" | "not_ready",
      estimatedReviewMinutes: number,
      fieldReviews: [
        {
          field: string,
          decision: "accept" | "edit" | "rewrite" | "reject" | "verify_required",
          editLevel: "none" | "low" | "medium" | "high",
          notes: string
        }
      ],
      blockingIssues: string[],
      recommendedAction: string
    }
  ]
}
```

不要包含大段第三方原文。

---

## 九、field-quality-summary.md 要求

汇总字段质量。

必须包含：

1. 5 个样本总览；
2. 各字段接受率；
3. 各字段平均修改等级；
4. 最稳定字段；
5. 最不稳定字段；
6. 必须人工确认字段；
7. 不建议自动发布字段；
8. category / tag 的映射问题；
9. pricing 的风险；
10. FAQ 的风险；
11. SEO/GEO 字段可用性；
12. 每个工具预计人工审核时间；
13. 平均人工审核时间；
14. AI 提取结果是否能节省人工录入时间。

建议输出表：

```text id="dtwrv9"
Field | Accept Rate | Common Issue | Auto-fill Recommendation | Human Review Required
```

Auto-fill Recommendation 使用：

```text id="mtgl0m"
safe_as_draft
draft_only
verify_required
manual_only
do_not_use
```

---

## 十、phase-8c-conclusion.md 要求

请给出明确结论。

必须回答：

1. Phase 8B 的 AI 提取结果是否足以作为 Tool 草稿来源；
2. 是否可以自动发布；
3. 哪些字段可以自动填入草稿；
4. 哪些字段必须人工审核；
5. 哪些字段不建议 AI 自动生成；
6. 每个工具平均人工审核成本是多少；
7. 如果一天审核 50 个工具，需要多少人工时间；
8. 是否建议进入 Phase 9；
9. 如果建议进入 Phase 9，Phase 9 应该先做什么；
10. 如果不建议进入 Phase 9，需要继续补什么；
11. 是否需要更多 live run 样本；
12. 是否需要换模型对比；
13. 是否需要 Playwright fallback；
14. 是否需要正式 AI 提取结果表；
15. 是否需要人工审核队列。

结论要保守，不能夸大。

---

## 十一、通过标准

Phase 8C 通过标准：

```text id="r0m0ow"
至少 3 / 5 个工具 draftReadiness <= needs_medium_edit
平均人工审核时间 <= 15 分钟 / 工具
没有任何工具被判定为 not_ready
pricingType 不允许自动发布
FAQ 不允许自动发布
category / tag 必须人工确认
```

如果达到标准，可以建议进入：

```text id="e1yrag"
Phase 9A：AI 提取结果草稿化与人工审核队列设计
```

注意，是 Phase 9A 设计，不是直接上完整 Worker / BullMQ / 自动采集。

如果未达到标准，则建议继续：

```text id="toimbt"
Phase 8B/8C 补样本、换模型或改输入策略
```

---

## 十二、README 更新

更新 `docs/current/README.md`，将 Phase 8C 标记为进行中或完成，取决于结果。

如果本阶段完成并达到标准，写：

```text id="8rlhtf"
Phase 8C 已完成人工审核成本 POC：基于 Phase 8B Round 3 的 5 个 AI 提取结果，完成人工审核模拟、字段质量评估、平均审核时间估算和草稿可用性判断。结论：AI 提取结果可作为 Tool 草稿来源，但不得自动发布，pricing / FAQ / category / tag 必须人工审核。尚未进入 Phase 9。
```

如果未达到标准，写：

```text id="cwa160"
Phase 8C 已完成初步人工审核成本 POC，但 AI 提取结果尚未稳定达到草稿化标准，需要继续补样本、调整模型或优化输入策略。尚未进入 Phase 9。
```

---

## 十三、验证命令

本阶段主要是文档和结构化评估，但完成后仍需运行：

```bash id="sxgw79"
pnpm lint
pnpm build
pnpm --filter api test
pnpm --filter api test:e2e
```

如果没有代码改动，也请运行，确保 main 稳定性没有被破坏。

---

## 十四、Git / PR 要求

完成后：

1. 确认当前分支是 `docs/phase-8c-manual-review-poc`；
2. 确认 git status clean；
3. commit；
4. push；
5. 创建 Draft PR；
6. 不要合并到 main。

commit message 建议：

```text id="fmn8fu"
docs: add phase 8c manual review poc
```

PR 标题建议：

```text id="es92ta"
[Phase 8C] Add manual review cost POC
```

---

## 十五、完成后输出

完成后请输出：

1. 当前分支；
2. 修改文件列表；
3. review-worksheet.md 路径；
4. review-worksheet.json 路径；
5. field-quality-summary.md 路径；
6. phase-8c-conclusion.md 路径；
7. 5 个工具的 draftReadiness；
8. 5 个工具的 estimatedReviewMinutes；
9. 平均人工审核时间；
10. 是否达到 Phase 8C 通过标准；
11. 是否建议进入 Phase 9A；
12. 如果建议进入 Phase 9A，Phase 9A 只建议做什么；
13. 是否仍不建议自动发布；
14. 验证命令和结果；
15. Draft PR 链接；
16. 是否有遗留问题。

再次强调：

* 不写数据库；
* 不创建 Tool；
* 不自动发布；
* 不做 Worker；
* 不做 BullMQ；
* 不做正式采集系统；
* 不做后台页面；
* 不进入完整 Phase 9；
* 不提交第三方官网长篇正文；
* 不提交 API Key；
* 只做人工审核成本 POC。
