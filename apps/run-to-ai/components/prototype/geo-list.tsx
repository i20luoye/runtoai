'use client'

import { useMemo, useState } from 'react'
import { geoScenarios } from '@/lib/prototype-data'
import type { GeoType } from '@/lib/prototype-data'
import { GeoCard } from './content-cards'

const types: (GeoType | '全部')[] = [
  '全部',
  '最佳工具',
  '替代工具',
  '工具对比',
  '使用指南',
  'FAQ',
  '场景推荐',
]

export function GeoList() {
  const [type, setType] = useState<(GeoType | '全部')>('全部')

  const hot = geoScenarios.filter((g) => g.hot)
  const list = useMemo(
    () => (type === '全部' ? geoScenarios : geoScenarios.filter((g) => g.type === type)),
    [type],
  )

  return (
    <div>
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-sm font-semibold text-foreground">热门场景</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hot.map((g) => (
            <GeoCard key={g.slug} item={g} />
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              type === t
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-muted-foreground hover:bg-secondary'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((g) => (
          <GeoCard key={g.slug} item={g} />
        ))}
      </div>
    </div>
  )
}
