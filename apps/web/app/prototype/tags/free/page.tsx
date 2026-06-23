import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Tag, Heart } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { ToolCard } from "@/components/prototype/ToolCard";
import { mockTools, mockTags, mockCategories } from "@/lib/prototype-data";

export default function PrototypeTagPage() {
  const tag = mockTags.find(t => t.slug === "free") || mockTags[0];
  
  // Filter tools containing this tag
  const tagTools = mockTools.filter(t => t.tags.includes(tag.name) || t.priceType === '免费');

  return (
    <PublicLayout>
      {/* Tag Header */}
      <section className="bg-white border-b border-slate-100 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
              <Tag className="h-3 w-3" />
              标签归档
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              标签：{tag.name}
            </h1>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-semibold">
              {tag.description}
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          
          {/* Left Column: Tagged Tools List */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                本标签下收录应用 ({tagTools.length})
              </h2>
            </div>

            {tagTools.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white py-16 px-4 text-center">
                <p className="text-xs text-slate-400">暂无包含该标签的应用</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {tagTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Other tags & categories list */}
          <aside className="space-y-6">
            {/* Other Tags Widget */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">其他推荐标签</h3>
              <div className="flex flex-wrap gap-2">
                {mockTags.filter(t => t.slug !== tag.slug).map((tg) => (
                  <Link
                    key={tg.id}
                    href="/prototype/tags/free"
                    className="rounded-lg border border-slate-100 bg-slate-50/50 px-2.5 py-1 text-xs text-slate-600 hover:border-indigo-500 hover:text-indigo-600 transition"
                  >
                    {tg.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Hot Categories Widget */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">热门大类</h3>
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
