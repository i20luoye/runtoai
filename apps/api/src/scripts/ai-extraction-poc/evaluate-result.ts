import { AiExtractionResult } from './extraction-schema';

export interface EvaluationReport {
  missingFields: string[];
  uncertainFields: string[];
  riskFlags: string[];
  manualEditLevel: 'low' | 'medium' | 'high';
  confidenceScore: number;
}

export function evaluateExtractionResult(
  result: AiExtractionResult,
): EvaluationReport {
  const missingFields: string[] = [];

  // Check for missing fields (null, undefined, empty string, or empty array)
  const checkMissing = (field: keyof AiExtractionResult, value: any) => {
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

  // Determine manualEditLevel
  let manualEditLevel: 'low' | 'medium' | 'high' = 'low';

  const criticalMissing = ['name', 'shortDescription', 'whatIs', 'website'];
  const hasCriticalMissing = missingFields.some((f) =>
    criticalMissing.includes(f),
  );

  const mediumFields = [
    'pricingType',
    'pricingSummary',
    'categorySuggestions',
    'tagSuggestions',
    'faqs',
    'seoTitle',
    'seoDescription',
  ];
  const hasMediumMissing = missingFields.some((f) => mediumFields.includes(f));

  // Determine rules:
  if (
    !result.isAiTool ||
    hasCriticalMissing ||
    missingFields.length >= 6 ||
    result.uncertainFields.length >= 5 ||
    result.riskFlags.includes('blocked_source') ||
    result.riskFlags.includes('low_info') ||
    result.confidenceScore < 40
  ) {
    manualEditLevel = 'high';
  } else if (
    hasMediumMissing ||
    missingFields.length >= 3 ||
    result.uncertainFields.length >= 2 ||
    result.riskFlags.length > 0 ||
    result.confidenceScore < 75
  ) {
    manualEditLevel = 'medium';
  } else {
    manualEditLevel = 'low';
  }

  return {
    missingFields,
    uncertainFields: result.uncertainFields,
    riskFlags: result.riskFlags,
    manualEditLevel,
    confidenceScore: result.confidenceScore,
  };
}
