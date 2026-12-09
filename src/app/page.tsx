import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Database,
  History,
  Layers,
  Map,
  PlusCircle,
  Search,
  Skull,
  Sparkles,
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

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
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

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-br from-[#111933] via-[#0d1324] to-[#090d16] p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/15 px-3 py-1 text-xs font-medium text-accent-soft">
                <Sparkles className="h-3.5 w-3.5" />
                {siteConfig.gameVersion}
              </span>
              {genres.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {siteConfig.gameName}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {siteConfig.gameDescription}
            </p>

            {/* Quick Search Form */}
            <form
              action="/search"
              method="GET"
              className="mt-6 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="q"
                  placeholder="搜索干员面板、敌方抗性、关卡编号（如 1-7）或材料..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition hover:opacity-90"
              >
                立即检索
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/codex"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent/60 hover:text-accent-soft"
              >
                <Database className="h-3.5 w-3.5" />
                进入图鉴数据库
              </Link>
              <Link
                href={user ? "/wiki/new" : "/login?next=/wiki/new"}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                创建新词条
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            <div className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <BookOpen className="h-3.5 w-3.5 text-accent-soft" />
                收录词条
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {stats.articleCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                图鉴分类
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {stats.categoryCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <History className="h-3.5 w-3.5 text-emerald-400" />
                修订快照
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {stats.revisionCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800/90 bg-slate-950/60 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Users className="h-3.5 w-3.5 text-sky-400" />
                协作者
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {stats.userCount}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Navigation Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">图鉴分类导航</h2>
            <p className="text-xs text-slate-400">
              点击分类直接进入多维筛选图鉴，每个分类均内置独立 Infobox 属性模板
            </p>
          </div>
          <Link
            href="/codex"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent-soft transition hover:opacity-80"
          >
            查看全部
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon] ?? BookOpen;
            return (
              <Link
                key={cat.id}
                href={`/codex?category=${cat.slug}`}
                className="group rounded-2xl border border-slate-800 bg-[#0e1424] p-4 transition hover:border-accent/50 hover:bg-[#131b30]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-soft">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-slate-800/90 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                    {cat._count.articles} 篇
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-white transition group-hover:text-accent-soft">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  {cat.description || "浏览该分类下的全部百科词条"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Entries */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">精选与核心词条</h2>
            <p className="text-xs text-slate-400">
              卡片直接预览词条稀有度与关键结构化 Infobox 属性
            </p>
          </div>
          <Link
            href="/codex"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent-soft transition hover:opacity-80"
          >
            全部图鉴
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>

      {/* Recent Revision Activity */}
      <section className="rounded-2xl border border-slate-800 bg-[#0e1424] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-accent-soft" />
            <div>
              <h2 className="text-base font-bold text-white">最近百科修订动态</h2>
              <p className="text-xs text-slate-400">
                记录每一次词条内容与 Infobox 数值的版本快照更新
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-800/80">
          {recentRevisions.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: rev.editor.avatarColor }}
                >
                  {rev.editor.displayName.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <Link
                      href={`/wiki/${rev.article.slug}`}
                      className="font-semibold text-white transition hover:text-accent-soft"
                    >
                      {rev.article.title}
                    </Link>
                    <Link
                      href={`/wiki/${rev.article.slug}/history`}
                      className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] text-slate-300 transition hover:border-accent/50 hover:text-accent-soft"
                    >
                      v{rev.revisionNumber}
                    </Link>
                    {rev.isRollback && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                        版本回滚
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {rev.editor.displayName}：{rev.changeSummary}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-xs text-slate-500">
                {formatDateTime(rev.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
