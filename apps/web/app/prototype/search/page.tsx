"use client";

import React, { useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, Compass, RotateCcw, Send, HelpCircle } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { ToolCard } from "@/components/prototype/ToolCard";
import { mockTools, mockCategories, mockTags } from "@/lib/prototype-data";

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  // Perform search in memory
  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return mockTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.categoryName.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [query]);

  // Suggested category matches
  const categorySuggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return mockCategories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }, [query]);

  // Suggested tag matches
  const tagSuggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return mockTags.filter(
      (t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header bar showing query */}
      <div className="border-b border-slate-100 pb-5 mb-6">
        <h1 className="text-xl font-bold text-slate-900 md:text-2xl flex items-center gap-2">
          <Search className="h-5 w-5 text-indigo-500" />
          <span>
            {query.trim() ? `搜索结果: "${query}"` : "请输入检索关键字"}
          </span>
        </h1>
        {query.trim() && (
          <p className="text-xs text-slate-400 mt-1">找到 {results.length} 款相关的 AI 工具</p>
        )}
      </div>

      {/* Suggested Matches: Categories or Tags */}
      {(categorySuggestions.length > 0 || tagSuggestions.length > 0) && (
        <div className="rounded-xl border border-indigo-50 bg-indigo-50/15 p-5 mb-6 space-y-3.5">
          <h3 className="text-xs font-bold text-indigo-800 tracking-wide uppercase">关联分类与标签建议</h3>
          <div className="flex flex-wrap gap-2.5">
            {categorySuggestions.map((cat) => (
              <Link
                key={cat.id}
                href={`/prototype/categories/image`}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs"
              >
                分类: {cat.name}
              </Link>
            ))}
            {tagSuggestions.map((tag) => (
              <Link
                key={tag.id}
                href="/prototype/tags/free"
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-700"
              >
                标签: {tag.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Results grid or Empty State */}
      {results.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white py-16 px-4 text-center max-w-2xl mx-auto space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-400">
            <Search className="h-7 w-7" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">未找到相关 AI 工具</h3>
            <p className="text-xs md:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
              很抱歉，我们目前的工具库库中暂时没有匹配到与 “{query}” 相关的产品。
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 max-w-md mx-auto pt-4 text-xs font-semibold">
            <Link
              href="/prototype/submit"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-3 text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Send className="h-4 w-4" />
              提交新工具
            </Link>
            
            <Link
              href="/prototype/tools"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              浏览全部收录
            </Link>
          </div>

          <div className="border-t border-slate-50 pt-6">
            <span className="block text-[11px] font-bold text-slate-400 uppercase mb-3">或者探索热门分类</span>
            <div className="flex flex-wrap justify-center gap-2">
              {mockCategories.slice(0, 4).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/prototype/categories/image`}
                  className="rounded-lg border border-slate-100 px-3 py-1.5 text-xs text-slate-500 hover:border-indigo-500 hover:text-indigo-600"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PrototypeSearchPage() {
  return (
    <PublicLayout>
      <Suspense fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-slate-500 text-sm">
          正在加载搜索结果...
        </div>
      }>
        <SearchResultsContent />
      </Suspense>
    </PublicLayout>
  );
}
