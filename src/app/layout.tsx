import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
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

  const theme = ACCENT_THEMES[siteConfig.accentTheme] ?? ACCENT_THEMES.neutral;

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
      <body className="relative flex min-h-screen flex-col bg-canvas text-ink antialiased">
        <Navbar siteConfig={siteConfig} user={user} />
        <main className="flex-1">{children}</main>
        <Footer siteConfig={siteConfig} />
      </body>
    </html>
  );
}
