import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { getGeoPages } from "@/lib/api";
import type { GeoPageType } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI 工具使用场景与选型指南 - RunToAI",
  description:
    "围绕写作、绘画、视频、编程、办公、营销等场景，帮你快速找到合适的 AI 工具。",
};

const typeOptions: Array<{ value: GeoPageType | "all"; label: string }> = [
  { value: "all", label: "全部" },
  { value: "scenario", label: "场景" },
  { value: "best_tools", label: "最佳工具" },
  { value: "alternatives", label: "替代品" },
  { value: "comparison", label: "对比" },
  { value: "guide", label: "指南" },
  { value: "faq", label: "FAQ" },
];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function paramValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(type: string, page: number) {
  const params = new URLSearchParams();
  if (type && type !== "all") params.set("type", type);
  if (page > 1) params.set("page", String(page));
  const value = params.toString();
  return value ? `/geo?${value}` : "/geo";
}

export default async function GeoPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const type = paramValue(params, "type") ?? "all";
  const currentPage = Math.max(Number(paramValue(params, "page") ?? "1"), 1);
  const selectedType = typeOptions.some((item) => item.value === type)
    ? (type as GeoPageType | "all")
    : "all";
  const pages = await getGeoPages({
    type: selectedType,
    page: currentPage,
    limit: 12,
  });

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="grid gap-5 border-b border-border pb-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-medium text-primary">GEO Guides</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl">
              AI 工具使用场景与选型指南
            </h1>
          </div>
          <p className="max-w-2xl text-base leading-8 text-muted-foreground lg:pt-10">
            围绕写作、绘画、视频、编程、办公、营销等场景，帮你快速找到合适的 AI 工具。
          </p>
        </section>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label="GEO 类型筛选">
          {typeOptions.map((item) => (
            <Link
              key={item.value}
              href={pageHref(item.value, 1)}
              className={
                item.value === selectedType
                  ? "rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                  : "rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-primary hover:text-primary"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {pages.items.length > 0 ? (
          <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pages.items.map((page) => (
              <article
                key={page.id}
                className="rounded-lg border border-border bg-card p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-primary">
                    {page.type}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {page.toolCount} 个工具
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold tracking-tight">
                  <Link href={`/geo/${page.slug}`}>{page.title}</Link>
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {page.summary}
                </p>
                <Button asChild variant="outline" size="sm" className="mt-5">
                  <Link href={`/geo/${page.slug}`}>
                    查看指南
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </article>
            ))}
          </section>
        ) : (
          <div className="mt-8 rounded-lg border border-border bg-card px-6 py-14 text-center text-sm text-muted-foreground">
            暂无已发布 GEO 页面
          </div>
        )}

        <div className="mt-8 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            第 {pages.page} / {pages.totalPages} 页，共 {pages.total} 条
          </span>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={pageHref(selectedType, Math.max(pages.page - 1, 1))}>
                上一页
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link
                href={pageHref(
                  selectedType,
                  Math.min(pages.page + 1, pages.totalPages),
                )}
              >
                下一页
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
