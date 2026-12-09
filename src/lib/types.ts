export type RarityKey = "LEGENDARY" | "EPIC" | "RARE" | "COMMON" | "MECHANIC";

export type AccentThemeKey = "indigo" | "amber" | "emerald" | "rose" | "cyan";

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
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    borderClass: "border-amber-500/40 hover:border-amber-400/70",
    glowClass: "from-amber-500/20 via-amber-500/5 to-transparent",
    dotClass: "bg-amber-400",
  },
  EPIC: {
    label: "5★ · 五星 / 精英",
    shortLabel: "5★ / 精英",
    badgeClass: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/40",
    borderClass: "border-fuchsia-500/40 hover:border-fuchsia-400/70",
    glowClass: "from-fuchsia-500/20 via-fuchsia-500/5 to-transparent",
    dotClass: "bg-fuchsia-400",
  },
  RARE: {
    label: "4★ · 四星 / 常规",
    shortLabel: "4★",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/40",
    borderClass: "border-sky-500/40 hover:border-sky-400/70",
    glowClass: "from-sky-500/20 via-sky-500/5 to-transparent",
    dotClass: "bg-sky-400",
  },
  COMMON: {
    label: "3★ · 基础 / 普通",
    shortLabel: "基础",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/40",
    borderClass: "border-slate-700 hover:border-slate-500",
    glowClass: "from-slate-500/15 via-slate-500/5 to-transparent",
    dotClass: "bg-slate-400",
  },
  MECHANIC: {
    label: "STAGE · 关卡数据",
    shortLabel: "关卡",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
    borderClass: "border-cyan-500/35 hover:border-cyan-400/65",
    glowClass: "from-cyan-500/20 via-cyan-500/5 to-transparent",
    dotClass: "bg-cyan-400",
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
  cyan: {
    name: "罗德岛终端青 (PRTS 默认)",
    desc: "契合明日方舟罗德岛人事与作战终端界面风格",
    accentRgb: "6 182 212",
    accentSoftRgb: "34 211 238",
    swatch: "#06b6d4",
  },
  amber: {
    name: "源石琥珀金",
    desc: "契合至纯源石与高阶六星档案视觉色调",
    accentRgb: "245 158 11",
    accentSoftRgb: "251 191 36",
    swatch: "#f59e0b",
  },
  indigo: {
    name: "深海靛蓝 (阿戈尔)",
    desc: "冷静沉稳的深色数据库配色",
    accentRgb: "99 102 241",
    accentSoftRgb: "129 140 248",
    swatch: "#6366f1",
  },
  rose: {
    name: "危机合约绯红",
    desc: "高对比度战术警报与首领档案色调",
    accentRgb: "244 63 94",
    accentSoftRgb: "251 113 133",
    swatch: "#f43f5e",
  },
  emerald: {
    name: "医疗部翠绿",
    desc: "清爽高可读性的生物与医疗档案配色",
    accentRgb: "16 185 129",
    accentSoftRgb: "52 211 153",
    swatch: "#10b981",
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
