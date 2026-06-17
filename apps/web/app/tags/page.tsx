import { PublicShell } from "@/components/layout/public-shell";
import { getTags } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const tags = await getTags();

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">标签</h1>
        <section className="mt-8 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-sm"
            >
              {tag.name}
            </span>
          ))}
        </section>
      </main>
    </PublicShell>
  );
}
