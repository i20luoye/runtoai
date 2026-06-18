"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  FolderTree,
  Gauge,
  Bot,
  Inbox,
  Search,
  Settings,
  Tags,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: Gauge },
  { href: "/admin/tools", label: "工具管理", icon: Wrench },
  { href: "/admin/submissions", label: "工具投稿", icon: Inbox },
  { href: "/admin/ai-drafts", label: "AI 草稿审核", icon: Bot },
  { href: "/admin/categories", label: "分类管理", icon: FolderTree },
  { href: "/admin/tags", label: "标签管理", icon: Tags },
  { href: "/admin/geo-pages", label: "GEO 页面", icon: FileText },
  { href: "/admin/search", label: "搜索索引", icon: Search },
  { href: "/admin/settings", label: "系统设置", icon: Settings },
];


export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-r border-border bg-card/80 px-3 py-4 lg:w-64 lg:px-4">
      <Link href="/admin" className="mb-6 flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wrench className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="hidden text-base font-semibold tracking-tight lg:block">
          RunToAI Admin
        </span>
      </Link>
      <nav className="grid gap-1" aria-label="后台导航">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                active && "bg-secondary text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
