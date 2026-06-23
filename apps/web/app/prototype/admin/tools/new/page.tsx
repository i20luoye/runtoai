"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, Send, CheckCircle2, AlertCircle, Sparkles, Plus, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockCategories, mockTags } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeAdminNewTool() {
  const [activeTab, setActiveTab] = useState<'basic' | 'content' | 'seo'>('basic');
  const [published, setPublished] = useState(false);
  const [saveDraftMsg, setSaveDraftMsg] = useState(false);

  // Form values
  const [toolName, setToolName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("chat");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [priceType, setPriceType] = useState("免费增值");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoBg, setLogoBg] = useState("bg-indigo-600");
  const [logoText, setLogoText] = useState("");

  // Content values
  const [features, setFeatures] = useState<string[]>([""]);
  const [pros, setPros] = useState<string[]>([""]);
  const [cons, setCons] = useState<string[]>([""]);
  const [faqs, setFaqs] = useState<{ q: string; a: string }[]>([{ q: "", a: "" }]);

  // SEO values
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");

  const handleTagToggle = (tagName: string) => {
    if (selectedTags.includes(tagName)) {
      setSelectedTags(prev => prev.filter(t => t !== tagName));
    } else {
      setSelectedTags(prev => [...prev, tagName]);
    }
  };

  // Dynamic lists handlers
  const handleAddListItem = (setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(prev => [...prev, ""]);
  };

  const handleRemoveListItem = (idx: number, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(prev => prev.filter((_, i) => i !== idx));
  };

  const handleListValueChange = (idx: number, val: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(prev => prev.map((item, i) => i === idx ? val : item));
  };

  const handleAddFaq = () => {
    setFaqs(prev => [...prev, { q: "", a: "" }]);
  };

  const handleRemoveFaq = (idx: number) => {
    setFaqs(prev => prev.filter((_, i) => i !== idx));
  };

  const handleFaqChange = (idx: number, key: 'q' | 'a', val: string) => {
    setFaqs(prev => prev.map((item, i) => i === idx ? { ...item, [key]: val } : item));
  };

  // Actions
  const handleSaveDraft = () => {
    setSaveDraftMsg(true);
    setTimeout(() => setSaveDraftMsg(false), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPublished(true);
    setTimeout(() => {
      setPublished(false);
      // Reset form
      setToolName("");
      setSlug("");
      setTagline("");
      setDescription("");
      setSelectedTags([]);
      setWebsiteUrl("");
      setLogoText("");
      setFeatures([""]);
      setPros([""]);
      setCons([""]);
      setFaqs([{ q: "", a: "" }]);
      setSeoTitle("");
      setSeoDesc("");
    }, 4000);
  };

  return (
    <AdminLayout pageTitle="发布全新 AI 工具">
      <div className="max-w-4xl space-y-6">
        
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <Link
            href="/prototype/admin/tools"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            返回工具列表
          </Link>
        </div>

        {/* Success Banners */}
        {published && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs md:text-sm text-emerald-800 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span><strong>发布成功！</strong> 全新 AI 工具已完成静态审核导入，并安全同步至首页和导航列表页。</span>
          </div>
        )}

        {saveDraftMsg && (
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs md:text-sm text-blue-800 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
            <span><strong>草稿保存成功！</strong> 产品信息已安全存入本地草稿箱中。</span>
          </div>
        )}

        {/* Form panel wrapper */}
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          {/* Tab switching */}
          <div className="flex border-b border-slate-200 bg-slate-50/50">
            <button
              type="button"
              onClick={() => setActiveTab('basic')}
              className={cn(
                "py-3.5 px-5 text-xs font-bold border-r border-slate-200 focus:outline-none transition",
                activeTab === 'basic' ? "bg-white text-indigo-600 font-extrabold" : "text-slate-500 hover:text-slate-800"
              )}
            >
              1. 基础必备信息
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className={cn(
                "py-3.5 px-5 text-xs font-bold border-r border-slate-200 focus:outline-none transition",
                activeTab === 'content' ? "bg-white text-indigo-600 font-extrabold" : "text-slate-500 hover:text-slate-800"
              )}
            >
              2. 评测详情 (FAQ/优势)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={cn(
                "py-3.5 px-5 text-xs font-bold focus:outline-none transition",
                activeTab === 'seo' ? "bg-white text-indigo-600 font-extrabold" : "text-slate-500 hover:text-slate-800"
              )}
            >
              3. SEO 检索元配置
            </button>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            {/* 1. Basic Info Section */}
            {activeTab === 'basic' && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">工具名称 <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="例如：RunToAI"
                      value={toolName}
                      onChange={(e) => { setToolName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-')); }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">URL 访问标识 (Slug) <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="例如：runtoai"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">一句话卖点/特色 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：最专业的中文 AI 工具检索发现与场景推荐导航"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">官网 URL 地址 <span className="text-red-500">*</span></label>
                  <input
                    type="url"
                    required
                    placeholder="https://runtoai.cn"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">所属大类 <span className="text-red-500">*</span></label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    >
                      {mockCategories.map((cat) => (
                        <option key={cat.id} value={cat.slug}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">价格分类 <span className="text-red-500">*</span></label>
                    <select
                      value={priceType}
                      onChange={(e) => setPriceType(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    >
                      <option value="免费">免费</option>
                      <option value="免费增值">免费增值</option>
                      <option value="收费">收费</option>
                      <option value="开源">开源</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">Logo 图标文字 (2-3字符)</label>
                    <input
                      type="text"
                      placeholder="GP"
                      value={logoText}
                      onChange={(e) => setLogoText(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5">Logo 渐变背景类</label>
                    <select
                      value={logoBg}
                      onChange={(e) => setLogoBg(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
                    >
                      <option value="bg-emerald-600">Emerald Green (ChatGPT)</option>
                      <option value="bg-amber-800">Amber Brown (Claude)</option>
                      <option value="bg-blue-600">Ocean Blue (DeepSeek)</option>
                      <option value="bg-slate-900">Slate Gray (Midjourney)</option>
                      <option value="bg-purple-600">Violet Purple</option>
                    </select>
                  </div>
                </div>

                {/* Tags checklists */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2">选择特征标签</label>
                  <div className="flex flex-wrap gap-2">
                    {mockTags.map((tag) => {
                      const isChecked = selectedTags.includes(tag.name);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleTagToggle(tag.name)}
                          className={cn(
                            "rounded-lg border px-3 py-1 text-xs transition",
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

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">产品详细概述介绍</label>
                  <textarea
                    rows={4}
                    placeholder="输入 Markdown 语法的详细产品介绍..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  ></textarea>
                </div>
              </div>
            )}

            {/* 2. Rating & Reviews Detail Section */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                
                {/* Features input list */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-500">核心功能亮点列表</label>
                    <button
                      type="button"
                      onClick={() => handleAddListItem(setFeatures)}
                      className="text-xs font-bold text-indigo-600 flex items-center gap-0.5 hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      添加亮点
                    </button>
                  </div>
                  {features.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="例如：支持多模态输入，图片和语音实时对话"
                        value={item}
                        onChange={(e) => handleListValueChange(idx, e.target.value, setFeatures)}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                      />
                      {features.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveListItem(idx, setFeatures)}
                          className="p-2 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pros and Cons lists */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-emerald-700">优点描述</label>
                      <button
                        type="button"
                        onClick={() => handleAddListItem(setPros)}
                        className="text-xs font-semibold text-emerald-600 hover:underline"
                      >
                        添加
                      </button>
                    </div>
                    {pros.map((item, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="推理逻辑冠绝行业"
                          value={item}
                          onChange={(e) => handleListValueChange(idx, e.target.value, setPros)}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:outline-none"
                        />
                        {pros.length > 1 && (
                          <button type="button" onClick={() => handleRemoveListItem(idx, setPros)} className="p-1.5 text-slate-400 hover:text-red-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-rose-700">缺点局限</label>
                      <button
                        type="button"
                        onClick={() => handleAddListItem(setCons)}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        添加
                      </button>
                    </div>
                    {cons.map((item, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="免费额度限制严格"
                          value={item}
                          onChange={(e) => handleListValueChange(idx, e.target.value, setCons)}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 focus:outline-none"
                        />
                        {cons.length > 1 && (
                          <button type="button" onClick={() => handleRemoveListItem(idx, setCons)} className="p-1.5 text-slate-400 hover:text-red-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* FAQ sections */}
                <div className="space-y-3.5 border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-500">FAQ 常见问答维护</label>
                    <button
                      type="button"
                      onClick={handleAddFaq}
                      className="text-xs font-bold text-indigo-600 flex items-center gap-0.5 hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      添加问答对
                    </button>
                  </div>
                  {faqs.map((faq, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-100 p-4 space-y-3 bg-slate-50/20 relative">
                      {faqs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveFaq(idx)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">问题 (Question)</label>
                        <input
                          type="text"
                          placeholder="例如：ChatGPT Plus 怎么订阅？"
                          value={faq.q}
                          onChange={(e) => handleFaqChange(idx, 'q', e.target.value)}
                          className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">答案 (Answer)</label>
                        <textarea
                          rows={2}
                          placeholder="输入详细的解答内容..."
                          value={faq.a}
                          onChange={(e) => handleFaqChange(idx, 'a', e.target.value)}
                          className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                        ></textarea>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* 3. SEO Settings Section */}
            {activeTab === 'seo' && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">SEO 页面标题 (Title)</label>
                  <input
                    type="text"
                    placeholder="留空则默认使用 '[工具名称] - 评测介绍与官网网址 - RunToAI'"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">SEO 页面元描述 (Meta Description)</label>
                  <textarea
                    rows={3}
                    placeholder="输入 120-150 字的页面 Meta Description，包含核心关键字以提升 Google/百度搜索排名。"
                    value={seoDesc}
                    onChange={(e) => setSeoDesc(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  ></textarea>
                </div>
              </div>
            )}
          </div>

          {/* Form Actions Footer */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-between items-center">
            <span className="text-[11px] text-slate-400 font-semibold">* 标记为必填字段项</span>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="rounded-lg border border-slate-200 bg-white px-4 h-10 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
              >
                <Save className="h-3.5 w-3.5" />
                保存草稿箱
              </button>
              
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-5 h-10 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 flex items-center gap-1"
              >
                <Send className="h-3.5 w-3.5" />
                发布并同步
              </button>
            </div>
          </div>
        </form>

      </div>
    </AdminLayout>
  );
}
