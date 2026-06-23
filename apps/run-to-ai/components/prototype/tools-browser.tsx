'use client'

import { useMemo, useState } from 'react'
import { Loader2, SlidersHorizontal } from 'lucide-react'
import {
  categories,
  tags,
  tools,
  getTagName,
} from '@/lib/prototype-data'
import { Button } from '@/components/ui/button'
import { ToolCard } from './tool-card'
import { Pagination } from './pagination'

type Tab = 'all' | 'featured' | 'hot' | 'new'
type Sort = 'rating' | 'views' | 'favorites' | 'newest'

const tabs: { key: Tab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'featured', label: '推荐' },
  { key: 'hot', label: '热门' },
  { key: 'new', label: '最新' },
]

const sorts: { key: Sort; label: string }[] = [
  { key: 'rating', label: '按评分' },
  { key: 'views', label: '按热度' },
  { key: 'favorites', label: '按收藏' },
  { key: 'newest', label: '按时间' },
]

export function ToolsBrowser({ initialTab = 'all' }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const [category, setCategory] = useState<string | null>(null)
  const [activeTags, setActiveTags] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('rating')
  const [loading, setLoading] = useState(false)

  function toggleTag(slug: string) {
    setActiveTags((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug],
    )
  }

  function simulateLoad() {
    setLoading(true)
    setTimeout(() => setLoading(false), 700)
  }

  const result = useMemo(() => {
    let list = [...tools]
    if (tab === 'featured') list = list.filter((t) => t.featured)
    if (tab === 'hot') list = list.filter((t) => t.hot)
    if (tab === 'new') list = list.filter((t) => t.isNew)
    if (category) list = list.filter((t) => t.category === category)
    if (activeTags.length)
      list = list.filter((t) => activeTags.every((tag) => t.tags.includes(tag)))
    list.sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating
      if (sort === 'views') return b.views - a.views
      if (sort === 'favorites') return b.favorites - a.favorites
      return +new Date(b.createdAt) - +new Date(a.createdAt)
    })
    return list
  }, [tab, category, activeTags, sort])

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {/* 筛选侧栏 */}
      <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            分类
          </p>
          <div className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            <button
              type="button"
              onClick={() => {
                setCategory(null)
                simulateLoad()
              }}
              className={`rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                category === null
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary'
              }`}
            >
              全部分类
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => {
                  setCategory(c.slug)
                  simulateLoad()
                }}
                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
                  category === c.slug
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary'
                }`}
              >
                <span>{c.name}</span>
                <span className="text-xs opacity-70">{c.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-semibold text-foreground">标签</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <button
                key={t.slug}
                type="button"
                onClick={() => {
                  toggleTag(t.slug)
                  simulateLoad()
                }}
                className={`rounded-md border px-2 py-0.5 text-xs transition-colors ${
                  activeTags.includes(t.slug)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-secondary text-secondary-foreground hover:border-primary/40'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* 列表区 */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
          <div className="flex flex-wrap gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setTab(t.key)
                  simulateLoad()
                }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  tab === t.key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">排序</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as Sort)
                simulateLoad()
              }}
              className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus:border-primary"
              aria-label="排序方式"
            >
              {sorts.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <p>
            共 <span className="font-semibold text-foreground">{result.length}</span> 款工具
            {activeTags.length > 0 &&
              ` · 已选标签：${activeTags.map(getTagName).join('、')}`}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="mr-2 size-5 animate-spin" aria-hidden="true" />
            正在筛选工具…
          </div>
        ) : result.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border bg-card py-20 text-center">
            <p className="font-medium text-foreground">没有符合条件的工具</p>
            <p className="mt-1 text-sm text-muted-foreground">
              试试减少筛选条件，或更换分类与标签。
            </p>
          </div>
        ) : (
          <>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
            <div className="mt-8">
              <Button
                variant="outline"
                className="mx-auto flex"
                onClick={simulateLoad}
              >
                加载更多
              </Button>
            </div>
            <div className="mt-6">
              <Pagination current={1} total={4} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
