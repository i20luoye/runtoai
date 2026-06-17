import { jsonRequestInit, requestApi } from "./client";
import type {
  Category,
  CategoryMutationPayload,
  Tag,
  TagMutationPayload,
  ToolDetail,
  ToolListItem,
  ToolMutationPayload,
  ToolStatus,
} from "./types";

export async function getCategories() {
  return requestApi<Category[]>("/categories");
}

export async function createCategory(payload: CategoryMutationPayload) {
  return requestApi<Category>(
    "/admin/categories",
    jsonRequestInit("POST", payload),
  );
}

export async function updateCategory(
  id: string,
  payload: CategoryMutationPayload,
) {
  return requestApi<Category>(
    `/admin/categories/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function getTags() {
  return requestApi<Tag[]>("/tags");
}

export async function createTag(payload: TagMutationPayload) {
  return requestApi<Tag>("/admin/tags", jsonRequestInit("POST", payload));
}

export async function updateTag(id: string, payload: TagMutationPayload) {
  return requestApi<Tag>(`/admin/tags/${id}`, jsonRequestInit("PATCH", payload));
}

export async function getTools() {
  return requestApi<ToolListItem[]>("/tools");
}

export async function getToolBySlug(slug: string) {
  return requestApi<ToolDetail>(`/tools/${slug}`);
}

export async function getAdminTools(status?: ToolStatus | "all") {
  const suffix = status && status !== "all" ? `?status=${status}` : "";
  return requestApi<ToolListItem[]>(`/admin/tools${suffix}`);
}

export async function getAdminTool(id: string) {
  return requestApi<ToolDetail>(`/admin/tools/${id}`);
}

export async function createTool(payload: ToolMutationPayload) {
  return requestApi<ToolDetail>("/admin/tools", jsonRequestInit("POST", payload));
}

export async function updateTool(id: string, payload: ToolMutationPayload) {
  return requestApi<ToolDetail>(
    `/admin/tools/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export type * from "./types";
