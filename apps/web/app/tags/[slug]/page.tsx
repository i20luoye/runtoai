import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ToolCard } from "@/components/catalog/tool-card";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { getTagBySlug, getTools } from "@/lib/api";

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

async function loadTag(slug: string) {
  try {
    return await getTagBySlug(slug);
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
  const tag = await loadTag(slug);

  return {
    title: `${tag.name} AI工具 - RunToAI`,
    description: `浏览 RunToAI 收录的 ${tag.name} 相关 AI 工具，快速发现适合你的应用。`,
  };
}

export default async function TagDetailPage({
  params,
  searchParams,
}: {
  params: PageParams;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Math.max(Number(paramValue(query, "page") ?? "1"), 1);
  const [tag, result] = await Promise.all([
    loadTag(slug),
    getTools({ tag: slug, page, pageSize: 12 }),
  ]);

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-primary">Tag</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {tag.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            {tag.description || `${tag.name} 相关 AI 工具`}
          </p>
        </div>

        {result.items.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {result.items.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </section>
        ) : (
          <section className="rounded-lg border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            该标签下暂无匹配工具
          </section>
        )}

        <div className="mt-8 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            第 {result.page} / {result.totalPages} 页
          </span>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/tags/${slug}?page=${Math.max(result.page - 1, 1)}`}>
                上一页
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/tags/${slug}?page=${Math.min(
                  result.page + 1,
                  result.totalPages,
                )}`}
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
