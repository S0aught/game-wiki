import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json(
        { error: "请先登录后再发表评论" },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const body = await request.json();
    const content = String(body.content ?? "").trim();

    if (!content || content.length > 1000) {
      return NextResponse.json(
        { error: "评论内容不能为空且不超过 1000 字" },
        { status: 400 }
      );
    }

    const article = await prisma.article.findUnique({ where: { slug } });
    if (!article) {
      return NextResponse.json({ error: "词条不存在" }, { status: 404 });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        articleId: article.id,
        authorId: user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            username: true,
            role: true,
            avatarColor: true,
          },
        },
      },
    });

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("Create comment error:", error);
    return NextResponse.json({ error: "评论提交失败" }, { status: 500 });
  }
}
