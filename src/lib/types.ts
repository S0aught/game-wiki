export type RarityKey = "LEGENDARY" | "EPIC" | "RARE" | "COMMON" | "MECHANIC";

export type AccentThemeKey =
  | "neutral"
  | "indigo"
  | "amber"
  | "emerald"
  | "rose"
  | "cyan";

export interface InfoboxField {
  key: string;
  value: string;
  highlight?: boolean;
}

export interface InfoboxTemplateField {
  key: string;
  defaultValue?: string;
  highlight?: boolean;
}

export const RARITY_CONFIG: Record<
  RarityKey,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    borderClass: string;
    glowClass: string;
    dotClass: string;
  }
> = {
  LEGENDARY: {
    label: "6★ · 六星 / 领袖",
    shortLabel: "TIER 06",
    badgeClass: "bg-amber-500/10 text-amber-800 border-amber-500/30",
    borderClass: "border-hairline hover:border-amber-500/60",
    glowClass: "from-amber-50/70 via-[#fafaf8] to-[#f4f4f1]",
    dotClass: "bg-amber-500",
  },
  EPIC: {
    label: "5★ · 五星 / 精英",
    shortLabel: "TIER 05",
    badgeClass: "bg-fuchsia-500/10 text-fuchsia-800 border-fuchsia-500/30",
    borderClass: "border-hairline hover:border-fuchsia-500/50",
    glowClass: "from-fuchsia-50/60 via-[#fafaf8] to-[#f4f4f1]",
    dotClass: "bg-fuchsia-500",
  },
  RARE: {
    label: "4★ · 四星 / 常规",
    shortLabel: "TIER 04",
    badgeClass: "bg-sky-500/10 text-sky-800 border-sky-500/30",
    borderClass: "border-hairline hover:border-sky-500/50",
    glowClass: "from-sky-50/60 via-[#fafaf8] to-[#f4f4f1]",
    dotClass: "bg-sky-500",
  },
  COMMON: {
    label: "3★ · 基础 / 普通",
    shortLabel: "STD 03",
    badgeClass: "bg-zinc-900/5 text-zinc-700 border-zinc-900/15",
    borderClass: "border-hairline hover:border-zinc-400",
    glowClass: "from-zinc-100/70 via-[#fafaf8] to-[#f4f4f1]",
    dotClass: "bg-zinc-500",
  },
  MECHANIC: {
    label: "STAGE · 关卡数据",
    shortLabel: "OP-STAGE",
    badgeClass: "bg-cyan-500/10 text-cyan-800 border-cyan-500/30",
    borderClass: "border-hairline hover:border-cyan-500/50",
    glowClass: "from-cyan-50/60 via-[#fafaf8] to-[#f4f4f1]",
    dotClass: "bg-cyan-500",
  },
};

export const ACCENT_THEMES: Record<
  AccentThemeKey,
  {
    name: string;
    desc: string;
    accentRgb: string;
    accentSoftRgb: string;
    swatch: string;
  }
> = {
  neutral: {
    name: "简约中性灰 (默认)",
    desc: "克制干净的黑白灰中性强调色",
    accentRgb: "24 24 27",
    accentSoftRgb: "39 39 42",
    swatch: "#18181b",
  },
  cyan: {
    name: "罗德岛终端青",
    desc: "契合明日方舟罗德岛人事与作战终端界面风格",
    accentRgb: "8 145 178",
    accentSoftRgb: "14 116 144",
    swatch: "#0891b2",
  },
  amber: {
    name: "源石琥珀金",
    desc: "契合至纯源石与高阶六星档案视觉色调",
    accentRgb: "217 119 6",
    accentSoftRgb: "180 83 9",
    swatch: "#d97706",
  },
  indigo: {
    name: "深海靛蓝 (阿戈尔)",
    desc: "冷静沉稳的经典数据库配色",
    accentRgb: "79 70 229",
    accentSoftRgb: "67 56 202",
    swatch: "#4f46e5",
  },
  rose: {
    name: "危机合约绯红",
    desc: "高对比度战术警报与首领档案色调",
    accentRgb: "225 29 72",
    accentSoftRgb: "190 18 60",
    swatch: "#e11d48",
  },
  emerald: {
    name: "医疗部翠绿",
    desc: "清爽高可读性的生物与医疗档案配色",
    accentRgb: "5 150 105",
    accentSoftRgb: "4 120 87",
    swatch: "#059669",
  },
};

export function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function normalizeRarity(val?: string | null): RarityKey {
  if (val && val in RARITY_CONFIG) {
    return val as RarityKey;
  }
  return "COMMON";
}

export function normalizeCoverImage(value?: string | null): string {
  const image = value?.trim() ?? "";
  return /^\/images\/prts\/[^/]+\.svg$/.test(image) ? "" : image;
}

export function slugifyInput(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || `entry-${Date.now().toString(36)}`;
}
