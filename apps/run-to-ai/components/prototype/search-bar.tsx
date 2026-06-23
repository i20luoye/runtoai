'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SearchBar({
  size = 'md',
  defaultValue = '',
  className,
  compact = false,
  placeholder,
}: {
  size?: 'md' | 'lg'
  defaultValue?: string
  className?: string
  compact?: boolean
  placeholder?: string
}) {
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = value.trim()
    router.push(`/prototype/search${q ? `?q=${encodeURIComponent(q)}` : ''}`)
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className={cn('relative flex w-full items-center', className)}
    >
      <Search
        className={cn(
          'pointer-events-none absolute text-muted-foreground',
          compact ? 'left-3 size-4' : 'left-4 size-5',
        )}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          placeholder ??
          (compact ? '搜索工具…' : '搜索 AI 工具、分类或场景，例如 ChatGPT、AI 绘画')
        }
        aria-label="搜索 AI 工具"
        className={cn(
          'w-full rounded-xl border border-border bg-background text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30',
          compact
            ? 'h-10 pl-9 pr-3 text-sm'
            : size === 'lg'
              ? 'h-14 pl-11 pr-28 text-base'
              : 'h-11 pl-11 pr-28 text-sm',
        )}
      />
      {!compact && (
        <button
          type="submit"
          className={cn(
            'absolute right-2 rounded-lg bg-primary px-4 font-medium text-primary-foreground transition-opacity hover:opacity-90',
            size === 'lg' ? 'h-10 text-sm' : 'h-8 text-sm',
          )}
        >
          搜索
        </button>
      )}
    </form>
  )
}
