import Link from "next/link";
import { FolderTree, Tags, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getCategories, getTags } from "@/lib/api";
import { getAdminToolsServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [tools, categories, tags] = await Promise.all([
    getAdminToolsServer(),
    getCategories(),
    getTags(),
  ]);

  const stats = [
    { label: "工具", value: tools.length, href: "/admin/tools", icon: Wrench },
    {
      label: "分类",
      value: categories.length,
      href: "/admin/categories",
      icon: FolderTree,
    },
    { label: "标签", value: tags.length, href: "/admin/tags", icon: Tags },
  ];

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm font-medium text-primary">Dashboard</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          内容管理概览
        </h2>
      </div>
      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg border border-border bg-card p-5 transition-colors hover:bg-card/80"
          >
            <div className="flex items-center justify-between">
              <item.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="font-mono text-3xl font-semibold">
                {item.value}
              </span>
            </div>
            <p className="mt-4 text-sm font-medium text-muted-foreground">
              {item.label}
            </p>
          </Link>
        ))}
      </section>
      <div>
        <Button asChild>
          <Link href="/admin/tools/new">新增工具</Link>
        </Button>
      </div>
    </div>
  );
}
