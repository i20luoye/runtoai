"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { HelpCircle, ArrowRight, Compass, Filter } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { mockGeoScenarios } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeGeoListPage() {
  const [selectedType, setSelectedType] = useState<string>("all");

  const types = ["最佳工具", "替代工具", "工具对比", "使用指南", "FAQ", "场景推荐"];

  const filteredScenarios = useMemo(() => {
    if (selectedType === "all") return mockGeoScenarios;
    return mockGeoScenarios.filter(g => g.type === selectedType);
  }, [selectedType]);

  return (
    <PublicLayout>
      {/* Header */}
      <section className="bg-white border-b border-slate-100 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
              <Compass className="h-3.5 w-3.5" />
              GEO 场景推荐
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              按具体场景查找 AI 应用
            </h1>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-semibold">
              针对具体的职业、工作任务及诉求痛点（如“做短视频”、“论文查重”、“离线编程”），由本站专业评测编辑为您整理的闭环解决方案与对比指南。
            </p>
          </div>
        </div>
      </section>

      {/* Scenarios Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-slate-100 pb-4">
          <span className="text-xs font-bold text-slate-400 uppercase mr-2 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" />
            场景分类:
          </span>
          <button
            onClick={() => setSelectedType("all")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
              selectedType === "all"
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            全部场景
          </button>
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                selectedType === type
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Content list */}
        {filteredScenarios.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center text-xs text-slate-400">
            暂无匹配该分类的场景指南
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredScenarios.map((geo) => (
              <div
                key={geo.id}
                className="group flex flex-col justify-between rounded-xl border border-slate-100 bg-white p-6 shadow-xs transition hover:border-indigo-100 hover:shadow-md"
              >
                <div>
                  <span className="inline-flex items-center rounded bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                    {geo.type}
                  </span>
                  
                  <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mt-3 text-base leading-snug">
                    {geo.title}
                  </h3>
                  
                  <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                    {geo.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-50 pt-4 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">含 {geo.recommendedTools.length} 款推荐工具</span>
                  <Link
                    href={`/prototype/geo/best-ai-video-tools`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
                  >
                    查看详情报告
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
