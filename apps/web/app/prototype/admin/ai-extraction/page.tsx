"use client";

import React, { useState } from "react";
import { Wand2, RefreshCw, CheckCircle2, ChevronRight, Info, AlertCircle, Save, Plus } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockCategories } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeAdminAIExtraction() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [extracted, setExtracted] = useState(false);
  const [successImport, setSuccessImport] = useState(false);

  // Extracted AI Form Values
  const [toolName, setToolName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("chat");
  const [tags, setTags] = useState("");
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");

  const steps = [
    "正在通过 Node 爬虫引擎抓取目标网页 HTML 源码...",
    "正在剔除无用样式标签并解析网页 Meta 头信息...",
    "正在调用 DeepSeek-R1 推理分析网站核心卖点与 FAQ...",
    "AI 信息生成整理完成！正在渲染校对面板..."
  ];

  const handleExtract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setLoadingStep(0);
    setExtracted(false);
    setSuccessImport(false);

    // Simulated step-by-step progress
    const interval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          setLoading(false);
          setExtracted(true);
          
          // Populate AI generated fields
          setToolName("VocalCraft AI");
          setTagline("新一代超拟真高保真 AI 音频声音克隆与配音平台");
          setDescription("VocalCraft AI 是一款领先的声音合成创作系统。支持上传 10 秒人声音频即可克隆出百分百逼真度的人声，拥有流畅的情绪起伏以及多国语言混合播报能力，适用于自媒体短视频配音和多语言翻译播报场景。");
          setCategory("audio");
          setTags("免费增值, 中文友好, 声音克隆");
          setFaqQ("声音克隆需要多少训练音频？");
          setFaqA("克隆基础音色只需上传 10~30 秒的高清录音；若要克隆具有复杂哭笑情感的高级声线，推荐提供 5-10 分钟以上的录音包。");
          setSeoTitle("VocalCraft AI - 声音克隆配音官网 - 中文测评推荐 - RunToAI");
          setSeoDesc("RunToAI 为您提供 VocalCraft AI 的官网网址、核心功能优势分析、免费与增值价格策略评测。使用 VocalCraft AI 智能克隆拟真声音，让自媒体创作配音效率倍增。");
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleImportDraft = () => {
    setSuccessImport(true);
    setExtracted(false);
    setUrl("");
    setTimeout(() => setSuccessImport(false), 4000);
  };

  return (
    <AdminLayout pageTitle="AI 自动整理工具">
      <div className="max-w-3xl space-y-6">
        
        {/* Helper info callout */}
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/20 p-5 text-xs text-indigo-850 flex gap-2.5 leading-relaxed">
          <Info className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <strong>功能说明：</strong> 您只需输入工具官网链接，系统将自动抓取该网页的元数据、标题及详情文本，并调用大语言模型智能转换生成适合本站的“一句话介绍”、“产品概述”、“分类建议”、“FAQ”及“SEO 配置参数”，人工确认无误后即可一键发布，录入效率提升 90% 以上。
          </div>
        </div>

        {/* Success Alert */}
        {successImport && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs md:text-sm text-emerald-800 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span><strong>成功导入草稿！</strong> AI 整理出来的工具卡片已正式转存入 [工具管理 - 草稿箱] 中，可随时进行二次编辑。</span>
          </div>
        )}

        {/* Search crawler URL block */}
        <form onSubmit={handleExtract} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-sm">输入产品链接触发整理</h3>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              required
              disabled={loading}
              placeholder="https://vocalcraft.ai"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-grow rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-850 focus:outline-none focus:border-indigo-500"
            />
            
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:bg-slate-300 shrink-0 flex items-center gap-1.5 justify-center"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              抓取网页并AI一键整理
            </button>
          </div>
        </form>

        {/* Loading Step Sequence */}
        {loading && (
          <div className="rounded-xl border border-slate-250 bg-slate-50/50 p-6 space-y-4 text-center animate-pulse">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <RefreshCw className="h-5 w-5 animate-spin" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-800">{steps[loadingStep]}</p>
              <div className="w-full bg-slate-200 rounded-full h-1.5 max-w-xs mx-auto overflow-hidden">
                <div
                  className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${((loadingStep + 1) / steps.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Extracted AI Form 校对面板 */}
        {extracted && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden animate-fadeIn space-y-6">
            <div className="bg-indigo-50/30 border-b border-slate-200 p-4 flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-700 flex items-center gap-1">
                <Wand2 className="h-4 w-4" />
                AI 智能结果校对预览
              </span>
              <span className="rounded bg-emerald-150 bg-emerald-100 text-[10px] font-bold text-emerald-800 px-1.5 py-0.5 uppercase">
                生成度 98%
              </span>
            </div>

            <div className="p-6 space-y-5 text-xs md:text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">抓取工具名称</label>
                  <input
                    type="text"
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">主大类分配</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  >
                    {mockCategories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">AI 提炼一句话卖点</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-850 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">AI 提炼核心概述</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                ></textarea>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">AI 推荐标签 (逗号分隔)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">AI 生成 SEO 关键字</label>
                  <input
                    type="text"
                    placeholder="音频克隆, 智能配音, 声线克隆"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              {/* FAQ preview */}
              <div className="rounded-lg border border-slate-100 p-4 bg-slate-50/20 space-y-3">
                <span className="block text-[10px] font-bold text-slate-400 uppercase border-b border-slate-50 pb-1.5">AI 智能设计 FAQ 问答</span>
                <div>
                  <label className="block text-[9px] font-bold text-slate-450 uppercase mb-1">FAQ 问题</label>
                  <input
                    type="text"
                    value={faqQ}
                    onChange={(e) => setFaqQ(e.target.value)}
                    className="w-full rounded bg-white border border-slate-200 px-3 py-1 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-450 uppercase mb-1">FAQ 答复</label>
                  <textarea
                    rows={2}
                    value={faqA}
                    onChange={(e) => setFaqA(e.target.value)}
                    className="w-full rounded bg-white border border-slate-200 px-3 py-1 text-xs text-slate-800 focus:outline-none"
                  ></textarea>
                </div>
              </div>

              {/* SEO parameters previews */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">AI 生成 SEO Title</label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">AI 生成 SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={seoDesc}
                    onChange={(e) => setSeoDesc(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-850 focus:outline-none"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Actions footer */}
            <div className="bg-slate-50 border-t border-slate-200 p-4 flex justify-end gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setExtracted(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 h-9 text-slate-650 hover:bg-slate-50"
              >
                放弃重试
              </button>
              
              <button
                onClick={handleImportDraft}
                className="rounded-lg bg-indigo-600 px-5 h-9 text-white shadow-sm hover:bg-indigo-700 flex items-center gap-1"
              >
                <Save className="h-3.5 w-3.5" />
                确认并导入草稿箱
              </button>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
