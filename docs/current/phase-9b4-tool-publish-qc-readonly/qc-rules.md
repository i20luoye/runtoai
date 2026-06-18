# Phase 9B4 QC 规则

## Blockers

- Tool 不存在。
- Tool.status 不是 `draft`。
- name 缺失。
- slug 缺失。
- slug 与其他 Tool 冲突。
- websiteUrl 缺失。
- tagline 缺失。
- pricingType 缺失或不是合法值。
- category 未关联。
- ToolContent 缺失。
- ToolContent.overview 缺失。
- FAQ 存在但 question 或 answer 缺失。
- SeoMeta 缺失。
- SeoMeta.title 或 SeoMeta.description 缺失。
- 来源 AI Draft 为 `rejected` 或 `blocked_risk`。

## Warnings

- tag 未关联。
- FAQ 数量为 0。
- features 为空。
- useCases 为空。
- pros 为空。
- cons 为空。
- pricingSummary 为空或过短。
- SEO title 过长或过短。
- SEO description 过长或过短。
- tagline 过长或过短。
- 来自 AI Draft 的 Tool 缺少人工 reviewNotes。
- 存在 riskFlags 但缺少处理说明。
- 存在 uncertainFields 但缺少处理说明。

## Passed Checks

- Tool.status = draft。
- name 存在。
- slug 存在且唯一。
- websiteUrl 存在。
- tagline 存在且长度合理。
- pricingType 合法。
- category 已关联。
- tags 已关联。
- ToolContent 存在。
- ToolContent.overview 存在。
- pricingSummary 已填写。
- FAQ 结构完整。
- SeoMeta 存在且字段合理。
- 来源 AI Draft 已有人工审核说明且无遗留风险项。

## 说明

`canPublish` 只是 QC 计算结果，表示当前没有 blocker。它不代表系统已经允许发布，也不会触发任何发布动作。

