import { ToolStatus } from '@prisma/client';

import { ToolsPublishQcService } from './tools-publish-qc.service';

const completeDraftTool = {
  id: 'tool-1',
  name: 'Run Writer',
  slug: 'run-writer',
  tagline: 'Generate marketing copy quickly',
  description: 'An AI writing tool for content teams',
  websiteUrl: 'https://example.com/run-writer',
  status: ToolStatus.draft,
  pricingType: 'freemium',
  categories: [{ category: { id: 'cat-1', name: 'Writing' } }],
  tags: [{ tag: { id: 'tag-1', name: 'Copywriting' } }],
  content: {
    overview: 'Useful for writing and editing.',
    features: ['Long-form generation'],
    useCases: ['Marketing copy'],
    pros: ['Easy to start'],
    cons: ['Advanced features are paid'],
    pricingSummary: 'Free plan plus paid upgrades.',
  },
  faqs: [
    {
      question: 'Is it free?',
      answer: 'It offers a free allowance.',
    },
  ],
  seoMeta: {
    title: 'Run Writer - AI writing tool - RunToAI',
    description: 'Run Writer helps content teams draft and edit copy.',
  },
};

describe('ToolsPublishQcService', () => {
  const toolFindUnique = jest.fn();
  const toolFindFirst = jest.fn();
  const toolUpdate = jest.fn();
  const adminLogCreate = jest.fn();
  const prisma = {
    tool: {
      findUnique: toolFindUnique,
      findFirst: toolFindFirst,
      update: toolUpdate,
    },
    adminLog: {
      create: adminLogCreate,
    },
  };
  let service: ToolsPublishQcService;

  beforeEach(() => {
    jest.resetAllMocks();
    service = new ToolsPublishQcService(prisma as never);
  });

  it('returns no blockers for a complete draft tool and never writes data', async () => {
    toolFindUnique.mockResolvedValueOnce(completeDraftTool);
    toolFindFirst.mockResolvedValueOnce(null);

    const report = await service.getPublishQcReport('tool-1');

    expect(report.toolId).toBe('tool-1');
    expect(report.status).toBe('draft');
    expect(report.canPublish).toBe(true);
    expect(report.blockerCount).toBe(0);
    expect(report.warningCount).toBe(0);
    expect(report.passCount).toBeGreaterThan(0);
    expect(report.passed.map((item) => item.key)).toEqual(
      expect.arrayContaining([
        'status.draft',
        'name.present',
        'slug.unique',
        'website.present',
        'categories.present',
        'content.present',
        'seo.present',
      ]),
    );
    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('returns blockers for non-draft status and missing required fields', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...completeDraftTool,
      name: '',
      slug: '',
      websiteUrl: '',
      tagline: '',
      status: ToolStatus.archived,
      pricingType: null,
      categories: [],
      content: null,
      faqs: [{ question: '', answer: '' }],
      seoMeta: null,
    });
    toolFindFirst.mockResolvedValueOnce(null);

    const report = await service.getPublishQcReport('tool-1');

    expect(report.canPublish).toBe(false);
    expect(report.blockers.map((item) => item.key)).toEqual(
      expect.arrayContaining([
        'status.not_draft',
        'name.missing',
        'slug.missing',
        'website.missing',
        'tagline.missing',
        'pricing.invalid',
        'categories.missing',
        'content.missing',
        'faq.invalid',
        'seo.missing',
      ]),
    );
    expect(toolUpdate).not.toHaveBeenCalled();
    expect(adminLogCreate).not.toHaveBeenCalled();
  });

  it('allows published status for read-only QC checks', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...completeDraftTool,
      status: ToolStatus.published,
    });
    toolFindFirst.mockResolvedValueOnce(null);

    const report = await service.getPublishQcReport('tool-1');

    expect(report.passed.map((item) => item.key)).toContain('status.published');
    expect(report.blockers.map((item) => item.key)).not.toContain(
      'status.not_draft',
    );
  });

  it('returns warnings for optional quality gaps', async () => {
    toolFindUnique.mockResolvedValueOnce({
      ...completeDraftTool,
      tags: [],
      faqs: [],
      content: {
        overview: 'A short overview.',
        features: [],
        useCases: [],
        pros: [],
        cons: [],
        pricingSummary: '',
      },
      seoMeta: {
        title: 'AI',
        description: 'Short',
      },
    });
    toolFindFirst.mockResolvedValueOnce(null);

    const report = await service.getPublishQcReport('tool-1');

    expect(report.canPublish).toBe(true);
    expect(report.warningCount).toBeGreaterThan(0);
    expect(report.warnings.map((item) => item.key)).toEqual(
      expect.arrayContaining([
        'tags.missing',
        'faqs.empty',
        'content.features_empty',
        'content.use_cases_empty',
        'content.pros_empty',
        'content.cons_empty',
        'content.pricing_summary_short',
        'seo.title_length',
        'seo.description_length',
      ]),
    );
  });

  it('returns a blocker when slug is used by another tool', async () => {
    toolFindUnique.mockResolvedValueOnce(completeDraftTool);
    toolFindFirst.mockResolvedValueOnce({ id: 'other-tool' });

    const report = await service.getPublishQcReport('tool-1');

    expect(report.canPublish).toBe(false);
    expect(report.blockers.map((item) => item.key)).toContain('slug.conflict');
  });
});
