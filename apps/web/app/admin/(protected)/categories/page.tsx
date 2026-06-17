import { CategoryManager } from "@/components/admin/category-manager";
import { getCategories } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">分类管理</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">分类列表</h2>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
