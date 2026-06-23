import type { Metadata } from 'next'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { NewsList } from '@/components/prototype/news-list'
import { NewsCard } from '@/components/prototype/content-cards'
import { AdCard } from '@/components/prototype/misc'
import { news } from '@/lib/prototype-data'

export const metadata: Metadata = {
  title: 'AI 资讯 · RunToAI',
  description: 'AI 行业动态、模型发布与工具更新，掌握 AI 工具的最新变化。',
}

export default function NewsPage() {
  const hot = news.filter((n) => n.hot).slice(0, 2)
  return (
    <SiteShell>
      <PageHeader
        title="AI 资讯"
        description="聚焦模型发布、工具更新与行业动态，帮你及时了解 AI 工具的最新进展。"
        breadcrumb={[{ label: '首页', href: '/prototype' }, { label: 'AI 资讯' }]}
      />
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {hot.map((n) => (
            <NewsCard key={n.slug} item={n} />
          ))}
        </div>
        <AdCard
          label="广告 · 资讯页"
          title="资讯页信息流广告位"
          description="在 AI 资讯流中自然展示你的产品。"
          cta="商务合作"
        />
        <NewsList />
      </div>
    </SiteShell>
  )
}
