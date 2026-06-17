import { clearAdminToken } from "@/lib/api/admin-proxy";

export async function POST() {
  return clearAdminToken();
}
