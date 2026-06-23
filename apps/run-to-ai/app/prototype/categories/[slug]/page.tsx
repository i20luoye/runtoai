import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Flame, Sparkles } from 'lucide-react'
import {
  categories,
  geoScenarios,
  getCategory,
  tags,
  tools,
} from '@/lib/prototype-data'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { ToolCard } from '@/components/prototype/tool-card'
import { RankingItem } from '@/components/prototype/ranking-item'
import { TagBadge } from '@/components/prototype/badges'
import { AdCard, SectionHeading } from '@/components/prototype/misc'
import { GeoCard } from '@/components/prototype/content-cards'

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const cat = getCategory(slug)
  if (!cat) return { title: '分类未找到 · RunToAI' }
  return { title: `${cat.name} - AI 工具合集 · RunToAI`, description: cat.seo }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const cat = getCategory(slug)
  if (!cat) notFound()

  const list = tools.filter((t) => t.category === slug)
  const hot = [...list].sort((a, b) => b.views - a.views).slice(0, 5)
  const latest = [...list].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  )
  const relatedTags = Array.from(new Set(list.flatMap((t) => t.tags))).slice(0, 8)
  const relatedGeo = geoScenarios.slice(0, 3)

  return (
    <SiteShell>
      <PageHeader
        title={cat.name}
        description={cat.description}
        breadcrumb={[
          { label: '首页', href: '/prototype' },
          { label: '分类' },
          { label: cat.name },
        ]}
      />

      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-border bg-accent/30 p-4 text-sm leading-relaxed text-muted-foreground">
          {cat.seo}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            <AdCard
              className="mb-6"
              label="广告 · 分类页"
              title={`${cat.name}领域优质产品推荐`}
              description="分类页顶部横幅，精准触达细分领域用户。"
              cta="商务合作"
            />
            <SectionHeading
              title={`全部 ${cat.name}`}
              icon={<Sparkles className="size-5 text-primary" aria-hidden="true" />}
            />
            <p className="mt-1 text-sm text-muted-foreground">
              共收录 {list.length} 款工具
            </p>
            {list.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border bg-card py-16 text-center text-muted-foreground">
                该分类下暂无工具，欢迎
                <Link href="/prototype/submit" className="text-primary hover:underline">
                  提交工具
                </Link>
                。
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {latest.map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-4">
              <SectionHeading
                title="热门工具"
                icon={<Flame className="size-4 text-warning" aria-hidden="true" />}
              />
              <div className="mt-3 space-y-2">
                {hot.map((t, i) => (
                  <RankingItem key={t.slug} tool={t} rank={i + 1} metric="views" />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">相关标签</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {relatedTags.map((t) => (
                  <TagBadge key={t} name={tags.find((x) => x.slug === t)?.name ?? t} slug={t} />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">相关场景</p>
              <div className="mt-3 space-y-3">
                {relatedGeo.map((g) => (
                  <GeoCard key={g.slug} item={g} />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </SiteShell>
  )
}
