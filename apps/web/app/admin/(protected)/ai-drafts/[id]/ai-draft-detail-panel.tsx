"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  transitionAdminAiDraft,
  updateAdminAiDraft,
  type AiDraftDetail,
  type AiDraftStatus,
} from "@/lib/api";

type AiDraftDetailPanelProps = {
  draft: AiDraftDetail;
};

type TransitionAction = {
  action:
    | "start-review"
    | "needs-rewrite"
    | "reject"
    | "mark-duplicate"
    | "block-risk"
    | "return-to-pending";
  label: string;
  from: AiDraftStatus[];
};

const transitionActions: TransitionAction[] = [
  { action: "start-review", label: "开始审核", from: ["pending_review", "needs_rewrite"] },
  { action: "needs-rewrite", label: "需要重写", from: ["in_review"] },
  { action: "reject", label: "拒绝", from: ["pending_review", "in_review", "needs_rewrite", "blocked_risk", "duplicate"] },
  { action: "mark-duplicate", label: "标记重复", from: ["pending_review", "in_review"] },
  { action: "block-risk", label: "阻断风险", from: ["pending_review", "in_review"] },
  { action: "return-to-pending", label: "返回待审核", from: ["in_review"] },
];

function prettyJson(value: unknown) {
  if (value === null || value === undefined) return "-";
  return JSON.stringify(value, null, 2);
}

export function AiDraftDetailPanel({ draft }: AiDraftDetailPanelProps) {
  const router = useRouter();
  const [reviewNotes, setReviewNotes] = useState(draft.reviewNotes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const availableActions = transitionActions.filter((item) =>
    item.from.includes(draft.status),
  );

  async function saveNotes() {
    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      await updateAdminAiDraft(draft.id, { reviewNotes });
      setMessage("审核备注已保存");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  }

  async function runTransition(action: (typeof transitionActions)[number]["action"]) {
    setBusyAction(action);
    setError(null);
    setMessage(null);

    try {
      await transitionAdminAiDraft(draft.id, action, { reviewNotes });
      setMessage("状态已更新");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "状态流转失败");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/ai-drafts">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            返回队列
          </Link>
        </Button>
        <Button type="button" variant="outline" disabled>
          保存为 Tool 草稿将在 Phase 9B2 实现
        </Button>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      ) : null}

      <section className="grid gap-4 rounded-lg border border-border bg-card p-5 lg:grid-cols-4">
        <Meta label="状态" value={draft.status} />
        <Meta label="置信度" value={draft.aiConfidenceScore ?? "-"} />
        <Meta label="AI 编辑量" value={draft.aiManualEditLevel || "-"} />
        <Meta label="人工 ready" value={draft.draftReadiness || "-"} />
        <Meta label="来源" value={draft.sourceType} />
        <Meta label="模型" value={draft.aiModel || "-"} />
        <Meta label="Prompt 版本" value={draft.promptVersion || "-"} />
        <Meta label="lowInfoMode" value={draft.lowInfoMode ? "true" : "false"} />
      </section>

      <section className="grid gap-4 rounded-lg border border-border bg-card p-5">
        <div className="grid gap-1">
          <h3 className="text-lg font-semibold tracking-tight">审核备注</h3>
          <p className="text-sm text-muted-foreground">
            备注只服务于 AI Draft 审核队列，不会写入 Tool。
          </p>
        </div>
        <textarea
          value={reviewNotes}
          onChange={(event) => setReviewNotes(event.target.value)}
          rows={4}
          className="rounded-lg border border-border bg-card p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="记录重写原因、拒绝原因、重复判断或风险说明"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={saveNotes} disabled={isSaving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSaving ? "保存中..." : "保存备注"}
          </Button>
          {availableActions.map((item) => (
            <Button
              key={item.action}
              type="button"
              variant="outline"
              disabled={busyAction !== null}
              onClick={() => runTransition(item.action)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {busyAction === item.action ? "处理中..." : item.label}
            </Button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <JsonPanel title="AI 结构化结果" value={draft.aiResult} />
        <JsonPanel title="字段审核记录" value={draft.fieldReviews} />
        <JsonPanel title="riskFlags" value={draft.riskFlags} />
        <JsonPanel title="uncertainFields" value={draft.uncertainFields} />
      </section>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="grid gap-1">
      <span className="text-xs font-medium uppercase text-muted-foreground">
        {label}
      </span>
      <span className="break-words text-sm font-medium">{value}</span>
    </div>
  );
}

function JsonPanel({ title, value }: { title: string; value: unknown }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <pre className="mt-3 max-h-[32rem] overflow-auto rounded-md bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
        {prettyJson(value)}
      </pre>
    </div>
  );
}
