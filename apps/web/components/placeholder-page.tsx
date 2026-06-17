import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

type PlaceholderPageProps = {
  title: string;
  description: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-7xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="w-full rounded-[2rem] border border-border bg-card p-8 shadow-[0_24px_70px_-56px_rgba(17,17,17,0.45)] md:p-12">
        <p className="text-sm font-medium text-primary">RunToAI</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">
          {description}
        </p>
        <div className="mt-8">
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              返回首页
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
