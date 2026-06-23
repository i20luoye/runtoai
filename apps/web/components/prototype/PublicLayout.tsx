"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Compass, Send, ShieldAlert, Sparkles, Menu, X, ArrowRight, Star, Heart } from "lucide-react";
import { mockCategories, mockTools } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close search suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/prototype/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchFocused(false);
    }
  };

  const navLinks = [
    { name: "首页", href: "/prototype" },
    { name: "AI 工具", href: "/prototype/tools" },
    { name: "按场景找 (GEO)", href: "/prototype/geo" },
    { name: "排行榜", href: "/prototype/rankings" },
    { name: "AI 资讯", href: "/prototype/news" },
    { name: "提交收录", href: "/prototype/submit" },
    { name: "商业合作", href: "/prototype/business" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link href="/prototype" className="flex items-center gap-2 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md shadow-indigo-200">
                <Sparkles className="h-5.5 w-5.5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                  RunToAI
                </span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase leading-none">
                  AI Nav Center
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/prototype" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "text-sm font-medium transition hover:text-indigo-600",
                      isActive ? "text-indigo-600 font-semibold" : "text-slate-600"
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Search + Action Buttons */}
          <div className="hidden md:flex items-center gap-4 flex-1 max-w-md mx-6">
            <div ref={searchContainerRef} className="relative w-full">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="搜索 AI 工具、分类或场景..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              </form>

              {/* Suggestion Panel */}
              {searchFocused && (
                <div className="absolute left-0 top-11 z-50 w-[420px] rounded-xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-100 animate-fadeIn">
                  <div className="space-y-4">
                    {/* Hot Search tags */}
                    <div>
                      <h4 className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-2">热门搜索</h4>
                      <div className="flex flex-wrap gap-2">
                        {["DeepSeek", "GPT-4o", "AI 绘画", "短视频 AI", "Cursor", "免费增值"].map((term) => (
                          <button
                            key={term}
                            onClick={() => {
                              setSearchQuery(term);
                              router.push(`/prototype/search?q=${encodeURIComponent(term)}`);
                              setSearchFocused(false);
                            }}
                            className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Category links */}
                    <div>
                      <h4 className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-2">常用分类</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {mockCategories.slice(0, 4).map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/prototype/categories/image`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-600 transition hover:bg-indigo-50/50 hover:text-indigo-600"
                          >
                            <span>{cat.name}</span>
                            <ChevronRight className="h-3 w-3 opacity-60" />
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Featured tools suggestions */}
                    <div>
                      <h4 className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-2">推荐工具</h4>
                      <div className="space-y-2">
                        {mockTools.slice(0, 3).map((tool) => (
                          <Link
                            key={tool.id}
                            href={`/prototype/tools/${tool.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between rounded-lg p-1.5 transition hover:bg-slate-50"
                          >
                            <div className="flex items-center gap-2">
                              <div className={cn("flex h-7 w-7 items-center justify-center rounded-md text-[10px] text-white font-bold", tool.logoBg)}>
                                {tool.logoText}
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-slate-800 leading-none">{tool.name}</p>
                                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{tool.tagline}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400">
                              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                              <span>{tool.rating.toFixed(1)}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/prototype/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ShieldAlert className="h-4 w-4 text-indigo-500" />
              后台管理
            </Link>
            
            <Link
              href="/prototype/submit"
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              提交 AI 工具
              <Send className="h-3 w-3" />
            </Link>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1 text-slate-600 lg:hidden hover:text-indigo-600"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Menu Slider */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
          
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white py-4 shadow-xl">
            <div className="flex items-center justify-between px-4 pb-4 border-b border-slate-100">
              <span className="font-bold text-indigo-600">导航菜单</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            {/* Mobile Search */}
            <div className="px-4 py-4">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="搜索 AI 工具..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-4 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              </form>
            </div>

            <div className="space-y-1 px-2 pb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-600"
                >
                  {link.name}
                </Link>
              ))}
              
              <Link
                href="/prototype/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <ShieldAlert className="h-4 w-4" />
                后台管理入口
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-grow">
        {children}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-12 text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-slate-900">RunToAI</span>
              </div>
              <p className="text-xs leading-relaxed">
                RunToAI 是领先的中文 AI 工具导航与场景推荐平台。收录国内外最新最实用的 AI 对话、绘画、视频、编程与办公神器，帮助用户快速定位最适合自身诉求的 AI 生产力。
              </p>
            </div>
            
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">快捷导航</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/prototype/tools" className="hover:text-indigo-600">所有 AI 工具</Link></li>
                <li><Link href="/prototype/geo" className="hover:text-indigo-600">按场景推荐 (GEO)</Link></li>
                <li><Link href="/prototype/rankings" className="hover:text-indigo-600">工具排行榜</Link></li>
                <li><Link href="/prototype/news" className="hover:text-indigo-600">AI 行业资讯</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">工具分类</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/prototype/categories/image" className="hover:text-indigo-600">AI 绘画工具</Link></li>
                <li><Link href="/prototype/tools" className="hover:text-indigo-600">AI 视频生成</Link></li>
                <li><Link href="/prototype/tools" className="hover:text-indigo-600">AI 编程开发</Link></li>
                <li><Link href="/prototype/tools" className="hover:text-indigo-600">AI 搜索与问答</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">商务与合作</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/prototype/submit" className="hover:text-indigo-600">工具自主提报</Link></li>
                <li><Link href="/prototype/business" className="hover:text-indigo-600">广告赞助与推荐</Link></li>
                <li><span className="text-slate-400">合作邮箱: contact@runtoai.cn</span></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs">
            <p>© {new Date().getFullYear()} RunToAI. 仅用于前端静态原型展示。基于 Next.js App Router 构建。</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ChevronRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
