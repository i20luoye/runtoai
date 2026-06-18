# AI Extraction POC Results Summary (Phase 8B)

本文件汇总了 Phase 8B 本地 AI 结构化数据提取 POC 的运行结果。本次为 dry-run / scaffolding 验证，不代表真实模型质量验证。

## 整体指标统计

*   **realAiRun**: false
*   **dryRunOnly**: true
*   **测试样本总数**: 3
*   **dry-run 数量**: 3
*   **AI 调用成功数量**: 0
*   **AI 调用失败数量**: 0
*   **平均 AI 耗时**: 0 ms
*   **Token usage**: N/A（dry-run 未调用模型）
*   **真实 confidenceScore**: N/A（仅 mock 数据，不代表模型置信度）
*   **真实字段质量评估**: 待配置 API Key 并执行 live model run 后评估

---

## 样本提取质量明细表

| toolName | aiStatus | confidenceScore | pricingType | missingFields | uncertainFields | riskFlags | manualEditLevel | notes |
|---|---|---|---|---|---|---|---|---|
| Chatgpt | dry-run | N/A (mock only) | freemium | uncertainFields, riskFlags | none | none | **low** | Dry-run mocked output |
| Claude | dry-run | N/A (mock only) | freemium | uncertainFields, riskFlags | none | none | **low** | Dry-run mocked output |
| Cursor | dry-run | N/A (mock only) | freemium | uncertainFields, riskFlags | none | none | **low** | Dry-run mocked output |

---

## 字段质量评估与统计分析

### 1. 最常出错/缺失的字段
1. uncertainFields (3次)
2. riskFlags (3次)

### 2. 字段质量与模型表现分析
*   本次没有真实 AI 调用，不能得出真实字段质量、真实置信度、真实 token 成本或人工修改量结论。
*   dry-run 仅验证 Zod Schema、prompt 模板、OpenAI-compatible client 入口、mock 数据解析、评估器和 summary 生成链路。
*   真实模型是否会稳定识别 \`low_info\`、\`needs_manual_review\`、价格不确定等风险，待 Phase 8B Live Run 验证。

---

## 下阶段建议

### 1. 是否建议进入 Phase 8B Live Run？
*   **建议进入 Phase 8B Live Run**：先配置 API Key，执行真实模型调用，记录 token usage、字段质量、真实 confidenceScore、错误率和人工修改量。

### 2. 是否建议进入 Phase 8C 或 Phase 9？
*   **暂不建议**：当前只有 scaffolding / dry-run 结果，尚不足以支撑入库审核工作流、Worker、BullMQ 或正式采集系统开发。

### 3. Live Run 前必须补齐的问题与改进计划
*   **大段文本截断与清洗**：在向模型发送请求前，必须对长网页进行截断，避免超出模型的 Context 限制。
*   **提示词迭代**：增加更多边缘案例约束，如避免模型将第三方集成的外部 AI 错当成该产品的核心功能。
*   **质量评估**：记录真实字段缺失、真实不确定字段、风险标志、manualEditLevel 和人工修正量。
