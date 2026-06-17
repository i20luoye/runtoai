import { NextRequest } from "next/server";

import { proxyAdminLogin } from "@/lib/api/admin-proxy";

export async function POST(request: NextRequest) {
  return proxyAdminLogin(request);
}
