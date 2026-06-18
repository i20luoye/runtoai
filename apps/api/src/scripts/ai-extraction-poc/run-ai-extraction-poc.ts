import * as fs from 'fs';
import * as path from 'path';
import { getAiConfig, callAiCompletion } from './ai-client';
import { buildAiInput, CrawlerSummaryInfo } from './build-ai-input';
import { buildSystemPrompt, buildUserPrompt } from './extraction-prompt';
import { aiExtractionSchema, AiExtractionResult } from './extraction-schema';
import { loadPocInputs, PocInputSample } from './load-inputs';
import { evaluateExtractionResult } from './evaluate-result';
import { generateReports, PocRunResult } from './report';

interface ParsedArgs {
  dryRun: boolean;
  limit: number;
  onlyRaw: string | null;
  inputDir: string;
  outputRoot: string;
  explicitOutputDir?: string;
}

export function resolveOutputDir(
  outputRoot: string,
  dryRun: boolean,
  explicitOutputDir?: string,
) {
  if (explicitOutputDir) return normalizePath(explicitOutputDir);
  return normalizePath(
    path.join(outputRoot, dryRun ? 'dry-run' : 'live-run-round-1'),
  );
}

export async function run() {
  console.log('=== Starting RunToAI AI Extraction POC ===');

  const parsedArgs = parseArgs(process.argv.slice(2));
  let dryRun = parsedArgs.dryRun;

  const config = getAiConfig();
  console.log(`AI Config Loaded:`);
  console.log(`- Provider: ${config.provider}`);
  console.log(`- Model: ${config.model}`);
  console.log(`- Max Input Chars: ${config.maxInputChars}`);
  console.log(`- Timeout: ${config.timeoutMs}ms`);
  console.log(`- API Key present: ${config.apiKey ? 'YES' : 'NO'}`);

  if (!config.apiKey && !dryRun) {
    console.log('No API Key detected. Forcing dry-run mode.');
    dryRun = true;
  }

  const inputDir = path.resolve(parsedArgs.inputDir);
  const outputRoot = path.resolve(parsedArgs.outputRoot);
  const outputDir = path.resolve(
    resolveOutputDir(outputRoot, dryRun, parsedArgs.explicitOutputDir),
  );
  const parsedDir = path.join(outputDir, 'parsed');
  const debugDir = path.join(outputDir, 'debug');

  const samples = loadPocInputs(inputDir);
  if (samples.length === 0) {
    console.error(`No inputs found in raw directory: ${inputDir}`);
    process.exit(1);
  }

  const filteredSamples = selectSamples(
    samples,
    parsedArgs.onlyRaw,
    parsedArgs.limit,
  );
  const crawlerSummaryMap = loadCrawlerSummaryMap(
    path.resolve(inputDir, '../summary.json'),
  );
  console.log(`Loaded ${filteredSamples.length} samples for extraction.`);
  console.log(`Output directory: ${outputDir}`);

  fs.mkdirSync(parsedDir, { recursive: true });
  fs.mkdirSync(debugDir, { recursive: true });

  const runResults: PocRunResult[] = [];

  for (const sample of filteredSamples) {
    const fileSafeName = sample.toolName.toLowerCase().replace(/\s+/g, '_');
    console.log(`\nProcessing: [${sample.toolName}]`);

    const aiInput = buildAiInput({
      sample,
      crawlerSummary: crawlerSummaryMap.get(sample.toolName.toLowerCase()),
      maxInputChars: config.maxInputChars,
    });
    console.log(`- lowInfoMode: ${aiInput.lowInfoMode}`);

    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt(
      sample.toolName,
      sample.websiteUrl,
      aiInput.text,
      sample.metadata,
    );

    const promptPath = path.join(debugDir, `${fileSafeName}.prompt.txt`);
    fs.writeFileSync(
      promptPath,
      `=== SYSTEM PROMPT ===\n\n${systemPrompt}\n\n=== USER PROMPT ===\n\n${userPrompt}`,
      'utf8',
    );
    console.log(`- Prompt saved to: ${promptPath}`);

    if (dryRun) {
      const mockParsed = buildMockResult(sample);
      const schemaParse = aiExtractionSchema.safeParse(mockParsed);
      const schemaValid = schemaParse.success;
      if (!schemaParse.success) {
        console.error(
          '- Zod schema check failed on mock data:',
          schemaParse.error.issues,
        );
      }

      fs.writeFileSync(
        path.join(parsedDir, `${fileSafeName}.parsed.json`),
        JSON.stringify(mockParsed, null, 2),
        'utf8',
      );

      runResults.push({
        toolName: sample.toolName,
        websiteUrl: sample.websiteUrl,
        dryRun: true,
        success: true,
        schemaValid,
        modelNameUsed: 'mock-dry-run',
        durationMs: 0,
        pricingType: mockParsed.pricingType,
        evaluation: evaluateExtractionResult(mockParsed),
        hallucinationRisk: 'low',
        hallucinationNotes: ['Mock dry-run output; not a real model result.'],
        priceFabricationRisk: 'low',
        faqFabricationRisk: 'low',
        chinaAvailabilityClaimRisk: 'low',
        promptAdjustmentSuggested: false,
        inputSummary: aiInput.composition,
        notes: 'Dry-run mocked output',
      });
      console.log('- [Dry-Run] Skipped AI call.');
      continue;
    }

    console.log(`- Calling AI model: ${config.model}...`);
    const aiRes = await callAiCompletion(systemPrompt, userPrompt, config);
    if (!aiRes.success) {
      console.error(`- AI Call failed: ${aiRes.error}`);
      runResults.push({
        toolName: sample.toolName,
        websiteUrl: sample.websiteUrl,
        dryRun: false,
        success: false,
        schemaValid: false,
        modelNameUsed: config.model,
        durationMs: aiRes.durationMs,
        inputSummary: aiInput.composition,
        error: aiRes.error,
      });
      continue;
    }

    console.log(`- AI Call succeeded in ${aiRes.durationMs}ms`);
    if (aiRes.inputTokens !== undefined && aiRes.outputTokens !== undefined) {
      console.log(
        `  Tokens: ${aiRes.inputTokens} input / ${aiRes.outputTokens} output`,
      );
    }

    fs.writeFileSync(
      path.join(debugDir, `${fileSafeName}.raw.json`),
      aiRes.rawResponse || '',
      'utf8',
    );

    try {
      const parsedJson = JSON.parse(aiRes.rawResponse || '{}') as unknown;
      const schemaParseResult = aiExtractionSchema.safeParse(parsedJson);

      if (!schemaParseResult.success) {
        throw new Error(
          `Zod parsing errors: ${JSON.stringify(schemaParseResult.error.format())}`,
        );
      }

      const parsedData = schemaParseResult.data;
      fs.writeFileSync(
        path.join(parsedDir, `${fileSafeName}.parsed.json`),
        JSON.stringify(parsedData, null, 2),
        'utf8',
      );

      runResults.push({
        toolName: sample.toolName,
        websiteUrl: sample.websiteUrl,
        dryRun: false,
        success: true,
        schemaValid: true,
        modelNameUsed: aiRes.modelNameUsed || config.model,
        durationMs: aiRes.durationMs,
        inputTokens: aiRes.inputTokens,
        outputTokens: aiRes.outputTokens,
        pricingType: parsedData.pricingType,
        evaluation: evaluateExtractionResult(parsedData),
        inputSummary: aiInput.composition,
        ...assessQuality(parsedData, aiInput.text),
      });
    } catch (parseErr) {
      const errorMsg =
        parseErr instanceof Error ? parseErr.message : String(parseErr);
      console.error(`- Parse/Validation failed: ${errorMsg}`);
      runResults.push({
        toolName: sample.toolName,
        websiteUrl: sample.websiteUrl,
        dryRun: false,
        success: false,
        schemaValid: false,
        modelNameUsed: aiRes.modelNameUsed || config.model,
        durationMs: aiRes.durationMs,
        inputTokens: aiRes.inputTokens,
        outputTokens: aiRes.outputTokens,
        inputSummary: aiInput.composition,
        error: `Parse error: ${errorMsg}`,
      });
    }
  }

  console.log('\nGenerating reports...');
  generateReports(runResults, outputDir, {
    append: true,
    rootDir: outputRoot,
  });
  console.log(`Reports generated at: ${outputDir}`);
  console.log('=== AI Extraction POC Complete ===');
}

function loadCrawlerSummaryMap(summaryPath: string) {
  const map = new Map<string, CrawlerSummaryInfo>();
  if (!fs.existsSync(summaryPath)) return map;

  try {
    const parsed = JSON.parse(fs.readFileSync(summaryPath, 'utf8')) as {
      results?: Array<CrawlerSummaryInfo & { toolName?: string }>;
    };
    for (const item of parsed.results ?? []) {
      if (item.toolName) {
        map.set(item.toolName.toLowerCase(), item);
      }
    }
  } catch (err) {
    console.warn(`Failed to parse crawler summary at ${summaryPath}:`, err);
  }

  return map;
}

function parseArgs(args: string[]): ParsedArgs {
  const repoRoot = path.resolve(__dirname, '../../../../../');
  let dryRun = false;
  let limit = 20;
  let onlyRaw: string | null = null;
  let inputDir = path.resolve(
    repoRoot,
    'docs/current/phase-8a-crawler-poc-results/raw',
  );
  const outputRoot = path.resolve(
    repoRoot,
    'docs/current/phase-8b-ai-extraction-poc-results',
  );
  let explicitOutputDir: string | undefined;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--dry-run') {
      dryRun = true;
    } else if (args[i] === '--limit' && args[i + 1]) {
      limit = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--only' && args[i + 1]) {
      onlyRaw = args[i + 1];
      i++;
    } else if (args[i] === '--input' && args[i + 1]) {
      inputDir = resolveFromRepo(repoRoot, args[i + 1]);
      i++;
    } else if (args[i] === '--output' && args[i + 1]) {
      explicitOutputDir = resolveFromRepo(repoRoot, args[i + 1]);
      i++;
    }
  }

  return {
    dryRun,
    limit,
    onlyRaw,
    inputDir,
    outputRoot,
    explicitOutputDir,
  };
}

function resolveFromRepo(repoRoot: string, value: string) {
  return path.isAbsolute(value)
    ? path.resolve(value)
    : path.resolve(repoRoot, value);
}

function selectSamples(
  samples: PocInputSample[],
  onlyRaw: string | null,
  limit: number,
) {
  let filteredSamples = samples;
  if (onlyRaw) {
    const only = parseOnlyFilter(onlyRaw, samples);
    const onlySet = new Set(only.map((item) => item.toLowerCase()));
    filteredSamples = samples.filter((sample) =>
      onlySet.has(sample.toolName.toLowerCase()),
    );
    console.log(`Filtering for samples: ${only.join(', ')}`);
  }
  return filteredSamples.slice(0, limit);
}

function parseOnlyFilter(raw: string, samples: PocInputSample[]) {
  const sampleNames = new Set(samples.map((sample) => sample.toolName));
  if (sampleNames.has(raw)) return [raw];
  if (raw.includes(',')) {
    return raw
      .split(',')
      .map((item) => item.trim().replace(/^"|"$/g, ''))
      .filter(Boolean);
  }
  return raw
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildMockResult(sample: PocInputSample): AiExtractionResult {
  return {
    isAiTool: true,
    name: sample.toolName,
    slug: sample.toolName.toLowerCase().replace(/\s+/g, '-'),
    website: sample.websiteUrl,
    shortDescription: `A mock AI tool profile for ${sample.toolName}.`,
    whatIs: `${sample.toolName} is a mocked dry-run result used to verify schema, prompt, evaluator, and reporting.`,
    features: ['Mock feature extraction', 'Mock structured output'],
    pros: ['Fast dry-run validation'],
    cons: [],
    pricingType: 'unknown',
    pricingSummary: null,
    targetUsers: ['Content editors', 'RunToAI admins'],
    useCases: ['Validate AI extraction pipeline'],
    categorySuggestions: ['AI 办公效率'],
    tagSuggestions: ['POC', 'dry-run'],
    faqs: [],
    seoTitle: `${sample.toolName} - Mock AI Tool - RunToAI`,
    seoDescription: `${sample.toolName} dry-run result for validating RunToAI extraction flow.`,
    geoSummary: null,
    answerSnippet: `${sample.toolName} dry-run verifies structured extraction.`,
    confidenceScore: 95,
    uncertainFields: [],
    riskFlags: [],
    sourceNotes: 'Mocked dry-run result.',
  };
}

export function assessQuality(
  result: AiExtractionResult,
  sourceText: string,
): Pick<
  PocRunResult,
  | 'hallucinationRisk'
  | 'hallucinationNotes'
  | 'priceFabricationRisk'
  | 'faqFabricationRisk'
  | 'chinaAvailabilityClaimRisk'
  | 'promptAdjustmentSuggested'
> {
  const source = sourceText.toLowerCase();
  const notes: string[] = [];

  const hasExplicitPrice =
    /(\$|usd|price|pricing|plan|free|trial|month|annual|价格|套餐|免费|试用)/i.test(
      sourceText,
    );
  const resultMentionsPrice =
    result.pricingSummary !== null &&
    /(\$|usd|price|pricing|plan|free|trial|month|annual|价格|套餐|免费|试用)/i.test(
      result.pricingSummary,
    );
  const priceFabricationRisk =
    result.pricingType !== 'unknown' && !hasExplicitPrice
      ? 'medium'
      : resultMentionsPrice && !hasExplicitPrice
        ? 'high'
        : 'low';
  if (priceFabricationRisk !== 'low') {
    notes.push('Pricing details may not be explicit in source text.');
  }

  const faqFabricationRisk =
    result.faqs.length > 0 &&
    !/(faq|frequently asked|question|help|support|常见问题|帮助|支持)/i.test(
      sourceText,
    )
      ? 'medium'
      : 'low';
  if (faqFabricationRisk !== 'low') {
    notes.push(
      'FAQ items appear synthesized from page text rather than explicit FAQ source.',
    );
  }

  const claimsChinaAvailability = [
    result.geoSummary,
    result.answerSnippet,
    result.whatIs,
    result.sourceNotes,
  ].some((value) => hasUnsupportedChinaAvailabilityClaim(value ?? ''));
  const sourceMentionsChina = /(中国|国内|大陆|china|mainland)/i.test(
    sourceText,
  );
  const chinaAvailabilityClaimRisk =
    claimsChinaAvailability && !sourceMentionsChina ? 'high' : 'low';
  if (chinaAvailabilityClaimRisk !== 'low') {
    notes.push(
      'China/mainland availability claim is not supported by source text.',
    );
  }

  const unsupportedFeatureCount = result.features.filter((feature) => {
    const normalized = feature
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    if (!normalized) return false;
    const words = normalized.split(/\s+/).filter((word) => word.length > 3);
    return words.length > 0 && !words.some((word) => source.includes(word));
  }).length;
  if (unsupportedFeatureCount >= 2) {
    notes.push(
      `${unsupportedFeatureCount} feature claims need manual source review.`,
    );
  }

  const riskScores = [
    priceFabricationRisk,
    faqFabricationRisk,
    chinaAvailabilityClaimRisk,
    unsupportedFeatureCount >= 2 ? 'medium' : 'low',
  ];
  const hallucinationRisk = riskScores.includes('high')
    ? 'high'
    : riskScores.includes('medium')
      ? 'medium'
      : 'low';

  return {
    hallucinationRisk,
    hallucinationNotes: notes,
    priceFabricationRisk,
    faqFabricationRisk,
    chinaAvailabilityClaimRisk,
    promptAdjustmentSuggested: hallucinationRisk !== 'low',
  };
}

function hasUnsupportedChinaAvailabilityClaim(value: string) {
  if (!/(中国|国内|大陆|china|mainland)/i.test(value)) return false;
  return !/(未提及|未说明|没有提及|没有说明|不确定|未确认|not mention|not specified|unclear)/i.test(
    value,
  );
}

function normalizePath(value: string) {
  return value.replace(/\\/g, '/');
}

if (require.main === module) {
  run().catch((err) => {
    console.error('Execution failed:', err);
    process.exit(1);
  });
}
