import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { categories, getTag, tags, tools } from '@/lib/prototype-data'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { ToolCard } from '@/components/prototype/tool-card'
import { TagBadge } from '@/components/prototype/badges'

export function generateStaticParams() {
  return tags.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const tag = getTag(slug)
  if (!tag) return { title: '标签未找到 · RunToAI' }
  return {
    title: `${tag.name} - 相关 AI 工具 · RunToAI`,
    description: tag.description,
  }
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const tag = getTag(slug)
  if (!tag) notFound()

  const list = tools.filter((t) => t.tags.includes(slug))
  const relatedCats = Array.from(new Set(list.map((t) => t.category)))
  const otherTags = tags.filter((t) => t.slug !== slug).slice(0, 8)

  return (
    <SiteShell>
      <PageHeader
        title={`# ${tag.name}`}
        description={tag.description}
        breadcrumb={[
          { label: '首页', href: '/prototype' },
          { label: '标签' },
          { label: tag.name },
        ]}
      />
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">
              共 <span className="font-semibold text-foreground">{list.length}</span> 款带「{tag.name}」标签的工具
            </p>
            {list.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border bg-card py-16 text-center text-muted-foreground">
                暂无相关工具。
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {list.map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">相关分类</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {relatedCats.map((c) => (
                  <Link
                    key={c}
                    href={`/prototype/categories/${c}`}
                    className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground hover:opacity-80"
                  >
                    {categories.find((x) => x.slug === c)?.name ?? c}
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">其他标签</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {otherTags.map((t) => (
                  <TagBadge key={t.slug} name={t.name} slug={t.slug} />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </SiteShell>
  )
}
