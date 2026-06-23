"use client";

import React, { useState, useMemo } from "react";
import { Search, RotateCcw, ArrowUpDown, Sparkles, Filter, RefreshCw } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { ToolCard } from "@/components/prototype/ToolCard";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockTools, mockCategories, mockTags } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeToolsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<'featured' | 'popular' | 'new'>('featured');
  const [visibleCount, setVisibleCount] = useState(6);

  // Toggle tag selection
  const handleTagToggle = (tagSlug: string) => {
    if (selectedTags.includes(tagSlug)) {
      setSelectedTags(prev => prev.filter(t => t !== tagSlug));
    } else {
      setSelectedTags(prev => [...prev, tagSlug]);
    }
  };

  // Clear all filters
  const handleReset = () => {
    setSelectedCategory("all");
    setSelectedTags([]);
    setSearchQuery("");
    setSortBy("featured");
    setVisibleCount(6);
  };

  // Filter and sort tools in memory
  const filteredAndSortedTools = useMemo(() => {
    let result = [...mockTools];

    // 1. Category Filter
    if (selectedCategory !== "all") {
      result = result.filter(t => t.categorySlug === selectedCategory);
    }

    // 2. Tags Filter
    if (selectedTags.length > 0) {
      result = result.filter(t => 
        selectedTags.every(requiredTag => t.tags.includes(requiredTag))
      );
    }

    // 3. Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(t => 
        t.name.toLowerCase().includes(q) || 
        t.tagline.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    }

    // 4. Sorting
    if (sortBy === 'featured') {
      result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    } else if (sortBy === 'popular') {
      result.sort((a, b) => b.rating - a.rating || b.votes - a.votes);
    } else if (sortBy === 'new') {
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    }

    return result;
  }, [selectedCategory, selectedTags, searchQuery, sortBy]);

  const displayedTools = filteredAndSortedTools.slice(0, visibleCount);

  return (
    <PublicLayout>
      {/* Category banner & SEO Header */}
      <section className="bg-white border-b border-slate-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              探索全网优秀 AI 工具库
            </h1>
            <p className="mt-2 text-xs md:text-sm text-slate-500 leading-relaxed">
              这里收录了全球最热门且实用的 AI 软件。利用多维度的标签与分类筛选，帮助您快速发掘并匹配最契合开发、绘图、视频和日常问答诉求的智能利器。
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          
          {/* Left Sidebar Filter Section */}
          <aside className="space-y-6">
            {/* Search Input Widget */}
            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">关键字查找</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="输入名称或功能描述..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>

            {/* Category Select Widget */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                <span>工具大类</span>
                {selectedCategory !== "all" && (
                  <button onClick={() => setSelectedCategory("all")} className="text-indigo-600 hover:underline">
                    清除
                  </button>
                )}
              </div>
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
                  全部工具
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 font-semibold">{mockTools.length}</span>
                </button>
                {mockCategories.map((cat) => {
                  const count = mockTools.filter(t => t.categorySlug === cat.slug).length;
                  return (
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
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 font-semibold">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tags Select Widget */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                <span>热门标签</span>
                {selectedTags.length > 0 && (
                  <button onClick={() => setSelectedTags([])} className="text-indigo-600 hover:underline">
                    清除
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mockTags.map((tag) => {
                  const isActive = selectedTags.includes(tag.name);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => handleTagToggle(tag.name)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 text-xs transition",
                        isActive
                          ? "border-indigo-100 bg-indigo-50 text-indigo-700 font-semibold"
                          : "border-slate-100 bg-slate-50/50 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sponsored Ad Sidebar */}
            <div className="rounded-xl overflow-hidden border border-slate-100 shadow-sm">
              <AdBanner position="分类页" />
            </div>
          </aside>

          {/* Right Main Grid */}
          <main className="space-y-6">
            {/* Filter toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <Filter className="h-4 w-4 text-indigo-500" />
                <span>找到 {filteredAndSortedTools.length} 款符合条件的 AI 应用</span>
                {(selectedCategory !== "all" || selectedTags.length > 0 || searchQuery) && (
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:underline ml-2"
                  >
                    <RotateCcw className="h-3 w-3" />
                    重置筛选
                  </button>
                )}
              </div>
              
              {/* Sort selector */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 font-semibold uppercase flex items-center gap-1">
                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  排序:
                </span>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                  <button
                    onClick={() => setSortBy('featured')}
                    className={cn(
                      "rounded-md px-3 py-1 font-semibold transition",
                      sortBy === 'featured' ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    推荐优先
                  </button>
                  <button
                    onClick={() => setSortBy('popular')}
                    className={cn(
                      "rounded-md px-3 py-1 font-semibold transition",
                      sortBy === 'popular' ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    最受好评
                  </button>
                  <button
                    onClick={() => setSortBy('new')}
                    className={cn(
                      "rounded-md px-3 py-1 font-semibold transition",
                      sortBy === 'new' ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    最新上线
                  </button>
                </div>
              </div>
            </div>

            {/* Tools Grid */}
            {displayedTools.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white py-16 px-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                  <RotateCcw className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-950">没有找到匹配的工具</h3>
                <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  暂未找到符合该筛选组合的产品。建议尝试缩减筛选标签，重置分类，或者自主提交新工具。
                </p>
                <button
                  onClick={handleReset}
                  className="mt-6 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  重置所有筛选
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {displayedTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            )}

            {/* Load More Pagination */}
            {filteredAndSortedTools.length > visibleCount && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={() => setVisibleCount(prev => prev + 4)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 shadow-xs transition hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                  加载更多 AI 工具
                </button>
              </div>
            )}
          </main>
        </div>
      </section>
    </PublicLayout>
  );
}
