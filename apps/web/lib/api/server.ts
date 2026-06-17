import { cookies } from "next/headers";

import { API_BASE_URL, ApiError, jsonRequestInit } from "./client";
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

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

async function adminToken() {
  const cookieStore = await cookies();
  return cookieStore.get("runtoai_admin_token")?.value ?? null;
}

async function requestAdminApiServer<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await adminToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    throw new ApiError(
      `Admin API request failed with status ${response.status}`,
      response.status,
    );
  }

  const body = (await response.json()) as ApiResponse<T>;
  return body.data;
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
