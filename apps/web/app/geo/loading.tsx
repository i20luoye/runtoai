import { PublicShell } from "@/components/layout/public-shell";

export default function GeoLoading() {
  return (
    <PublicShell>
      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-10 w-80 rounded-lg bg-secondary" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-52 rounded-lg border border-border bg-card" />
          ))}
        </div>
      </main>
    </PublicShell>
  );
}
