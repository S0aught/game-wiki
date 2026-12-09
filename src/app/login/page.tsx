import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-4xl flex-col items-center justify-center px-4 py-14 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-2 rounded border border-hairline bg-surface px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          PRTS // ACCESS PASS
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
          协作者通行证
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          登录后可创建或修订词条、维护 Infobox 属性、回滚历史版本与参与讨论
        </p>
      </div>

      {user ? (
        <div className="w-full max-w-md rounded-xl border border-hairline bg-surface p-7 text-center shadow-card">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg font-mono text-xl font-bold text-white"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.displayName.slice(0, 1).toUpperCase()}
          </div>
          <h2 className="mt-3.5 flex items-center justify-center gap-1.5 text-lg font-bold tracking-[-0.02em] text-ink">
            {user.displayName}
            {user.role === "ADMIN" && (
              <ShieldCheck className="h-4 w-4 text-signal" />
            )}
          </h2>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            @{user.username} ·{" "}
            {user.role === "ADMIN" ? "ADMIN" : "EDITOR"}
          </p>
          <p className="mt-4 text-sm text-ink-secondary">
            你当前已处于登录状态，可以直接返回首页或开始编辑图鉴词条。
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent"
            >
              返回百科首页
            </Link>
            <Link
              href="/codex"
              className="rounded-lg border border-hairline bg-canvas px-4 py-2 text-sm font-medium text-ink transition hover:border-ink"
            >
              浏览图鉴库
            </Link>
          </div>
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="h-80 w-full max-w-md animate-pulse rounded-xl border border-hairline bg-subtle" />
          }
        >
          <AuthForm />
        </Suspense>
      )}
    </div>
  );
}
