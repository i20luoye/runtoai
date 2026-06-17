import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";

import { ToolCard } from "@/components/catalog/tool-card";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import {
  getCategories,
  getSearchTools,
  getTags,
  getTools,
  type PricingType,
  type ToolListQuery,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI工具大全 - RunToAI",
  description:
    "浏览 RunToAI 收录的 AI 工具，按分类、标签、价格和使用场景快速筛选适合你的 AI 应用。",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const pricingTypes = ["all", "free", "freemium", "paid", "unknown"] as const;

function paramValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(
  page: number,
  values: {
    q: string;
    category: string;
    tag: string;
    pricingType: string;
  },
) {
  const params = new URLSearchParams();
  if (values.q) params.set("q", values.q);
  if (values.category) params.set("category", values.category);
  if (values.tag) params.set("tag", values.tag);
  if (values.pricingType && values.pricingType !== "all") {
    params.set("pricingType", values.pricingType);
  }
  params.set("page", String(page));
  return `/tools?${params.toString()}`;
}

async function getToolsResult(query: ToolListQuery) {
  try {
    return {
      result: await getSearchTools(query),
      fallback: false,
    };
  } catch {
    return {
      result: await getTools(query),
      fallback: true,
    };
  }
}

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = paramValue(params, "q") ?? "";
  const category = paramValue(params, "category") ?? "";
  const tag = paramValue(params, "tag") ?? "";
  const pricingType = paramValue(params, "pricingType") ?? "all";
  const page = Math.max(Number(paramValue(params, "page") ?? "1"), 1);
  const safePricingType = pricingTypes.includes(
    pricingType as (typeof pricingTypes)[number],
  )
    ? pricingType
    : "all";
  const query = {
    q,
    category,
    tag,
    pricingType: safePricingType as PricingType | "all",
    page,
    pageSize: 12,
  };

  const [categories, tags, toolsResult] = await Promise.all([
    getCategories(),
    getTags(),
    getToolsResult(query),
  ]);
  const { result, fallback } = toolsResult;
  const values = { q, category, tag, pricingType: safePricingType };

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-primary">Tools</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            AI 工具大全
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            按关键词、分类、标签和定价类型筛选已发布的 AI 工具。
          </p>
        </div>

        <form className="mb-8 grid gap-3 rounded-lg border border-border bg-card p-4 lg:grid-cols-[1.2fr_1fr_1fr_12rem_auto_auto]">
          <label className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              name="q"
              defaultValue={q}
              className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
              placeholder="搜索 AI 工具、场景或关键词"
            />
          </label>
          <select
            name="category"
            defaultValue={category}
            className="h-11 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          >
            <option value="">全部分类</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            name="tag"
            defaultValue={tag}
            className="h-11 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          >
            <option value="">全部标签</option>
            {tags.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            name="pricingType"
            defaultValue={safePricingType}
            className="h-11 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          >
            <option value="all">全部价格</option>
            <option value="free">免费</option>
            <option value="freemium">免费增值</option>
            <option value="paid">付费</option>
            <option value="unknown">未知</option>
          </select>
          <Button type="submit">筛选</Button>
          <Button asChild variant="outline">
            <Link href="/tools">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              清空
            </Link>
          </Button>
        </form>

        {fallback ? (
          <div className="mb-6 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            搜索服务暂不可用，已切换到数据库筛选结果。
          </div>
        ) : null}

        {result.items.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {result.items.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </section>
        ) : (
          <section className="rounded-lg border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            没有找到匹配工具
          </section>
        )}

        <div className="mt-8 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            第 {result.page} / {result.totalPages} 页，共 {result.total} 个工具
          </span>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={pageHref(Math.max(result.page - 1, 1), values)}>
                上一页
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link
                href={pageHref(
                  Math.min(result.page + 1, result.totalPages),
                  values,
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
