import * as fs from 'fs';
import * as path from 'path';
import { AiInputComposition } from './build-ai-input';
import { EvaluationReport } from './evaluate-result';

export interface PocRunResult {
  toolName: string;
  websiteUrl: string;
  dryRun: boolean;
  success: boolean;
  modelNameUsed?: string;
  schemaValid?: boolean;
  durationMs: number;
  inputTokens?: number;
  outputTokens?: number;
  error?: string;
  pricingType?: string;
  evaluation?: EvaluationReport;
  hallucinationRisk?: 'low' | 'medium' | 'high';
  hallucinationNotes?: string[];
  priceFabricationRisk?: 'low' | 'medium' | 'high';
  faqFabricationRisk?: 'low' | 'medium' | 'high';
  chinaAvailabilityClaimRisk?: 'low' | 'medium' | 'high';
  promptAdjustmentSuggested?: boolean;
  inputSummary?: AiInputComposition;
  notes?: string;
}

interface ReportOptions {
  append?: boolean;
  rootDir?: string;
}

interface PreviousSummary {
  results?: SummaryResult[];
}

type RunMode = 'dry-run' | 'live-run';

interface RoundComparisonItem {
  toolName: string;
  previousRound: number;
  currentRound: number;
  previousConfidence: number | null;
  currentConfidence: number | null;
  confidenceDelta: number | null;
  previousManualEditLevel: EvaluationReport['manualEditLevel'] | null;
  currentManualEditLevel: EvaluationReport['manualEditLevel'] | null;
}

interface SummaryResult extends PocRunResult {
  realConfidenceScore: number | null;
  mockConfidenceScore?: number | null;
  tokenUsage?: {
    inputTokens: number | null;
    outputTokens: number | null;
    available: boolean;
  };
}

interface SummaryJson {
  realAiRun: boolean;
  dryRunOnly: boolean;
  runMode: RunMode;
  round: number | null;
  roundLabel: string;
  aiCallSuccessCount: number;
  tokenUsageAvailable: boolean;
  realConfidenceScoreAvailable: boolean;
  qualityValidationStatus:
    | 'dry_run_only'
    | 'live_run_attempted'
    | 'live_run_failed';
  total: number;
  dryRunCount: number;
  successCount: number;
  failedCount: number;
  avgDurationMs: number;
  avgInputTokens: number | null;
  avgOutputTokens: number | null;
  models: string[];
  mostCommonMissingFields: Record<string, number>;
  roundComparison: RoundComparisonItem[];
  promptImprovedClaude: boolean | null;
  cursorElevenLabsManualEditLevelImproved: boolean | null;
  cursorElevenLabsStableAtMediumOrBetter: boolean | null;
  inputBuilderEffective: boolean | null;
  recommendPr4FinalSelfCheck: boolean;
  recommendNextLiveRun: boolean;
  recommendMergePr4: boolean;
  recommendEnterPhase8cOr9: boolean;
  results: SummaryResult[];
}

function tokenValue(value: number | undefined) {
  return value === undefined ? 'unavailable' : value;
}

export function generateReports(
  newResults: PocRunResult[],
  outputDir: string,
  options: ReportOptions = {},
) {
  fs.mkdirSync(outputDir, { recursive: true });

  const runResults = options.append
    ? mergeWithPreviousResults(outputDir, newResults)
    : newResults;
  const runMode: RunMode = runResults.every((result) => result.dryRun)
    ? 'dry-run'
    : 'live-run';
  const round = inferRound(outputDir);
  const roundLabel = round ? `live-run-round-${round}` : runMode;
  const previousRoundSummary = readPreviousRoundSummary(
    outputDir,
    options.rootDir,
  );
  const roundComparison = buildRoundComparison(
    runResults,
    previousRoundSummary,
    round,
  );
  const passCriteria = evaluatePassCriteria(runResults);

  const total = runResults.length;
  const dryRunCount = runResults.filter((r) => r.dryRun).length;
  const realAiRun = runResults.some((r) => !r.dryRun);
  const dryRunOnly = total > 0 && dryRunCount === total;
  const successCount = runResults.filter((r) => !r.dryRun && r.success).length;
  const failedCount = runResults.filter((r) => !r.dryRun && !r.success).length;

  const validDurations = runResults
    .filter((r) => !r.dryRun)
    .map((r) => r.durationMs);
  const avgDurationMs = avg(validDurations);

  const validInputTokens = runResults
    .filter((r) => r.inputTokens !== undefined)
    .map((r) => r.inputTokens || 0);
  const validOutputTokens = runResults
    .filter((r) => r.outputTokens !== undefined)
    .map((r) => r.outputTokens || 0);

  const missingFieldCounts = countMissingFields(runResults);
  const summaryResults = runResults.map(toSummaryResult);

  const summaryJson: SummaryJson = {
    realAiRun,
    dryRunOnly,
    runMode,
    round,
    roundLabel,
    aiCallSuccessCount: successCount,
    tokenUsageAvailable: successCount > 0 && validInputTokens.length > 0,
    realConfidenceScoreAvailable: successCount > 0,
    qualityValidationStatus: dryRunOnly
      ? 'dry_run_only'
      : successCount > 0
        ? 'live_run_attempted'
        : 'live_run_failed',
    total,
    dryRunCount,
    successCount,
    failedCount,
    avgDurationMs,
    avgInputTokens:
      dryRunOnly || !validInputTokens.length ? null : avg(validInputTokens),
    avgOutputTokens:
      dryRunOnly || !validOutputTokens.length ? null : avg(validOutputTokens),
    models: Array.from(
      new Set(runResults.flatMap((r) => r.modelNameUsed ?? [])),
    ),
    mostCommonMissingFields: missingFieldCounts,
    roundComparison,
    promptImprovedClaude: inferPromptImprovedClaude(roundComparison),
    cursorElevenLabsManualEditLevelImproved:
      inferCursorElevenLabsImproved(roundComparison),
    cursorElevenLabsStableAtMediumOrBetter:
      inferCursorElevenLabsStableAtMediumOrBetter(runResults),
    inputBuilderEffective: inferInputBuilderEffective(roundComparison),
    recommendPr4FinalSelfCheck: passCriteria,
    recommendNextLiveRun: !dryRunOnly && !passCriteria,
    recommendMergePr4: false,
    recommendEnterPhase8cOr9: false,
    results: summaryResults,
  };

  fs.writeFileSync(
    path.join(outputDir, 'summary.json'),
    JSON.stringify(summaryJson, null, 2),
    'utf8',
  );
  fs.writeFileSync(
    path.join(outputDir, 'summary.md'),
    buildMarkdown(summaryJson),
    'utf8',
  );
}

function mergeWithPreviousResults(
  outputDir: string,
  newResults: PocRunResult[],
) {
  const summaryPath = path.join(outputDir, 'summary.json');
  if (!fs.existsSync(summaryPath)) return newResults;

  try {
    const previous = JSON.parse(
      fs.readFileSync(summaryPath, 'utf8'),
    ) as PreviousSummary;
    const merged = new Map<string, PocRunResult>();
    for (const result of previous.results ?? []) {
      merged.set(result.toolName.toLowerCase(), result);
    }
    for (const result of newResults) {
      merged.set(result.toolName.toLowerCase(), result);
    }
    return Array.from(merged.values());
  } catch {
    return newResults;
  }
}

function inferRound(outputDir: string) {
  const match = path.basename(outputDir).match(/live-run-round-(\d+)/);
  return match ? Number(match[1]) : null;
}

function readPreviousRoundSummary(outputDir: string, rootDir?: string) {
  const currentRound = inferRound(outputDir);
  if (!currentRound || currentRound <= 1) return null;

  const resolvedRoot = rootDir ?? path.dirname(outputDir);
  const summaryPath = path.join(
    resolvedRoot,
    `live-run-round-${currentRound - 1}`,
    'summary.json',
  );
  if (!fs.existsSync(summaryPath)) return null;

  try {
    return JSON.parse(fs.readFileSync(summaryPath, 'utf8')) as PreviousSummary;
  } catch {
    return null;
  }
}

function buildRoundComparison(
  runResults: PocRunResult[],
  previousRoundSummary: ReturnType<typeof readPreviousRoundSummary>,
  currentRound: number | null,
): RoundComparisonItem[] {
  if (!previousRoundSummary?.results || !currentRound || currentRound <= 1) {
    return [];
  }

  return runResults
    .map((current) => {
      const previous = previousRoundSummary.results?.find(
        (item) =>
          item.toolName.toLowerCase() === current.toolName.toLowerCase(),
      );
      if (!previous) return null;

      const previousConfidence =
        previous.realConfidenceScore ?? previous.evaluation?.confidenceScore;
      const currentConfidence = current.evaluation?.confidenceScore;
      const previousLevel = previous.evaluation?.manualEditLevel;
      const currentLevel = current.evaluation?.manualEditLevel;

      return {
        toolName: current.toolName,
        previousRound: currentRound - 1,
        currentRound,
        previousConfidence: previousConfidence ?? null,
        currentConfidence: currentConfidence ?? null,
        confidenceDelta:
          previousConfidence !== undefined && currentConfidence !== undefined
            ? currentConfidence - previousConfidence
            : null,
        previousManualEditLevel: previousLevel ?? null,
        currentManualEditLevel: currentLevel ?? null,
      };
    })
    .filter((item): item is RoundComparisonItem => item !== null);
}

function inferPromptImprovedClaude(
  comparison: ReturnType<typeof buildRoundComparison>,
) {
  const claude = comparison.find((item) => item?.toolName === 'Claude');
  if (!claude) return null;
  return Boolean(
    (claude.confidenceDelta ?? 0) > 0 ||
    isLevelImproved(
      claude.previousManualEditLevel,
      claude.currentManualEditLevel,
    ),
  );
}

function inferCursorElevenLabsImproved(
  comparison: ReturnType<typeof buildRoundComparison>,
) {
  const targets = comparison.filter((item) =>
    ['Cursor', 'Elevenlabs', 'ElevenLabs'].includes(item?.toolName ?? ''),
  );
  if (!targets.length) return null;
  return targets.every((item) =>
    isLevelImproved(
      item?.previousManualEditLevel,
      item?.currentManualEditLevel,
    ),
  );
}

function inferCursorElevenLabsStableAtMediumOrBetter(
  runResults: PocRunResult[],
) {
  const targets = runResults.filter((item) =>
    ['Cursor', 'Elevenlabs', 'ElevenLabs'].includes(item.toolName),
  );
  if (!targets.length) return null;
  return targets.every((item) =>
    ['low', 'medium'].includes(item.evaluation?.manualEditLevel ?? 'high'),
  );
}

function inferInputBuilderEffective(comparison: RoundComparisonItem[]) {
  const claude = comparison.find((item) => item.toolName === 'Claude');
  if (!claude) return null;
  return Boolean(
    (claude.confidenceDelta ?? 0) > 0 ||
    isLevelImproved(
      claude.previousManualEditLevel,
      claude.currentManualEditLevel,
    ),
  );
}

function evaluatePassCriteria(runResults: PocRunResult[]) {
  const schemaValidCount = runResults.filter((item) => item.schemaValid).length;
  const mediumOrBetterCount = runResults.filter((item) =>
    ['low', 'medium'].includes(item.evaluation?.manualEditLevel ?? 'high'),
  ).length;
  const hasHighHallucination = runResults.some(
    (item) => item.hallucinationRisk === 'high',
  );
  const hasFabricationRisk = runResults.some(
    (item) =>
      item.priceFabricationRisk === 'high' ||
      item.faqFabricationRisk === 'high' ||
      item.chinaAvailabilityClaimRisk === 'high',
  );

  return (
    schemaValidCount >= 4 &&
    mediumOrBetterCount >= 3 &&
    !hasHighHallucination &&
    !hasFabricationRisk
  );
}

function isLevelImproved(
  previous?: EvaluationReport['manualEditLevel'] | null,
  current?: EvaluationReport['manualEditLevel'] | null,
) {
  const rank: Record<string, number> = { high: 3, medium: 2, low: 1 };
  if (!previous || !current) return false;
  return rank[current] < rank[previous];
}

function countMissingFields(runResults: PocRunResult[]) {
  const missingFieldCounts: Record<string, number> = {};
  runResults.forEach((r) => {
    for (const field of r.evaluation?.missingFields ?? []) {
      missingFieldCounts[field] = (missingFieldCounts[field] || 0) + 1;
    }
  });
  return missingFieldCounts;
}

function avg(values: number[]) {
  return values.length
    ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
    : 0;
}

function toSummaryResult(result: PocRunResult): SummaryResult {
  if (!result.dryRun) {
    return {
      ...result,
      realConfidenceScore: result.evaluation?.confidenceScore ?? null,
      tokenUsage: {
        inputTokens: result.inputTokens ?? null,
        outputTokens: result.outputTokens ?? null,
        available:
          result.inputTokens !== undefined || result.outputTokens !== undefined,
      },
    };
  }

  return {
    ...result,
    realConfidenceScore: null,
    mockConfidenceScore: result.evaluation?.confidenceScore ?? null,
  };
}

function buildMarkdown(summary: SummaryJson) {
  return summaryMarkdown(summary);
}

function summaryMarkdown(summary: SummaryJson) {
  const missingFields = Object.entries(summary.mostCommonMissingFields)
    .sort((a, b) => b[1] - a[1])
    .map(([field, count], index) => `${index + 1}. ${field} (${count} 次)`)
    .join('\n');

  const qualityRows = summary.results
    .map((result) => {
      const evaluation = result.evaluation;
      const notes = [
        result.error || result.notes || '',
        result.priceFabricationRisk
          ? `priceFabricationRisk=${result.priceFabricationRisk}`
          : '',
        result.faqFabricationRisk
          ? `faqFabricationRisk=${result.faqFabricationRisk}`
          : '',
        result.chinaAvailabilityClaimRisk
          ? `chinaAvailabilityClaimRisk=${result.chinaAvailabilityClaimRisk}`
          : '',
      ]
        .filter(Boolean)
        .join('; ');

      const inputNotes = result.inputSummary
        ? `lowInfoMode=${result.inputSummary.lowInfoMode}; metadataUsed=${result.inputSummary.metadataUsed}; headingsUsed=${result.inputSummary.headingsUsed}; readabilityTextUsed=${result.inputSummary.readabilityTextUsed}; fallbackVisibleTextUsed=${result.inputSummary.fallbackVisibleTextUsed}${
            result.inputSummary.lowInfoReasons &&
            result.inputSummary.lowInfoReasons.length > 0
              ? `; lowInfoReasons=[${result.inputSummary.lowInfoReasons.join(',')}]`
              : ''
          }`
        : '';

      return `| ${result.toolName} | ${
        result.inputSummary?.lowInfoMode ?? false
      } | ${result.schemaValid ?? false} | ${
        result.realConfidenceScore ?? 'N/A'
      } | ${evaluation?.requiredMissingFields.join(', ') || 'none'} | ${
        evaluation?.importantMissingFields.join(', ') || 'none'
      } | ${evaluation?.manualEditLevel || '-'} | ${
        result.hallucinationRisk || '-'
      } | ${result.pricingType || '-'} | ${tokenValue(
        result.inputTokens,
      )}/${tokenValue(result.outputTokens)} | ${result.durationMs} | ${
        [notes, inputNotes].filter(Boolean).join('; ') || '-'
      } |`;
    })
    .join('\n');

  const comparisonRows = summary.roundComparison.length
    ? summary.roundComparison
        .map((item) => {
          return `| ${item.toolName} | ${item.previousConfidence ?? 'N/A'} | ${
            item.currentConfidence ?? 'N/A'
          } | ${item.confidenceDelta ?? 'N/A'} | ${
            item.previousManualEditLevel ?? 'N/A'
          } | ${item.currentManualEditLevel ?? 'N/A'} |`;
        })
        .join('\n')
    : '| - | - | - | - | - | - |';

  return `# AI Extraction POC Results Summary (Phase 8B)

本报告汇总 Phase 8B 的本地 AI 结构化数据提取 POC 结果。dry-run 只验证链路；live-run 才代表真实模型调用结果。

## 整体指标

- **runMode**: ${summary.runMode}
- **round**: ${summary.round ?? 'N/A'}
- **roundLabel**: ${summary.roundLabel}
- **realAiRun**: ${summary.realAiRun}
- **dryRunOnly**: ${summary.dryRunOnly}
- **样本总数**: ${summary.total}
- **AI 调用成功数量**: ${summary.successCount}
- **AI 调用失败数量**: ${summary.failedCount}
- **模型**: ${summary.models.length ? summary.models.join(', ') : 'N/A'}
- **平均耗时**: ${summary.avgDurationMs} ms
- **Token usage**: ${
    summary.avgInputTokens === null
      ? 'unavailable'
      : `input ${summary.avgInputTokens} / output ${summary.avgOutputTokens}`
  }

## Round 质量表

| toolName | lowInfoMode | schemaValid | confidence | requiredMissing | importantMissing | manualEditLevel | hallucinationRisk | pricingType | token | elapsedMs | notes |
|---|---|---|---:|---|---|---|---|---|---|---:|---|
${qualityRows}

## 缺失字段统计

${missingFields || '无字段缺失记录。'}

## Round ${summary.round ? summary.round - 1 : 'N/A'} vs Round ${
    summary.round ?? 'N/A'
  } 对比

| toolName | previousConfidence | currentConfidence | confidenceDelta | previousManualEditLevel | currentManualEditLevel |
|---|---:|---:|---:|---|---|
${comparisonRows}

## 结论

- **Prompt 是否改善 Claude**: ${summary.promptImprovedClaude}
- **输入构建器是否有效**: ${summary.inputBuilderEffective}
- **Cursor / ElevenLabs 是否从上一轮改善**: ${
    summary.cursorElevenLabsManualEditLevelImproved
  }
- **Cursor / ElevenLabs 是否保持 medium 或 low**: ${
    summary.cursorElevenLabsStableAtMediumOrBetter
  }
- **是否发现价格编造**: ${hasRisk(summary.results, 'priceFabricationRisk')}
- **是否发现 FAQ 编造**: ${hasRisk(summary.results, 'faqFabricationRisk')}
- **是否发现国内可用性乱断言**: ${hasRisk(
    summary.results,
    'chinaAvailabilityClaimRisk',
  )}
- **是否建议继续下一轮 live run**: ${summary.recommendNextLiveRun}
- **是否建议 PR #4 进入合并前最终自检**: ${summary.recommendPr4FinalSelfCheck}
- **是否建议合并 PR #4**: ${summary.recommendMergePr4}
- **是否仍不建议进入 Phase 8C / Phase 9**: ${!summary.recommendEnterPhase8cOr9}

当前结果不能直接入库、不能创建 Tool、不能自动发布。PR #4 应继续保持 Draft。`;
}

function hasRisk(results: PocRunResult[], key: keyof PocRunResult) {
  return results.some((result) => result[key] && result[key] !== 'low');
}
