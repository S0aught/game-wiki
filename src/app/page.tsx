import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Database,
  History,
  Layers,
  Map,
  Plus,
  Search,
  Skull,
  Swords,
  Users,
} from "lucide-react";
import { getSiteConfig } from "@/lib/site";
import { getCurrentUser } from "@/lib/auth";
import {
  getCategoriesWithCount,
  getRecentRevisions,
  getWikiStats,
  queryArticles,
} from "@/lib/wiki";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

const CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  Users,
  Swords,
  Skull,
  Map,
  Compass,
  BookOpen,
  Database,
  Layers,
};

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function HomePage() {
  const [siteConfig, user, categories, featuredArticles, recentRevisions, stats] =
    await Promise.all([
      getSiteConfig(),
      getCurrentUser(),
      getCategoriesWithCount(),
      queryArticles({ featured: true, limit: 6 }),
      getRecentRevisions(6),
      getWikiStats(),
    ]);

  const genres = siteConfig.genreTags
    .split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const heroArt = featuredArticles.find((a) => a.coverImage);

  const telemetryItems = [
    {
      index: "01",
      label: "ARCHIVES",
      zhLabel: "收录词条",
      value: stats.articleCount,
      icon: BookOpen,
    },
    {
      index: "02",
      label: "SECTORS",
      zhLabel: "图鉴分类",
      value: stats.categoryCount,
      icon: Layers,
    },
    {
      index: "03",
      label: "SNAPSHOTS",
      zhLabel: "修订快照",
      value: stats.revisionCount,
      icon: History,
    },
    {
      index: "04",
      label: "CURATORS",
      zhLabel: "协作者",
      value: stats.userCount,
      icon: Users,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8">
      {/* ================================================================
          00 / IMMERSIVE DIGITAL ART × SWISS EDITORIAL MASTHEAD
         ================================================================ */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-ink text-white shadow-2xl">
        {/* Ambient Generative Light Field (Digital Art Backdrop) */}
        <div className="bg-dark-grid pointer-events-none absolute inset-0 opacity-70" />
        <div
          className="animate-light-drift pointer-events-none absolute -left-24 -top-32 h-[420px] w-[420px] rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(99,102,241,0.14) 45%, transparent 72%)",
          }}
        />
        <div
          className="animate-light-drift-reverse pointer-events-none absolute -bottom-36 right-12 h-[460px] w-[460px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,79,0,0.24) 0%, rgba(245,158,11,0.12) 48%, transparent 74%)",
          }}
        />

        {/* Subtle Exhibition Artwork Silhouette Layer */}
        {heroArt?.coverImage && (
          <div className="pointer-events-none absolute -right-10 bottom-0 top-0 hidden w-[46%] overflow-hidden lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroArt.coverImage}
              alt=""
              aria-hidden="true"
              className="h-full w-full scale-110 object-contain object-right opacity-[0.16] mix-blend-screen [mask-image:linear-gradient(to_left,black_30%,transparent_96%)]"
            />
          </div>
        )}

        {/* Top Swiss Telemetry Bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 sm:px-10">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_8px_#ff4f00]" />
              PRTS // ARCHIVE SYSTEM
            </span>
            <span className="hidden text-zinc-600 sm:inline">/</span>
            <span className="hidden text-zinc-400 sm:inline">
              {siteConfig.gameVersion}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline">GRID 12-COL · SWISS EDITION</span>
            <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-zinc-200">
              STATUS: ONLINE
            </span>
          </div>
        </div>

        {/* Main Asymmetric Swiss Grid */}
        <div className="relative grid lg:grid-cols-12">
          {/* Left Editorial Column (8 cols) */}
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-8 lg:border-r lg:border-white/10 lg:p-12">
            <div>
              {/* Genre Micro-tags */}
              <div className="flex flex-wrap items-center gap-2">
                {genres.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-sm border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300 backdrop-blur-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Monumental Swiss Display Title */}
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
                {siteConfig.gameName}
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
                {siteConfig.gameDescription}
              </p>
            </div>

            {/* Command Search Bar + Actions */}
            <div className="mt-10 space-y-5">
              <form
                action="/search"
                method="GET"
                className="flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    name="q"
                    placeholder="检索干员面板、敌方抗性、关卡编号（如 1-7）或材料..."
                    className="w-full rounded-lg border border-white/15 bg-white/[0.06] py-3 pl-11 pr-4 text-sm text-white placeholder-zinc-500 backdrop-blur-md outline-none transition focus:border-white/40 focus:bg-white/[0.1]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-zinc-200"
                >
                  <span>立即检索</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/codex"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-zinc-200 backdrop-blur-sm transition hover:border-white/35 hover:bg-white/10 hover:text-white"
                >
                  <Database className="h-3.5 w-3.5 text-signal" />
                  <span>进入图鉴数据库</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
                <Link
                  href={user ? "/wiki/new" : "/login?next=/wiki/new"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-zinc-400 transition hover:border-white/25 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>创建新词条</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Precision Bento Telemetry Matrix (4 cols) */}
          <div className="grid grid-cols-2 divide-x divide-y divide-white/10 border-t border-white/10 lg:col-span-4 lg:border-t-0">
            {telemetryItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.index}
                  className="group flex flex-col justify-between p-6 transition hover:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                      {item.index} / {item.label}
                    </span>
                    <Icon className="h-3.5 w-3.5 text-zinc-500 transition group-hover:text-signal" />
                  </div>
                  <div className="mt-8">
                    <div className="tabular-nums font-mono text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
                      {String(item.value).padStart(2, "0")}
                    </div>
                    <div className="mt-1 text-xs text-zinc-400">
                      {item.zhLabel}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          01 / SWISS ARCHITECTURAL CATEGORY INDEX
         ================================================================ */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              01 // TAXONOMY INDEX
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink">
              游戏数据导航
            </h2>
          </div>
          <Link
            href="/codex"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-ink-secondary transition hover:text-ink"
          >
            <span>VIEW ALL SECTORS</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid overflow-hidden rounded-xl border border-hairline bg-hairline gap-px sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
            return (
              <Link
                key={cat.id}
                href={`/codex?category=${cat.slug}`}
                className="group relative flex flex-col justify-between bg-surface p-5 transition-colors duration-200 hover:bg-ink hover:text-white"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-ink-muted transition group-hover:text-zinc-400">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="tabular-nums rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary transition group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-zinc-200">
                    {cat._count.articles} 篇
                  </span>
                </div>

                <div className="mt-7">
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink transition group-hover:border-white/15 group-hover:bg-signal group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-bold tracking-[-0.01em] text-ink transition group-hover:text-white">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary transition group-hover:text-zinc-400">
                    {cat.description || "浏览该分类下的全部百科词条"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          02 / FEATURED ARCHIVE GALLERY
         ================================================================ */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              02 // CURATED EXHIBITION
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink">
              核心数据档案速览
            </h2>
          </div>
          <Link
            href="/codex"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-ink-secondary transition hover:text-ink"
          >
            <span>EXPLORE CODEX</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>

      {/* ================================================================
          03 / REVISION LEDGER (SWISS EDITORIAL LOG)
         ================================================================ */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              03 // REVISION LEDGER
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink">
              最近更改
            </h2>
          </div>
          <span className="font-mono text-[11px] text-ink-muted">
            REALTIME SNAPSHOT STREAM
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-card">
          <div className="divide-y divide-hairline">
            {recentRevisions.map((rev, idx) => (
              <div
                key={rev.id}
                className="group flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-canvas/70 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="hidden w-6 shrink-0 font-mono text-[11px] text-ink-muted sm:inline">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: rev.editor.avatarColor }}
                  >
                    {rev.editor.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <Link
                        href={`/wiki/${rev.article.slug}`}
                        className="font-bold tracking-[-0.01em] text-ink transition group-hover:underline"
                      >
                        {rev.article.title}
                      </Link>
                      <Link
                        href={`/wiki/${rev.article.slug}/history`}
                        className="tabular-nums rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary transition hover:border-ink hover:text-ink"
                      >
                        REV.{String(rev.revisionNumber).padStart(2, "0")}
                      </Link>
                      {rev.isRollback && (
                        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-800">
                          ROLLBACK
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-secondary">
                      <span className="font-medium text-ink">
                        {rev.editor.displayName}
                      </span>{" "}
                      — {rev.changeSummary}
                    </p>
                  </div>
                </div>

                <span className="tabular-nums shrink-0 font-mono text-[11px] text-ink-muted">
                  {formatDateTime(rev.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
