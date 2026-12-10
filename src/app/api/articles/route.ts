import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { queryArticles } from "@/lib/wiki";
import {
  normalizeCoverImage,
  normalizeRarity,
  slugifyInput,
  type InfoboxField,
} from "@/lib/types";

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

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { error: "请先登录后再创建词条" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const rawSlug = String(body.slug ?? "").trim();
    const subtitle = String(body.subtitle ?? "").trim();
    const summary = String(body.summary ?? "").trim();
    const content = String(body.content ?? "").trim();
    const categoryId = String(body.categoryId ?? "").trim();
    const rarity = normalizeRarity(body.rarity);
    const coverEmoji = String(body.coverEmoji ?? "PRTS").trim() || "PRTS";
    const coverImage = normalizeCoverImage(typeof body.coverImage === "string" ? body.coverImage : undefined);
    const isFeatured = Boolean(body.isFeatured);
    const changeSummary =
      String(body.changeSummary ?? "").trim() || "初始创建词条";

    if (!title || !content || !categoryId) {
      return NextResponse.json(
        { error: "词条标题、所属分类与正文内容不能为空" },
        { status: 400 }
      );
    }

    let slug = slugifyInput(rawSlug || title);
    const existingSlug = await prisma.article.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const infoboxList: InfoboxField[] = Array.isArray(body.infobox)
      ? body.infobox
          .map((item: InfoboxField) => ({
            key: String(item.key ?? "").trim(),
            value: String(item.value ?? "").trim(),
            highlight: Boolean(item.highlight),
          }))
          .filter((item: InfoboxField) => item.key && item.value)
      : [];

    const tagIds: string[] = Array.isArray(body.tagIds)
      ? body.tagIds.map((id: unknown) => String(id))
      : [];

    const selectedTags = tagIds.length
      ? await prisma.tag.findMany({ where: { id: { in: tagIds } } })
      : [];

    const infoboxJson = JSON.stringify(infoboxList);
    const tagsSnapshotJson = JSON.stringify(selectedTags.map((t) => t.name));

    const created = await prisma.$transaction(async (tx) => {
      const article = await tx.article.create({
        data: {
          slug,
          title,
          subtitle,
          summary,
          content,
          rarity,
          coverEmoji,
          coverImage,
          infoboxData: infoboxJson,
          status: "PUBLISHED",
          isFeatured: user.role === "ADMIN" ? isFeatured : false,
          isPlaceholder: false,
          currentRevNum: 1,
          categoryId,
          authorId: user.id,
          tags: {
            create: selectedTags.map((t) => ({ tagId: t.id })),
          },
        },
      });

      await tx.revision.create({
        data: {
          articleId: article.id,
          revisionNumber: 1,
          title,
          subtitle,
          summary,
          content,
          rarity,
          coverEmoji,
          coverImage,
          infoboxData: infoboxJson,
          tagsSnapshot: tagsSnapshotJson,
          changeSummary,
          isRollback: false,
          editorId: user.id,
        },
      });

      return article;
    });

    return NextResponse.json({ article: created }, { status: 201 });
  } catch (error) {
    console.error("Create article error:", error);
    return NextResponse.json(
      { error: "创建词条失败，请稍后重试" },
      { status: 500 }
    );
  }
}
