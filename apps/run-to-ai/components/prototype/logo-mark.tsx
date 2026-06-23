import { cn } from '@/lib/utils'

export function LogoMark({
  name,
  color,
  className,
}: {
  name: string
  color: string
  className?: string
}) {
  const initial = name.replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g, '').slice(0, 2)
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl font-semibold text-white',
        className,
      )}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      <span className="text-[0.9em] leading-none">{initial}</span>
    </div>
  )
}
