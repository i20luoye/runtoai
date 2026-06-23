"use client"

import { useState } from "react"
import { Play, Pause, Plus, Globe, Clock } from "lucide-react"
import { toast } from "sonner"
import { AdminShell, StatusBadge } from "@/components/prototype/admin-shell"
import { AdminTable, Th, Td, StatCard } from "@/components/prototype/admin-ui"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Source {
  id: string
  name: string
  url: string
  freq: string
  last: string
  found: number
  enabled: boolean
}

const initial: Source[] = [
  { id: "c1", name: "Product Hunt - AI 榜单", url: "producthunt.com/topics/artificial-intelligence", freq: "每日", last: "2026-06-20 06:00", found: 18, enabled: true },
  { id: "c2", name: "Futurepedia 收录页", url: "futurepedia.io", freq: "每日", last: "2026-06-20 06:30", found: 32, enabled: true },
  { id: "c3", name: "There's An AI For That", url: "theresanaiforthat.com", freq: "每周", last: "2026-06-17 02:00", found: 56, enabled: true },
  { id: "c4", name: "GitHub Trending - AI", url: "github.com/trending", freq: "每日", last: "2026-06-20 05:30", found: 9, enabled: false },
]

export default function CrawlerPage() {
  const [sources, setSources] = useState(initial)

  function toggle(id: string) {
    setSources((s) => s.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)))
  }

  return (
    <AdminShell
      title="爬虫采集"
      description="配置数据源，自动发现新的 AI 工具"
      actions={
        <Button size="sm" onClick={() => toast.success("已触发一次全量采集（演示）")}>
          <Play className="size-4" /> 立即采集
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="数据源" value={String(sources.length)} icon={<Globe className="size-5" />} />
        <StatCard label="今日发现" value="27" delta={15} icon={<Plus className="size-5" />} />
        <StatCard label="待去重" value="6" icon={<Clock className="size-5" />} />
        <StatCard label="运行中" value={String(sources.filter((s) => s.enabled).length)} icon={<Play className="size-5" />} />
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-base font-semibold text-foreground">添加数据源</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            toast.success("数据源已添加（演示）")
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="grid flex-1 gap-2">
            <Label htmlFor="src-name">名称</Label>
            <Input id="src-name" placeholder="例如：Product Hunt AI 榜单" />
          </div>
          <div className="grid flex-1 gap-2">
            <Label htmlFor="src-url">采集地址</Label>
            <Input id="src-url" placeholder="https://" />
          </div>
          <Button type="submit">
            <Plus className="size-4" /> 添加
          </Button>
        </form>
      </Card>

      <div className="mt-6">
        <AdminTable
          head={
            <>
              <Th>数据源</Th>
              <Th className="hidden sm:table-cell">频率</Th>
              <Th className="hidden lg:table-cell">上次采集</Th>
              <Th className="hidden md:table-cell">发现工具</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </>
          }
        >
          {sources.map((s) => (
            <tr key={s.id} className="hover:bg-muted/40">
              <Td>
                <p className="font-medium text-foreground">{s.name}</p>
                <p className="truncate text-xs text-muted-foreground">{s.url}</p>
              </Td>
              <Td className="hidden sm:table-cell text-muted-foreground">{s.freq}</Td>
              <Td className="hidden lg:table-cell text-muted-foreground">{s.last}</Td>
              <Td className="hidden md:table-cell text-muted-foreground">{s.found}</Td>
              <Td>
                <StatusBadge status={s.enabled ? "正常" : "草稿"} />
              </Td>
              <Td className="text-right">
                <Button size="sm" variant="ghost" className="h-8" onClick={() => toggle(s.id)}>
                  {s.enabled ? <Pause className="size-4" /> : <Play className="size-4" />}
                  {s.enabled ? "暂停" : "启用"}
                </Button>
              </Td>
            </tr>
          ))}
        </AdminTable>
      </div>
    </AdminShell>
  )
}
