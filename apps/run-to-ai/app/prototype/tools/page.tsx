import type { Metadata } from 'next'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { ToolsBrowser } from '@/components/prototype/tools-browser'
import { AdCard } from '@/components/prototype/misc'

export const metadata: Metadata = {
  title: 'AI 工具库 · RunToAI',
  description: '浏览全部 AI 工具，支持按分类、标签筛选与多维度排序，快速找到合适的工具。',
}

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab } = await searchParams
  const initialTab =
    tab === 'featured' || tab === 'hot' || tab === 'new' ? tab : 'all'

  return (
    <SiteShell>
      <PageHeader
        title="AI 工具库"
        description="精选优质 AI 工具，按分类与标签筛选，找到最适合你的那一个。"
        breadcrumb={[{ label: '首页', href: '/prototype' }, { label: '工具库' }]}
      />
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-8 sm:px-6">
        <AdCard
          label="广告 · 工具区"
          title="想让你的工具出现在这里？"
          description="工具区推荐位，精准触达正在挑选 AI 工具的用户。"
          cta="商务合作"
        />
        <ToolsBrowser initialTab={initialTab} />
      </div>
    </SiteShell>
  )
}
