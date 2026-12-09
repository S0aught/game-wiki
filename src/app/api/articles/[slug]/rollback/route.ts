import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { safeParseJson } from "@/lib/types";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { error: "请先登录后再执行版本回滚" },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const body = await request.json();
    const targetRevNum = Number(body.revisionNumber);

    if (!Number.isInteger(targetRevNum) || targetRevNum < 1) {
      return NextResponse.json(
        { error: "无效的目标修订版本号" },
        { status: 400 }
      );
    }

    const article = await prisma.article.findUnique({
      where: { slug },
    });

    if (!article) {
      return NextResponse.json({ error: "词条不存在" }, { status: 404 });
    }

    const targetRevision = await prisma.revision.findUnique({
      where: {
        articleId_revisionNumber: {
          articleId: article.id,
          revisionNumber: targetRevNum,
        },
      },
    });

    if (!targetRevision) {
      return NextResponse.json(
        { error: `未找到历史版本 v${targetRevNum}` },
        { status: 404 }
      );
    }

    const snapshotTagNames = safeParseJson<string[]>(
      targetRevision.tagsSnapshot,
      []
    );
    const matchingTags = snapshotTagNames.length
      ? await prisma.tag.findMany({
          where: { name: { in: snapshotTagNames } },
        })
      : [];

    const restored = await prisma.$transaction(async (tx) => {
      const nextRevNum = article.currentRevNum + 1;

      await tx.articleTag.deleteMany({
        where: { articleId: article.id },
      });

      const updatedArticle = await tx.article.update({
        where: { id: article.id },
        data: {
          title: targetRevision.title,
          subtitle: targetRevision.subtitle,
          summary: targetRevision.summary,
          content: targetRevision.content,
          rarity: targetRevision.rarity,
          coverEmoji: targetRevision.coverEmoji,
          coverImage: targetRevision.coverImage,
          infoboxData: targetRevision.infoboxData,
          currentRevNum: nextRevNum,
          tags: {
            create: matchingTags.map((t) => ({ tagId: t.id })),
          },
        },
      });

      await tx.revision.create({
        data: {
          articleId: article.id,
          revisionNumber: nextRevNum,
          title: targetRevision.title,
          subtitle: targetRevision.subtitle,
          summary: targetRevision.summary,
          content: targetRevision.content,
          rarity: targetRevision.rarity,
          coverEmoji: targetRevision.coverEmoji,
          coverImage: targetRevision.coverImage,
          infoboxData: targetRevision.infoboxData,
          tagsSnapshot: targetRevision.tagsSnapshot,
          changeSummary: `回滚至历史版本 v${targetRevNum}`,
          isRollback: true,
          editorId: user.id,
        },
      });

      return updatedArticle;
    });

    return NextResponse.json({ article: restored });
  } catch (error) {
    console.error("Rollback error:", error);
    return NextResponse.json(
      { error: "版本回滚失败，请稍后重试" },
      { status: 500 }
    );
  }
}
