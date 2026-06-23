import type { Metadata } from 'next'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { RankingsBoard } from '@/components/prototype/rankings-board'

export const metadata: Metadata = {
  title: 'AI 工具排行榜 · RunToAI',
  description: '热门榜、评分榜、收藏榜与最新收录榜，发现最受欢迎的 AI 工具。',
}

export default function RankingsPage() {
  return (
    <SiteShell>
      <PageHeader
        title="AI 工具排行榜"
        description="按热度、评分、收藏与收录时间排序，支持分类切换，快速发现优质工具。"
        breadcrumb={[{ label: '首页', href: '/prototype' }, { label: '排行榜' }]}
      />
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <RankingsBoard />
      </div>
    </SiteShell>
  )
}
