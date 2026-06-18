import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { config as loadEnv } from 'dotenv';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

loadEnv({ path: '../../.env' });
loadEnv();

type ParsedInput = {
  fileName: string;
  data: Record<string, unknown>;
};

type ReviewWorksheet = {
  tools?: Array<{
    toolName: string;
    humanManualEditLevel?: string | null;
    draftReadiness?: string | null;
    fieldReviews?: unknown;
  }>;
};

type Summary = {
  results?: Array<{
    toolName: string;
    websiteUrl?: string;
    modelNameUsed?: string;
    realConfidenceScore?: number;
    inputSummary?: {
      lowInfoMode?: boolean;
    };
    evaluation?: {
      riskFlags?: unknown;
      uncertainFields?: unknown;
      manualEditLevel?: string;
      confidenceScore?: number;
    };
  }>;
};

export type AiDraftImportItem = {
  sourceType: string;
  sourceName: string;
  sourceUrl: string | null;
  aiProvider: string;
  aiModel: string | null;
  promptVersion: string;
  aiConfidenceScore: number | null;
  aiManualEditLevel: string | null;
  humanManualEditLevel: string | null;
  draftReadiness: string | null;
  aiResult: Record<string, unknown>;
  fieldReviews: unknown;
  riskFlags: unknown;
  uncertainFields: unknown;
  lowInfoMode: boolean;
  lowInfoReasons: unknown;
};

export function buildImportItems(
  parsedFiles: ParsedInput[],
  worksheet: ReviewWorksheet,
  summary: Summary = {},
): AiDraftImportItem[] {
  const worksheetByName = new Map(
    (worksheet.tools ?? []).map((tool) => [tool.toolName, tool]),
  );
  const summaryByName = new Map(
    (summary.results ?? []).map((result) => [result.toolName, result]),
  );
  const seen = new Set<string>();
  const items: AiDraftImportItem[] = [];

  for (const parsed of parsedFiles) {
    const name =
      stringValue(parsed.data.name) ?? sourceNameFromFile(parsed.fileName);
    const sourceUrl =
      stringValue(parsed.data.website) ??
      summaryByName.get(name)?.websiteUrl ??
      null;
    const dedupeKey = (sourceUrl ?? name).toLowerCase();

    if (seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);

    const review = worksheetByName.get(name);
    const runSummary = summaryByName.get(name);
    const evaluation = runSummary?.evaluation;

    items.push({
      sourceType: 'phase_8b_poc',
      sourceName: name,
      sourceUrl,
      aiProvider: 'openai-compatible',
      aiModel: runSummary?.modelNameUsed ?? null,
      promptVersion: 'phase-8b-live-run-round-3',
      aiConfidenceScore:
        numberValue(parsed.data.confidenceScore) ??
        runSummary?.realConfidenceScore ??
        evaluation?.confidenceScore ??
        null,
      aiManualEditLevel:
        stringValue(evaluation?.manualEditLevel) ??
        stringValue(parsed.data.manualEditLevel),
      humanManualEditLevel: review?.humanManualEditLevel ?? null,
      draftReadiness: review?.draftReadiness ?? null,
      aiResult: parsed.data,
      fieldReviews: review?.fieldReviews ?? null,
      riskFlags: parsed.data.riskFlags ?? evaluation?.riskFlags ?? null,
      uncertainFields:
        parsed.data.uncertainFields ?? evaluation?.uncertainFields ?? null,
      lowInfoMode: runSummary?.inputSummary?.lowInfoMode ?? false,
      lowInfoReasons: runSummary?.inputSummary?.lowInfoMode
        ? ['phase_8b_round_3_low_info_mode']
        : null,
    });
  }

  return items;
}

async function main() {
  const mode = process.argv.includes('--apply') ? 'apply' : 'dry-run';
  const root = resolve(process.cwd(), '../..');
  const parsedDir = resolve(
    root,
    'docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/parsed',
  );
  const summaryPath = resolve(
    root,
    'docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.json',
  );
  const worksheetPath = resolve(
    root,
    'docs/current/phase-8c-manual-review-poc/review-worksheet.json',
  );

  const parsedFiles = loadParsedFiles(parsedDir);
  const worksheet = loadJson<ReviewWorksheet>(worksheetPath, { tools: [] });
  const summary = loadJson<Summary>(summaryPath, { results: [] });
  const items = buildImportItems(parsedFiles, worksheet, summary);

  if (mode === 'dry-run') {
    console.log(
      JSON.stringify(
        {
          mode,
          parsedCount: parsedFiles.length,
          importableCount: items.length,
          createdCount: 0,
          skippedCount: 0,
          duplicateCount: parsedFiles.length - items.length,
          sourceNames: items.map((item) => item.sourceName),
        },
        null,
        2,
      ),
    );
    return;
  }

  const adapter = new PrismaPg({
    connectionString:
      process.env.DATABASE_URL ??
      'postgresql://runtoai:runtoai_password@localhost:5433/runtoai',
  });
  const prisma = new PrismaClient({ adapter });
  const aiDrafts = (prisma as unknown as { aiExtractionDraft: AiDraftDelegate })
    .aiExtractionDraft;

  let createdCount = 0;
  let skippedCount = 0;

  try {
    for (const item of items) {
      const existing = await aiDrafts.findFirst({
        where: {
          OR: [
            ...(item.sourceUrl ? [{ sourceUrl: item.sourceUrl }] : []),
            { sourceName: item.sourceName },
          ],
        },
      });

      if (existing) {
        skippedCount += 1;
        continue;
      }

      await aiDrafts.create({
        data: {
          ...item,
          status: 'pending_review',
        },
      });
      createdCount += 1;
    }

    console.log(
      JSON.stringify(
        {
          mode,
          parsedCount: parsedFiles.length,
          importableCount: items.length,
          createdCount,
          skippedCount,
          duplicateCount: parsedFiles.length - items.length,
        },
        null,
        2,
      ),
    );
  } finally {
    await prisma.$disconnect();
  }
}

type AiDraftDelegate = {
  findFirst(args: unknown): Promise<Record<string, unknown> | null>;
  create(args: unknown): Promise<Record<string, unknown>>;
};

function loadParsedFiles(dir: string): ParsedInput[] {
  if (!existsSync(dir)) {
    return [];
  }

  return readdirSync(dir)
    .filter((fileName) => fileName.endsWith('.parsed.json'))
    .sort()
    .map((fileName) => ({
      fileName,
      data: loadJson<Record<string, unknown>>(resolve(dir, fileName), {}),
    }));
}

function loadJson<T>(path: string, fallback: T): T {
  if (!existsSync(path)) {
    return fallback;
  }

  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function sourceNameFromFile(fileName: string) {
  return fileName
    .replace(/\.parsed\.json$/, '')
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');
}

function stringValue(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

if (require.main === module) {
  void main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
