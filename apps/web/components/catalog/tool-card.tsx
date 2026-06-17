import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ToolListItem } from "@/lib/api";
import { PricingBadge } from "./status-badge";

export function ToolCard({ tool }: { tool: ToolListItem }) {
  return (
    <article className="rounded-lg border border-border bg-card p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]">
      <div className="flex items-start gap-4">
        <Link
          href={`/tools/${tool.slug}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary text-sm font-semibold text-primary"
        >
          {tool.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tool.logoUrl}
              alt={`${tool.name} logo`}
              className="h-full w-full object-cover"
            />
          ) : (
            tool.name.slice(0, 2)
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <Link href={`/tools/${tool.slug}`} className="min-w-0">
              <h2 className="truncate text-lg font-semibold tracking-tight">
                {tool.name}
              </h2>
            </Link>
            <PricingBadge pricingType={tool.pricingType} />
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {tool.tagline || tool.description || "暂未填写简介"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tool.categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="rounded-full bg-secondary px-2.5 py-1 text-xs text-foreground"
          >
            {category.name}
          </Link>
        ))}
        {tool.tags.slice(0, 4).map((tag) => (
          <Link
            key={tag.id}
            href={`/tags/${tag.slug}`}
            className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
          >
            {tag.name}
          </Link>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href={`/tools/${tool.slug}`}>查看详情</Link>
        </Button>
        <Button asChild size="sm">
          <a href={tool.websiteUrl} target="_blank" rel="noreferrer">
            官网
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
      </div>
    </article>
  );
}
