'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { SearchX } from 'lucide-react'
import {
  categories,
  hotSearches,
  tags,
  tools,
} from '@/lib/prototype-data'
import { SearchBar } from './search-bar'
import { ToolCard } from './tool-card'
import { TagBadge } from './badges'
import { EmptyState } from './misc'
import { Button } from '@/components/ui/button'

export function SearchResults() {
  const params = useSearchParams()
  const q = (params.get('q') ?? '').trim()

  const results = useMemo(() => {
    if (!q) return []
    const lower = q.toLowerCase()
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(lower) ||
        t.tagline.includes(q) ||
        t.description.includes(q) ||
        t.tags.some((tag) => tag.includes(lower)),
    )
  }, [q])

  const catSuggest = useMemo(
    () => categories.filter((c) => (q ? c.name.includes(q) : false)).slice(0, 4),
    [q],
  )
  const tagSuggest = useMemo(
    () => tags.filter((t) => (q ? t.name.includes(q) : false)).slice(0, 6),
    [q],
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <SearchBar size="lg" defaultValue={q} />

      {!q ? (
        <div className="mt-8">
          <p className="text-sm text-muted-foreground">试试这些热门搜索：</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {hotSearches.map((k) => (
              <Link
                key={k}
                href={`/prototype/search?q=${encodeURIComponent(k)}`}
                className="rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground hover:border-primary/40 hover:text-primary"
              >
                {k}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <p className="text-sm text-muted-foreground">
            「<span className="font-semibold text-foreground">{q}</span>」的搜索结果，
            共 <span className="font-semibold text-foreground">{results.length}</span> 款工具
          </p>

          {(catSuggest.length > 0 || tagSuggest.length > 0) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {catSuggest.map((c) => (
                <Link
                  key={c.slug}
                  href={`/prototype/categories/${c.slug}`}
                  className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground hover:opacity-80"
                >
                  分类：{c.name}
                </Link>
              ))}
              {tagSuggest.map((t) => (
                <TagBadge key={t.slug} name={`#${t.name}`} slug={t.slug} />
              ))}
            </div>
          )}

          {results.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                icon={<SearchX className="size-7" aria-hidden="true" />}
                title="没有找到相关工具"
                description={`没有与「${q}」匹配的工具。你可以换个关键词，或把它推荐给我们收录。`}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button asChild>
                      <Link href="/prototype/submit">提交这个工具</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/prototype/tools">浏览全部工具</Link>
                    </Button>
                  </div>
                }
              />
              <div className="mt-6">
                <p className="text-sm font-medium text-foreground">推荐热门分类</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.slice(0, 6).map((c) => (
                    <Link
                      key={c.slug}
                      href={`/prototype/categories/${c.slug}`}
                      className="rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground hover:border-primary/40 hover:text-primary"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
