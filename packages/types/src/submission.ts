import type { PricingType } from './tool';
import type { CategoryItem } from './category';

export type ToolSubmissionStatus =
  | 'pending'
  | 'reviewing'
  | 'approved'
  | 'rejected'
  | 'converted'
  | 'archived';

export type ToolSubmissionListItem = {
  id: string;
  name: string;
  websiteUrl: string;
  status: ToolSubmissionStatus;
  submitterEmail: string | null;
  createdAt: string;
  updatedAt: string;
  categoryName?: string | null;
};

export type ToolSubmissionDetail = {
  id: string;
  name: string;
  slug: string | null;
  websiteUrl: string;
  logoUrl: string | null;
  tagline: string | null;
  description: string | null;
  pricingType: PricingType | null;
  categoryId: string | null;
  tagIds: string[];
  submitterName: string | null;
  submitterEmail: string | null;
  submitterNote: string | null;
  adminNote: string | null;
  status: ToolSubmissionStatus;
  convertedToolId: string | null;
  convertedAt: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  category?: CategoryItem | null;
};

export type CreateToolSubmissionInput = {
  name: string;
  websiteUrl: string;
  tagline?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  pricingType?: PricingType | null;
  categoryId?: string | null;
  tagIds?: string[];
  submitterName?: string | null;
  submitterEmail?: string | null;
  submitterNote?: string | null;
  websiteTitle?: string; // Honeypot spam field
};

export type UpdateToolSubmissionInput = {
  name?: string;
  slug?: string | null;
  websiteUrl?: string;
  logoUrl?: string | null;
  tagline?: string | null;
  description?: string | null;
  pricingType?: PricingType | null;
  categoryId?: string | null;
  tagIds?: string[];
  submitterName?: string | null;
  submitterEmail?: string | null;
  submitterNote?: string | null;
  adminNote?: string | null;
  status?: ToolSubmissionStatus;
};
