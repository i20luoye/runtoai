import Link from 'next/link'
import { ArrowUpRight, CalendarDays, Eye, Flame } from 'lucide-react'
import type { GeoScenario, NewsItem } from '@/lib/prototype-data'

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <Link
      href={`/prototype/news/${item.slug}`}
      className="group flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <div className="flex items-center gap-2 text-xs">
        <span className="rounded-md bg-accent px-2 py-0.5 font-medium text-accent-foreground">
          {item.category}
        </span>
        {item.hot && (
          <span className="inline-flex items-center gap-0.5 text-warning">
            <Flame className="size-3" aria-hidden="true" />
            热门
          </span>
        )}
        <span className="ml-auto flex items-center gap-1 text-muted-foreground">
          <CalendarDays className="size-3" aria-hidden="true" />
          {item.date}
        </span>
      </div>
      <h3 className="mt-2 line-clamp-2 font-semibold leading-snug text-foreground group-hover:text-primary">
        {item.title}
      </h3>
      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {item.summary}
      </p>
    </Link>
  )
}

export function GeoCard({ item }: { item: GeoScenario }) {
  return (
    <Link
      href={`/prototype/geo/${item.slug}`}
      className="group flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <div className="flex items-center gap-2 text-xs">
        <span className="rounded-md bg-primary/10 px-2 py-0.5 font-medium text-primary">
          {item.type}
        </span>
        {item.hot && (
          <span className="inline-flex items-center gap-0.5 text-warning">
            <Flame className="size-3" aria-hidden="true" />
            热门
          </span>
        )}
      </div>
      <h3 className="mt-2 flex items-start gap-1 font-semibold leading-snug text-foreground group-hover:text-primary">
        {item.title}
        <ArrowUpRight className="mt-0.5 size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      </h3>
      <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {item.summary}
      </p>
      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Eye className="size-3" aria-hidden="true" />
          {item.views.toLocaleString('zh-CN')}
        </span>
        <span>{item.recommended.length} 款推荐工具</span>
      </div>
    </Link>
  )
}
