"use client";

import React from "react";
import Link from "next/link";
import { FolderKanban, CheckSquare, Link2, Eye, Plus, Wand2, Globe, FileText, ArrowRight, Activity, Users, Star } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockTools, mockSubmissions } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeAdminDashboard() {
  
  // Calculate summary metrics
  const totalTools = mockTools.length + 142; // Simulated catalog count
  const pendingSubmissions = mockSubmissions.filter(s => s.status === '待审核').length + 8;
  const activeTools = totalTools - 3;
  const brokenLinks = 3;
  const recentComments = 28;

  const stats = [
    { name: "收录工具总数", value: totalTools, icon: FolderKanban, color: "text-indigo-600 bg-indigo-50" },
    { name: "待审核产品提交", value: pendingSubmissions, icon: CheckSquare, color: "text-amber-600 bg-amber-50" },
    { name: "在线正常发布", value: activeTools, icon: Activity, color: "text-emerald-600 bg-emerald-50" },
    { name: "异常异常链接", value: brokenLinks, icon: Link2, color: "text-rose-600 bg-rose-50" },
  ];

  return (
    <AdminLayout pageTitle="控制台概览">
      {/* 4 Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{stat.name}</p>
                <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              </div>
              <div className={cn("p-3 rounded-lg", stat.color)}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Dashboard layout */}
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] mt-8">
        
        {/* Left Box: Recent submissions */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800 text-sm md:text-base">近期用户提报列表</h3>
            <Link
              href="/prototype/admin/submissions"
              className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-0.5"
            >
              进入审核中心
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-500 border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase bg-slate-50/50">
                  <th className="py-2.5 px-3">产品名称</th>
                  <th className="py-2.5 px-3">所属分类</th>
                  <th className="py-2.5 px-3">价格类型</th>
                  <th className="py-2.5 px-3">提交时间</th>
                  <th className="py-2.5 px-3 text-right">审核状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {mockSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/40">
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      <a href={sub.websiteUrl} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-600 flex items-center gap-1">
                        {sub.toolName}
                      </a>
                    </td>
                    <td className="py-3 px-3">{sub.categoryName}</td>
                    <td className="py-3 px-3 font-medium text-slate-600">{sub.priceType}</td>
                    <td className="py-3 px-3 text-slate-400">{sub.submittedAt}</td>
                    <td className="py-3 px-3 text-right">
                      <span className={cn(
                        "inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold",
                        sub.status === '待审核'
                          ? "bg-amber-100 text-amber-700"
                          : sub.status === '已发布'
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      )}>
                        {sub.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Box: Quick Entrances & Recent tools */}
        <div className="space-y-6">
          {/* Quick Entrances widget */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">后台快捷操作通道</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/prototype/admin/tools/new"
                className="flex items-center gap-2 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
              >
                <Plus className="h-4 w-4 text-indigo-500" />
                新增 AI 工具
              </Link>
              <Link
                href="/prototype/admin/ai-extraction"
                className="flex items-center gap-2 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
              >
                <Wand2 className="h-4 w-4 text-indigo-500" />
                一键 AI 整理
              </Link>
              <Link
                href="/prototype/admin/crawler"
                className="flex items-center gap-2 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
              >
                <Globe className="h-4 w-4 text-indigo-500" />
                批量采集抓取
              </Link>
              <Link
                href="/prototype/admin/link-checks"
                className="flex items-center gap-2 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
              >
                <Link2 className="h-4 w-4 text-indigo-500" />
                死链自动扫描
              </Link>
            </div>
          </div>

          {/* Recently Added Tools */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">最近新增收录</h3>
            
            <div className="space-y-3">
              {mockTools.slice(0, 3).map((tool) => (
                <div key={tool.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-white font-bold text-xs", tool.logoBg)}>
                      {tool.logoText}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{tool.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{tool.categoryName}</p>
                    </div>
                  </div>
                  
                  <span className="font-bold text-amber-500">{tool.rating.toFixed(1)}分</span>
                </div>
              ))}
            </div>
            
            <Link
              href="/prototype/admin/tools"
              className="block text-center rounded-lg border border-slate-200 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-50"
            >
              管理所有工具库
            </Link>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
