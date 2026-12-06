import { NextResponse } from "next/server";
import { queryArticles } from "@/lib/wiki";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const rarity = searchParams.get("rarity") || undefined;
    const tag = searchParams.get("tag") || undefined;
    const q = searchParams.get("q") || undefined;
    const featured = searchParams.get("featured") === "true" || undefined;

    const articles = await queryArticles({
      category,
      rarity,
      tag,
      q,
      featured,
    });

    return NextResponse.json({
      total: articles.length,
      articles,
    });
  } catch (error) {
    console.error("Query articles error:", error);
    return NextResponse.json(
      { error: "获取词条列表失败" },
      { status: 500 }
    );
  }
}
