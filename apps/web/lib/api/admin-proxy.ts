import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { API_BASE_URL } from "./client";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type LoginData = {
  token: string;
};

async function proxyBody(request: NextRequest) {
  const text = await request.text();
  return text ? text : undefined;
}

async function adminToken() {
  const cookieStore = await cookies();
  return cookieStore.get("runtoai_admin_token")?.value ?? null;
}

export async function proxyAdminRequest(
  request: NextRequest,
  backendPath: string,
) {
  const token = await adminToken();
  const response = await fetch(`${API_BASE_URL}${backendPath}`, {
    method: request.method,
    body: ["GET", "HEAD"].includes(request.method)
      ? undefined
      : await proxyBody(request),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const body = await response.text();
  const nextResponse = new NextResponse(body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
    },
  });

  if (response.status === 401) {
    nextResponse.cookies.delete("runtoai_admin_token");
  }

  return nextResponse;
}

export async function proxyAdminLogin(request: NextRequest) {
  const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
    method: "POST",
    body: await proxyBody(request),
    headers: {
      "Content-Type": "application/json",
    },
  });
  const body = await response.text();
  const nextResponse = new NextResponse(body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
    },
  });

  if (response.ok) {
    const parsed = JSON.parse(body) as ApiResponse<LoginData>;
    nextResponse.cookies.set("runtoai_admin_token", parsed.data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });
  }

  return nextResponse;
}

export function clearAdminToken() {
  const response = NextResponse.json({ success: true, data: { ok: true } });
  response.cookies.delete("runtoai_admin_token");

  return response;
}
