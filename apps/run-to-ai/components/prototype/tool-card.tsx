import Link from 'next/link'
import { ExternalLink, Flame, Sparkles } from 'lucide-react'
import type { Tool } from '@/lib/prototype-data'
import { getCategoryName, getTagName } from '@/lib/prototype-data'
import { LogoMark } from './logo-mark'
import { RatingStars } from './rating-stars'
import { FavoriteButton } from './favorite-button'
import { PricingBadge, TagBadge } from './badges'

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
      <div className="flex items-start gap-3">
        <LogoMark name={tool.name} color={tool.color} className="size-12 text-lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/prototype/tools/${tool.slug}`}
              className="truncate font-semibold text-foreground hover:text-primary"
            >
              {tool.name}
            </Link>
            {tool.hot && (
              <span className="inline-flex items-center gap-0.5 rounded bg-warning/10 px-1.5 py-0.5 text-[10px] font-medium text-warning">
                <Flame className="size-3" aria-hidden="true" />
                热门
              </span>
            )}
            {tool.isNew && (
              <span className="inline-flex items-center gap-0.5 rounded bg-success/10 px-1.5 py-0.5 text-[10px] font-medium text-success">
                <Sparkles className="size-3" aria-hidden="true" />
                最新
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <RatingStars rating={tool.rating} showValue />
            <span className="text-xs text-muted-foreground">
              ({tool.ratingCount.toLocaleString('zh-CN')})
            </span>
          </div>
        </div>
        <FavoriteButton count={tool.favorites} />
      </div>

      <Link href={`/prototype/tools/${tool.slug}`} className="mt-3 flex-1">
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {tool.tagline}
        </p>
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Link
          href={`/prototype/categories/${tool.category}`}
          className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground hover:opacity-80"
        >
          {getCategoryName(tool.category)}
        </Link>
        <PricingBadge pricing={tool.pricing} />
        {tool.tags.slice(0, 2).map((t) => (
          <TagBadge key={t} name={getTagName(t)} slug={t} />
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
        <Link
          href={`/prototype/tools/${tool.slug}`}
          className="flex-1 rounded-lg bg-secondary px-3 py-2 text-center text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent"
        >
          查看详情
        </Link>
        <a
          href={tool.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          访问官网
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
