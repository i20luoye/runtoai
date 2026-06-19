"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { markReviewedAdminTool } from "@/lib/api";
import type { ToolDetail } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const CONFIRM_MESSAGE =
  "人工复核确认后，该工具的待复核标记将被清除，这表明最近编辑的内容已被授权审计人员交叉审核通过。";

type ManualReviewPanelProps = {
  tool: ToolDetail;
  currentAdminRole: string;
};

export function ManualReviewPanel({
  tool,
  currentAdminRole,
}: ManualReviewPanelProps) {
  const router = useRouter();
  const [reviewNotes, setReviewNotes] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isAdminOrSuperAdmin =
    currentAdminRole === "admin" || currentAdminRole === "super_admin";
  const isPublished = tool.status === "published";
  const isReviewRequired = tool.reviewRequired === true;
  const trimmedNotes = reviewNotes.trim();

  const disabledReason = useMemo(() => {
    if (!isAdminOrSuperAdmin) return "只有 admin 或 super_admin 可以执行人工复核。";
    if (!isPublished) return `当前状态为 ${tool.status}，不能执行复核。`;
    if (!isReviewRequired) return "工具内容已是最新复核状态，无须再次复核。";
    if (!trimmedNotes) return "请填写人工复核备注后再提交。";
    return null;
  }, [isPublished, isReviewRequired, isAdminOrSuperAdmin, trimmedNotes, tool.status]);

  async function handleReview() {
    setError(null);
    setMessage(null);

    if (disabledReason) {
      setError(disabledReason);
      return;
    }

    if (!window.confirm(CONFIRM_MESSAGE)) {
      return;
    }

    setIsReviewing(true);
    try {
      const result = await markReviewedAdminTool(tool.id, {
        confirm: true,
        reviewNotes: trimmedNotes,
      });
      setMessage(`复核成功，复核完成时间：${result.lastReviewedAt}。`);
      setReviewNotes("");
      router.refresh();
    } catch (reviewError) {
      setError(
        reviewError instanceof ApiError
          ? reviewError.message
          : "复核提交失败，请稍后重试。",
      );
    } finally {
      setIsReviewing(false);
    }
  }

  // Only render when the tool is published and requires review
  if (!isPublished || !isReviewRequired) {
    return null;
  }

  return (
    <section className="grid gap-4 rounded-lg border border-amber-200 bg-amber-50/50 p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="grid gap-1">
          <div className="flex items-center gap-2 text-amber-950">
            <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <p className="text-sm font-semibold">质量控制警示</p>
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-amber-950">
            该已发布工具有发布后编辑，尚未人工复核。
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-amber-900">
            此工具已被管理员编辑修改，但最近的修改尚未经过交叉复核审核。请主管（Admin 或 Super Admin）在下方填写复核说明并清除待复核状态。
          </p>
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium",
            disabledReason
              ? "border-amber-200 bg-amber-100/50 text-amber-900"
              : "border-amber-300 bg-amber-100 text-amber-950",
          )}
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          {disabledReason ? "待主管复核" : "可提交复核"}
        </div>
      </div>

      {isAdminOrSuperAdmin ? (
        <label className="grid gap-2">
          <span className="text-sm font-medium text-amber-950">
            人工复核备注（必填）
          </span>
          <textarea
            value={reviewNotes}
            onChange={(event) => setReviewNotes(event.target.value)}
            rows={4}
            className="min-h-28 rounded-md border border-amber-300 bg-card px-3 py-2 text-sm leading-6 shadow-sm outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20"
            placeholder="说明复核细节，例如：已核对官网 URL、价格类型、FAQ 均正确。"
          />
        </label>
      ) : (
        <div className="rounded-lg border border-amber-200 bg-amber-100/50 px-4 py-3 text-sm text-amber-900">
          🔒 您目前以 Editor 角色登录，无人工复核确认权限。请联系主管（Admin 或 Super Admin）进行交叉审核。
        </div>
      )}

      <div className="rounded-lg border border-amber-200 bg-amber-100/40 px-4 py-3 text-sm leading-6 text-amber-900">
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

      {isAdminOrSuperAdmin ? (
        <div>
          <Button
            type="button"
            onClick={handleReview}
            disabled={Boolean(disabledReason) || isReviewing}
            className="gap-2 bg-amber-600 text-white hover:bg-amber-700"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {isReviewing ? "提交中..." : "确认已复核"}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
