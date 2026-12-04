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
  gameName: "待命名游戏 · Project Wiki",
  wikiSubtitle: "通用可配置游戏图鉴与机制百科底座",
  gameDescription:
    "这是一个面向任意游戏品类的模块化全栈百科底座。当前展示词条为标准占位模板，确定具体游戏后可在后台一键替换站点信息与图鉴分类。",
  gameVersion: "v0.1.0 模板占位版",
  genreTags: "游戏待定, 图鉴数据库, 协作百科",
  announcement: "",
  accentTheme: "indigo",
};

export function normalizeAccentTheme(val?: string | null): AccentThemeKey {
  if (val && val in ACCENT_THEMES) {
    return val as AccentThemeKey;
  }
  return "indigo";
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
