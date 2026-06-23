import React from "react";
import Link from "next/link";
import { Sparkles, HelpCircle, ArrowRight, ArrowUpRight, Flame, Heart } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { ToolCard } from "@/components/prototype/ToolCard";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockTools, mockCategories, mockGeoScenarios } from "@/lib/prototype-data";

export default function PrototypeCategoryPage() {
  const category = mockCategories.find(c => c.slug === "image") || mockCategories[1];
  
  // Filter tools in this category
  const categoryTools = mockTools.filter(t => t.categorySlug === category.slug);

  // Relevant geo guides
  const relatedGeos = mockGeoScenarios.filter(g => g.slug.includes("video") || g.slug.includes("drawing") || g.slug.includes("image"));

  return (
    <PublicLayout>
      {/* Category Header with SEO Block */}
      <section className="bg-white border-b border-slate-100 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
              热门大类导航
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              {category.name}
            </h1>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-semibold">
              {category.description}
            </p>
            
            {/* SEO Text Block */}
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-xs text-slate-500 leading-relaxed whitespace-pre-line">
              {category.seoText}
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          
          {/* Left Column: Category Tool List */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                本类收录应用 ({categoryTools.length})
              </h2>
            </div>

            {categoryTools.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white py-16 px-4 text-center">
                <p className="text-xs text-slate-400">本类暂无收录数据</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {categoryTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sidebar recommendations & Related Geos */}
          <aside className="space-y-6">
            {/* Category Ads placement */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
              <AdBanner position="分类页" />
            </div>

            {/* Related GEO guides */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-indigo-500" />
                相关场景推荐
              </h3>
              
              <div className="space-y-4">
                {relatedGeos.map((geo) => (
                  <div key={geo.id} className="space-y-1.5">
                    <span className="inline-flex rounded bg-indigo-50 px-1.5 py-0.5 text-[9px] font-bold text-indigo-600">
                      {geo.type}
                    </span>
                    <Link href={`/prototype/geo/${geo.slug}`} className="block font-semibold text-slate-800 hover:text-indigo-600 text-xs leading-snug">
                      {geo.title}
                    </Link>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{geo.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Categories sidebar list */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">其他热门分类</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {mockCategories.slice(0, 6).map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/prototype/categories/image`}
                    className="rounded-lg border border-slate-100 p-2 text-center text-slate-600 hover:border-indigo-500 hover:text-indigo-600 transition"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </aside>

        </div>
      </section>
    </PublicLayout>
  );
}
