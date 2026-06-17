"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

export function HomeSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = query.trim();
    router.push(keyword ? `/tools?q=${encodeURIComponent(keyword)}` : "/tools");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 grid gap-3 rounded-lg border border-border bg-card p-3 shadow-[0_24px_70px_-52px_rgba(17,17,17,0.45)] sm:grid-cols-[1fr_auto]"
    >
      <label className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-12 w-full rounded-lg border border-transparent bg-background pl-11 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          placeholder="搜索 AI 工具、场景或关键词"
        />
      </label>
      <Button type="submit" size="lg">
        搜索
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
