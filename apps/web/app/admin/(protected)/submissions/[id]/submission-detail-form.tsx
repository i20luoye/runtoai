"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Archive, Wrench, CheckCircle } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  updateAdminSubmission,
  convertSubmissionToTool,
  archiveSubmission,
} from "@/lib/api";
import type { ToolSubmissionDetail, Category, PricingType } from "@/lib/api";


type SubmissionDetailFormProps = {
  submission: ToolSubmissionDetail;
  categories: Category[];
};

export function SubmissionDetailForm({
  submission,
  categories,
}: SubmissionDetailFormProps) {
  const router = useRouter();
  const [data, setData] = useState({
    name: submission.name,
    slug: submission.slug || "",
    websiteUrl: submission.websiteUrl,
    logoUrl: submission.logoUrl || "",
    tagline: submission.tagline || "",
    description: submission.description || "",
    pricingType: submission.pricingType || "unknown",
    categoryId: submission.categoryId || "",
    submitterName: submission.submitterName || "",
    submitterEmail: submission.submitterEmail || "",
    submitterNote: submission.submitterNote || "",
    adminNote: submission.adminNote || "",
    status: submission.status,
  });


  const [isSaving, setIsSaving] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      await updateAdminSubmission(submission.id, {
        name: data.name,
        slug: data.slug || null,
        websiteUrl: data.websiteUrl,
        logoUrl: data.logoUrl || null,
        tagline: data.tagline || null,

        description: data.description || null,
        pricingType: data.pricingType as PricingType,
        categoryId: data.categoryId || null,
        submitterName: data.submitterName || null,
        submitterEmail: data.submitterEmail || null,
        submitterNote: data.submitterNote || null,
        adminNote: data.adminNote || null,
        status: data.status,
      });

      setSuccessMsg("保存成功！");
      router.refresh();
    } catch (err) {
      const apiError = err as { message?: string };
      setError(apiError.message || "更新失败，请重试");
    } finally {
      setIsSaving(false);
    }
  };


  const handleArchive = async () => {
    if (!window.confirm("确定要归档此投稿吗？")) return;
    setIsArchiving(true);
    setError(null);

    try {
      await archiveSubmission(submission.id);
      setData((prev) => ({ ...prev, status: "archived" }));
      setSuccessMsg("投稿已归档！");
      router.refresh();
    } catch (err) {
      const apiError = err as { message?: string };
      setError(apiError.message || "归档失败，请重试");
    } finally {
      setIsArchiving(false);
    }
  };


  const handleConvertToTool = async () => {
    if (!window.confirm("确定要将此投稿转换为 Tool 草稿吗？转换后会自动生成一个 draft 状态的工具。")) return;
    setIsConverting(true);
    setError(null);

    try {
      const tool = await convertSubmissionToTool(submission.id);
      setSuccessMsg("转换成功！正在跳转至工具编辑页...");
      router.refresh();
      setTimeout(() => {
        router.push(`/admin/tools/${tool.id}/edit`);
      }, 1500);
    } catch (err) {
      const apiError = err as { message?: string };
      setError(apiError.message || "转换失败，请重试");
    } finally {
      setIsConverting(false);
    }
  };


  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/submissions">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            返回投稿列表
          </Link>
        </Button>
        <div className="flex gap-2">
          {data.status !== "archived" && data.status !== "converted" && (
            <Button
              type="button"
              variant="outline"
              disabled={isArchiving || isSaving || isConverting}
              onClick={handleArchive}
            >
              <Archive className="h-4 w-4" aria-hidden="true" />
              归档
            </Button>
          )}
          {data.status !== "converted" ? (
            <Button
              type="button"
              disabled={isConverting || isSaving || isArchiving}
              onClick={handleConvertToTool}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {isConverting ? "正在转换..." : "转换为工具草稿"}
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link href={`/admin/tools/${submission.convertedToolId}/edit`}>
                <CheckCircle className="h-4 w-4 text-green-600" aria-hidden="true" />
                查看关联工具 (已转换)
              </Link>
            </Button>

          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-600">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-6 rounded-lg border border-border bg-card p-6">
        <h3 className="text-lg font-semibold tracking-tight">投稿基本信息</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">工具名称</label>
            <input
              name="name"
              value={data.name}
              onChange={handleChange}
              required
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">自定义 Slug (转换时参考，冲突时自动追加后缀)</label>
            <input
              name="slug"
              value={data.slug}
              onChange={handleChange}
              placeholder="留空则转换时根据名称自动生成"
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm font-mono outline-none focus:border-primary focus:ring-2"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">官网地址</label>
            <input
              name="websiteUrl"
              value={data.websiteUrl}
              onChange={handleChange}
              type="url"
              required
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">Logo 地址</label>
            <input
              name="logoUrl"
              value={data.logoUrl}
              onChange={handleChange}
              type="url"
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">一句话介绍</label>
          <input
            name="tagline"
            value={data.tagline}
            onChange={handleChange}
            className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">工具描述</label>
          <textarea
            name="description"
            value={data.description}
            onChange={handleChange}
            rows={5}
            className="rounded-lg border border-border bg-card p-3 text-sm outline-none focus:border-primary focus:ring-2"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">价格类型</label>
            <select
              name="pricingType"
              value={data.pricingType}
              onChange={handleChange}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
            >
              <option value="unknown">unknown</option>
              <option value="free">free</option>
              <option value="freemium">freemium</option>
              <option value="paid">paid</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">推荐分类</label>
            <select
              name="categoryId"
              value={data.categoryId}
              onChange={handleChange}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
            >
              <option value="">未分类</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">处理状态</label>
            <select
              name="status"
              value={data.status}
              onChange={handleChange}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary focus:ring-2"
            >
              <option value="pending">pending</option>
              <option value="reviewing">reviewing</option>
              <option value="approved">approved</option>
              <option value="rejected">rejected</option>
              <option value="converted">converted</option>
              <option value="archived">archived</option>
            </select>
          </div>
        </div>

        <hr className="border-border/50" />

        <h3 className="text-lg font-semibold tracking-tight">提交者信息与备注</h3>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">提交者称呼</label>
            <input
              name="submitterName"
              value={data.submitterName}
              onChange={handleChange}
              disabled
              className="h-10 rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground outline-none cursor-not-allowed"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">提交者邮箱</label>
            <input
              name="submitterEmail"
              value={data.submitterEmail}
              onChange={handleChange}
              disabled
              className="h-10 rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground outline-none cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">提交者留言</label>
          <textarea
            name="submitterNote"
            value={data.submitterNote}
            onChange={handleChange}
            disabled
            rows={3}
            className="rounded-lg border border-border bg-muted/50 p-3 text-sm text-muted-foreground outline-none cursor-not-allowed"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">管理员内部备注 (adminNote)</label>
          <textarea
            name="adminNote"
            value={data.adminNote}
            onChange={handleChange}
            rows={3}
            className="rounded-lg border border-border bg-card p-3 text-sm outline-none focus:border-primary focus:ring-2"
            placeholder="仅管理员内部可见，可记录审核意见或不予收录原因"
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-border/50 pt-4">
          <Button type="submit" disabled={isSaving || isConverting || isArchiving} className="w-28">
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSaving ? "保存中..." : "保存修改"}
          </Button>
        </div>
      </form>
    </div>
  );
}
