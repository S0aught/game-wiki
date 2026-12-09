"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageSquare, Send, ShieldCheck } from "lucide-react";

interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  author: {
    displayName: string;
    username: string;
    role: string;
    avatarColor: string;
  };
}

interface CommentSectionProps {
  slug: string;
  comments: CommentItem[];
  isLoggedIn: boolean;
}

export function CommentSection({
  slug,
  comments,
  isLoggedIn,
}: CommentSectionProps) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/articles/${slug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "发表评论失败");
        return;
      }

      setContent("");
      router.refresh();
    } catch {
      setError("网络请求异常，请稍后再试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-hairline bg-surface p-6 shadow-card sm:p-8">
      <div className="mb-6 flex items-center justify-between border-b border-hairline pb-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-4 w-4 text-signal" />
          <h2 className="text-base font-bold tracking-[-0.02em] text-ink">
            词条讨论与补充
          </h2>
        </div>
        <span className="tabular-nums font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          {String(comments.length).padStart(2, "0")} NOTES
        </span>
      </div>

      {/* Comment List */}
      {comments.length > 0 ? (
        <div className="divide-y divide-hairline rounded-lg border border-hairline bg-canvas/50">
          {comments.map((c) => (
            <div key={c.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold text-white"
                    style={{ backgroundColor: c.author.avatarColor }}
                  >
                    {c.author.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {c.author.displayName}
                  </span>
                  {c.author.role === "ADMIN" && (
                    <ShieldCheck className="h-3.5 w-3.5 text-signal" />
                  )}
                </div>
                <span className="tabular-nums font-mono text-[11px] text-ink-muted">
                  {c.createdAt}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                {c.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-hairline py-8 text-center font-mono text-xs text-ink-muted">
          暂无讨论，欢迎补充实测数据或机制细节。
        </p>
      )}

      {/* Post Form */}
      <div className="mt-6 border-t border-hairline pt-6">
        {isLoggedIn ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="补充测试结论、配装心得或勘误建议..."
              className="w-full rounded-lg border border-hairline bg-canvas p-3 text-xs text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "发送中..." : "发表讨论"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between rounded-lg border border-hairline bg-canvas px-4 py-3 text-xs text-ink-secondary">
            <span>登录后可参与词条讨论与勘误补充</span>
            <Link
              href={`/login?next=/wiki/${slug}`}
              className="rounded-md bg-ink px-3 py-1.5 font-semibold text-white transition hover:bg-accent"
            >
              前往登录
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
