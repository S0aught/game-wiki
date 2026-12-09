import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Edit3, History } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  normalizeRarity,
  safeParseJson,
  type InfoboxField,
} from "@/lib/types";
import { WikiMarkdown } from "@/components/WikiMarkdown";
import { InfoboxCard } from "@/components/InfoboxCard";
import { CommentSection } from "@/components/CommentSection";

export const dynamic = "force-dynamic";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;

  const [article, user, allLinks] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      include: {
        category: true,
        author: { select: { displayName: true, username: true } },
        tags: { include: { tag: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            author: {
              select: {
                displayName: true,
                username: true,
                role: true,
                avatarColor: true,
              },
            },
          },
        },
      },
    }),
    getCurrentUser(),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: { title: true, slug: true },
    }),
  ]);

  if (!article) {
    notFound();
  }

  // 更新阅读计数（不阻塞主结果返回）
  await prisma.article
    .update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => {});

  const titleToSlug: Record<string, string> = {};
  for (const item of allLinks) {
    titleToSlug[item.title] = item.slug;
  }

  const infobox = safeParseJson<InfoboxField[]>(article.infoboxData, []);
  const rarity = normalizeRarity(article.rarity);

  const formattedComments = article.comments.map((c) => ({
    id: c.id,
    content: c.content,
    createdAt: new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(c.createdAt),
    author: c.author,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Breadcrumb & Actions */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <nav className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/codex" className="hover:text-slate-900">
              图鉴数据库
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/codex?category=${article.category.slug}`}
              className="text-accent-soft hover:underline"
            >
              {article.category.name}
            </Link>
          </nav>

          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {article.title}
            </h1>
            {article.isPlaceholder && (
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                通用占位模板
              </span>
            )}
          </div>

          {article.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {article.tags.map(({ tag }) => (
                <Link
                  key={tag.id}
                  href={`/codex?tag=${tag.slug}`}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600 transition hover:border-accent/50 hover:text-accent-soft"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Wiki Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href={`/wiki/${article.slug}/history`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-400 hover:text-slate-900"
          >
            <History className="h-3.5 w-3.5 text-accent-soft" />
            历史版本 (v{article.currentRevNum})
          </Link>
          <Link
            href={
              user
                ? `/wiki/${article.slug}/edit`
                : `/login?next=/wiki/${article.slug}/edit`
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <Edit3 className="h-3.5 w-3.5" />
            编辑词条
          </Link>
        </div>
      </div>

      {/* Two-Column Wiki Body + Structured Infobox */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Article Content */}
        <div className="order-2 lg:order-1 lg:col-span-8">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            {article.summary && (
              <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
                <span className="mr-2 font-semibold text-accent-soft">
                  词条摘要
                </span>
                {article.summary}
              </div>
            )}

            <WikiMarkdown
              content={article.content}
              titleToSlug={titleToSlug}
            />
          </article>

          <CommentSection
            slug={article.slug}
            comments={formattedComments}
            isLoggedIn={Boolean(user)}
          />
        </div>

        {/* Right Sticky Infobox */}
        <div className="order-1 lg:order-2 lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <InfoboxCard
              title={article.title}
              subtitle={article.subtitle}
              coverEmoji={article.coverEmoji}
              rarity={rarity}
              categoryName={article.category.name}
              categorySlug={article.category.slug}
              infobox={infobox}
              currentRevNum={article.currentRevNum}
              viewCount={article.viewCount + 1}
              updatedAt={article.updatedAt}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
