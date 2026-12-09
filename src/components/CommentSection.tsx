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
    <section className="mt-10 rounded-2xl border border-slate-800 bg-[#0e1424] p-6">
      <div className="mb-5 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-accent-soft" />
        <h2 className="text-base font-bold text-white">
          词条讨论与补充 ({comments.length})
        </h2>
      </div>

      {/* Comment List */}
      {comments.length > 0 ? (
        <div className="space-y-3.5">
          {comments.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: c.author.avatarColor }}
                  >
                    {c.author.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-slate-100">
                    {c.author.displayName}
                  </span>
                  {c.author.role === "ADMIN" && (
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  {c.createdAt}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {c.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-800 py-6 text-center text-xs text-slate-500">
          暂无讨论，欢迎补充实测数据或机制细节。
        </p>
      )}

      {/* Post Form */}
      <div className="mt-5 border-t border-slate-800 pt-5">
        {isLoggedIn ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="补充测试结论、配装心得或勘误建议..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-accent"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "发送中..." : "发表讨论"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
            <span>登录后可参与词条讨论与勘误补充</span>
            <Link
              href={`/login?next=/wiki/${slug}`}
              className="rounded-lg bg-accent px-3 py-1.5 font-semibold text-white"
            >
              前往登录
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
