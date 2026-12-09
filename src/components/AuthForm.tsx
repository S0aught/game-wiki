"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  KeyRound,
  LogIn,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { identifier, password }
          : { username, email, displayName, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "操作失败，请检查输入信息");
        return;
      }

      router.push(nextUrl.startsWith("/") ? nextUrl : "/");
      router.refresh();
    } catch {
      setError("网络请求异常，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount(demoId: string, demoPwd: string) {
    setMode("login");
    setIdentifier(demoId);
    setPassword(demoPwd);
    setError("");
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-card">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-hairline bg-canvas">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-3.5 text-xs font-semibold uppercase tracking-wider transition ${
              mode === "login"
                ? "border-b-2 border-ink bg-surface text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            账号登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-3.5 text-xs font-semibold uppercase tracking-wider transition ${
              mode === "register"
                ? "border-b-2 border-ink bg-surface text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            注册协作者
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" ? (
            <>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                  用户名或电子邮箱
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="例如：admin 或 curator"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                  密码
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                  用户名（唯一标识）
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="3~24 位小写字母、数字或下划线"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                  显示昵称
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="展示在修订历史和评论区的称呼"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                  电子邮箱
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                  设置密码（至少 6 位）
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入至少 6 位密码"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted outline-none transition focus:border-ink focus:bg-surface"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            {submitting
              ? "处理中..."
              : mode === "login"
                ? "立即登录"
                : "注册并进入百科"}
          </button>
        </form>

        {/* Demo Account Quick Fill */}
        <div className="border-t border-hairline bg-canvas p-5">
          <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            DEMO CREDENTIALS // CLICK TO FILL
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoAccount("admin", "admin123")}
              className="flex items-start gap-2.5 rounded-lg border border-hairline bg-surface p-3 text-left transition hover:border-ink"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
              <div>
                <div className="text-xs font-semibold text-ink">
                  PRTS 终端管理员
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                  admin / admin123
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount("curator", "editor123")}
              className="flex items-start gap-2.5 rounded-lg border border-hairline bg-surface p-3 text-left transition hover:border-ink"
            >
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <div className="text-xs font-semibold text-ink">
                  人事部数据员
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                  curator / editor123
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
