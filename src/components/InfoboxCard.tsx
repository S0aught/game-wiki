import Link from "next/link";
import { RARITY_CONFIG, type InfoboxField, type RarityKey } from "@/lib/types";

interface InfoboxCardProps {
  title: string;
  subtitle: string;
  coverEmoji: string;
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
  coverEmoji,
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
  const formattedDate = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(updatedAt);

  return (
    <aside
      className={`overflow-hidden rounded-xl border bg-surface shadow-card ${rarityCfg.borderClass}`}
    >
      {/* Top Industrial Spec Header Bar */}
      <div className="flex items-center justify-between bg-ink px-4 py-2.5 text-white">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-300">
          PRTS // SPEC SHEET
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-white">
          <span className={`h-1.5 w-1.5 rounded-full ${rarityCfg.dotClass}`} />
          {rarityCfg.shortLabel}
        </span>
      </div>

      {/* Illustration Studio Stage */}
      <div
        className={`bg-stage-grid border-b border-hairline bg-gradient-to-b ${rarityCfg.glowClass} p-5 text-center`}
      >
        <div className="relative mx-auto flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border border-hairline bg-surface/80 p-3 backdrop-blur-sm">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt={title}
              className="h-full w-full object-contain drop-shadow-sm transition-transform duration-500 hover:scale-[1.04]"
            />
          ) : (
            <span className="font-mono text-2xl font-bold text-ink-muted">
              {coverEmoji}
            </span>
          )}
        </div>

        <div className="mt-4 flex justify-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${rarityCfg.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${rarityCfg.dotClass}`} />
            {rarityCfg.label}
          </span>
        </div>
        <h2 className="mt-2.5 text-lg font-bold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
            {subtitle}
          </p>
        )}
      </div>

      {/* Structured Key-Value Spec Table */}
      <div className="divide-y divide-hairline">
        <div className="flex items-center justify-between bg-canvas px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
          <span>PARAMETERS</span>
          <span>VALUE</span>
        </div>

        {infobox.length > 0 ? (
          infobox.map((field, idx) => (
            <div
              key={`${field.key}-${idx}`}
              className="grid grid-cols-12 items-start gap-2 px-4 py-2.5 text-xs transition hover:bg-canvas/50"
            >
              <span className="col-span-5 font-medium text-ink-secondary">
                {field.key}
              </span>
              <span
                className={`tabular-nums col-span-7 text-right ${
                  field.highlight
                    ? "font-semibold text-ink"
                    : "font-medium text-ink-secondary"
                }`}
              >
                {field.value}
              </span>
            </div>
          ))
        ) : (
          <div className="px-4 py-5 text-center font-mono text-xs text-ink-muted">
            NO PARAMETERS RECORDED
          </div>
        )}
      </div>

      {/* Telemetry Meta Footer */}
      <div className="space-y-1 border-t border-hairline bg-canvas px-4 py-3 text-[11px] text-ink-secondary">
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">所属板块</span>
          <Link
            href={`/codex?category=${categorySlug}`}
            className="font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            {categoryName}
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">修订版本</span>
          <span className="tabular-nums font-mono font-medium text-ink">
            REV.{String(currentRevNum).padStart(2, "0")}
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
