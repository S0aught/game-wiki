import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { normalizeRarity, type InfoboxField } from "@/lib/types";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      category: true,
      author: {
        select: { id: true, username: true, displayName: true, avatarColor: true },
      },
      tags: { include: { tag: true } },
    },
  });

  if (!article) {
    return NextResponse.json({ error: "未找到该词条" }, { status: 404 });
  }

  return NextResponse.json({ article });
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { error: "请先登录后再编辑词条" },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const existing = await prisma.article.findUnique({
      where: { slug },
    });

    if (!existing) {
      return NextResponse.json({ error: "词条不存在" }, { status: 404 });
    }

    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const subtitle = String(body.subtitle ?? "").trim();
    const summary = String(body.summary ?? "").trim();
    const content = String(body.content ?? "").trim();
    const categoryId = String(body.categoryId ?? existing.categoryId).trim();
    const rarity = normalizeRarity(body.rarity);
    const coverEmoji =
      String(body.coverEmoji ?? existing.coverEmoji).trim() || "PRTS";
    const coverImage =
      typeof body.coverImage === "string"
        ? body.coverImage.trim()
        : existing.coverImage;
    const changeSummary =
      String(body.changeSummary ?? "").trim() || "修订词条内容与属性";
    const isFeatured =
      user.role === "ADMIN" && typeof body.isFeatured === "boolean"
        ? body.isFeatured
        : existing.isFeatured;

    if (!title || !content || !categoryId) {
      return NextResponse.json(
        { error: "词条标题、所属分类与正文内容不能为空" },
        { status: 400 }
      );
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

    const updated = await prisma.$transaction(async (tx) => {
      const nextRevNum = existing.currentRevNum + 1;

      await tx.articleTag.deleteMany({
        where: { articleId: existing.id },
      });

      const article = await tx.article.update({
        where: { id: existing.id },
        data: {
          title,
          subtitle,
          summary,
          content,
          rarity,
          coverEmoji,
          coverImage,
          infoboxData: infoboxJson,
          categoryId,
          isFeatured,
          currentRevNum: nextRevNum,
          tags: {
            create: selectedTags.map((t) => ({ tagId: t.id })),
          },
        },
      });

      await tx.revision.create({
        data: {
          articleId: existing.id,
          revisionNumber: nextRevNum,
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

    return NextResponse.json({ article: updated });
  } catch (error) {
    console.error("Update article error:", error);
    return NextResponse.json(
      { error: "保存词条修订失败，请稍后重试" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const { slug } = await context.params;
    const existing = await prisma.article.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "词条不存在" }, { status: 404 });
    }

    if (user.role !== "ADMIN" && existing.authorId !== user.id) {
      return NextResponse.json(
        { error: "仅管理员或词条创建者可删除词条" },
        { status: 403 }
      );
    }

    await prisma.article.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete article error:", error);
    return NextResponse.json({ error: "删除词条失败" }, { status: 500 });
  }
}
