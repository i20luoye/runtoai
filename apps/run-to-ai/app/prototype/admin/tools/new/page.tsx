"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Save, Sparkles, Wand2 } from "lucide-react"
import { toast } from "sonner"
import { AdminShell } from "@/components/prototype/admin-shell"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { categories, tags } from "@/lib/prototype-data"

export default function NewToolPage() {
  const [autoFilling, setAutoFilling] = useState(false)
  const [form, setForm] = useState({
    name: "",
    website: "",
    tagline: "",
    description: "",
    category: "",
    pricing: "",
  })

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function aiAutoFill() {
    if (!form.website) {
      toast.error("请先填写工具官网地址")
      return
    }
    setAutoFilling(true)
    setTimeout(() => {
      setForm((f) => ({
        ...f,
        name: f.name || "示例 AI 工具",
        tagline: f.tagline || "由 AI 自动整理的一句话简介，可手动修改。",
        description:
          f.description ||
          "这是 AI 根据官网内容自动抓取并整理生成的工具介绍示例。包含核心功能、适用人群与典型使用场景，编辑可在此基础上润色后入库。",
        category: f.category || "chat",
        pricing: f.pricing || "免费增值",
      }))
      setAutoFilling(false)
      toast.success("AI 已自动填充工具信息，请校对后保存")
    }, 1200)
  }

  return (
    <AdminShell
      title="新增工具"
      description="录入并发布一个 AI 工具"
      actions={
        <Button asChild size="sm" variant="outline">
          <Link href="/prototype/admin/tools">
            <ArrowLeft className="size-4" /> 返回
          </Link>
        </Button>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          toast.success("工具已保存（原型演示，不会真正写入）")
        }}
        className="grid gap-6 lg:grid-cols-3"
      >
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-foreground">基础信息</h2>
              <Button type="button" size="sm" variant="secondary" onClick={aiAutoFill} disabled={autoFilling}>
                <Wand2 className="size-4" />
                {autoFilling ? "AI 整理中…" : "AI 自动填充"}
              </Button>
            </div>
            <div className="mt-4 grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="website">官网地址</Label>
                <Input
                  id="website"
                  placeholder="https://"
                  value={form.website}
                  onChange={(e) => set("website", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  填写官网后可点击「AI 自动填充」抓取信息
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">工具名称</Label>
                  <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="pricing">价格类型</Label>
                  <Select value={form.pricing} onValueChange={(v) => set("pricing", v)}>
                    <SelectTrigger id="pricing">
                      <SelectValue placeholder="选择价格" />
                    </SelectTrigger>
                    <SelectContent>
                      {["免费", "免费增值", "付费", "试用"].map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tagline">一句话简介</Label>
                <Input id="tagline" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">详细介绍</Label>
                <Textarea
                  id="description"
                  rows={6}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-base font-semibold text-foreground">分类与标签</h2>
            <div className="mt-4 grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">所属分类</Label>
                <Select value={form.category} onValueChange={(v) => set("category", v)}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="选择分类" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.slug} value={c.slug}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>标签</Label>
                <div className="flex flex-wrap gap-2">
                  {tags.slice(0, 10).map((t) => (
                    <label
                      key={t.slug}
                      className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    >
                      <input type="checkbox" className="size-3 accent-primary" />
                      {t.name}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="border-primary/20 bg-accent/40 p-5">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="size-4" />
              <h3 className="text-sm font-semibold">SEO 自动生成</h3>
            </div>
            <p className="mt-2 text-xs text-muted-foreground text-pretty">
              保存后系统会自动生成工具页的标题、描述与结构化数据，提升搜索与 AI 引擎收录效果。
            </p>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              <Save className="size-4" /> 保存并发布
            </Button>
            <Button type="button" variant="outline">
              存草稿
            </Button>
          </div>
        </div>
      </form>
    </AdminShell>
  )
}
