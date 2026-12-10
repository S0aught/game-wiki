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
    <section className="panel mt-8 p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between border-b border-hairline/70 pb-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-4 w-4 text-cobalt" />
          <h2 className="text-lg font-medium tracking-[-0.02em] text-ink">
            词条讨论与补充
          </h2>
        </div>
        <span className="tabular-nums rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-ink-muted">
          {String(comments.length).padStart(2, "0")} 条讨论
        </span>
      </div>

      {/* Comment List */}
      {comments.length > 0 ? (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-2xl bg-canvas p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: c.author.avatarColor }}
                  >
                    {c.author.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {c.author.displayName}
                  </span>
                  {c.author.role === "ADMIN" && (
                    <ShieldCheck className="h-3.5 w-3.5 text-cobalt" />
                  )}
                </div>
                <span className="tabular-nums text-[11px] text-ink-muted">
                  {c.createdAt}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                {c.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl bg-canvas py-10 text-center text-xs text-ink-muted">
          暂无讨论，欢迎补充实测数据或机制细节。
        </p>
      )}

      {/* Post Form */}
      <div className="mt-6 border-t border-hairline/70 pt-6">
        {isLoggedIn ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="补充测试结论、配装心得或勘误建议…"
              className="field text-sm"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="btn-primary !py-2 !text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "发送中…" : "发表讨论"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between rounded-2xl bg-canvas px-5 py-4 text-xs text-ink-secondary">
            <span>登录后可参与词条讨论与勘误补充</span>
            <Link
              href={`/login?next=/wiki/${slug}`}
              className="btn-primary !px-4 !py-1.5 !text-xs"
            >
              前往登录
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
