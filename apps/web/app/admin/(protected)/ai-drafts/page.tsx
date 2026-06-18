import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AiDraftStatus } from "@/lib/api";
import { getAdminAiDraftsServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

const statusOptions = [
  "all",
  "pending_review",
  "in_review",
  "needs_rewrite",
  "rejected",
  "duplicate",
  "blocked_risk",
] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function paramValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(q: string, status: string, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status && status !== "all") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const value = params.toString();
  return value ? `/admin/ai-drafts?${value}` : "/admin/ai-drafts";
}

function compactList(value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (!value) return "-";
  return String(value);
}

function statusTone(status: AiDraftStatus) {
  switch (status) {
    case "pending_review":
      return "bg-amber-100 text-amber-800";
    case "in_review":
      return "bg-blue-100 text-blue-800";
    case "needs_rewrite":
      return "bg-orange-100 text-orange-800";
    case "rejected":
      return "bg-red-100 text-red-800";
    case "duplicate":
      return "bg-zinc-100 text-zinc-700";
    case "blocked_risk":
      return "bg-rose-100 text-rose-800";
  }
}

export default async function AdminAiDraftsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = paramValue(params, "q") ?? "";
  const status = paramValue(params, "status") ?? "all";
  const page = Math.max(Number(paramValue(params, "page") ?? "1"), 1);
  const validStatus = statusOptions.includes(
    status as (typeof statusOptions)[number],
  )
    ? (status as AiDraftStatus | "all")
    : "all";
  const data = await getAdminAiDraftsServer({
    q,
    status: validStatus,
    page,
    pageSize: 10,
  });

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">AI 草稿审核</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          AI Draft 审核队列
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          仅承接 Phase 8B parsed JSON 的手动导入和审核状态流转。本阶段不会创建 Tool 草稿，也不会自动发布。
        </p>
      </div>

      <form className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_14rem_auto]">
        <input
          name="q"
          defaultValue={q}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="搜索工具名 / 来源 URL"
        />
        <select
          name="status"
          defaultValue={status}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
        >
          {statusOptions.map((item) => (
            <option key={item} value={item}>
              {item === "all" ? "全部状态" : item}
            </option>
          ))}
        </select>
        <Button type="submit">筛选</Button>
      </form>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>工具名</TableHead>
              <TableHead>来源 URL</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>置信度</TableHead>
              <TableHead>编辑量</TableHead>
              <TableHead>ready</TableHead>
              <TableHead>riskFlags</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((draft) => (
              <TableRow key={draft.id}>
                <TableCell className="font-medium">
                  {draft.sourceName || "-"}
                </TableCell>
                <TableCell className="max-w-xs truncate font-mono text-xs">
                  {draft.sourceUrl ? (
                    <a
                      href={draft.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {draft.sourceUrl}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusTone(draft.status)}`}
                  >
                    {draft.status}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {draft.aiConfidenceScore ?? "-"}
                </TableCell>
                <TableCell>{draft.aiManualEditLevel || "-"}</TableCell>
                <TableCell>{draft.draftReadiness || "-"}</TableCell>
                <TableCell className="max-w-[12rem] truncate text-xs text-muted-foreground">
                  {compactList(draft.riskFlags)}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(draft.createdAt).toLocaleString("zh-CN")}
                </TableCell>
                <TableCell>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/ai-drafts/${draft.id}`}>查看详情</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {data.items.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            暂无匹配 AI Draft
          </div>
        ) : null}
      </section>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            第 {data.page} / {data.totalPages} 页，共 {data.total} 条
          </span>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm" disabled={data.page <= 1}>
              <Link href={pageHref(q, status, Math.max(data.page - 1, 1))}>
                上一页
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={data.page >= data.totalPages}
            >
              <Link href={pageHref(q, status, Math.min(data.page + 1, data.totalPages))}>
                下一页
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

