import * as fs from 'fs';
import * as path from 'path';
import { EvaluationReport } from './evaluate-result';

export interface PocRunResult {
  toolName: string;
  websiteUrl: string;
  dryRun: boolean;
  success: boolean;
  durationMs: number;
  inputTokens?: number;
  outputTokens?: number;
  error?: string;
  pricingType?: string;
  evaluation?: EvaluationReport;
  notes?: string;
}

export function generateReports(runResults: PocRunResult[], outputDir: string) {
  fs.mkdirSync(outputDir, { recursive: true });

  const total = runResults.length;
  const dryRunCount = runResults.filter((r) => r.dryRun).length;
  const realAiRun = runResults.some((r) => !r.dryRun);
  const dryRunOnly = total > 0 && dryRunCount === total;
  const successCount = runResults.filter((r) => !r.dryRun && r.success).length;
  const failedCount = runResults.filter((r) => !r.dryRun && !r.success).length;

  const validDurations = runResults
    .filter((r) => !r.dryRun && r.success)
    .map((r) => r.durationMs);
  const avgDurationMs = validDurations.length
    ? Math.round(
        validDurations.reduce((a, b) => a + b, 0) / validDurations.length,
      )
    : 0;

  const validInputTokens = runResults
    .filter((r) => r.inputTokens !== undefined)
    .map((r) => r.inputTokens || 0);
  const avgInputTokens = validInputTokens.length
    ? Math.round(
        validInputTokens.reduce((a, b) => a + b, 0) / validInputTokens.length,
      )
    : 0;

  const validOutputTokens = runResults
    .filter((r) => r.outputTokens !== undefined)
    .map((r) => r.outputTokens || 0);
  const avgOutputTokens = validOutputTokens.length
    ? Math.round(
        validOutputTokens.reduce((a, b) => a + b, 0) / validOutputTokens.length,
      )
    : 0;

  // Track most common missing fields
  const missingFieldCounts: Record<string, number> = {};
  runResults.forEach((r) => {
    if (r.evaluation?.missingFields) {
      r.evaluation.missingFields.forEach((f) => {
        missingFieldCounts[f] = (missingFieldCounts[f] || 0) + 1;
      });
    }
  });

  const sortedMissingFields = Object.entries(missingFieldCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([field, count]) => `${field} (${count}次)`);

  const summaryResults = runResults.map((result) => {
    if (!result.dryRun) {
      return result;
    }

    return {
      ...result,
      realConfidenceScore: null,
      mockConfidenceScore: result.evaluation?.confidenceScore ?? null,
      evaluation: result.evaluation
        ? {
            ...result.evaluation,
            confidenceScore: null,
          }
        : undefined,
    };
  });

  const summaryJson = {
    realAiRun,
    dryRunOnly,
    aiCallSuccessCount: successCount,
    tokenUsageAvailable: !dryRunOnly && validInputTokens.length > 0,
    realConfidenceScoreAvailable: !dryRunOnly,
    qualityValidationStatus: dryRunOnly
      ? 'pending_live_model_run'
      : 'live_run_attempted',
    total,
    dryRunCount,
    successCount,
    failedCount,
    avgDurationMs,
    avgInputTokens: dryRunOnly ? null : avgInputTokens,
    avgOutputTokens: dryRunOnly ? null : avgOutputTokens,
    mostCommonMissingFields: missingFieldCounts,
    results: summaryResults,
  };

  fs.writeFileSync(
    path.join(outputDir, 'summary.json'),
    JSON.stringify(summaryJson, null, 2),
    'utf8',
  );

  let markdown = `# AI Extraction POC Results Summary (Phase 8B)

本文件汇总了 Phase 8B 本地 AI 结构化数据提取 POC 的运行结果。本次为 dry-run / scaffolding 验证，不代表真实模型质量验证。

## 整体指标统计

*   **realAiRun**: ${realAiRun}
*   **dryRunOnly**: ${dryRunOnly}
*   **测试样本总数**: ${total}
*   **dry-run 数量**: ${dryRunCount}
*   **AI 调用成功数量**: ${successCount}
*   **AI 调用失败数量**: ${failedCount}
*   **平均 AI 耗时**: ${avgDurationMs} ms
*   **Token usage**: ${dryRunOnly ? 'N/A（dry-run 未调用模型）' : `input ${avgInputTokens || 'N/A'} / output ${avgOutputTokens || 'N/A'}`}
*   **真实 confidenceScore**: ${dryRunOnly ? 'N/A（仅 mock 数据，不代表模型置信度）' : '见样本明细'}
*   **真实字段质量评估**: ${dryRunOnly ? '待配置 API Key 并执行 live model run 后评估' : '已尝试真实模型调用'}

---

## 样本提取质量明细表

| toolName | aiStatus | confidenceScore | pricingType | missingFields | uncertainFields | riskFlags | manualEditLevel | notes |
|---|---|---|---|---|---|---|---|---|
`;

  for (const r of runResults) {
    const aiStatus = r.dryRun
      ? 'dry-run'
      : r.success
        ? '✅ Success'
        : '❌ Failed';
    const score = r.dryRun
      ? 'N/A (mock only)'
      : r.evaluation?.confidenceScore !== undefined
        ? r.evaluation.confidenceScore
        : '-';
    const pricing = r.pricingType || '-';
    const missing = r.evaluation?.missingFields.length
      ? r.evaluation.missingFields.join(', ')
      : 'none';
    const uncertain = r.evaluation?.uncertainFields.length
      ? r.evaluation.uncertainFields.join(', ')
      : 'none';
    const risks = r.evaluation?.riskFlags.length
      ? r.evaluation.riskFlags.join(', ')
      : 'none';
    const level = r.evaluation?.manualEditLevel || '-';
    const notesStr = r.error || r.notes || '-';

    markdown += `| ${r.toolName} | ${aiStatus} | ${score} | ${pricing} | ${missing} | ${uncertain} | ${risks} | **${level}** | ${notesStr} |\n`;
  }

  markdown += `
---

## 字段质量评估与统计分析

### 1. 最常出错/缺失的字段
${sortedMissingFields.length ? sortedMissingFields.map((f, i) => i + 1 + '. ' + f).join('\n') : '无字段缺失记录。'}

### 2. 字段质量与模型表现分析
*   本次没有真实 AI 调用，不能得出真实字段质量、真实置信度、真实 token 成本或人工修改量结论。
*   dry-run 仅验证 Zod Schema、prompt 模板、OpenAI-compatible client 入口、mock 数据解析、评估器和 summary 生成链路。
*   真实模型是否会稳定识别 \\\`low_info\\\`、\\\`needs_manual_review\\\`、价格不确定等风险，待 Phase 8B Live Run 验证。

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
`;

  fs.writeFileSync(path.join(outputDir, 'summary.md'), markdown, 'utf8');
}
