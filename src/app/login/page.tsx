import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const [user, siteConfig] = await Promise.all([
    getCurrentUser(),
    getSiteConfig(),
  ]);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-4xl flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-soft">
          <Sparkles className="h-3.5 w-3.5" />
          {siteConfig.gameName}
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          协作者通行证
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          登录后可创建或修订词条、维护 Infobox 属性、回滚历史版本与参与讨论
        </p>
      </div>

      {user ? (
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.displayName.slice(0, 1).toUpperCase()}
          </div>
          <h2 className="mt-3 flex items-center justify-center gap-1.5 text-lg font-bold text-slate-900">
            {user.displayName}
            {user.role === "ADMIN" && (
              <ShieldCheck className="h-4 w-4 text-amber-500" />
            )}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            @{user.username} ·{" "}
            {user.role === "ADMIN" ? "站点总编管理员" : "百科协作者"}
          </p>
          <p className="mt-4 text-sm text-slate-600">
            你当前已处于登录状态，可以直接返回首页或开始编辑图鉴词条。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              返回百科首页
            </Link>
            <Link
              href="/codex"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              浏览图鉴库
            </Link>
          </div>
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="h-80 w-full max-w-md animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
          }
        >
          <AuthForm />
        </Suspense>
      )}
    </div>
  );
}
