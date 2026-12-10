import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSiteConfig } from "@/lib/site";
import { getCategoriesWithCount } from "@/lib/wiki";
import { AdminConfigClient } from "@/components/AdminConfigClient";
import { SectionHeading } from "@/components/SectionHeading";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="panel p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 text-xl font-medium tracking-[-0.02em] text-ink">
            权限不足
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            当前账号（@{user.username}）为协作者权限，仅终端管理员（ADMIN）可访问全局配置页。
          </p>
          <Link href="/" className="btn-primary mt-6 !py-2 !text-xs">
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
    <div className="mx-auto max-w-5xl space-y-8 px-5 py-10 sm:px-8">
      <div className="border-b border-ink/10 pb-8">
        <SectionHeading
          eyebrow="终端配置"
          title="后台配置与分类管理"
          description="在线调整站点名称、客户端数据版本号、终端主题色以及各个图鉴分类的默认 Infobox 字段模板。"
        />
      </div>

      <AdminConfigClient
        initialConfig={siteConfig}
        categories={categoryItems}
      />
    </div>
  );
}
