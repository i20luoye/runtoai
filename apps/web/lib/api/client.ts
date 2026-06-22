// Hotfix: Align web API base URL env handling for admin SSR (trigger redeployment)
import type { ApiResponse } from "@runtoai/types";

const getApiBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  if (typeof window === "undefined" && process.env.API_URL) {
    const url = process.env.API_URL;
    return url.endsWith("/api") ? url : `${url}/api`;
  }

  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    const url = process.env.NEXT_PUBLIC_API_BASE_URL;
    return url.endsWith("/api") ? url : `${url}/api`;
  }

  return "http://localhost:3001/api";
};

export const API_BASE_URL = getApiBaseUrl();

const DEFAULT_TIMEOUT_MS = 10_000;

type NextFetchOptions = {
  revalidate?: number | false;
  tags?: string[];
};

export type ApiRequestInit = RequestInit & {
  timeoutMs?: number;
  next?: NextFetchOptions;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload?: unknown,
  ) {
    super(message);
  }
}

export async function requestApi<T>(
  path: string,
  init: ApiRequestInit = {},
): Promise<T> {
  return requestJson<T>(`${API_BASE_URL}${path}`, init);
}

export async function requestAdminApi<T>(
  path: string,
  init: ApiRequestInit = {},
): Promise<T> {
  if (typeof window === "undefined") {
    throw new ApiError("Client admin API cannot run on the server", 500);
  }

  try {
    return await requestJson<T>(`/api${path}`, {
      ...init,
      credentials: "include",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      window.location.href = "/admin/login";
    }

    throw error;
  }
}

export function jsonRequestInit(
  method: "POST" | "PATCH",
  body: unknown,
): ApiRequestInit {
  return {
    method,
    body: JSON.stringify(body),
  };
}

export async function requestJson<T>(
  url: string,
  init: ApiRequestInit = {},
): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, signal, ...fetchInit } = init;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const defaultCache = fetchInit.next
      ? {}
      : { cache: "no-store" as RequestCache };
    const response = await fetch(url, {
      ...defaultCache,
      ...fetchInit,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    });
    const body = await parseResponse<T>(response);

    if (!response.ok || !body.success) {
      throw new ApiError(
        responseMessage(body) || `API request failed with status ${response.status}`,
        response.status,
        body,
      );
    }

    return body.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(`API request timed out after ${timeoutMs}ms`, 408);
    }

    throw new ApiError(
      error instanceof Error ? error.message : "API request failed",
      0,
      error,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

async function parseResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as ApiResponse<T>;
  }

  const text = await response.text();
  return {
    success: response.ok,
    data: text as T,
    message: text,
  };
}

function responseMessage<T>(body: ApiResponse<T>) {
  if (body.message) {
    return body.message;
  }

  const errorMessage = body.error?.message;
  return Array.isArray(errorMessage) ? errorMessage.join("; ") : errorMessage;
}
