"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { diffLines } from "diff";
import { GitCompare, History, RotateCcw } from "lucide-react";
import type { InfoboxField } from "@/lib/types";

export interface RevisionDTO {
  id: string;
  revisionNumber: number;
  title: string;
  rarity: string;
  content: string;
  infobox: InfoboxField[];
  tags: string[];
  changeSummary: string;
  isRollback: boolean;
  createdAtFormatted: string;
  editorName: string;
  editorColor: string;
}

interface RevisionDiffViewerProps {
  slug: string;
  currentRevNum: number;
  revisions: RevisionDTO[]; // sorted descending: latest first
  isLoggedIn: boolean;
}

export function RevisionDiffViewer({
  slug,
  currentRevNum,
  revisions,
  isLoggedIn,
}: RevisionDiffViewerProps) {
  const router = useRouter();
  const latestNum = revisions[0]?.revisionNumber ?? 1;
  const prevNum = revisions[1]?.revisionNumber ?? latestNum;

  const [baseRevNum, setBaseRevNum] = useState<number>(prevNum);
  const [targetRevNum, setTargetRevNum] = useState<number>(latestNum);
  const [rollingBackTo, setRollingBackTo] = useState<number | null>(null);
  const [error, setError] = useState("");

  const baseRev =
    revisions.find((r) => r.revisionNumber === baseRevNum) ?? revisions[0];
  const targetRev =
    revisions.find((r) => r.revisionNumber === targetRevNum) ?? revisions[0];

  // 计算 Infobox 属性字段差异
  const infoboxDiffs = useMemo(() => {
    if (!baseRev || !targetRev) return [];
    const baseMap = new Map(baseRev.infobox.map((f) => [f.key, f.value]));
    const targetMap = new Map(targetRev.infobox.map((f) => [f.key, f.value]));
    const allKeys = Array.from(
      new Set([...baseMap.keys(), ...targetMap.keys()])
    );

    return allKeys
      .map((key) => {
        const oldVal = baseMap.get(key);
        const newVal = targetMap.get(key);
        if (oldVal === newVal) return null;
        return {
          key,
          oldVal: oldVal ?? null,
          newVal: newVal ?? null,
        };
      })
      .filter(Boolean) as Array<{
      key: string;
      oldVal: string | null;
      newVal: string | null;
    }>;
  }, [baseRev, targetRev]);

  // 计算 Markdown 正文行级差异
  const contentChanges = useMemo(() => {
    if (!baseRev || !targetRev) return [];
    return diffLines(baseRev.content, targetRev.content);
  }, [baseRev, targetRev]);

  async function handleRollback(revNum: number) {
    if (
      !window.confirm(
        `确定将该词条回滚至历史版本 v${revNum} 吗？\n系统将自动生成一条新的修订版本快照，不会丢失现有历史记录。`
      )
    ) {
      return;
    }

    setRollingBackTo(revNum);
    setError("");
    try {
      const res = await fetch(`/api/articles/${slug}/rollback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revisionNumber: revNum }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "回滚失败");
        return;
      }

      router.push(`/wiki/${slug}`);
      router.refresh();
    } catch {
      setError("网络请求异常，请稍后重试");
    } finally {
      setRollingBackTo(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Revision Timeline */}
      <div className="space-y-3 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <History className="h-4 w-4 text-accent-soft" />
            修订记录时间轴 ({revisions.length})
          </div>

          {error && (
            <p className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs text-rose-600">
              {error}
            </p>
          )}

          <div className="space-y-2.5">
            {revisions.map((rev, idx) => {
              const isLatest = rev.revisionNumber === currentRevNum;
              const prevInList = revisions[idx + 1];
              const isSelectedPair =
                targetRevNum === rev.revisionNumber &&
                (!prevInList || baseRevNum === prevInList.revisionNumber);

              return (
                <div
                  key={rev.id}
                  className={`rounded-xl border p-3.5 transition ${
                    isSelectedPair
                      ? "border-accent/50 bg-accent/5"
                      : "border-slate-200 bg-slate-50/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs font-bold text-slate-800">
                        v{rev.revisionNumber}
                      </span>
                      {isLatest && (
                        <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                          当前版本
                        </span>
                      )}
                      {rev.isRollback && (
                        <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                          回滚生成
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {rev.createdAtFormatted}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-slate-800">
                    {rev.changeSummary}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: rev.editorColor }}
                      />
                      {rev.editorName}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {prevInList && (
                        <button
                          type="button"
                          onClick={() => {
                            setBaseRevNum(prevInList.revisionNumber);
                            setTargetRevNum(rev.revisionNumber);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:border-accent/60 hover:text-accent-soft"
                        >
                          与 v{prevInList.revisionNumber} 对比
                        </button>
                      )}

                      {!isLatest &&
                        (isLoggedIn ? (
                          <button
                            type="button"
                            disabled={rollingBackTo !== null}
                            onClick={() => handleRollback(rev.revisionNumber)}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {rollingBackTo === rev.revisionNumber
                              ? "回滚中..."
                              : "回滚"}
                          </button>
                        ) : (
                          <Link
                            href={`/login?next=/wiki/${slug}/history`}
                            className="text-[11px] text-accent-soft hover:underline"
                          >
                            登录回滚
                          </Link>
                        ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Visual Diff Panel */}
      <div className="space-y-5 lg:col-span-8">
        {/* Version Selector Bar */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <GitCompare className="h-4 w-4 text-accent-soft" />
            版本差异对比
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">基准旧版：</span>
            <select
              value={baseRevNum}
              onChange={(e) => setBaseRevNum(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 outline-none focus:border-accent"
            >
              {revisions.map((r) => (
                <option key={r.id} value={r.revisionNumber}>
                  v{r.revisionNumber} · {r.editorName}
                </option>
              ))}
            </select>

            <span className="text-slate-400">→</span>

            <span className="text-slate-500">对比新版：</span>
            <select
              value={targetRevNum}
              onChange={(e) => setTargetRevNum(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 outline-none focus:border-accent"
            >
              {revisions.map((r) => (
                <option key={r.id} value={r.revisionNumber}>
                  v{r.revisionNumber} · {r.editorName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 1. Infobox Attribute Diff */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">
            结构化 Infobox 属性变更 (v{baseRevNum} → v{targetRevNum})
          </h3>

          {infoboxDiffs.length > 0 ? (
            <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2 font-medium">属性字段</th>
                    <th className="px-3.5 py-2 font-medium">
                      v{baseRevNum} 旧值
                    </th>
                    <th className="px-3.5 py-2 font-medium">
                      v{targetRevNum} 新值
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {infoboxDiffs.map((row) => (
                    <tr key={row.key}>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800">
                        {row.key}
                      </td>
                      <td className="px-3.5 py-2.5 text-rose-700">
                        {row.oldVal !== null ? (
                          <span className="rounded border border-rose-200/70 bg-rose-50 px-1.5 py-0.5 line-through">
                            {row.oldVal}
                          </span>
                        ) : (
                          <span className="text-slate-400">（无）</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-emerald-700">
                        {row.newVal !== null ? (
                          <span className="rounded border border-emerald-200/70 bg-emerald-50 px-1.5 py-0.5">
                            {row.newVal}
                          </span>
                        ) : (
                          <span className="text-slate-400">（已移除）</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              两个版本的 Infobox 属性面板一致，无字段变更。
            </p>
          )}
        </section>

        {/* 2. Markdown Content Line Diff */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Markdown 正文内容对比 (v{baseRevNum} → v{targetRevNum})
            </h3>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-emerald-600">+ 新增内容</span>
              <span className="text-rose-600">- 删除内容</span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs leading-6">
            {contentChanges.map((part, idx) => {
              const lines = part.value.replace(/\n$/, "").split("\n");
              return lines.map((line, lineIdx) => {
                const prefix = part.added ? "+" : part.removed ? "-" : " ";
                const rowStyle = part.added
                  ? "bg-emerald-50 text-emerald-800"
                  : part.removed
                    ? "bg-rose-50 text-rose-800"
                    : "text-slate-600";

                return (
                  <div
                    key={`${idx}-${lineIdx}`}
                    className={`flex px-3 py-0.5 ${rowStyle}`}
                  >
                    <span className="w-5 shrink-0 select-none opacity-70">
                      {prefix}
                    </span>
                    <span className="whitespace-pre-wrap break-all">
                      {line || " "}
                    </span>
                  </div>
                );
              });
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
