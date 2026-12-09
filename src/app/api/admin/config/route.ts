import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { normalizeAccentTheme } from "@/lib/site";

export async function PUT(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "仅管理员可修改站点全局配置" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const gameName = String(body.gameName ?? "").trim();
    const wikiSubtitle = String(body.wikiSubtitle ?? "").trim();
    const gameDescription = String(body.gameDescription ?? "").trim();
    const gameVersion = String(body.gameVersion ?? "").trim();
    const genreTags = String(body.genreTags ?? "").trim();
    const announcement = String(body.announcement ?? "").trim();
    const accentTheme = normalizeAccentTheme(body.accentTheme);

    if (!gameName) {
      return NextResponse.json(
        { error: "站点名称不能为空" },
        { status: 400 }
      );
    }

    const updated = await prisma.siteConfig.upsert({
      where: { id: "default" },
      update: {
        gameName,
        wikiSubtitle,
        gameDescription,
        gameVersion,
        genreTags,
        announcement,
        accentTheme,
      },
      create: {
        id: "default",
        gameName,
        wikiSubtitle,
        gameDescription,
        gameVersion,
        genreTags,
        announcement,
        accentTheme,
      },
    });

    return NextResponse.json({ config: updated });
  } catch (error) {
    console.error("Update site config error:", error);
    return NextResponse.json({ error: "保存站点配置失败" }, { status: 500 });
  }
}
