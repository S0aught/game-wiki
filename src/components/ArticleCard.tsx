import Link from "next/link";
import { Eye, History } from "lucide-react";
import { RARITY_CONFIG } from "@/lib/types";
import type { ArticleSummaryDTO } from "@/lib/wiki";

export function ArticleCard({ article }: { article: ArticleSummaryDTO }) {
  const rarity = RARITY_CONFIG[article.rarity];
  const highlightedStats = article.infobox
    .filter((item) => item.highlight)
    .slice(0, 2);
  const previewStats =
    highlightedStats.length > 0
      ? highlightedStats
      : article.infobox.slice(0, 2);

  return (
    <Link
      href={`/wiki/${article.slug}`}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${rarity.borderClass}`}
    >
      <div>
        {/* Top bar: Icon + Category + Rarity */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
              {article.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="h-9 w-9 object-contain"
                />
              ) : (
                article.coverEmoji
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-accent-soft">
                  {article.category.name}
                </span>
              </div>
              <h3 className="mt-0.5 line-clamp-1 text-base font-bold text-slate-900 transition group-hover:text-accent-soft">
                {article.title}
              </h3>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${rarity.badgeClass}`}
          >
            {rarity.shortLabel}
          </span>
        </div>

        {/* Summary */}
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {article.summary || article.subtitle || "暂无档案简介"}
        </p>

        {/* Highlighted Infobox preview */}
        {previewStats.length > 0 && (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            {previewStats.map((stat) => (
              <div
                key={stat.key}
                className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5"
              >
                <div className="truncate text-[10px] text-slate-500">
                  {stat.key}
                </div>
                <div className="truncate text-xs font-medium text-slate-800">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Tags + Meta */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap gap-1">
          {article.tags.slice(0, 2).map((tag) => (
            <span
              key={tag.id}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
            >
              #{tag.name}
            </span>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1" title="修订版本数">
            <History className="h-3 w-3" />v{article.currentRevNum}
          </span>
          <span className="flex items-center gap-1" title="调阅次数">
            <Eye className="h-3 w-3" />
            {article.viewCount}
          </span>
        </div>
      </div>
    </Link>
  );
}
