import { aiExtractionSchema } from './extraction-schema';
import { buildSystemPrompt } from './extraction-prompt';
import { evaluateExtractionResult } from './evaluate-result';

describe('AI Extraction POC Unit Tests', () => {
  describe('Extraction Schema Validation (Zod)', () => {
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
      pricingType: 'freemium',
      pricingSummary: '$20/month',
      targetUsers: ['Developers'],
      useCases: ['Testing code'],
      categorySuggestions: ['Testing'],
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

    it('should pass with a valid sample JSON', () => {
      const parsed = aiExtractionSchema.safeParse(validSample);
      expect(parsed.success).toBe(true);
    });

    it('should fail with an invalid pricingType', () => {
      const invalid = { ...validSample, pricingType: 'super-cheap' };
      const parsed = aiExtractionSchema.safeParse(invalid);
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        const error = (
          parsed as { error: { issues: Array<{ path: (string | number)[] }> } }
        ).error;
        const hasPricingTypeError = error.issues.some((err) =>
          err.path.includes('pricingType'),
        );
        expect(hasPricingTypeError).toBe(true);
      }
    });

    it('should pass with unknown pricingType', () => {
      const validWithUnknown = { ...validSample, pricingType: 'unknown' };
      const parsed = aiExtractionSchema.safeParse(validWithUnknown);
      expect(parsed.success).toBe(true);
    });

    it('should fail if confidenceScore is less than 0', () => {
      const invalid = { ...validSample, confidenceScore: -5 };
      const parsed = aiExtractionSchema.safeParse(invalid);
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        const error = (
          parsed as { error: { issues: Array<{ path: (string | number)[] }> } }
        ).error;
        const hasConfidenceError = error.issues.some((err) =>
          err.path.includes('confidenceScore'),
        );
        expect(hasConfidenceError).toBe(true);
      }
    });

    it('should fail if confidenceScore is greater than 100', () => {
      const invalid = { ...validSample, confidenceScore: 105 };
      const parsed = aiExtractionSchema.safeParse(invalid);
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        const error = (
          parsed as { error: { issues: Array<{ path: (string | number)[] }> } }
        ).error;
        const hasConfidenceError = error.issues.some((err) =>
          err.path.includes('confidenceScore'),
        );
        expect(hasConfidenceError).toBe(true);
      }
    });
  });

  describe('Prompt Constraints Validation', () => {
    it('should contain the specified strict instruction constraints', () => {
      const systemPrompt = buildSystemPrompt();

      // Constraints checks
      expect(systemPrompt).toContain('不确定返回 null / unknown');
      expect(systemPrompt).toContain('不要编造价格');
      expect(systemPrompt).toContain('只基于输入网页文本');
    });

    it('should not contain any API key or sensitive credentials', () => {
      const systemPrompt = buildSystemPrompt();
      expect(systemPrompt).not.toContain('AI_EXTRACTION_POC_API_KEY');
      expect(systemPrompt).not.toContain('Bearer');
    });
  });

  describe('Result Evaluation Logic', () => {
    const completeSample = {
      isAiTool: true,
      name: 'Ideal Tool',
      slug: 'ideal-tool',
      website: 'https://ideal.com',
      shortDescription: 'Ideal tool tagline',
      whatIs: 'Detailed description',
      features: ['A', 'B'],
      pros: ['fast'],
      cons: ['none'],
      pricingType: 'free' as const,
      pricingSummary: 'Totally free',
      targetUsers: ['Users'],
      useCases: ['Case A'],
      categorySuggestions: ['Category A'],
      tagSuggestions: ['Tag A'],
      faqs: [{ question: 'Q', answer: 'A' }],
      seoTitle: 'Ideal - Tool - RunToAI',
      seoDescription: 'Ideal is a great tool. Visit website for details.',
      geoSummary: 'Global',
      answerSnippet: 'Core answer',
      confidenceScore: 95,
      uncertainFields: [],
      riskFlags: [],
      sourceNotes: 'Verified',
    };

    it('should correctly identify missing fields', () => {
      const partialSample = {
        ...completeSample,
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
      const report = evaluateExtractionResult(completeSample);
      expect(report.manualEditLevel).toBe('low');
    });

    it('should assess medium manualEditLevel for minor missing or uncertain fields', () => {
      const mediumSample = {
        ...completeSample,
        pricingSummary: null, // missing medium field
        uncertainFields: ['pricingSummary'],
      };
      const report = evaluateExtractionResult(mediumSample);
      expect(report.manualEditLevel).toBe('medium');
    });

    it('should assess high manualEditLevel for critical missing fields or risk flags', () => {
      const poorSample = {
        ...completeSample,
        name: null, // critical missing field
      };
      const report1 = evaluateExtractionResult(poorSample);
      expect(report1.manualEditLevel).toBe('high');

      const flaggedSample = {
        ...completeSample,
        riskFlags: ['blocked_source'],
      };
      const report2 = evaluateExtractionResult(flaggedSample);
      expect(report2.manualEditLevel).toBe('high');
    });
  });
});
