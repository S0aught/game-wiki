import Link from "next/link";
import { ArrowUpRight, Eye, History } from "lucide-react";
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
      className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-surface shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover ${rarity.borderClass}`}
    >
      <div>
        {/* Studio Illustration Stage */}
        <div
          className={`bg-stage-grid relative flex h-48 w-full items-center justify-center overflow-hidden border-b border-hairline bg-gradient-to-b ${rarity.glowClass} p-4`}
        >
          {/* Architectural corner ticks */}
          <span className="pointer-events-none absolute left-2.5 top-2.5 font-mono text-[9px] text-ink-muted/60">
            +
          </span>
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 font-mono text-[9px] text-ink-muted/60">
            +
          </span>

          {/* Top-left Category micro-tag */}
          <span className="absolute left-3 top-3 rounded border border-hairline bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-medium text-ink-secondary backdrop-blur-sm">
            {article.category.name}
          </span>

          {/* Top-right Rarity tier pill */}
          <span
            className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded border bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider backdrop-blur-sm ${rarity.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${rarity.dotClass}`} />
            {rarity.shortLabel}
          </span>

          {article.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.coverImage}
              alt={article.title}
              loading="lazy"
              className="h-full w-full object-contain drop-shadow-sm transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
          ) : (
            <span className="font-mono text-2xl font-bold text-ink-muted">
              {article.coverEmoji}
            </span>
          )}
        </div>

        {/* Typographic Body */}
        <div className="p-5 pb-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-bold tracking-[-0.02em] text-ink transition group-hover:text-accent-soft">
              {article.title}
            </h3>
            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink group-hover:opacity-100" />
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
            {article.summary || article.subtitle || "暂无档案简介"}
          </p>

          {/* Precision Telemetry Strip */}
          {previewStats.length > 0 && (
            <div className="mt-4 grid grid-cols-2 divide-x divide-hairline overflow-hidden rounded-lg border border-hairline bg-canvas/60">
              {previewStats.map((stat) => (
                <div key={stat.key} className="px-3 py-2">
                  <div className="truncate font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                    {stat.key}
                  </div>
                  <div className="tabular-nums mt-0.5 truncate text-xs font-semibold text-ink">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer: Tags + Telemetry Meta */}
      <div className="mx-5 mb-4 mt-4 flex items-center justify-between gap-2 border-t border-hairline pt-3">
        <div className="flex flex-wrap gap-1.5">
          {article.tags.slice(0, 2).map((tag) => (
            <span
              key={tag.id}
              className="rounded border border-hairline bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary"
            >
              {tag.name}
            </span>
          ))}
        </div>

        <div className="tabular-nums flex shrink-0 items-center gap-3 font-mono text-[10px] text-ink-muted">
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
