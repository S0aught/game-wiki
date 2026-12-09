import Link from "next/link";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Swiss Editorial Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            INDEX // CODEX DATABASE
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
            图鉴数据库与多维筛选
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            按分类、稀有度、多维标签与关键词（含 Infobox 属性值）组合检索档案
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-hairline bg-surface px-3 py-1.5 font-mono text-xs text-ink-secondary shadow-sm">
            MATCHED{" "}
            <strong className="tabular-nums ml-1 text-ink">
              {String(articles.length).padStart(2, "0")}
            </strong>
          </div>
          {hasFilter && (
            <Link
              href="/codex"
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink bg-ink px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重置筛选
            </Link>
          )}
        </div>
      </div>

      {/* Multi-dimensional Swiss Filter Matrix */}
      <section className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-card">
        <div className="flex flex-col gap-3 border-b border-hairline bg-canvas/70 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
            <SlidersHorizontal className="h-3.5 w-3.5 text-signal" />
            <span>FILTER MATRIX</span>
          </div>

          <form
            action="/codex"
            method="GET"
            className="flex w-full gap-2 sm:w-80"
          >
            {activeCategory && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            {activeRarity && (
              <input type="hidden" name="rarity" value={activeRarity} />
            )}
            {activeTag && <input type="hidden" name="tag" value={activeTag} />}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                name="q"
                defaultValue={activeQuery || ""}
                placeholder="筛选标题、属性关键词..."
                className="w-full rounded-lg border border-hairline bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder-ink-muted outline-none transition focus:border-ink"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-ink px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-accent"
            >
              筛选
            </button>
          </form>
        </div>

        <div className="divide-y divide-hairline">
          {/* Category row */}
          <div className="flex flex-wrap items-center gap-2 px-5 py-3.5">
            <span className="w-20 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              SECTOR
            </span>
            <Link
              href={buildCodexHref({
                rarity: activeRarity,
                tag: activeTag,
                q: activeQuery,
              })}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                !activeCategory
                  ? "bg-ink text-white"
                  : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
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
                  className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                    isSelected
                      ? "bg-ink text-white"
                      : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {cat.name}
                  <span className="tabular-nums ml-1 font-mono text-[10px] opacity-65">
                    {cat._count.articles}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Rarity row */}
          <div className="flex flex-wrap items-center gap-2 px-5 py-3.5">
            <span className="w-20 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              TIER
            </span>
            <Link
              href={buildCodexHref({
                category: activeCategory,
                tag: activeTag,
                q: activeQuery,
              })}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                !activeRarity
                  ? "bg-ink text-white"
                  : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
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
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    isSelected
                      ? cfg.badgeClass
                      : "border-hairline bg-canvas text-ink-secondary hover:border-ink/40 hover:text-ink"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
                  {cfg.label}
                </Link>
              );
            })}
          </div>

          {/* Multi-dimensional Tag Groups */}
          <div className="space-y-3 px-5 py-4">
            {Object.entries(tagsGrouped).map(([groupName, groupTags]) => (
              <div key={groupName} className="flex flex-wrap items-center gap-2">
                <span className="w-20 shrink-0 text-[11px] font-semibold text-ink-muted">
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
                      className={`rounded border px-2.5 py-0.5 text-xs transition ${
                        isSelected
                          ? "border-ink bg-ink font-medium text-white"
                          : "border-hairline bg-canvas text-ink-secondary hover:border-ink/40 hover:text-ink"
                      }`}
                    >
                      {tag.name}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Result Grid */}
      {articles.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-hairline bg-surface px-6 py-16 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
            00 RESULTS FOUND
          </p>
          <p className="mt-2 text-base font-bold text-ink">
            没有找到符合当前筛选条件的词条
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            你可以放宽筛选维度，或直接重置全部筛选条件查看所有图鉴条目。
          </p>
          <Link
            href="/codex"
            className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            查看全部词条
          </Link>
        </div>
      )}
    </div>
  );
}
