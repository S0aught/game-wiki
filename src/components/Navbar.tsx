"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, LogOut, Plus, Search, Settings, ShieldCheck, X } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { SiteConfigDTO } from "@/lib/site";

interface NavbarProps {
  siteConfig: SiteConfigDTO;
  user: SessionUser | null;
}

/** 声波 / 信号图标（参考图中的圆形按钮） */
function WaveIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 13l3.5-5 4 9 4-11 3.5 7H21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar({ siteConfig, user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const primaryLinks = [
    { href: "/", label: "门户", en: "Portal" },
    { href: "/codex", label: "图鉴数据库", en: "Codex" },
    { href: "/search", label: "全站检索", en: "Search" },
  ];
  const menuLinks = [
    ...primaryLinks,
    { href: "/recent-changes", label: "最近更改", en: "Recent changes" },
    ...(user ? [{ href: "/wiki/new", label: "新建词条", en: "Create" }] : []),
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "终端配置", en: "Admin" }] : []),
  ];

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
      const target = e.target as HTMLElement;
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) &&
        !target.isContentEditable
      ) {
        e.preventDefault();
        setMenuOpen(true);
        setTimeout(() => inputRef.current?.focus(), 60);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setMenuOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50">
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 border-b border-hairline/80 bg-canvas/90 backdrop-blur-xl transition-opacity duration-500 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        {/* 字标 */}
        <Link href="/" className="group flex items-center gap-3">
          <span className="text-[19px] font-bold uppercase tracking-[0.08em] text-ink">
            {siteConfig.gameName}
          </span>
          <span className="hidden h-1.5 w-1.5 rounded-full bg-cobalt transition-transform duration-500 ease-expo group-hover:scale-[2.2] sm:inline-block" />
        </Link>

        {/* 桌面中部快捷导航 */}
        <nav className="hidden items-center gap-1 lg:flex">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${
                isActive(item.href) ? "text-ink" : "text-ink-secondary hover:text-ink"
              }`}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cobalt" />
              )}
            </Link>
          ))}
        </nav>

        {/* 右侧胶囊组 */}
        <div className="flex items-center gap-2">
          <Link href="/search" className="btn-icon" aria-label="全站检索" title="全站检索">
            <WaveIcon />
          </Link>

          {user ? (
            <span className="btn-primary hidden !normal-case !tracking-normal sm:inline-flex">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.displayName.slice(0, 1).toUpperCase()}
              </span>
              {user.displayName}
              {user.role === "ADMIN" && <ShieldCheck className="h-3.5 w-3.5 text-cobalt-300" />}
            </span>
          ) : (
            <Link href="/login" className="btn-primary hidden sm:inline-flex">
              协作者登录
              <span className="pill-dot" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              setMenuOpen((v) => !v);
              setTimeout(() => inputRef.current?.focus(), 60);
            }}
            className="btn-ghost"
            aria-expanded={menuOpen}
            aria-label="打开菜单"
          >
            {menuOpen ? "关闭" : "菜单"}
            <span className="flex gap-[3px]">
              {menuOpen ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <>
                  <span className="pill-dot" />
                  <span className="pill-dot" />
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* ── 浮层菜单卡 ── */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="关闭菜单"
            className="fixed inset-0 top-0 -z-10 h-screen w-full animate-fade-in cursor-default bg-ink/20 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-4 top-[4.5rem] w-[calc(100%-2rem)] max-w-md animate-menu-in sm:right-8 lg:right-10">
            <div className="max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-4xl bg-white p-3 shadow-[0_40px_80px_-20px_rgba(14,16,32,0.35)]">
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索干员、敌人、关卡、材料…"
                  className="w-full rounded-3xl bg-canvas py-4 pl-11 pr-16 text-sm text-ink placeholder-ink-muted outline-none ring-cobalt transition focus:ring-2"
                />
                <kbd className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-muted shadow-sm">
                  ↵
                </kbd>
              </form>

              <nav aria-label="菜单导航" className="stagger mt-2 flex flex-col px-3 py-2">
                {menuLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between border-b border-hairline/70 py-4 last:border-0"
                  >
                    <span className="flex items-baseline gap-3">
                      <span
                        className={`text-[28px] font-medium tracking-[-0.03em] transition-colors duration-300 ${
                          isActive(item.href) ? "text-cobalt" : "text-ink group-hover:text-cobalt"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="text-xs text-ink-muted">{item.en}</span>
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-ink transition-all duration-500 ease-expo group-hover:rotate-45 group-hover:bg-cobalt group-hover:text-white">
                      {item.href === "/wiki/new" ? (
                        <Plus className="h-4 w-4" />
                      ) : item.href === "/admin" ? (
                        <Settings className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                  </Link>
                ))}
              </nav>

              <div className="rounded-3xl bg-stage p-4 text-white">
                {user ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{ backgroundColor: user.avatarColor }}
                      >
                        {user.displayName.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <div className="text-sm font-semibold">{user.displayName}</div>
                        <div className="text-xs text-white/50">
                          @{user.username} · {user.role === "ADMIN" ? "管理员" : "协作者"}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="btn-pill bg-white/10 !px-4 !py-2 text-white hover:bg-white hover:text-ink"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      退出
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold">加入协作</div>
                      <div className="text-xs text-white/50">登录后即可编辑与回滚词条</div>
                    </div>
                    <Link href="/login" className="btn-accent !px-4 !py-2">
                      登录 <span className="pill-dot" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
