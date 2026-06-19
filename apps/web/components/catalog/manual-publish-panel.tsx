"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { publishAdminTool } from "@/lib/api";
import type { PublishQcReport, ToolDetail } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const CONFIRM_MESSAGE =
  "发布后该工具将在前台可见。请确认价格、分类、标签、FAQ、SEO 均已人工审核。";

type ManualPublishPanelProps = {
  tool: ToolDetail;
  report: PublishQcReport;
  currentAdminRole: string;
};

export function ManualPublishPanel({
  tool,
  report,
  currentAdminRole,
}: ManualPublishPanelProps) {
  const router = useRouter();
  const [reviewNotes, setReviewNotes] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = currentAdminRole === "super_admin";
  const isDraft = tool.status === "draft";
  const hasBlockers = report.blockerCount > 0;
  const needsReviewNotes = report.warningCount > 0;
  const trimmedNotes = reviewNotes.trim();

  const disabledReason = useMemo(() => {
    if (!isSuperAdmin) return "只有 super_admin 可以最终发布。";
    if (!isDraft) return `当前状态为 ${tool.status}，不能发布。`;
    if (hasBlockers) return "存在 blocker，需先完成发布前 QC 修正。";
    if (needsReviewNotes && !trimmedNotes) {
      return "存在 warning，请填写人工审核备注后再发布。";
    }
    return null;
  }, [
    hasBlockers,
    isDraft,
    isSuperAdmin,
    needsReviewNotes,
    tool.status,
    trimmedNotes,
  ]);

  async function handlePublish() {
    setError(null);
    setMessage(null);

    if (disabledReason) {
      setError(disabledReason);
      return;
    }

    if (!window.confirm(CONFIRM_MESSAGE)) {
      return;
    }

    setIsPublishing(true);
    try {
      const result = await publishAdminTool(tool.id, {
        confirm: true,
        reviewNotes: trimmedNotes || undefined,
      });
      setMessage(`已发布，发布时间：${result.publishedAt}`);
      router.refresh();
    } catch (publishError) {
      setError(
        publishError instanceof ApiError
          ? publishError.message
          : "发布失败，请稍后重试。",
      );
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <section className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">人工发布</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            Tool 草稿最终发布
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            发布只允许 super_admin 手动执行。后端会重新运行发布前 QC，存在
            blocker 会阻断发布，存在 warning 时必须写入人工审核备注。
          </p>
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium",
            disabledReason
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-800",
          )}
        >
          {disabledReason ? (
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          {disabledReason ?? "可手动发布"}
        </div>
      </div>

      {needsReviewNotes ? (
        <label className="grid gap-2">
          <span className="text-sm font-medium text-foreground">
            人工审核备注
          </span>
          <textarea
            value={reviewNotes}
            onChange={(event) => setReviewNotes(event.target.value)}
            rows={4}
            className="min-h-28 rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 shadow-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="说明 warning 已如何人工确认，例如 FAQ 暂不展示、标签已复核等。"
          />
        </label>
      ) : null}

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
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
            onClick={handlePublish}
            disabled={Boolean(disabledReason) || isPublishing}
            className="gap-2"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {isPublishing ? "发布中..." : "确认人工发布"}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
