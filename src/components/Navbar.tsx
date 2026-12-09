"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Database,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { SiteConfigDTO } from "@/lib/site";

interface NavbarProps {
  siteConfig: SiteConfigDTO;
  user: SessionUser | null;
}

export function Navbar({ siteConfig, user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navLinks = [
    { href: "/", label: "门户", code: "01", icon: BookOpen },
    { href: "/codex", label: "图鉴库", code: "02", icon: Database },
    { href: "/search", label: "检索", code: "03", icon: Search },
  ];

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
    setMobileOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Emblem */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-3 text-ink transition"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink text-white shadow-sm transition group-hover:bg-accent">
            {/* Geometric Swiss/Rhodes architectural mark */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
            >
              <path d="M4 18L12 4L20 18H4Z" />
              <path d="M9.5 14H14.5" />
            </svg>
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-canvas bg-signal" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-[-0.02em] text-ink sm:text-[15px]">
                {siteConfig.gameName}
              </span>
              <span className="hidden rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-ink-secondary xl:inline-block">
                {siteConfig.gameVersion}
              </span>
            </div>
            <p className="hidden truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:block">
              PRTS // {siteConfig.wikiSubtitle}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 rounded-lg border border-hairline bg-surface/80 p-1 shadow-sm md:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "text-ink-secondary hover:bg-subtle hover:text-ink"
                }`}
              >
                <span
                  className={`font-mono text-[10px] ${
                    active ? "text-zinc-400" : "text-ink-muted"
                  }`}
                >
                  {item.code}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}

          {user && (
            <Link
              href="/wiki/new"
              className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                pathname === "/wiki/new"
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink-secondary hover:bg-subtle hover:text-ink"
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>新建</span>
            </Link>
          )}

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                pathname.startsWith("/admin")
                  ? "bg-ink text-white shadow-sm"
                  : "text-amber-700 hover:bg-amber-50 hover:text-amber-900"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>配置</span>
            </Link>
          )}
        </nav>

        {/* Right: Command Search + Auth */}
        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="hidden lg:block">
            <div className="group relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted transition group-focus-within:text-ink" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="检索词条 / 属性..."
                className="w-44 rounded-lg border border-hairline bg-surface py-1.5 pl-8 pr-8 text-xs text-ink placeholder-ink-muted shadow-sm outline-none transition-all focus:w-56 focus:border-ink"
              />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-hairline bg-canvas px-1 font-mono text-[9px] text-ink-muted">
                ↵
              </span>
            </div>
          </form>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-1 shadow-sm">
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold text-white"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {user.displayName.slice(0, 1).toUpperCase()}
                </span>
                <div className="leading-tight">
                  <div className="flex items-center gap-1 text-xs font-semibold text-ink">
                    <span>{user.displayName}</span>
                    {user.role === "ADMIN" && (
                      <ShieldCheck className="h-3.5 w-3.5 text-signal" />
                    )}
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-ink-muted">
                    {user.role === "ADMIN" ? "ADMIN" : "EDITOR"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="退出登录"
                className="flex h-8 items-center gap-1 rounded-lg border border-hairline bg-surface px-2.5 text-xs text-ink-secondary shadow-sm transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">退出</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-accent md:flex"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>协作者登录</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface text-ink shadow-sm hover:bg-subtle md:hidden"
            aria-label="切换导航菜单"
          >
            {mobileOpen ? (
              <X className="h-4.5 w-4.5" />
            ) : (
              <Menu className="h-4.5 w-4.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-hairline bg-surface px-4 py-4 shadow-lg md:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索词条标题、正文或 Infobox 属性..."
                className="w-full rounded-lg border border-hairline bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder-ink-muted outline-none focus:border-ink focus:bg-surface"
              />
            </div>
          </form>

          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-ink-secondary" />
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {item.code}
                  </span>
                </Link>
              );
            })}
            {user && (
              <Link
                href="/wiki/new"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
              >
                <Plus className="h-4 w-4 text-ink-secondary" />
                新建词条
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-50"
              >
                <Settings className="h-4 w-4" />
                终端配置
              </Link>
            )}
          </div>

          <div className="mt-3 border-t border-hairline pt-3">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {user.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-ink">
                      {user.displayName}
                    </div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      @{user.username} ·{" "}
                      {user.role === "ADMIN" ? "ADMIN" : "EDITOR"}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700"
                >
                  退出登录
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink py-2.5 text-sm font-medium text-white"
              >
                <LogIn className="h-4 w-4" />
                登录 / 注册账号
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
