import { redirect } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArticleEditorForm } from "@/components/ArticleEditorForm";

export const dynamic = "force-dynamic";

interface NewArticlePageProps {
  searchParams: Promise<{ title?: string }>;
}

export default async function NewArticlePage({
  searchParams,
}: NewArticlePageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);

  if (!user) {
    redirect("/login?next=/wiki/new");
  }

  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        infoboxTemplate: true,
      },
    }),
    prisma.tag.findMany({
      orderBy: [{ group: "asc" }, { name: "asc" }],
      select: { id: true, name: true, group: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <div className="flex items-center gap-2 text-accent-soft">
          <PlusCircle className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Create Entry
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">创建新百科词条</h1>
        <p className="mt-1 text-xs text-slate-500">
          支持根据分类一键生成结构化 Infobox 属性字段，提交后将自动记录初始修订版本 v1
        </p>
      </div>

      <ArticleEditorForm
        mode="create"
        isAdmin={user.role === "ADMIN"}
        categories={categories}
        tags={tags}
        prefillTitle={params.title?.trim() || ""}
      />
    </div>
  );
}
