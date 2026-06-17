import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";

import { PricingBadge } from "@/components/catalog/status-badge";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { getToolBySlug, type ToolDetail } from "@/lib/api";

export const dynamic = "force-dynamic";

type PageParams = Promise<{ slug: string }>;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

async function loadTool(slug: string) {
  try {
    return await getToolBySlug(slug);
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
  const tool = await loadTool(slug);
  const title =
    tool.seoMeta?.title || `${tool.name} - AI工具详情 - RunToAI`;
  const description =
    tool.seoMeta?.description ||
    tool.tagline ||
    tool.description ||
    `查看 ${tool.name} 的功能、分类、标签和价格信息。`;
  const canonical = tool.seoMeta?.canonicalUrl || `${siteUrl}/tools/${tool.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
    },
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: PageParams;
}) {
  const { slug } = await params;
  const tool = await loadTool(slug);
  const content = tool.content;
  const jsonLd = buildToolJsonLd(tool);

  return (
    <PublicShell>
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {jsonLd.map((item, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
          />
        ))}

        <section className="rounded-lg border border-border bg-card p-6 shadow-[0_24px_70px_-56px_rgba(17,17,17,0.45)] md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <PricingBadge pricingType={tool.pricingType} />
                {tool.categories.map((category) => (
                  <span
                    key={category.id}
                    className="rounded-full bg-secondary px-2.5 py-1 text-xs"
                  >
                    {category.name}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
                {tool.name}
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">
                {tool.tagline || tool.description || "暂未填写简介"}
              </p>
            </div>
            <Button asChild>
              <a href={tool.websiteUrl} target="_blank" rel="noreferrer">
                访问官网
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {tool.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </section>

        <div className="mt-6 grid gap-6">
          <ContentBlock title="whatIs" body={content?.overview} />
          <ListBlock title="features" items={content?.features} />
          <div className="grid gap-6 md:grid-cols-2">
            <ListBlock title="pros" items={content?.pros} />
            <ListBlock title="cons" items={content?.cons} />
          </div>
          <ContentBlock title="pricingSummary" body={content?.pricingSummary} />
          <section className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-xl font-semibold tracking-tight">FAQ</h2>
            {tool.faqs.length > 0 ? (
              <div className="mt-4 divide-y divide-border">
                {tool.faqs.map((faq) => (
                  <div key={faq.question} className="py-4">
                    <h3 className="font-medium">{faq.question}</h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">暂无 FAQ</p>
            )}
          </section>
        </div>
      </main>
    </PublicShell>
  );
}

function ContentBlock({ title, body }: { title: string; body?: string | null }) {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">
        {body || "暂未填写"}
      </p>
    </section>
  );
}

function ListBlock({ title, items }: { title: string; items?: string[] }) {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {items && items.length > 0 ? (
        <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
          {items.map((item) => (
            <li key={item} className="rounded-md bg-secondary px-3 py-2">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">暂未填写</p>
      )}
    </section>
  );
}

function buildToolJsonLd(tool: ToolDetail) {
  const pageUrl = `${siteUrl}/tools/${tool.slug}`;
  const graph: Array<Record<string, unknown>> = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "RunToAI",
          item: siteUrl,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "AI工具大全",
          item: `${siteUrl}/tools`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: tool.name,
          item: pageUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: tool.name,
      description:
        tool.seoMeta?.description ||
        tool.tagline ||
        tool.description ||
        `${tool.name} AI 工具详情`,
      url: tool.websiteUrl,
      applicationCategory: tool.categories[0]?.name || "AI Tool",
      offers: {
        "@type": "Offer",
        price: tool.pricingType === "free" ? "0" : undefined,
        priceCurrency: tool.pricingType === "free" ? "USD" : undefined,
        category: tool.pricingType,
      },
    },
  ].map(removeUndefined);

  if (tool.faqs.length > 0) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return graph;
}

function removeUndefined(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .map(([key, item]) => [
        key,
        item && typeof item === "object" && !Array.isArray(item)
          ? removeUndefined(item as Record<string, unknown>)
          : item,
      ]),
  );
}
