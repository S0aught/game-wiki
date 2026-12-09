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
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-accent/5 p-6 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-soft">
                <Sparkles className="h-3.5 w-3.5" />
                {siteConfig.gameVersion}
              </span>
              {genres.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {siteConfig.gameName}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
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
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
              >
                立即检索
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/codex"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-accent/60 hover:text-accent-soft"
              >
                <Database className="h-3.5 w-3.5" />
                进入图鉴数据库
              </Link>
              <Link
                href={user ? "/wiki/new" : "/login?next=/wiki/new"}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-white hover:text-slate-900"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                创建新词条
              </Link>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <BookOpen className="h-3.5 w-3.5 text-accent-soft" />
                收录词条
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {stats.articleCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Layers className="h-3.5 w-3.5 text-accent-soft" />
                图鉴分类
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {stats.categoryCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <History className="h-3.5 w-3.5 text-accent-soft" />
                修订快照
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
                {stats.revisionCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5 text-accent-soft" />
                协作者
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">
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
            <h2 className="text-lg font-bold text-slate-900">图鉴分类导航</h2>
            <p className="text-xs text-slate-500">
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
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-accent/50 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent-soft">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {cat._count.articles} 篇
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 transition group-hover:text-accent-soft">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">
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
            <h2 className="text-lg font-bold text-slate-900">精选与核心词条</h2>
            <p className="text-xs text-slate-500">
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
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-accent-soft" />
            <div>
              <h2 className="text-base font-bold text-slate-900">最近百科修订动态</h2>
              <p className="text-xs text-slate-500">
                记录每一次词条内容与 Infobox 数值的版本快照更新
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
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
                      className="font-semibold text-slate-900 transition hover:text-accent-soft"
                    >
                      {rev.article.title}
                    </Link>
                    <Link
                      href={`/wiki/${rev.article.slug}/history`}
                      className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 transition hover:border-accent/50 hover:text-accent-soft"
                    >
                      v{rev.revisionNumber}
                    </Link>
                    {rev.isRollback && (
                      <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-700">
                        版本回滚
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {rev.editor.displayName}：{rev.changeSummary}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-xs text-slate-400">
                {formatDateTime(rev.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
