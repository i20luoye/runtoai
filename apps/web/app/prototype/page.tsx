import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Compass, ArrowUpRight, Flame, Rocket, HelpCircle, FileText, BarChart3, Send, Briefcase, ChevronRight, Activity } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { ToolCard } from "@/components/prototype/ToolCard";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockTools, mockCategories, mockGeoScenarios, mockNews } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeHome() {
  const featuredTools = mockTools.filter((t) => t.isFeatured);
  const popularTools = mockTools.filter((t) => t.isPopular);
  const newestTools = mockTools.filter((t) => t.isNew || t.id === 'runway' || t.id === 'suno');

  // Filter keys for quick button filters
  const quickFilters = [
    { name: "全部大类", slug: "all" },
    { name: "AI 绘画", slug: "image" },
    { name: "AI 视频", slug: "video" },
    { name: "AI 编程", slug: "code" },
    { name: "AI 写作", slug: "writing" },
    { name: "AI 搜索", slug: "search" },
    { name: "AI 办公", slug: "office" },
    { name: "AI 设计", slug: "design" },
    { name: "免费工具", slug: "free" },
    { name: "中文友好", slug: "chinese" },
    { name: "最近更新", slug: "recent" },
    { name: "热门推荐", slug: "hot" }
  ];

  return (
    <PublicLayout>
      {/* Main layout container with dark mode background */}
      <div className="bg-[#111315] text-[#F5F7FA] min-h-screen p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* 1. Top Banner Section: Left large 横幅, Right two small ones */}
        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          {/* Left Large橫幅: Featured Guide or Editor choice */}
          <div className="relative rounded-xl overflow-hidden border border-[#2A3035] bg-gradient-to-br from-slate-900 via-[#1B1F22] to-slate-950 p-6 md:p-8 flex flex-col justify-between min-h-[220px]">
            <div className="absolute top-0 right-0 h-40 w-40 bg-[#00F5C8]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="space-y-2">
              <span className="inline-flex rounded bg-[#00F5C8]/10 border border-[#00F5C8]/25 px-2 py-0.5 text-[9px] font-extrabold text-[#00F5C8] uppercase tracking-wider">
                本周评测专题
              </span>
              <h2 className="text-xl md:text-2xl font-black text-white leading-tight max-w-lg">
                大模型价格战打响！中国开发者如何利用极低 API 降低 95% 开发成本
              </h2>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                深度拆解 DeepSeek-R1、Kimi 探索版在软件工程与智能客服场景下的性价比极限。
              </p>
            </div>
            
            <Link
              href="/prototype/geo/best-ai-video-tools"
              className="mt-6 w-fit inline-flex items-center gap-1 rounded bg-[#00F5C8] hover:bg-[#10E6B3] px-4.5 py-2 text-xs font-black text-[#0B0F10] transition"
            >
              阅读深度选型指南
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Right Two Smaller Promotion boxes */}
          <div className="grid gap-4">
            {/* Spot 1: Premium Tool spotlight */}
            <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-4 flex flex-col justify-between hover:bg-[#20262A] transition">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-amber-500 tracking-wider">★ 独家置顶推荐</span>
                <span className="text-[8px] rounded border border-amber-500/20 bg-amber-500/10 px-1 py-0.2 text-amber-500">HOT</span>
              </div>
              <div className="mt-2 space-y-1">
                <h4 className="font-extrabold text-white text-xs">DeepSeek-R1 开启全局代码联想</h4>
                <p className="text-[10.5px] text-slate-400 line-clamp-1 leading-none">本地 Ollama 蒸馏版 8B/14B 安装极速指引</p>
              </div>
              <Link href="/prototype/tools/chatgpt" className="text-[10.5px] font-bold text-[#00F5C8] hover:underline mt-3 block w-fit">
                获取配置指南 →
              </Link>
            </div>

            {/* Spot 2: Business partnership link */}
            <div className="rounded-xl border border-dashed border-[#2A3035] bg-[#1B1F22] p-4 flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-xs">
                <Briefcase className="h-4 w-4 text-[#00F5C8] shrink-0" />
                <span className="font-extrabold text-slate-350">赞助推荐投放通道</span>
              </div>
              <p className="text-[10.5px] text-slate-500 leading-normal mt-1.5">
                黄金广告展位、场景选型排行植入。快速获取首批高黏性技术买家。
              </p>
              <Link href="/prototype/business" className="text-[10.5px] font-bold text-amber-500 hover:underline mt-2.5 block w-fit">
                了解广告入驻方案 →
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Horizontal Category Pills - High Density Filter Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-[#2A3035]">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mr-2 shrink-0">快捷导航:</span>
          {quickFilters.map((flt, idx) => (
            <Link
              key={idx}
              href="/prototype/tools"
              className={cn(
                "rounded border px-2.5 py-1 text-[11px] font-bold tracking-wide shrink-0 transition",
                idx === 0
                  ? "border-[#00F5C8] bg-[#00F5C8]/10 text-[#00F5C8]"
                  : "border-[#2A3035] bg-[#1B1F22] text-[#9CA3AF] hover:text-white hover:border-slate-655 hover:border-slate-500"
              )}
            >
              {flt.name}
            </Link>
          ))}
        </div>

        {/* Sponsored Horizontal Banner */}
        <AdBanner position="首页顶部" />

        {/* 3. Main content grid with 4-5 Column Tools grid & Sidebar */}
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          
          {/* Left Column: High density Tool grids */}
          <div className="space-y-8">
            {/* Sector 1: Editor Recommendations */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A3035] pb-3.5">
                <h3 className="text-sm font-extrabold text-[#F5F7FA] flex items-center gap-2 tracking-wider">
                  <Sparkles className="h-4 w-4 text-[#00F5C8]" />
                  编辑部推荐 AI 生产力
                </h3>
                <Link href="/prototype/tools" className="text-xs font-semibold text-slate-500 hover:text-white flex items-center gap-0.5">
                  查看全部目录
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              
              {/* High density grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {featuredTools.slice(0, 8).map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>

            {/* Sector 2: Popular Tools */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A3035] pb-3.5">
                <h3 className="text-sm font-extrabold text-[#F5F7FA] flex items-center gap-2 tracking-wider">
                  <Flame className="h-4 w-4 text-amber-500" />
                  当前热度最高工具
                </h3>
              </div>
              
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {popularTools.slice(0, 8).map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>

            {/* Sector 3: GEO Scenario Guides */}
            <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A3035] pb-3">
                <h3 className="text-xs font-bold text-[#F5F7FA] flex items-center gap-2 tracking-widest uppercase">
                  <HelpCircle className="h-4 w-4 text-[#00F5C8]" />
                  GEO 场景选型决策指南
                </h3>
                <Link href="/prototype/geo" className="text-[11px] font-bold text-[#00F5C8] hover:underline">
                  查看所有报告 →
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {mockGeoScenarios.map((geo) => (
                  <div key={geo.id} className="rounded border border-[#2A3035] bg-[#111315] p-4 flex flex-col justify-between border-l-2 border-l-[#00F5C8]">
                    <div className="space-y-2">
                      <span className="rounded bg-[#00F5C8]/10 border border-[#00F5C8]/25 px-1.5 py-0.2 text-[8px] font-bold text-[#00F5C8]">
                        {geo.type}
                      </span>
                      <h4 className="font-extrabold text-white text-[12px] leading-tight line-clamp-2">
                        {geo.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-normal line-clamp-2">
                        {geo.summary}
                      </p>
                    </div>
                    <Link href={`/prototype/geo/${geo.slug}`} className="text-[10px] font-bold text-slate-450 hover:text-white mt-3 block w-fit">
                      阅读选型评测 →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: News & rankings list */}
          <div className="space-y-6">
            {/* Rankings lists */}
            <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-[#F5F7FA] flex items-center gap-1.5 border-b border-[#2A3035] pb-3 uppercase tracking-wider">
                <BarChart3 className="h-4 w-4 text-[#00F5C8]" />
                专家评级排行榜 (AiXZD Style)
              </h3>
              
              <div className="space-y-3 font-semibold">
                {mockTools.slice(0, 5).map((tool, idx) => (
                  <Link
                    key={tool.id}
                    href={`/prototype/tools/${tool.slug}`}
                    className="flex items-center justify-between p-1.5 rounded hover:bg-[#20262A] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={cn(
                        "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded font-mono text-[9px] font-black",
                        idx === 0 ? "bg-[#00F5C8] text-[#0B0F10]" : idx === 1 ? "bg-slate-700 text-[#F5F7FA]" : idx === 2 ? "bg-slate-800 text-slate-400" : "bg-black/20 text-slate-500"
                      )}>
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-350 truncate">{tool.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[8px] rounded border border-[#2A3035] bg-black/10 px-1 py-0.2 text-slate-500 tracking-wider font-mono">{tool.priceType}</span>
                      <span className="text-xs font-extrabold text-[#00F5C8] font-mono">{tool.rating.toFixed(1)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* News bulletins */}
            <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-[#F5F7FA] flex items-center gap-1.5 border-b border-[#2A3035] pb-3 uppercase tracking-wider">
                <FileText className="h-4 w-4 text-[#00F5C8]" />
                技术快讯与产品更新
              </h3>
              
              <div className="space-y-4">
                {mockNews.slice(0, 3).map((article) => (
                  <div key={article.id} className="space-y-1.5 border-b border-[#2A3035]/40 pb-3 last:border-b-0 last:pb-0">
                    <span className="inline-flex rounded bg-slate-800 border border-slate-700 px-1.5 py-0.2 text-[8px] font-bold text-slate-400 uppercase tracking-wider">
                      {article.category}
                    </span>
                    <Link href={`/prototype/news/sample`} className="block font-bold text-slate-200 hover:text-[#00F5C8] text-xs leading-snug">
                      {article.title}
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Ad Card placeholder */}
            <div className="rounded-xl border border-dashed border-[#2A3035] p-5 bg-[#1B1F22] space-y-3.5">
              <span className="inline-flex rounded bg-[#F59E0B]/10 border border-[#F59E0B]/25 px-1.5 py-0.2 text-[8px] font-bold text-[#F59E0B]">
                SPONSOR 赞助位
              </span>
              <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                阿里云强力 GPU 算力主机特惠租用，部署 DeepSeek R1 本地接口首选。
              </p>
              <a href="https://aliyun.com" target="_blank" rel="noopener noreferrer" className="block text-center rounded bg-slate-900 border border-[#2A3035] py-2 text-xs font-bold text-slate-350 transition hover:bg-black">
                访问赞助链接
              </a>
            </div>

          </div>

        </div>

      </div>
    </PublicLayout>
  );
}
