import Link from "next/link";
import { Database, Filter, RotateCcw, Search } from "lucide-react";
import { RARITY_CONFIG, type RarityKey } from "@/lib/types";
import {
  getCategoriesWithCount,
  getTagsGrouped,
  queryArticles,
} from "@/lib/wiki";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

interface CodexPageProps {
  searchParams: Promise<{
    category?: string;
    rarity?: string;
    tag?: string;
    q?: string;
  }>;
}

function buildCodexHref(params: {
  category?: string;
  rarity?: string;
  tag?: string;
  q?: string;
}) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.rarity) sp.set("rarity", params.rarity);
  if (params.tag) sp.set("tag", params.tag);
  if (params.q) sp.set("q", params.q);
  const qs = sp.toString();
  return qs ? `/codex?${qs}` : "/codex";
}

export default async function CodexPage({ searchParams }: CodexPageProps) {
  const params = await searchParams;
  const activeCategory = params.category || undefined;
  const activeRarity = params.rarity || undefined;
  const activeTag = params.tag || undefined;
  const activeQuery = params.q?.trim() || undefined;

  const [categories, tagsGrouped, articles] = await Promise.all([
    getCategoriesWithCount(),
    getTagsGrouped(),
    queryArticles({
      category: activeCategory,
      rarity: activeRarity,
      tag: activeTag,
      q: activeQuery,
    }),
  ]);

  const hasFilter = Boolean(
    activeCategory || activeRarity || activeTag || activeQuery
  );
  const rarityKeys = Object.keys(RARITY_CONFIG) as RarityKey[];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-accent-soft">
            <Database className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Codex Database
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            图鉴数据库与多维筛选
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            按分类、稀有度、多维标签与关键词（含 Infobox 属性值）组合筛选词条
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>
            当前匹配 <strong className="text-slate-900">{articles.length}</strong>{" "}
            条记录
          </span>
          {hasFilter && (
            <Link
              href="/codex"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-700 shadow-sm transition hover:border-slate-400 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重置筛选
            </Link>
          )}
        </div>
      </div>

      {/* Multi-dimensional Filter Panel */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Filter className="h-4 w-4 text-accent-soft" />
            筛选条件
          </div>

          <form action="/codex" method="GET" className="flex w-full gap-2 sm:w-80">
            {activeCategory && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            {activeRarity && (
              <input type="hidden" name="rarity" value={activeRarity} />
            )}
            {activeTag && <input type="hidden" name="tag" value={activeTag} />}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={activeQuery || ""}
                placeholder="筛选标题、属性关键词..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              筛选
            </button>
          </form>
        </div>

        {/* Category row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          <span className="w-16 shrink-0 text-xs font-medium text-slate-500">
            图鉴分类
          </span>
          <Link
            href={buildCodexHref({
              rarity: activeRarity,
              tag: activeTag,
              q: activeQuery,
            })}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
              !activeCategory
                ? "bg-accent text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            全部
          </Link>
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildCodexHref({
                  category: isSelected ? undefined : cat.slug,
                  rarity: activeRarity,
                  tag: activeTag,
                  q: activeQuery,
                })}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  isSelected
                    ? "bg-accent text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
                }`}
              >
                {cat.name}
                <span className="ml-1 opacity-70">({cat._count.articles})</span>
              </Link>
            );
          })}
        </div>

        {/* Rarity row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
          <span className="w-16 shrink-0 text-xs font-medium text-slate-500">
            稀有度
          </span>
          <Link
            href={buildCodexHref({
              category: activeCategory,
              tag: activeTag,
              q: activeQuery,
            })}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
              !activeRarity
                ? "bg-accent text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
            }`}
          >
            全部
          </Link>
          {rarityKeys.map((key) => {
            const cfg = RARITY_CONFIG[key];
            const isSelected = activeRarity === key;
            return (
              <Link
                key={key}
                href={buildCodexHref({
                  category: activeCategory,
                  rarity: isSelected ? undefined : key,
                  tag: activeTag,
                  q: activeQuery,
                })}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  isSelected
                    ? cfg.badgeClass
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                {cfg.label}
              </Link>
            );
          })}
        </div>

        {/* Multi-dimensional Tag Groups */}
        <div className="space-y-2.5 border-t border-slate-100 pt-3.5">
          {Object.entries(tagsGrouped).map(([groupName, groupTags]) => (
            <div key={groupName} className="flex flex-wrap items-center gap-2">
              <span className="w-16 shrink-0 text-xs font-medium text-slate-500">
                {groupName}
              </span>
              {groupTags.map((tag) => {
                const isSelected = activeTag === tag.slug;
                return (
                  <Link
                    key={tag.id}
                    href={buildCodexHref({
                      category: activeCategory,
                      rarity: activeRarity,
                      tag: isSelected ? undefined : tag.slug,
                      q: activeQuery,
                    })}
                    className={`rounded-md border px-2.5 py-0.5 text-xs transition ${
                      isSelected
                        ? "border-accent/50 bg-accent/10 font-medium text-accent-soft"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    #{tag.name}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* Result Grid */}
      {articles.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <p className="text-base font-semibold text-slate-800">
            没有找到符合当前筛选条件的词条
          </p>
          <p className="mt-1 text-xs text-slate-500">
            你可以放宽筛选维度，或直接重置全部筛选条件查看所有图鉴条目。
          </p>
          <Link
            href="/codex"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            查看全部词条
          </Link>
        </div>
      )}
    </div>
  );
}
