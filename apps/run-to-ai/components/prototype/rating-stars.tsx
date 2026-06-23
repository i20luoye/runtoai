import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function RatingStars({
  rating,
  size = 14,
  showValue = false,
  className,
}: {
  rating: number
  size?: number
  showValue?: boolean
  className?: string
}) {
  const full = Math.floor(rating)
  const hasHalf = rating - full >= 0.5
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => {
          const active = i < full
          const half = i === full && hasHalf
          return (
            <span key={i} className="relative">
              <Star
                width={size}
                height={size}
                className="text-muted-foreground/30"
                fill="currentColor"
              />
              {(active || half) && (
                <span
                  className="absolute inset-0 overflow-hidden text-warning"
                  style={{ width: half ? '50%' : '100%' }}
                >
                  <Star width={size} height={size} fill="currentColor" />
                </span>
              )}
            </span>
          )
        })}
      </div>
      {showValue && (
        <span className="text-sm font-medium text-foreground">
          {rating.toFixed(1)}
        </span>
      )}
      <span className="sr-only">{`评分 ${rating.toFixed(1)} 分`}</span>
    </div>
  )
}
