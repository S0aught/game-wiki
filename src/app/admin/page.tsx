import Link from "next/link";
import { redirect } from "next/navigation";
import { Settings, ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site";
import { getCategoriesWithCount } from "@/lib/wiki";
import { AdminConfigClient } from "@/components/AdminConfigClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">权限不足</h1>
          <p className="mt-1 text-xs text-slate-500">
            当前账号（@{user.username}）为协作者权限，仅终端管理员（ADMIN）可访问全局配置页。
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  const [siteConfig, categories] = await Promise.all([
    getSiteConfig(),
    getCategoriesWithCount(),
  ]);

  const categoryItems = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    infoboxTemplate: c.infoboxTemplate,
    articleCount: c._count.articles,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <div className="border-b border-hairline pb-5">
        <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
          <Settings className="h-3.5 w-3.5 text-signal" />
          <span>PRTS TERMINAL CONFIGURATION</span>
        </div>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
          终端后台配置与数据分类管理
        </h1>
        <p className="mt-1.5 text-xs text-ink-secondary">
          在线调整站点名称、客户端数据版本号、终端主题色以及各个图鉴分类的默认 Infobox 字段模板
        </p>
      </div>

      <AdminConfigClient
        initialConfig={siteConfig}
        categories={categoryItems}
      />
    </div>
  );
}
