import Link from "next/link";
import { ArrowRight, Plus, Search } from "lucide-react";
import { queryArticles } from "@/lib/wiki";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

const HOT_KEYWORDS = [
  "银灰",
  "能天使",
  "塞雷娅",
  "爱国者",
  "1-7",
  "CE-6",
  "D32钢",
  "雪境猎手徽记",
];

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const results = query ? await queryArticles({ q: query }) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Immersive Dark Command Search Header */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-ink p-6 text-white shadow-xl sm:p-10">
        <div className="bg-dark-grid pointer-events-none absolute inset-0 opacity-60" />
        <div
          className="animate-light-drift pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[100px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,79,0,0.22) 0%, rgba(56,189,248,0.14) 55%, transparent 75%)",
          }}
        />

        <div className="relative">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
            QUERY // GLOBAL INDEX
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.04em] text-white sm:text-4xl">
            全站百科检索
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            实时检索词条标题、副标题、摘要、Markdown 正文与 Infobox 结构化属性值
          </p>

          <form
            action="/search"
            method="GET"
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="输入关键词开始检索..."
                autoFocus
                className="w-full rounded-lg border border-white/15 bg-white/[0.07] py-3 pl-11 pr-4 text-sm text-white placeholder-zinc-500 backdrop-blur-md outline-none transition focus:border-white/40 focus:bg-white/[0.12]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-zinc-200"
            >
              <span>检索</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              TRENDING:
            </span>
            {HOT_KEYWORDS.map((kw) => (
              <Link
                key={kw}
                href={`/search?q=${encodeURIComponent(kw)}`}
                className="rounded border border-white/15 bg-white/[0.04] px-2.5 py-1 text-zinc-300 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                {kw}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      {query ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4 text-sm text-ink-secondary">
            <span>
              关键词「<strong className="text-ink">{query}</strong>」共匹配{" "}
              <strong className="tabular-nums font-mono text-ink">
                {results.length}
              </strong>{" "}
              条档案
            </span>
            <Link
              href="/codex"
              className="font-mono text-xs uppercase tracking-wider text-ink-muted transition hover:text-ink"
            >
              ADVANCED FILTER →
            </Link>
          </div>

          {results.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {results.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-hairline bg-surface px-6 py-16 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                NO MATCHING ENTRY
              </p>
              <p className="mt-2 text-base font-bold text-ink">
                暂未收录与「{query}」相关的词条
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                你可以尝试更换关键词，或直接作为协作者创建该词条。
              </p>
              <Link
                href={`/wiki/new?title=${encodeURIComponent(query)}`}
                className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent"
              >
                <Plus className="h-4 w-4" />
                创建词条「{query}」
              </Link>
            </div>
          )}
        </section>
      ) : (
        <div className="rounded-xl border border-hairline bg-surface px-6 py-14 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            AWAITING QUERY INPUT
          </p>
          <p className="mt-2 text-sm text-ink-secondary">
            在上方输入关键词或点击热门标签，即可检索百科词条与图鉴属性数据。
          </p>
        </div>
      )}
    </div>
  );
}
