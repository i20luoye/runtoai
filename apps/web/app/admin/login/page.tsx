import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { ApiError } from "@/lib/api/client";
import { getAdminMeServer } from "@/lib/api/server";

export default async function AdminLoginPage() {
  try {
    await getAdminMeServer();
    redirect("/admin/tools");
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }
  }

  return (
    <main className="grid min-h-dvh bg-background px-4 py-10 sm:px-6 lg:grid-cols-[1fr_28rem] lg:px-8">
      <section className="mx-auto flex w-full max-w-4xl flex-col justify-center">
        <p className="text-sm font-medium text-primary">RunToAI Admin</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
          管理工具、分类和标签内容
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">
          登录后台后可以维护工具状态、SEO 信息、FAQ、分类和标签，为前台导航站提供稳定内容。
        </p>
      </section>
      <section className="mx-auto flex w-full max-w-md items-center">
        <AdminLoginForm />
      </section>
    </main>
  );
}
