import { AlertTriangle, CheckCircle2, CircleSlash } from "lucide-react";

import type { PublishQcItem, PublishQcReport } from "@/lib/api";
import { cn } from "@/lib/utils";

function QcItemList({
  items,
  tone,
}: {
  items: PublishQcItem[];
  tone: "blocker" | "warning" | "pass";
}) {
  const toneClass = {
    blocker: "border-rose-200 bg-rose-50 text-rose-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    pass: "border-emerald-200 bg-emerald-50 text-emerald-900",
  }[tone];

  if (!items.length) {
    return (
      <div className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted-foreground">
        暂无检查项
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      {items.map((item) => (
        <div
          key={item.key}
          className={cn("rounded-lg border px-4 py-3", toneClass)}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">{item.label}</span>
            <span className="rounded-full bg-white/70 px-2 py-0.5 text-[11px] font-medium">
              {item.key}
            </span>
            {item.field ? (
              <span className="text-xs opacity-75">{item.field}</span>
            ) : null}
          </div>
          <p className="mt-1 text-sm leading-6">{item.message}</p>
        </div>
      ))}
    </div>
  );
}

export function PublishQcPanel({ report }: { report: PublishQcReport }) {
  return (
    <section className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">发布前 QC 检查</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            Tool 草稿风险报告
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            QC 结果是人工发布的服务端 gate。最终发布仍需 super_admin
            二次确认，存在 blocker 时后端会拒绝发布。
          </p>
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium",
            report.canPublish
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800",
          )}
        >
          {report.canPublish ? (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <CircleSlash className="h-4 w-4" aria-hidden="true" />
          )}
          {report.canPublish ? "QC 未发现 blocker" : "存在发布 blocker"}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
          <p className="text-xs font-medium uppercase text-rose-700">
            Blockers
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-rose-900">
            {report.blockerCount}
          </p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs font-medium uppercase text-amber-700">
            Warnings
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-amber-900">
            {report.warningCount}
          </p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
          <p className="text-xs font-medium uppercase text-emerald-700">
            Passed
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-900">
            {report.passCount}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
        <div className="flex gap-2">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>
            `canPublish` 只是 QC 计算结果，不代表系统自动发布。9B6
            仅开放最小人工发布动作，发布时后端会重新执行 QC 并写入
            AdminLog。
          </p>
        </div>
      </div>

      <div className="grid gap-5">
        <section className="grid gap-3">
          <h3 className="text-base font-semibold text-rose-900">Blockers</h3>
          <QcItemList items={report.blockers} tone="blocker" />
        </section>

        <section className="grid gap-3">
          <h3 className="text-base font-semibold text-amber-900">Warnings</h3>
          <QcItemList items={report.warnings} tone="warning" />
        </section>

        <details className="rounded-lg border border-border bg-background">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
            Passed checks
          </summary>
          <div className="border-t border-border p-4">
            <QcItemList items={report.passed} tone="pass" />
          </div>
        </details>
      </div>
    </section>
  );
}
