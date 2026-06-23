"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Star, Heart, ArrowUpRight, BarChart3, Clock, Sparkles } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { mockTools, mockCategories } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeRankingsPage() {
  const [activeTab, setActiveTab] = useState<'rating' | 'favorite' | 'new'>('rating');
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const rankedTools = useMemo(() => {
    let result = [...mockTools];
    
    // Filter by category
    if (selectedCategory !== "all") {
      result = result.filter(t => t.categorySlug === selectedCategory);
    }

    // Sort accordingly
    if (activeTab === 'rating') {
      result.sort((a, b) => b.rating - a.rating || b.votes - a.votes);
    } else if (activeTab === 'favorite') {
      result.sort((a, b) => b.favorites - a.favorites);
    } else if (activeTab === 'new') {
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.rating - a.rating);
    }

    return result;
  }, [activeTab, selectedCategory]);

  return (
    <PublicLayout>
      {/* Page Header */}
      <section className="bg-white border-b border-slate-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-indigo-500" />
              <span>AI 工具权威排行榜</span>
            </h1>
            <p className="mt-2 text-xs md:text-sm text-slate-500 leading-relaxed">
              基于全网用户真实点击、点赞收藏数、以及专业测评评分综合计算生成的权威榜单。支持分类筛选，助您发掘当下人气最高的明星级 AI 应用。
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          
          {/* Category filter sidebar */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase">榜单分类筛选</h3>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition",
                    selectedCategory === "all"
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  全部大类
                </button>
                {mockCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition",
                      selectedCategory === cat.slug
                        ? "bg-indigo-50 text-indigo-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Ranking list container */}
          <main className="space-y-6">
            
            {/* Tab Swticher */}
            <div className="flex border-b border-slate-200">
              <button
                onClick={() => setActiveTab('rating')}
                className={cn(
                  "border-b-2 py-4 px-6 text-sm font-semibold transition focus:outline-none",
                  activeTab === 'rating'
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                评分最高榜
              </button>
              <button
                onClick={() => setActiveTab('favorite')}
                className={cn(
                  "border-b-2 py-4 px-6 text-sm font-semibold transition focus:outline-none",
                  activeTab === 'favorite'
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                最多收藏榜
              </button>
              <button
                onClick={() => setActiveTab('new')}
                className={cn(
                  "border-b-2 py-4 px-6 text-sm font-semibold transition focus:outline-none",
                  activeTab === 'new'
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                最新收录榜
              </button>
            </div>

            {/* Ranked List Items */}
            <div className="space-y-3">
              {rankedTools.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center text-xs text-slate-400">
                  当前大分类下暂无工具参与排行
                </div>
              ) : (
                rankedTools.map((tool, idx) => {
                  const rank = idx + 1;
                  return (
                    <div
                      key={tool.id}
                      className="group flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition hover:border-indigo-100 hover:shadow-md"
                    >
                      {/* Left Block: Rank + Logo + Title */}
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <span className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold shadow-sm",
                          rank === 1
                            ? "bg-amber-400 text-white"
                            : rank === 2
                            ? "bg-slate-300 text-slate-700"
                            : rank === 3
                            ? "bg-amber-600 text-white"
                            : "bg-slate-50 text-slate-400"
                        )}>
                          {rank}
                        </span>

                        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white font-bold text-base shadow-inner", tool.logoBg)}>
                          {tool.logoText}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {tool.name}
                            </h3>
                            <span className="rounded bg-slate-50 border border-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                              {tool.categoryName}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400 truncate max-w-xs md:max-w-md leading-relaxed">
                            {tool.tagline}
                          </p>
                        </div>
                      </div>

                      {/* Right Block: Stats and CTAs */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t border-slate-50 pt-3 sm:border-t-0 sm:pt-0">
                        {/* Rating or Favorite details */}
                        <div className="flex gap-4 text-xs font-semibold">
                          {activeTab === 'rating' ? (
                            <div className="flex flex-col text-right">
                              <span className="text-amber-500 flex items-center gap-1 font-extrabold">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {tool.rating.toFixed(1)}分
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium mt-0.5">{tool.votes} 次评分</span>
                            </div>
                          ) : activeTab === 'favorite' ? (
                            <div className="flex flex-col text-right">
                              <span className="text-red-500 flex items-center gap-1 font-extrabold">
                                <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" />
                                {tool.favorites} 收藏
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium mt-0.5">加入收藏夹</span>
                            </div>
                          ) : (
                            <div className="flex flex-col text-right">
                              <span className="text-indigo-600 flex items-center gap-1 font-extrabold">
                                <Clock className="h-3.5 w-3.5" />
                                新收录
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium mt-0.5">近期审核通过</span>
                            </div>
                          )}
                        </div>

                        {/* CTA button */}
                        <Link
                          href={`/prototype/tools/${tool.slug}`}
                          className="inline-flex items-center gap-0.5 rounded-lg bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          查看详情
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </main>

        </div>
      </section>
    </PublicLayout>
  );
}
