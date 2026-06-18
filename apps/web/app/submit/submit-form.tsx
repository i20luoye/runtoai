"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { submitToolPublic } from "@/lib/api";
import type { Category, Tag, PricingType } from "@/lib/api";

type SubmitFormProps = {
  categories: Category[];
  tags: Tag[];
};

export function SubmitForm({ categories, tags }: SubmitFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    websiteUrl: "",
    tagline: "",
    description: "",
    logoUrl: "",
    pricingType: "unknown",
    categoryId: "",
    selectedTagIds: [] as string[],
    submitterName: "",
    submitterEmail: "",
    submitterNote: "",
    websiteTitle: "", // honeypot
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTagChange = (tagId: string, checked: boolean) => {
    setFormData((prev) => {
      const tagIds = checked
        ? [...prev.selectedTagIds, tagId]
        : prev.selectedTagIds.filter((id) => id !== tagId);
      return {
        ...prev,
        selectedTagIds: tagIds,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    // Validate URLs
    if (!formData.websiteUrl.startsWith("http://") && !formData.websiteUrl.startsWith("https://")) {
      setSubmitError("工具官网地址必须以 http:// 或 https:// 开头");
      setIsSubmitting(false);
      return;
    }

    try {
      await submitToolPublic({
        name: formData.name,
        websiteUrl: formData.websiteUrl,
        tagline: formData.tagline || null,
        description: formData.description || null,
        logoUrl: formData.logoUrl || null,
        pricingType: formData.pricingType as PricingType,
        categoryId: formData.categoryId || null,
        tagIds: formData.selectedTagIds,
        submitterName: formData.submitterName || null,
        submitterEmail: formData.submitterEmail || null,
        submitterNote: formData.submitterNote || null,
        websiteTitle: formData.websiteTitle, // honeypot
      });
      setSubmitSuccess(true);
    } catch (err) {
      const apiError = err as { message?: string };
      setSubmitError(apiError.message || "提交失败，请稍后再试");
    } finally {
      setIsSubmitting(false);
    }
  };


  if (submitSuccess) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-16 text-center shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)]">
        <CheckCircle2 className="h-12 w-12 text-primary" />
        <h2 className="mt-4 text-xl font-semibold text-foreground">提交成功</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          非常感谢您的推荐！我们已收到您的投稿。RunToAI 团队会尽快进行人工审核，审核通过后会将工具上架到对应分类。
        </p>
        <Button onClick={() => setSubmitSuccess(false)} variant="outline" className="mt-6">
          再次提交工具
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 rounded-lg border border-border bg-card p-6 shadow-[0_18px_45px_-38px_rgba(17,17,17,0.35)] md:p-8"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium text-foreground">
            工具名称 <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            placeholder="例如: ChatGPT"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="websiteUrl" className="text-sm font-medium text-foreground">
            官网地址 <span className="text-red-500">*</span>
          </label>
          <input
            id="websiteUrl"
            name="websiteUrl"
            type="url"
            value={formData.websiteUrl}
            onChange={handleInputChange}
            required
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            placeholder="例如: https://openai.com"
          />
        </div>
      </div>

      {/* Honeypot field (hidden from human users) */}
      <div style={{ display: "none" }} aria-hidden="true">
        <label htmlFor="websiteTitle">Do not fill this field if you are human</label>
        <input
          id="websiteTitle"
          name="websiteTitle"
          value={formData.websiteTitle}
          onChange={handleInputChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tagline" className="text-sm font-medium text-foreground">
            一句话介绍
          </label>
          <input
            id="tagline"
            name="tagline"
            value={formData.tagline}
            onChange={handleInputChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            placeholder="一句话说明该 AI 工具最核心的功能"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="logoUrl" className="text-sm font-medium text-foreground">
            Logo 地址 (可选)
          </label>
          <input
            id="logoUrl"
            name="logoUrl"
            type="url"
            value={formData.logoUrl}
            onChange={handleInputChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            placeholder="例如: https://example.com/logo.png"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-foreground">
          工具描述 (详细介绍该工具的特色与使用场景)
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows={4}
          className="rounded-lg border border-border bg-card p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="介绍此工具可以解决什么问题，有什么亮点等..."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pricingType" className="text-sm font-medium text-foreground">
            价格类型
          </label>
          <select
            id="pricingType"
            name="pricingType"
            value={formData.pricingType}
            onChange={handleInputChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          >
            <option value="unknown">未知 / 未选择</option>
            <option value="free">免费使用 (Free)</option>
            <option value="freemium">免费加值 (Freemium)</option>
            <option value="paid">收费使用 (Paid)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="categoryId" className="text-sm font-medium text-foreground">
            推荐分类
          </label>
          <select
            id="categoryId"
            name="categoryId"
            value={formData.categoryId}
            onChange={handleInputChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          >
            <option value="">-- 请选择最合适的分类 --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-foreground">推荐标签 (可多选)</label>
        <div className="grid max-h-40 gap-2 overflow-auto rounded-lg border border-border bg-card p-3 sm:grid-cols-3">
          {tags.map((tag) => (
            <label
              key={tag.id}
              className="flex items-center gap-2 rounded-md px-2 py-1 text-xs hover:bg-secondary cursor-pointer"
            >
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary rounded cursor-pointer"
                checked={formData.selectedTagIds.includes(tag.id)}
                onChange={(e) => handleTagChange(tag.id, e.target.checked)}
              />
              <span className="truncate">{tag.name}</span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-border/50" />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="submitterName" className="text-sm font-medium text-foreground">
            您的称呼 (选填)
          </label>
          <input
            id="submitterName"
            name="submitterName"
            value={formData.submitterName}
            onChange={handleInputChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            placeholder="例如: 某工具开发者 / 热心网友"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="submitterEmail" className="text-sm font-medium text-foreground">
            您的邮箱 (选填，审核通过或需补充信息时会联系您)
          </label>
          <input
            id="submitterEmail"
            name="submitterEmail"
            type="email"
            value={formData.submitterEmail}
            onChange={handleInputChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
            placeholder="例如: yourname@example.com"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="submitterNote" className="text-sm font-medium text-foreground">
          补充说明 (可以留言给编辑，比如对该工具的测评心得或收录建议)
        </label>
        <textarea
          id="submitterNote"
          name="submitterNote"
          value={formData.submitterNote}
          onChange={handleInputChange}
          rows={3}
          className="rounded-lg border border-border bg-card p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="说明提交理由..."
        />
      </div>

      {submitError && (
        <div className="rounded-lg border border-red-200 bg-red-50/50 p-3.5 text-sm text-red-600">
          {submitError}
        </div>
      )}

      <Button type="submit" disabled={isSubmitting} className="h-11">
        {isSubmitting ? "正在提交..." : "提交工具"}
        <Send className="ml-2 h-4 w-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
