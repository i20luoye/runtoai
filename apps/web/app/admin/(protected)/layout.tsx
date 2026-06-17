import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { ApiError } from "@/lib/api/client";
import { getAdminMeServer } from "@/lib/api/server";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    await getAdminMeServer();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/admin/login");
    }
    throw error;
  }

  return <AdminShell>{children}</AdminShell>;
}
