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
    shortLabel: "6★ / 领袖",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    borderClass: "border-amber-200 hover:border-amber-400",
    glowClass: "from-amber-100/70 via-amber-50/40 to-white",
    dotClass: "bg-amber-500",
  },
  EPIC: {
    label: "5★ · 五星 / 精英",
    shortLabel: "5★ / 精英",
    badgeClass: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
    borderClass: "border-fuchsia-200 hover:border-fuchsia-400",
    glowClass: "from-fuchsia-100/70 via-fuchsia-50/40 to-white",
    dotClass: "bg-fuchsia-500",
  },
  RARE: {
    label: "4★ · 四星 / 常规",
    shortLabel: "4★",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    borderClass: "border-sky-200 hover:border-sky-400",
    glowClass: "from-sky-100/70 via-sky-50/40 to-white",
    dotClass: "bg-sky-500",
  },
  COMMON: {
    label: "3★ · 基础 / 普通",
    shortLabel: "基础",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    borderClass: "border-slate-200 hover:border-slate-300",
    glowClass: "from-slate-100/80 via-slate-50/40 to-white",
    dotClass: "bg-slate-500",
  },
  MECHANIC: {
    label: "STAGE · 关卡数据",
    shortLabel: "关卡",
    badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    borderClass: "border-cyan-200 hover:border-cyan-400",
    glowClass: "from-cyan-100/70 via-cyan-50/40 to-white",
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
