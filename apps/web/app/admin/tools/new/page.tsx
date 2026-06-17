import { ToolForm } from "@/components/catalog/tool-form";
import { getCategories, getTags } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function NewToolPage() {
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">工具管理</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          新增工具
        </h2>
      </div>
      <ToolForm mode="create" categories={categories} tags={tags} />
    </div>
  );
}
