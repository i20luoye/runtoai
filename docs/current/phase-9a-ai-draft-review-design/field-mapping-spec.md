# Field Mapping Specification

Auto-fill levels:

- `auto_draft`: can prefill a Tool draft candidate, but still not publish automatically.
- `suggestion_only`: visible to reviewers as a recommendation; reviewer must choose or edit.
- `manual_only`: AI value should not prefill final field; reviewer must enter or confirm manually.
- `do_not_use`: ignore for production content until a later phase changes the rule.

## Mapping Table

| AI Field | Target Model | Target Field | Auto-fill Level | Human Review Required | Blocking Risk | Notes |
|---|---|---|---|---|---|---|
| `name` | `Tool` | `name` | `auto_draft` | No, but editable | High if missing | Must match official product spelling. Missing name blocks Tool draft creation. |
| `slug` | `Tool` | `slug` | `auto_draft` | No, but duplicate check required | High if missing or duplicate | Must be normalized and unique. If duplicate, reviewer must resolve. |
| `website` / `websiteUrl` | `Tool` | `websiteUrl` | `auto_draft` | No, but reviewer should open-check before approval | High if missing or invalid | Must be official URL. Duplicate URL blocks conversion unless marked duplicate/resolved. |
| `logoUrl` | `Tool` | `logoUrl` | `suggestion_only` | Yes | Low | Do not block if missing. Reviewer can leave blank. |
| `shortDescription` | `Tool` | `tagline` or `description` depending current form naming | `auto_draft` | Yes | Medium | English output or poor Chinese spacing must be edited. |
| `pricingType` | `Tool` | `pricingType` | `suggestion_only` | Yes | High if unconfirmed | Keep `unknown` by default unless reviewer confirms `free`, `freemium`, or `paid`. |
| `whatIs` | `ToolContent` | `overview` | `auto_draft` | Yes | Medium | Can prefill overview. Must be checked for translation, overclaiming, and spacing. |
| `features` | `ToolContent` | `features` | `auto_draft` | Yes | Medium | Use as draft bullets. Remove unsupported claims. |
| `useCases` | `ToolContent` | `useCases` | `auto_draft` | Yes | Medium | Use 3-5 focused scenarios; remove generic duplicates. |
| `targetUsers` | `ToolContent` or review notes | Future field or `mappedDraftJson` only | `suggestion_only` | Yes | Low | Current Prisma `ToolContent` has no targetUsers field. Keep as review context unless a later model adds it. |
| `pros` | `ToolContent` | `pros` | `manual_only` | Yes | Medium | Phase 8C found 0% AI acceptance because official pages rarely state balanced pros. Reviewer writes or confirms. |
| `cons` | `ToolContent` | `cons` | `manual_only` | Yes | High | Reviewer must write objective cons; do not infer sensitive availability claims. |
| `pricingSummary` | `ToolContent` | `pricingSummary` | `manual_only` | Yes | High | Must be verified against official pricing page. Do not publish stale or invented prices. |
| `faqs` | `ToolFaq` | `question`, `answer`, `sortOrder` | `manual_only` | Yes, per item | High | Default unchecked. Every FAQ needs manual confirmation or deletion. |
| `seoTitle` | `SeoMeta` | `title` | `auto_draft` | Yes | Medium | Must follow RunToAI style and avoid keyword stuffing. |
| `seoDescription` | `SeoMeta` | `description` | `auto_draft` | Yes | Medium | Should be 80-120 Chinese characters where practical. |
| `keywords` | `SeoMeta` | `keywords` | `suggestion_only` | Yes | Low | Optional. Do not generate keyword stuffing. |
| `categorySuggestions` | `Category` / `ToolCategory` | selected category IDs | `suggestion_only` | Yes | High | AI suggests names only. Reviewer maps to existing categories. Main category required. |
| `tagSuggestions` | `Tag` / `ToolTag` | selected tag IDs | `suggestion_only` | Yes | Medium | Limit to 5-8 tags. Do not auto-create tags. |
| `uncertainFields` | AI draft review metadata | review warnings / notes | `auto_draft` | Yes | Medium | Show prominently to reviewer. Does not map to Tool. |
| `riskFlags` | AI draft review metadata | review warnings | `auto_draft` | Yes | High for critical flags | Critical flags block approval until resolved or super_admin overrides. |
| `confidenceScore` | AI draft review metadata | review confidence | `auto_draft` | Yes | High when low | Scores below threshold should force `blocked_risk` or `needs_rewrite`. |
| `manualEditLevel` | AI draft review metadata | review estimate | `auto_draft` | Yes | Medium | Helps prioritize queue. Does not map to Tool. |
| `geoSummary` | None for Tool v0 | none | `do_not_use` | No | Medium | Do not publish availability or regional claims from AI. |
| `answerSnippet` | Future GEO/search snippet or SEO context | none in current Tool models | `suggestion_only` | Yes | Low | Keep for future GEO/search design, not direct Tool field. |

## Fields That May Prefill A Draft

- `name`
- `slug`
- `websiteUrl`
- `shortDescription`
- `whatIs` as `ToolContent.overview`
- `features`
- `useCases`
- `seoTitle`
- `seoDescription`

These fields may enter an AI draft candidate but cannot publish without review.

## Suggestion-Only Fields

- `pricingType`
- `categorySuggestions`
- `tagSuggestions`
- `logoUrl`
- `targetUsers`
- `keywords`
- `answerSnippet`

Reviewer must confirm or map these.

## Manual-Only Fields

- `pros`
- `cons`
- `pricingSummary`
- every FAQ item

These are too risky or too subjective for automatic publishing.

## Blocking Missing Fields

Missing or invalid values block conversion to a Tool draft:

- `name`
- `slug`
- `websiteUrl`
- main category selection
- reviewer-confirmed `pricingType` or explicit `unknown`
- reviewed `shortDescription`/`tagline`
- reviewed `overview`

Missing optional fields should not block conversion:

- `logoUrl`
- FAQ
- keywords
- answerSnippet

