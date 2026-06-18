export const GEO_PAGE_TYPES = [
  'scenario',
  'best_tools',
  'alternatives',
  'comparison',
  'guide',
  'faq',
] as const;

export const GEO_PAGE_STATUSES = ['draft', 'published', 'archived'] as const;

export type GeoPageTypeDto = (typeof GEO_PAGE_TYPES)[number];
export type GeoPageStatusDto = (typeof GEO_PAGE_STATUSES)[number];
