"use client"

import { useState } from "react"
import { RefreshCw, ExternalLink, CheckCircle2, AlertTriangle, Clock } from "lucide-react"
import { toast } from "sonner"
import { AdminShell, StatusBadge } from "@/components/prototype/admin-shell"
import { AdminTable, Th, Td, StatCard } from "@/components/prototype/admin-ui"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { linkChecks } from "@/lib/prototype-data"

type Filter = "all" | "正常" | "异常" | "超时"

export default function LinkChecksPage() {
  const [filter, setFilter] = useState<Filter>("all")
  const [checking, setChecking] = useState(false)

  const rows = linkChecks.filter((l) => filter === "all" || l.status === filter)
  const ok = linkChecks.filter((l) => l.status === "正常").length
  const err = linkChecks.filter((l) => l.status === "异常").length
  const timeout = linkChecks.filter((l) => l.status === "超时").length

  function recheck() {
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      toast.success("链接检测完成")
    }, 1300)
  }

  return (
    <AdminShell
      title="链接检测"
      description="定时检测工具官网可用性"
      actions={
        <Button size="sm" onClick={recheck} disabled={checking}>
          <RefreshCw className={checking ? "size-4 animate-spin" : "size-4"} />
          {checking ? "检测中…" : "立即检测"}
        </Button>
      }
    >
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="正常" value={String(ok)} icon={<CheckCircle2 className="size-5" />} />
        <StatCard label="异常" value={String(err)} icon={<AlertTriangle className="size-5" />} />
        <StatCard label="超时" value={String(timeout)} icon={<Clock className="size-5" />} />
      </div>

      <div className="mt-6">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList>
            <TabsTrigger value="all">全部</TabsTrigger>
            <TabsTrigger value="异常">异常</TabsTrigger>
            <TabsTrigger value="超时">超时</TabsTrigger>
            <TabsTrigger value="正常">正常</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="mt-4">
        <AdminTable
          head={
            <>
              <Th>工具</Th>
              <Th className="hidden md:table-cell">官网</Th>
              <Th className="hidden sm:table-cell">最近检测</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </>
          }
        >
          {rows.map((l) => (
            <tr key={l.slug} className="hover:bg-muted/40">
              <Td className="font-medium text-foreground">{l.name}</Td>
              <Td className="hidden md:table-cell text-muted-foreground">
                <span className="truncate">{l.website}</span>
              </Td>
              <Td className="hidden sm:table-cell text-muted-foreground">{l.lastChecked}</Td>
              <Td>
                <StatusBadge status={l.status} />
              </Td>
              <Td className="text-right">
                <Button asChild size="sm" variant="ghost" className="h-8">
                  <a href={l.website} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" /> 访问
                  </a>
                </Button>
              </Td>
            </tr>
          ))}
        </AdminTable>
      </div>
    </AdminShell>
  )
}
