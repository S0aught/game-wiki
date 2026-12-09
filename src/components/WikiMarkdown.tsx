import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface WikiMarkdownProps {
  content: string;
  titleToSlug?: Record<string, string>;
}

/**
 * 将 [[词条名称]] 语法转换为标准 Markdown 链接：
 * - 已存在词条 -> /wiki/<slug>
 * - 未创建词条 -> /wiki/new?title=<词条名称>
 */
function transformWikiLinks(
  markdown: string,
  titleToSlug: Record<string, string>
): string {
  return markdown.replace(/\[\[([^\]]+)\]\]/g, (_match, rawTitle: string) => {
    const title = rawTitle.trim();
    const matchedSlug = titleToSlug[title];
    if (matchedSlug) {
      return `[${title}](/wiki/${matchedSlug})`;
    }
    return `[${title} ⊕](/wiki/new?title=${encodeURIComponent(title)})`;
  });
}

export function WikiMarkdown({
  content,
  titleToSlug = {},
}: WikiMarkdownProps) {
  const processed = transformWikiLinks(content, titleToSlug);

  return (
    <div className="space-y-4 text-sm leading-7 text-ink-secondary">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="mt-9 flex items-center gap-2.5 border-b border-hairline pb-2.5 text-lg font-bold tracking-[-0.02em] text-ink first:mt-0">
              <span className="h-4 w-1 rounded-full bg-accent" />
              <span>{children}</span>
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 text-sm font-bold tracking-[-0.01em] text-ink">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="leading-7 text-ink-secondary">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-1.5 pl-5 text-ink-secondary marker:text-ink-muted">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1.5 pl-5 text-ink-secondary marker:font-mono marker:text-xs marker:text-ink-muted">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-lg border-l-2 border-ink bg-canvas px-4 py-3 text-xs leading-relaxed text-ink-secondary">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[12px] text-ink">
              {children}
            </code>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-lg border border-hairline bg-surface">
              <table className="w-full border-collapse text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-canvas font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-hairline px-4 py-2.5 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="tabular-nums border-b border-hairline/70 px-4 py-2.5 text-ink-secondary last:border-b-0">
              {children}
            </td>
          ),
          a: ({ href, children }) => {
            const url = href || "#";
            const isRedLink = url.startsWith("/wiki/new?title=");
            if (url.startsWith("/")) {
              return (
                <Link
                  href={url}
                  className={
                    isRedLink
                      ? "border-b border-dashed border-signal/70 font-medium text-signal transition hover:opacity-80"
                      : "font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
                  }
                  title={isRedLink ? "该词条尚未创建，点击立即创建" : undefined}
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}
