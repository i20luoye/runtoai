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
  let only: string | null = null;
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
      only = args[i + 1];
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
  if (only) {
    filteredSamples = samples.filter(
      (s) => s.toolName.toLowerCase() === only.toLowerCase(),
    );
    console.log(`Filtering for sample: ${only}`);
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
        durationMs: 0,
        pricingType: mockParsed.pricingType,
        evaluation: evalReport,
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
          durationMs: aiRes.durationMs,
          inputTokens: aiRes.inputTokens,
          outputTokens: aiRes.outputTokens,
          pricingType: parsedData.pricingType,
          evaluation: evalReport,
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

run().catch((err) => {
  console.error('Execution failed:', err);
  process.exit(1);
});
