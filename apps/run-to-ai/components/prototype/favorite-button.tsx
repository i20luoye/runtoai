'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function FavoriteButton({
  count = 0,
  variant = 'icon',
  className,
}: {
  count?: number
  variant?: 'icon' | 'full'
  className?: string
}) {
  const [active, setActive] = useState(false)

  function toggle(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setActive((v) => {
      const next = !v
      toast[next ? 'success' : 'message'](next ? '已加入收藏' : '已取消收藏')
      return next
    })
  }

  if (variant === 'full') {
    return (
      <Button
        type="button"
        variant={active ? 'default' : 'outline'}
        onClick={toggle}
        className={cn(className)}
      >
        <Heart
          className={cn('size-4', active && 'fill-current')}
          aria-hidden="true"
        />
        {active ? '已收藏' : '收藏'}
        <span className="tabular-nums opacity-80">
          {(count + (active ? 1 : 0)).toLocaleString('zh-CN')}
        </span>
      </Button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? '取消收藏' : '收藏'}
      className={cn(
        'flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary',
        active && 'border-primary/40 text-primary',
        className,
      )}
    >
      <Heart className={cn('size-4', active && 'fill-current')} aria-hidden="true" />
    </button>
  )
}
