"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  FileCode,
  CheckSquare,
  Wand2,
  Globe,
  Link2,
  Image as ImageIcon,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  User,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
  pageTitle: string;
}

export function AdminLayout({ children, pageTitle }: AdminLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { name: "后台首页", href: "/prototype/admin", icon: LayoutDashboard },
    { name: "工具管理", href: "/prototype/admin/tools", icon: FolderKanban },
    { name: "新增工具", href: "/prototype/admin/tools/new", icon: FileCode },
    { name: "提交审核", href: "/prototype/admin/submissions", icon: CheckSquare },
    { name: "AI 自动整理", href: "/prototype/admin/ai-extraction", icon: Wand2 },
    { name: "爬虫采集", href: "/prototype/admin/crawler", icon: Globe },
    { name: "链接检测", href: "/prototype/admin/link-checks", icon: Link2 },
    { name: "广告位管理", href: "/prototype/admin/ads", icon: ImageIcon },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800 font-sans">
      {/* Desktop Sidebar (hidden on mobile) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 border-r border-slate-200 bg-slate-900 text-slate-300">
        {/* Logo/Header */}
        <div className="flex h-16 items-center gap-2 px-6 bg-slate-950 border-b border-slate-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight text-white leading-none">RunToAI</span>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">管理后台</span>
          </div>
        </div>

        {/* Sidebar Nav Links */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/prototype/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "hover:bg-slate-800 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Exit back to website */}
        <div className="p-4 border-t border-slate-800">
          <Link
            href="/prototype"
            className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-800 hover:text-white transition"
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="h-4 w-4 shrink-0" />
              返回前台网站
            </span>
            <ChevronRight className="h-3 w-3 opacity-50" />
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Navigation Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
          
          <div className="relative flex w-full max-w-xs flex-col bg-slate-900 text-slate-300 py-4 shadow-xl">
            <div className="flex items-center justify-between px-6 pb-4 border-b border-slate-800">
              <span className="font-bold text-white">管理后台导航</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            <nav className="flex-grow space-y-1 px-4 py-4 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "/prototype/admin" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                      isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "hover:bg-slate-800 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800">
              <Link
                href="/prototype"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-800 hover:text-white"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                返回前台网站
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Right Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1 text-slate-600 md:hidden hover:text-indigo-600"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-base md:text-lg font-bold text-slate-800">
              {pageTitle}
            </h1>
          </div>

          {/* Admin Avatar Detail */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-800">系统超级管理员</span>
              <span className="text-[10px] text-slate-400">admin@runtoai.cn</span>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 border border-slate-200 text-slate-600">
              <User className="h-5 w-5" />
            </div>
          </div>
        </header>

        {/* Scrolling Inner Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
