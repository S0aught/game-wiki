import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, Edit3 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  normalizeRarity,
  safeParseJson,
  type InfoboxField,
} from "@/lib/types";
import { ArticleEditorForm } from "@/components/ArticleEditorForm";

export const dynamic = "force-dynamic";

interface EditArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditArticlePage({
  params,
}: EditArticlePageProps) {
  const { slug } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=/wiki/${slug}/edit`);
  }

  const [article, categories, tags] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      include: { tags: true },
    }),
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

  if (!article) {
    notFound();
  }

  const canDelete = user.role === "ADMIN" || article.authorId === user.id;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-accent-soft">
            <Edit3 className="h-4 w-4" />
            <span className="text-xs font-semibold">
              修订词条 · 当前版本 v{article.currentRevNum}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            编辑：{article.title}
          </h1>
        </div>

        <Link
          href={`/wiki/${article.slug}`}
          className="inline-flex items-center gap-1 text-xs text-slate-500 transition hover:text-slate-900"
        >
          <ChevronLeft className="h-4 w-4" />
          返回词条详情
        </Link>
      </div>

      <ArticleEditorForm
        mode="edit"
        isAdmin={user.role === "ADMIN"}
        canDelete={canDelete}
        categories={categories}
        tags={tags}
        initialData={{
          slug: article.slug,
          title: article.title,
          subtitle: article.subtitle,
          summary: article.summary,
          content: article.content,
          categoryId: article.categoryId,
          rarity: normalizeRarity(article.rarity),
          coverEmoji: article.coverEmoji,
          coverImage: article.coverImage,
          isFeatured: article.isFeatured,
          infobox: safeParseJson<InfoboxField[]>(article.infoboxData, []),
          tagIds: article.tags.map((t) => t.tagId),
        }}
      />
    </div>
  );
}
