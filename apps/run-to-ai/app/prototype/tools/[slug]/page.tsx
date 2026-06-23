import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  Check,
  ChevronRight,
  ExternalLink,
  Eye,
  Heart,
  Minus,
  ShieldCheck,
  Sparkles,
  Tag as TagIcon,
  Users,
} from 'lucide-react'
import {
  comments,
  getCategoryName,
  getTagName,
  getTool,
  tools,
} from '@/lib/prototype-data'
import { SiteShell } from '@/components/prototype/site-shell'
import { LogoMark } from '@/components/prototype/logo-mark'
import { RatingStars } from '@/components/prototype/rating-stars'
import { FavoriteButton } from '@/components/prototype/favorite-button'
import { PricingBadge, TagBadge } from '@/components/prototype/badges'
import { CommentSection } from '@/components/prototype/comment-section'
import { AdCard } from '@/components/prototype/misc'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) return { title: '工具未找到 · RunToAI' }
  return {
    title: `${tool.name} - ${tool.tagline} · RunToAI`,
    description: tool.description,
  }
}

function ToolMiniRow({ slug }: { slug: string }) {
  const t = getTool(slug)
  if (!t) return null
  return (
    <Link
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
}

function Block({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) notFound()

  return (
    <SiteShell>
      {/* 顶部信息 */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
          <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <Link href="/prototype" className="hover:text-primary">首页</Link>
            <span>/</span>
            <Link href="/prototype/tools" className="hover:text-primary">工具库</Link>
            <span>/</span>
            <Link
              href={`/prototype/categories/${tool.category}`}
              className="hover:text-primary"
            >
              {getCategoryName(tool.category)}
            </Link>
            <span>/</span>
            <span className="text-foreground">{tool.name}</span>
          </nav>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <LogoMark name={tool.name} color={tool.color} className="size-16 text-2xl sm:size-20" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {tool.name}
                </h1>
                {tool.featured && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    编辑推荐
                  </span>
                )}
              </div>
              <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
                {tool.tagline}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <RatingStars rating={tool.rating} showValue />
                  <span className="text-sm text-muted-foreground">
                    ({tool.ratingCount.toLocaleString('zh-CN')} 评分)
                  </span>
                </span>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Heart className="size-4" aria-hidden="true" />
                  {tool.favorites.toLocaleString('zh-CN')}
                </span>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Eye className="size-4" aria-hidden="true" />
                  {tool.views.toLocaleString('zh-CN')}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/prototype/categories/${tool.category}`}
                  className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground hover:opacity-80"
                >
                  {getCategoryName(tool.category)}
                </Link>
                <PricingBadge pricing={tool.pricing} />
                {tool.tags.map((t) => (
                  <TagBadge key={t} name={getTagName(t)} slug={t} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_320px]">
        {/* 主内容 */}
        <div className="min-w-0 space-y-6">
          <Block id="intro" title="工具简介">
            <p className="leading-relaxed text-muted-foreground">{tool.description}</p>
          </Block>

          <Block id="features" title="核心功能">
            <ul className="grid gap-3 sm:grid-cols-2">
              {tool.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-sm text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </Block>

          <div className="grid gap-6 sm:grid-cols-2">
            <Block id="audience" title="适合人群">
              <ul className="space-y-2">
                {tool.audience.map((a) => (
                  <li key={a} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    {a}
                  </li>
                ))}
              </ul>
            </Block>
            <Block id="scenarios" title="使用场景">
              <ul className="space-y-2">
                {tool.scenarios.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TagIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    {s}
                  </li>
                ))}
              </ul>
            </Block>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Block id="pros" title="优点">
              <ul className="space-y-2">
                {tool.pros.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </Block>
            <Block id="cons" title="缺点">
              <ul className="space-y-2">
                {tool.cons.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Minus className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
            </Block>
          </div>

          <Block id="pricing" title="价格说明">
            <div className="flex items-center gap-2">
              <PricingBadge pricing={tool.pricing} />
            </div>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {tool.pricingDetail}
            </p>
          </Block>

          <Block id="faq" title="常见问题 FAQ">
            <Accordion type="single" collapsible className="w-full">
              {tool.faq.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left text-sm font-medium">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Block>

          <Block id="comments" title={`用户评价（${comments.length}）`}>
            <CommentSection comments={comments} />
          </Block>
        </div>

        {/* 侧边栏 */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-4">
            <a
              href={tool.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              访问官网
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
            <FavoriteButton
              count={tool.favorites}
              variant="full"
              className="mt-2 w-full"
            />
            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">官网</dt>
                <dd className="truncate pl-3 text-right text-foreground">
                  {tool.website.replace(/^https?:\/\//, '')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">分类</dt>
                <dd className="text-foreground">{getCategoryName(tool.category)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">价格</dt>
                <dd className="text-foreground">{tool.pricing}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">收录时间</dt>
                <dd className="text-foreground">{tool.createdAt}</dd>
              </div>
            </dl>
          </div>

          <AdCard
            variant="side"
            label="广告 · 详情页"
            title="同类工具推广位"
            description="向正在了解该工具的用户展示你的产品。"
            cta="了解合作"
          />

          {tool.related.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">相关工具</p>
              <div className="mt-3 space-y-2">
                {tool.related.map((s) => (
                  <ToolMiniRow key={s} slug={s} />
                ))}
              </div>
            </div>
          )}

          {tool.alternatives.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">替代工具</p>
              <div className="mt-3 space-y-2">
                {tool.alternatives.map((s) => (
                  <ToolMiniRow key={s} slug={s} />
                ))}
              </div>
            </div>
          )}

          <Link
            href="/prototype/business"
            className="block rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground hover:border-primary/30 hover:text-primary"
          >
            该工具厂商？点此了解商务合作 →
          </Link>
        </aside>
      </div>

      {/* 同类工具推荐 */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6">
          <h2 className="text-lg font-bold text-foreground">同类工具推荐</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tools
              .filter((t) => t.category === tool.category && t.slug !== tool.slug)
              .slice(0, 3)
              .map((t) => (
                <ToolMiniRow key={t.slug} slug={t.slug} />
              ))}
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
