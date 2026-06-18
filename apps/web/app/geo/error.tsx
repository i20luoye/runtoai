"use client";

import Link from "next/link";

import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";

export default function GeoError() {
  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="rounded-lg border border-border bg-card px-6 py-14">
          <h1 className="text-2xl font-semibold tracking-tight">页面加载失败</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            GEO 指南暂时无法加载，请稍后再试。
          </p>
          <Button asChild className="mt-6">
            <Link href="/tools">先浏览工具</Link>
          </Button>
        </div>
      </main>
    </PublicShell>
  );
}
