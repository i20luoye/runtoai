# Manual Import Guide

Phase 9B1 imports only safe structured POC output:

- `docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/parsed/*.parsed.json`
- `docs/current/phase-8b-ai-extraction-poc-results/live-run-round-3/summary.json`
- `docs/current/phase-8c-manual-review-poc/review-worksheet.json`

It does not import prompt originals, raw AI responses, raw input text, raw HTML, readable text, or third-party long-form website content.

## Dry Run

Dry-run is the default and does not write the database.

```bash
pnpm --filter api ai-drafts:import-poc -- --dry-run
```

Expected output includes:

- `mode`
- `parsedCount`
- `importableCount`
- `createdCount`
- `skippedCount`
- `duplicateCount`
- `sourceNames`

## Apply

Apply writes `AiExtractionDraft` rows and is idempotent by `sourceUrl` or `sourceName`.

```bash
pnpm --filter api ai-drafts:import-poc -- --apply
```

Use apply only after migrations have been applied locally:

```bash
pnpm --filter api prisma migrate dev
```

Do not commit local database data.

## Safety Rules

- Never place API keys in the import files.
- Never import `.prompt.txt`, `.raw.json`, `.readable.txt`, `.html`, or `.env`.
- Do not commit raw third-party website text.
- Imported drafts stay in `pending_review`.
- Importing drafts does not create Tool records.

