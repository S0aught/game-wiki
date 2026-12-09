import Link from "next/link";
import type { SiteConfigDTO } from "@/lib/site";

export function Footer({ siteConfig }: { siteConfig: SiteConfigDTO }) {
  return (
    <footer className="mt-20 border-t border-hairline bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {siteConfig.gameName}
              </span>
              <span className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
                {siteConfig.gameVersion}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              {siteConfig.wikiSubtitle} · PRTS Architectural Data Engine
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-ink-secondary">
            <Link href="/" className="transition hover:text-ink">
              百科门户
            </Link>
            <Link href="/codex" className="transition hover:text-ink">
              图鉴数据库
            </Link>
            <Link href="/search" className="transition hover:text-ink">
              全站检索
            </Link>
            <Link href="/login" className="transition hover:text-ink">
              协作者登录
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-hairline pt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:flex-row">
          <span>NEXT.JS APP ROUTER // PRISMA // SQLITE</span>
          <span>RHODES ISLAND ARCHIVE INTERFACE</span>
        </div>
      </div>
    </footer>
  );
}
