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
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${rarityCfg.borderClass}`}
    >
      {/* Card Header */}
      <div
        className={`bg-gradient-to-br ${rarityCfg.glowClass} border-b border-slate-200 p-5 text-center`}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-700 shadow-sm">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt={title}
              className="h-12 w-12 object-contain"
            />
          ) : (
            coverEmoji
          )}
        </div>
        <div className="mt-3 flex justify-center">
          <span
            className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${rarityCfg.badgeClass}`}
          >
            {rarityCfg.label}
          </span>
        </div>
        <h2 className="mt-2 text-lg font-bold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>

      {/* Structured Infobox Key-Value Rows */}
      <div className="divide-y divide-slate-100">
        <div className="bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          PRTS 档案基础数据
        </div>

        {infobox.length > 0 ? (
          infobox.map((field, idx) => (
            <div
              key={`${field.key}-${idx}`}
              className="grid grid-cols-12 items-start gap-2 px-4 py-2.5 text-xs"
            >
              <span className="col-span-5 font-medium text-slate-500">
                {field.key}
              </span>
              <span
                className={`col-span-7 text-right font-medium ${
                  field.highlight
                    ? "font-semibold text-accent-soft"
                    : "text-slate-600"
                }`}
              >
                {field.value}
              </span>
            </div>
          ))
        ) : (
          <div className="px-4 py-4 text-center text-xs text-slate-400">
            暂未录入档案参数
          </div>
        )}
      </div>

      {/* Meta Footer */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-[11px] text-slate-500">
        <div className="flex items-center justify-between py-0.5">
          <span>所属板块</span>
          <Link
            href={`/codex?category=${categorySlug}`}
            className="font-medium text-accent-soft hover:underline"
          >
            {categoryName}
          </Link>
        </div>
        <div className="flex items-center justify-between py-0.5">
          <span>当前修订版本</span>
          <span className="font-mono text-slate-700">v{currentRevNum}</span>
        </div>
        <div className="flex items-center justify-between py-0.5">
          <span>累计调阅 / 更新</span>
          <span>
            {viewCount} 次 · {formattedDate}
          </span>
        </div>
      </div>
    </aside>
  );
}
