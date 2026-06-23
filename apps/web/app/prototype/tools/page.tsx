"use client";

import React, { useState, useMemo } from "react";
import { Search, RotateCcw, ArrowUpDown, Filter, RefreshCw, ExternalLink } from "lucide-react";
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
  const [visibleCount, setVisibleCount] = useState(8);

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
    setVisibleCount(8);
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
      <div className="bg-[#111315] text-[#F5F7FA] min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* SEO Header & Announcement */}
        <div className="border-b border-[#2A3035] pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-lg md:text-xl font-black text-white">AI 工具应用数据库</h1>
            <p className="text-xs text-slate-500 mt-1 font-semibold">
              通过大分类与产品定价模型快速筛选，过滤死链与浮夸概念，直达真实官方入口。
            </p>
          </div>
          
          {/* Topbar Search */}
          <div className="relative w-full md:w-64 shrink-0">
            <input
              type="text"
              placeholder="搜索数据库关键字..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 rounded bg-[#1B1F22] border border-[#2A3035] pl-8 pr-3 text-xs font-semibold text-[#F5F7FA] placeholder-slate-500 focus:outline-none"
            />
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
          </div>
        </div>

        {/* Horizontal Filters Section - Clean & Print Style */}
        <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-4.5 space-y-3.5 text-xs">
          {/* Categories Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mr-2 shrink-0">类别目录:</span>
            <button
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded px-2.5 py-1 text-[11px] font-bold transition",
                selectedCategory === "all"
                  ? "bg-[#00F5C8] text-[#0B0F10]"
                  : "border border-[#2A3035] bg-[#111315] text-slate-400 hover:text-white"
              )}
            >
              全部
            </button>
            {mockCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "rounded px-2.5 py-1 text-[11px] font-bold transition",
                  selectedCategory === cat.slug
                    ? "bg-[#00F5C8] text-[#0B0F10]"
                    : "border border-[#2A3035] bg-[#111315] text-slate-400 hover:text-white"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Tags Row */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#2A3035]/40 pt-3">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mr-2 shrink-0">特征检索:</span>
            {mockTags.map((tag) => {
              const isActive = selectedTags.includes(tag.name);
              return (
                <button
                  key={tag.id}
                  onClick={() => handleTagToggle(tag.name)}
                  className={cn(
                    "rounded px-2 py-0.8 text-[11px] font-semibold border transition",
                    isActive
                      ? "border-[#00F5C8] bg-[#00F5C8]/10 text-[#00F5C8]"
                      : "border-[#2A3035] bg-[#111315] text-slate-500 hover:text-white"
                  )}
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toolbar & Sort Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs border-b border-[#2A3035] pb-3">
          <div className="flex items-center gap-2 font-bold text-slate-450">
            <Filter className="h-3.5 w-3.5" />
            <span>匹配到 {filteredAndSortedTools.length} 款 AI 应用产品记录</span>
            {(selectedCategory !== "all" || selectedTags.length > 0 || searchQuery) && (
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-0.5 text-[#00F5C8] hover:underline font-bold"
              >
                <RotateCcw className="h-3 w-3" />
                重置
              </button>
            )}
          </div>

          {/* Sort Selector pills */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
              排序:
            </span>
            <div className="inline-flex rounded bg-[#1B1F22] border border-[#2A3035] p-0.5">
              <button
                onClick={() => setSortBy('featured')}
                className={cn(
                  "rounded px-2 py-0.5 text-[11px] font-bold transition",
                  sortBy === 'featured' ? "bg-slate-800 text-[#00F5C8]" : "text-slate-500 hover:text-[#9CA3AF]"
                )}
              >
                推荐
              </button>
              <button
                onClick={() => setSortBy('popular')}
                className={cn(
                  "rounded px-2 py-0.5 text-[11px] font-bold transition",
                  sortBy === 'popular' ? "bg-slate-800 text-[#00F5C8]" : "text-slate-500 hover:text-[#9CA3AF]"
                )}
              >
                评分
              </button>
              <button
                onClick={() => setSortBy('new')}
                className={cn(
                  "rounded px-2 py-0.5 text-[11px] font-bold transition",
                  sortBy === 'new' ? "bg-slate-800 text-[#00F5C8]" : "text-slate-500 hover:text-[#9CA3AF]"
                )}
              >
                最新
              </button>
            </div>
          </div>
        </div>

        {/* Ad Banner placement */}
        <AdBanner position="分类页" />

        {/* Tools Database Grid */}
        {displayedTools.length === 0 ? (
          <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] py-16 text-center space-y-4 max-w-md mx-auto">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#111315] border border-[#2A3035] text-slate-500">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-white text-xs">无符合条件的记录</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
                我们暂时没有收录匹配此组检索选项的产品。请尝试放宽价格或标签设置。
              </p>
            </div>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded bg-[#00F5C8] px-4 py-2 text-xs font-black text-[#0B0F10] shadow-sm transition hover:bg-[#10E6B3]"
            >
              清除检索条件
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            
            {/* Inject an inline Sponsor ad card directly inside the grid flow */}
            {selectedCategory === 'all' && (
              <div className="rounded-lg border border-dashed border-[#F59E0B]/30 bg-[#1B1F22] p-4 flex flex-col justify-between min-h-[220px]">
                <div className="space-y-2">
                  <span className="rounded bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.2 text-[8px] font-bold text-amber-500 uppercase">
                    SPONSOR 赞助位广告
                  </span>
                  <h4 className="font-extrabold text-white text-xs">阿里云强劲 GPU 算力主机租用</h4>
                  <p className="text-[11.5px] text-slate-500 leading-relaxed font-semibold">
                    专门适配大模型微调及部署，稳定可靠，首月特惠低至原价两折。
                  </p>
                </div>
                <a
                  href="https://aliyun.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center rounded bg-slate-900 border border-[#2A3035] py-2 text-[11px] font-bold text-slate-350 hover:text-white transition"
                >
                  去阿里云查看官网
                </a>
              </div>
            )}

            {displayedTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}

        {/* Load More Button */}
        {filteredAndSortedTools.length > visibleCount && (
          <div className="flex justify-center pt-4">
            <button
              onClick={() => setVisibleCount(prev => prev + 4)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2A3035] bg-[#1B1F22] px-5 py-2.5 text-xs font-bold text-slate-400 hover:text-white transition hover:bg-[#20262A]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-slate-500 animate-spin" style={{ animationDuration: '4s' }} />
              查看更多数据库记录
            </button>
          </div>
        )}

      </div>
    </PublicLayout>
  );
}
