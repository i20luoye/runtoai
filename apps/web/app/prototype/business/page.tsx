"use client";

import React, { useState } from "react";
import { Briefcase, Send, CheckCircle2, AlertCircle, Sparkles, Megaphone, Target, ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";

export default function PrototypeBusinessPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [type, setType] = useState("首页顶部 Banner 广告位");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      {/* Header */}
      <section className="bg-white border-b border-slate-100 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
              <Briefcase className="h-3.5 w-3.5" />
              商务合作与流量变现
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              探索 RunToAI 商业推广方案
            </h1>
            <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-semibold">
              作为高精准度的中文 AI 工具决策导航站，我们的受众涵盖大量高黏性的独立开发者、设计师、营销运营专家及中小企业决策者。通过多元化的广告赞助与黄金推广位，助力您的 AI 软件快速触达目标买家。
            </p>
          </div>
        </div>
      </section>

      {/* Main content grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          
          {/* Left Column: Ads Options Description */}
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-950 border-l-4 border-indigo-600 pl-3">支持的商业资源位</h2>
            
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-3.5 shadow-xs">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Megaphone className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">首页顶部黄金 Banner</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  展示于首页最上方及公共前台顶端，全站流量的第一落脚点，最适合重磅产品首发、品牌宣发与大促活动。
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-3.5 shadow-xs">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">分类/标签页定向推荐</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  在“AI 绘画”、“AI 编程”等特定栏目的工具过滤页中横置展示，定向狙击寻找特定功能的高意向潜在用户。
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-3.5 shadow-xs">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">GEO 场景报告深度提及</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  融入专业的“行业对比”与“选型指南”，在对比表格及推荐理由中以可信测评的形式合理植入，形成极高转化率。
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-3.5 shadow-xs">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Briefcase className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">详情页右侧边栏赞助</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  展示在 ChatGPT、Midjourney 等大流量核心工具的详情页侧边栏，通过竞品替代或官方渠道推荐实现快速拦截。
                </p>
              </div>
            </div>

            {/* Standard terms */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 space-y-3 text-xs leading-relaxed text-slate-555">
              <h4 className="font-bold text-slate-900 flex items-center gap-1">
                <AlertCircle className="h-4 w-4 text-indigo-600" />
                商务入驻守则
              </h4>
              <p>
                我们秉承“客观可信、体验优先”的原则。所有付费赞助推广内容均须标注“赞助”或“推广”标签；若推广产品出现跑路、挂马、虚假欺诈等情况，我们有权无条件提前下线广告并不予退款。
              </p>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <aside>
            {submitted ? (
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/20 p-6 text-center space-y-5 animate-fadeIn">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-900">意向表单已送达！</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    合作经理将在 12 小时内给您发送广告报价单（PDF 格式）或添加您的联系方式。
                  </p>
                </div>
                <button
                  onClick={() => setSubmitted(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  重新填写表单
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-950 border-b border-slate-50 pb-3">联系商务经理</h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">您的姓名 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="李先生"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">工作邮箱 <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    required
                    placeholder="partner@yourcompany.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">企业/产品名称 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：云极智能"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">意向合作资源</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="首页顶部 Banner 广告位">首页顶部 Banner 广告位</option>
                    <option value="分类/标签页定向赞助">分类/标签页定向赞助</option>
                    <option value="GEO 场景报告品牌植入">GEO 场景报告品牌植入</option>
                    <option value="详情页侧边栏推荐位">详情页侧边栏推荐位</option>
                    <option value="深度测评与内容专访">深度测评与内容专访</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">合作留言/核心诉求</label>
                  <textarea
                    rows={3}
                    placeholder="简述您的投放档期、预算范围及推广期望..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700"
                >
                  发送合作意向
                  <Send className="h-3.5 w-3.5" />
                </button>

                <div className="text-[10px] text-slate-400 text-center border-t border-slate-50 pt-3">
                  或者直接联系官方邮箱：<strong>partner@runtoai.cn</strong>
                </div>
              </form>
            )}
          </aside>

        </div>
      </section>
    </PublicLayout>
  );
}
