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
      <div className="panel overflow-hidden">
        {/* Mode Tabs */}
        <div className="p-2">
          <div className="grid grid-cols-2 rounded-full bg-canvas p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all duration-300 ${
                mode === "login"
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink-secondary hover:text-ink"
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
              className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all duration-300 ${
                mode === "register"
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              注册协作者
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6 pt-3">
          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  用户名或电子邮箱
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="例如：admin 或 curator"
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  密码
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="field"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  用户名（唯一标识）
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="3~24 位小写字母、数字或下划线"
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  显示昵称
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="展示在修订历史和评论区的称呼"
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  电子邮箱
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  设置密码（至少 6 位）
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入至少 6 位密码"
                  className="field"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-2 w-full !py-3"
          >
            <KeyRound className="h-4 w-4" />
            {submitting
              ? "处理中…"
              : mode === "login"
                ? "立即登录"
                : "注册并进入百科"}
          </button>
        </form>

        {/* Demo Account Quick Fill */}
        <div className="border-t border-hairline/70 bg-canvas/70 p-5">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
            演示账号 · 点击快速填充
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoAccount("admin", "admin123")}
              className="flex items-start gap-2.5 rounded-2xl bg-white p-3.5 text-left shadow-card transition hover:ring-2 hover:ring-cobalt"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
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
              className="flex items-start gap-2.5 rounded-2xl bg-white p-3.5 text-left shadow-card transition hover:ring-2 hover:ring-cobalt"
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
