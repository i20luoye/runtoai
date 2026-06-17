import type { Metadata } from "next";

import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

import "./globals.css";

export const metadata: Metadata = {
  title: "RunToAI - 快速找到适合你的 AI 工具",
  description:
    "RunToAI 收录 AI 写作、AI 绘画、AI 视频、AI 编程、AI 搜索、AI Agent 等实用工具。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="flex min-h-dvh flex-col bg-background text-foreground antialiased">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
