"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Send, ShieldAlert, Star, Heart, Menu, X, Sparkles, Compass, HelpCircle, BarChart3, FileText, Briefcase, ChevronRight, Volume2 } from "lucide-react";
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

  const mainNavs = [
    { name: "探索首页", href: "/prototype", icon: Compass },
    { name: "工具大目录", href: "/prototype/tools", icon: Sparkles },
    { name: "按场景选型", href: "/prototype/geo", icon: HelpCircle },
    { name: "评分排行榜", href: "/prototype/rankings", icon: BarChart3 },
    { name: "AI 行业动态", href: "/prototype/news", icon: FileText },
    { name: "商务推广合作", href: "/prototype/business", icon: Briefcase },
  ];

  return (
    <div className="flex min-h-screen bg-[#111315] text-[#F5F7FA] font-sans antialiased overflow-x-hidden">
      
      {/* 1. Left Fixed Sidebar (Desktop only) */}
      <aside className="hidden xl:flex xl:w-60 xl:flex-col xl:fixed xl:inset-y-0 xl:z-40 border-r border-[#2A3035] bg-[#0B0F10] text-[#9CA3AF]">
        {/* LOGO */}
        <div className="flex h-16 items-center gap-2.5 px-6 border-b border-[#2A3035] shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-[#00F5C8] text-[#0B0F10] font-black text-sm tracking-tighter">
            R.
          </div>
          <div className="flex flex-col">
            <span className="font-black text-sm tracking-widest text-[#F5F7FA] uppercase leading-none">
              RunToAI
            </span>
            <span className="text-[9px] text-[#00F5C8] font-bold tracking-wider uppercase mt-1">
              可信 AI 评测导航
            </span>
          </div>
        </div>

        {/* Sidebar scrolling links */}
        <div className="flex-grow overflow-y-auto px-4 py-6 space-y-7">
          {/* Main navigation */}
          <div className="space-y-1">
            <h4 className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase px-3 mb-2">主控导航</h4>
            {mainNavs.map((nav) => {
              const Icon = nav.icon;
              const isActive = pathname === nav.href || (nav.href !== "/prototype" && pathname.startsWith(nav.href));
              return (
                <Link
                  key={nav.href}
                  href={nav.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold transition",
                    isActive
                      ? "bg-slate-800 text-[#00F5C8]"
                      : "hover:bg-slate-900/60 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {nav.name}
                </Link>
              );
            })}
          </div>

          {/* Categories List */}
          <div className="space-y-1">
            <h4 className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase px-3 mb-2">工具大类分类</h4>
            {mockCategories.map((cat) => {
              const count = mockTools.filter(t => t.categorySlug === cat.slug).length;
              return (
                <Link
                  key={cat.id}
                  href="/prototype/categories/image"
                  className="flex items-center justify-between rounded-lg px-3 py-1.8 text-xs font-semibold hover:bg-slate-900/60 hover:text-white transition"
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="rounded bg-slate-800 border border-slate-700/50 px-1 py-0.2 text-[8px] text-slate-500 font-bold shrink-0">{count || 1}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom audit gate link */}
        <div className="p-4 border-t border-[#2A3035] shrink-0">
          <Link
            href="/prototype/admin"
            className="flex items-center gap-2.5 rounded-lg bg-slate-800/40 border border-slate-700 px-3 py-2 text-xs font-bold text-slate-350 hover:bg-slate-800 hover:text-white transition"
          >
            <ShieldAlert className="h-4 w-4 text-[#00F5C8]" />
            后台审核中心
          </Link>
        </div>
      </aside>

      {/* 2. Main Content Container (shifted right on desktop) */}
      <div className="flex flex-col flex-1 min-w-0 xl:pl-60">
        
        {/* Sticky top navigation header */}
        <header className="sticky top-0 z-30 w-full border-b border-[#2A3035] bg-[#111315]/95 backdrop-blur-md">
          {/* Announcement Bar */}
          <div className="bg-slate-950 border-b border-[#2A3035] py-1.5 px-4 text-center text-[10px] font-bold text-slate-400 flex items-center justify-center gap-1.5 overflow-hidden">
            <Volume2 className="h-3 w-3 text-[#00F5C8] animate-bounce shrink-0" />
            <div className="max-w-2xl overflow-hidden whitespace-nowrap relative w-full h-3.5 flex items-center">
              <style dangerouslySetInnerHTML={{__html: `
                @keyframes marquee {
                  0% { transform: translateX(5%); }
                  100% { transform: translateX(-100%); }
                }
                .animate-marquee-custom {
                  display: inline-block;
                  white-space: nowrap;
                  padding-left: 100%;
                  animation: marquee 35s linear infinite;
                }
              `}} />
              <span className="animate-marquee-custom leading-none inline-block">
                「头条速递」国产大模型爆发：DeepSeek-R1 推理思考链条支持本地轻量部署；RunToAI 前台暗黑高密度视觉全新重构完毕。
              </span>
            </div>
          </div>

          <div className="mx-auto flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
            
            {/* Mobile LOGO / Trigger */}
            <div className="flex items-center gap-3 xl:hidden shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link href="/prototype" className="flex items-center gap-1.5 font-black text-sm tracking-wide">
                <span className="text-[#00F5C8]">RunToAI</span>
              </Link>
            </div>

            {/* Topbar Search - Wide and print styled */}
            <div ref={searchContainerRef} className="relative flex-1 max-w-xl hidden md:block">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="搜索 AI 工具、评测指南或价格特征..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  className="w-full h-9 rounded bg-[#1B1F22] border border-[#2A3035] pl-9 pr-4 text-xs font-semibold text-[#F5F7FA] placeholder-slate-500 transition focus:border-slate-600 focus:bg-[#20262A] focus:outline-none"
                />
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              </form>

              {/* Suggestions dropdown */}
              {searchFocused && (
                <div className="absolute left-0 top-10 z-50 w-[420px] rounded-lg border border-[#2A3035] bg-[#1B1F22] p-4 shadow-2xl animate-fadeIn">
                  <div className="space-y-4 text-xs">
                    <div>
                      <h4 className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase mb-2">热搜词</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {["DeepSeek", "Suno 音乐", "视频剪辑", "免翻墙作图", "离线代码助手"].map((term) => (
                          <button
                            key={term}
                            onClick={() => {
                              setSearchQuery(term);
                              router.push(`/prototype/search?q=${encodeURIComponent(term)}`);
                              setSearchFocused(false);
                            }}
                            className="rounded bg-[#0B0F10] border border-[#2A3035] px-2 py-1 text-[11px] font-bold text-[#9CA3AF] transition hover:text-white hover:border-slate-500"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase mb-2">推荐工具</h4>
                      <div className="space-y-1.5">
                        {mockTools.slice(0, 3).map((tool) => (
                          <Link
                            key={tool.id}
                            href={`/prototype/tools/${tool.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between rounded p-1.5 transition hover:bg-[#20262A]"
                          >
                            <div className="flex items-center gap-2">
                              <div className="flex h-7 w-7 items-center justify-center rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-200">
                                {tool.logoText}
                              </div>
                              <div>
                                <p className="font-bold text-[#F5F7FA] leading-none">{tool.name}</p>
                                <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{tool.tagline}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5 font-bold text-[#00F5C8]">
                              <Star className="h-2.5 w-2.5 fill-[#00F5C8]" />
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

            {/* Action buttons */}
            <div className="flex items-center gap-3 shrink-0 ml-auto md:ml-0">
              <Link
                href="/prototype/submit"
                className="inline-flex items-center gap-1 rounded bg-[#00F5C8] hover:bg-[#10E6B3] px-3.5 py-1.5 text-xs font-black text-[#0B0F10] shadow-sm transition"
              >
                提交产品
                <Send className="h-3 w-3" />
              </Link>
              
              <Link
                href="/prototype/admin"
                className="inline-flex sm:hidden items-center gap-1 rounded border border-[#2A3035] bg-[#1B1F22] px-3.5 py-1.5 text-xs font-bold text-[#9CA3AF] hover:text-white"
              >
                后台
              </Link>
            </div>
          </div>
        </header>

        {/* Mobile Sidebar Slide-out Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex xl:hidden">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
            
            <div className="relative flex w-full max-w-xs flex-col bg-[#0B0F10] text-[#9CA3AF] py-4 shadow-xl border-r border-[#2A3035]">
              <div className="flex items-center justify-between px-4 pb-4 border-b border-[#2A3035]">
                <span className="font-bold text-[#F5F7FA] text-sm">导航菜单</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Mobile Navigation */}
              <div className="flex-grow overflow-y-auto px-2 py-4 space-y-6">
                <div className="space-y-1">
                  {mainNavs.map((nav) => {
                    const Icon = nav.icon;
                    return (
                      <Link
                        key={nav.href}
                        href={nav.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-[#9CA3AF] hover:bg-slate-800 hover:text-white transition"
                      >
                        <Icon className="h-4 w-4" />
                        {nav.name}
                      </Link>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <h4 className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase px-3 mb-2">分类目录</h4>
                  {mockCategories.map((cat) => (
                    <Link
                      key={cat.id}
                      href="/prototype/categories/image"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block rounded-lg px-3 py-1.8 text-xs font-semibold hover:bg-slate-800 hover:text-white"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Page Inner Content Area */}
        <div className="flex-grow">
          {children}
        </div>

        {/* 3. Dark Formal Footer */}
        <footer className="border-t border-[#2A3035] bg-[#0B0F10] py-12 text-slate-400">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded bg-[#00F5C8] text-[#0B0F10] font-black text-xs">
                    R.
                  </div>
                  <span className="font-extrabold text-[#F5F7FA] tracking-wider">RunToAI</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 font-medium">
                  RunToAI 专注于收录优质 AI 大模型、绘画、视频开发应用。我们通过客观技术评级和场景指标对比，帮用户快速定位最适合自身的 AI 生产力工具。
                </p>
              </div>
              
              <div>
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#F5F7FA] mb-3">快捷导航</h3>
                <ul className="space-y-2 text-xs font-semibold">
                  <li><Link href="/prototype/tools" className="hover:text-[#00F5C8] transition">工具大列表</Link></li>
                  <li><Link href="/prototype/geo" className="hover:text-[#00F5C8] transition">GEO 场景指南</Link></li>
                  <li><Link href="/prototype/rankings" className="hover:text-[#00F5C8] transition">性能排行榜</Link></li>
                  <li><Link href="/prototype/news" className="hover:text-[#00F5C8] transition">行业前沿资讯</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#F5F7FA] mb-3">主流大类</h3>
                <ul className="space-y-2 text-xs font-semibold">
                  <li><Link href="/prototype/categories/image" className="hover:text-[#00F5C8] transition">AI 图像绘画</Link></li>
                  <li><Link href="/prototype/tools" className="hover:text-[#00F5C8] transition">AI 视频剪辑</Link></li>
                  <li><Link href="/prototype/tools" className="hover:text-[#00F5C8] transition">AI 代码补全</Link></li>
                  <li><Link href="/prototype/tools" className="hover:text-[#00F5C8] transition">AI 探索搜索</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#F5F7FA] mb-3">合作与帮助</h3>
                <ul className="space-y-2 text-xs font-semibold">
                  <li><Link href="/prototype/submit" className="hover:text-[#00F5C8] transition">免费提报产品</Link></li>
                  <li><Link href="/prototype/business" className="hover:text-[#00F5C8] transition">购买推广赞助</Link></li>
                  <li><span className="text-slate-500">投递信箱: partner@runtoai.cn</span></li>
                </ul>
              </div>
            </div>
            
            <div className="mt-10 border-t border-[#2A3035] pt-6 text-center text-[10px] text-slate-500 font-semibold">
              <p>© {new Date().getFullYear()} RunToAI. 仅用于前端静态原型展示. 版权所有.</p>
            </div>
          </div>
        </footer>

      </div>
    </div>
  );
}
