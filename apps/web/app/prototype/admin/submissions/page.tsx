"use client";

import React, { useState } from "react";
import { CheckSquare, Check, X, ShieldAlert, FileText, Send, User, Mail, Info } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockSubmissions } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

export default function PrototypeAdminSubmissions() {
  const [submissions, setSubmissions] = useState(mockSubmissions);
  const [selectedId, setSelectedId] = useState(mockSubmissions[0].id);
  const [adminRemarks, setAdminRemarks] = useState("");

  const activeSub = submissions.find(s => s.id === selectedId) || submissions[0];

  const handleAuditAction = (id: string, action: '已发布' | '已拒绝') => {
    setSubmissions(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, status: action, adminRemarks: adminRemarks };
      }
      return s;
    }));
    alert(`成功对 [${activeSub.toolName}] 执行 [${action}] 操作！已发送回执邮件。`);
    setAdminRemarks("");
  };

  return (
    <AdminLayout pageTitle="用户提报审核中心">
      <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
        
        {/* Left Side: Submissions list */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col max-h-[680px]">
          <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wide">待审提报收件箱</h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {submissions.map((sub) => {
              const isSelected = sub.id === selectedId;
              return (
                <button
                  key={sub.id}
                  onClick={() => { setSelectedId(sub.id); setAdminRemarks(sub.adminRemarks); }}
                  className={cn(
                    "w-full text-left p-4 hover:bg-slate-50/50 transition flex flex-col gap-2 focus:outline-none",
                    isSelected && "bg-indigo-50/20 border-l-4 border-indigo-600"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs md:text-sm">{sub.toolName}</span>
                    <span className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold",
                      sub.status === '待审核'
                        ? "bg-amber-100 text-amber-700"
                        : sub.status === '已发布'
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    )}>
                      {sub.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-450 line-clamp-1 leading-normal font-medium">{sub.tagline}</p>
                  
                  <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                    <span>来自：{sub.submitterName}</span>
                    <span>{sub.submittedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Audit Detail Inspect Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-150 pb-4 mb-4 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-sm md:text-base">提报产品详情核查</h3>
            <span className="text-xs text-slate-400">ID: {activeSub.id}</span>
          </div>

          {/* Submitter details cards */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-4 grid gap-4 sm:grid-cols-2 text-xs">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="text-slate-500 font-medium">提交者：</span>
              <span className="font-bold text-slate-800">{activeSub.submitterName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="text-slate-500 font-medium">联系邮箱：</span>
              <span className="font-bold text-slate-800">{activeSub.submitterEmail}</span>
            </div>
          </div>

          {/* Tool Profile Details */}
          <div className="space-y-4 text-xs md:text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">工具名称</span>
                <p className="font-bold text-slate-800">{activeSub.toolName}</p>
              </div>
              
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">官网链接</span>
                <a
                  href={activeSub.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-indigo-600 hover:underline flex items-center gap-0.5"
                >
                  {activeSub.websiteUrl}
                  <Check className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">一句话卖点描述</span>
              <p className="text-slate-700 leading-relaxed font-semibold">{activeSub.tagline}</p>
            </div>

            <div>
              <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">详细描述介绍</span>
              <p className="bg-slate-50/30 rounded-lg p-3 border border-slate-100 text-slate-600 leading-relaxed text-xs">
                {activeSub.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">所属大类</span>
                <span className="font-bold text-slate-800">{activeSub.categoryName}</span>
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">价格分类</span>
                <span className="font-bold text-emerald-600">{activeSub.priceType}</span>
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase mb-1">提交人说明备注</span>
                <p className="text-slate-500 italic text-xs">{activeSub.notes || "无"}</p>
              </div>
            </div>
          </div>

          {/* Audit Actions & Remarks */}
          {activeSub.status === '待审核' ? (
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">管理员备注（驳回理由或通过评语，将随回执邮件发送）</label>
                <textarea
                  rows={2}
                  placeholder="例如：链接正常，内容充实，已分类至 AI 设计类。"
                  value={adminRemarks}
                  onChange={(e) => setAdminRemarks(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-850 focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="flex gap-3 justify-end text-xs font-semibold">
                <button
                  onClick={() => handleAuditAction(activeSub.id, '已拒绝')}
                  className="rounded-lg border border-red-200 bg-red-50 px-4 h-10 text-red-700 hover:bg-red-100 flex items-center gap-1"
                >
                  <X className="h-4 w-4" />
                  拒绝收录提报
                </button>
                
                <button
                  onClick={() => handleAuditAction(activeSub.id, '已发布')}
                  className="rounded-lg bg-emerald-600 px-5 h-10 text-white shadow-sm hover:bg-emerald-700 flex items-center gap-1"
                >
                  <Check className="h-4 w-4" />
                  一键审核发布
                </button>
              </div>
            </div>
          ) : (
            <div className="border-t border-slate-100 pt-5 text-xs text-slate-400 space-y-2">
              <p><strong>审核结果：</strong> 该提报已被判定为 [{activeSub.status}] 状态。</p>
              {activeSub.adminRemarks && (
                <p><strong>管理员意见回执：</strong> “{activeSub.adminRemarks}”</p>
              )}
            </div>
          )}

        </div>

      </div>
    </AdminLayout>
  );
}
