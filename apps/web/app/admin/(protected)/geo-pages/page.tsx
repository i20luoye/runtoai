import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { GeoPageStatus, GeoPageType } from "@/lib/api";
import { getAdminGeoPagesServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

const typeOptions = [
  "all",
  "scenario",
  "best_tools",
  "alternatives",
  "comparison",
  "guide",
  "faq",
] as const;
const statusOptions = ["all", "draft", "published", "archived"] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function paramValue(
  params: Record<string, string | string[] | undefined>,
  key: string,
) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminGeoPagesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = paramValue(params, "q") ?? "";
  const type = paramValue(params, "type") ?? "all";
  const status = paramValue(params, "status") ?? "all";
  const rows = await getAdminGeoPagesServer({
    q,
    type: typeOptions.includes(type as (typeof typeOptions)[number])
      ? (type as GeoPageType | "all")
      : "all",
    status: statusOptions.includes(status as (typeof statusOptions)[number])
      ? (status as GeoPageStatus | "all")
      : "all",
  });

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">GEO 页面</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            场景与选型内容
          </h2>
        </div>
        <Button asChild>
          <Link href="/admin/geo-pages/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            新增 GEO 页面
          </Link>
        </Button>
      </div>

      <form className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_12rem_12rem_auto]">
        <input
          name="q"
          defaultValue={q}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="搜索 title / slug / summary"
        />
        <select
          name="type"
          defaultValue={type}
          className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
        >
          {typeOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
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
              <TableHead>标题</TableHead>
              <TableHead>slug</TableHead>
              <TableHead>type</TableHead>
              <TableHead>status</TableHead>
              <TableHead>工具数</TableHead>
              <TableHead>FAQ 数</TableHead>
              <TableHead>更新时间</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((page) => (
              <TableRow key={page.id}>
                <TableCell className="font-medium">{page.title}</TableCell>
                <TableCell className="font-mono text-xs">{page.slug}</TableCell>
                <TableCell>{page.type}</TableCell>
                <TableCell>{page.status}</TableCell>
                <TableCell>{page.toolCount}</TableCell>
                <TableCell>{page.faqCount}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(page.updatedAt).toLocaleString("zh-CN")}
                </TableCell>
                <TableCell>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/geo-pages/${page.id}/edit`}>编辑</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            暂无匹配 GEO 页面
          </div>
        ) : null}
      </section>
    </div>
  );
}
