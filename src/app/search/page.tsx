import Link from "next/link";
import { ArrowRight, Plus, Search } from "lucide-react";
import { queryArticles } from "@/lib/wiki";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

const HOT_KEYWORDS = [
  "凛御银灰",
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
    <div className="mx-auto max-w-[1440px] space-y-12 px-5 py-8 sm:px-8 lg:px-10">
      {/* Deep-Space Stage Search Header */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-stage px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-14">
        <div className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-cobalt opacity-45 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/4 -z-10 h-72 w-72 rounded-full bg-cobalt-400 opacity-20 blur-[110px]" />
        <div className="bg-dark-grid pointer-events-none absolute inset-0 -z-10 opacity-40" />
        <div className="bg-noise pointer-events-none absolute inset-0 -z-10 opacity-[0.05] mix-blend-overlay" />

        <div className="max-w-3xl">
          <span className="eyebrow !text-white/50">全站检索</span>
          <h1 className="text-statement mt-4 text-[clamp(2rem,4.5vw,3.75rem)] text-white">
            Global Archive Search
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            实时检索词条标题、副标题、摘要、Markdown 正文与 Infobox 结构化属性值。
          </p>

          <form
            action="/search"
            method="GET"
            className="mt-8 flex items-center gap-2 rounded-full bg-white/[0.08] p-1.5 pl-5 ring-1 ring-inset ring-white/15 backdrop-blur-xl transition focus-within:bg-white/[0.12] focus-within:ring-white/40"
          >
            <Search className="h-4 w-4 shrink-0 text-white/50" />
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="输入关键词开始检索…"
              autoFocus
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white placeholder-white/40 outline-none"
            />
            <button type="submit" className="btn-accent !py-2.5">
              <span>检索</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            <span className="mr-1 text-[11px] uppercase tracking-[0.16em] text-white/40">
              热门检索
            </span>
            {HOT_KEYWORDS.map((kw) => (
              <Link
                key={kw}
                href={`/search?q=${encodeURIComponent(kw)}`}
                className="rounded-full bg-white/[0.08] px-3 py-1 text-white/80 ring-1 ring-inset ring-white/10 transition hover:bg-cobalt hover:text-white hover:ring-cobalt"
              >
                {kw}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      {query ? (
        <section className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4 text-sm text-ink-secondary">
            <span>
              关键词「<strong className="text-ink">{query}</strong>」共匹配{" "}
              <strong className="tabular-nums text-cobalt">
                {results.length}
              </strong>{" "}
              条档案
            </span>
            <Link
              href="/codex"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary transition hover:text-cobalt"
            >
              前往多维图鉴筛选 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {results.length > 0 ? (
            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {results.map((article, idx) => (
                <ArticleCard key={article.id} article={article} index={idx + 1} />
              ))}
            </div>
          ) : (
            <div className="panel px-6 py-20 text-center">
              <span className="eyebrow">No Matching Entry</span>
              <p className="mt-4 text-xl font-medium tracking-[-0.02em] text-ink">
                暂未收录与「{query}」相关的词条
              </p>
              <p className="mt-2 text-sm text-ink-secondary">
                你可以尝试更换关键词，或直接作为协作者创建该词条。
              </p>
              <Link
                href={`/wiki/new?title=${encodeURIComponent(query)}`}
                className="btn-primary mt-8"
              >
                <Plus className="h-4 w-4" />
                创建词条「{query}」
              </Link>
            </div>
          )}
        </section>
      ) : (
        <div className="panel px-6 py-16 text-center">
          <span className="eyebrow">Ready</span>
          <p className="mt-3 text-sm text-ink-secondary">
            在上方输入关键词或点击热门标签，即可检索百科词条与图鉴属性数据。
          </p>
        </div>
      )}
    </div>
  );
}
