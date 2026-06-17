import { TagManager } from "@/components/admin/tag-manager";
import { getTags } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const tags = await getTags();

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">标签管理</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">标签列表</h2>
      </div>
      <TagManager tags={tags} />
    </div>
  );
}
