export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  sortOrder: number;
  isFeatured: boolean;
};

export type CategoryDetail = CategoryItem & {
  seoMeta: {
    title: string;
    description: string | null;
  } | null;
};
