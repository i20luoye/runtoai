"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import type {
  Category,
  PricingType,
  Tag,
  ToolDetail,
  ToolMutationPayload,
  ToolStatus,
} from "@/lib/api";
import { createTool, updateTool } from "@/lib/api";
import { CategorySelect } from "./category-select";
import { TagSelect } from "./tag-select";

const statuses = [
  "draft",
  "pending_review",
  "published",
  "rejected",
  "archived",
] as const;

const editableStatuses = [
  "draft",
  "pending_review",
  "rejected",
  "archived",
] as const;

const pricingTypes = ["free", "freemium", "paid", "unknown"] as const;

const toolFormSchema = z.object({
  name: z.string().min(1, "请输入工具名称"),
  slug: z.string().min(1, "请输入 slug"),
  website: z.string().url("请输入有效官网地址"),
  logoUrl: z.string().optional(),
  shortDescription: z.string().optional(),
  pricingType: z.enum(pricingTypes),
  status: z.enum(statuses),
  categoryIds: z.array(z.string()),
  tagIds: z.array(z.string()),
  whatIs: z.string().optional(),
  features: z.string().optional(),
  pros: z.string().optional(),
  cons: z.string().optional(),
  pricingSummary: z.string().optional(),
  faqs: z.array(
    z.object({
      question: z.string().optional(),
      answer: z.string().optional(),
    }),
  ),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

type ToolFormValues = z.infer<typeof toolFormSchema>;

type ToolFormProps = {
  mode: "create" | "edit";
  tool?: ToolDetail;
  categories: Category[];
  tags: Tag[];
};

const fieldClass =
  "h-11 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20";
const textAreaClass =
  "min-h-28 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20";

function linesToArray(value?: string) {
  return (value ?? "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function arrayToLines(value?: string[]) {
  return (value ?? []).join("\n");
}

function emptyToNull(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function getDefaultValues(tool?: ToolDetail): ToolFormValues {
  return {
    name: tool?.name ?? "",
    slug: tool?.slug ?? "",
    website: tool?.websiteUrl ?? "",
    logoUrl: tool?.logoUrl ?? "",
    shortDescription: tool?.tagline ?? "",
    pricingType: tool?.pricingType ?? "unknown",
    status: tool?.status ?? "draft",
    categoryIds: tool?.categories.map((category) => category.id) ?? [],
    tagIds: tool?.tags.map((tag) => tag.id) ?? [],
    whatIs: tool?.content?.overview ?? "",
    features: arrayToLines(tool?.content?.features),
    pros: arrayToLines(tool?.content?.pros),
    cons: arrayToLines(tool?.content?.cons),
    pricingSummary: tool?.content?.pricingSummary ?? "",
    faqs: tool?.faqs.length
      ? tool.faqs.map((faq) => ({
          question: faq.question,
          answer: faq.answer,
        }))
      : [{ question: "", answer: "" }],
    seoTitle: tool?.seoMeta?.title ?? tool?.name ?? "",
    seoDescription: tool?.seoMeta?.description ?? "",
  };
}

function toPayload(values: ToolFormValues): ToolMutationPayload {
  const faqs = values.faqs
    .map((faq, sortOrder) => ({
      question: faq.question?.trim() ?? "",
      answer: faq.answer?.trim() ?? "",
      sortOrder,
    }))
    .filter((faq) => faq.question && faq.answer);

  return {
    name: values.name.trim(),
    slug: values.slug.trim(),
    websiteUrl: values.website.trim(),
    logoUrl: emptyToNull(values.logoUrl),
    tagline: emptyToNull(values.shortDescription),
    description: emptyToNull(values.shortDescription),
    pricingType: values.pricingType as PricingType,
    status: values.status as ToolStatus,
    categoryIds: values.categoryIds,
    tagIds: values.tagIds,
    content: {
      overview: emptyToNull(values.whatIs),
      features: linesToArray(values.features),
      pros: linesToArray(values.pros),
      cons: linesToArray(values.cons),
      pricingSummary: emptyToNull(values.pricingSummary),
    },
    faqs,
    seoMeta: {
      title: values.seoTitle?.trim() || values.name.trim(),
      description: emptyToNull(values.seoDescription),
      keywords: [],
    },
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

export function ToolForm({ mode, tool, categories, tags }: ToolFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<ToolFormValues>({
    resolver: zodResolver(toolFormSchema),
    defaultValues: getDefaultValues(tool),
  });

  const faqFields = useFieldArray({
    control: form.control,
    name: "faqs",
  });

  async function onSubmit(values: ToolFormValues) {
    setMessage(null);
    setSubmitError(null);

    try {
      if (mode === "create") {
        await createTool(toPayload(values));
        router.push("/admin/tools");
        router.refresh();
        return;
      }

      if (!tool) {
        throw new Error("缺少工具数据");
      }

      await updateTool(tool.id, toPayload(values));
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
        <Field label="name" error={form.formState.errors.name?.message}>
          <input className={fieldClass} {...form.register("name")} />
        </Field>
        <Field label="slug" error={form.formState.errors.slug?.message}>
          <input className={fieldClass} {...form.register("slug")} />
        </Field>
        <Field label="website" error={form.formState.errors.website?.message}>
          <input className={fieldClass} {...form.register("website")} />
        </Field>
        <Field label="logoUrl" error={form.formState.errors.logoUrl?.message}>
          <input className={fieldClass} {...form.register("logoUrl")} />
        </Field>
        <Field label="pricingType">
          <select className={fieldClass} {...form.register("pricingType")}>
            {pricingTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field label="status">
          <select className={fieldClass} {...form.register("status")}>
            {tool?.status === "published" ? (
              <option value="published">
                published (已发布，使用发布面板管理)
              </option>
            ) : null}
            {editableStatuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="shortDescription">
        <textarea className={textAreaClass} {...form.register("shortDescription")} />
      </Field>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="categories">
          <Controller
            control={form.control}
            name="categoryIds"
            render={({ field }) => (
              <CategorySelect
                categories={categories}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>
        <Field label="tags">
          <Controller
            control={form.control}
            name="tagIds"
            render={({ field }) => (
              <TagSelect tags={tags} value={field.value} onChange={field.onChange} />
            )}
          />
        </Field>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="whatIs">
          <textarea className={textAreaClass} {...form.register("whatIs")} />
        </Field>
        <Field label="pricingSummary">
          <textarea className={textAreaClass} {...form.register("pricingSummary")} />
        </Field>
        <Field label="features">
          <textarea className={textAreaClass} {...form.register("features")} />
        </Field>
        <Field label="pros">
          <textarea className={textAreaClass} {...form.register("pros")} />
        </Field>
        <Field label="cons">
          <textarea className={textAreaClass} {...form.register("cons")} />
        </Field>
      </div>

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
        <div className="grid gap-3">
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
