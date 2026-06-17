import { notFound } from "next/navigation";

import { ToolForm } from "@/components/catalog/tool-form";
import { ApiError } from "@/lib/api/client";
import { getCategories, getTags } from "@/lib/api";
import type { Category, Tag, ToolDetail } from "@/lib/api";
import { getAdminToolServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function EditToolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let data: [ToolDetail, Category[], Tag[]];

  try {
    data = await Promise.all([
      getAdminToolServer(id),
      getCategories(),
      getTags(),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const [tool, categories, tags] = data;

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">工具管理</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          编辑工具
        </h2>
      </div>
      <ToolForm mode="edit" tool={tool} categories={categories} tags={tags} />
    </div>
  );
}
