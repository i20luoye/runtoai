"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Globe, Plus, Play, RefreshCw, AlertTriangle, Trash2, CheckCircle2, ChevronRight, Wand2 } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { cn } from "@/lib/utils";

interface CrawlRecord {
  id: string;
  url: string;
  status: "成功" | "失败" | "正在采集";
  duration: string;
  errorMessage?: string;
  crawledAt: string;
}

export default function PrototypeAdminCrawler() {
  const [urlInput, setUrlInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<CrawlRecord[]>([
    { id: "1", url: "https://udio.com", status: "成功", duration: "1.4s", crawledAt: "2026-06-22 18:30" },
    { id: "2", url: "https://fakeaidata.net/not-exist", status: "失败", duration: "5.0s", errorMessage: "DNS 解析超时，链接未响应 (504)", crawledAt: "2026-06-21 11:22" },
    { id: "3", url: "https://runwayml.com", status: "成功", duration: "2.1s", crawledAt: "2026-06-20 15:40" },
  ]);

  const handleCrawl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setLoading(true);

    const newRecordId = (history.length + 1).toString();
    const newRecord: CrawlRecord = {
      id: newRecordId,
      url: urlInput.trim(),
      status: "正在采集",
      duration: "...",
      crawledAt: new Date().toISOString().split(".")[0].replace("T", " "),
    };

    setHistory(prev => [newRecord, ...prev]);
    setUrlInput("");

    // Simulate crawl delay
    setTimeout(() => {
      setHistory(prev => prev.map(rec => {
        if (rec.id === newRecordId) {
          const isSuccess = !rec.url.includes("fail") && !rec.url.includes("error");
          return {
            ...rec,
            status: isSuccess ? "成功" : "失败",
            duration: isSuccess ? "1.8s" : "4.5s",
            errorMessage: isSuccess ? undefined : "网络连接超时，目标主机主动拒绝请求 (403)",
          };
        }
        return rec;
      }));
      setLoading(false);
    }, 2500);
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(rec => rec.id !== id));
  };

  const handleClearAll = () => {
    if (confirm("确定要清空所有采集记录吗？")) {
      setHistory([]);
    }
  };

  return (
    <AdminLayout pageTitle="数据爬虫与采集中心">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        
        {/* Left Side: Crawler form & URL entry */}
        <div className="space-y-6">
          <form onSubmit={handleCrawl} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">发起网络抓取任务</h3>
            
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-400 uppercase">单条或批量目标 URL 地址 (支持换行批量输入)</label>
              <textarea
                required
                rows={5}
                disabled={loading}
                placeholder="输入官网 URL，例如：&#10;https://www.openai.com&#10;https://www.anthropic.com"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-850 focus:border-indigo-500 focus:outline-none"
              ></textarea>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-450 border-t border-slate-50 pt-4">
              <span>系统将使用 HTTP 伪装协议并提取正文 Meta 数据</span>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:bg-slate-300 flex items-center gap-1.5 justify-center"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 fill-white" />
                )}
                开始采集抓取任务
              </button>
            </div>
          </form>

          {/* Crawler statistics panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs grid grid-cols-3 gap-4 text-center">
            <div className="space-y-1 border-r border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase">总采集量</p>
              <p className="text-lg font-extrabold text-slate-800">{history.length}</p>
            </div>
            <div className="space-y-1 border-r border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase text-emerald-600">采集成功</p>
              <p className="text-lg font-extrabold text-emerald-600">
                {history.filter(h => h.status === '成功').length}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase text-rose-600">采集失败</p>
              <p className="text-lg font-extrabold text-rose-600">
                {history.filter(h => h.status === '失败').length}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: History records table */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm">采集流水监控</h3>
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-0.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                清空列表
              </button>
            )}
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {history.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">暂无任何采集记录</div>
            ) : (
              history.map((record) => (
                <div key={record.id} className="rounded-lg border border-slate-50 bg-slate-50/20 p-4 space-y-3 relative">
                  {/* Delete button */}
                  <button
                    onClick={() => handleDelete(record.id)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                  <div className="space-y-1 flex-1 pr-6">
                    <span className="block text-[9px] font-bold text-slate-400">{record.crawledAt}</span>
                    <a
                      href={record.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-slate-800 text-xs truncate block max-w-[280px] hover:text-indigo-600 hover:underline"
                    >
                      {record.url}
                    </a>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-50/50 pt-2 text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "inline-flex rounded-full px-2 py-0.5 font-bold",
                        record.status === '成功'
                          ? "bg-emerald-50 text-emerald-700"
                          : record.status === '失败'
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-650"
                      )}>
                        {record.status}
                      </span>
                      <span className="text-slate-400">耗时: {record.duration}</span>
                    </div>

                    {record.status === '成功' ? (
                      <Link
                        href="/prototype/admin/ai-extraction"
                        className="inline-flex items-center gap-0.5 text-indigo-600 hover:underline font-semibold"
                      >
                        <Wand2 className="h-3 w-3" />
                        转为 AI 草稿
                      </Link>
                    ) : record.status === '失败' ? (
                      <span className="text-rose-500 font-medium flex items-center gap-0.5 max-w-[150px] truncate" title={record.errorMessage}>
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        {record.errorMessage}
                      </span>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
