import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { getSiteConfig } from "@/lib/site";
import { getCurrentUser } from "@/lib/auth";
import {
  getCategoriesWithCount,
  getRecentRevisions,
  getWikiStats,
} from "@/lib/wiki";
import { SectionHeading } from "@/components/SectionHeading";
import { HeroScene } from "@/components/HeroScene";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

const pad = (n: number) => String(n).padStart(2, "0");

// PRTS 首页的分类图集：https://static.prts.wiki/Mpbuttons.4DCFB205.png
const categoryIconPositions = {
  operators: "0% 0%",
  enemies: "25% 0%",
  stages: "50% 0%",
};

function InlineCategoryIcon({ category }: { category: keyof typeof categoryIconPositions }) {
  return (
    <span
      aria-hidden="true"
      className="mx-1 inline-flex h-[0.95em] w-[1.55em] items-center justify-center rounded-full bg-stage align-[-0.04em]"
    >
      <span
        className="size-[0.8em] bg-[url('/images/prts/category-icons.png')] bg-[length:500%_300%] bg-no-repeat"
        style={{ backgroundPosition: categoryIconPositions[category] }}
      />
    </span>
  );
}

export default async function HomePage() {
  const [siteConfig, user, categories, recentRevisions, stats] =
    await Promise.all([
      getSiteConfig(),
      getCurrentUser(),
      getCategoriesWithCount(),
      getRecentRevisions(6),
      getWikiStats(),
    ]);

  const genres = siteConfig.genreTags
    .split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const telemetry = [
    { label: "收录词条", value: stats.articleCount },
    { label: "图鉴分类", value: stats.categoryCount },
    { label: "修订快照", value: stats.revisionCount },
    { label: "协作者", value: stats.userCount },
  ];

  return (
    <div>
      {/* ==============================================================
          HERO — 宣言 + 实时 3D 舞台
         ============================================================== */}
      <section className="px-3 sm:px-5 lg:px-8">
        <div className="grid gap-6 px-2 pb-8 pt-4 sm:px-3 lg:grid-cols-12 lg:px-2 lg:pb-10">
          <h1 className="stagger text-statement text-[clamp(1.75rem,3.2vw,2.75rem)] !font-extrabold text-ink lg:col-span-6 lg:col-start-4">
            <span className="block">我们将泰拉大地的每一份数据，</span>
            <span className="block">构建成可实时检索的</span>
            <span className="block">沉浸式档案宇宙。</span>
          </h1>
          <div className="flex animate-fade-in flex-col justify-end gap-3 text-sm text-ink-secondary lg:col-span-3 lg:items-end lg:text-right">
            <p className="max-w-xs leading-relaxed">{siteConfig.wikiSubtitle}</p>
            <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cobalt opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cobalt" />
              </span>
              {siteConfig.gameVersion}
            </span>
          </div>
        </div>

        {/* 舞台 */}
        <div className="relative isolate h-[min(82vh,860px)] min-h-[560px] animate-fade-in overflow-hidden rounded-[28px] bg-stage text-white">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_55%_45%,#1a1f45_0%,#0b0d17_70%)]" />
          <HeroScene />
          <div className="stage-vignette pointer-events-none absolute inset-0" />
          <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay" />

          {/* 顶部标签 */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-6 sm:p-8">
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full bg-white/[0.08] px-3 py-1.5 text-[11px] font-medium text-white/80 ring-1 ring-inset ring-white/10 backdrop-blur-md"
                >
                  {g}
                </span>
              ))}
            </div>
            <span className="hidden text-right text-[11px] uppercase leading-relaxed tracking-[0.18em] text-white/40 sm:block">
              Realtime
              <br />
              Interactive
            </span>
          </div>

          {/* 底部标题 + 检索 */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
            <div className="pointer-events-none">
              <div className="text-[11px] uppercase tracking-[0.22em] text-white/50">
                Arknights Data Archive
              </div>
              <div className="mt-3 text-[clamp(3rem,8vw,7.5rem)] font-bold leading-[0.9] tracking-[-0.055em]">
                {siteConfig.gameName}
              </div>
            </div>

            <div className="flex w-full max-w-md flex-col gap-3 lg:items-end">
              <form
                action="/search"
                method="GET"
                className="flex w-full items-center gap-2 rounded-full bg-white/[0.08] p-1.5 pl-5 ring-1 ring-inset ring-white/15 backdrop-blur-xl transition focus-within:bg-white/[0.12] focus-within:ring-white/40"
              >
                <Search className="h-4 w-4 shrink-0 text-white/50" />
                <input
                  type="text"
                  name="q"
                  placeholder="检索干员、敌人、关卡编号…"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white placeholder-white/40 outline-none"
                />
                <button type="submit" className="btn-accent !py-2.5">
                  检索 <span className="pill-dot" />
                </button>
              </form>
              <div className="flex items-center gap-4 text-xs text-white/50">
                <Link href="/codex" className="inline-flex items-center gap-1 transition hover:text-white">
                  进入图鉴数据库 <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce" /> 向下滚动
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        {/* ==============================================================
            INTRO — 图文混排宣言 + 数据
           ============================================================== */}
        <section className="grid gap-12 py-28 lg:grid-cols-12 lg:py-40">
          <div className="lg:col-span-3">
            <span className="eyebrow">关于档案</span>
          </div>
          <div className="lg:col-span-9">
            <p className="text-statement text-[clamp(1.9rem,4vw,3.6rem)] !font-semibold text-ink">
              收录
              <InlineCategoryIcon category="operators" />
              干员各阶段面板、
              <InlineCategoryIcon category="enemies" />
              敌方档案与
              <InlineCategoryIcon category="stages" />
              作战关卡参数，
              <span className="text-ink-muted">
                每一次修订都被完整记录，可随时对比与回滚。
              </span>
            </p>

            <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-hairline md:grid-cols-4">
              {telemetry.map((t) => (
                <div key={t.label} className="group bg-canvas p-6 transition-colors duration-500 hover:bg-white">
                  <dt className="text-xs text-ink-muted">{t.label}</dt>
                  <dd className="tabular-nums mt-6 text-5xl font-medium tracking-[-0.05em] text-ink transition-colors duration-500 group-hover:text-cobalt">
                    {pad(t.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ==============================================================
            SECTORS — 数据板块
           ============================================================== */}
        <section className="pb-28 lg:pb-40">
          <div className="mb-12">
            <SectionHeading eyebrow="数据板块" title="Explore Sectors" count={categories.length} />
          </div>

          <div className="border-t border-ink/10">
            {categories.map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/codex?category=${cat.slug}`}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-6 border-b border-ink/10 py-7 sm:gap-10 sm:py-9"
              >
                <span className="tabular-nums w-8 text-sm text-ink-muted">{pad(idx + 1)}</span>
                <div className="min-w-0 transition-transform duration-700 ease-expo group-hover:translate-x-3">
                  <h3 className="text-[clamp(1.8rem,4.5vw,4rem)] font-medium leading-none tracking-[-0.045em] text-ink transition-colors duration-500 group-hover:text-cobalt">
                    {cat.name}
                    <sup className="tabular-nums ml-2 align-super text-sm font-medium tracking-normal text-ink-muted">
                      ({pad(cat._count.articles)})
                    </sup>
                  </h3>
                  <p className="mt-3 line-clamp-1 max-w-xl text-sm text-ink-secondary">
                    {cat.description || "浏览该分类下的全部百科词条"}
                  </p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-card transition-all duration-700 ease-expo group-hover:scale-110 group-hover:bg-cobalt group-hover:text-white sm:h-16 sm:w-16">
                  <ArrowUpRight className="h-5 w-5 transition-transform duration-700 ease-expo group-hover:rotate-45" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ==============================================================
            LEDGER — 最近更改
           ============================================================== */}
        <section className="grid gap-10 pb-28 lg:grid-cols-12 lg:pb-32">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow="最近更改"
                title="Revision Stream"
                description="每一次编辑、回滚都会生成可追溯的版本快照。"
              />
            </div>
          </div>
          <ol className="panel divide-y divide-hairline/70 p-2 lg:col-span-8">
            {recentRevisions.map((rev) => (
              <li
                key={rev.id}
                className="group flex items-center gap-4 rounded-2xl px-4 py-4 transition-colors duration-300 hover:bg-canvas sm:px-5"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: rev.editor.avatarColor }}
                >
                  {rev.editor.displayName.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/wiki/${rev.article.slug}`}
                      className="text-[15px] font-semibold tracking-[-0.01em] text-ink transition-colors hover:text-cobalt"
                    >
                      {rev.article.title}
                    </Link>
                    <Link
                      href={`/wiki/${rev.article.slug}/history`}
                      className="tabular-nums rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-secondary transition group-hover:bg-white hover:!bg-cobalt hover:!text-white"
                    >
                      v{rev.revisionNumber}
                    </Link>
                    {rev.isRollback && (
                      <span className="rounded-full bg-cobalt-50 px-2 py-0.5 text-[11px] font-medium text-cobalt">
                        回滚
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[13px] text-ink-secondary">
                    <span className="text-ink">{rev.editor.displayName}</span> · {rev.changeSummary}
                  </p>
                </div>
                <span className="tabular-nums hidden shrink-0 text-xs text-ink-muted sm:block">
                  {formatDateTime(rev.createdAt)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* ==============================================================
          CTA — 加入协作
         ============================================================== */}
      <section className="px-3 sm:px-5 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[28px] bg-stage px-6 py-20 text-white sm:px-12 lg:px-16 lg:py-28">
          <div className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-cobalt opacity-50 blur-[140px]" />
          <div className="absolute -bottom-52 left-1/3 -z-10 h-[420px] w-[420px] rounded-full bg-cobalt-400 opacity-20 blur-[140px]" />
          <div className="bg-noise pointer-events-none absolute inset-0 -z-10 opacity-[0.05] mix-blend-overlay" />
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="text-[11px] uppercase tracking-[0.22em] text-white/50">
                Join the archive
              </span>
              <h2 className="mt-6 text-[clamp(2.5rem,6vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.05em]">
                一起构建
                <br />
                泰拉的<span className="text-cobalt-300">数据宇宙</span>
              </h2>
            </div>
            <div className="flex flex-col gap-6 lg:col-span-4 lg:items-end lg:text-right">
              <p className="max-w-sm text-sm leading-relaxed text-white/60">
                校对干员面板、补全敌方抗性、记录关卡掉率。每一次贡献都会被完整保存。
              </p>
              <Link
                href={user ? "/wiki/new" : "/login?next=/wiki/new"}
                className="btn-pill bg-white text-ink hover:bg-cobalt hover:text-white"
              >
                {user ? "创建新词条" : "成为协作者"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
