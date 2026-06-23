import type { Metadata } from 'next'
import { Mail, Megaphone, MessageSquare, Rocket, Star, Upload } from 'lucide-react'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { BusinessForm } from '@/components/prototype/business-form'

export const metadata: Metadata = {
  title: '商务合作 · RunToAI',
  description: 'RunToAI 提供广告位、推荐位与工具收录合作，帮助 AI 产品触达精准用户。',
}

const adSlots = [
  { name: '首页顶部 Banner', desc: '全站最高曝光位置，首页首屏展示。', icon: Megaphone },
  { name: '工具区推荐位', desc: '出现在工具列表与首页工具区，触达选型用户。', icon: Star },
  { name: '详情页 / 资讯页广告', desc: '在工具详情与资讯正文中自然展示。', icon: MessageSquare },
  { name: '场景页推荐位', desc: '在高购买意向的场景推荐页展示产品。', icon: Rocket },
]

const services = [
  { title: '广告位投放', desc: '多种展示位置，按周期或展示量灵活计费，精准触达 AI 工具用户。', icon: Megaphone },
  { title: '工具推荐位', desc: '在分类页、排行榜与场景页获得优先展示，提升曝光与点击。', icon: Star },
  { title: '产品收录加速', desc: '优先审核与收录你的 AI 产品，完善详情页 SEO 内容。', icon: Upload },
]

export default function BusinessPage() {
  return (
    <SiteShell>
      <PageHeader
        title="商务合作"
        description="RunToAI 聚集大量正在挑选 AI 工具的精准用户，欢迎品牌与厂商开展广告、推荐位与收录合作。"
        breadcrumb={[{ label: '首页', href: '/prototype' }, { label: '商务合作' }]}
      />

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:px-6">
        <section>
          <h2 className="text-lg font-bold text-foreground">合作方式</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {services.map((s) => (
              <div key={s.title} className="rounded-xl border border-border bg-card p-5">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">广告位介绍</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {adSlots.map((a) => (
              <div
                key={a.name}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                  <a.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{a.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div>
            <h2 className="text-lg font-bold text-foreground">提交合作意向</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              填写下方表单，我们会在收到后尽快与你联系。
            </p>
            <div className="mt-4">
              <BusinessForm />
            </div>
          </div>
          <aside className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-foreground">联系方式</h3>
              <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  business@runtoai.com
                </li>
                <li className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-primary" aria-hidden="true" />
                  微信 / 企业微信：RunToAI
                </li>
              </ul>
            </div>
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 text-sm leading-relaxed text-muted-foreground">
              想免费收录工具？可直接前往
              <a href="/prototype/submit" className="font-medium text-primary hover:underline">
                提交工具
              </a>
              页面提交，无需商务合作。
            </div>
          </aside>
        </section>
      </div>
    </SiteShell>
  )
}
