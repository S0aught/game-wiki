"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  Eye,
  FileEdit,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  normalizeCoverImage,
  RARITY_CONFIG,
  safeParseJson,
  type InfoboxField,
  type InfoboxTemplateField,
  type RarityKey,
} from "@/lib/types";
import { WikiMarkdown } from "@/components/WikiMarkdown";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  infoboxTemplate: string;
}

interface TagOption {
  id: string;
  name: string;
  group: string;
}

interface ArticleEditorFormProps {
  mode: "create" | "edit";
  isAdmin: boolean;
  canDelete?: boolean;
  categories: CategoryOption[];
  tags: TagOption[];
  initialData?: {
    slug: string;
    title: string;
    subtitle: string;
    summary: string;
    content: string;
    categoryId: string;
    rarity: RarityKey;
    coverEmoji: string;
    coverImage?: string;
    isFeatured: boolean;
    infobox: InfoboxField[];
    tagIds: string[];
  };
  prefillTitle?: string;
}

const PRESET_ICONS = [
  { label: "凛御银灰立绘", path: "/images/entries/operator-char-1045-svash2.webp" },
  { label: "黍立绘", path: "/images/entries/operator-char-2025-shu.webp" },
  { label: "能天使立绘", path: "/images/entries/exusiai.png" },
  { label: "塞雷娅立绘", path: "/images/entries/saria.png" },
  { label: "桃金娘立绘", path: "/images/entries/myrtle.png" },
  { label: "爱国者头像", path: "/images/entries/patriot.png" },
  { label: "粉碎攻坚手", path: "/images/entries/crusher.png" },
  { label: "源石虫", path: "/images/entries/originium-slug.png" },
  { label: "1-7 地图", path: "/images/entries/stage-1-7.png" },
  { label: "7-18 地图", path: "/images/entries/stage-7-18.png" },
  { label: "CE-6 地图", path: "/images/entries/stage-ce-6.png" },
  { label: "D32钢", path: "/images/entries/d32-steel.png" },
  { label: "固源岩", path: "/images/entries/orirock-cube.png" },
  { label: "银灰模组", path: "/images/entries/module-lor-x-silverash.png" },
];

export function ArticleEditorForm({
  mode,
  isAdmin,
  canDelete = false,
  categories,
  tags,
  initialData,
  prefillTitle = "",
}: ArticleEditorFormProps) {
  const router = useRouter();
  const defaultCategory = categories[0];
  const defaultTemplate = defaultCategory
    ? safeParseJson<InfoboxTemplateField[]>(
        defaultCategory.infoboxTemplate,
        []
      ).map((item) => ({
        key: item.key,
        value: item.defaultValue || "",
        highlight: Boolean(item.highlight),
      }))
    : [];

  const [title, setTitle] = useState(initialData?.title ?? prefillTitle);
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle ?? "");
  const [summary, setSummary] = useState(initialData?.summary ?? "");
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId ?? defaultCategory?.id ?? ""
  );
  const [rarity, setRarity] = useState<RarityKey>(
    initialData?.rarity ?? "COMMON"
  );
  const [coverEmoji] = useState(initialData?.coverEmoji ?? "PRTS");
  const [coverImage, setCoverImage] = useState(normalizeCoverImage(initialData?.coverImage));
  const [isFeatured, setIsFeatured] = useState(
    initialData?.isFeatured ?? false
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    initialData?.tagIds ?? []
  );
  const [infobox, setInfobox] = useState<InfoboxField[]>(
    initialData?.infobox ?? defaultTemplate
  );
  const [content, setContent] = useState(
    initialData?.content ??
      `## 基础面板数据\n\n在此录入干员各阶段属性、敌方三维抗性或关卡基础参数，可使用 [[凛御银灰]] 或 [[D32钢]] 语法关联其他数据条目。\n\n## 详细参数表\n\n| 项目 | 数值 | 备注 |\n| :--- | :--- | :--- |\n| 示例字段 | 100 | 满级数值 |`
  );
  const [changeSummary, setChangeSummary] = useState(
    mode === "create" ? "创建新词条" : ""
  );
  const [previewTab, setPreviewTab] = useState<"write" | "preview">("write");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function applyCategoryTemplate(targetCatId: string) {
    const found = categories.find((c) => c.id === targetCatId);
    if (!found) return;
    const tpl = safeParseJson<InfoboxTemplateField[]>(
      found.infoboxTemplate,
      []
    );
    setInfobox(
      tpl.map((item) => ({
        key: item.key,
        value: item.defaultValue || "",
        highlight: Boolean(item.highlight),
      }))
    );
  }

  function toggleTag(tagId: string) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  }

  function updateInfoboxRow(
    idx: number,
    patch: Partial<InfoboxField>
  ) {
    setInfobox((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  }

  function removeInfoboxRow(idx: number) {
    setInfobox((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint =
        mode === "create"
          ? "/api/articles"
          : `/api/articles/${initialData!.slug}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: mode === "create" ? slug : undefined,
          subtitle,
          summary,
          content,
          categoryId,
          rarity,
          coverEmoji,
          coverImage,
          isFeatured,
          infobox,
          tagIds: selectedTagIds,
          changeSummary:
            changeSummary.trim() ||
            (mode === "create" ? "初始创建词条" : "更新词条内容"),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "保存失败，请检查表单内容");
        return;
      }

      router.push(`/wiki/${data.article.slug}`);
      router.refresh();
    } catch {
      setError("网络异常，请稍后再试");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!initialData) return;
    if (!window.confirm(`确定要永久删除词条「${initialData.title}」吗？`)) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/articles/${initialData.slug}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/codex");
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "删除失败");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const rarityKeys = Object.keys(RARITY_CONFIG) as RarityKey[];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Basic Info */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">1. 基础词条信息</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              词条标题 *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：凛御银灰 或 7-18 爱国者之死"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
            />
          </div>

          {mode === "create" ? (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                自定义 URL 标识 (可选，留空自动生成)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="例如：silverash"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                副标题 / 称号
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="例如：六星近卫 · 领主分支"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
              />
            </div>
          )}
        </div>

        {mode === "create" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              副标题 / 称号
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="可选：展示在信息卡标题下方的称号或简短说明"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
            />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              所属图鉴分类 *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              稀有度 / 等级标识
            </label>
            <select
              value={rarity}
              onChange={(e) => setRarity(e.target.value as RarityKey)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent"
            >
              {rarityKeys.map((key) => (
                <option key={key} value={key}>
                  {RARITY_CONFIG[key].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              封面图片 URL（可选）
            </label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="与词条对应的图片网址或本地路径"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            快捷选择 PRTS 角色立绘 / 档案图片
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_ICONS.map((icon) => {
              const active = coverImage === icon.path;
              return (
                <button
                  key={icon.path}
                  type="button"
                  onClick={() => setCoverImage(icon.path)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs transition ${
                    active
                      ? "border-accent bg-accent/10 font-semibold text-slate-900"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={icon.path}
                    alt={icon.label}
                    className="h-5 w-5 rounded object-contain"
                  />
                  {icon.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            一句话摘要（展示在图鉴卡片与详情页导语）
          </label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="简要概括该角色定位、武器特性或机制核心..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-700">
            多维筛选标签（点击勾选）
          </label>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const checked = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                    checked
                      ? "border-accent bg-accent/10 font-medium text-accent-soft"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
        </div>

        {isAdmin && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-slate-300 bg-white"
            />
            设为门户首页精选词条（管理员专属）
          </label>
        )}
      </section>

      {/* Section 2: Dynamic Structured Infobox Editor */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              2. 结构化图鉴信息卡 (Infobox 属性表)
            </h2>
            <p className="text-xs text-slate-500">
              自由定义右侧信息卡键值属性，勾选「高亮」将展示在列表卡片预览中
            </p>
          </div>
          <button
            type="button"
            onClick={() => applyCategoryTemplate(categoryId)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent-soft transition hover:bg-accent/15"
          >
            <Sparkles className="h-3.5 w-3.5" />
            一键载入当前分类推荐字段
          </button>
        </div>

        <div className="space-y-2.5">
          {infobox.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5"
            >
              <input
                type="text"
                value={row.key}
                onChange={(e) => updateInfoboxRow(idx, { key: e.target.value })}
                placeholder="属性名（如：基础攻击）"
                className="col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) =>
                  updateInfoboxRow(idx, { value: e.target.value })
                }
                placeholder="属性值（如：148 → 945）"
                className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
              />
              <label className="col-span-2 flex cursor-pointer items-center justify-center gap-1 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(row.highlight)}
                  onChange={(e) =>
                    updateInfoboxRow(idx, { highlight: e.target.checked })
                  }
                />
                高亮
              </label>
              <button
                type="button"
                onClick={() => removeInfoboxRow(idx)}
                className="col-span-1 flex items-center justify-center text-slate-400 transition hover:text-rose-600"
                title="移除该行"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            setInfobox((prev) => [
              ...prev,
              { key: "", value: "", highlight: false },
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
        >
          <Plus className="h-3.5 w-3.5" />
          新增自定义属性行
        </button>
      </section>

      {/* Section 3: Markdown Content + Preview */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              3. 百科正文 (支持 Markdown 与 [[词条名]] 内链)
            </h2>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setPreviewTab("write")}
              className={`flex items-center gap-1 rounded-lg px-3 py-1 font-medium ${
                previewTab === "write"
                  ? "bg-accent text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileEdit className="h-3.5 w-3.5" />
              编辑源码
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab("preview")}
              className={`flex items-center gap-1 rounded-lg px-3 py-1 font-medium ${
                previewTab === "preview"
                  ? "bg-accent text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              实时预览
            </button>
          </div>
        </div>

        {previewTab === "write" ? (
          <textarea
            rows={14}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="使用 Markdown 编写词条正文..."
            className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-6 text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
          />
        ) : (
          <div className="min-h-[20rem] rounded-xl border border-slate-200 bg-slate-50/50 p-5">
            <WikiMarkdown content={content} />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            本次修订说明（将记录到 Wiki 历史版本日志中）*
          </label>
          <input
            type="text"
            required
            value={changeSummary}
            onChange={(e) => setChangeSummary(e.target.value)}
            placeholder="例如：修正满级攻击力面板数值，补充二阶段破盾技巧"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-accent"
          />
        </div>
      </section>

      {/* Submit Bar */}
      <div className="flex items-center justify-between gap-4">
        <div>
          {mode === "edit" && canDelete && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              删除词条
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {submitting
              ? "保存中..."
              : mode === "create"
                ? "发布词条 (生成 v1)"
                : "保存修订快照"}
          </button>
        </div>
      </div>
    </form>
  );
}
