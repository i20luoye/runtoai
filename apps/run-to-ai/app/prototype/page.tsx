import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Compass,
  Flame,
  Newspaper,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react'
import {
  categories,
  featuredTools,
  geoScenarios,
  hotSearches,
  hotTools,
  news,
  newTools,
} from '@/lib/prototype-data'
import { SiteShell } from '@/components/prototype/site-shell'
import { SearchBar } from '@/components/prototype/search-bar'
import { ToolCard } from '@/components/prototype/tool-card'
import { RankingItem } from '@/components/prototype/ranking-item'
import { NewsCard } from '@/components/prototype/content-cards'
import { GeoCard } from '@/components/prototype/content-cards'
import { AdCard, SectionHeading } from '@/components/prototype/misc'

export const metadata: Metadata = {
  title: 'RunToAI · 中文 AI 工具导航，快速找到适合你的 AI 工具',
  description:
    '收录 ChatGPT、Claude、Midjourney、DeepSeek 等主流 AI 工具，支持分类、标签、排行榜与场景推荐，帮你高效找到合适的 AI 工具。',
}

export default function HomePage() {
  const totalTools = categories.reduce((s, c) => s + c.count, 0)

  return (
    <SiteShell title="首页">
      <div className="mx-auto max-w-[1600px] space-y-10 px-4 py-6 sm:px-6">
        {/* 渐变 Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-indigo-600 p-7 text-primary-foreground sm:p-10">
          <div
            className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 sm:block"
            aria-hidden="true"
          >
            <div className="flex size-64 items-center justify-center rounded-full border border-white/15">
              <div className="flex size-48 items-center justify-center rounded-full border border-white/20">
                <div className="flex size-32 items-center justify-center rounded-full border border-white/25">
                  <div className="size-16 rounded-full bg-white/15" />
                </div>
              </div>
            </div>
          </div>
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <Sparkles className="size-3.5" aria-hidden="true" />
              已收录 {totalTools}+ 款优质 AI 工具
            </span>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              快速找到适合你的 AI 工具
            </h2>
            <p className="mt-3 max-w-xl text-pretty leading-relaxed text-primary-foreground/85">
              中文 AI 工具导航平台，按分类、标签与使用场景精选，覆盖对话、绘画、视频、编程、写作等领域。
            </p>
            <div className="mt-6 max-w-xl [&_input]:bg-white [&_input]:text-foreground">
              <SearchBar size="lg" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-primary-foreground/75">热门搜索：</span>
              {hotSearches.map((k) => (
                <Link
                  key={k}
                  href={`/prototype/search?q=${encodeURIComponent(k)}`}
                  className="rounded-full bg-white/15 px-3 py-1 text-primary-foreground transition-colors hover:bg-white/25"
                >
                  {k}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 胶囊快捷分类 */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/prototype/tools"
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
          >
            全部工具
          </Link>
          {categories.slice(0, 8).map((c) => (
            <Link
              key={c.slug}
              href={`/prototype/categories/${c.slug}`}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              {c.name}
            </Link>
          ))}
        </div>

        {/* 顶部广告位 */}
        <AdCard
          label="广告 · 首页顶部"
          title="把你的 AI 产品展示给精准用户"
          description="RunToAI 首页 Banner 推荐位，触达高意向 AI 工具用户。"
          cta="商务合作"
        />

        {/* 推荐工具 */}
        <section>
          <SectionHeading
            title="编辑推荐"
            icon={<Star className="size-5 text-primary" aria-hidden="true" />}
            more={{ label: '查看更多', href: '/prototype/tools?tab=featured' }}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTools.slice(0, 6).map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </section>

        {/* 排行榜 + 最新 双栏 */}
        <div className="grid gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <SectionHeading
              title="最新收录"
              icon={<Sparkles className="size-5 text-primary" aria-hidden="true" />}
              more={{ label: '查看更多', href: '/prototype/tools?tab=new' }}
            />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {newTools.slice(0, 6).map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>

          <section>
            <SectionHeading
              title="热门榜单"
              icon={<Trophy className="size-5 text-warning" aria-hidden="true" />}
              more={{ label: '完整排行', href: '/prototype/rankings' }}
            />
            <div className="mt-4 space-y-2">
              {hotTools.slice(0, 6).map((t, i) => (
                <RankingItem key={t.slug} tool={t} rank={i + 1} metric="views" />
              ))}
            </div>
            <AdCard
              className="mt-4"
              variant="side"
              label="广告 · 侧边推荐位"
              title="AI 工具厂商推荐位"
              description="长期曝光，触达精准用户。"
              cta="了解合作"
            />
          </section>
        </div>

        {/* GEO 场景 */}
        <section>
          <SectionHeading
            title="场景推荐"
            icon={<Compass className="size-5 text-primary" aria-hidden="true" />}
            more={{ label: '全部场景', href: '/prototype/geo' }}
          />
          <p className="mt-1 text-sm text-muted-foreground">
            按使用场景给出工具组合推荐，不知道选什么时从这里开始。
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {geoScenarios.slice(0, 6).map((g) => (
              <GeoCard key={g.slug} item={g} />
            ))}
          </div>
        </section>

        {/* 热门工具网格 */}
        <section>
          <SectionHeading
            title="大家都在用"
            icon={<Flame className="size-5 text-warning" aria-hidden="true" />}
            more={{ label: '全部工具', href: '/prototype/tools' }}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {hotTools.slice(0, 8).map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </section>

        {/* AI 资讯 */}
        <section>
          <SectionHeading
            title="AI 资讯"
            icon={<Newspaper className="size-5 text-primary" aria-hidden="true" />}
            more={{ label: '全部资讯', href: '/prototype/news' }}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {news.slice(0, 3).map((n) => (
              <NewsCard key={n.slug} item={n} />
            ))}
          </div>
        </section>

        {/* 底部 CTA：提交 + 商务 */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6">
            <div>
              <h3 className="text-lg font-bold text-foreground">收录你的 AI 工具</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                免费提交工具信息，通过审核后即可展示在 RunToAI，获得精准曝光。
              </p>
            </div>
            <Link
              href="/prototype/submit"
              className="inline-flex w-fit items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              提交工具
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-warning/30 bg-warning/5 p-6">
            <div>
              <h3 className="text-lg font-bold text-foreground">商务合作</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                提供首页 Banner、工具推荐位、详情页与资讯页广告位，欢迎品牌与厂商合作。
              </p>
            </div>
            <Link
              href="/prototype/business"
              className="inline-flex w-fit items-center gap-1 rounded-lg bg-warning px-4 py-2 text-sm font-medium text-warning-foreground hover:opacity-90"
            >
              查看合作方案
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </SiteShell>
  )
}
