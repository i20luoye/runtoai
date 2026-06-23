"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Plus, Trash2, Edit, CheckSquare, XSquare, Star, Heart, AlertCircle } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockTools, mockCategories, Tool } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeAdminToolsList() {
  const [tools, setTools] = useState<Tool[]>(mockTools);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  
  // Track selected tools for bulk actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Toggle single selection
  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  // Toggle select all
  const handleSelectAll = (filteredItems: Tool[]) => {
    const filteredIds = filteredItems.map(item => item.id);
    const allSelected = filteredIds.every(id => selectedIds.includes(id));
    
    if (allSelected) {
      // Unselect all filtered
      setSelectedIds(prev => prev.filter(id => !filteredIds.includes(id)));
    } else {
      // Select all filtered
      setSelectedIds(prev => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  // Toggle feature state (recommend)
  const toggleFeature = (id: string, key: 'isFeatured' | 'isPopular') => {
    setTools(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, [key]: !t[key] };
      }
      return t;
    }));
  };

  // Delete tool
  const handleDelete = (id: string) => {
    if (confirm("确定要删除该工具收录吗？该操作无法撤销。")) {
      setTools(prev => prev.filter(t => t.id !== id));
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  // Bulk actions
  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`确定要批量删除选中的 ${selectedIds.length} 个工具吗？`)) {
      setTools(prev => prev.filter(t => !selectedIds.includes(t.id)));
      setSelectedIds([]);
    }
  };

  const handleBulkStatusChange = (isRecommend: boolean) => {
    if (selectedIds.length === 0) return;
    setTools(prev => prev.map(t => {
      if (selectedIds.includes(t.id)) {
        return { ...t, isFeatured: isRecommend };
      }
      return t;
    }));
    alert(`成功将选中的 ${selectedIds.length} 个工具批量设置为 ${isRecommend ? "推荐" : "普通"}`);
  };

  // Filter tools
  const filteredTools = useMemo(() => {
    return tools.filter(t => {
      // Search
      const matchSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.tagline.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Category
      const matchCat = selectedCategory === "all" || t.categorySlug === selectedCategory;
      
      // Status
      // Since it's a mock frontend, let's treat "isFeatured" as "published" and others as draft for simple filtering simulation
      const matchStatus = statusFilter === "all" || 
                          (statusFilter === "published" && t.isFeatured) ||
                          (statusFilter === "draft" && !t.isFeatured);

      return matchSearch && matchCat && matchStatus;
    });
  }, [tools, searchQuery, selectedCategory, statusFilter]);

  return (
    <AdminLayout pageTitle="AI 工具管理列表">
      
      {/* Header operations toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        {/* Search & Category */}
        <div className="flex flex-wrap items-center gap-3 flex-grow max-w-2xl">
          <div className="relative flex-grow max-w-xs">
            <input
              type="text"
              placeholder="搜索工具名称或简介..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white h-9 px-3 text-xs text-slate-600 focus:outline-none"
          >
            <option value="all">所有分类</option>
            {mockCategories.map((cat) => (
              <option key={cat.id} value={cat.slug}>{cat.name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="rounded-lg border border-slate-200 bg-white h-9 px-3 text-xs text-slate-600 focus:outline-none"
          >
            <option value="all">所有状态</option>
            <option value="published">已发布</option>
            <option value="draft">草稿箱</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex gap-2.5 shrink-0">
          {selectedIds.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={() => handleBulkStatusChange(true)}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 h-9 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                批量推荐
              </button>
              <button
                onClick={handleBulkDelete}
                className="rounded-lg border border-red-200 bg-red-50 px-3 h-9 text-xs font-semibold text-red-700 hover:bg-red-100 flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                批量删除 ({selectedIds.length})
              </button>
            </div>
          )}
          
          <Link
            href="/prototype/admin/tools/new"
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 h-9 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            发布新工具
          </Link>
        </div>
      </div>

      {/* Main Table view */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {filteredTools.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            没有找到匹配的 AI 工具记录
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500 border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase bg-slate-50/50">
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={filteredTools.every(item => selectedIds.includes(item.id))}
                      onChange={() => handleSelectAll(filteredTools)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                    />
                  </th>
                  <th className="py-3 px-4">工具名称</th>
                  <th className="py-3 px-4">状态</th>
                  <th className="py-3 px-4">分类</th>
                  <th className="py-3 px-4">核心标签</th>
                  <th className="py-3 px-4 text-center">首页推荐</th>
                  <th className="py-3 px-4 text-center">人气热门</th>
                  <th className="py-3 px-4 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTools.map((tool) => {
                  const isChecked = selectedIds.includes(tool.id);
                  return (
                    <tr key={tool.id} className={cn("hover:bg-slate-50/30 transition", isChecked && "bg-indigo-50/10")}>
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleSelectOne(tool.id)}
                          className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                        />
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        <div className="flex items-center gap-2">
                          <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-white font-bold text-xs shadow-inner", tool.logoBg)}>
                            {tool.logoText}
                          </div>
                          <div>
                            <span className="font-bold">{tool.name}</span>
                            <span className="block text-[10px] text-slate-400 font-medium mt-0.5">{tool.websiteUrl}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold",
                          tool.isFeatured
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        )}>
                          {tool.isFeatured ? "已发布" : "草稿箱"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">{tool.categoryName}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {tool.tags.slice(0, 2).map((tg, idx) => (
                            <span key={idx} className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-500">
                              {tg}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => toggleFeature(tool.id, 'isFeatured')}
                          className={cn(
                            "inline-flex h-6 w-12 items-center rounded-full border p-0.5 transition-colors duration-200 focus:outline-none",
                            tool.isFeatured ? "bg-indigo-600 border-indigo-600 justify-end" : "bg-slate-200 border-slate-200 justify-start"
                          )}
                        >
                          <span className="h-5 w-5 rounded-full bg-white shadow-xs"></span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => toggleFeature(tool.id, 'isPopular')}
                          className={cn(
                            "inline-flex h-6 w-12 items-center rounded-full border p-0.5 transition-colors duration-200 focus:outline-none",
                            tool.isPopular ? "bg-indigo-600 border-indigo-600 justify-end" : "bg-slate-200 border-slate-200 justify-start"
                          )}
                        >
                          <span className="h-5 w-5 rounded-full bg-white shadow-xs"></span>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <Link
                            href="/prototype/admin/tools/new"
                            className="text-slate-400 hover:text-indigo-600"
                            title="编辑"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(tool.id)}
                            className="text-slate-400 hover:text-red-650 hover:text-red-500"
                            title="删除"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
