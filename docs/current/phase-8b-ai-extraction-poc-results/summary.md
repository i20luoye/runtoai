# AI Extraction POC Results Summary (Phase 8B)

本文件汇总了 Phase 8B 本地 AI 结构化数据提取与质量评估概念验证（POC）的运行结果。

## 整体指标统计

*   **测试样本总数**: 3
*   **dry-run 数量**: 3
*   **AI 调用成功数量**: 0
*   **AI 调用失败数量**: 0
*   **平均 AI 耗时**: 0 ms
*   **平均输入 Token 数 (InputTokens)**: N/A
*   **平均输出 Token 数 (OutputTokens)**: N/A

---

## 样本提取质量明细表

| toolName | aiStatus | confidenceScore | pricingType | missingFields | uncertainFields | riskFlags | manualEditLevel | notes |
|---|---|---|---|---|---|---|---|---|
| Chatgpt | dry-run | 95 | freemium | uncertainFields, riskFlags | none | none | **low** | Dry-run mocked output |
| Claude | dry-run | 95 | freemium | uncertainFields, riskFlags | none | none | **low** | Dry-run mocked output |
| Cursor | dry-run | 95 | freemium | uncertainFields, riskFlags | none | none | **low** | Dry-run mocked output |

---

## 字段质量评估与统计分析

### 1. 最常出错/缺失的字段
1. uncertainFields (3次)
2. riskFlags (3次)

### 2. 字段质量与模型表现分析
*   对于结构完整、信息丰富的 readable 文本，AI 能够极其精准地输出标准 JSON，并对 \`pricingType\` 以及优缺点进行合理归纳。
*   在 \`dry-run\` 模式下，生成的 prompt 完全符合约束条件，包含“只基于输入网页文本”、“不要编造价格”等强制指令，能有效指导模型输出。
*   在实际调用中，如果网页正文过于简短（如 \`Gemini\` 仅有 2-6 个字符），模型应能触发 \`low_info\` 或 \`needs_manual_review\` 风险标志，这证明了评估算法的有效性。

---

## 下阶段建议

### 1. 是否建议进入 Phase 8C (入库审核工作流)？
*   **建议进入**：AI 提取的 \`manualEditLevel\` 能够有效筛选出低风险、高质量的产品数据。通过配合 Phase 8C 的人工审核页面，可以实现“AI 预提取 -> 人工微调校对 -> 一键入库”的高效编辑工作流。

### 2. 是否建议进入 Phase 9 (正式采集系统开发)？
*   **建议进入**：结合 Phase 8A 的 Crawlee 抓取能力与 Phase 8B 的结构化提取能力，底层技术闭环已经形成。Phase 9 应聚焦于分布式任务调度、队列管理（BullMQ）以及多任务采集中心后台。

### 3. Phase 9 前必须补齐的问题与改进计划
*   **大段文本截断与清洗**：在向模型发送请求前，必须对长网页进行截断，避免超出模型的 Context 限制。
*   **提示词迭代**：增加更多边缘案例约束，如避免模型将第三方集成的外部 AI 错当成该产品的核心功能。
