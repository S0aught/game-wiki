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
    label: "SSR · 传说级",
    shortLabel: "SSR",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    borderClass: "border-amber-500/40 hover:border-amber-400/70",
    glowClass: "from-amber-500/20 via-amber-500/5 to-transparent",
    dotClass: "bg-amber-400",
  },
  EPIC: {
    label: "SR · 史诗级",
    shortLabel: "SR",
    badgeClass: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/40",
    borderClass: "border-fuchsia-500/40 hover:border-fuchsia-400/70",
    glowClass: "from-fuchsia-500/20 via-fuchsia-500/5 to-transparent",
    dotClass: "bg-fuchsia-400",
  },
  RARE: {
    label: "R · 稀有级",
    shortLabel: "R",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/40",
    borderClass: "border-sky-500/40 hover:border-sky-400/70",
    glowClass: "from-sky-500/20 via-sky-500/5 to-transparent",
    dotClass: "bg-sky-400",
  },
  COMMON: {
    label: "N · 基础级",
    shortLabel: "N",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/40",
    borderClass: "border-slate-700 hover:border-slate-500",
    glowClass: "from-slate-500/15 via-slate-500/5 to-transparent",
    dotClass: "bg-slate-400",
  },
  MECHANIC: {
    label: "SYS · 机制/指南",
    shortLabel: "机制",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    borderClass: "border-emerald-500/35 hover:border-emerald-400/65",
    glowClass: "from-emerald-500/20 via-emerald-500/5 to-transparent",
    dotClass: "bg-emerald-400",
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
  indigo: {
    name: "星轨靛蓝 (科幻/通用)",
    desc: "适合科幻、二次元动作或未定题材通用模板",
    accentRgb: "99 102 241",
    accentSoftRgb: "129 140 248",
    swatch: "#6366f1",
  },
  amber: {
    name: "余烬暗金 (魂系/奇幻)",
    desc: "适合暗黑奇幻、古典 RPG、策略史诗题材",
    accentRgb: "245 158 11",
    accentSoftRgb: "251 191 36",
    swatch: "#f59e0b",
  },
  emerald: {
    name: "森罗翠绿 (开放世界/模拟)",
    desc: "适合生存建造、自然探索、模拟经营游戏",
    accentRgb: "16 185 129",
    accentSoftRgb: "52 211 153",
    swatch: "#10b981",
  },
  rose: {
    name: "绯红脉冲 (肉鸽/竞技)",
    desc: "适合动作肉鸽、卡牌构筑、快节奏对抗题材",
    accentRgb: "244 63 94",
    accentSoftRgb: "251 113 133",
    swatch: "#f43f5e",
  },
  cyan: {
    name: "霓虹青芒 (赛博/射击)",
    desc: "适合战术射击、机甲、赛博朋克世界观",
    accentRgb: "6 182 212",
    accentSoftRgb: "34 211 238",
    swatch: "#06b6d4",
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
