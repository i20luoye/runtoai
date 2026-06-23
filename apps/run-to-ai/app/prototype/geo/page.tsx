import type { Metadata } from 'next'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { GeoList } from '@/components/prototype/geo-list'

export const metadata: Metadata = {
  title: 'AI 工具场景推荐 · RunToAI',
  description: '按使用场景推荐 AI 工具组合，覆盖最佳工具、替代工具、工具对比与使用指南。',
}

export default function GeoPage() {
  return (
    <SiteShell>
      <PageHeader
        title="场景推荐"
        description="不知道选什么？按你的使用场景，直接给出工具组合与推荐理由。"
        breadcrumb={[{ label: '首页', href: '/prototype' }, { label: '场景推荐' }]}
      />
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <GeoList />
      </div>
    </SiteShell>
  )
}
