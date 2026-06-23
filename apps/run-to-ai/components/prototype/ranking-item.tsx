import Link from 'next/link'
import { Heart, Eye } from 'lucide-react'
import type { Tool } from '@/lib/prototype-data'
import { getCategoryName } from '@/lib/prototype-data'
import { cn } from '@/lib/utils'
import { LogoMark } from './logo-mark'
import { RatingStars } from './rating-stars'

export function RankingItem({
  tool,
  rank,
  metric = 'views',
}: {
  tool: Tool
  rank: number
  metric?: 'views' | 'favorites' | 'rating'
}) {
  const rankStyle =
    rank === 1
      ? 'bg-warning text-warning-foreground'
      : rank === 2
        ? 'bg-primary text-primary-foreground'
        : rank === 3
          ? 'bg-success text-success-foreground'
          : 'bg-secondary text-muted-foreground'

  return (
    <Link
      href={`/prototype/tools/${tool.slug}`}
      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/30 hover:bg-accent/40"
    >
      <span
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums',
          rankStyle,
        )}
      >
        {rank}
      </span>
      <LogoMark name={tool.name} color={tool.color} className="size-10" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-foreground">{tool.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {getCategoryName(tool.category)} · {tool.tagline}
        </p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        {metric === 'rating' ? (
          <RatingStars rating={tool.rating} showValue />
        ) : metric === 'favorites' ? (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Heart className="size-3.5" aria-hidden="true" />
            {tool.favorites.toLocaleString('zh-CN')}
          </span>
        ) : (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Eye className="size-3.5" aria-hidden="true" />
            {tool.views.toLocaleString('zh-CN')}
          </span>
        )}
      </div>
    </Link>
  )
}
