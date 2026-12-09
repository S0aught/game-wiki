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
    isFeatured: boolean;
    infobox: InfoboxField[];
    tagIds: string[];
  };
  prefillTitle?: string;
}

const PRESET_EMOJIS = ["⚔️", "🗡️", "🛡️", "📡", "🤖", "🗺️", "⚡", "💠", "🔥", "💎"];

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
  const [coverEmoji, setCoverEmoji] = useState(
    initialData?.coverEmoji ?? "⚔️"
  );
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
      `## 基础面板数据\n\n在此录入干员各阶段属性、敌方三维抗性或关卡基础参数，可使用 [[银灰]] 或 [[D32钢]] 语法关联其他数据条目。\n\n## 详细参数表\n\n| 项目 | 数值 | 备注 |\n| :--- | :--- | :--- |\n| 示例字段 | 100 | 满级数值 |`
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
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 1: Basic Info */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1424] p-6">
        <h2 className="text-base font-bold text-white">1. 基础词条信息</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              词条标题 *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：银灰 或 7-18 爱国者之死"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
            />
          </div>

          {mode === "create" ? (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                自定义 URL 标识 (可选，留空自动生成)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="例如：silverash"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                副标题 / 称号
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="例如：六星近卫 · 领主分支"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
              />
            </div>
          )}
        </div>

        {mode === "create" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              副标题 / 称号
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="可选：展示在信息卡标题下方的称号或简短说明"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
            />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              所属图鉴分类 *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none focus:border-accent"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              稀有度 / 等级标识
            </label>
            <select
              value={rarity}
              onChange={(e) => setRarity(e.target.value as RarityKey)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none focus:border-accent"
            >
              {rarityKeys.map((key) => (
                <option key={key} value={key}>
                  {RARITY_CONFIG[key].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              图标徽章 (Emoji)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={4}
                value={coverEmoji}
                onChange={(e) => setCoverEmoji(e.target.value)}
                className="w-16 rounded-xl border border-slate-700 bg-slate-950/90 py-2 text-center text-base text-white outline-none focus:border-accent"
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_EMOJIS.slice(0, 6).map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setCoverEmoji(em)}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-1.5 py-1 text-sm hover:border-accent"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            一句话摘要（展示在图鉴卡片与详情页导语）
          </label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="简要概括该角色定位、武器特性或机制核心..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="mb-2 block text-xs font-medium text-slate-300">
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
                      ? "border-accent bg-accent/20 text-accent-soft"
                      : "border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
        </div>

        {isAdmin && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900"
            />
            设为门户首页精选词条（管理员专属）
          </label>
        )}
      </section>

      {/* Section 2: Dynamic Structured Infobox Editor */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1424] p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-white">
              2. 结构化图鉴信息卡 (Infobox 属性表)
            </h2>
            <p className="text-xs text-slate-400">
              自由定义右侧信息卡键值属性，勾选「高亮」将展示在列表卡片预览中
            </p>
          </div>
          <button
            type="button"
            onClick={() => applyCategoryTemplate(categoryId)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent-soft transition hover:bg-accent/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            一键载入当前分类推荐字段
          </button>
        </div>

        <div className="space-y-2.5">
          {infobox.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5"
            >
              <input
                type="text"
                value={row.key}
                onChange={(e) => updateInfoboxRow(idx, { key: e.target.value })}
                placeholder="属性名（如：基础攻击）"
                className="col-span-4 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-accent"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) =>
                  updateInfoboxRow(idx, { value: e.target.value })
                }
                placeholder="属性值（如：148 → 945）"
                className="col-span-5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-accent"
              />
              <label className="col-span-2 flex cursor-pointer items-center justify-center gap-1 text-xs text-slate-300">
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
                className="col-span-1 flex items-center justify-center text-slate-500 transition hover:text-rose-400"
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-700 px-3.5 py-2 text-xs text-slate-300 transition hover:border-slate-500 hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          新增自定义属性行
        </button>
      </section>

      {/* Section 3: Markdown Content + Preview */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#0e1424] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              3. 百科正文 (支持 Markdown 与 [[词条名]] 内链)
            </h2>
          </div>
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setPreviewTab("write")}
              className={`flex items-center gap-1 rounded-lg px-3 py-1 font-medium ${
                previewTab === "write"
                  ? "bg-accent text-white"
                  : "text-slate-400 hover:text-white"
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
                  ? "bg-accent text-white"
                  : "text-slate-400 hover:text-white"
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
            className="w-full rounded-xl border border-slate-700 bg-slate-950/90 p-4 font-mono text-xs leading-6 text-slate-100 outline-none focus:border-accent"
          />
        ) : (
          <div className="min-h-[20rem] rounded-xl border border-slate-800 bg-slate-950/60 p-5">
            <WikiMarkdown content={content} />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            本次修订说明（将记录到 Wiki 历史版本日志中）*
          </label>
          <input
            type="text"
            required
            value={changeSummary}
            onChange={(e) => setChangeSummary(e.target.value)}
            placeholder="例如：修正满级攻击力面板数值，补充二阶段破盾技巧"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-accent"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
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
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:text-white"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-accent/20 transition hover:opacity-90 disabled:opacity-50"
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
