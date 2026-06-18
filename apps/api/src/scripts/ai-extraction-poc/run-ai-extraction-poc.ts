import * as fs from 'fs';
import * as path from 'path';
import { getAiConfig, callAiCompletion } from './ai-client';
import { buildSystemPrompt, buildUserPrompt } from './extraction-prompt';
import { aiExtractionSchema, AiExtractionResult } from './extraction-schema';
import { loadPocInputs } from './load-inputs';
import { evaluateExtractionResult } from './evaluate-result';
import { generateReports, PocRunResult } from './report';

async function run() {
  console.log('=== Starting RunToAI AI Extraction POC ===');

  // 1. Parse Arguments
  const args = process.argv.slice(2);
  let dryRun = false;
  let limit = 20;
  let only: string[] | null = null;
  let inputDir = path.resolve(
    __dirname,
    '../../../../../docs/current/phase-8a-crawler-poc-results/raw',
  );
  let outputDir = path.resolve(
    __dirname,
    '../../../../../docs/current/phase-8b-ai-extraction-poc-results',
  );

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--dry-run') {
      dryRun = true;
    } else if (args[i] === '--limit' && args[i + 1]) {
      limit = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--only' && args[i + 1]) {
      only = args[i + 1]
        .split(/[,\s]+/)
        .map((item) => item.trim())
        .filter(Boolean);
      i++;
    } else if (args[i] === '--input' && args[i + 1]) {
      inputDir = path.resolve(args[i + 1]);
      i++;
    } else if (args[i] === '--output' && args[i + 1]) {
      outputDir = path.resolve(args[i + 1]);
      i++;
    }
  }

  // 2. Load Config & Inputs
  const config = getAiConfig();
  console.log(`AI Config Loaded:`);
  console.log(`- Provider: ${config.provider}`);
  console.log(`- Model: ${config.model}`);
  console.log(`- Max Input Chars: ${config.maxInputChars}`);
  console.log(`- Timeout: ${config.timeoutMs}ms`);
  console.log(`- API Key present: ${config.apiKey ? 'YES' : 'NO'}`);

  // Force dryRun if API Key is missing
  if (!config.apiKey && !dryRun) {
    console.log('No API Key detected. Forcing dry-run mode.');
    dryRun = true;
  }

  const samples = loadPocInputs(inputDir);
  if (samples.length === 0) {
    console.error(`No inputs found in raw directory: ${inputDir}`);
    process.exit(1);
  }

  // Filter & Limit
  let filteredSamples = samples;
  if (only?.length) {
    const onlySet = new Set(only.map((item) => item.toLowerCase()));
    filteredSamples = samples.filter((s) =>
      onlySet.has(s.toolName.toLowerCase()),
    );
    console.log(`Filtering for samples: ${only.join(', ')}`);
  }
  filteredSamples = filteredSamples.slice(0, limit);
  console.log(`Loaded ${filteredSamples.length} samples for extraction.`);

  // Ensure output directory exists
  const outputsDir = path.join(outputDir, 'outputs');
  fs.mkdirSync(outputsDir, { recursive: true });

  const runResults: PocRunResult[] = [];

  // 3. Process each sample
  for (const sample of filteredSamples) {
    const toolNameLower = sample.toolName.toLowerCase().replace(/\s+/g, '_');
    console.log(`\nProcessing: [${sample.toolName}]`);

    // Truncate text content if necessary
    let textToUse = sample.readableText;
    if (textToUse.length > config.maxInputChars) {
      console.log(
        `- Input text length (${textToUse.length}) exceeds limit. Truncating to ${config.maxInputChars} chars.`,
      );
      textToUse =
        textToUse.slice(0, config.maxInputChars) + '\n[...Text Truncated...]';
    }

    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt(
      sample.toolName,
      sample.websiteUrl,
      textToUse,
      sample.metadata,
    );

    // Save prompt file (ignored by git)
    const promptPath = path.join(outputsDir, `${toolNameLower}.prompt.txt`);
    fs.writeFileSync(
      promptPath,
      `=== SYSTEM PROMPT ===\n\n${systemPrompt}\n\n=== USER PROMPT ===\n\n${userPrompt}`,
      'utf8',
    );
    console.log(`- Prompt saved to: ${promptPath}`);

    if (dryRun) {
      console.log(`- [Dry-Run] Skipped AI call.`);

      // Mock result for verification of schema & evaluator
      const mockParsed: AiExtractionResult = {
        isAiTool: true,
        name: sample.toolName,
        slug: sample.toolName.toLowerCase().replace(/\s+/g, '-'),
        website: sample.websiteUrl,
        shortDescription: `A premium AI tool for ${sample.toolName}.`,
        whatIs: `Detailed overview of ${sample.toolName} based on mock web content.`,
        features: ['Smart Auto-Complete', 'Multi-Language Support'],
        pros: ['Very fast response', 'High accuracy'],
        cons: ['Requires internet connection'],
        pricingType: 'freemium',
        pricingSummary: 'Free tier available, premium plans start at $15/mo.',
        targetUsers: ['Developers', 'Professionals'],
        useCases: ['Code assistance', 'Text summarization'],
        categorySuggestions: ['AI Assistants'],
        tagSuggestions: ['Efficiency', 'Productivity'],
        faqs: [
          {
            question: `What is ${sample.toolName}?`,
            answer: `${sample.toolName} is a mock utility.`,
          },
        ],
        seoTitle: `${sample.toolName} - AI Tool - RunToAI`,
        seoDescription: `${sample.toolName} is a mock AI tool. Discover features, pros, cons, and pricing on RunToAI.`,
        geoSummary: 'Global accessibility.',
        answerSnippet: `${sample.toolName} helps users perform tasks efficiently.`,
        confidenceScore: 95,
        uncertainFields: [],
        riskFlags: [],
        sourceNotes: 'Mocked dry-run result.',
      };

      // Validate mock data against Schema
      const schemaParse = aiExtractionSchema.safeParse(mockParsed);
      const schemaValid = schemaParse.success;
      if (!schemaParse.success) {
        console.error(
          `- Zod schema check failed on mock data:`,
          schemaParse.error.issues,
        );
      }

      const evalReport = evaluateExtractionResult(mockParsed);

      // Save parsed mock data
      const parsedPath = path.join(outputsDir, `${toolNameLower}.parsed.json`);
      fs.writeFileSync(parsedPath, JSON.stringify(mockParsed, null, 2), 'utf8');

      runResults.push({
        toolName: sample.toolName,
        websiteUrl: sample.websiteUrl,
        dryRun: true,
        success: true,
        schemaValid,
        modelNameUsed: 'mock-dry-run',
        durationMs: 0,
        pricingType: mockParsed.pricingType,
        evaluation: evalReport,
        hallucinationRisk: 'low',
        hallucinationNotes: ['Mock dry-run output; not a real model result.'],
        priceFabricationRisk: 'low',
        faqFabricationRisk: 'low',
        chinaAvailabilityClaimRisk: 'low',
        promptAdjustmentSuggested: false,
        notes: 'Dry-run mocked output',
      });
    } else {
      // Real AI Call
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

      // Save raw response (ignored by git)
      const rawPath = path.join(outputsDir, `${toolNameLower}.raw.json`);
      fs.writeFileSync(rawPath, aiRes.rawResponse || '', 'utf8');

      // Attempt parsing
      try {
        const parsedJson = JSON.parse(aiRes.rawResponse || '{}') as unknown;
        const schemaParseResult = aiExtractionSchema.safeParse(parsedJson);

        if (!schemaParseResult.success) {
          throw new Error(
            `Zod parsing errors: ${JSON.stringify(schemaParseResult.error.format())}`,
          );
        }

        const parsedData = schemaParseResult.data;
        const evalReport = evaluateExtractionResult(parsedData);
        const qualityCheck = assessQuality(parsedData, sample.readableText);

        // Save parsed JSON
        const parsedPath = path.join(
          outputsDir,
          `${toolNameLower}.parsed.json`,
        );
        fs.writeFileSync(
          parsedPath,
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
          evaluation: evalReport,
          ...qualityCheck,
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
          error: `Parse error: ${errorMsg}`,
        });
      }
    }
  }

  // 4. Generate Reports
  console.log(`\nGenerating reports...`);
  generateReports(runResults, outputDir);
  console.log(`Reports generated at: ${outputDir}`);
  console.log(`=== AI Extraction POC Complete ===`);
}

function assessQuality(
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
    /(\$|usd|price|pricing|plan|free|trial|month|annual|pricing)/i.test(
      sourceText,
    );
  const resultMentionsPrice =
    result.pricingSummary !== null &&
    /(\$|usd|price|pricing|plan|free|trial|month|annual)/i.test(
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
    !/(faq|frequently asked|question|help|support)/i.test(sourceText)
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
  ].some((value) => /(中国|国内|大陆|china|mainland)/i.test(value ?? ''));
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

run().catch((err) => {
  console.error('Execution failed:', err);
  process.exit(1);
});
