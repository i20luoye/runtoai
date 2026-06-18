import { buildImportItems } from './import-phase-8b-poc';

describe('Phase 8B AI draft import builder', () => {
  it('maps parsed JSON and review worksheet into importable draft items', () => {
    const parsed = [
      {
        fileName: 'claude.parsed.json',
        data: {
          name: 'Claude',
          website: 'https://claude.ai',
          confidenceScore: 70,
          riskFlags: ['low_info'],
          uncertainFields: ['pricingType'],
        },
      },
    ];
    const worksheet = {
      tools: [
        {
          toolName: 'Claude',
          humanManualEditLevel: 'medium',
          draftReadiness: 'needs_medium_edit',
          fieldReviews: [{ field: 'pricingType', decision: 'verify_required' }],
        },
      ],
    };

    const items = buildImportItems(parsed, worksheet);

    expect(items).toEqual([
      expect.objectContaining({
        sourceName: 'Claude',
        sourceUrl: 'https://claude.ai',
        aiConfidenceScore: 70,
        humanManualEditLevel: 'medium',
        draftReadiness: 'needs_medium_edit',
        riskFlags: ['low_info'],
        uncertainFields: ['pricingType'],
        fieldReviews: [{ field: 'pricingType', decision: 'verify_required' }],
      }),
    ]);
  });

  it('deduplicates by sourceUrl before import', () => {
    const parsed = [
      {
        fileName: 'claude.parsed.json',
        data: { name: 'Claude', website: 'https://claude.ai' },
      },
      {
        fileName: 'claude-copy.parsed.json',
        data: { name: 'Claude copy', website: 'https://claude.ai' },
      },
    ];

    const items = buildImportItems(parsed, { tools: [] });

    expect(items).toHaveLength(1);
    expect(items[0].sourceName).toBe('Claude');
  });
});
