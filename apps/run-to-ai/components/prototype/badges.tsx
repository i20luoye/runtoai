import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { Pricing } from '@/lib/prototype-data'

const pricingStyles: Record<Pricing, string> = {
  免费: 'bg-success/10 text-success border-success/20',
  免费增值: 'bg-primary/10 text-primary border-primary/20',
  付费: 'bg-warning/10 text-warning border-warning/20',
  试用: 'bg-muted text-muted-foreground border-border',
}

export function PricingBadge({
  pricing,
  className,
}: {
  pricing: Pricing
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium',
        pricingStyles[pricing],
        className,
      )}
    >
      {pricing}
    </span>
  )
}

export function TagBadge({
  name,
  slug,
  className,
}: {
  name: string
  slug?: string
  className?: string
}) {
  const base = cn(
    'inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground transition-colors',
    slug && 'hover:border-primary/40 hover:text-primary',
    className,
  )
  if (slug) {
    return (
      <Link href={`/prototype/tags/${slug}`} className={base}>
        {name}
      </Link>
    )
  }
  return <span className={base}>{name}</span>
}
