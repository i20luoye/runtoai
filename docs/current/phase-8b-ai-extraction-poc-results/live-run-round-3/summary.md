# AI Extraction POC Results Summary (Phase 8B)

本报告汇总 Phase 8B 的本地 AI 结构化数据提取 POC 结果。dry-run 只验证链路；live-run 才代表真实模型调用结果。

## 整体指标

- **runMode**: live-run
- **round**: 3
- **roundLabel**: live-run-round-3
- **realAiRun**: true
- **dryRunOnly**: false
- **样本总数**: 5
- **AI 调用成功数量**: 5
- **AI 调用失败数量**: 0
- **模型**: deepseek-v4-flash
- **平均耗时**: 21051 ms
- **Token usage**: input 2970 / output 1537

## Round 质量表

| toolName | lowInfoMode | schemaValid | confidence | requiredMissing | importantMissing | manualEditLevel | hallucinationRisk | pricingType | token | elapsedMs | notes |
|---|---|---|---:|---|---|---|---|---|---|---:|---|
| Claude | true | true | 70 | none | none | medium | low | unknown | 3094/1771 | 26529 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=true |
| Cursor | true | true | 80 | none | none | medium | low | unknown | 2699/1678 | 26510 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=true |
| ElevenLabs | true | true | 75 | none | none | medium | low | freemium | 2803/1366 | 16432 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=true |
| Notion AI | true | true | 65 | none | none | medium | low | unknown | 3072/2237 | 27851 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=true |
| Zapier | true | true | 85 | none | none | medium | low | unknown | 3182/632 | 7933 | priceFabricationRisk=low; faqFabricationRisk=low; chinaAvailabilityClaimRisk=low; lowInfoMode=true; metadataUsed=true; headingsUsed=false; readabilityTextUsed=true; fallbackVisibleTextUsed=true |

## 缺失字段统计

1. pros (5 次)
2. cons (5 次)
3. pricingSummary (5 次)
4. faqs (5 次)
5. geoSummary (5 次)
6. riskFlags (3 次)

## Round 2 vs Round 3 对比

| toolName | previousConfidence | currentConfidence | confidenceDelta | previousManualEditLevel | currentManualEditLevel |
|---|---:|---:|---:|---|---|
| Claude | 15 | 70 | 55 | high | medium |
| Cursor | 70 | 80 | 10 | medium | medium |
| ElevenLabs | 75 | 75 | 0 | medium | medium |
| Notion AI | 85 | 65 | -20 | medium | medium |
| Zapier | 80 | 85 | 5 | medium | medium |

## Mapping Readiness

*   **接近可直接转换为 Tool 草稿的字段**：
    *   `Tool.name` / `Tool.slug` / `Tool.website` / `Tool.shortDescription`: 提取精准，格式标准，可以直接转化为草稿的基础信息。
    *   `ToolContent.whatIs` / `ToolContent.features` / `ToolContent.useCases`: 提炼出的一句话总结、核心特性与应用场景非常契合产品实际情况，语义完整。
    *   `SeoMeta.title` / `SeoMeta.description`: 自动套用了 `[工具名称] - [一句话定位] - RunToAI` 的规范格式，且无堆砌关键词，高度可用。
*   **必须人工校对的字段**：
    *   `Category Suggestions` / `Tag Suggestions`: 模型给出的分类和标签名称常常由于词义细微差别无法与数据库现有 `Category` / `Tag` 表做 100% 精确映射，需要人工进行二次校验和归类。
    *   `ToolContent.pros` / `ToolContent.cons`: 在官网文字太短或有偏向性时，提取的优缺点可能不够客观，需要人工适当修正。
*   **暂不建议自动入库的字段**：
    *   `ToolFaq.question` / `ToolFaq.answer`: 常见问题涉及使用细则，虽当前未编造，但因存在幻觉风险，不建议未审直接入库。
    *   `ToolContent.pricingSummary` / `pricingType`: 定价计划（如 Pro 月付金额、企业询价等）变动频繁，且官网展示形式多样易错提，建议仅作参考，不自动填充发布。

## 结论

- **Prompt 是否改善 Claude**: true
- **输入构建器是否有效**: true
- **Cursor / ElevenLabs 是否从上一轮改善**: false
- **Cursor / ElevenLabs 是否保持 medium 或 low**: true
- **是否发现价格编造**: false
- **是否发现 FAQ 编造**: false
- **是否发现国内可用性乱断言**: false
- **是否建议继续下一轮 live run**: false
- **是否建议 PR #4 进入合并前最终自检**: true
- **是否建议合并 PR #4**: false
- **是否仍不建议进入 Phase 8C / Phase 9**: true

当前结果不能直接入库、不能创建 Tool、不能自动发布。PR #4 应继续保持 Draft。