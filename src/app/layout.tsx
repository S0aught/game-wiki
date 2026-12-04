import type { Metadata } from "next";
import { Megaphone } from "lucide-react";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site";
import { ACCENT_THEMES } from "@/lib/types";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await getSiteConfig();
  return {
    title: {
      default: `${siteConfig.gameName} · ${siteConfig.wikiSubtitle}`,
      template: `%s | ${siteConfig.gameName}`,
    },
    description: siteConfig.gameDescription,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [siteConfig, user] = await Promise.all([
    getSiteConfig(),
    getCurrentUser(),
  ]);

  const theme = ACCENT_THEMES[siteConfig.accentTheme] ?? ACCENT_THEMES.indigo;

  return (
    <html
      lang="zh-CN"
      style={
        {
          "--accent-rgb": theme.accentRgb,
          "--accent-soft-rgb": theme.accentSoftRgb,
        } as React.CSSProperties
      }
    >
      <body className="flex min-h-screen flex-col bg-[#090d16] text-slate-100 antialiased">
        {siteConfig.announcement.trim() && (
          <div className="border-b border-accent/25 bg-accent/10 px-4 py-2 text-center text-xs text-slate-200">
            <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
              <Megaphone className="h-3.5 w-3.5 shrink-0 text-accent-soft" />
              <span>{siteConfig.announcement}</span>
            </div>
          </div>
        )}
        <Navbar siteConfig={siteConfig} user={user} />
        <main className="flex-1">{children}</main>
        <Footer siteConfig={siteConfig} />
      </body>
    </html>
  );
}
