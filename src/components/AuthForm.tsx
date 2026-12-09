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
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
              mode === "login"
                ? "border-b-2 border-accent bg-white text-accent-soft"
                : "text-slate-500 hover:text-slate-800"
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
                ? "border-b-2 border-accent bg-white text-accent-soft"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            注册协作者
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-600">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  用户名或电子邮箱
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="例如：admin 或 curator"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  密码
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  用户名（唯一标识）
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="3~24 位小写字母、数字或下划线"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  显示昵称
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="展示在修订历史和评论区的称呼"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  电子邮箱
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  设置密码（至少 6 位）
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入至少 6 位密码"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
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
        <div className="border-t border-slate-200 bg-slate-50 p-5">
          <p className="mb-3 text-xs font-medium text-slate-500">
            演示环境快捷填充（点击自动填入登录表单）：
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoAccount("admin", "admin123")}
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-left transition hover:border-amber-300 hover:bg-amber-50"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <div className="text-xs font-semibold text-amber-900">
                  PRTS 终端管理员
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                  admin / admin123
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount("curator", "editor123")}
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <div className="text-xs font-semibold text-emerald-900">
                  人事部数据员
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-500">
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
