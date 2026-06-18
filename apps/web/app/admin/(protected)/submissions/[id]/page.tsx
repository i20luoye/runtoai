import { notFound } from "next/navigation";

import { getCategories } from "@/lib/api";
import { getAdminSubmissionServer } from "@/lib/api/server";
import { SubmissionDetailForm } from "./submission-detail-form";

export const dynamic = "force-dynamic";

type EditSubmissionProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminSubmissionDetailPage({
  params,
}: EditSubmissionProps) {
  const { id } = await params;
  let submission: Awaited<ReturnType<typeof getAdminSubmissionServer>>;
  let categories: Awaited<ReturnType<typeof getCategories>>;

  try {
    const data = await Promise.all([
      getAdminSubmissionServer(id),
      getCategories(),
    ]);
    submission = data[0];
    categories = data[1];
  } catch {
    notFound();
  }

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">工具投稿</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          处理工具投稿
        </h2>
      </div>
      <SubmissionDetailForm submission={submission} categories={categories} />
    </div>
  );
}
