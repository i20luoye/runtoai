import type { PricingType, ToolStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

const statusLabels: Record<ToolStatus, string> = {
  draft: "草稿",
  pending_review: "待审核",
  published: "已发布",
  rejected: "已拒绝",
  archived: "已归档",
};

const pricingLabels: Record<PricingType, string> = {
  free: "免费",
  freemium: "免费增值",
  paid: "付费",
  unknown: "未知",
};

const statusTone: Record<ToolStatus, string> = {
  draft: "border-border bg-secondary text-muted-foreground",
  pending_review: "border-amber-200 bg-amber-50 text-amber-800",
  published: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
  archived: "border-zinc-200 bg-zinc-100 text-zinc-700",
};

export function StatusBadge({ status }: { status: ToolStatus }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full border px-2.5 text-xs font-medium",
        statusTone[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

export function PricingBadge({ pricingType }: { pricingType: PricingType }) {
  return (
    <span className="inline-flex h-7 items-center rounded-full border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground">
      {pricingLabels[pricingType]}
    </span>
  );
}

export { pricingLabels, statusLabels };
