import React from "react";
import Link from "next/link";
import { Calendar, Eye, FileText, ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { AdBanner } from "@/components/prototype/AdBanner";
import { mockNews, mockTools } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeNewsDetailPage() {
  const article = mockNews.find(n => n.slug === "deepseek-api-price-drop") || mockNews[0];
  
  // Find related tools details
  const relatedTools = mockTools.filter(t => article.relatedTools.includes(t.slug));

  return (
    <PublicLayout>
      {/* Breadcrumbs */}
      <nav className="bg-white border-b border-slate-100 py-3 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-2">
          <Link href="/prototype" className="hover:text-indigo-600 font-medium">首页</Link>
          <span>/</span>
          <Link href="/prototype/news" className="hover:text-indigo-600 font-medium">AI 资讯</Link>
          <span>/</span>
          <span className="text-slate-600 font-semibold">文章详情</span>
        </div>
      </nav>

      {/* Main Grid Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          
          {/* Left Column: Article Body */}
          <div className="space-y-8">
            
            {/* Header info */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  {article.category}
                </span>
                <span className="text-slate-300">•</span>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                  <Calendar className="h-3.5 w-3.5" />
                  {article.publishedAt}
                </div>
                <span className="text-slate-300">•</span>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                  <Eye className="h-3.5 w-3.5" />
                  {article.viewCount} 次阅读
                </div>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl leading-snug">
                {article.title}
              </h1>

              <div className="border-t border-slate-100 pt-4 text-xs md:text-sm text-slate-500 leading-relaxed font-semibold italic bg-slate-50/50 rounded-xl p-4">
                <strong>摘要：</strong> {article.summary}
              </div>
            </div>

            {/* Article Content */}
            <article className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm text-xs md:text-sm leading-relaxed text-slate-650 space-y-6">
              <p>
                近日，国内大模型初创公司 DeepSeek（深度求索）宣布其旗舰大模型 DeepSeek-V3 正式上线并开源。更引人瞩目的是，其 API 服务价格直降至极低水平：输入每百万 Token 仅需 1 元人民币，输出每百万 Token 为 2 元人民币。这一定价约为 OpenAI 旗舰模型 GPT-4o 的百分之一，在业界引发了强烈震荡。
              </p>

              <h3 className="text-base font-bold text-slate-900 border-l-4 border-indigo-600 pl-2.5 mt-6 mb-2">颠覆性的价格意味着什么？</h3>
              
              <ol className="list-decimal pl-5 space-y-2.5">
                <li>
                  <strong>中小创企的福音</strong>：以往开发一款基于大模型的智能客服或代码助手，每月的 API 费用可能高达数万元。DeepSeek 的新定价直接将这一门槛砍到了几百元，让“人人都能接得起 AI，人人都能用得起大模型”成为现实。
                </li>
                <li>
                  <strong>开源生态的胜利</strong>：DeepSeek 将 V3 模型的全部权重以及 R1 思考模型的蒸馏版本全部开源在 GitHub 上，允许企业和学术界自由下载、本地私有化部署。
                </li>
                <li>
                  <strong>推动行业内卷</strong>：面对 DeepSeek 的强力阻击，硅谷巨头面临极大的定价压力。许多国外开发者表示已将自己的辅助开发软件、内容生成系统的后台接口全部平替为 DeepSeek。
                </li>
              </ol>

              <p className="mt-4">
                作为普通用户，可以直接在官方网页版或手机 App 中免费体验这批顶尖国产模型。对于广大程序员和极客而言，通过 Cursor 等工具接入 DeepSeek API，也能以低廉的价格享受到世界级的代码编写支持。
              </p>
            </article>

            {/* Mentioned / Related Tools */}
            {relatedTools.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-l-4 border-indigo-600 pl-3">本文提及的 AI 工具</h3>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedTools.map((tool) => (
                    <div key={tool.id} className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm", tool.logoBg)}>
                          {tool.logoText}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs">{tool.name}</h4>
                          <span className="text-[10px] text-slate-400">{tool.categoryName}</span>
                        </div>
                      </div>
                      <Link
                        href={`/prototype/tools/${tool.slug}`}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        详情
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Sidebar */}
          <aside className="space-y-6">
            
            {/* Sponsor Ad block */}
            <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
              <AdBanner position="资讯页" />
            </div>

            {/* Other related articles */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">相关资讯阅读</h3>
              <div className="space-y-4">
                {mockNews.filter(n => n.id !== article.id).map((item) => (
                  <div key={item.id} className="space-y-1">
                    <Link href="/prototype/news/sample" className="block font-semibold text-slate-800 hover:text-indigo-600 text-xs leading-snug">
                      {item.title}
                    </Link>
                    <span className="text-[10px] text-slate-400 font-medium">{item.publishedAt}</span>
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
