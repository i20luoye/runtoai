import { PublicShell } from "@/components/layout/public-shell";

export default function ToolsLoading() {
  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-48 rounded-lg bg-secondary" />
        <div className="mt-8 h-20 rounded-lg bg-card" />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 rounded-lg border border-border bg-card"
            />
          ))}
        </div>
      </main>
    </PublicShell>
  );
}
