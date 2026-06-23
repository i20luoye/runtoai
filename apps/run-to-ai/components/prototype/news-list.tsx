'use client'

import { useMemo, useState } from 'react'
import { news } from '@/lib/prototype-data'
import { NewsCard } from './content-cards'

const cats = ['全部', '模型发布', '工具更新', '行业动态', '盘点'] as const

export function NewsList() {
  const [cat, setCat] = useState<(typeof cats)[number]>('全部')

  const list = useMemo(
    () => (cat === '全部' ? news : news.filter((n) => n.category === cat)),
    [cat],
  )

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              cat === c
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground hover:bg-secondary'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((n) => (
          <NewsCard key={n.slug} item={n} />
        ))}
      </div>
    </div>
  )
}
