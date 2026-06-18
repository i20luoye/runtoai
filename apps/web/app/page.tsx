import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Send, Sparkles } from "lucide-react";

import { HomeSearchForm } from "@/components/catalog/home-search-form";
import { ToolCard } from "@/components/catalog/tool-card";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { getCategories, getGeoPages, getTags, getTools } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RunToAI - 快速找到适合你的 AI 工具",
  description:
    "RunToAI 收录 AI 写作、AI 绘画、AI 视频、AI 编程、AI 搜索、AI Agent 等实用工具，帮你按场景快速发现值得使用的 AI 应用。",
};

export default async function Home() {
  const [categories, tags, latestTools, geoPages] = await Promise.all([
    getCategories(),
    getTags(),
    getTools({ page: 1, pageSize: 12 }),
    getGeoPages({ page: 1, limit: 6 }),
  ]);
  const featuredCategories = categories
    .filter((category) => category.isFeatured)
    .concat(categories.filter((category) => !category.isFeatured))
    .slice(0, 10);
  const featuredTools = latestTools.items.filter((tool) => tool.isFeatured);
  const recommendedTools =
    featuredTools.length >= 3 ? featuredTools.slice(0, 6) : latestTools.items.slice(0, 6);
  const newestTools = latestTools.items.slice(0, 6);
  const popularTags = tags.slice(0, 16);

  return (
    <PublicShell>
      <main>
        <section className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <div className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground shadow-[0_18px_45px_-36px_rgba(17,17,17,0.35)]">
              <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
              AI 工具导航与应用发现平台
            </div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-6xl">
              快速找到适合你的 AI 工具
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
              RunToAI 收录 AI 写作、AI 绘画、AI 视频、AI 编程、AI 搜索、AI
              Agent 等实用工具，帮你按场景快速发现值得使用的 AI 应用。
            </p>

            <HomeSearchForm />

            <div className="mt-6 flex flex-wrap gap-2">
              {featuredCategories.slice(0, 6).map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition hover:border-primary hover:text-primary"
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/tools">
                  浏览 AI 工具
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/submit">
                  提交 AI 工具
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>

          <aside className="grid content-center gap-4">
            <div className="rounded-lg border border-border bg-card p-6 shadow-[0_24px_70px_-52px_rgba(17,17,17,0.45)]">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                热门分类
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {featuredCategories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/categories/${category.slug}`}
                    className="rounded-lg border border-border bg-background px-3 py-3 text-sm font-medium transition hover:border-primary hover:text-primary"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </section>

        <ToolSection title="推荐工具" tools={recommendedTools} />
        <GeoSection pages={geoPages.items.slice(0, 6)} />
        <ToolSection title="最新工具" tools={newestTools} />

        <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm font-medium text-primary">Submit</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              提交 AI 工具
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              发现值得收录的 AI 应用后，可以先从提交入口进入。完整投稿流程会在后续阶段补齐。
            </p>
            <Button asChild className="mt-6" variant="outline">
              <Link href="/submit">进入提交入口</Link>
            </Button>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm font-medium text-primary">Tags</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              热门标签
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {popularTags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/tags/${tag.slug}`}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground transition hover:border-primary hover:text-primary"
                >
                  {tag.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}

function GeoSection({
  pages,
}: {
  pages: Awaited<ReturnType<typeof getGeoPages>>["items"];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">GEO Guides</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            按场景找到 AI 工具
          </h2>
        </div>
        <Button asChild variant="outline">
          <Link href="/geo">查看全部</Link>
        </Button>
      </div>
      {pages.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pages.map((page) => (
            <Link
              key={page.id}
              href={`/geo/${page.slug}`}
              className="rounded-lg border border-border bg-card p-5 transition hover:border-primary"
            >
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-primary">
                {page.type}
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">
                {page.title}
              </h3>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                {page.summary}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          暂无已发布 GEO 页面
        </div>
      )}
    </section>
  );
}

function ToolSection({
  title,
  tools,
}: {
  title: string;
  tools: Awaited<ReturnType<typeof getTools>>["items"];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">RunToAI</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h2>
        </div>
        <Button asChild variant="outline">
          <Link href="/tools">查看全部</Link>
        </Button>
      </div>
      {tools.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          暂无已发布工具
        </div>
      )}
    </section>
  );
}
