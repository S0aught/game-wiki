import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Wiki · 通用游戏百科底座",
  description: "基于 Next.js + Prisma 构建的可配置游戏图鉴与协作百科全书",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[#090d16] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
