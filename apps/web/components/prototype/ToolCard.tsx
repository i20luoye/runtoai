"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ExternalLink, Star } from "lucide-react";
import { Tool } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(tool.favorites);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFavorited) {
      setIsFavorited(false);
      setFavoriteCount(prev => prev - 1);
    } else {
      setIsFavorited(true);
      setFavoriteCount(prev => prev + 1);
    }
  };

  // Price type colors in dark mode
  const priceColors = {
    '免费': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    '开源': 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    '免费增值': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    '收费': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  }[tool.priceType];

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#2A3035] bg-[#1B1F22] shadow-sm transition-all duration-300 hover:bg-[#20262A] hover:border-slate-700">
      <div>
        {/* Browser Mockup Screenshot Area */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#2A3035] bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col justify-between p-2">
          {/* Browser Header Bar */}
          <div className="flex items-center justify-between w-full shrink-0">
            {/* 3 Color dots */}
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 opacity-60"></span>
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-500 opacity-60"></span>
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 opacity-60"></span>
            </div>
            
            {/* Small address tab */}
            <div className="rounded bg-black/30 px-2 py-0.5 text-[8px] text-slate-500 scale-90 tracking-wide font-mono w-[60%] truncate text-center">
              {tool.websiteUrl.replace("https://", "")}
            </div>
            
            <div className="w-6"></div>
          </div>

          {/* Browser Body Mock Content */}
          <div className="flex-1 flex flex-col items-center justify-center text-center p-3 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent opacity-60 pointer-events-none" />
            <span className="font-mono text-[9px] text-[#00F5C8] font-bold uppercase tracking-widest leading-none mb-1 opacity-70">
              {tool.categoryName}
            </span>
            <h4 className="font-extrabold text-[#F5F7FA] text-[13px] tracking-wide leading-tight line-clamp-1">
              {tool.name}
            </h4>
            <p className="text-[9px] text-slate-400 scale-90 leading-tight mt-1 line-clamp-1 max-w-[90%]">
              {tool.tagline}
            </p>
          </div>

          {/* Screenshot Bottom info overlay */}
          <div className="flex justify-between items-center w-full shrink-0 text-[8px] text-slate-500 px-1 font-mono">
            <span>RUNTOAI SCAN</span>
            <span>SECURE LINK</span>
          </div>
        </div>

        {/* Card Body Details */}
        <div className="p-3 space-y-2.5">
          {/* Logo + Name */}
          <div className="flex items-start justify-between gap-2">
            <Link href={`/prototype/tools/${tool.slug}`} className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-slate-800 border border-slate-700 text-slate-200 font-black text-xs font-mono">
                {tool.logoText}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#F5F7FA] group-hover:text-[#00F5C8] transition-colors text-xs md:text-sm truncate leading-tight">
                  {tool.name}
                </h3>
                <span className="text-[9px] text-slate-500 font-semibold uppercase block mt-0.5">{tool.categoryName}</span>
              </div>
            </Link>

            <span className={cn("rounded px-1.5 py-0.2 text-[8px] font-extrabold border shrink-0 leading-normal", priceColors)}>
              {tool.priceType}
            </span>
          </div>

          {/* Description tagline */}
          <p className="text-[11px] text-slate-450 leading-relaxed line-clamp-2 min-h-[32px]">
            {tool.tagline}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {tool.tags.slice(0, 2).map((tag, idx) => (
              <span key={idx} className="rounded bg-black/25 border border-[#2A3035] px-1.5 py-0.2 text-[9px] font-bold text-slate-500">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="border-t border-[#2A3035] px-3 py-2 flex items-center justify-between text-[10px] bg-black/5">
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleFavorite}
            type="button"
            className={cn(
              "flex h-5.5 w-5.5 items-center justify-center rounded-full border border-[#2A3035] text-slate-500 transition hover:bg-rose-950/30 hover:text-rose-400 hover:border-rose-900/50",
              isFavorited && "border-rose-900/50 bg-rose-950/30 text-rose-400"
            )}
          >
            <Heart className={cn("h-3 w-3", isFavorited && "fill-rose-450 text-rose-400")} />
          </button>
          <span className="font-bold text-slate-500 font-mono">
            {favoriteCount}
          </span>
        </div>

        <div className="flex gap-1.5 font-bold">
          <Link
            href={`/prototype/tools/${tool.slug}`}
            className="rounded border border-[#2A3035] bg-[#1B1F22] px-2 py-0.8 text-slate-400 hover:text-white transition hover:bg-[#20262A]"
          >
            评测
          </Link>
          <a
            href={tool.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 rounded bg-[#00F5C8]/10 border border-[#00F5C8]/25 px-2 py-0.8 text-[#00F5C8] hover:bg-[#00F5C8] hover:text-[#0B0F10] transition font-black"
          >
            访问
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
