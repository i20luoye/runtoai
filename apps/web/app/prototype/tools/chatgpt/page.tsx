"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Star, Heart, ExternalLink, HelpCircle, ThumbsUp, ThumbsDown, CheckCircle, ShieldAlert, Award, ArrowUpRight, User } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { RatingStars } from "@/components/prototype/RatingStars";
import { CommentSection } from "@/components/prototype/CommentSection";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockTools } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeToolDetail() {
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

  const relatedTools = mockTools.filter(t => t.id !== tool.id).slice(0, 3);

  return (
    <PublicLayout>
      <div className="bg-[#111315] text-[#F5F7FA] min-h-screen">
        {/* Breadcrumbs - Dark Style */}
        <nav className="bg-[#0B0F10] border-b border-[#2A3035] py-3.5 text-[11px] text-[#9CA3AF] font-bold uppercase">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-1.5">
            <Link href="/prototype" className="hover:text-[#00F5C8] transition-colors">首页</Link>
            <span className="text-[#6B7280]">/</span>
            <Link href="/prototype/tools" className="hover:text-[#00F5C8] transition-colors">AI 工具目录</Link>
            <span className="text-[#6B7280]">/</span>
            <Link href={`/prototype/categories/image`} className="hover:text-[#00F5C8] transition-colors">{tool.categoryName}</Link>
            <span className="text-[#6B7280]">/</span>
            <span className="text-white">{tool.name}</span>
          </div>
        </nav>

        {/* Main Container */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            
            {/* Left Column: Extensive SEO Content */}
            <div className="space-y-6">
              
              {/* Tool Identity Info */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 flex flex-col md:flex-row justify-between gap-6">
                <div className="flex gap-4 items-start">
                  {/* Logo wrapper */}
                  <div className="flex h-16 w-16 md:h-18 md:w-18 shrink-0 items-center justify-center rounded-lg bg-emerald-950/40 text-[#00F5C8] font-black text-xl md:text-2xl border border-emerald-500/20 shadow-inner">
                    {tool.logoText}
                  </div>
                  
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl font-black text-white md:text-2xl leading-none">{tool.name}</h1>
                      <span className="inline-flex items-center gap-0.5 rounded bg-[#00F5C8]/10 border border-[#00F5C8]/25 px-2 py-0.5 text-[9px] font-extrabold text-[#00F5C8]">
                        官方直录
                      </span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] font-bold leading-normal">{tool.tagline}</p>
                    
                    {/* Rating summary */}
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold text-[#6B7280]">
                      <RatingStars initialRating={tool.rating} size="sm" />
                      <span>•</span>
                      <span className="text-[#9CA3AF]">{tool.votes} 次专家评分</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5 text-[#9CA3AF] font-bold">
                        <Heart className="h-3 w-3 text-[#F43F5E] fill-[#F43F5E]/20" />
                        {favoriteCount} 人加入收藏
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2.5 border-t border-[#2A3035] pt-4 md:border-t-0 md:pt-0 shrink-0 w-full md:w-auto">
                  <a
                    href={tool.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#00F5C8] hover:bg-[#10E6B3] px-6 h-10 text-xs font-black text-[#0B0F10] shadow-sm transition w-[48%] md:w-full"
                  >
                    访问官方网站
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  
                  <button
                    onClick={handleFavoriteClick}
                    type="button"
                    className={cn(
                      "inline-flex items-center justify-center gap-1 rounded-lg border px-6 h-10 text-xs font-bold transition w-[48%] md:w-full",
                      isFavorited
                        ? "border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#F43F5E]"
                        : "border-[#2A3035] bg-[#1B1F22] text-[#9CA3AF] hover:bg-[#20262A] hover:text-white"
                    )}
                  >
                    <Heart className={cn("h-3.5 w-3.5", isFavorited && "fill-[#F43F5E] text-[#F43F5E]")} />
                    {isFavorited ? "已加入收藏" : "加入收藏"}
                  </button>
                </div>
              </div>

              {/* Simulated Browser Preview Area */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] overflow-hidden flex flex-col shadow-lg">
                {/* Browser bar */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#2A3035] bg-black/40 text-slate-500 text-[10px] font-mono shrink-0 select-none">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#F43F5E] opacity-75"></span>
                    <span className="h-2 w-2 rounded-full bg-[#F59E0B] opacity-75"></span>
                    <span className="h-2 w-2 rounded-full bg-[#22C55E] opacity-75"></span>
                  </div>
                  <div className="rounded bg-[#111315] border border-[#2A3035] px-4 py-0.5 w-1/2 text-center text-slate-400 select-none truncate">
                    {tool.websiteUrl}
                  </div>
                  <div className="w-10 flex justify-end gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-650 bg-slate-600 rounded-full"></span>
                    <span className="w-1.5 h-1.5 bg-slate-650 bg-slate-600 rounded-full"></span>
                    <span className="w-1.5 h-1.5 bg-slate-650 bg-slate-600 rounded-full"></span>
                  </div>
                </div>
                
                {/* Screenshot mockup visual body */}
                <div className="relative aspect-[16/9] bg-gradient-to-br from-slate-900 via-[#151719] to-black flex items-center justify-center p-6 text-center select-none overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#00F5C8]/10 via-transparent to-transparent opacity-60 pointer-events-none" />
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#2A3035_1px,transparent_1px),linear-gradient(to_bottom,#2A3035_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
                  
                  {/* Glowing ring */}
                  <div className="absolute h-64 w-64 rounded-full border border-[#00F5C8]/10 animate-pulse flex items-center justify-center pointer-events-none">
                    <div className="h-48 w-48 rounded-full border border-[#00F5C8]/5"></div>
                  </div>

                  <div className="relative space-y-4 max-w-lg z-10">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950/60 border-2 border-[#00F5C8]/40 shadow-[0_0_20px_rgba(0,245,200,0.15)] text-[#00F5C8] font-black text-3xl font-mono">
                      {tool.logoText}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-2xl font-black tracking-wider text-white">{tool.name}</h3>
                      <p className="text-xs text-[#00F5C8] font-extrabold tracking-widest uppercase">
                        OpenAI NEXT-GENERATION AI ASSISTANT
                      </p>
                    </div>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-sm mx-auto">
                      {tool.tagline}
                    </p>

                    {/* Simulated interface blocks */}
                    <div className="flex justify-center gap-3 pt-2 text-[10px] font-bold text-slate-400 font-mono">
                      <span className="border border-[#2A3035] bg-black/40 rounded px-2.5 py-1 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00F5C8]"></span>
                        GPT-4o Ready
                      </span>
                      <span className="border border-[#2A3035] bg-black/40 rounded px-2.5 py-1 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00F5C8]"></span>
                        Voice Synthesis
                      </span>
                      <span className="border border-[#2A3035] bg-black/40 rounded px-2.5 py-1 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00F5C8]"></span>
                        Web Browsing
                      </span>
                    </div>
                  </div>
                  
                  {/* Lower HUD status */}
                  <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center text-[9px] font-mono text-slate-500 tracking-wider">
                    <span className="flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-[#00F5C8] animate-ping"></span>
                      STATUS: VERIFIED SECURE
                    </span>
                    <span>PREVIEW GENERATED BY RUNTOAI</span>
                  </div>
                </div>
              </div>

              {/* Description & Overview */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 md:p-8 shadow-sm space-y-4">
                <h2 className="text-sm font-extrabold text-white border-l-2 border-[#00F5C8] pl-2.5 uppercase tracking-wide">产品详细解析报告</h2>
                <p className="text-xs md:text-sm text-[#9CA3AF] leading-relaxed font-medium whitespace-pre-line">
                  {tool.description}
                </p>
              </div>

              {/* Core Features */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 md:p-8 shadow-sm space-y-4">
                <h2 className="text-sm font-extrabold text-white border-l-2 border-[#00F5C8] pl-2.5 uppercase tracking-wide">核心特性要点</h2>
                <ul className="grid gap-3.5 text-xs md:text-sm text-[#9CA3AF] font-medium">
                  {tool.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle className="h-4 w-4 text-[#00F5C8] shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pros and Cons - Clean Printed Cards */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-[#22C55E] flex items-center gap-1.5 border-b border-[#2A3035] pb-2 uppercase tracking-wide">
                    <ThumbsUp className="h-3.5 w-3.5 text-[#22C55E]" />
                    评测优势 (Pros)
                  </h3>
                  <ul className="space-y-2 text-xs text-[#9CA3AF] font-semibold">
                    {tool.pros.map((pro, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#22C55E] font-bold shrink-0">•</span>
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-[#F43F5E] flex items-center gap-1.5 border-b border-[#2A3035] pb-2 uppercase tracking-wide">
                    <ThumbsDown className="h-3.5 w-3.5 text-[#F43F5E]" />
                    评测不足 (Cons)
                  </h3>
                  <ul className="space-y-2 text-xs text-[#9CA3AF] font-semibold">
                    {tool.cons.map((con, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#F43F5E] font-bold shrink-0">•</span>
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Scenarios & Targets */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 shadow-sm grid gap-6 md:grid-cols-2">
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-[#2A3035] pb-2 uppercase tracking-wide">
                    <Award className="h-3.5 w-3.5 text-[#00F5C8]" />
                    编辑推荐场景
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {tool.scenarios.map((sc, idx) => (
                      <span key={idx} className="rounded bg-black/30 border border-[#2A3035] px-2.5 py-1 text-[11px] font-bold text-[#9CA3AF]">
                        {sc}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-[#2A3035] pb-2 uppercase tracking-wide">
                    <User className="h-3.5 w-3.5 text-[#00F5C8]" />
                    适用受众人群
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {tool.audience.map((au, idx) => (
                      <span key={idx} className="rounded bg-black/30 border border-[#2A3035] px-2.5 py-1 text-[11px] font-bold text-[#9CA3AF]">
                        {au}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* FAQ List */}
              {tool.faq.length > 0 && (
                <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 md:p-8 shadow-sm space-y-4">
                  <h2 className="text-sm font-extrabold text-white border-l-2 border-[#00F5C8] pl-2.5 uppercase tracking-wide">产品 FAQ 解答</h2>
                  <div className="space-y-3.5">
                    {tool.faq.map((fq, idx) => (
                      <div key={idx} className="rounded-lg border border-[#2A3035] p-4 space-y-1.5 bg-[#151719]/50">
                        <h4 className="text-xs md:text-sm font-bold text-white flex items-start gap-1.5">
                          <HelpCircle className="h-4 w-4 text-[#00F5C8] shrink-0 mt-0.5" />
                          Q: {fq.q}
                        </h4>
                        <p className="text-xs md:text-sm text-[#9CA3AF] leading-relaxed pl-6 font-semibold">
                          A: {fq.a}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* User Interaction Reviews */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-6 md:p-8 shadow-sm">
                <CommentSection initialComments={tool.comments} />
              </div>

            </div>

            {/* Right Column: Metadata Sidebar & Sponsors */}
            <aside className="space-y-6">
              
              {/* Direct metadata card */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-white border-b border-[#2A3035] pb-2 uppercase tracking-wide">产品资料档案</h3>
                
                <div className="space-y-3 text-xs font-semibold text-[#9CA3AF]">
                  <div className="flex justify-between items-center">
                    <span className="text-[#6B7280]">大类大目</span>
                    <Link href={`/prototype/categories/image`} className="font-bold text-[#00F5C8] hover:underline">
                      {tool.categoryName}
                    </Link>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#6B7280]">价格策略</span>
                    <span className="font-extrabold text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/20 rounded px-1.5 py-0.2 text-[10px]">{tool.priceType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#6B7280]">官方通道</span>
                    <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-white hover:text-[#00F5C8] flex items-center gap-0.5 transition-colors">
                      安全访问官网
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#6B7280]">综合得分</span>
                    <span className="font-bold text-[#F59E0B]">{tool.rating.toFixed(1)} / 5.0</span>
                  </div>
                </div>

                {/* Tags Badge */}
                <div className="border-t border-[#2A3035] pt-3">
                  <span className="block text-[10px] font-bold text-[#6B7280] uppercase mb-2">核心特征索引</span>
                  <div className="flex flex-wrap gap-1">
                    {tool.tags.map((tg, idx) => (
                      <span key={idx} className="rounded border border-[#2A3035] bg-black/30 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        {tg}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar Ad Placement */}
              <div className="rounded-lg overflow-hidden border border-[#2A3035] shadow-xs">
                <AdBanner position="工具详情页" />
              </div>

              {/* Related Tools Recommendation */}
              <div className="rounded-xl border border-[#2A3035] bg-[#1B1F22] p-5 shadow-sm space-y-3.5">
                <h3 className="text-xs font-bold text-white border-b border-[#2A3035] pb-2 uppercase tracking-wide">同类工具对比推荐</h3>
                
                <div className="space-y-3">
                  {relatedTools.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/prototype/tools/${rel.slug}`}
                      className="flex items-center gap-2.5 p-1.5 rounded hover:bg-[#20262A] transition"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-slate-950 text-[#00F5C8] border border-[#2A3035] font-black text-xs font-mono">
                        {rel.logoText}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{rel.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 truncate">{rel.tagline}</p>
                      </div>
                      <span className="text-xs font-bold text-[#F59E0B] shrink-0 font-mono">{rel.rating.toFixed(1)}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Sponsor Cooperation link */}
              <div className="rounded-xl border border-dashed border-[#00F5C8]/30 bg-[#1B1F22] p-5 shadow-sm text-center space-y-3">
                <h4 className="text-xs font-bold text-white">需要增加您的曝光度？</h4>
                <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">
                  RunToAI 可信评测是国内高精度决策用户的聚集区。欢迎购买商务赞助席位。
                </p>
                <Link
                  href="/prototype/business"
                  className="inline-flex w-full items-center justify-center gap-1 rounded bg-[#00F5C8] hover:bg-[#10E6B3] py-2 text-xs font-black text-[#0B0F10] shadow-sm transition"
                >
                  查看广告合作
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

            </aside>
          </div>
        </main>
      </div>
    </PublicLayout>
  );
}
