import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  normalizeRarity,
  safeParseJson,
  type InfoboxField,
} from "@/lib/types";
import { ArticleEditorForm } from "@/components/ArticleEditorForm";
import { SectionHeading } from "@/components/SectionHeading";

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
    <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow={`修订词条 · 当前版本 v${article.currentRevNum}`}
          title={`编辑：${article.title}`}
        />

        <Link
          href={`/wiki/${article.slug}`}
          className="btn-ghost self-start !py-2 !text-xs sm:self-auto"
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
