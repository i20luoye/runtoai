import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Compass, ArrowUpRight, Flame, Rocket, HelpCircle, FileText, BarChart3, Send, Briefcase } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { ToolCard } from "@/components/prototype/ToolCard";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockTools, mockCategories, mockGeoScenarios, mockNews } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";


export default function PrototypeHome() {
  // Filter mock tools
  const featuredTools = mockTools.filter((t) => t.isFeatured);
  const popularTools = mockTools.filter((t) => t.isPopular);
  const newestTools = mockTools.filter((t) => t.isNew || t.id === 'runway' || t.id === 'suno');

  return (
    <PublicLayout>
      {/* Top Banner Advertisement */}
      <div className="bg-white border-b border-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
          <AdBanner position="首页顶部" />
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white py-16 lg:py-24">
        {/* Subtle grid decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-50/40 via-transparent to-transparent pointer-events-none" />
        
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
              <Compass className="h-3.5 w-3.5" />
              RunToAI | 中文领先的 AI 工具导航平台
            </div>
            
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.15]">
              探索更聪明的生产力 <br />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
                快速找到适合你的 AI 工具
              </span>
            </h1>
            
            <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-500 leading-relaxed">
              汇集全球优秀 AI 应用，支持中文友好度测评、多场景 GEO 决策导引及人工可信筛选，帮内容创作者、设计师、程序员及团队决策提效。
            </p>

            {/* Redesigned Search Box */}
            <div className="mx-auto max-w-2xl mt-4">
              <form action="/prototype/search" method="GET" className="relative flex items-center">
                <input
                  type="text"
                  name="q"
                  placeholder="试试搜索：'视频生成'、'DeepSeek'、'AI 绘画对比'..."
                  className="w-full h-14 rounded-2xl border border-slate-200 bg-white pl-6 pr-32 text-sm text-slate-800 shadow-sm placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-2 h-10 rounded-xl bg-indigo-600 px-6 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  搜索一下
                </button>
              </form>
              
              {/* Popular Search tags */}
              <div className="mt-3 flex flex-wrap justify-center items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold">热门推荐:</span>
                {["免费作图", "AI 编程", "短视频助手", "DeepSeek", "Suno 音乐"].map((term) => (
                  <Link
                    key={term}
                    href={`/prototype/search?q=${encodeURIComponent(term)}`}
                    className="text-slate-500 hover:text-indigo-600 underline decoration-slate-200 hover:decoration-indigo-300 underline-offset-2"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Categories */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-50 pb-4 mb-4">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            按类别快速筛选
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {mockCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/prototype/categories/image`}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-50 bg-slate-50/30 py-3 text-center transition hover:border-indigo-100 hover:bg-indigo-50/20 hover:text-indigo-600"
              >
                <span className="text-xs font-bold">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sponsored Ad Block */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8">
        <AdBanner position="首页工具区" />
      </section>

      {/* Featured / Recommended Tools */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-wide">
              <Sparkles className="h-3.5 w-3.5" />
              Editor Choice
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
              推荐使用 AI 神器
            </h2>
          </div>
          <Link href="/prototype/tools" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
            浏览全部
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTools.slice(0, 6).map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* GEO Scenario Guides */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm">
          <div className="flex items-end justify-between border-b border-slate-100 pb-5 mb-6">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wide">
                <HelpCircle className="h-4 w-4" />
                GEO Guides
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl mt-1">
                场景决策导航 (GEO)
              </h2>
              <p className="text-xs text-slate-400 mt-1">智能分析与深度痛点解惑，帮您在特定工作场景中挑对工具</p>
            </div>
            <Link href="/prototype/geo" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              所有场景专题
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          
          <div className="grid gap-6 md:grid-cols-3">
            {mockGeoScenarios.map((geo) => (
              <div key={geo.id} className="flex flex-col justify-between rounded-xl border border-slate-100 p-5 transition hover:border-indigo-100 hover:shadow-sm">
                <div>
                  <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 border border-indigo-100">
                    {geo.type}
                  </span>
                  <h3 className="font-bold text-slate-900 mt-3 group-hover:text-indigo-600 text-sm md:text-base leading-snug">
                    {geo.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {geo.summary}
                  </p>
                </div>
                <Link
                  href={`/prototype/geo/${geo.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline mt-4"
                >
                  阅读分析报告
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two Columns: Popular / Newest & Rankings List */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-[1.8fr_1.2fr]">
        {/* Left Column: Popular & Newest */}
        <div className="space-y-10">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-orange-500 fill-orange-100" />
                当前人气热门
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {popularTools.slice(0, 4).map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                <Rocket className="h-4 w-4 text-indigo-500" />
                最新收录上线
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {newestTools.slice(0, 4).map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: News & Rankings List */}
        <div className="space-y-8">
          {/* Rankings Mini Widget */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-1.5 border-b border-slate-50 pb-3 mb-4">
              <BarChart3 className="h-4 w-4 text-indigo-500" />
              AI 工具评分排行榜
            </h3>
            
            <div className="space-y-3.5">
              {mockTools.slice(0, 5).map((tool, idx) => (
                <Link
                  key={tool.id}
                  href={`/prototype/tools/${tool.slug}`}
                  className="flex items-center justify-between p-1.5 rounded-lg transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "flex h-5.5 w-5.5 items-center justify-center rounded-md text-[11px] font-bold",
                      idx === 0 ? "bg-amber-400 text-white" : idx === 1 ? "bg-slate-300 text-white" : idx === 2 ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-400"
                    )}>
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-800">{tool.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-slate-400">{tool.categoryName}</span>
                    <span className="text-xs font-bold text-amber-500">{tool.rating.toFixed(1)}分</span>
                  </div>
                </Link>
              ))}
            </div>
            
            <Link
              href="/prototype/rankings"
              className="mt-4 flex w-full justify-center rounded-lg border border-slate-200 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
            >
              查看完整排行榜
            </Link>
          </div>

          {/* News Mini Widget */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-1.5 border-b border-slate-50 pb-3 mb-4">
              <FileText className="h-4 w-4 text-indigo-500" />
              行业资讯 & 动态
            </h3>
            
            <div className="space-y-4">
              {mockNews.slice(0, 3).map((article) => (
                <div key={article.id} className="space-y-1.5">
                  <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">
                    {article.category}
                  </span>
                  <Link href={`/prototype/news/sample`} className="block font-semibold text-slate-800 hover:text-indigo-600 text-xs md:text-sm leading-snug">
                    {article.title}
                  </Link>
                  <p className="text-[10.5px] text-slate-400 line-clamp-1">{article.summary}</p>
                </div>
              ))}
            </div>
            
            <Link
              href="/prototype/news"
              className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
            >
              阅读更多快讯
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA Block */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Send className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-4">自主提交 AI 工具</h3>
            <p className="text-xs md:text-sm text-slate-500 mt-2 leading-relaxed">
              您开发了实用的 AI 软件？或者发现了极好的创意产品？欢迎提交到我们的审核通道。通过后将免费在全站收录并获得引流。
            </p>
          </div>
          <Link
            href="/prototype/submit"
            className="w-fit mt-6 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            立即提交产品
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Briefcase className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-4">商业广告与推介合作</h3>
            <p className="text-xs md:text-sm text-slate-500 mt-2 leading-relaxed">
              寻求首页顶部黄金广告位、分类页定向赞助推荐，或 GEO 场景特定提及？了解我们多元的流量推广方案，助力您的 AI 快速起量。
            </p>
          </div>
          <Link
            href="/prototype/business"
            className="w-fit mt-6 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700"
          >
            合作联系通道
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
