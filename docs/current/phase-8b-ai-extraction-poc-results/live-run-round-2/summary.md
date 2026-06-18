# AI Extraction POC Results Summary (Phase 8B)

本报告汇总 Phase 8B 的本地 AI 结构化数据提取 POC 结果。dry-run 只验证链路；live-run 才代表真实模型调用结果。

## 整体指标

- **runMode**: live-run
- **round**: 2
- **roundLabel**: live-run-round-2
- **realAiRun**: true
- **dryRunOnly**: false
- **样本总数**: 5
- **AI 调用成功数量**: 5
- **AI 调用失败数量**: 0
- **模型**: deepseek-v4-flash
- **平均耗时**: 17912 ms
- **Token usage**: input 2475 / output 1488

## Round 质量表

| toolName | schemaValid | confidence | requiredMissing | importantMissing | manualEditLevel | hallucinationRisk | pricingType | token | elapsedMs | notes |
|---|---|---:|---|---|---|---|---|---|---:|---|
| Claude | true | 15 | none | features, targetUsers, useCases, categorySuggestions, tagSuggestions | high | low | unknown | 2399/924 | 11512 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |
| Cursor | true | 70 | none | none | medium | low | unknown | 1959/1375 | 18051 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |
| ElevenLabs | true | 75 | none | none | medium | low | unknown | 2179/1254 | 17656 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |
| Notion AI | true | 85 | none | none | medium | low | freemium | 2844/1681 | 19380 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |
| Zapier | true | 80 | none | none | medium | low | freemium | 2993/2206 | 22963 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low |

## 缺失字段统计

1. cons (5 次)
2. geoSummary (5 次)
3. faqs (4 次)
4. pros (3 次)
5. pricingSummary (3 次)
6. riskFlags (3 次)
7. features (1 次)
8. targetUsers (1 次)
9. useCases (1 次)
10. categorySuggestions (1 次)
11. tagSuggestions (1 次)

## Round 1 vs Round 2 对比

| toolName | round1Confidence | round2Confidence | confidenceDelta | round1ManualEditLevel | round2ManualEditLevel |
|---|---:|---:|---:|---|---|
| Claude | 30 | 15 | -15 | high | high |
| Cursor | 70 | 70 | 0 | high | medium |
| ElevenLabs | 85 | 75 | -10 | high | medium |

## 结论

- **Prompt 是否改善 Claude**: false
- **Cursor / ElevenLabs 是否从 high 降到 medium 或 low**: true
- **是否发现价格编造**: false
- **是否发现 FAQ 编造**: false
- **是否发现国内可用性乱断言**: false
- **是否建议继续下一轮 live run**: true
- **是否建议合并 PR #4**: false
- **是否仍不建议进入 Phase 8C / Phase 9**: true

当前结果不能直接入库、不能创建 Tool、不能自动发布。PR #4 应继续保持 Draft。