'use client'

import { useState } from 'react'
import { CheckCircle2, Info } from 'lucide-react'
import { toast } from 'sonner'
import { categories } from '@/lib/prototype-data'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export function SubmitForm() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    toast.success('提交成功，我们会尽快审核')
    setSubmitted(true)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-success/30 bg-success/5 p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-foreground">提交成功！</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          感谢你的推荐。我们的编辑团队会在 1-3 个工作日内完成审核，通过后将展示在 RunToAI 工具库中，并通过邮箱通知你。
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={() => setSubmitted(false)}>再提交一个</Button>
          <Button variant="outline" asChild>
            <a href="/prototype/tools">浏览工具库</a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          提交的工具将进入审核队列，审核通过后才会公开展示。请确保信息真实、官网可正常访问。
        </p>
      </div>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-5">
        <legend className="px-1 text-sm font-semibold text-foreground">基本信息</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">工具名称 *</Label>
            <Input id="name" required placeholder="例如：ChatGPT" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="website">官网 URL *</Label>
            <Input id="website" type="url" required placeholder="https://" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tagline">一句话介绍 *</Label>
          <Input id="tagline" required maxLength={50} placeholder="用一句话概括这个工具的核心价值" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="desc">工具描述</Label>
          <Textarea id="desc" className="min-h-28 resize-none" placeholder="详细介绍工具的功能、特点与适用场景…" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="logo">Logo URL</Label>
          <Input id="logo" type="url" placeholder="https://（可选）" />
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-5">
        <legend className="px-1 text-sm font-semibold text-foreground">分类与标签</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="category">分类 *</Label>
            <select
              id="category"
              required
              className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="">请选择分类</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pricing">价格类型 *</Label>
            <select
              id="pricing"
              required
              className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="">请选择</option>
              <option>免费</option>
              <option>免费增值</option>
              <option>付费</option>
              <option>试用</option>
            </select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tags">标签</Label>
          <Input id="tags" placeholder="用逗号分隔，例如：免费, 中文友好, 多模态" />
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-5">
        <legend className="px-1 text-sm font-semibold text-foreground">提交人信息</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="submitter">提交人姓名 *</Label>
            <Input id="submitter" required placeholder="你的称呼" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">提交人邮箱 *</Label>
            <Input id="email" type="email" required placeholder="用于接收审核通知" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="note">补充说明</Label>
          <Textarea id="note" className="min-h-20 resize-none" placeholder="其他想告诉我们的信息（可选）" />
        </div>
      </fieldset>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline">
          保存草稿
        </Button>
        <Button type="submit">提交工具</Button>
      </div>
    </form>
  )
}
