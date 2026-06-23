"use client"

import { useState } from "react"
import { Check, X, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { AdminShell, StatusBadge } from "@/components/prototype/admin-shell"
import { AdminTable, Th, Td } from "@/components/prototype/admin-ui"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { submissions as initial } from "@/lib/prototype-data"

type Status = "待审核" | "已通过" | "已拒绝"

export default function SubmissionsPage() {
  const [rows, setRows] = useState(initial)
  const [filter, setFilter] = useState<"all" | Status>("待审核")

  function act(id: string, status: Status) {
    setRows((r) => r.map((s) => (s.id === id ? { ...s, status } : s)))
    toast.success(status === "已通过" ? "已通过并加入工具库" : "已拒绝该提交")
  }

  const filtered = rows.filter((s) => filter === "all" || s.status === filter)
  const pendingCount = rows.filter((s) => s.status === "待审核").length

  return (
    <AdminShell title="提交审核" description={`${pendingCount} 条待审核`}>
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList>
          <TabsTrigger value="待审核">待审核</TabsTrigger>
          <TabsTrigger value="已通过">已通过</TabsTrigger>
          <TabsTrigger value="已拒绝">已拒绝</TabsTrigger>
          <TabsTrigger value="all">全部</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mt-4">
        <AdminTable
          head={
            <>
              <Th>工具</Th>
              <Th className="hidden md:table-cell">分类</Th>
              <Th className="hidden lg:table-cell">提交人</Th>
              <Th className="hidden sm:table-cell">日期</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </>
          }
        >
          {filtered.map((s) => (
            <tr key={s.id} className="hover:bg-muted/40">
              <Td>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-medium text-foreground">{s.name}</p>
                    <a
                      href={s.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground hover:text-primary"
                      aria-label="访问官网"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{s.tagline}</p>
                </div>
              </Td>
              <Td className="hidden md:table-cell text-muted-foreground">{s.category}</Td>
              <Td className="hidden lg:table-cell text-muted-foreground">{s.submitter}</Td>
              <Td className="hidden sm:table-cell text-muted-foreground">{s.date}</Td>
              <Td>
                <StatusBadge status={s.status} />
              </Td>
              <Td className="text-right">
                {s.status === "待审核" ? (
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" className="h-8" onClick={() => act(s.id, "已通过")}>
                      <Check className="size-4" /> 通过
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-destructive hover:text-destructive"
                      onClick={() => act(s.id, "已拒绝")}
                    >
                      <X className="size-4" /> 拒绝
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">已处理</span>
                )}
              </Td>
            </tr>
          ))}
        </AdminTable>
        {filtered.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">该状态下暂无提交</p>
        ) : null}
      </div>
    </AdminShell>
  )
}
