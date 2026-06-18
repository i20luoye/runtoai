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
import type { ToolSubmissionStatus } from "@/lib/api";
import { getAdminSubmissionsServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

const statusOptions = ["all", "pending", "reviewing", "approved", "rejected", "converted", "archived"] as const;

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
  return value ? `/admin/submissions?${value}` : "/admin/submissions";
}

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = paramValue(params, "q") ?? "";
  const status = paramValue(params, "status") ?? "all";
  const page = Math.max(Number(paramValue(params, "page") ?? "1"), 1);

  const data = await getAdminSubmissionsServer({
    q,
    status: statusOptions.includes(status as (typeof statusOptions)[number])
      ? (status as ToolSubmissionStatus | "all")
      : "all",
    page,
    pageSize: 10,
  });



  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">工具投稿</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          用户投稿管理
        </h2>
      </div>

      <form className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_12rem_auto]">
        <input
          name="q"
          defaultValue={q}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="搜索名称 / 官网 / 提交者邮箱"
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

      <section className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>工具名称</TableHead>
              <TableHead>官网地址</TableHead>
              <TableHead>推荐分类</TableHead>
              <TableHead>提交者邮箱</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>提交时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((sub) => (
              <TableRow key={sub.id}>
                <TableCell className="font-medium">{sub.name}</TableCell>
                <TableCell className="font-mono text-xs max-w-xs truncate">
                  <a
                    href={sub.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-primary"
                  >
                    {sub.websiteUrl}
                  </a>
                </TableCell>
                <TableCell>{sub.categoryName || <span className="text-muted-foreground">-</span>}</TableCell>
                <TableCell>{sub.submitterEmail || <span className="text-muted-foreground">-</span>}</TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      sub.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : sub.status === "reviewing"
                          ? "bg-blue-100 text-blue-800"
                          : sub.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : sub.status === "rejected"
                              ? "bg-red-100 text-red-800"
                              : sub.status === "converted"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {sub.status}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(sub.createdAt).toLocaleString("zh-CN")}
                </TableCell>
                <TableCell>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/submissions/${sub.id}`}>查看详情</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {data.items.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            暂无匹配工具投稿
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
            <Button asChild variant="outline" size="sm" disabled={data.page >= data.totalPages}>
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
