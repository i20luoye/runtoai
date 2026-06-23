"use client"

import Link from "next/link"
import { Wrench, FileInput, Link2, MessageSquare, ArrowRight, CheckCircle2, Clock } from "lucide-react"
import { AdminShell } from "@/components/prototype/admin-shell"
import { StatCard } from "@/components/prototype/admin-ui"
import { AdminOverviewCharts } from "@/components/prototype/admin-overview-charts"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { adminStats, submissions, linkChecks } from "@/lib/prototype-data"

const activity = [
  { time: "10:24", text: "管理员通过了提交「CodeRabbit」", type: "ok" as const },
  { time: "09:50", text: "AI 自动整理完成 8 条工具信息抓取", type: "ok" as const },
  { time: "03:00", text: "定时链接检测发现 3 个异常链接", type: "warn" as const },
  { time: "昨天", text: "新增工具「Suno」并发布到「AI 音频」分类", type: "ok" as const },
  { time: "昨天", text: "5 条新评论待查看", type: "warn" as const },
]

export default function AdminDashboardPage() {
  const pendingSubs = submissions.filter((s) => s.status === "待审核")
  const broken = linkChecks.filter((l) => l.status !== "正常")

  return (
    <AdminShell title="仪表盘" description="平台数据与待办一览">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="工具总数" value={String(adminStats.total)} delta={4.2} icon={<Wrench className="size-5" />} hint="已收录工具" />
        <StatCard label="待审核提交" value={String(adminStats.pending)} delta={12} icon={<FileInput className="size-5" />} hint="用户与厂商申请" />
        <StatCard label="异常链接" value={String(adminStats.brokenLinks)} delta={-8} icon={<Link2 className="size-5" />} hint="需核实更新" />
        <StatCard label="新评论" value={String(adminStats.newComments)} delta={6.5} icon={<MessageSquare className="size-5" />} hint="待查看" />
      </div>

      <div className="mt-6">
        <AdminOverviewCharts />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">待办事项</h2>
          </div>
          <div className="mt-4 space-y-3">
            <Link
              href="/prototype/admin/submissions"
              className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-secondary"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-warning/10 text-warning">
                  <FileInput className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{pendingSubs.length} 条工具提交待审核</p>
                  <p className="text-xs text-muted-foreground">来自用户与厂商的收录申请</p>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
            <Link
              href="/prototype/admin/link-checks"
              className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-secondary"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <Link2 className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{broken.length} 个链接检测异常</p>
                  <p className="text-xs text-muted-foreground">建议尽快核实并更新工具官网地址</p>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
            <Link
              href="/prototype/admin/ai-extraction"
              className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-secondary"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CheckCircle2 className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">8 条 AI 自动整理结果待确认</p>
                  <p className="text-xs text-muted-foreground">校对后即可一键入库</p>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          </div>
          <div className="mt-4 flex gap-2">
            <Button asChild size="sm">
              <Link href="/prototype/admin/tools/new">新增工具</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/prototype/admin/tools">管理工具库</Link>
            </Button>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-foreground">最近动态</h2>
          <ol className="mt-4 space-y-4">
            {activity.map((a, i) => (
              <li key={i} className="flex gap-3">
                <span
                  className={
                    a.type === "ok"
                      ? "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"
                      : "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-warning/10 text-warning"
                  }
                >
                  {a.type === "ok" ? <CheckCircle2 className="size-3.5" /> : <Clock className="size-3.5" />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-foreground text-pretty">{a.text}</p>
                  <p className="text-xs text-muted-foreground">{a.time}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </AdminShell>
  )
}
