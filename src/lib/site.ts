import { prisma } from "@/lib/prisma";
import { ACCENT_THEMES, type AccentThemeKey } from "@/lib/types";

export interface SiteConfigDTO {
  id: string;
  gameName: string;
  wikiSubtitle: string;
  gameDescription: string;
  gameVersion: string;
  genreTags: string;
  announcement: string;
  accentTheme: AccentThemeKey;
}

const DEFAULT_SITE_CONFIG: SiteConfigDTO = {
  id: "default",
  gameName: "明日方舟 · 罗德岛数据图鉴",
  wikiSubtitle: "干员面板 · 敌方档案 · 作战关卡数据库",
  gameDescription:
    "聚焦《明日方舟》核心结构化数值的图鉴数据库，收录干员各阶段面板与技能专精参数、敌方单位抗性三维、作战关卡波次参数及养成材料合成掉落数据。",
  gameVersion: "PRTS 数据终端 v2.4",
  genreTags: "干员数据, 敌人档案, 关卡参数, 材料配方",
  announcement: "",
  accentTheme: "neutral",
};

export function normalizeAccentTheme(val?: string | null): AccentThemeKey {
  if (val && val in ACCENT_THEMES) {
    return val as AccentThemeKey;
  }
  return "neutral";
}

export async function getSiteConfig(): Promise<SiteConfigDTO> {
  const config = await prisma.siteConfig.findUnique({
    where: { id: "default" },
  });

  if (!config) {
    return DEFAULT_SITE_CONFIG;
  }

  return {
    id: config.id,
    gameName: config.gameName,
    wikiSubtitle: config.wikiSubtitle,
    gameDescription: config.gameDescription,
    gameVersion: config.gameVersion,
    genreTags: config.genreTags,
    announcement: config.announcement,
    accentTheme: normalizeAccentTheme(config.accentTheme),
  };
}
