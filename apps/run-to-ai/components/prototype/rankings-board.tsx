'use client'

import { useMemo, useState } from 'react'
import { categories, tools } from '@/lib/prototype-data'
import { RankingItem } from './ranking-item'

type Board = 'hot' | 'rating' | 'favorites' | 'newest' | 'featured'

const boards: { key: Board; label: string; metric: 'views' | 'rating' | 'favorites' }[] = [
  { key: 'hot', label: '热门工具榜', metric: 'views' },
  { key: 'rating', label: '评分榜', metric: 'rating' },
  { key: 'favorites', label: '收藏榜', metric: 'favorites' },
  { key: 'newest', label: '最新收录榜', metric: 'views' },
  { key: 'featured', label: '推荐榜', metric: 'rating' },
]

export function RankingsBoard() {
  const [board, setBoard] = useState<Board>('hot')
  const [cat, setCat] = useState<string | null>(null)

  const current = boards.find((b) => b.key === board)!

  const list = useMemo(() => {
    let l = [...tools]
    if (cat) l = l.filter((t) => t.category === cat)
    if (board === 'featured') l = l.filter((t) => t.featured)
    l.sort((a, b) => {
      if (board === 'rating' || board === 'featured') return b.rating - a.rating
      if (board === 'favorites') return b.favorites - a.favorites
      if (board === 'newest')
        return +new Date(b.createdAt) - +new Date(a.createdAt)
      return b.views - a.views
    })
    return l.slice(0, 12)
  }, [board, cat])

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {boards.map((b) => (
          <button
            key={b.key}
            type="button"
            onClick={() => setBoard(b.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              board === b.key
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground hover:bg-secondary'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCat(null)}
          className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
            cat === null
              ? 'bg-accent text-accent-foreground'
              : 'text-muted-foreground hover:bg-secondary'
          }`}
        >
          全部分类
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCat(c.slug)}
            className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
              cat === c.slug
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-secondary'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {list.map((t, i) => (
          <RankingItem key={t.slug} tool={t} rank={i + 1} metric={current.metric} />
        ))}
      </div>
    </div>
  )
}
