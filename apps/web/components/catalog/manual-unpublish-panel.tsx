"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Archive } from "lucide-react";

import { Button } from "@/components/ui/button";
import { unpublishAdminTool } from "@/lib/api";
import type { ToolDetail } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const CONFIRM_MESSAGE =
  "下架后该工具将从前台搜索结果与详情页移除，状态变为 archived。此操作不可逆，如需恢复请重新走发布流程。";

type ManualUnpublishPanelProps = {
  tool: ToolDetail;
  currentAdminRole: string;
};

export function ManualUnpublishPanel({
  tool,
  currentAdminRole,
}: ManualUnpublishPanelProps) {
  const router = useRouter();
  const [reviewNotes, setReviewNotes] = useState("");
  const [isUnpublishing, setIsUnpublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = currentAdminRole === "super_admin";
  const isPublished = tool.status === "published";
  const trimmedNotes = reviewNotes.trim();

  const disabledReason = useMemo(() => {
    if (!isSuperAdmin) return "只有 super_admin 可以下架。";
    if (!isPublished) return `当前状态为 ${tool.status}，不能下架。`;
    if (!trimmedNotes) return "请填写下架原因后再执行下架。";
    return null;
  }, [isPublished, isSuperAdmin, tool.status, trimmedNotes]);

  async function handleUnpublish() {
    setError(null);
    setMessage(null);

    if (disabledReason) {
      setError(disabledReason);
      return;
    }

    if (!window.confirm(CONFIRM_MESSAGE)) {
      return;
    }

    setIsUnpublishing(true);
    try {
      const result = await unpublishAdminTool(tool.id, {
        confirm: true,
        reviewNotes: trimmedNotes,
      });
      const syncInfo =
        result.searchSyncStatus === "synced"
          ? "搜索索引已同步移除。"
          : `搜索索引同步失败：${result.searchSyncError ?? "未知错误"}（工具已下架，索引将在下次 reindex 时修正）。`;
      setMessage(`已下架，下架时间：${result.unpublishedAt}。${syncInfo}`);
      router.refresh();
    } catch (unpublishError) {
      setError(
        unpublishError instanceof ApiError
          ? unpublishError.message
          : "下架失败，请稍后重试。",
      );
    } finally {
      setIsUnpublishing(false);
    }
  }

  return (
    <section className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">人工下架</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            Tool 已发布工具下架
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            下架只允许 super_admin 手动执行，必须填写下架原因。下架后状态变为
            archived，publishedAt 清空，前台搜索索引同步移除。
          </p>
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium",
            disabledReason
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-rose-200 bg-rose-50 text-rose-800",
          )}
        >
          {disabledReason ? (
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          {disabledReason ?? "可手动下架"}
        </div>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-foreground">
          下架原因（必填）
        </span>
        <textarea
          value={reviewNotes}
          onChange={(event) => setReviewNotes(event.target.value)}
          rows={4}
          className="min-h-28 rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          placeholder="说明下架原因，例如：产品已停止运营 / 严重内容错误 / 收到投诉 / 重新审核等。"
        />
      </label>

      <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900">
        {CONFIRM_MESSAGE}
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {message}
        </div>
      ) : null}

      {isSuperAdmin ? (
        <div>
          <Button
            type="button"
            onClick={handleUnpublish}
            disabled={Boolean(disabledReason) || isUnpublishing}
            className="gap-2"
          >
            <Archive className="h-4 w-4" aria-hidden="true" />
            {isUnpublishing ? "下架中..." : "确认人工下架"}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
