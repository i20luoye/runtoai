export const TOOL_STATUSES = [
  'draft',
  'pending_review',
  'published',
  'rejected',
  'archived',
] as const;

export const PRICING_TYPES = ['free', 'freemium', 'paid', 'unknown'] as const;

export type ToolStatusDto = (typeof TOOL_STATUSES)[number];
export type PricingTypeDto = (typeof PRICING_TYPES)[number];
