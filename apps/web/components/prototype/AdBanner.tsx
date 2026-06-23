import React from "react";
import Link from "next/link";
import { Megaphone, ExternalLink } from "lucide-react";
import { mockAds } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

interface AdBannerProps {
  position: '首页顶部' | '首页工具区' | '工具详情页' | '分类页' | '资讯页' | '侧边推荐位';
  className?: string;
}

export function AdBanner({ position, className }: AdBannerProps) {
  // Find active ads for the position
  const adsForPosition = mockAds.filter(ad => ad.position === position && ad.isActive);
  
  if (adsForPosition.length === 0) return null;
  
  // Display the first one matching
  const ad = adsForPosition[0];

  const isExternal = ad.link.startsWith("http");

  return (
    <div
      className={cn(
        "relative flex flex-col md:flex-row items-center gap-3 overflow-hidden rounded-xl border border-amber-100 bg-amber-50/50 px-4 py-3 text-xs md:text-sm text-amber-800 shadow-sm transition hover:bg-amber-50",
        className
      )}
    >
      <div className="flex items-center gap-2 font-medium shrink-0">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-700 animate-pulse">
          <Megaphone className="h-3 w-3" />
        </span>
        <span className="rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-800">
          赞助
        </span>
      </div>
      
      <div className="flex-1 text-center md:text-left leading-relaxed">
        {ad.image}
      </div>

      <div className="shrink-0">
        {isExternal ? (
          <a
            href={ad.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-700 focus:outline-none"
          >
            立即访问
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <Link
            href={ad.link}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-700 focus:outline-none"
          >
            了解合作
          </Link>
        )}
      </div>
    </div>
  );
}
