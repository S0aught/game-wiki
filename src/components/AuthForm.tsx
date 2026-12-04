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
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0e1424] shadow-2xl">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-800 bg-slate-900/60">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
              mode === "login"
                ? "border-b-2 border-accent bg-accent/10 text-accent-soft"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <LogIn className="h-4 w-4" />
            账号登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
              mode === "register"
                ? "border-b-2 border-accent bg-accent/10 text-accent-soft"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            注册协作者
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  用户名或电子邮箱
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="例如：admin 或 curator"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  密码
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  用户名（唯一标识）
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="3~24 位小写字母、数字或下划线"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  显示昵称
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="展示在修订历史和评论区的称呼"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  电子邮箱
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  设置密码（至少 6 位）
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入至少 6 位密码"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition hover:opacity-95 disabled:opacity-50"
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
        <div className="border-t border-slate-800 bg-slate-950/60 p-5">
          <p className="mb-3 text-xs font-medium text-slate-400">
            演示环境快捷填充（点击自动填入登录表单）：
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoAccount("admin", "admin123")}
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-left transition hover:border-amber-400/50 hover:bg-amber-500/10"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <div className="text-xs font-semibold text-amber-200">
                  总编管理员
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                  admin / admin123
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount("curator", "editor123")}
              className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-left transition hover:border-emerald-400/50 hover:bg-emerald-500/10"
            >
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <div className="text-xs font-semibold text-emerald-200">
                  图鉴协作者
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-400">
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
