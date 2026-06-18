import { notFound } from "next/navigation";

import { PublishQcPanel } from "@/components/catalog/publish-qc-panel";
import { ToolForm } from "@/components/catalog/tool-form";
import { ApiError } from "@/lib/api/client";
import { getCategories, getTags } from "@/lib/api";
import type { Category, PublishQcReport, Tag, ToolDetail } from "@/lib/api";
import {
  getAdminToolPublishQcServer,
  getAdminToolServer,
} from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function EditToolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let data: [ToolDetail, PublishQcReport, Category[], Tag[]];

  try {
    data = await Promise.all([
      getAdminToolServer(id),
      getAdminToolPublishQcServer(id),
      getCategories(),
      getTags(),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const [tool, publishQcReport, categories, tags] = data;

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">工具管理</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          编辑工具
        </h2>
      </div>
      <PublishQcPanel report={publishQcReport} />
      <ToolForm mode="edit" tool={tool} categories={categories} tags={tags} />
    </div>
  );
}
