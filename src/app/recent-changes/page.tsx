import Link from "next/link";
import { getRecentRevisions } from "@/lib/wiki";

export const metadata = { title: "最近更改" };
export const dynamic = "force-dynamic";

const revisionTime = new Intl.DateTimeFormat("zh-CN", {
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export default async function RecentChangesPage() {
  const revisions = await getRecentRevisions();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-8 lg:py-14">
      <header>
        <h1 className="text-statement text-[clamp(2.25rem,5vw,4.25rem)] text-ink">最近更改</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
          查看最近的词条编辑和回滚记录。
        </p>
      </header>

      {revisions.length > 0 ? (
        <ol className="panel divide-y divide-hairline/70 p-2">
          {revisions.map((revision) => (
            <li
              key={revision.id}
              className="group flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-canvas sm:items-center sm:px-5"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: revision.editor.avatarColor }}
              >
                {revision.editor.displayName.slice(0, 1).toUpperCase()}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/wiki/${revision.article.slug}`}
                      className="text-[15px] font-semibold text-ink transition-colors hover:text-cobalt"
                    >
                      {revision.article.title}
                    </Link>
                    <Link
                      href={`/wiki/${revision.article.slug}/history`}
                      aria-label={`${revision.article.title}的版本历史，v${revision.revisionNumber}`}
                      className="tabular-nums rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-secondary transition group-hover:bg-white hover:!bg-cobalt hover:!text-white"
                    >
                      v{revision.revisionNumber}
                    </Link>
                    {revision.isRollback && (
                      <span className="rounded-full bg-cobalt-50 px-2 py-0.5 text-[11px] font-medium text-cobalt">
                        回滚
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 break-words text-[13px] text-ink-secondary">
                    <span className="text-ink">{revision.editor.displayName}</span> · {revision.changeSummary}
                  </p>
                </div>
                <time dateTime={revision.createdAt.toISOString()} className="tabular-nums shrink-0 text-xs text-ink-muted">
                  {revisionTime.format(revision.createdAt)}
                </time>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="panel px-6 py-10 text-center text-sm text-ink-secondary">暂无更改记录。</p>
      )}
    </div>
  );
}
