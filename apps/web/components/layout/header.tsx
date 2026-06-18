import Link from "next/link";
import { Compass, LayoutDashboard, Send } from "lucide-react";

import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/tools", label: "工具" },
  { href: "/categories", label: "分类" },
  { href: "/tags", label: "标签" },
  { href: "/geo", label: "指南" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>RunToAI</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {navItems.map((item) => (
            <Button key={item.href} asChild variant="ghost" size="sm">
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin" aria-label="进入后台">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">后台</span>
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/submit" aria-label="提交工具">
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">投稿</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
