import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArticleEditorForm } from "@/components/ArticleEditorForm";
import { SectionHeading } from "@/components/SectionHeading";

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
    <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-8">
      <div className="border-b border-ink/10 pb-8">
        <SectionHeading
          eyebrow="新建档案"
          title="创建新百科词条"
          description="支持根据分类一键生成结构化 Infobox 属性字段，提交后将自动记录初始修订版本 v1。"
        />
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
