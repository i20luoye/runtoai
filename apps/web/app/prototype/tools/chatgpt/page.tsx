"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, Heart, ExternalLink, HelpCircle, AlertCircle, ThumbsUp, ThumbsDown, CheckCircle, ShieldAlert, Award, ArrowUpRight, User } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { RatingStars } from "@/components/prototype/RatingStars";
import { CommentSection } from "@/components/prototype/CommentSection";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockTools } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeToolDetail() {
  // Find ChatGPT details
  const tool = mockTools.find((t) => t.slug === "chatgpt") || mockTools[0];
  
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(tool.favorites);

  const handleFavoriteClick = () => {
    if (isFavorited) {
      setIsFavorited(false);
      setFavoriteCount(prev => prev - 1);
    } else {
      setIsFavorited(true);
      setFavoriteCount(prev => prev + 1);
    }
  };

  // Find related tools (same category)
  const relatedTools = mockTools.filter(t => t.id !== tool.id).slice(0, 3);

  return (
    <PublicLayout>
      {/* Breadcrumbs */}
      <nav className="bg-white border-b border-slate-100 py-3 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-2">
          <Link href="/prototype" className="hover:text-indigo-600 font-medium">首页</Link>
          <span>/</span>
          <Link href="/prototype/tools" className="hover:text-indigo-600 font-medium">AI 工具</Link>
          <span>/</span>
          <Link href={`/prototype/categories/image`} className="hover:text-indigo-600 font-medium">{tool.categoryName}</Link>
          <span>/</span>
          <span className="text-slate-600 font-semibold">{tool.name}</span>
        </div>
      </nav>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Detail Grid */}
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          
          {/* Left Column: Extensive SEO Content */}
          <div className="space-y-8">
            
            {/* Tool Identity Info */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between gap-6">
              <div className="flex gap-4 md:gap-5">
                <div className={cn("flex h-16 w-16 md:h-20 md:w-20 shrink-0 items-center justify-center rounded-2xl text-white font-bold text-2xl md:text-3xl shadow-inner", tool.logoBg)}>
                  {tool.logoText}
                </div>
                
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">{tool.name}</h1>
                    <span className="inline-flex rounded-lg bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                      认证官方收录
                    </span>
                  </div>
                  <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-semibold">{tool.tagline}</p>
                  
                  {/* Rating summary */}
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <RatingStars initialRating={tool.rating} size="md" />
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-400 font-medium">{tool.votes} 次评分</span>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-0.5 text-slate-500 font-medium">
                      <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500/20" />
                      {favoriteCount} 人收藏
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons (Mobile-adaptable) */}
              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 border-t border-slate-50 pt-4 md:border-t-0 md:pt-0 shrink-0">
                <a
                  href={tool.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-6 h-11 text-xs md:text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 w-[50%] md:w-full"
                >
                  访问官方网站
                  <ExternalLink className="h-4 w-4" />
                </a>
                
                <button
                  onClick={handleFavoriteClick}
                  type="button"
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-xl border px-6 h-11 text-xs md:text-sm font-semibold transition w-[45%] md:w-full",
                    isFavorited
                      ? "border-red-200 bg-red-50 text-red-600"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <Heart className={cn("h-4 w-4", isFavorited && "fill-red-500 text-red-500")} />
                  {isFavorited ? "已加入收藏" : "加入收藏"}
                </button>
              </div>
            </div>

            {/* Description & Overview */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">产品简析</h2>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {tool.description}
              </p>
            </div>

            {/* Core Features */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">核心功能亮点</h2>
              <ul className="grid gap-3.5 text-xs md:text-sm text-slate-600">
                {tool.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pros and Cons Side-by-Side */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Pros */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-3.5">
                <h3 className="text-sm font-bold text-emerald-700 flex items-center gap-1.5">
                  <ThumbsUp className="h-4 w-4 text-emerald-600" />
                  优点分析
                </h3>
                <ul className="space-y-2 text-xs md:text-sm text-slate-600">
                  {tool.pros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold shrink-0">•</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cons */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-3.5">
                <h3 className="text-sm font-bold text-rose-700 flex items-center gap-1.5">
                  <ThumbsDown className="h-4 w-4 text-rose-600" />
                  缺点局限
                </h3>
                <ul className="space-y-2 text-xs md:text-sm text-slate-600">
                  {tool.cons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-rose-400 font-bold shrink-0">•</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Scenarios & Targets */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-indigo-500" />
                  推荐适用场景
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tool.scenarios.map((sc, idx) => (
                    <span key={idx} className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-1.5 text-xs text-slate-600">
                      {sc}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="h-4 w-4 text-indigo-500" />
                  适合受众人群
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tool.audience.map((au, idx) => (
                    <span key={idx} className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-1.5 text-xs text-slate-600">
                      {au}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* FAQ List */}
            {tool.faq.length > 0 && (
              <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">产品常见 FAQ</h2>
                <div className="space-y-4">
                  {tool.faq.map((fq, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-50 bg-slate-50/20 p-4 space-y-1.5">
                      <h4 className="text-xs md:text-sm font-bold text-slate-900 flex items-start gap-1.5">
                        <HelpCircle className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                        Q: {fq.q}
                      </h4>
                      <p className="text-xs md:text-sm text-slate-600 leading-relaxed pl-5.5">
                        A: {fq.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* User Interaction Reviews */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm">
              <CommentSection initialComments={tool.comments} />
            </div>

          </div>

          {/* Right Column: Metadata Sidebar & Sponsors */}
          <aside className="space-y-6">
            
            {/* Direct metadata card */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">基本特征信息</h3>
              
              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">大类分类</span>
                  <Link href={`/prototype/categories/image`} className="font-semibold text-indigo-600 hover:underline">
                    {tool.categoryName}
                  </Link>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">价格策略</span>
                  <span className="font-bold text-emerald-600">{tool.priceType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">官方网址</span>
                  <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-800 hover:text-indigo-600 flex items-center gap-0.5">
                    访问官网
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">测评得分</span>
                  <span className="font-bold text-amber-500">{tool.rating.toFixed(1)} / 5.0</span>
                </div>
              </div>

              {/* Tags Badge */}
              <div className="border-t border-slate-50 pt-3">
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-2">应用标签</span>
                <div className="flex flex-wrap gap-1.5">
                  {tool.tags.map((tg, idx) => (
                    <span key={idx} className="rounded-md border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {tg}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Ad Placement */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
              <AdBanner position="工具详情页" />
            </div>

            {/* Related Tools Recommendation */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">同类相关推荐</h3>
              
              <div className="space-y-4">
                {relatedTools.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/prototype/tools/${rel.slug}`}
                    className="flex items-center gap-3 p-1 rounded-lg transition hover:bg-slate-50"
                  >
                    <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm", rel.logoBg)}>
                      {rel.logoText}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{rel.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate">{rel.tagline}</p>
                    </div>
                    <span className="text-[11px] font-bold text-amber-500 shrink-0">{rel.rating.toFixed(1)}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Sponsor Cooperation link */}
            <div className="rounded-2xl border border-slate-100 bg-indigo-50/20 p-6 shadow-sm text-center space-y-3">
              <h4 className="text-xs font-bold text-indigo-700">想要提升您的产品曝光？</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                RunToAI 拥有海量精准的高质量 AI 搜索决策用户。欢迎入驻或购买广告赞助位。
              </p>
              <Link
                href="/prototype/business"
                className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                查看广告合作详情
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

          </aside>
        </div>
      </main>
    </PublicLayout>
  );
}
