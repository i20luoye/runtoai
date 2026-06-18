import { notFound } from "next/navigation";

import { getAdminAiDraftServer } from "@/lib/api/server";
import { getCategories, getTags } from "@/lib/api";
import { AiDraftDetailPanel } from "./ai-draft-detail-panel";

export const dynamic = "force-dynamic";

type AiDraftDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminAiDraftDetailPage({
  params,
}: AiDraftDetailPageProps) {
  const { id } = await params;
  let draft: Awaited<ReturnType<typeof getAdminAiDraftServer>>;

  try {
    draft = await getAdminAiDraftServer(id);
  } catch {
    notFound();
  }

  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">AI 草稿审核</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          {draft.sourceName || "AI Draft 详情"}
        </h2>
      </div>
      <AiDraftDetailPanel draft={draft} categories={categories} tags={tags} />
    </div>
  );
}
