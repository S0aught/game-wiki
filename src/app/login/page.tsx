import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-4xl flex-col items-center justify-center px-5 py-16 sm:px-8">
      <div className="mb-10 text-center">
        <span className="eyebrow">Access Pass</span>
        <h1 className="text-statement mt-4 text-[clamp(2rem,4vw,3.25rem)] text-ink">
          协作者通行证
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          登录后可创建或修订词条、维护 Infobox 属性、回滚历史版本与参与讨论。
        </p>
      </div>

      {user ? (
        <div className="panel w-full max-w-md p-8 text-center">
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.displayName.slice(0, 1).toUpperCase()}
          </div>
          <h2 className="mt-4 flex items-center justify-center gap-1.5 text-xl font-medium tracking-[-0.02em] text-ink">
            {user.displayName}
            {user.role === "ADMIN" && (
              <ShieldCheck className="h-4 w-4 text-cobalt" />
            )}
          </h2>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            @{user.username} · {user.role === "ADMIN" ? "ADMIN" : "EDITOR"}
          </p>
          <p className="mt-4 text-sm text-ink-secondary">
            你当前已处于登录状态，可以直接返回首页或开始编辑图鉴词条。
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-primary !py-2 !text-xs">
              返回百科首页
            </Link>
            <Link href="/codex" className="btn-ghost !py-2 !text-xs">
              浏览图鉴库
            </Link>
          </div>
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="h-80 w-full max-w-md animate-pulse rounded-3xl bg-white/60" />
          }
        >
          <AuthForm />
        </Suspense>
      )}
    </div>
  );
}
