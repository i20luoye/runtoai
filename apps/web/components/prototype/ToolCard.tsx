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

  // Price type colors
  const priceColors = {
    '免费': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    '免费增值': 'bg-blue-50 text-blue-700 border-blue-100',
    '收费': 'bg-amber-50 text-amber-700 border-amber-100',
    '开源': 'bg-purple-50 text-purple-700 border-purple-100',
  }[tool.priceType];

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-md">
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <Link href={`/prototype/tools/${tool.slug}`} className="flex items-center gap-3">
            <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white font-bold text-lg shadow-inner", tool.logoBg)}>
              {tool.logoText}
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {tool.name}
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-slate-400 font-medium">{tool.categoryName}</span>
                <span className="text-[10px] text-slate-300">•</span>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-500">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {tool.rating.toFixed(1)}
                </div>
              </div>
            </div>
          </Link>
          
          {/* Favorite Button */}
          <button
            onClick={toggleFavorite}
            type="button"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full border border-slate-100 text-slate-400 transition hover:border-red-100 hover:bg-red-50 hover:text-red-500",
              isFavorited && "border-red-100 bg-red-50 text-red-500"
            )}
            title={isFavorited ? "已加入收藏" : "加入收藏"}
          >
            <Heart className={cn("h-4 w-4", isFavorited && "fill-red-500")} />
          </button>
        </div>

        {/* Tagline */}
        <p className="mt-4 text-xs md:text-sm text-slate-500 line-clamp-2 leading-relaxed min-h-[40px]">
          {tool.tagline}
        </p>

        {/* Badges / Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className={cn("rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase", priceColors)}>
            {tool.priceType}
          </span>
          {tool.tags.slice(0, 3).map((tag, idx) => (
            <span key={idx} className="rounded-md border border-slate-100 bg-slate-50/50 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Card Actions */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-50 pt-4 text-xs font-semibold text-slate-600">
        <span className="flex items-center gap-1 text-[11px] text-slate-400">
          <Heart className="h-3 w-3 text-red-400/80 fill-red-400/20" />
          {favoriteCount} 收藏
        </span>
        
        <div className="flex gap-2">
          <Link
            href={`/prototype/tools/${tool.slug}`}
            className="rounded-lg bg-slate-50 px-3 py-1.5 text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            查看详情
          </Link>
          <a
            href={tool.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-600 transition hover:bg-indigo-100"
          >
            访问官网
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
