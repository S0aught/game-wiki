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
    <div className="space-y-4 text-sm leading-7 text-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="mt-8 border-b border-slate-200 pb-2 text-xl font-bold text-slate-900 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 text-base font-bold text-slate-800">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="leading-7 text-slate-700">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-1.5 pl-5 text-slate-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1.5 pl-5 text-slate-700">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-xl border-l-4 border-accent bg-accent/5 px-4 py-3 text-xs text-slate-700">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-accent-soft">
              {children}
            </code>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-50 text-slate-700">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-slate-200 px-3.5 py-2.5 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-slate-100 px-3.5 py-2.5 text-slate-700">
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
                      ? "border-b border-dashed border-amber-500/70 font-medium text-amber-700 transition hover:text-amber-800"
                      : "font-medium text-accent-soft underline decoration-accent/40 underline-offset-4 transition hover:opacity-80"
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
                className="text-accent-soft underline hover:opacity-80"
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
