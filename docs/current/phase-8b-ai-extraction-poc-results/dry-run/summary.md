# AI Extraction POC Results Summary (Phase 8B)

本报告汇总 Phase 8B 的本地 AI 结构化数据提取 POC 结果。dry-run 只验证链路；live-run 才代表真实模型调用结果。

## 整体指标

- **runMode**: dry-run
- **round**: N/A
- **roundLabel**: dry-run
- **realAiRun**: false
- **dryRunOnly**: true
- **样本总数**: 3
- **AI 调用成功数量**: 0
- **AI 调用失败数量**: 0
- **模型**: mock-dry-run
- **平均耗时**: 0 ms
- **Token usage**: unavailable

## Round 质量表

| toolName | lowInfoMode | schemaValid | confidence | requiredMissing | importantMissing | manualEditLevel | hallucinationRisk | pricingType | token | elapsedMs | notes |
|---|---|---|---:|---|---|---|---|---|---|---:|---|
| ChatGPT | true | true | N/A | none | none | medium | low | unknown | unavailable/unavailable | 0 | Dry-run mocked output; priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=true; readabilityTextUsed=true; fallbackVisibleTextUsed=true; lowInfoReasons=[crawler_quality_is_poor] |
| Claude | false | true | N/A | none | none | medium | low | unknown | unavailable/unavailable | 0 | Dry-run mocked output; priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=false; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=false |
| Cursor | true | true | N/A | none | none | medium | low | unknown | unavailable/unavailable | 0 | Dry-run mocked output; priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=true; lowInfoReasons=[readableTextLength (709) < 800,fallbackVisibleTextLength (709) < 1500] |

## 缺失字段统计

1. cons (3 次)
2. pricingSummary (3 次)
3. faqs (3 次)
4. geoSummary (3 次)
5. uncertainFields (3 次)
6. riskFlags (3 次)

## Round N/A vs Round N/A 对比

| toolName | previousConfidence | currentConfidence | confidenceDelta | previousManualEditLevel | currentManualEditLevel |
|---|---:|---:|---:|---|---|
| - | - | - | - | - | - |

## 结论

- **Prompt 是否改善 Claude**: null
- **输入构建器是否有效**: null
- **Cursor / ElevenLabs 是否从上一轮改善**: null
- **Cursor / ElevenLabs 是否保持 medium 或 low**: true
- **是否发现价格编造**: false
- **是否发现 FAQ 编造**: false
- **是否发现国内可用性乱断言**: false
- **是否建议继续下一轮 live run**: false
- **是否建议 PR #4 进入合并前最终自检**: false
- **是否建议合并 PR #4**: false
- **是否仍不建议进入 Phase 8C / Phase 9**: true

当前结果不能直接入库、不能创建 Tool、不能自动发布。PR #4 应继续保持 Draft。