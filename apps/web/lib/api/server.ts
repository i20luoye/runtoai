import { cookies } from "next/headers";

import { API_BASE_URL, jsonRequestInit, requestJson } from "./client";
import type { ApiRequestInit } from "./client";
import type {
  AdminProfile,
  Category,
  CategoryMutationPayload,
  Tag,
  TagMutationPayload,
  ToolDetail,
  ToolListItem,
  ToolMutationPayload,
  ToolStatus,
} from "./types";

async function adminToken() {
  const cookieStore = await cookies();
  return cookieStore.get("runtoai_admin_token")?.value ?? null;
}

async function requestAdminApiServer<T>(
  path: string,
  init: ApiRequestInit = {},
): Promise<T> {
  const token = await adminToken();
  return requestJson<T>(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
}

export async function getAdminMeServer() {
  return requestAdminApiServer<AdminProfile>("/admin/auth/me");
}

export async function getAdminToolsServer(status?: ToolStatus | "all") {
  const suffix = status && status !== "all" ? `?status=${status}` : "";
  return requestAdminApiServer<ToolListItem[]>(`/admin/tools${suffix}`);
}

export async function getAdminToolServer(id: string) {
  return requestAdminApiServer<ToolDetail>(`/admin/tools/${id}`);
}

export async function createToolServer(payload: ToolMutationPayload) {
  return requestAdminApiServer<ToolDetail>(
    "/admin/tools",
    jsonRequestInit("POST", payload),
  );
}

export async function updateToolServer(id: string, payload: ToolMutationPayload) {
  return requestAdminApiServer<ToolDetail>(
    `/admin/tools/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function createCategoryServer(payload: CategoryMutationPayload) {
  return requestAdminApiServer<Category>(
    "/admin/categories",
    jsonRequestInit("POST", payload),
  );
}

export async function updateCategoryServer(
  id: string,
  payload: CategoryMutationPayload,
) {
  return requestAdminApiServer<Category>(
    `/admin/categories/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function createTagServer(payload: TagMutationPayload) {
  return requestAdminApiServer<Tag>("/admin/tags", jsonRequestInit("POST", payload));
}

export async function updateTagServer(id: string, payload: TagMutationPayload) {
  return requestAdminApiServer<Tag>(
    `/admin/tags/${id}`,
    jsonRequestInit("PATCH", payload),
  );
}

export async function getAdminSearchStatusServer() {
  return requestAdminApiServer<{
    connected: boolean;
    toolsCollectionExists: boolean;
    documentCount: number;
    error: string | null;
  }>("/admin/search/status");
}
