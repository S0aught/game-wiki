import Link from "next/link";
import { PlusCircle, Search } from "lucide-react";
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
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Search Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">全站百科检索</h1>
        <p className="mt-1 text-sm text-slate-500">
          支持检索词条标题、副标题、摘要、Markdown 正文以及 Infobox 结构化属性值
        </p>

        <form action="/search" method="GET" className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="输入关键词开始搜索..."
              autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            搜索
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">热门检索：</span>
          {HOT_KEYWORDS.map((kw) => (
            <Link
              key={kw}
              href={`/search?q=${encodeURIComponent(kw)}`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-accent/50 hover:bg-white hover:text-accent-soft"
            >
              {kw}
            </Link>
          ))}
        </div>
      </section>

      {/* Results */}
      {query ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>
              关键词「<strong className="text-slate-900">{query}</strong>」共找到{" "}
              <strong className="text-accent-soft">{results.length}</strong>{" "}
              条相关词条
            </span>
            <Link
              href="/codex"
              className="text-xs text-slate-500 transition hover:text-slate-900"
            >
              前往多维图鉴筛选 →
            </Link>
          </div>

          {results.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {results.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
              <p className="text-base font-semibold text-slate-800">
                暂未收录与「{query}」相关的词条
              </p>
              <p className="mt-1 text-xs text-slate-500">
                你可以尝试更换关键词，或直接作为协作者创建该词条。
              </p>
              <Link
                href={`/wiki/new?title=${encodeURIComponent(query)}`}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <PlusCircle className="h-4 w-4" />
                创建词条「{query}」
              </Link>
            </div>
          )}
        </section>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center text-sm text-slate-500">
          在上方输入关键词或点击热门标签，即可检索百科词条与图鉴属性数据。
        </div>
      )}
    </div>
  );
}
