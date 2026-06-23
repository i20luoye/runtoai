"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2, ChevronRight, Info, AlertCircle, FileText } from "lucide-react";
import { PublicLayout } from "@/components/prototype/PublicLayout";
import { mockCategories, mockTags } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";


export default function PrototypeSubmitPage() {
  const [submitted, setSubmitted] = useState(false);
  const [toolName, setToolName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [priceType, setPriceType] = useState("免费增值");
  const [logoUrl, setLogoUrl] = useState("");
  const [submitterName, setSubmitterName] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [notes, setNotes] = useState("");

  const handleTagToggle = (tagName: string) => {
    if (selectedTags.includes(tagName)) {
      setSelectedTags(prev => prev.filter(t => t !== tagName));
    } else {
      setSelectedTags(prev => [...prev, tagName]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API submission delay
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <section className="bg-white border-b border-slate-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl flex items-center gap-2">
            <Send className="h-6 w-6 text-indigo-500 animate-pulse" />
            <span>提交 AI 工具收录</span>
          </h1>
          <p className="mt-2 text-xs md:text-sm text-slate-500 leading-relaxed max-w-3xl font-semibold">
            发现或开发了实用的 AI 软件？请向我们推荐！编辑团队将在 24 小时内进行评估检测，审核通过后将在首页、对应分类及场景页进行展示引流。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {submitted ? (
          /* Submission Success State */
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/20 p-6 md:p-8 text-center space-y-6 shadow-sm animate-fadeIn">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10 animate-bounce" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 md:text-xl">提交成功，审核处理中！</h2>
              <p className="text-xs md:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                感谢您的投递。您的 AI 工具产品信息已安全录入至我们的待审核数据库中。
              </p>
            </div>

            {/* Audit policy card */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 text-left text-xs md:text-sm text-slate-600 space-y-3.5 shadow-inner">
              <h3 className="font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-50 pb-2">
                <Info className="h-4 w-4 text-indigo-500" />
                收录审核规则说明
              </h3>
              <ul className="space-y-2 text-slate-500 list-disc pl-4 text-xs leading-relaxed">
                <li><strong>链接有效度检测</strong>：提交的官网网址必须在公网能正常解析，且不含恶意广告或钓鱼脚本。</li>
                <li><strong>内容原创与品质</strong>：产品已具备完整的可用功能，而非空壳模板页；若拥有中文支持，我们将优先审核。</li>
                <li><strong>结果反馈</strong>：审核结果将直接发送至您留下的邮箱（{submitterEmail}）。通过后，您将获得专有维护权，支持后续自主更新描述及发布动态。</li>
              </ul>
            </div>

            <div className="flex gap-4 justify-center pt-4">
              <button
                onClick={() => setSubmitted(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              >
                再次提交产品
              </button>
              
              <Link
                href="/prototype"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
              >
                返回首页
              </Link>
            </div>
          </div>
        ) : (
          /* Submission Form */
          <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm space-y-6">
            
            {/* Warning Callout */}
            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 text-xs text-amber-800 flex gap-2.5">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>免责提醒：</strong> 请勿重复提交同一工具链接。对于死链、广告引流站或擦边违规产品，我们的审核后台将自动过滤。
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-950 border-b border-slate-50 pb-3">1. 工具基本信息</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">工具名称 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="例如：RunToAI"
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">官网 URL <span className="text-red-500">*</span></label>
                <input
                  type="url"
                  required
                  placeholder="https://runtoai.cn"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">一句话卖点/特色描述 <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                placeholder="例如：最专业的中文 AI 工具检索发现与场景推荐导航（不超过 50 字）"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">详细描述/核心功能特色介绍</label>
              <textarea
                rows={4}
                placeholder="请详细描述该工具支持的具体功能、使用限制及应用场景，有利于 SEO 页面爬取。"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
              ></textarea>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">主分类选择 <span className="text-red-500">*</span></label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">-- 请选择所属分类 --</option>
                  {mockCategories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">价格策略类型 <span className="text-red-500">*</span></label>
                <select
                  required
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                >
                  <option value="免费">免费</option>
                  <option value="免费增值">免费增值</option>
                  <option value="收费">收费</option>
                  <option value="开源">开源</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">Logo 图标链接 (或提供首字母)</label>
              <input
                type="text"
                placeholder="例如：https://runtoai.cn/logo.png"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Tags checkboxes */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">匹配特征标签（可选，支持多选）</label>
              <div className="flex flex-wrap gap-2">
                {mockTags.map((tag) => {
                  const isChecked = selectedTags.includes(tag.name);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => handleTagToggle(tag.name)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs transition",
                        isChecked
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700 font-semibold"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-950 border-b border-slate-50 pt-4 pb-3">2. 提交人联系信息</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">您的姓名/称呼 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="例如：张先生"
                  value={submitterName}
                  onChange={(e) => setSubmitterName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">联系邮箱 <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={submitterEmail}
                  onChange={(e) => setSubmitterEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">管理员备注（选填）</label>
              <textarea
                rows={2}
                placeholder="给审核编辑留言，可包含开发背景、期望收录标签或特定说明。"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs focus:border-indigo-500 focus:outline-none"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none"
            >
              提交审核收录
              <Send className="h-4 w-4" />
            </button>
          </form>
        )}
      </section>
    </PublicLayout>
  );
}
