import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { CalendarDays, ChevronRight } from 'lucide-react'
import { getNews, getTool, news } from '@/lib/prototype-data'
import { SiteShell } from '@/components/prototype/site-shell'
import { LogoMark } from '@/components/prototype/logo-mark'
import { NewsCard } from '@/components/prototype/content-cards'
import { AdCard } from '@/components/prototype/misc'

export function generateStaticParams() {
  return news.map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const item = getNews(slug)
  if (!item) return { title: '资讯未找到 · RunToAI' }
  return { title: `${item.title} · RunToAI`, description: item.summary }
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const item = getNews(slug)
  if (!item) notFound()

  const related = news.filter((n) => n.slug !== slug).slice(0, 3)

  return (
    <SiteShell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          <nav className="mb-3 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <Link href="/prototype" className="hover:text-primary">首页</Link>
            <span>/</span>
            <Link href="/prototype/news" className="hover:text-primary">AI 资讯</Link>
            <span>/</span>
            <span className="text-foreground">详情</span>
          </nav>

          <span className="inline-flex rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
            {item.category}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground text-balance sm:text-3xl">
            {item.title}
          </h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4" aria-hidden="true" />
            {item.date}
          </div>

          <div className="mt-5 rounded-xl border border-border bg-secondary/50 p-4 text-sm leading-relaxed text-muted-foreground">
            摘要：{item.summary}
          </div>

          <div className="mt-6 space-y-4 leading-relaxed text-foreground/90">
            {item.content.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <AdCard
            className="mt-8"
            label="广告 · 资讯页"
            title="在资讯正文下方展示你的产品"
            cta="商务合作"
          />
        </article>

        <aside className="space-y-6">
          {item.relatedTools.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">相关工具</p>
              <div className="mt-3 space-y-2">
                {item.relatedTools.map((s) => {
                  const t = getTool(s)
                  if (!t) return null
                  return (
                    <Link
                      key={s}
                      href={`/prototype/tools/${t.slug}`}
                      className="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-colors hover:border-primary/30 hover:bg-accent/40"
                    >
                      <LogoMark name={t.name} color={t.color} className="size-9" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">{t.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{t.tagline}</p>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm font-semibold text-foreground">相关资讯</p>
            <div className="mt-3 space-y-3">
              {related.map((n) => (
                <NewsCard key={n.slug} item={n} />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </SiteShell>
  )
}
