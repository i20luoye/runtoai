import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { buildAiInput } from './build-ai-input';
import { aiExtractionSchema } from './extraction-schema';
import { buildSystemPrompt } from './extraction-prompt';
import { evaluateExtractionResult } from './evaluate-result';
import { assessQuality, resolveOutputDir } from './run-ai-extraction-poc';
import { generateReports } from './report';

describe('AI Extraction POC Unit Tests', () => {
  const validSample = {
    isAiTool: true,
    name: 'Test Tool',
    slug: 'test-tool',
    website: 'https://testtool.com',
    shortDescription: 'A tool for testing.',
    whatIs: 'This is a long description of the test tool.',
    features: ['Feature A', 'Feature B'],
    pros: ['Fast'],
    cons: ['Expensive'],
    pricingType: 'freemium' as const,
    pricingSummary: '$20/month',
    targetUsers: ['Developers'],
    useCases: ['Testing code'],
    categorySuggestions: ['AI 编程开发'],
    tagSuggestions: ['Test'],
    faqs: [{ question: 'Q1', answer: 'A1' }],
    seoTitle: 'Test Tool - Testing - RunToAI',
    seoDescription:
      'Test Tool is a code testing tool. Visit website to learn more.',
    geoSummary: 'Global',
    answerSnippet: 'Test Tool is for testing.',
    confidenceScore: 90,
    uncertainFields: [],
    riskFlags: [],
    sourceNotes: 'Tested successfully.',
  };

  describe('Extraction Schema Validation (Zod)', () => {
    it('should pass with a valid sample JSON', () => {
      const parsed = aiExtractionSchema.safeParse(validSample);
      expect(parsed.success).toBe(true);
    });

    it('should fail with an invalid pricingType', () => {
      const invalid = { ...validSample, pricingType: 'super-cheap' };
      const parsed = aiExtractionSchema.safeParse(invalid);

      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        expect(
          parsed.error.issues.some((err) => err.path.includes('pricingType')),
        ).toBe(true);
      }
    });

    it('should pass with unknown pricingType', () => {
      const validWithUnknown = { ...validSample, pricingType: 'unknown' };
      const parsed = aiExtractionSchema.safeParse(validWithUnknown);
      expect(parsed.success).toBe(true);
    });

    it('should fail if confidenceScore is outside 0-100', () => {
      for (const confidenceScore of [-5, 105]) {
        const invalid = { ...validSample, confidenceScore };
        const parsed = aiExtractionSchema.safeParse(invalid);

        expect(parsed.success).toBe(false);
        if (!parsed.success) {
          expect(
            parsed.error.issues.some((err) =>
              err.path.includes('confidenceScore'),
            ),
          ).toBe(true);
        }
      }
    });
  });

  describe('Prompt Constraints Validation', () => {
    it('should contain the specified strict instruction constraints', () => {
      const systemPrompt = buildSystemPrompt();

      expect(systemPrompt).toContain('只基于输入网页文本');
      expect(systemPrompt).toContain('不确定返回 null / unknown / 空数组');
      expect(systemPrompt).toContain('不要编造价格');
      expect(systemPrompt).toContain('不要编造国内可用性');
    });

    it('should constrain category suggestions to RunToAI categories', () => {
      const systemPrompt = buildSystemPrompt();

      expect(systemPrompt).toContain('AI 聊天助手');
      expect(systemPrompt).toContain('AI 编程开发');
      expect(systemPrompt).toContain('AI 自动化 Agent');
      expect(systemPrompt).toContain('categorySuggestions 最多输出 1-3 个');
    });

    it('should require minimum usable fields for low-information pages', () => {
      const systemPrompt = buildSystemPrompt();

      expect(systemPrompt).toContain('低信息页面也要输出最小可用字段');
      expect(systemPrompt).toContain('targetUsers');
      expect(systemPrompt).toContain('sourceNotes');
    });

    it('should not contain any API key or sensitive credentials', () => {
      const systemPrompt = buildSystemPrompt();
      expect(systemPrompt).not.toContain('AI_EXTRACTION_POC_API_KEY');
      expect(systemPrompt).not.toContain('Bearer');
    });
  });

  describe('Result Evaluation Logic', () => {
    it('should correctly identify missing fields', () => {
      const partialSample = {
        ...validSample,
        shortDescription: null,
        features: [],
        pricingSummary: '',
      };

      const report = evaluateExtractionResult(partialSample);

      expect(report.missingFields).toContain('shortDescription');
      expect(report.missingFields).toContain('features');
      expect(report.missingFields).toContain('pricingSummary');
    });

    it('should assess low manualEditLevel for complete tools', () => {
      const report = evaluateExtractionResult(validSample);
      expect(report.manualEditLevel).toBe('low');
    });

    it('should assess medium manualEditLevel for optional missing or uncertain fields', () => {
      const mediumSample = {
        ...validSample,
        pricingSummary: null,
        uncertainFields: ['pricingSummary'],
      };

      const report = evaluateExtractionResult(mediumSample);

      expect(report.manualEditLevel).toBe('medium');
    });

    it('should not assess high manualEditLevel only because optional fields are missing', () => {
      const optionalMissingSample = {
        ...validSample,
        pros: [],
        cons: [],
        faqs: [],
        geoSummary: null,
        answerSnippet: null,
        pricingSummary: null,
        sourceNotes: null,
        uncertainFields: ['pricingSummary', 'faqs'],
      };

      const report = evaluateExtractionResult(optionalMissingSample);

      expect(report.requiredMissingFields).toEqual([]);
      expect(report.optionalMissingFields).toEqual(
        expect.arrayContaining([
          'pros',
          'cons',
          'faqs',
          'geoSummary',
          'answerSnippet',
          'pricingSummary',
          'sourceNotes',
        ]),
      );
      expect(report.manualEditLevel).toBe('medium');
    });

    it('should split missing fields into required, important, and optional groups', () => {
      const groupedMissingSample = {
        ...validSample,
        whatIs: null,
        features: [],
        faqs: [],
      };

      const report = evaluateExtractionResult(groupedMissingSample);

      expect(report.requiredMissingFields).toContain('whatIs');
      expect(report.importantMissingFields).toContain('features');
      expect(report.optionalMissingFields).toContain('faqs');
      expect(report.manualEditLevel).toBe('high');
    });

    it('should accept category suggestions with minor spacing differences', () => {
      const report = evaluateExtractionResult({
        ...validSample,
        categorySuggestions: ['AI音频语音'],
        confidenceScore: 80,
      });

      expect(report.manualEditLevel).toBe('low');
    });

    it('should assess high manualEditLevel for critical missing fields or risk flags', () => {
      const poorSample = {
        ...validSample,
        name: null,
      };
      const report1 = evaluateExtractionResult(poorSample);
      expect(report1.manualEditLevel).toBe('high');

      const flaggedSample = {
        ...validSample,
        riskFlags: ['blocked_source'],
      };
      const report2 = evaluateExtractionResult(flaggedSample);
      expect(report2.manualEditLevel).toBe('high');
    });
  });

  describe('Quality Risk Heuristics', () => {
    it('should not treat unsupported availability absence notes as China availability claims', () => {
      const quality = assessQuality(
        {
          ...validSample,
          features: [],
          faqs: [],
          pricingType: 'unknown',
          pricingSummary: null,
          geoSummary: null,
          sourceNotes: '官方页面未提及中文支持或国内可用性。',
        },
        'Official page content without geography availability details.',
      );

      expect(quality.chinaAvailabilityClaimRisk).toBe('low');
      expect(quality.hallucinationRisk).toBe('low');
    });
  });

  describe('POC output routing', () => {
    it('should route dry-run output away from live-run output by default', () => {
      const root = 'docs/current/phase-8b-ai-extraction-poc-results';

      expect(resolveOutputDir(root, true)).toBe(`${root}/dry-run`);
      expect(resolveOutputDir(root, false)).toBe(`${root}/live-run-round-1`);
    });

    it('should respect explicit output directory', () => {
      const root = 'docs/current/phase-8b-ai-extraction-poc-results';
      const explicit =
        'docs/current/phase-8b-ai-extraction-poc-results/live-run-round-2';

      expect(resolveOutputDir(root, false, explicit)).toBe(explicit);
    });
  });

  describe('AI input builder', () => {
    it('should build a lowInfoMode package using metadata and fallback text', () => {
      const aiInput = buildAiInput({
        sample: {
          toolName: 'Claude',
          websiteUrl: 'https://claude.ai',
          readableText: 'Short body',
          fallbackVisibleText:
            'Claude is Anthropic AI for problem solvers. It can analyze data and write code.',
          metadata: {
            title: 'Claude',
            metaDescription:
              "Claude is Anthropic's AI, built for problem solvers.",
            canonicalUrl: 'https://claude.ai',
            jsonLdCount: 1,
          },
        },
        crawlerSummary: {
          aiInputQuality: 'poor',
          difficulty: 'low',
          notes: 'Minimalist landing page',
        },
        maxInputChars: 1200,
      });

      expect(aiInput.lowInfoMode).toBe(true);
      expect(aiInput.text).toContain('[metadata]');
      expect(aiInput.text).toContain('[fallback visible text]');
      expect(aiInput.composition.metadataUsed).toBe(true);
      expect(aiInput.composition.fallbackVisibleTextUsed).toBe(true);
      expect(aiInput.composition.readabilityTextUsed).toBe(true);
      expect(aiInput.text.length).toBeLessThanOrEqual(1200);
    });

    it('should preserve normal mode when readable text is sufficient', () => {
      const readableText = 'Useful content. '.repeat(200);
      const aiInput = buildAiInput({
        sample: {
          toolName: 'Cursor',
          websiteUrl: 'https://cursor.com',
          readableText,
          fallbackVisibleText: 'fallback text. '.repeat(150),
          metadata: {
            title: 'Cursor',
            metaDescription: 'AI coding agent',
          },
        },
        crawlerSummary: {
          aiInputQuality: 'good',
          difficulty: 'low',
        },
        maxInputChars: 5000,
      });

      expect(aiInput.lowInfoMode).toBe(false);
      expect(aiInput.composition.fallbackVisibleTextUsed).toBe(false);
    });

    it('should preserve normal mode when readable text is sufficient even if fallback is short', () => {
      const readableText = 'Useful content. '.repeat(100); // 1600 chars (>= 800)
      const aiInput = buildAiInput({
        sample: {
          toolName: 'Cursor',
          websiteUrl: 'https://cursor.com',
          readableText,
          fallbackVisibleText: 'Short fallback', // 14 chars (< 1500)
          metadata: {
            title: 'Cursor',
            metaDescription: 'AI coding agent',
          },
        },
        crawlerSummary: {
          aiInputQuality: 'good',
          difficulty: 'low',
        },
        maxInputChars: 5000,
      });

      expect(aiInput.lowInfoMode).toBe(false);
      expect(aiInput.composition.fallbackVisibleTextUsed).toBe(false);
    });
  });

  describe('Round report metadata', () => {
    it('should write lowInfoMode and input composition into summary json', () => {
      const outputDir = fs.mkdtempSync(
        path.join(os.tmpdir(), 'runtoai-poc-report-'),
      );

      generateReports(
        [
          {
            toolName: 'Claude',
            websiteUrl: 'https://claude.ai',
            dryRun: false,
            success: true,
            schemaValid: true,
            durationMs: 10,
            inputTokens: 100,
            outputTokens: 50,
            pricingType: 'unknown',
            evaluation: evaluateExtractionResult({
              ...validSample,
              name: 'Claude',
              slug: 'claude',
              website: 'https://claude.ai',
              pricingType: 'unknown',
              categorySuggestions: ['AI 聊天助手'],
            }),
            hallucinationRisk: 'low',
            priceFabricationRisk: 'low',
            faqFabricationRisk: 'low',
            chinaAvailabilityClaimRisk: 'low',
            inputSummary: {
              lowInfoMode: true,
              metadataUsed: true,
              headingsUsed: false,
              readabilityTextUsed: true,
              fallbackVisibleTextUsed: true,
              jsonLdUsed: true,
              readableTextLength: 100,
              fallbackVisibleTextLength: 500,
            },
          },
        ],
        outputDir,
      );

      const summary = JSON.parse(
        fs.readFileSync(path.join(outputDir, 'summary.json'), 'utf8'),
      ) as { results: Array<{ inputSummary?: { lowInfoMode: boolean } }> };

      expect(summary.results[0].inputSummary?.lowInfoMode).toBe(true);
    });
  });
});
