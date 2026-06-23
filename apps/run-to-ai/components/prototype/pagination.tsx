import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Pagination({
  current = 1,
  total = 5,
}: {
  current?: number
  total?: number
}) {
  return (
    <nav
      className="flex items-center justify-center gap-1"
      aria-label="分页"
    >
      <button
        type="button"
        className="flex h-9 items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground hover:bg-secondary disabled:opacity-50"
        disabled={current === 1}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        上一页
      </button>
      {Array.from({ length: total }).map((_, i) => {
        const page = i + 1
        return (
          <button
            key={page}
            type="button"
            aria-current={page === current ? 'page' : undefined}
            className={cn(
              'flex size-9 items-center justify-center rounded-lg border text-sm font-medium',
              page === current
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground hover:bg-secondary',
            )}
          >
            {page}
          </button>
        )
      })}
      <button
        type="button"
        className="flex h-9 items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm text-foreground hover:bg-secondary"
      >
        下一页
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
