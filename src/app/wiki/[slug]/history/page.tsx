import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeParseJson, type InfoboxField } from "@/lib/types";
import {
  RevisionDiffViewer,
  type RevisionDTO,
} from "@/components/RevisionDiffViewer";
import { SectionHeading } from "@/components/SectionHeading";

export const dynamic = "force-dynamic";

interface HistoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticleHistoryPage({ params }: HistoryPageProps) {
  const { slug } = await params;

  const [article, user] = await Promise.all([
    prisma.article.findUnique({
      where: { slug },
      include: {
        revisions: {
          orderBy: { revisionNumber: "desc" },
          include: {
            editor: {
              select: { displayName: true, avatarColor: true },
            },
          },
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!article) {
    notFound();
  }

  const revisionList: RevisionDTO[] = article.revisions.map((rev) => ({
    id: rev.id,
    revisionNumber: rev.revisionNumber,
    title: rev.title,
    rarity: rev.rarity,
    content: rev.content,
    infobox: safeParseJson<InfoboxField[]>(rev.infoboxData, []),
    tags: safeParseJson<string[]>(rev.tagsSnapshot, []),
    changeSummary: rev.changeSummary,
    isRollback: rev.isRollback,
    createdAtFormatted: new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(rev.createdAt),
    editorName: rev.editor.displayName,
    editorColor: rev.editor.avatarColor,
  }));

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-10 sm:px-8 lg:px-10">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <SectionHeading
          eyebrow="版本历史与对比"
          title={article.title}
          count={revisionList.length}
          description="支持对比任意两个历史版本的 Infobox 属性表与 Markdown 正文差异，并可一键无损回滚。"
        />

        <Link
          href={`/wiki/${article.slug}`}
          className="btn-ghost self-start !py-2 !text-xs sm:self-auto"
        >
          <ChevronLeft className="h-4 w-4" />
          返回词条阅读页
        </Link>
      </div>

      <RevisionDiffViewer
        slug={article.slug}
        currentRevNum={article.currentRevNum}
        revisions={revisionList}
        isLoggedIn={Boolean(user)}
      />
    </div>
  );
}
