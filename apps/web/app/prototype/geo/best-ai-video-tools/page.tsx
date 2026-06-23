import React from "react";
import Link from "next/link";
import { Compass, HelpCircle, ArrowRight, ExternalLink, ShieldCheck, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockGeoScenarios, mockTools } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeGeoDetailPage() {
  const scenario = mockGeoScenarios.find(g => g.slug === "best-ai-video-tools") || mockGeoScenarios[0];
  
  // Map recommended tools slugs to full tool details
  const toolsList = mockTools.filter(t => scenario.recommendedTools.includes(t.slug));

  return (
    <PublicLayout>
      {/* Breadcrumbs */}
      <nav className="bg-white border-b border-slate-100 py-3 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-2">
          <Link href="/prototype" className="hover:text-indigo-600 font-medium">首页</Link>
          <span>/</span>
          <Link href="/prototype/geo" className="hover:text-indigo-600 font-medium">GEO 场景推荐</Link>
          <span>/</span>
          <span className="text-slate-600 font-semibold">场景详情</span>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          
          {/* Left Column: Extensive Report */}
          <div className="space-y-8">
            
            {/* Title / Summary */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
              <span className="inline-flex items-center gap-1 rounded bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                场景深度剖析：{scenario.type}
              </span>
              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl leading-snug">
                {scenario.title}
              </h1>
              <p className="text-xs md:text-sm text-slate-500 leading-relaxed bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                <strong>核心结论摘要：</strong> {scenario.summary}
              </p>
            </div>

            {/* Structured Content (rendered markdown) */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm prose prose-slate max-w-none text-xs md:text-sm leading-relaxed text-slate-600 space-y-6">
              <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">短视频创作全流程 AI 提效指南</h2>
              
              <p>
                要通过 AI 高效产出短视频，我们可以把制作流程拆解为四个主要阶段。每个阶段都有最擅长的 AI 工具协助：
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 p-4 bg-slate-50/20">
                  <h4 className="font-bold text-slate-900 text-xs md:text-sm">1. 文案与脚本阶段</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">利用大模型脑暴创意、编写爆款文案和口播稿。</p>
                </div>
                <div className="rounded-xl border border-slate-100 p-4 bg-slate-50/20">
                  <h4 className="font-bold text-slate-900 text-xs md:text-sm">2. 音频与配音阶段</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">通过拟真度极高的 AI 克隆人声，或者将脚本一键转为语音。</p>
                </div>
                <div className="rounded-xl border border-slate-100 p-4 bg-slate-50/20">
                  <h4 className="font-bold text-slate-900 text-xs md:text-sm">3. 视频画面生成</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">将文字提示词生成原画背景，或将静态图生成 4~10s 的连贯视频。</p>
                </div>
                <div className="rounded-xl border border-slate-100 p-4 bg-slate-50/20">
                  <h4 className="font-bold text-slate-900 text-xs md:text-sm">4. 包装与一键剪辑</h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">智能双语字幕、自动剪切气口及成品导出。</p>
                </div>
              </div>
            </div>

            {/* Recommended Tools Details */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3 mb-4">核心工具匹配及推荐理由</h2>
              
              <div className="space-y-4">
                {toolsList.map((tool) => (
                  <div key={tool.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white font-bold text-base shadow-inner", tool.logoBg)}>
                        {tool.logoText}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{tool.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{tool.tagline}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-between border-t border-slate-50 pt-3 md:border-t-0 md:pt-0">
                      <span className="text-xs text-slate-500 font-medium">评分: {tool.rating.toFixed(1)}分</span>
                      <Link
                        href={`/prototype/tools/${tool.slug}`}
                        className="rounded-lg bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        评测详情
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Comparisons Table */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4 overflow-hidden">
              <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">全方位核心特性对比</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs md:text-sm text-slate-500 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-bold tracking-wider text-slate-400 uppercase bg-slate-50/50">
                      <th className="py-3 px-4">工具名称</th>
                      <th className="py-3 px-4">出图/渲染速度</th>
                      <th className="py-3 px-4">价格策略</th>
                      <th className="py-3 px-4">主要特性与局限</th>
                      <th className="py-3 px-4 text-right">综合推荐指数</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {scenario.comparisons.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-bold text-slate-850">{item.name}</td>
                        <td className="py-3.5 px-4 text-slate-650">{item.speed}</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-600">{item.price}</td>
                        <td className="py-3.5 px-4 text-slate-400">{item.accuracy}</td>
                        <td className="py-3.5 px-4 text-right font-extrabold text-amber-500">{item.score.toFixed(1)}分</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Scenario FAQ */}
            {scenario.faq.length > 0 && (
              <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
                <h2 className="text-lg font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">相关疑难解答</h2>
                <div className="space-y-4">
                  {scenario.faq.map((fq, idx) => (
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

          </div>

          {/* Right Column: Sidebar */}
          <aside className="space-y-6">
            
            {/* Direct Ad slot */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
              <AdBanner position="工具详情页" />
            </div>

            {/* Related Scenarios */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">其他场景专题</h3>
              <div className="space-y-4">
                {mockGeoScenarios.filter(g => g.id !== scenario.id).map((geo) => (
                  <div key={geo.id} className="space-y-1">
                    <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">
                      {geo.type}
                    </span>
                    <Link
                      href="/prototype/geo/best-ai-video-tools"
                      className="block font-semibold text-slate-800 hover:text-indigo-600 text-xs leading-snug"
                    >
                      {geo.title}
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </aside>

        </div>
      </main>
    </PublicLayout>
  );
}
