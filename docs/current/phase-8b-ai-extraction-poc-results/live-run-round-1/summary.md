# AI Extraction POC Results Summary (Phase 8B)

本文件汇总了 Phase 8B 本地 AI 结构化数据提取 POC 的运行结果。若 `realAiRun=true`，表示本次执行过真实模型调用；若为 dry-run，则不代表真实模型质量验证。

## 整体指标统计

*   **realAiRun**: true
*   **dryRunOnly**: false
*   **测试样本总数**: 3
*   **dry-run 数量**: 0
*   **AI 调用成功数量**: 3
*   **AI 调用失败数量**: 0
*   **平均 AI 耗时**: 21533 ms
*   **Token usage**: input 2267 / output 1650
*   **真实 confidenceScore**: 见样本明细
*   **真实字段质量评估**: 已尝试真实模型调用

---

## 样本提取质量明细表

| toolName | aiStatus | confidenceScore | pricingType | missingFields | uncertainFields | riskFlags | manualEditLevel | notes |
|---|---|---|---|---|---|---|---|---|
| Claude | ✅ Success | 30 | unknown | features, pros, cons, pricingSummary, targetUsers, useCases, faqs, geoSummary | shortDescription, whatIs, features, pros, cons, pricingType, pricingSummary, targetUsers, useCases, categorySuggestions, tagSuggestions, faqs, seoTitle, seoDescription, geoSummary, answerSnippet | low_info | **high** | - |
| Cursor | ✅ Success | 70 | unknown | cons, pricingSummary, faqs, geoSummary | pricingType, pricingSummary, pros, geoSummary, faqs, targetUsers, useCases, categorySuggestions, tagSuggestions | pricing_unclear, low_info | **high** | - |
| Elevenlabs | ✅ Success | 85 | unknown | cons, pricingSummary, geoSummary | pricingType, pricingSummary, cons, geoSummary, faqs | pricing_unclear | **high** | - |

---

## Live Run 质量自检

| toolName | aiStatus | schemaValid | model | durationMs | inputTokens | outputTokens | realConfidenceScore | pricingType | missingFields | uncertainFields | riskFlags | manualEditLevel | hallucinationRisk | notes |
|---|---|---|---|---:|---|---|---|---|---|---|---|---|---|---|
| Claude | success | true | deepseek-v4-flash | 9298 | 2480 | 581 | 30 | unknown | features, pros, cons, pricingSummary, targetUsers, useCases, faqs, geoSummary | shortDescription, whatIs, features, pros, cons, pricingType, pricingSummary, targetUsers, useCases, categorySuggestions, tagSuggestions, faqs, seoTitle, seoDescription, geoSummary, answerSnippet | low_info | high | low | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |
| Cursor | success | true | deepseek-v4-flash | 28976 | 2040 | 1942 | 70 | unknown | cons, pricingSummary, faqs, geoSummary | pricingType, pricingSummary, pros, geoSummary, faqs, targetUsers, useCases, categorySuggestions, tagSuggestions | pricing_unclear, low_info | high | low | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |
| Elevenlabs | success | true | deepseek-v4-flash | 26324 | 2280 | 2426 | 85 | unknown | cons, pricingSummary, geoSummary | pricingType, pricingSummary, cons, geoSummary, faqs | pricing_unclear | high | low | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |

---

## 字段质量评估与统计分析

### 1. 最常出错/缺失的字段
1. cons (3次)
2. pricingSummary (3次)
3. geoSummary (3次)
4. faqs (2次)
5. features (1次)
6. pros (1次)
7. targetUsers (1次)
8. useCases (1次)

### 2. 字段质量与模型表现分析
*   本次执行了真实 AI 调用，schemaValid、realConfidenceScore、manualEditLevel、riskFlags 和人工自检结论见上表。
*   token usage 如模型服务未返回则标记为 unavailable，不做伪造。
*   价格、FAQ、国内可用性与功能描述仍需人工复核，当前结果不能直接入库或发布。

---

## 下阶段建议

### 1. 是否建议继续 Phase 8B 第二轮 Live Run？
*   **建议继续 Phase 8B 第二轮 Live Run**：扩大样本并重点观察价格、FAQ、中文/国内可用性、功能归因和长文本截断表现。

### 2. 是否建议进入 Phase 8C 或 Phase 9？
*   **暂不建议**：当前仅完成 3 个样本的 Phase 8B Live Run，小样本结果仍需继续验证字段质量、幻觉风险、人工修改量和成本，不足以进入入库审核工作流、Worker、BullMQ 或正式采集系统开发。

### 3. 下一轮 Live Run 前必须补齐的问题与改进计划
*   **大段文本截断与清洗**：在向模型发送请求前，必须对长网页进行截断，避免超出模型的 Context 限制。
*   **提示词迭代**：增加更多边缘案例约束，如避免模型将第三方集成的外部 AI 错当成该产品的核心功能。
*   **质量评估**：记录真实字段缺失、真实不确定字段、风险标志、manualEditLevel 和人工修正量。
