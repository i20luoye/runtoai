export type TagItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
};

export type TagDetail = TagItem & {
  seoMeta: {
    title: string;
    description: string | null;
  } | null;
};
