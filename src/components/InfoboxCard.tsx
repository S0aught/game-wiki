import Link from "next/link";
import { normalizeCoverImage, RARITY_CONFIG, type InfoboxField, type RarityKey } from "@/lib/types";
import { OperatorPortrait } from "./OperatorPortrait";

const RARITY_GLOW: Record<RarityKey, string> = {
  LEGENDARY: "rgba(31,53,255,0.75)",
  EPIC: "rgba(124,92,255,0.6)",
  RARE: "rgba(56,152,255,0.55)",
  COMMON: "rgba(160,168,200,0.35)",
  MECHANIC: "rgba(31,53,255,0.45)",
};

interface InfoboxCardProps {
  title: string;
  subtitle: string;
  coverImage?: string;
  rarity: RarityKey;
  categoryName: string;
  categorySlug: string;
  infobox: InfoboxField[];
  currentRevNum: number;
  viewCount: number;
  updatedAt: Date;
}

export function InfoboxCard({
  title,
  subtitle,
  coverImage,
  rarity,
  categoryName,
  categorySlug,
  infobox,
  currentRevNum,
  viewCount,
  updatedAt,
}: InfoboxCardProps) {
  const rarityCfg = RARITY_CONFIG[rarity];
  const image = normalizeCoverImage(coverImage);
  const imageMotion = "drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)] transition-transform duration-700 ease-expo hover:scale-[1.06]";
  const formattedDate = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(updatedAt);

  return (
    <aside className="panel overflow-hidden">
      {/* Deep-Space Illustration Stage */}
      <div className="relative isolate overflow-hidden bg-stage p-5 text-center text-white">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(60% 60% at 50% 48%, ${RARITY_GLOW[rarity]} 0%, transparent 74%)`,
          }}
        />
        <div className="bg-dark-grid pointer-events-none absolute inset-0 -z-10 opacity-40" />

        {/* Top micro pills */}
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/80 ring-1 ring-inset ring-white/10 backdrop-blur-md">
            Spec Sheet
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-white ring-1 ring-inset ring-white/10 backdrop-blur-md">
            <span className={`h-1.5 w-1.5 rounded-full ${rarityCfg.dotClass}`} />
            {rarityCfg.shortLabel}
          </span>
        </div>

        {image && (
          <div className="relative mx-auto flex h-64 w-full items-center justify-center p-2">
            {categorySlug === "operators" ? (
              <OperatorPortrait
                src={image}
                alt={title}
                className="h-full w-full"
                imageClassName={imageMotion}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={image}
                alt={title}
                data-category={categorySlug}
                className={`article-cover h-full w-full object-contain ${imageMotion}`}
              />
            )}
          </div>
        )}

        <div className="mt-3">
          <h2 className="text-xl font-medium tracking-[-0.03em] text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-white/55">{subtitle}</p>
          )}
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90 ring-1 ring-inset ring-white/10">
            <span className={`h-1.5 w-1.5 rounded-full ${rarityCfg.dotClass}`} />
            {rarityCfg.label}
          </div>
        </div>
      </div>

      {/* Structured Key-Value Spec Table */}
      <div className="divide-y divide-hairline/70 px-2 py-2">
        {infobox.length > 0 ? (
          infobox.map((field, idx) => (
            <div
              key={`${field.key}-${idx}`}
              className="grid grid-cols-12 items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs transition hover:bg-canvas"
            >
              <span className="col-span-5 text-ink-muted">{field.key}</span>
              <span
                className={`tabular-nums col-span-7 text-right ${
                  field.highlight
                    ? "font-semibold text-cobalt"
                    : "font-medium text-ink"
                }`}
              >
                {field.value}
              </span>
            </div>
          ))
        ) : (
          <div className="px-4 py-6 text-center text-xs text-ink-muted">
            暂无结构化属性参数
          </div>
        )}
      </div>

      {/* Telemetry Meta Footer */}
      <div className="space-y-1.5 border-t border-hairline/70 bg-canvas/60 px-5 py-4 text-xs text-ink-secondary">
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">所属板块</span>
          <Link
            href={`/codex?category=${categorySlug}`}
            className="font-semibold text-ink transition hover:text-cobalt"
          >
            {categoryName}
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">修订版本</span>
          <span className="tabular-nums font-mono font-medium text-ink">
            v{String(currentRevNum).padStart(2, "0")}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">调阅 / 更新</span>
          <span className="tabular-nums font-mono text-ink-secondary">
            {viewCount} · {formattedDate}
          </span>
        </div>
      </div>
    </aside>
  );
}
