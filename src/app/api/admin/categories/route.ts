import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugifyInput } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "仅管理员可创建数据分类" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const rawSlug = String(body.slug ?? "").trim();
    const description = String(body.description ?? "").trim();
    const icon = String(body.icon ?? "Database").trim() || "Database";
    const fieldsRaw = String(body.templateFields ?? "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "分类名称不能为空" },
        { status: 400 }
      );
    }

    const slug = slugifyInput(rawSlug || name);
    const exists = await prisma.category.findUnique({ where: { slug } });
    if (exists) {
      return NextResponse.json(
        { error: `分类标识 "${slug}" 已存在，请更换` },
        { status: 409 }
      );
    }

    const parsedFields = fieldsRaw
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((key, idx) => ({
        key,
        defaultValue: "",
        highlight: idx < 2,
      }));

    const count = await prisma.category.count();
    const created = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        icon,
        sortOrder: count + 1,
        infoboxTemplate: JSON.stringify(parsedFields),
      },
    });

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json({ error: "新建分类失败" }, { status: 500 });
  }
}
