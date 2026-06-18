import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ToolCard } from "@/components/catalog/tool-card";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { getGeoPageBySlug } from "@/lib/api";
import { siteUrl } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function loadGeoPage(slug: string) {
  try {
    return await getGeoPageBySlug(slug);
  } catch {
    notFound();
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await loadGeoPage(slug);
  const baseUrl = siteUrl();

  return {
    title: page.seoTitle || `${page.title} - RunToAI`,
    description:
      page.seoDescription ||
      `RunToAI 为你整理 ${page.title}，推荐相关 AI 工具、使用场景和常见问题。`,
    alternates: {
      canonical: page.canonicalUrl || `${baseUrl}/geo/${page.slug}`,
    },
  };
}

export default async function GeoDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await loadGeoPage(slug);
  const categories = uniqueBySlug(
    page.tools.flatMap((item) => item.tool.categories),
  ).slice(0, 8);
  const tags = uniqueBySlug(page.tools.flatMap((item) => item.tool.tags)).slice(0, 12);
  const jsonLd = buildJsonLd(page);

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {jsonLd.map((item, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        ))}

        <Button asChild variant="ghost" size="sm">
          <Link href="/geo">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            返回 GEO 指南
          </Link>
        </Button>

        <article className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <nav className="mb-5 text-sm text-muted-foreground" aria-label="面包屑">
              <Link href="/" className="hover:text-primary">
                首页
              </Link>
              <span className="px-2">/</span>
              <Link href="/geo" className="hover:text-primary">
                GEO 指南
              </Link>
              <span className="px-2">/</span>
              <span>{page.title}</span>
            </nav>

            <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-primary">
              {page.type}
            </span>
            <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl">
              {page.title}
            </h1>
            <div className="mt-6 rounded-lg border border-primary/20 bg-card px-5 py-4 text-base leading-8 text-foreground">
              {page.answerSnippet}
            </div>
            <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">
              {page.summary}
            </p>

            {page.tools.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-2xl font-semibold tracking-tight">推荐工具</h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {page.tools.map((item) => (
                    <div key={item.id} className="grid gap-3">
                      <ToolCard tool={item.tool} />
                      {item.reason ? (
                        <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
                          {item.reason}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="mt-10 rounded-lg border border-border bg-card p-6">
              <h2 className="text-2xl font-semibold tracking-tight">指南正文</h2>
              <div className="mt-5 grid gap-4 text-base leading-8 text-muted-foreground">
                {page.content
                  .split(/\n+/)
                  .map((paragraph) => paragraph.trim())
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
              </div>
            </section>

            {page.faqs.length > 0 ? (
              <section className="mt-10">
                <h2 className="text-2xl font-semibold tracking-tight">常见问题</h2>
                <div className="mt-5 grid gap-3">
                  {page.faqs.map((faq) => (
                    <details
                      key={faq.id ?? faq.question}
                      className="rounded-lg border border-border bg-card p-5"
                    >
                      <summary className="cursor-pointer text-base font-semibold">
                        {faq.question}
                      </summary>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="grid h-fit gap-4 lg:sticky lg:top-24">
            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-base font-semibold">相关分类</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/categories/${category.slug}`}
                      className="rounded-full bg-secondary px-3 py-1.5 text-sm text-foreground"
                    >
                      {category.name}
                    </Link>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">暂无分类</span>
                )}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-base font-semibold">相关标签</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.length > 0 ? (
                  tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/tags/${tag.slug}`}
                      className="rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground"
                    >
                      {tag.name}
                    </Link>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">暂无标签</span>
                )}
              </div>
            </div>
          </aside>
        </article>
      </main>
    </PublicShell>
  );
}

function uniqueBySlug<T extends { slug: string }>(items: T[]) {
  return Array.from(new Map(items.map((item) => [item.slug, item])).values());
}

function buildJsonLd(page: Awaited<ReturnType<typeof getGeoPageBySlug>>) {
  const baseUrl = siteUrl();
  const pageUrl = `${baseUrl}/geo/${page.slug}`;
  const items: Array<Record<string, unknown>> = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "RunToAI",
          item: `${baseUrl}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "GEO 指南",
          item: `${baseUrl}/geo`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: page.title,
          item: pageUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: page.title,
      description: page.summary,
      url: pageUrl,
      datePublished: page.publishedAt,
      dateModified: page.updatedAt,
      mainEntityOfPage: pageUrl,
    },
  ];

  if (page.faqs.length > 0) {
    items.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  if (page.tools.length > 0) {
    items.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: page.tools.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.tool.name,
        url: `${baseUrl}/tools/${item.tool.slug}`,
      })),
    });
  }

  return items;
}
