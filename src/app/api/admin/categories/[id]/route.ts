import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "仅管理员可删除数据分类" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { articles: true } } },
    });

    if (!category) {
      return NextResponse.json({ error: "分类不存在" }, { status: 404 });
    }

    if (category._count.articles > 0) {
      return NextResponse.json(
        {
          error: `该分类下仍包含 ${category._count.articles} 篇数据词条，请先删除或转移词条后再移除分类`,
        },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete category error:", error);
    return NextResponse.json({ error: "删除分类失败" }, { status: 500 });
  }
}
