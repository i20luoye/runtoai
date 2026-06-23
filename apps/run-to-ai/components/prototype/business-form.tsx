'use client'

import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export function BusinessForm() {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    toast.success('已收到合作意向，我们会尽快与你联系')
    ;(e.target as HTMLFormElement).reset()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-border bg-card p-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="company">公司 / 产品名称 *</Label>
          <Input id="company" required placeholder="你的公司或产品" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact">联系人 *</Label>
          <Input id="contact" required placeholder="你的称呼" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">邮箱 *</Label>
          <Input id="email" type="email" required placeholder="name@example.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="type">合作类型 *</Label>
          <select
            id="type"
            required
            className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="">请选择</option>
            <option>首页 Banner 广告</option>
            <option>工具推荐位</option>
            <option>详情页 / 资讯页广告</option>
            <option>场景页推荐位</option>
            <option>工具收录加速</option>
            <option>其他合作</option>
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="msg">合作需求</Label>
        <Textarea id="msg" className="min-h-24 resize-none" placeholder="简单描述你的合作需求与预期…" />
      </div>
      <div className="flex justify-end">
        <Button type="submit">提交合作意向</Button>
      </div>
    </form>
  )
}
