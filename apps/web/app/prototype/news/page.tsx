"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FileText, Eye, Calendar, ArrowRight, Filter } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockNews } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeNewsListPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = ["行业动态", "工具更新", "深度分析"];

  const filteredNews = useMemo(() => {
    if (selectedCategory === "all") return mockNews;
    return mockNews.filter(n => n.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <PublicLayout>
      {/* Header */}
      <section className="bg-white border-b border-slate-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl flex items-center gap-2">
              <FileText className="h-6 w-6 text-indigo-500" />
              <span>AI 行业资讯 & 工具快讯</span>
            </h1>
            <p className="mt-2 text-xs md:text-sm text-slate-500 leading-relaxed">
              为您追踪全球生成式 AI 领域的最新产品升级、行业大模型动态、以及前沿技术发布。绝无广告课程推广，只做最纯粹的 AI 工具情报与客观分析。
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          
          {/* Left Column: News Catalog */}
          <div className="space-y-6">
            
            {/* Filter toolbar */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-slate-400 uppercase mr-2 flex items-center gap-1">
                <Filter className="h-3.5 w-3.5" />
                栏目分类:
              </span>
              <button
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  selectedCategory === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                全部资讯
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                    selectedCategory === cat
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* News List */}
            {filteredNews.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center text-xs text-slate-400">
                当前分类下暂无最新资讯
              </div>
            ) : (
              <div className="space-y-4">
                {filteredNews.map((article) => (
                  <div
                    key={article.id}
                    className="group rounded-xl border border-slate-100 bg-white p-5 md:p-6 shadow-xs transition hover:border-indigo-100 hover:shadow-md"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center rounded bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          {article.category}
                        </span>
                        
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Calendar className="h-3.5 w-3.5" />
                          {article.publishedAt}
                        </div>
                      </div>

                      <Link href="/prototype/news/sample" className="block font-bold text-slate-900 group-hover:text-indigo-600 text-sm md:text-base leading-snug">
                        {article.title}
                      </Link>

                      <p className="text-xs md:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>

                      <div className="border-t border-slate-50 pt-4 flex items-center justify-between">
                        <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Eye className="h-3.5 w-3.5" />
                          {article.viewCount} 阅读量
                        </span>
                        
                        <Link
                          href="/prototype/news/sample"
                          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
                        >
                          阅读正文
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sidebar */}
          <aside className="space-y-6">
            {/* Sidebar Ad Placement */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
              <AdBanner position="资讯页" />
            </div>

            {/* Popular articles mini card */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">热门浏览文章</h3>
              <div className="space-y-4">
                {mockNews.slice(0, 3).map((article, idx) => (
                  <div key={article.id} className="space-y-1">
                    <Link
                      href="/prototype/news/sample"
                      className="block font-semibold text-slate-800 hover:text-indigo-600 text-xs leading-snug"
                    >
                      {article.title}
                    </Link>
                    <span className="text-[10px] text-slate-400 font-medium">{article.viewCount} 次阅读</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

        </div>
      </section>
    </PublicLayout>
  );
}
