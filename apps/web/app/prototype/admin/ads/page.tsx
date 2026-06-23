"use client";

import React, { useState } from "react";
import { Megaphone, Plus, Trash2, Edit, Save, CheckCircle2, RefreshCw } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockAds, Ad } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeAdminAds() {
  const [ads, setAds] = useState<Ad[]>(mockAds);
  
  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [position, setPosition] = useState<'首页顶部' | '首页工具区' | '工具详情页' | '分类页' | '资讯页' | '侧边推荐位'>('首页顶部');
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [order, setOrder] = useState(1);

  const [successMsg, setSuccessMsg] = useState(false);

  // Toggle active status
  const handleToggleActive = (id: string) => {
    setAds(prev => prev.map(ad => ad.id === id ? { ...ad, isActive: !ad.isActive } : ad));
  };

  // Start editing
  const handleStartEdit = (ad: Ad) => {
    setEditingId(ad.id);
    setName(ad.name);
    setPosition(ad.position);
    setImage(ad.image);
    setLink(ad.link);
    setStartDate(ad.startDate);
    setEndDate(ad.endDate);
    setIsActive(ad.isActive);
    setOrder(ad.order);
  };

  // Cancel edit
  const handleCancel = () => {
    setEditingId(null);
    setName("");
    setImage("");
    setLink("");
    setStartDate("");
    setEndDate("");
  };

  // Save edit / Add new
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !image.trim() || !link.trim()) return;

    if (editingId) {
      // Save edit
      setAds(prev => prev.map(ad => {
        if (ad.id === editingId) {
          return {
            ...ad,
            name: name.trim(),
            position,
            image: image.trim(),
            link: link.trim(),
            startDate,
            endDate,
            isActive,
            order,
          };
        }
        return ad;
      }));
      setEditingId(null);
    } else {
      // Add new ad
      const newAd: Ad = {
        id: (ads.length + 1).toString(),
        name: name.trim(),
        position,
        image: image.trim(),
        link: link.trim(),
        startDate,
        endDate,
        isActive,
        order,
      };
      setAds(prev => [...prev, newAd]);
    }

    // Reset fields
    setName("");
    setImage("");
    setLink("");
    setStartDate("");
    setEndDate("");
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  // Delete ad
  const handleDelete = (id: string) => {
    if (confirm("确定要下线并删除该广告投放条目吗？")) {
      setAds(prev => prev.filter(ad => ad.id !== id));
    }
  };

  return (
    <AdminLayout pageTitle="广告投放与推荐位管理">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        
        {/* Left Side: Ads list */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">活跃广告展示管理</h3>
          
          <div className="space-y-4">
            {ads.map((ad) => (
              <div
                key={ad.id}
                className={cn(
                  "rounded-lg border p-4 space-y-3 relative transition",
                  ad.isActive ? "border-slate-100 bg-slate-50/20" : "border-slate-100 bg-slate-100/30 opacity-70"
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs md:text-sm">{ad.name}</h4>
                    <span className="inline-flex rounded bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700 mt-1">
                      广告位置: {ad.position}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleActive(ad.id)}
                      className={cn(
                        "inline-flex h-5 w-10 items-center rounded-full border p-0.5 transition-colors duration-200 focus:outline-none",
                        ad.isActive ? "bg-indigo-600 border-indigo-600 justify-end" : "bg-slate-200 border-slate-200 justify-start"
                      )}
                    >
                      <span className="h-4 w-4 rounded-full bg-white shadow-xs"></span>
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 bg-white p-2 rounded border border-slate-150/40">
                  {ad.image}
                </p>

                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <span>排期：{ad.startDate} 至 {ad.endDate}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleStartEdit(ad)}
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      修改
                    </button>
                    <button
                      onClick={() => handleDelete(ad.id)}
                      className="text-red-500 font-semibold hover:underline"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Add/Edit Form */}
        <div>
          <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 sticky top-6">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
              {editingId ? "修改广告配置" : "新增广告投放"}
            </h3>

            {successMsg && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-100 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                广告信息更新并同步成功！
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">广告主/推广项目名称 <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                placeholder="例如：WildCard 虚拟卡推广"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">显示位置</label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-850 focus:outline-none"
              >
                <option value="首页顶部">首页顶部 Banner 位</option>
                <option value="首页工具区">首页工具推荐区</option>
                <option value="工具详情页">工具详情页侧边栏</option>
                <option value="分类页">分类栏目推荐位</option>
                <option value="资讯页">资讯列表辅助栏</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">广告位图片/展示文案内容 <span className="text-red-500">*</span></label>
              <textarea
                required
                rows={3}
                placeholder="输入展示的文字内容或图片素材链接..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
              ></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">重定向链接 <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                placeholder="https://bewildcard.com"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">投放开始日</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">投放截止日</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">展示权重 (排序值)</label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(parseInt(e.target.value) || 1)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 focus:outline-none"
                />
              </div>
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  立刻上架投放启用
                </label>
              </div>
            </div>

            <div className="flex gap-2 justify-end text-xs font-semibold pt-4">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-slate-200 bg-white px-4 h-9 text-slate-600 hover:bg-slate-50"
                >
                  取消修改
                </button>
              )}
              
              <button
                type="submit"
                className="rounded-lg bg-amber-600 px-5 h-9 text-white shadow-sm hover:bg-amber-700 flex items-center gap-1"
              >
                <Save className="h-3.5 w-3.5" />
                {editingId ? "保存修改" : "确认投放上线"}
              </button>
            </div>
          </form>
        </div>

      </div>
    </AdminLayout>
  );
}
