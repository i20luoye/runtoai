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
  const adsForPosition = mockAds.filter(ad => ad.position === position && ad.isActive);
  
  if (adsForPosition.length === 0) return null;
  
  const ad = adsForPosition[0];
  const isExternal = ad.link.startsWith("http");

  return (
    <div
      className={cn(
        "relative flex flex-col sm:flex-row items-center gap-3 overflow-hidden rounded-lg border border-[#2A3035] bg-[#1B1F22] px-4 py-3 text-xs md:text-sm text-[#F5F7FA] shadow-sm transition duration-200 hover:bg-[#20262A]",
        className
      )}
    >
      <div className="flex items-center gap-2 font-bold shrink-0">
        <span className="rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-amber-500 uppercase">
          赞助广告
        </span>
      </div>
      
      <div className="flex-1 text-center sm:text-left leading-relaxed text-xs font-semibold text-[#9CA3AF]">
        {ad.image}
      </div>

      <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
        {isExternal ? (
          <a
            href={ad.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1 rounded bg-[#00F5C8] hover:bg-[#10E6B3] px-3.5 py-1.5 text-xs font-black text-[#0B0F10] shadow-sm transition"
          >
            立即访问
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <Link
            href={ad.link}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1 rounded bg-[#00F5C8] hover:bg-[#10E6B3] px-3.5 py-1.5 text-xs font-black text-[#0B0F10] shadow-sm transition"
          >
            了解合作
          </Link>
        )}
      </div>
    </div>
  );
}
