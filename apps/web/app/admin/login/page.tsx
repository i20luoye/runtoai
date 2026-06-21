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
    <main className="min-h-dvh bg-background">
      <div className="mx-auto grid min-h-dvh w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-10 sm:px-8 lg:grid-cols-[1.05fr_420px] lg:gap-16">
        <section className="flex flex-col justify-center">
          <p className="text-sm font-medium text-primary">RunToAI Admin</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            管理工具、分类和标签内容
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground">
            登录后台后可以维护工具状态、SEO 信息、FAQ、分类和标签，为前台导航站提供稳定内容。
          </p>
        </section>

        <section className="mx-auto flex w-full max-w-[420px] items-center justify-center lg:mx-0">
          <AdminLoginForm />
        </section>
      </div>
    </main>
  );
}
