import { PocInputSample } from './load-inputs';

export interface CrawlerSummaryInfo {
  inputUrl?: string;
  finalUrl?: string;
  aiInputQuality?: string;
  difficulty?: string;
  notes?: string;
  rawTextLength?: number;
  readableTextLength?: number;
  extractionMethod?: string;
  success?: boolean;
}

export interface AiInputComposition {
  lowInfoMode: boolean;
  lowInfoReasons?: string[];
  metadataUsed: boolean;
  headingsUsed: boolean;
  readabilityTextUsed: boolean;
  fallbackVisibleTextUsed: boolean;
  jsonLdUsed: boolean;
  readableTextLength: number;
  fallbackVisibleTextLength: number;
}

export interface BuiltAiInput {
  text: string;
  lowInfoMode: boolean;
  lowInfoReasons: string[];
  composition: AiInputComposition;
}

interface BuildAiInputOptions {
  sample: PocInputSample;
  crawlerSummary?: CrawlerSummaryInfo;
  maxInputChars: number;
}

const LOW_INFO_READABLE_THRESHOLD = 800;
const LOW_INFO_FALLBACK_THRESHOLD = 1500;
const LOW_INFO_FALLBACK_CHARS = 6000;
const NORMAL_READABLE_CHARS = 12000;

export function buildAiInput({
  sample,
  crawlerSummary,
  maxInputChars,
}: BuildAiInputOptions): BuiltAiInput {
  const fallbackVisibleText = sample.fallbackVisibleText?.trim() || '';
  const readableText = sample.readableText.trim();
  const headings = extractHeadingCandidates(readableText, fallbackVisibleText);

  const { lowInfoMode, reasons } = determineLowInfoMode(
    readableText,
    fallbackVisibleText,
    crawlerSummary,
  );

  const metadataSection = [
    '[metadata]',
    `toolName: ${sample.toolName}`,
    `inputUrl: ${crawlerSummary?.inputUrl || sample.websiteUrl}`,
    `finalUrl: ${crawlerSummary?.finalUrl || sample.websiteUrl}`,
    `websiteUrl: ${sample.websiteUrl}`,
    `canonicalUrl: ${sample.metadata.canonicalUrl || 'N/A'}`,
    `title: ${sample.metadata.title || 'N/A'}`,
    `metaDescription: ${sample.metadata.metaDescription || 'N/A'}`,
    `openGraphTitle: ${sample.metadata.ogTitle || 'N/A'}`,
    `openGraphDescription: ${sample.metadata.ogDescription || 'N/A'}`,
    `jsonLdCount: ${sample.metadata.jsonLdCount ?? 0}`,
  ].join('\n');

  const crawlerSection = [
    '[crawler summary]',
    `aiInputQuality: ${crawlerSummary?.aiInputQuality || 'unknown'}`,
    `difficulty: ${crawlerSummary?.difficulty || 'unknown'}`,
    `extractionMethod: ${crawlerSummary?.extractionMethod || 'unknown'}`,
    `success: ${crawlerSummary?.success ?? 'unknown'}`,
    `rawTextLength: ${crawlerSummary?.rawTextLength ?? fallbackVisibleText.length}`,
    `readableTextLength: ${
      crawlerSummary?.readableTextLength ?? readableText.length
    }`,
    `notes: ${crawlerSummary?.notes || 'N/A'}`,
  ].join('\n');

  const lowInfoSection = lowInfoMode
    ? [
        '[lowInfoMode]',
        'true',
        'The readable body may be sparse or crawler quality may be poor/failed. Use metadata, headings, JSON-LD count, readable text, and fallback visible text together, but do not invent unsupported facts.',
      ].join('\n')
    : ['[lowInfoMode]', 'false'].join('\n');

  const headingSection = headings.length
    ? ['[headings summary]', ...headings.map((heading) => `- ${heading}`)].join(
        '\n',
      )
    : '[headings summary]\nN/A';

  const readableSection = [
    '[readability text]',
    clip(readableText, lowInfoMode ? 4000 : NORMAL_READABLE_CHARS) || 'N/A',
  ].join('\n');

  const fallbackSection =
    lowInfoMode && fallbackVisibleText
      ? [
          '[fallback visible text]',
          clip(fallbackVisibleText, LOW_INFO_FALLBACK_CHARS),
        ].join('\n')
      : '[fallback visible text]\nN/A';

  const text = clip(
    [
      metadataSection,
      crawlerSection,
      lowInfoSection,
      headingSection,
      readableSection,
      fallbackSection,
    ].join('\n\n'),
    maxInputChars,
  );

  return {
    text,
    lowInfoMode,
    lowInfoReasons: reasons,
    composition: {
      lowInfoMode,
      lowInfoReasons: reasons,
      metadataUsed: true,
      headingsUsed: headings.length > 0,
      readabilityTextUsed: Boolean(readableText),
      fallbackVisibleTextUsed: lowInfoMode && Boolean(fallbackVisibleText),
      jsonLdUsed: (sample.metadata.jsonLdCount ?? 0) > 0,
      readableTextLength: readableText.length,
      fallbackVisibleTextLength: fallbackVisibleText.length,
    },
  };
}

function determineLowInfoMode(
  readableText: string,
  fallbackVisibleText: string,
  crawlerSummary?: CrawlerSummaryInfo,
): { lowInfoMode: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const quality = crawlerSummary?.aiInputQuality?.toLowerCase();

  // 1. Check if crawler quality explicitly poor or failed
  if (quality === 'poor' || quality === 'failed') {
    reasons.push(`crawler_quality_is_${quality}`);
    return { lowInfoMode: true, reasons };
  }

  const isReadableShort = readableText.length < LOW_INFO_READABLE_THRESHOLD;
  const isFallbackShort =
    fallbackVisibleText.length < LOW_INFO_FALLBACK_THRESHOLD;

  if (isReadableShort) {
    reasons.push(
      `readableTextLength (${readableText.length}) < ${LOW_INFO_READABLE_THRESHOLD}`,
    );
  }

  // If readable text is short and fallback text is also short
  if (isReadableShort && isFallbackShort) {
    reasons.push(
      `fallbackVisibleTextLength (${fallbackVisibleText.length}) < ${LOW_INFO_FALLBACK_THRESHOLD}`,
    );
  }

  // lowInfoMode is true if crawler quality is poor/failed OR both readable and fallback text are short
  const lowInfoMode = isReadableShort && isFallbackShort;

  return {
    lowInfoMode,
    reasons: lowInfoMode ? reasons : [],
  };
}

function extractHeadingCandidates(
  readableText: string,
  fallbackVisibleText: string,
) {
  const source = `${readableText}\n${fallbackVisibleText}`;
  const lines = source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length >= 4 && line.length <= 90);

  return Array.from(new Set(lines)).slice(0, 12);
}

function clip(value: string, maxChars: number) {
  if (value.length <= maxChars) return value;
  return `${value.slice(0, maxChars)}\n[...truncated...]`;
}
