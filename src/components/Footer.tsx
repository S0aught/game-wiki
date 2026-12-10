import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteConfigDTO } from "@/lib/site";

export function Footer({ siteConfig }: { siteConfig: SiteConfigDTO }) {
  const columns = [
    {
      title: "导航",
      links: [
        { href: "/", label: "百科门户" },
        { href: "/codex", label: "图鉴数据库" },
        { href: "/search", label: "全站检索" },
      ],
    },
    {
      title: "档案",
      links: [
        { href: "/codex?category=operators", label: "干员一览" },
        { href: "/codex?category=enemies", label: "敌人一览" },
        { href: "/codex?category=stages", label: "关卡一览" },
        { href: "/codex?category=items", label: "道具一览" },
      ],
    },
    {
      title: "协作",
      links: [
        { href: "/login", label: "协作者登录" },
        { href: "/wiki/new", label: "创建新词条" },
      ],
    },
  ];

  return (
    <footer className="mt-32 px-5 pb-8 sm:px-8 lg:px-10">
      <div className="grid gap-12 border-t border-ink/10 pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-statement max-w-md text-[28px] text-ink">
            为每一位博士准备的
            <br />
            <span className="text-ink-muted">数据档案终端。</span>
          </p>
          <Link href="/login" className="btn-primary mt-8">
            加入协作 <span className="pill-dot" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
          {columns.map((col) => (
            <div key={col.title}>
              <div className="eyebrow">{col.title}</div>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="group inline-flex items-center gap-1 text-[15px] text-ink-secondary transition-colors hover:text-ink"
                    >
                      {l.label}
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-500 ease-expo group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 巨型字标 */}
      <div
        aria-hidden="true"
        className="mt-20 select-none whitespace-nowrap text-center text-[17vw] font-semibold uppercase leading-[0.78] tracking-[-0.07em] text-ink"
      >
        Arknights<span className="text-cobalt">.</span>
      </div>

      <div className="mt-8 flex flex-col justify-between gap-3 text-xs text-ink-muted sm:flex-row">
        <span>
          {siteConfig.gameName} · {siteConfig.gameVersion}
        </span>
        <span>同人非商业项目 · Next.js · Prisma · SQLite</span>
      </div>
    </footer>
  );
}
