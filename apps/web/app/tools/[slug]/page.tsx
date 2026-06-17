import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";

import { PricingBadge } from "@/components/catalog/status-badge";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { getToolBySlug } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let tool: Awaited<ReturnType<typeof getToolBySlug>>;

  try {
    tool = await getToolBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const content = tool.content;

  return (
    <PublicShell>
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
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
