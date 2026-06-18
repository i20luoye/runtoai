import type { Metadata } from "next";

import { PublicShell } from "@/components/layout/public-shell";
import { getCategories, getTags } from "@/lib/api";
import { SubmitForm } from "./submit-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "提交 AI 工具 - RunToAI",
  description:
    "向 RunToAI 提交你发现的好用 AI 工具，我们会在人工审核后将其收录至对应分类。",
};

export default async function SubmitPage() {
  // Concurrent loading on SSR for better performance and SEO indexing
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

  return (
    <PublicShell>
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="text-center mb-10">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            提交 AI 工具
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            如果你发现了好用、有特色的 AI 工具，可以提交给 RunToAI。
            <br />
            <strong className="text-foreground">注意：提交不代表一定收录，RunToAI 团队会进行人工审核。</strong>
          </p>
        </section>

        <SubmitForm categories={categories} tags={tags} />
      </main>
    </PublicShell>
  );
}
