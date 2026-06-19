import { jsonRequestInit, requestAdminApi, requestApi } from "./client";
import type {
  AdminProfile,
  AiDraftDetail,
  AiDraftListItem,
  AiDraftListQuery,
  Category,
  CategoryDetail,
  CategoryMutationPayload,
  GeoPageDetail,
  GeoPageListItem,
  GeoPageMutationPayload,
  GeoPageQuery,
  GeoPageStatus,
  GeoPageType,
  PaginatedGeoPages,
  PaginatedTools,
  Tag,
  TagDetail,
  TagMutationPayload,
  ToolDetail,
  ToolListQuery,
  ToolListItem,
  ToolMutationPayload,
  PublishQcReport,
  PublishToolPayload,
  PublishToolResponse,
  UnpublishToolPayload,
  UnpublishToolResponse,
  MarkReviewedPayload,
  MarkReviewedResponse,
  ToolStatus,
  ToolSubmissionDetail,
  ToolSubmissionListItem,
  CreateToolSubmissionInput,
  TransitionAiDraftInput,
  UpdateToolSubmissionInput,
  UpdateAiDraftInput,
} from "./types";

const emptyTools: PaginatedTools = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 12,
  totalPages: 1,
};

const emptyGeoPages: PaginatedGeoPages = {
  items: [],
  total: 0,
  page: 1,
  limit: 12,
  totalPages: 1,
};

async function publicFallback<T>(request: Promise<T>, fallback: T) {
  try {
    return await request;
  } catch (error) {
    console.error("Public API request failed", error);
    return fallback;
  }
}

function buildQuery(query: ToolListQuery = {}) {
  const params = new URLSearchParams();

  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.tag) params.set("tag", query.tag);
  if (query.pricingType && query.pricingType !== "all") {
    params.set("pricingType", query.pricingType);
  }
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));

  const value = params.toString();
  return value ? `?${value}` : "";
}

export async function getCategories() {
  return publicFallback(requestApi<Category[]>("/categories"), []);
}

function buildSearchQuery(query: ToolListQuery = {}) {
  const params = new URLSearchParams();

  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.tag) params.set("tag", query.tag);
  if (query.pricingType && query.pricingType !== "all") {
    params.set("pricingType", query.pricingType);
  }
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("limit", String(query.pageSize));

  const value = params.toString();
  return value ? `?${value}` : "";
}

function buildGeoQuery(query: GeoPageQuery = {}) {
  const params = new URLSearchParams();

  if (query.type && query.type !== "all") params.set("type", query.type);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const value = params.toString();
  return value ? `?${value}` : "";
}

function buildAdminGeoQuery(
  query: {
    q?: string;
    type?: GeoPageType | "all";
    status?: GeoPageStatus | "all";
  } = {},
) {
  const params = new URLSearchParams();

  if (query.q) params.set("q", query.q);
  if (query.type && query.type !== "all") params.set("type", query.type);
  if (query.status && query.status !== "all") {
    params.set("status", query.status);
  }

  const value = params.toString();
  return value ? `?${value}` : "";
}

export async function getCategoryBySlug(slug: string) {
  return requestApi<CategoryDetail>(`/categories/${slug}`);
}

export async function createCategory(payload: CategoryMutationPayload) {
  return requestAdminApi<Category>(
    "/admin/categories",
    jsonRequestInit("POST", payload),
  );
}

export async function updateCategory(
  id: string,
  payload: CategoryMutationPayload,
) {
  return requestAdminApi<Category>(
    `/admin/categories/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function getTags() {
  return publicFallback(requestApi<Tag[]>("/tags"), []);
}

export async function getTagBySlug(slug: string) {
  return requestApi<TagDetail>(`/tags/${slug}`);
}

export async function createTag(payload: TagMutationPayload) {
  return requestAdminApi<Tag>("/admin/tags", jsonRequestInit("POST", payload));
}

export async function updateTag(id: string, payload: TagMutationPayload) {
  return requestAdminApi<Tag>(
    `/admin/tags/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function getTools(query?: ToolListQuery) {
  return publicFallback(
    requestApi<PaginatedTools>(`/tools${buildQuery(query)}`),
    { ...emptyTools, page: query?.page ?? 1, pageSize: query?.pageSize ?? 12 },
  );
}

export async function getSearchTools(query?: ToolListQuery) {
  const result = await requestApi<
    Omit<PaginatedTools, "pageSize"> & { limit: number }
  >(`/search/tools${buildSearchQuery(query)}`);

  return {
    ...result,
    pageSize: result.limit,
  };
}

export async function getToolBySlug(slug: string) {
  return requestApi<ToolDetail>(`/tools/${slug}`);
}

export async function getGeoPages(query?: GeoPageQuery) {
  return publicFallback(
    requestApi<PaginatedGeoPages>(`/geo-pages${buildGeoQuery(query)}`),
    {
      ...emptyGeoPages,
      page: query?.page ?? 1,
      limit: query?.limit ?? 12,
    },
  );
}

export async function getGeoPageBySlug(slug: string) {
  return requestApi<GeoPageDetail>(`/geo-pages/${slug}`);
}

export async function getAdminTools(status?: ToolStatus | "all") {
  const suffix = status && status !== "all" ? `?status=${status}` : "";
  return requestAdminApi<ToolListItem[]>(`/admin/tools${suffix}`);
}

export async function getAdminTool(id: string) {
  return requestAdminApi<ToolDetail>(`/admin/tools/${id}`);
}

export async function getAdminToolPublishQc(id: string) {
  return requestAdminApi<PublishQcReport>(`/admin/tools/${id}/publish-qc`);
}

export async function createTool(payload: ToolMutationPayload) {
  return requestAdminApi<ToolDetail>(
    "/admin/tools",
    jsonRequestInit("POST", payload),
  );
}

export async function updateTool(id: string, payload: ToolMutationPayload) {
  return requestAdminApi<ToolDetail>(
    `/admin/tools/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function publishAdminTool(
  id: string,
  payload: PublishToolPayload,
) {
  return requestAdminApi<PublishToolResponse>(
    `/admin/tools/${id}/publish`,
    jsonRequestInit("POST", payload),
  );
}

export async function unpublishAdminTool(
  id: string,
  payload: UnpublishToolPayload,
) {
  return requestAdminApi<UnpublishToolResponse>(
    `/admin/tools/${id}/unpublish`,
    jsonRequestInit("POST", payload),
  );
}

export async function markReviewedAdminTool(
  id: string,
  payload: MarkReviewedPayload,
) {
  return requestAdminApi<MarkReviewedResponse>(
    `/admin/tools/${id}/mark-reviewed`,
    jsonRequestInit("POST", payload),
  );
}


export async function getAdminMe() {
  return requestAdminApi<AdminProfile>("/admin/auth/me");
}

export async function getAdminSearchStatus() {
  return requestAdminApi<{
    connected: boolean;
    toolsCollectionExists: boolean;
    documentCount: number;
    error: string | null;
  }>("/admin/search/status");
}

export async function reindexAdminTools() {
  return requestAdminApi<{ syncedCount: number }>(
    "/admin/search/reindex-tools",
    jsonRequestInit("POST", {}),
  );
}

export async function getAdminGeoPages(query?: {
  q?: string;
  type?: GeoPageType | "all";
  status?: GeoPageStatus | "all";
}) {
  return requestAdminApi<GeoPageListItem[]>(
    `/admin/geo-pages${buildAdminGeoQuery(query)}`,
  );
}

export async function getAdminGeoPage(id: string) {
  return requestAdminApi<GeoPageDetail>(`/admin/geo-pages/${id}`);
}

export async function createGeoPage(payload: GeoPageMutationPayload) {
  return requestAdminApi<GeoPageDetail>(
    "/admin/geo-pages",
    jsonRequestInit("POST", payload),
  );
}

export async function updateGeoPage(id: string, payload: GeoPageMutationPayload) {
  return requestAdminApi<GeoPageDetail>(
    `/admin/geo-pages/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

// Submissions Methods
export async function submitToolPublic(payload: CreateToolSubmissionInput) {
  return requestApi<ToolSubmissionDetail>("/submissions", jsonRequestInit("POST", payload));
}

function buildAdminSubmissionQuery(
  query: {
    q?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  } = {},
) {
  const params = new URLSearchParams();

  if (query.q) params.set("q", query.q);
  if (query.status && query.status !== "all") {
    params.set("status", query.status);
  }
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));

  const value = params.toString();
  return value ? `?${value}` : "";
}

export async function getAdminSubmissions(query?: {
  q?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  return requestAdminApi<{
    items: ToolSubmissionListItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }>(`/admin/submissions${buildAdminSubmissionQuery(query)}`);
}

export async function getAdminSubmission(id: string) {
  return requestAdminApi<ToolSubmissionDetail>(`/admin/submissions/${id}`);
}

export async function updateAdminSubmission(id: string, payload: UpdateToolSubmissionInput) {
  return requestAdminApi<ToolSubmissionDetail>(
    `/admin/submissions/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function convertSubmissionToTool(id: string) {
  return requestAdminApi<ToolDetail>(
    `/admin/submissions/${id}/convert-to-tool`,
    jsonRequestInit("POST", {}),
  );
}


export async function archiveSubmission(id: string) {
  return requestAdminApi<ToolSubmissionDetail>(
    `/admin/submissions/${id}`,
    { method: "DELETE" },
  );
}

function buildAdminAiDraftQuery(query: AiDraftListQuery = {}) {
  const params = new URLSearchParams();

  if (query.q) params.set("q", query.q);
  if (query.status && query.status !== "all") {
    params.set("status", query.status);
  }
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));

  const value = params.toString();
  return value ? `?${value}` : "";
}

export async function getAdminAiDrafts(query?: AiDraftListQuery) {
  return requestAdminApi<{
    items: AiDraftListItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }>(`/admin/ai-drafts${buildAdminAiDraftQuery(query)}`);
}

export async function getAdminAiDraft(id: string) {
  return requestAdminApi<AiDraftDetail>(`/admin/ai-drafts/${id}`);
}

export async function updateAdminAiDraft(
  id: string,
  payload: UpdateAiDraftInput,
) {
  return requestAdminApi<AiDraftDetail>(
    `/admin/ai-drafts/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function transitionAdminAiDraft(
  id: string,
  action:
    | "start-review"
    | "needs-rewrite"
    | "reject"
    | "mark-duplicate"
    | "block-risk"
    | "return-to-pending",
  payload: TransitionAiDraftInput = {},
) {
  return requestAdminApi<AiDraftDetail>(
    `/admin/ai-drafts/${id}/${action}`,
    jsonRequestInit("POST", payload),
  );
}

export async function approveAdminAiDraftAsTool(
  id: string,
  payload: {
    categoryId?: string;
    tagIds?: string[];
    confirmedPricingType?: "free" | "freemium" | "paid" | "unknown";
    confirmedFaqIds?: string[];
    reviewNotes?: string;
  },
) {
  return requestAdminApi<{
    toolId: string;
    name: string;
    slug: string;
  }>(
    `/admin/ai-drafts/${id}/approve-as-tool-draft`,
    jsonRequestInit("POST", payload),
  );
}

export type * from "./types";

