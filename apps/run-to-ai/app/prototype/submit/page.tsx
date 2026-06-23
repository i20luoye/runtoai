import type { Metadata } from 'next'
import { SiteShell, PageHeader } from '@/components/prototype/site-shell'
import { SubmitForm } from '@/components/prototype/submit-form'

export const metadata: Metadata = {
  title: '提交工具 · RunToAI',
  description: '向 RunToAI 提交你发现或开发的 AI 工具，审核通过后免费收录展示。',
}

export default function SubmitPage() {
  return (
    <SiteShell>
      <PageHeader
        title="提交 AI 工具"
        description="发现了好用的 AI 工具？提交给我们，审核通过后将免费收录在 RunToAI 工具库。"
        breadcrumb={[{ label: '首页', href: '/prototype' }, { label: '提交工具' }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <SubmitForm />
      </div>
    </SiteShell>
  )
}
