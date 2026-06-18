"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  transitionAdminAiDraft,
  updateAdminAiDraft,
  approveAdminAiDraftAsTool,
  type AiDraftDetail,
  type AiDraftStatus,
  type Category,
  type Tag,
} from "@/lib/api";

type AiDraftDetailPanelProps = {
  draft: AiDraftDetail;
  categories: Category[];
  tags: Tag[];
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

type AiFaqItem = {
  question?: string;
  answer?: string;
};

type AiResultData = {
  name?: string;
  slug?: string;
  website?: string;
  shortDescription?: string;
  whatIs?: string;
  features?: string[];
  useCases?: string[];
  pros?: string[];
  cons?: string[];
  pricingSummary?: string;
  pricingType?: string;
  seoTitle?: string;
  seoDescription?: string;
  categorySuggestions?: string[];
  tagSuggestions?: string[];
  faqs?: AiFaqItem[];
};

type PricingTypeValue = "free" | "freemium" | "paid" | "unknown";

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

export function AiDraftDetailPanel({
  draft,
  categories,
  tags,
}: AiDraftDetailPanelProps) {
  const router = useRouter();
  const [reviewNotes, setReviewNotes] = useState(draft.reviewNotes || "");
  const [isSaving, setIsSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Parse aiResult
  const aiResult = (draft.aiResult || {}) as AiResultData;

  // Initialize matched category
  const initialMatchedCategory = categories.find((cat) =>
    (aiResult.categorySuggestions || []).some(
      (s: string) => s.trim().toLowerCase() === cat.name.trim().toLowerCase(),
    ),
  );

  // Initialize matched tags
  const initialMatchedTags = tags
    .filter((tag) =>
      (aiResult.tagSuggestions || []).some(
        (s: string) =>
          s.trim().toLowerCase() === tag.name.trim().toLowerCase() ||
          s.trim().toLowerCase() === tag.slug.trim().toLowerCase(),
      ),
    )
    .map((t) => t.id);

  // Initialize pricing type
  const matchedPricingType: PricingTypeValue = ["free", "freemium", "paid", "unknown"].includes(
    aiResult.pricingType ?? "",
  )
    ? (aiResult.pricingType as PricingTypeValue)
    : "unknown";

  const [selectedCategoryId, setSelectedCategoryId] = useState(
    initialMatchedCategory?.id || "",
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    initialMatchedTags,
  );
  const [confirmedPricingType, setConfirmedPricingType] = useState<
    PricingTypeValue
  >((matchedPricingType as PricingTypeValue) || "unknown");
  const [confirmedFaqIds, setConfirmedFaqIds] = useState<string[]>([]);
  const [isApproving, setIsApproving] = useState(false);
  const [approvedTool, setApprovedTool] = useState<{
    toolId: string;
    name: string;
    slug: string;
  } | null>(null);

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

      {/* 批准保存为 Tool 草稿控制区 */}
      <section className="grid gap-4 rounded-lg border border-border bg-card p-5">
        <div className="grid gap-1 border-b border-border pb-3">
          <h3 className="text-lg font-semibold tracking-tight">人工确认并保存为 Tool 草稿</h3>
          <p className="text-sm text-muted-foreground">
            确认下述信息，并一键在数据库中创建 `draft` 状态的 Tool 及其相关实体（Content、Seo、FAQ）。
          </p>
        </div>

        {draft.approvedToolId || approvedTool ? (
          <div className="rounded-lg border border-green-200 bg-green-50 p-5 text-sm text-green-800">
            <p className="font-semibold">✓ 审核批准已完成</p>
            <p className="mt-1">
              该 AI Draft 已成功转换为 Tool 草稿：
              <strong className="mx-1">
                {approvedTool?.name || draft.sourceName || "已存工具"}
              </strong>
              (ID: {approvedTool?.toolId || draft.approvedToolId})
            </p>
            <div className="mt-3">
              <Button asChild variant="outline" size="sm" className="bg-white hover:bg-zinc-100">
                <a
                  href={`/admin/tools/${approvedTool?.toolId || draft.approvedToolId}/edit`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  去后台编辑/发布此工具
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">主分类选择 <span className="text-red-500">*</span></label>
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
                >
                  <option value="">-- 选择分类 --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {aiResult.categorySuggestions && (
                  <p className="text-xs text-muted-foreground">
                    AI 建议分类: {aiResult.categorySuggestions.join(" / ")}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">定价模式确认</label>
                <select
                  value={confirmedPricingType}
                  onChange={(e) => setConfirmedPricingType(e.target.value as PricingTypeValue)}
                  className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
                >
                  <option value="unknown">未知 (unknown)</option>
                  <option value="free">免费 (free)</option>
                  <option value="freemium">免费加值 (freemium)</option>
                  <option value="paid">纯付费 (paid)</option>
                </select>
                {aiResult.pricingSummary && (
                  <p className="text-xs text-muted-foreground">
                    AI 提取价格总结: {aiResult.pricingSummary}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">常见问题 FAQ 勾选确认 (默认不写入)</label>
                {aiResult.faqs && aiResult.faqs.length > 0 ? (
                  <div className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3 max-h-48 overflow-y-auto">
                    {aiResult.faqs.map((faq: AiFaqItem, idx: number) => {
                      const faqId = String(idx);
                      const isChecked = confirmedFaqIds.includes(faqId);
                      return (
                        <label key={idx} className="flex items-start gap-2.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setConfirmedFaqIds([...confirmedFaqIds, faqId]);
                              } else {
                                setConfirmedFaqIds(confirmedFaqIds.filter((id) => id !== faqId));
                              }
                            }}
                            className="mt-0.5 rounded border-border"
                          />
                          <div>
                            <p className="font-semibold text-foreground text-left">Q: {faq.question}</p>
                            <p className="mt-0.5 text-left">A: {faq.answer}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">未提取到常见问题，安全跳过。</p>
                )}
              </div>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">标签选择 (多选)</label>
                <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-muted/30 p-3 max-h-72 overflow-y-auto">
                  {tags.map((tag) => {
                    const isChecked = selectedTagIds.includes(tag.id);
                    return (
                      <label key={tag.id} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedTagIds([...selectedTagIds, tag.id]);
                            } else {
                              setSelectedTagIds(selectedTagIds.filter((id) => id !== tag.id));
                            }
                          }}
                          className="rounded border-border"
                        />
                        <span>{tag.name}</span>
                      </label>
                    );
                  })}
                </div>
                {aiResult.tagSuggestions && (
                  <p className="text-xs text-muted-foreground font-mono text-left">
                    AI 建议标签: {aiResult.tagSuggestions.join(", ")}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {!(draft.approvedToolId || approvedTool) && (
          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="button"
              disabled={
                isApproving ||
                !selectedCategoryId ||
                ["rejected", "duplicate", "blocked_risk"].includes(draft.status)
              }
              onClick={async () => {
                setIsApproving(true);
                setError(null);
                setMessage(null);
                try {
                  const res = await approveAdminAiDraftAsTool(draft.id, {
                    categoryId: selectedCategoryId,
                    tagIds: selectedTagIds,
                    confirmedPricingType,
                    confirmedFaqIds,
                    reviewNotes,
                  });
                  setApprovedTool(res);
                  setMessage(`✓ AI Draft 已成功转换为 Tool 草稿：${res.name}`);
                  router.refresh();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "保存为 Tool 草稿失败");
                } finally {
                  setIsApproving(false);
                }
              }}
              className="bg-green-600 hover:bg-green-700 text-white font-medium px-5"
            >
              {isApproving ? "保存中..." : "确认并保存为 Tool 草稿"}
            </Button>
          </div>
        )}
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
