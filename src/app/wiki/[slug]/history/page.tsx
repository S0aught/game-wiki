import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, History } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeParseJson, type InfoboxField } from "@/lib/types";
import {
  RevisionDiffViewer,
  type RevisionDTO,
} from "@/components/RevisionDiffViewer";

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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            <History className="h-3.5 w-3.5 text-signal" />
            <span>REVISION HISTORY &amp; DIFF</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            版本历史与修订对比：{article.title}
          </h1>
          <p className="mt-1.5 text-xs text-ink-secondary">
            支持对比任意两个历史版本的 Infobox 属性表与 Markdown 正文差异，并可一键无损回滚
          </p>
        </div>

        <Link
          href={`/wiki/${article.slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink shadow-sm transition hover:border-ink"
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
