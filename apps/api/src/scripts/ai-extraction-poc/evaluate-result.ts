import { AiExtractionResult } from './extraction-schema';
import { RUNTOAI_CATEGORY_CANDIDATES } from './poc-taxonomy';

const REQUIRED_FIELDS: Array<keyof AiExtractionResult> = [
  'isAiTool',
  'name',
  'slug',
  'website',
  'shortDescription',
  'whatIs',
  'pricingType',
  'confidenceScore',
];

const IMPORTANT_FIELDS: Array<keyof AiExtractionResult> = [
  'features',
  'targetUsers',
  'useCases',
  'categorySuggestions',
  'tagSuggestions',
  'seoTitle',
  'seoDescription',
];

const OPTIONAL_FIELDS: Array<keyof AiExtractionResult> = [
  'pros',
  'cons',
  'faqs',
  'geoSummary',
  'answerSnippet',
  'pricingSummary',
  'sourceNotes',
];

export interface EvaluationReport {
  missingFields: string[];
  requiredMissingFields: string[];
  importantMissingFields: string[];
  optionalMissingFields: string[];
  uncertainFields: string[];
  riskFlags: string[];
  manualEditLevel: 'low' | 'medium' | 'high';
  confidenceScore: number;
}

export function evaluateExtractionResult(
  result: AiExtractionResult,
): EvaluationReport {
  const missingFields: string[] = [];

  const checkMissing = (field: keyof AiExtractionResult, value: unknown) => {
    if (value === null || value === undefined) {
      missingFields.push(String(field));
    } else if (typeof value === 'string' && value.trim() === '') {
      missingFields.push(String(field));
    } else if (Array.isArray(value) && value.length === 0) {
      missingFields.push(String(field));
    }
  };

  for (const key of Object.keys(result) as Array<keyof AiExtractionResult>) {
    checkMissing(key, result[key]);
  }

  const requiredMissingFields = filterByGroup(missingFields, REQUIRED_FIELDS);
  const importantMissingFields = filterByGroup(missingFields, IMPORTANT_FIELDS);
  const optionalMissingFields = filterByGroup(missingFields, OPTIONAL_FIELDS);
  const categorySet = new Set(
    RUNTOAI_CATEGORY_CANDIDATES.map(normalizeCategory),
  );
  const categoriesUsable = result.categorySuggestions.some((category) =>
    categorySet.has(normalizeCategory(category)),
  );

  const hasHardRisk =
    result.riskFlags.includes('blocked_source') ||
    result.riskFlags.includes('non_ai_tool') ||
    result.riskFlags.includes('malware');

  let manualEditLevel: 'low' | 'medium' | 'high' = 'low';

  if (
    !result.isAiTool ||
    requiredMissingFields.length > 0 ||
    result.confidenceScore < 50 ||
    hasHardRisk ||
    !categoriesUsable
  ) {
    manualEditLevel = 'high';
  } else if (
    result.confidenceScore < 75 ||
    importantMissingFields.length >= 3 ||
    result.uncertainFields.length >= 4 ||
    result.riskFlags.length > 0 ||
    optionalMissingFields.length > 0
  ) {
    manualEditLevel = 'medium';
  }

  return {
    missingFields,
    requiredMissingFields,
    importantMissingFields,
    optionalMissingFields,
    uncertainFields: result.uncertainFields,
    riskFlags: result.riskFlags,
    manualEditLevel,
    confidenceScore: result.confidenceScore,
  };
}

function filterByGroup(
  missingFields: string[],
  group: Array<keyof AiExtractionResult>,
) {
  const fieldSet = new Set(group.map(String));
  return missingFields.filter((field) => fieldSet.has(field));
}

function normalizeCategory(category: string) {
  return category.replace(/\s+/g, '').toLowerCase();
}
