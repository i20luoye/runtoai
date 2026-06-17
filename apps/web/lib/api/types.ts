export type ToolStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "archived";

export type PricingType = "free" | "freemium" | "paid" | "unknown";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  sortOrder: number;
  isFeatured: boolean;
};

export type CategoryDetail = Category & {
  seoMeta: {
    title: string;
    description: string | null;
  } | null;
};

export type Tag = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
};

export type TagDetail = Tag & {
  seoMeta: {
    title: string;
    description: string | null;
  } | null;
};

export type ToolContent = {
  overview?: string | null;
  features?: string[];
  useCases?: string[];
  pros?: string[];
  cons?: string[];
  pricingSummary?: string | null;
};

export type ToolFaq = {
  id?: string;
  question: string;
  answer: string;
  sortOrder?: number;
};

export type SeoMeta = {
  title: string;
  description?: string | null;
  keywords?: string[];
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
};

export type ToolListItem = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  websiteUrl: string;
  logoUrl: string | null;
  status: ToolStatus;
  pricingType: PricingType;
  createdAt: string;
  updatedAt: string;
  categories: Category[];
  tags: Tag[];
};

export type ToolDetail = ToolListItem & {
  content: ToolContent | null;
  faqs: ToolFaq[];
  seoMeta: SeoMeta | null;
};

export type PaginatedTools = {
  items: ToolListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ToolListQuery = {
  q?: string;
  category?: string;
  tag?: string;
  pricingType?: PricingType | "all";
  page?: number;
  pageSize?: number;
};

export type AdminProfile = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

export type ToolMutationPayload = {
  name: string;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  websiteUrl: string;
  logoUrl?: string | null;
  status?: ToolStatus;
  pricingType?: PricingType;
  categoryIds?: string[];
  tagIds?: string[];
  content?: ToolContent;
  faqs?: ToolFaq[];
  seoMeta?: SeoMeta;
};

export type CategoryMutationPayload = {
  name: string;
  slug: string;
  description?: string | null;
  parentId?: string | null;
  sortOrder?: number;
  isFeatured?: boolean;
};

export type TagMutationPayload = {
  name: string;
  slug: string;
  description?: string | null;
  sortOrder?: number;
};
