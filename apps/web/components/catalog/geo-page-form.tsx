"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import type {
  GeoPageDetail,
  GeoPageMutationPayload,
  GeoPageStatus,
  GeoPageType,
  ToolListItem,
} from "@/lib/api";
import { createGeoPage, updateGeoPage } from "@/lib/api";

const geoPageTypes = [
  "scenario",
  "best_tools",
  "alternatives",
  "comparison",
  "guide",
  "faq",
] as const;
const geoPageStatuses = ["draft", "published", "archived"] as const;

const geoPageFormSchema = z.object({
  title: z.string().min(1, "请输入标题"),
  slug: z.string().min(1, "请输入 slug"),
  type: z.enum(geoPageTypes),
  status: z.enum(geoPageStatuses),
  summary: z.string().min(1, "请输入摘要"),
  answerSnippet: z.string().min(1, "请输入一句话答案"),
  content: z.string().min(1, "请输入正文"),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  sortOrder: z.number().int().optional(),
  faqs: z.array(
    z.object({
      question: z.string().optional(),
      answer: z.string().optional(),
    }),
  ),
  tools: z.array(
    z.object({
      toolId: z.string(),
      reason: z.string().optional(),
      isRecommended: z.boolean().optional(),
    }),
  ),
});

type GeoPageFormValues = z.infer<typeof geoPageFormSchema>;

const fieldClass =
  "h-11 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20";
const textAreaClass =
  "min-h-28 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20";

function emptyToNull(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function getDefaultValues(page?: GeoPageDetail): GeoPageFormValues {
  return {
    title: page?.title ?? "",
    slug: page?.slug ?? "",
    type: page?.type ?? "scenario",
    status: page?.status ?? "draft",
    summary: page?.summary ?? "",
    answerSnippet: page?.answerSnippet ?? "",
    content: page?.content ?? "",
    seoTitle: page?.seoTitle ?? "",
    seoDescription: page?.seoDescription ?? "",
    sortOrder: page?.sortOrder ?? 0,
    faqs: page?.faqs.length
      ? page.faqs.map((faq) => ({
          question: faq.question,
          answer: faq.answer,
        }))
      : [{ question: "", answer: "" }],
    tools:
      page?.tools.map((item) => ({
        toolId: item.tool.id,
        reason: item.reason ?? "",
        isRecommended: item.isRecommended,
      })) ?? [],
  };
}

function toPayload(values: GeoPageFormValues): GeoPageMutationPayload {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    type: values.type as GeoPageType,
    status: values.status as GeoPageStatus,
    summary: values.summary.trim(),
    answerSnippet: values.answerSnippet.trim(),
    content: values.content.trim(),
    seoTitle: emptyToNull(values.seoTitle),
    seoDescription: emptyToNull(values.seoDescription),
    sortOrder: values.sortOrder ?? 0,
    faqs: values.faqs
      .map((faq, sortOrder) => ({
        question: faq.question?.trim() ?? "",
        answer: faq.answer?.trim() ?? "",
        sortOrder,
      }))
      .filter((faq) => faq.question && faq.answer),
    tools: values.tools.map((tool, sortOrder) => ({
      toolId: tool.toolId,
      reason: emptyToNull(tool.reason),
      sortOrder,
      isRecommended: Boolean(tool.isRecommended),
    })),
  };
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="text-xs text-rose-700">{error}</span> : null}
    </label>
  );
}

export function GeoPageForm({
  mode,
  page,
  tools,
}: {
  mode: "create" | "edit";
  page?: GeoPageDetail;
  tools: ToolListItem[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<GeoPageFormValues>({
    resolver: zodResolver(geoPageFormSchema),
    defaultValues: getDefaultValues(page),
  });
  const faqFields = useFieldArray({ control: form.control, name: "faqs" });
  const selectedTools =
    useWatch({ control: form.control, name: "tools" }) ?? [];

  function toggleTool(toolId: string, checked: boolean) {
    const current = form.getValues("tools");
    form.setValue(
      "tools",
      checked
        ? [...current, { toolId, reason: "", isRecommended: false }]
        : current.filter((item) => item.toolId !== toolId),
      { shouldDirty: true },
    );
  }

  async function onSubmit(values: GeoPageFormValues) {
    setMessage(null);
    setSubmitError(null);

    try {
      if (mode === "create") {
        await createGeoPage(toPayload(values));
        router.push("/admin/geo-pages");
        router.refresh();
        return;
      }

      if (!page) throw new Error("缺少 GEO 页面数据");
      await updateGeoPage(page.id, toPayload(values));
      setMessage("保存成功");
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "保存失败");
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="grid gap-6 rounded-lg border border-border bg-card p-5 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="title" error={form.formState.errors.title?.message}>
          <input className={fieldClass} {...form.register("title")} />
        </Field>
        <Field label="slug" error={form.formState.errors.slug?.message}>
          <input className={fieldClass} {...form.register("slug")} />
        </Field>
        <Field label="type">
          <select className={fieldClass} {...form.register("type")}>
            {geoPageTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field label="status">
          <select className={fieldClass} {...form.register("status")}>
            {geoPageStatuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field label="sortOrder">
          <input
            type="number"
            className={fieldClass}
            {...form.register("sortOrder", { valueAsNumber: true })}
          />
        </Field>
      </div>

      <Field label="summary" error={form.formState.errors.summary?.message}>
        <textarea className={textAreaClass} {...form.register("summary")} />
      </Field>
      <Field
        label="answerSnippet"
        error={form.formState.errors.answerSnippet?.message}
      >
        <textarea className={textAreaClass} {...form.register("answerSnippet")} />
      </Field>
      <Field label="content" error={form.formState.errors.content?.message}>
        <textarea className="min-h-56 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20" {...form.register("content")} />
      </Field>

      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">FAQ</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => faqFields.append({ question: "", answer: "" })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            添加 FAQ
          </Button>
        </div>
        {faqFields.fields.map((field, index) => (
          <div
            key={field.id}
            className="grid gap-3 rounded-lg border border-border bg-background p-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">FAQ {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => faqFields.remove(index)}
                aria-label="删除 FAQ"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <input
              className={fieldClass}
              placeholder="question"
              {...form.register(`faqs.${index}.question`)}
            />
            <textarea
              className={textAreaClass}
              placeholder="answer"
              {...form.register(`faqs.${index}.answer`)}
            />
          </div>
        ))}
      </section>

      <section className="grid gap-3">
        <h2 className="text-base font-semibold">绑定工具</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {tools.map((tool) => {
            const selectedIndex = selectedTools.findIndex(
              (item) => item.toolId === tool.id,
            );
            const checked = selectedIndex >= 0;
            return (
              <div
                key={tool.id}
                className="grid gap-3 rounded-lg border border-border bg-background p-3"
              >
                <label className="flex items-start gap-3 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => toggleTool(tool.id, event.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    {tool.name}
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                      {tool.slug}
                    </span>
                  </span>
                </label>
                {checked ? (
                  <div className="grid gap-2">
                    <input
                      className={fieldClass}
                      placeholder="推荐理由"
                      {...form.register(`tools.${selectedIndex}.reason`)}
                    />
                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        {...form.register(`tools.${selectedIndex}.isRecommended`)}
                      />
                      重点推荐
                    </label>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="seoTitle">
          <input className={fieldClass} {...form.register("seoTitle")} />
        </Field>
        <Field label="seoDescription">
          <textarea className={textAreaClass} {...form.register("seoDescription")} />
        </Field>
      </div>

      {submitError ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {submitError}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {form.formState.isSubmitting ? "保存中" : "保存"}
        </Button>
      </div>
    </form>
  );
}
