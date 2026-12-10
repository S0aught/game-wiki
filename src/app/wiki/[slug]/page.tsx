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
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-10">
      {/* Editorial Breadcrumb & Title Header */}
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <nav className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Link href="/codex" className="transition hover:text-cobalt">
              图鉴数据库
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/codex?category=${article.category.slug}`}
              className="text-ink transition hover:text-cobalt"
            >
              {article.category.name}
            </Link>
          </nav>

          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <h1 className="text-statement text-[clamp(2rem,4.5vw,3.5rem)] text-ink">
              {article.title}
            </h1>
            {article.subtitle && (
              <span className="text-sm text-ink-muted">{article.subtitle}</span>
            )}
          </div>

          {article.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.map(({ tag }) => (
                <Link
                  key={tag.id}
                  href={`/codex?tag=${tag.slug}`}
                  className="tag-chip bg-white transition hover:bg-cobalt hover:text-white"
                >
                  {tag.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Wiki Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href={`/wiki/${article.slug}/history`}
            className="btn-ghost !py-2 !text-xs"
          >
            <History className="h-3.5 w-3.5 text-ink-muted" />
            <span className="tabular-nums">
              v{String(article.currentRevNum).padStart(2, "0")} 历史
            </span>
          </Link>
          <Link
            href={
              user
                ? `/wiki/${article.slug}/edit`
                : `/login?next=/wiki/${article.slug}/edit`
            }
            className="btn-primary !py-2 !text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>编辑词条</span>
          </Link>
        </div>
      </div>

      {/* Two-Column Editorial Body + Sticky Spec Infobox */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Article Content */}
        <div className="order-2 lg:order-1 lg:col-span-8">
          <article className="panel p-6 sm:p-10">
            {article.summary && (
              <div className="mb-8 rounded-2xl bg-canvas p-5 text-sm leading-relaxed text-ink-secondary">
                <span className="mr-2.5 inline-flex items-center rounded-full bg-cobalt px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  摘要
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
              coverImage={article.coverImage}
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
