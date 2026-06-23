import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Lightbulb, Trophy } from 'lucide-react'
import { getGeo, getTool, geoScenarios } from '@/lib/prototype-data'
import { SiteShell } from '@/components/prototype/site-shell'
import { LogoMark } from '@/components/prototype/logo-mark'
import { GeoCard } from '@/components/prototype/content-cards'
import { AdCard } from '@/components/prototype/misc'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export function generateStaticParams() {
  return geoScenarios.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const geo = getGeo(slug)
  if (!geo) return { title: '场景未找到 · RunToAI' }
  return { title: `${geo.title} · RunToAI`, description: geo.summary }
}

export default async function GeoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const geo = getGeo(slug)
  if (!geo) notFound()

  const related = geoScenarios.filter((g) => g.slug !== slug).slice(0, 3)

  return (
    <SiteShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <nav className="mb-3 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <Link href="/prototype" className="hover:text-primary">首页</Link>
            <span>/</span>
            <Link href="/prototype/geo" className="hover:text-primary">场景推荐</Link>
            <span>/</span>
            <span className="text-foreground">{geo.title}</span>
          </nav>
          <span className="inline-flex rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {geo.type}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground text-balance sm:text-3xl">
            {geo.title}
          </h1>
          <p className="mt-2 leading-relaxed text-muted-foreground">{geo.summary}</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        {/* 推荐答案摘要 */}
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <Lightbulb className="size-5 text-primary" aria-hidden="true" />
            推荐答案
          </p>
          <p className="mt-3 leading-relaxed text-foreground/90">{geo.answer}</p>
        </div>

        {/* 推荐工具列表 */}
        <section>
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Trophy className="size-5 text-warning" aria-hidden="true" />
            推荐工具
          </h2>
          <div className="mt-4 space-y-3">
            {geo.recommended.map((r, i) => {
              const tool = getTool(r.tool)
              if (!tool) return null
              return (
                <div
                  key={r.tool}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-foreground">
                    {i + 1}
                  </span>
                  <LogoMark name={tool.name} color={tool.color} className="size-11" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/prototype/tools/${tool.slug}`}
                      className="font-semibold text-foreground hover:text-primary"
                    >
                      {tool.name}
                    </Link>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      <span className="font-medium text-foreground">推荐理由：</span>
                      {r.reason}
                    </p>
                  </div>
                  <a
                    href={tool.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 sm:block"
                  >
                    访问
                  </a>
                </div>
              )
            })}
          </div>
        </section>

        <AdCard
          label="广告 · 场景页"
          title="想成为该场景的推荐工具？"
          description="场景页推荐位，触达高购买意向用户。"
          cta="商务合作"
        />

        {/* 对比表格 */}
        <section>
          <h2 className="text-lg font-bold text-foreground">工具对比</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-border">
            <table className="w-full border-collapse text-sm">
              <tbody>
                {geo.comparison.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={i === 0 ? 'bg-secondary' : 'border-t border-border'}
                  >
                    <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-foreground">
                      {row.feature}
                    </th>
                    {row.values.map((v, j) => (
                      <td
                        key={j}
                        className={`px-4 py-3 text-center ${
                          i === 0
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-lg font-bold text-foreground">常见问题</h2>
          <Accordion type="single" collapsible className="mt-4 rounded-xl border border-border bg-card px-4">
            {geo.faq.map((f, i) => (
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
        </section>

        {/* 相关场景 */}
        <section>
          <h2 className="text-lg font-bold text-foreground">相关场景</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((g) => (
              <GeoCard key={g.slug} item={g} />
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  )
}
