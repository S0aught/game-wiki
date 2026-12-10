import Link from "next/link";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { RARITY_CONFIG, type RarityKey } from "@/lib/types";
import {
  getCategoriesWithCount,
  getTagsGrouped,
  queryArticles,
} from "@/lib/wiki";
import { ArticleCard } from "@/components/ArticleCard";
import { SectionHeading } from "@/components/SectionHeading";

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
    <div className="mx-auto max-w-[1440px] space-y-10 px-5 py-10 sm:px-8 lg:px-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow="图鉴数据库"
          title="Codex Archive"
          count={articles.length}
          description="按板块分类、稀有度、多维标签与关键词（含 Infobox 属性值）组合检索档案。"
        />

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {hasFilter && (
            <Link href="/codex" className="btn-primary !py-2 !text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              重置筛选
            </Link>
          )}
        </div>
      </div>

      {/* Multi-dimensional Filter Panel */}
      <section className="panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-hairline/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink">
            <SlidersHorizontal className="h-3.5 w-3.5 text-cobalt" />
            <span>多维筛选</span>
          </div>

          <form
            action="/codex"
            method="GET"
            className="flex w-full items-center gap-2 sm:w-96"
          >
            {activeCategory && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            {activeRarity && (
              <input type="hidden" name="rarity" value={activeRarity} />
            )}
            {activeTag && <input type="hidden" name="tag" value={activeTag} />}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                name="q"
                defaultValue={activeQuery || ""}
                placeholder="筛选标题、属性关键词…"
                className="w-full rounded-full bg-canvas py-2 pl-9 pr-4 text-xs text-ink placeholder-ink-muted outline-none ring-1 ring-inset ring-ink/[0.06] transition focus:bg-white focus:ring-2 focus:ring-cobalt"
              />
            </div>
            <button type="submit" className="btn-primary !px-4 !py-2 !text-xs">
              筛选
            </button>
          </form>
        </div>

        <div className="divide-y divide-hairline/70">
          {/* Category row */}
          <div className="flex flex-wrap items-center gap-2 px-6 py-4">
            <span className="w-20 shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              板块
            </span>
            <Link
              href={buildCodexHref({
                rarity: activeRarity,
                tag: activeTag,
                q: activeQuery,
              })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                !activeCategory
                  ? "bg-ink text-white shadow-sm"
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                    isSelected
                      ? "bg-cobalt text-white shadow-sm"
                      : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {cat.name}
                  <span className="tabular-nums ml-1.5 text-[10px] opacity-65">
                    {cat._count.articles}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Rarity row */}
          <div className="flex flex-wrap items-center gap-2 px-6 py-4">
            <span className="w-20 shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              星级
            </span>
            <Link
              href={buildCodexHref({
                category: activeCategory,
                tag: activeTag,
                q: activeQuery,
              })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                !activeRarity
                  ? "bg-ink text-white shadow-sm"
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
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
                    isSelected
                      ? "bg-cobalt text-white shadow-sm"
                      : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-white" : cfg.dotClass
                    }`}
                  />
                  {cfg.label}
                </Link>
              );
            })}
          </div>

          {/* Multi-dimensional Tag Groups */}
          <div className="space-y-3 px-6 py-4">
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
                      className={`rounded-full px-3 py-1 text-xs transition-all duration-300 ${
                        isSelected
                          ? "bg-cobalt font-medium text-white shadow-sm"
                          : "bg-canvas text-ink-secondary hover:bg-subtle hover:text-ink"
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
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, idx) => (
            <ArticleCard key={article.id} article={article} index={idx + 1} />
          ))}
        </div>
      ) : (
        <div className="panel px-6 py-20 text-center">
          <span className="eyebrow">00 Results</span>
          <p className="mt-4 text-xl font-medium tracking-[-0.02em] text-ink">
            没有找到符合当前筛选条件的词条
          </p>
          <p className="mt-2 text-sm text-ink-secondary">
            你可以放宽筛选维度，或直接重置全部筛选条件查看所有图鉴条目。
          </p>
          <Link href="/codex" className="btn-primary mt-8">
            <RotateCcw className="h-3.5 w-3.5" />
            查看全部词条
          </Link>
        </div>
      )}
    </div>
  );
}
