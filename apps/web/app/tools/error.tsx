"use client";

import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";

export default function ToolsError({ reset }: { reset: () => void }) {
  return (
    <PublicShell>
      <main className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-3xl items-center px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-lg border border-border bg-card p-8">
          <h1 className="text-2xl font-semibold tracking-tight">
            工具列表加载失败
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            请确认 API 服务正在运行，然后重试。
          </p>
          <Button className="mt-6" type="button" onClick={reset}>
            重试
          </Button>
        </section>
      </main>
    </PublicShell>
  );
}
