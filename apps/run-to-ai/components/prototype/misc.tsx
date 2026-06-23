import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, Megaphone } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SectionHeading({
  title,
  icon,
  more,
  className,
}: {
  title: string
  icon?: ReactNode
  more?: { label: string; href: string }
  className?: string
}) {
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <h2 className="flex items-center gap-2 text-lg font-bold text-foreground sm:text-xl">
        {icon}
        {title}
      </h2>
      {more && (
        <Link
          href={more.href}
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {more.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

export function AdCard({
  label = '广告',
  title,
  description,
  cta = '了解详情',
  variant = 'banner',
  className,
}: {
  label?: string
  title: string
  description?: string
  cta?: string
  variant?: 'banner' | 'side'
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-warning/30 bg-warning/5 p-4',
        variant === 'banner' && 'sm:p-5',
        className,
      )}
    >
      <span className="absolute right-2 top-2 rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
        {label}
      </span>
      <div
        className={cn(
          'flex gap-3',
          variant === 'banner' ? 'flex-row items-center' : 'flex-col',
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-warning/15 text-warning">
          <Megaphone className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{title}</p>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <Link
          href="/prototype/business"
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-lg bg-warning px-3 py-2 text-sm font-medium text-warning-foreground hover:opacity-90',
            variant === 'side' && 'mt-1 w-full justify-center',
          )}
        >
          {cta}
        </Link>
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
