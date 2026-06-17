import { ToolCard } from "@/components/catalog/tool-card";
import { PublicShell } from "@/components/layout/public-shell";
import { getTools } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ToolsPage() {
  const tools = await getTools();

  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-primary">Tools</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            AI 工具列表
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            这里仅展示已发布的工具，数据来自 RunToAI API。
          </p>
        </div>
        {tools.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </section>
        ) : (
          <section className="rounded-lg border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            暂无已发布工具
          </section>
        )}
      </main>
    </PublicShell>
  );
}
