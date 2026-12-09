import Link from "next/link";
import type { SiteConfigDTO } from "@/lib/site";

export function Footer({ siteConfig }: { siteConfig: SiteConfigDTO }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-slate-800">
            {siteConfig.gameName}{" "}
            <span className="font-normal text-slate-500">
              · {siteConfig.gameVersion}
            </span>
          </p>
          <p className="mt-1 text-slate-500">
            {siteConfig.wikiSubtitle} · 基于 Next.js App Router + Prisma +
            SQLite 构建
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="transition hover:text-slate-900">
            百科门户
          </Link>
          <Link href="/codex" className="transition hover:text-slate-900">
            图鉴数据库
          </Link>
          <Link href="/search" className="transition hover:text-slate-900">
            全站搜索
          </Link>
          <Link href="/login" className="transition hover:text-slate-900">
            协作者登录
          </Link>
        </div>
      </div>
    </footer>
  );
}
