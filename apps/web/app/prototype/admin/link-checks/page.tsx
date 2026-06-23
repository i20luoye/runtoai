"use client";

import React, { useState } from "react";
import { Link2, RefreshCw, AlertCircle, CheckCircle2, Search, Play, HelpCircle } from "lucide-react";
import { AdminLayout } from "@/components/prototype/AdminLayout";
import { mockTools } from "@/lib/prototype-data";
import { cn } from "@/lib/utils";

interface ToolLinkCheck {
  id: string;
  name: string;
  url: string;
  status: "正常" | "连接超时" | "404 错误" | "待检测";
  checkedAt: string;
  loading?: boolean;
}

export default function PrototypeAdminLinkChecks() {
  const [links, setLinks] = useState<ToolLinkCheck[]>([
    { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", status: "正常", checkedAt: "2026-06-23 10:15" },
    { id: "claude", name: "Claude 3.5 Sonnet", url: "https://claude.ai", status: "正常", checkedAt: "2026-06-23 10:15" },
    { id: "deepseek", name: "DeepSeek", url: "https://www.deepseek.com", status: "正常", checkedAt: "2026-06-23 10:15" },
    { id: "midjourney", name: "Midjourney", url: "https://www.midjourney.com", status: "正常", checkedAt: "2026-06-23 10:15" },
    { id: "dead-1", name: "FakeSketch AI", url: "https://fakesketch-error-404.io", status: "404 错误", checkedAt: "2026-06-22 17:30" },
    { id: "dead-2", name: "TimeOut Helper", url: "https://timeout-error-504.net", status: "连接超时", checkedAt: "2026-06-22 17:35" },
  ]);

  const [checkingAll, setCheckingAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleCheckSingle = (id: string) => {
    // Set item loading state
    setLinks(prev => prev.map(lnk => lnk.id === id ? { ...lnk, loading: true } : lnk));

    setTimeout(() => {
      setLinks(prev => prev.map(lnk => {
        if (lnk.id === id) {
          const isErrorLink = lnk.url.includes("error") || lnk.url.includes("fake");
          return {
            ...lnk,
            status: isErrorLink ? (lnk.url.includes("404") ? "404 错误" : "连接超时") : "正常",
            checkedAt: new Date().toISOString().split(".")[0].replace("T", " ").substring(0, 16),
            loading: false,
          };
        }
        return lnk;
      }));
    }, 1500);
  };

  const handleCheckAll = () => {
    setCheckingAll(true);
    // Load all links
    setLinks(prev => prev.map(lnk => ({ ...lnk, loading: true })));

    setTimeout(() => {
      setLinks(prev => prev.map(lnk => {
        const isErrorLink = lnk.url.includes("error") || lnk.url.includes("fake");
        return {
          ...lnk,
          status: isErrorLink ? (lnk.url.includes("404") ? "404 错误" : "连接超时") : "正常",
          checkedAt: new Date().toISOString().split(".")[0].replace("T", " ").substring(0, 16),
          loading: false,
        };
      }));
      setCheckingAll(false);
    }, 3000);
  };

  // Filter links list
  const filteredLinks = links.filter(lnk => 
    lnk.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lnk.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Count metrics
  const errorCount = links.filter(l => l.status === '404 错误' || l.status === '连接超时').length;

  return (
    <AdminLayout pageTitle="网站死链及失效检测">
      <div className="space-y-6">
        
        {/* Warning Callout */}
        {errorCount > 0 && (
          <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4 text-xs text-rose-800 flex gap-2.5">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong>异常警报：</strong> 检测到有 {errorCount} 个收录网址存在死链或解析超时情况！建议手动测试，确认产品关闭后执行“暂时下架”或联系开发者更新链接。
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-grow max-w-xs">
            <input
              type="text"
              placeholder="搜索应用名称或链接..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          <button
            onClick={handleCheckAll}
            disabled={checkingAll}
            className="rounded-lg bg-indigo-600 px-4 h-9 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:bg-slate-300 flex items-center gap-1.5 justify-center"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", checkingAll && "animate-spin")} />
            扫描全部官网死链
          </button>
        </div>

        {/* List table */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs text-slate-500 border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase bg-slate-50/50">
                <th className="py-3 px-4">应用名称</th>
                <th className="py-3 px-4">官网 URL 链接</th>
                <th className="py-3 px-4">检测状态</th>
                <th className="py-3 px-4">最后核实时间</th>
                <th className="py-3 px-4 text-right">人工复核</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLinks.map((lnk) => (
                <tr key={lnk.id} className="hover:bg-slate-50/30">
                  <td className="py-3.5 px-4 font-semibold text-slate-800">{lnk.name}</td>
                  <td className="py-3.5 px-4">
                    <a
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-indigo-600 hover:underline flex items-center gap-0.5"
                    >
                      {lnk.url}
                    </a>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold",
                      lnk.status === '正常'
                        ? "bg-emerald-50 text-emerald-700"
                        : lnk.status === '待检测'
                        ? "bg-slate-50 text-slate-500"
                        : "bg-rose-50 text-rose-700"
                    )}>
                      {lnk.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">{lnk.checkedAt}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleCheckSingle(lnk.id)}
                      disabled={lnk.loading || checkingAll}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-indigo-200 hover:text-indigo-600 focus:outline-none disabled:bg-slate-50"
                      title="重测"
                    >
                      <RefreshCw className={cn("h-3.5 w-3.5", lnk.loading && "animate-spin")} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </AdminLayout>
  );
}
