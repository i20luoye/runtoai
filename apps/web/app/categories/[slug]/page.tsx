import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ToolCard } from "@/components/catalog/tool-card";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { getCategoryBySlug, getTags, getTools } from "@/lib/api";

export const dynamic = "force-dynamic";

type PageParams = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function paramValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

async function loadCategory(slug: string) {
  try {
    return await getCategoryBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await loadCategory(slug);

  return {
    title: category.seoMeta?.title || `${category.name}工具大全 - RunToAI`,
    description:
      category.seoMeta?.description ||
      `浏览 RunToAI 收录的 ${category.name} 工具，按场景快速发现适合你的 AI 应用。`,
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: PageParams;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Math.max(Number(paramValue(query, "page") ?? "1"), 1);
  const tag = paramValue(query, "tag") ?? "";
  const [category, tags, result] = await Promise.all([
    loadCategory(slug),
    getTags(),
    getTools({ category: slug, tag, page, pageSize: 12 }),
  ]);

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-primary">Category</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {category.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            {category.description || `${category.name} 相关 AI 工具`}
          </p>
        </div>

        <form className="mb-8 flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row">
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
          <Button type="submit">筛选</Button>
          <Button asChild variant="outline">
            <Link href={`/categories/${slug}`}>清空</Link>
          </Button>
        </form>

        {result.items.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {result.items.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </section>
        ) : (
          <section className="rounded-lg border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            该分类下暂无匹配工具
          </section>
        )}

        <Pagination
          basePath={`/categories/${slug}`}
          page={result.page}
          totalPages={result.totalPages}
          tag={tag}
        />
      </main>
    </PublicShell>
  );
}

function Pagination({
  basePath,
  page,
  totalPages,
  tag,
}: {
  basePath: string;
  page: number;
  totalPages: number;
  tag: string;
}) {
  function href(nextPage: number) {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    params.set("page", String(nextPage));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="mt-8 flex items-center justify-between text-sm text-muted-foreground">
      <span>
        第 {page} / {totalPages} 页
      </span>
      <div className="flex gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={href(Math.max(page - 1, 1))}>上一页</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={href(Math.min(page + 1, totalPages))}>下一页</Link>
        </Button>
      </div>
    </div>
  );
}
