import Link from "next/link";

import { PublicShell } from "@/components/layout/public-shell";
import { getCategories } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">分类</h1>
        <section className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="rounded-lg border border-border bg-card p-5"
            >
              <h2 className="font-semibold">{category.name}</h2>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {category.slug}
              </p>
            </Link>
          ))}
        </section>
      </main>
    </PublicShell>
  );
}
