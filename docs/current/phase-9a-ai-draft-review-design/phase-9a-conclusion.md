# Phase 9A Conclusion

## 1. 是否建议进入 Phase 9B？

建议进入 Phase 9B，但范围应限定为 `AI Draft Review Minimal Implementation`。

Phase 9B 不应直接进入完整 Worker / BullMQ / 自动采集系统。

## 2. Phase 9B 应该先做什么？

先做最小人工审核闭环：

1. 新增最小 AI draft 持久化模型，或在极限 MVP 下短期手动导入 JSON 到一个 AI draft 存储结构。
2. 手动导入 Phase 8B Round 3 parsed JSON。
3. 建立后台最小审核列表。
4. 建立后台最小审核详情。
5. 支持字段编辑、分类/标签选择、pricing/FAQ 确认。
6. 人工确认后保存为 `Tool.status = draft`。
7. 保持现有 Tool 发布流程，不自动发布。

## 3. 是否建议直接做完整 Worker / BullMQ？

不建议。

Worker / BullMQ 应等到最小审核闭环证明可用后再接入。否则会先扩大采集和 AI 生成量，却没有足够稳的人工审核承接能力。

## 4. 是否建议自动采集？

不建议。

Phase 9B 应只支持手动导入已有 parsed JSON 或手动创建 AI draft review item，不做自动采集、不做定时任务、不做批量队列。

## 5. 是否建议自动发布？

不建议，且应明确禁止。

AI 提取结果只能进入人工审核草稿队列。审核通过后也只能创建 `Tool.status = draft`，最终发布仍走现有后台 Tool 管理流程。

## 6. 是否需要新增数据库表？

建议 Phase 9B 新增最小 `AiExtractionDraft` 表，但 Phase 9A 不写 migration。

理由：

- `ToolSubmission` 字段不足以表达 AI 提取质量、模型信息、风险、逐字段审核和完整 ToolContent/SEO/FAQ 映射。
- AI 草稿和用户投稿来源应保持清晰分离。
- 后续质量统计和 Worker/BullMQ 承接会更自然。

## 7. 是否可以先复用 ToolSubmission？

不建议作为主方案。

只有在必须零 migration 演示的极短期场景下，才可以临时复用 `ToolSubmission`，并把 AI 元数据压缩到 `adminNote`。这种方式应明确为过渡方案，并在进入任何批量流程前拆成独立 AI draft 表。

## 8. 哪些字段可自动进入草稿？

可进入 AI draft 预填：

- `name`
- `slug`
- `websiteUrl`
- `shortDescription`
- `whatIs` -> `ToolContent.overview`
- `features`
- `useCases`
- `seoTitle`
- `seoDescription`

这些字段可以作为草稿预填，但仍需人工预览和编辑，不能直接发布。

## 9. 哪些字段必须人工确认？

必须人工确认：

- `pricingType`
- `pricingSummary`
- `categorySuggestions` -> Category mapping
- `tagSuggestions` -> Tag mapping
- `pros`
- `cons`
- every FAQ item
- duplicate check
- low-confidence or risk-flag resolution

## 10. 最大风险是什么？

最大风险是把 AI 输出误当成已验证事实，尤其是：

- 价格状态或价格金额错误。
- FAQ 或功能说明无依据。
- 分类/标签自动映射错误导致导航质量下降。
- 国内可用性、合规性或限制性信息被乱断言。
- 重复工具被创建。

## 11. 最小可上线闭环是什么？

最小可上线闭环：

```text
manual import parsed JSON
-> AiExtractionDraft pending_review
-> admin reviews fields
-> admin confirms pricing/category/tag/FAQ
-> duplicate check
-> create Tool with status=draft
-> existing Tool editor final review
-> existing publish flow
```

这个闭环不需要 Worker、不需要 BullMQ、不需要自动采集，也不需要自动发布。

