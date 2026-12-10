import Link from "next/link";
import { ArrowUpRight, Eye, History } from "lucide-react";
import { normalizeCoverImage, RARITY_CONFIG, type RarityKey } from "@/lib/types";
import type { ArticleSummaryDTO } from "@/lib/wiki";
import { OperatorPortrait } from "./OperatorPortrait";

const RARITY_STARS: Record<RarityKey, number> = {
  LEGENDARY: 6,
  EPIC: 5,
  RARE: 4,
  COMMON: 3,
  MECHANIC: 0,
};

/** 不同稀有度对应的舞台光晕 */
const RARITY_GLOW: Record<RarityKey, string> = {
  LEGENDARY: "rgba(31,53,255,0.75)",
  EPIC: "rgba(124,92,255,0.6)",
  RARE: "rgba(56,152,255,0.55)",
  COMMON: "rgba(160,168,200,0.35)",
  MECHANIC: "rgba(31,53,255,0.45)",
};

interface ArticleCardProps {
  article: ArticleSummaryDTO;
  index?: number;
  /** large：首页大卡；default：图鉴网格 */
  size?: "default" | "large";
}

export function ArticleCard({ article, index, size = "default" }: ArticleCardProps) {
  const large = size === "large";
  const rarity = RARITY_CONFIG[article.rarity];
  const stars = RARITY_STARS[article.rarity];
  const coverImage = normalizeCoverImage(article.coverImage);
  const imageMotion = "drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)] transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.08]";
  const highlighted = article.infobox.filter((i) => i.highlight);
  const stats = (highlighted.length > 0 ? highlighted : article.infobox).slice(0, large ? 3 : 2);

  return (
    <Link href={`/wiki/${article.slug}`} className="group block">
      {/* ── 深空舞台 ── */}
      {coverImage && (
        <div
          className={`relative isolate overflow-hidden bg-stage transition-[border-radius] duration-700 ease-expo ${
            large ? "aspect-[16/11] rounded-[28px] group-hover:rounded-[40px]" : "aspect-[4/3] rounded-3xl group-hover:rounded-[32px]"
          }`}
        >
          <div
            className="absolute inset-0 -z-10 transition-transform duration-[1.2s] ease-expo group-hover:scale-125"
            style={{
              background: `radial-gradient(55% 55% at 50% 58%, ${RARITY_GLOW[article.rarity]} 0%, transparent 72%)`,
            }}
          />
          <div className="bg-dark-grid absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]" />

          {article.category.slug === "operators" ? (
            <OperatorPortrait
              src={coverImage}
              alt={article.title}
              className="absolute inset-6"
              imageClassName={imageMotion}
              loading="lazy"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={coverImage}
              alt={article.title}
              data-category={article.category.slug}
              loading="lazy"
              className={`article-cover absolute inset-0 h-full w-full object-contain p-6 ${imageMotion}`}
            />
          )}

          {/* 顶部胶囊 */}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5">
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/90 ring-1 ring-inset ring-white/10 backdrop-blur-md">
              {article.category.name}
            </span>
            {stars > 0 ? (
              <span
                className="flex items-center gap-[3px] rounded-full bg-white/10 px-3 py-2 ring-1 ring-inset ring-white/10 backdrop-blur-md"
                title={rarity.label}
              >
                {Array.from({ length: stars }).map((_, i) => (
                  <span key={i} className="h-1 w-1 rounded-full bg-white" />
                ))}
              </span>
            ) : (
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/90 ring-1 ring-inset ring-white/10 backdrop-blur-md">
                {rarity.shortLabel}
              </span>
            )}
          </div>

          {/* 悬停圆形箭头 */}
          <span className="absolute bottom-5 right-5 flex h-12 w-12 scale-50 items-center justify-center rounded-full bg-cobalt text-white opacity-0 shadow-glow transition-all duration-700 ease-expo group-hover:scale-100 group-hover:opacity-100">
            <ArrowUpRight className="h-5 w-5" />
          </span>

          {/* 底部数据（大卡） */}
          {large && stats.length > 0 && (
            <dl className="absolute bottom-5 left-5 hidden translate-y-3 gap-2 opacity-0 transition-all duration-700 ease-expo group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
              {stats.map((s) => (
                <div
                  key={s.key}
                  className="rounded-2xl bg-white/10 px-3.5 py-2 ring-1 ring-inset ring-white/10 backdrop-blur-md"
                >
                  <dt className="text-[10px] text-white/50">{s.key}</dt>
                  <dd className="tabular-nums text-[13px] font-semibold text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {/* ── 文字 ── */}
      <div className="mt-5 flex items-start justify-between gap-4 px-1">
        <div className="min-w-0">
          <h3
            className={`truncate font-medium tracking-[-0.035em] text-ink transition-colors duration-500 group-hover:text-cobalt ${
              large ? "text-[28px]" : "text-xl"
            }`}
          >
            {article.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-ink-secondary">
            {article.subtitle || article.summary || "暂无档案简介"}
          </p>
        </div>
        {index !== undefined && (
          <span className="tabular-nums mt-2 shrink-0 text-sm text-ink-muted">
            ({String(index).padStart(2, "0")})
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {article.tags.slice(0, large ? 3 : 2).map((tag) => (
            <span key={tag.id} className="tag-chip bg-white">
              {tag.name}
            </span>
          ))}
          {!large &&
            stats.map((s) => (
              <span key={s.key} className="tag-chip bg-white">
                <span className="text-ink-muted">{s.key}</span>
                <span className="tabular-nums font-semibold text-ink">{s.value}</span>
              </span>
            ))}
        </div>
        <div className="tabular-nums flex shrink-0 items-center gap-3 text-[11px] text-ink-muted">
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
