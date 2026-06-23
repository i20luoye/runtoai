import { Suspense } from 'react'
import type { Metadata } from 'next'
import { SiteShell } from '@/components/prototype/site-shell'
import { SearchResults } from '@/components/prototype/search-results'

export const metadata: Metadata = {
  title: '搜索 AI 工具 · RunToAI',
  description: '搜索 RunToAI 收录的 AI 工具、分类与场景。',
}

export default function SearchPage() {
  return (
    <SiteShell>
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <h1 className="text-xl font-bold text-foreground">搜索结果</h1>
        </div>
      </div>
      <Suspense
        fallback={
          <div className="py-24 text-center text-muted-foreground">加载中…</div>
        }
      >
        <SearchResults />
      </Suspense>
    </SiteShell>
  )
}
