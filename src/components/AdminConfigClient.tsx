"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  FolderPlus,
  Layers,
  Palette,
  Save,
  Trash2,
} from "lucide-react";
import {
  ACCENT_THEMES,
  safeParseJson,
  type AccentThemeKey,
  type InfoboxTemplateField,
} from "@/lib/types";
import type { SiteConfigDTO } from "@/lib/site";

interface CategoryAdminItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  infoboxTemplate: string;
  articleCount: number;
}

interface AdminConfigClientProps {
  initialConfig: SiteConfigDTO;
  categories: CategoryAdminItem[];
}

export function AdminConfigClient({
  initialConfig,
  categories,
}: AdminConfigClientProps) {
  const router = useRouter();

  // SiteConfig state
  const [gameName, setGameName] = useState(initialConfig.gameName);
  const [wikiSubtitle, setWikiSubtitle] = useState(initialConfig.wikiSubtitle);
  const [gameVersion, setGameVersion] = useState(initialConfig.gameVersion);
  const [genreTags, setGenreTags] = useState(initialConfig.genreTags);
  const [gameDescription, setGameDescription] = useState(
    initialConfig.gameDescription
  );
  const [announcement, setAnnouncement] = useState(initialConfig.announcement);
  const [accentTheme, setAccentTheme] = useState<AccentThemeKey>(
    initialConfig.accentTheme
  );
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState("");

  // New Category state
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catFields, setCatFields] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);
  const [catMsg, setCatMsg] = useState("");

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSavingConfig(true);
    setConfigMsg("");

    try {
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameName,
          wikiSubtitle,
          gameVersion,
          genreTags,
          gameDescription,
          announcement,
          accentTheme,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setConfigMsg(data.error || "保存失败");
        return;
      }
      setConfigMsg("已更新站点配置与终端主题配色");
      router.refresh();
    } catch {
      setConfigMsg("网络请求异常");
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catName.trim()) return;
    setCreatingCat(true);
    setCatMsg("");

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName,
          slug: catSlug,
          description: catDesc,
          templateFields: catFields,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCatMsg(data.error || "新增分类失败");
        return;
      }

      setCatName("");
      setCatSlug("");
      setCatDesc("");
      setCatFields("");
      setCatMsg(`已新增数据分类「${data.category.name}」`);
      router.refresh();
    } catch {
      setCatMsg("网络请求异常");
    } finally {
      setCreatingCat(false);
    }
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!window.confirm(`确定移除分类「${name}」吗？`)) return;
    setCatMsg("");

    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setCatMsg(data.error || "删除分类失败");
      return;
    }
    setCatMsg(`已移除分类「${name}」`);
    router.refresh();
  }

  const themeKeys = Object.keys(ACCENT_THEMES) as AccentThemeKey[];

  return (
    <div className="space-y-8">
      {/* Section 1: Site Config & Theme */}
      <form
        onSubmit={handleSaveConfig}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-accent-soft" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                站点信息与终端主题配色
              </h2>
              <p className="text-xs text-slate-500">
                动态修改站点标题、数据版本号、全站公告与主视觉强调色
              </p>
            </div>
          </div>

          {configMsg && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {configMsg}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              百科站点名称 *
            </label>
            <input
              type="text"
              required
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              站点副标题
            </label>
            <input
              type="text"
              value={wikiSubtitle}
              onChange={(e) => setWikiSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              客户端 / 数据版本标识
            </label>
            <input
              type="text"
              value={gameVersion}
              onChange={(e) => setGameVersion(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              首页数据标签（逗号分隔）
            </label>
            <input
              type="text"
              value={genreTags}
              onChange={(e) => setGenreTags(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            门户首页数据简介
          </label>
          <textarea
            rows={2}
            value={gameDescription}
            onChange={(e) => setGameDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            顶部全站公告栏（留空则隐藏）
          </label>
          <input
            type="text"
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-accent"
          />
        </div>

        {/* Theme Swatch Picker */}
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-700">
            终端主题强调色
          </label>
          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {themeKeys.map((key) => {
              const t = ACCENT_THEMES[key];
              const selected = accentTheme === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAccentTheme(key)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                    selected
                      ? "border-accent bg-accent/5 ring-1 ring-accent"
                      : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span className="truncate text-xs font-medium text-slate-800">
                    {t.name.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingConfig}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingConfig ? "保存中..." : "保存站点配置"}
          </button>
        </div>
      </form>

      {/* Section 2: Data Categories & Infobox Templates */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-accent-soft" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                数据图鉴分类与默认 Infobox 模板
              </h2>
              <p className="text-xs text-slate-500">
                管理数据库分类字典（例如可扩展「模组数据」「基建技能数据」等模块）
              </p>
            </div>
          </div>
          {catMsg && <span className="text-xs text-accent-soft">{catMsg}</span>}
        </div>

        {/* Existing Categories */}
        <div className="grid gap-3 sm:grid-cols-2">
          {categories.map((cat) => {
            const tplFields = safeParseJson<InfoboxTemplateField[]>(
              cat.infoboxTemplate,
              []
            );
            return (
              <div
                key={cat.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-bold text-slate-900">
                        {cat.name}
                      </span>
                      <span className="ml-2 font-mono text-[11px] text-slate-400">
                        /{cat.slug}
                      </span>
                    </div>
                    <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] text-slate-700">
                      {cat.articleCount} 篇
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {cat.description || "无分类说明"}
                  </p>
                  {tplFields.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {tplFields.map((f) => (
                        <span
                          key={f.key}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-600"
                        >
                          {f.key}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {cat.articleCount === 0 && (
                  <div className="mt-3 flex justify-end border-t border-slate-200 pt-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      删除空分类
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Category Form */}
        <form
          onSubmit={handleCreateCategory}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <FolderPlus className="h-4 w-4 text-accent-soft" />
            新增数据图鉴分类
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="分类名称（如：专用模组数据）"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
            />
            <input
              type="text"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              placeholder="URL 标识（如：modules）"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
            />
            <input
              type="text"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="简短描述（可选）"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={catFields}
              onChange={(e) => setCatFields(e.target.value)}
              placeholder="默认 Infobox 属性字段（用逗号分隔，例如：模组编号, 适用干员, 三级属性加成, 特性变更）"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={creatingCat}
              className="shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {creatingCat ? "创建中..." : "添加分类"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
