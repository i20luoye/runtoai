import { z } from 'zod';

export const pricingTypeSchema = z.enum([
  'free',
  'freemium',
  'paid',
  'unknown',
]);

export const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const aiExtractionSchema = z.object({
  isAiTool: z.boolean(),
  name: z.string().nullable(),
  slug: z.string().nullable(),
  website: z.string().nullable(),
  shortDescription: z.string().nullable(),
  whatIs: z.string().nullable(),
  features: z.array(z.string()),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  pricingType: pricingTypeSchema,
  pricingSummary: z.string().nullable(),
  targetUsers: z.array(z.string()),
  useCases: z.array(z.string()),
  categorySuggestions: z.array(z.string()),
  tagSuggestions: z.array(z.string()),
  faqs: z.array(faqItemSchema),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  geoSummary: z.string().nullable(),
  answerSnippet: z.string().nullable(),
  confidenceScore: z.number().min(0).max(100),
  uncertainFields: z.array(z.string()),
  riskFlags: z.array(z.string()),
  sourceNotes: z.string().nullable(),
});

export type AiExtractionResult = z.infer<typeof aiExtractionSchema>;
