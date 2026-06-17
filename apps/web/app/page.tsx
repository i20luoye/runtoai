import Link from "next/link";
import { ArrowRight, Bot, Code2, Search, Sparkles } from "lucide-react";

import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";

const priorityCategories = [
  "AI 聊天助手",
  "AI 写作文本",
  "AI 图像绘画",
  "AI 视频动画",
  "AI 编程开发",
  "AI 搜索研究",
  "AI 办公效率",
  "AI PPT 演示",
  "AI 自动化 Agent",
  "AI 营销 SEO",
];

const signals = [
  { label: "按场景发现", icon: Search },
  { label: "精选实用工具", icon: Sparkles },
  { label: "开发者友好", icon: Code2 },
];

export default function Home() {
  return (
    <PublicShell>
      <main>
        <section className="mx-auto grid min-h-[calc(100dvh-8rem)] max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center">
            <div className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground shadow-[0_18px_45px_-36px_rgba(17,17,17,0.35)]">
              <Bot className="h-4 w-4 text-primary" aria-hidden="true" />
              AI 工具导航与应用发现平台
            </div>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-tight text-foreground md:text-7xl">
              RunToAI
            </h1>
            <p className="mt-5 max-w-2xl text-2xl font-medium leading-tight text-foreground md:text-3xl">
              快速找到适合你的 AI 工具
            </p>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
              收录 AI 写作、绘画、视频、编程、搜索和 Agent
              等实用工具，帮助你按场景发现值得使用的 AI 应用。
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/tools">
                  浏览工具
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/submit">提交工具</Link>
              </Button>
            </div>
          </div>

          <aside className="grid content-center gap-4">
            <div className="rounded-lg border border-border bg-card p-6 shadow-[0_24px_70px_-52px_rgba(17,17,17,0.45)]">
              <p className="text-sm font-medium text-muted-foreground">
                优先建设分类
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {priorityCategories.map((category) => (
                  <span
                    key={category}
                    className="rounded-full border border-border bg-secondary px-3 py-1.5 text-sm text-foreground"
                  >
                    {category}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {signals.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-4"
                >
                  <item.icon
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </PublicShell>
  );
}
