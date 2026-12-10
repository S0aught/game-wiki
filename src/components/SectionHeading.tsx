interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** 标题右上角的计数，如 (06) */
  count?: number;
  tone?: "light" | "dark";
  className?: string;
}

/** 区块标题：蓝点眉标 + 大号无衬线标题 + 上标计数 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  count,
  tone = "light",
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={className}>
      <span className={`eyebrow ${dark ? "!text-white/50" : ""}`}>{eyebrow}</span>
      <h2
        className={`text-statement mt-4 text-[clamp(2.25rem,5vw,4.25rem)] !leading-[0.98] ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        {title}
        {count !== undefined && (
          <sup
            className={`tabular-nums ml-2 align-super text-base font-medium tracking-normal ${
              dark ? "text-white/40" : "text-ink-muted"
            }`}
          >
            ({String(count).padStart(2, "0")})
          </sup>
        )}
      </h2>
      {description && (
        <p
          className={`mt-5 max-w-sm text-sm leading-relaxed ${
            dark ? "text-white/60" : "text-ink-secondary"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
