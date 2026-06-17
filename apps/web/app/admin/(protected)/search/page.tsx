import { Activity, Database, Server } from "lucide-react";

import { SearchReindexButton } from "@/components/admin/search-reindex-button";
import { getAdminSearchStatusServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function AdminSearchPage() {
  const status = await getAdminSearchStatusServer();
  const cards = [
    {
      label: "Typesense 连接",
      value: status.connected ? "正常" : "异常",
      icon: Server,
    },
    {
      label: "tools collection",
      value: status.toolsCollectionExists ? "已创建" : "未创建",
      icon: Database,
    },
    {
      label: "索引文档数",
      value: String(status.documentCount),
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Search Index</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">搜索索引</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          查看 Typesense 状态，并按需重建已发布工具的搜索索引。
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {cards.map((item) => (
          <article
            key={item.label}
            className="rounded-lg border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <item.icon className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="mt-4 text-2xl font-semibold">{item.value}</p>
          </article>
        ))}
      </section>

      {status.error ? (
        <section className="rounded-lg border border-destructive/30 bg-card p-5 text-sm text-destructive">
          {status.error}
        </section>
      ) : null}

      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold tracking-tight">重建工具索引</h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          会清空并重建 tools collection，只写入 published 状态的工具。
        </p>
        <div className="mt-5">
          <SearchReindexButton />
        </div>
      </section>
    </div>
  );
}
