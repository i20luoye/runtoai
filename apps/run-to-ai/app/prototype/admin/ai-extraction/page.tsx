"use client"

import { useState } from "react"
import { Bot, Wand2, Check, Pencil, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { AdminShell } from "@/components/prototype/admin-shell"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

interface Extracted {
  id: string
  name: string
  source: string
  tagline: string
  category: string
  pricing: string
  confidence: number
  confirmed: boolean
}

const initial: Extracted[] = [
  { id: "e1", name: "Runway Gen-4", source: "runwayml.com", tagline: "面向创作者的 AI 视频生成与编辑平台。", category: "AI 视频工具", pricing: "免费增值", confidence: 96, confirmed: false },
  { id: "e2", name: "Perplexity", source: "perplexity.ai", tagline: "带引用来源的 AI 搜索问答引擎。", category: "AI 对话聊天", pricing: "免费增值", confidence: 94, confirmed: false },
  { id: "e3", name: "Gamma", source: "gamma.app", tagline: "用 AI 一键生成演示文稿与网页。", category: "AI 办公工具", pricing: "免费增值", confidence: 91, confirmed: false },
  { id: "e4", name: "ElevenLabs", source: "elevenlabs.io", tagline: "高拟真 AI 语音合成与配音。", category: "AI 音频工具", pricing: "免费增值", confidence: 89, confirmed: false },
  { id: "e5", name: "Cursor", source: "cursor.com", tagline: "AI 原生代码编辑器，提升编程效率。", category: "AI 编程工具", pricing: "免费增值", confidence: 87, confirmed: false },
]

export default function AiExtractionPage() {
  const [items, setItems] = useState(initial)
  const [urls, setUrls] = useState("")
  const [running, setRunning] = useState(false)

  function run() {
    setRunning(true)
    setTimeout(() => {
      setRunning(false)
      toast.success("AI 已完成抓取与整理，结果已加入下方列表")
    }, 1400)
  }

  function confirm(id: string) {
    setItems((arr) => arr.map((i) => (i.id === id ? { ...i, confirmed: true } : i)))
    toast.success("已确认并入库")
  }

  function confirmAll() {
    setItems((arr) => arr.map((i) => ({ ...i, confirmed: true })))
    toast.success("已批量确认所有结果")
  }

  return (
    <AdminShell
      title="AI 自动整理"
      description="粘贴网址，让 AI 自动抓取并生成工具信息"
      actions={
        <Button size="sm" variant="outline" onClick={confirmAll}>
          <Check className="size-4" /> 全部确认
        </Button>
      }
    >
      <Card className="p-5">
        <div className="flex items-center gap-2 text-foreground">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Bot className="size-4.5" />
          </span>
          <h2 className="text-base font-semibold">批量抓取</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          每行一个工具官网地址，AI 会自动提取名称、简介、分类、价格与标签。
        </p>
        <Textarea
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          rows={4}
          placeholder={"https://runwayml.com\nhttps://perplexity.ai"}
          className="mt-3"
        />
        <div className="mt-3">
          <Button onClick={run} disabled={running}>
            {running ? <RefreshCw className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
            {running ? "AI 整理中…" : "开始整理"}
          </Button>
        </div>
      </Card>

      <div className="mt-6 space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">整理结果（{items.length}）</h2>
        {items.map((i) => (
          <Card key={i.id} className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{i.name}</p>
                  <Badge variant="secondary">{i.category}</Badge>
                  <Badge variant="outline">{i.pricing}</Badge>
                  <span
                    className={
                      i.confidence >= 90
                        ? "text-xs font-medium text-success"
                        : "text-xs font-medium text-warning"
                    }
                  >
                    置信度 {i.confidence}%
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-muted-foreground">{i.tagline}</p>
                <p className="text-xs text-muted-foreground">来源：{i.source}</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                {i.confirmed ? (
                  <Badge className="bg-success/10 text-success border-success/20" variant="outline">
                    <Check className="size-3.5" /> 已入库
                  </Badge>
                ) : (
                  <>
                    <Button size="sm" className="h-8" onClick={() => confirm(i.id)}>
                      <Check className="size-4" /> 确认
                    </Button>
                    <Button size="sm" variant="outline" className="h-8">
                      <Pencil className="size-4" /> 编辑
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </AdminShell>
  )
}
