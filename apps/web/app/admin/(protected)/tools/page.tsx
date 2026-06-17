import Link from "next/link";
import { Plus } from "lucide-react";

import { PricingBadge, StatusBadge } from "@/components/catalog/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type ToolListItem, type ToolStatus } from "@/lib/api";
import { getAdminToolsServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

const pageSize = 10;
const statusOptions = [
  "all",
  "draft",
  "pending_review",
  "published",
  "rejected",
  "archived",
] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function paramValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function matchesSearch(tool: ToolListItem, keyword: string) {
  const value = keyword.trim().toLowerCase();
  if (!value) return true;
  return [tool.name, tool.slug, tool.websiteUrl].some((item) =>
    item.toLowerCase().includes(value),
  );
}

function pageHref(page: number, q: string, status: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status && status !== "all") params.set("status", status);
  params.set("page", String(page));
  return `/admin/tools?${params.toString()}`;
}

export default async function AdminToolsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = paramValue(params, "q") ?? "";
  const status = paramValue(params, "status") ?? "all";
  const currentPage = Math.max(Number(paramValue(params, "page") ?? "1"), 1);
  const apiStatus = statusOptions.includes(status as (typeof statusOptions)[number])
    ? (status as ToolStatus | "all")
    : "all";

  const tools = await getAdminToolsServer(apiStatus);
  const filtered = tools.filter((tool) => matchesSearch(tool, q));
  const totalPages = Math.max(Math.ceil(filtered.length / pageSize), 1);
  const page = Math.min(currentPage, totalPages);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">工具管理</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            工具列表
          </h2>
        </div>
        <Button asChild>
          <Link href="/admin/tools/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            新增工具
          </Link>
        </Button>
      </div>

      <form className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_14rem_auto]">
        <input
          name="q"
          defaultValue={q}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="搜索 name / slug / website"
        />
        <select
          name="status"
          defaultValue={status}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
        >
          {statusOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <Button type="submit">筛选</Button>
      </form>

      <section className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名称</TableHead>
              <TableHead>slug</TableHead>
              <TableHead>官网</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>定价类型</TableHead>
              <TableHead>分类</TableHead>
              <TableHead>标签</TableHead>
              <TableHead>更新时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((tool) => (
              <TableRow key={tool.id}>
                <TableCell className="font-medium">{tool.name}</TableCell>
                <TableCell className="font-mono text-xs">{tool.slug}</TableCell>
                <TableCell className="max-w-48 truncate text-xs text-muted-foreground">
                  {tool.websiteUrl}
                </TableCell>
                <TableCell>
                  <StatusBadge status={tool.status} />
                </TableCell>
                <TableCell>
                  <PricingBadge pricingType={tool.pricingType} />
                </TableCell>
                <TableCell className="max-w-52">
                  {tool.categories.map((item) => item.name).join("、") || "-"}
                </TableCell>
                <TableCell className="max-w-52">
                  {tool.tags.map((item) => item.name).join("、") || "-"}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(tool.updatedAt).toLocaleString("zh-CN")}
                </TableCell>
                <TableCell>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/tools/${tool.id}/edit`}>编辑</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            暂无匹配工具
          </div>
        ) : null}
      </section>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          第 {page} / {totalPages} 页，共 {filtered.length} 条
        </span>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={pageHref(Math.max(page - 1, 1), q, status)}>上一页</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={pageHref(Math.min(page + 1, totalPages), q, status)}>
              下一页
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
