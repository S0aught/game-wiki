import { PrismaClient } from "@prisma/client";
import { normalizeCoverImage, slugifyInput } from "../src/lib/types";
import snapshot from "./data/prts-2026-12-10.json";

const indexTitles: Record<string, string> = {
  operators: "干员一览",
  items: "道具一览",
};
const indexRevisions: Record<string, number> = snapshot.indexRevisions;

function sourceLink(title: string, revision: number, anchor?: string) {
  const page = encodeURIComponent(title.replaceAll(" ", "_"));
  const section = anchor ? `#${encodeURIComponent(anchor.replaceAll(" ", "_"))}` : "";
  return `[${title}](<https://prts.wiki/w/${page}${section}>)（修订 ${revision}）`;
}

export async function importPrtsSnapshot(
  prisma: PrismaClient,
  { updateOperators = false } = {},
) {
  return prisma.$transaction(async (tx) => {
    const editor = await tx.user.findUnique({ where: { username: "curator" } });
    if (!editor) {
      throw new Error("找不到导入所需的 curator 账号，请先初始化数据库。");
    }

    const categories = await tx.category.findMany();
    const categoryIds = new Map(categories.map(({ slug, id }) => [slug, id]));
    const existingArticles = await tx.article.findMany({
      include: { tags: { select: { tag: { select: { name: true } } } } },
    });
    const articlesBySlug = new Map(existingArticles.map((article) => [article.slug, article]));
    const titles = new Set(existingArticles.map(({ categoryId, title }) => `${categoryId}/${title}`));
    const existingTags = await tx.tag.findMany();
    const tagIds = new Map(existingTags.map(({ name, id }) => [name, id]));
    const created: Record<string, number> = {};
    let coversUpdated = 0;
    let skipped = 0;

    for (const entry of snapshot.entries) {
      const categoryId = categoryIds.get(entry.category);
      if (!categoryId) {
        throw new Error(`缺少图鉴分类 ${entry.category}，请先初始化数据库。`);
      }
      const articleKey = `${categoryId}/${entry.title}`;
      const coverImage = `/images/entries/${entry.slug}.webp`;
      const existing = articlesBySlug.get(entry.slug);
      if (existing?.categoryId === categoryId && existing.title === entry.title && !normalizeCoverImage(existing.coverImage)) {
        await tx.article.update({
          where: { id: existing.id },
          data: {
            coverImage,
            currentRevNum: { increment: 1 },
            revisions: {
              create: {
                revisionNumber: existing.currentRevNum + 1,
                title: existing.title,
                subtitle: existing.subtitle,
                summary: existing.summary,
                content: existing.content,
                rarity: existing.rarity,
                coverEmoji: existing.coverEmoji,
                coverImage,
                infoboxData: existing.infoboxData,
                tagsSnapshot: JSON.stringify(existing.tags.map(({ tag }) => tag.name)),
                changeSummary: "补充 PRTS Wiki 对应词条原图",
                editorId: editor.id,
              },
            },
          },
        });
        coversUpdated++;
        continue;
      }
      if (existing || titles.has(articleKey)) {
        skipped++;
        continue;
      }

      const tags = [];
      for (const { name, group } of entry.tags) {
        let id = tagIds.get(name);
        if (!id) {
          const tag = await tx.tag.create({
            data: { name, group, slug: `prts-${slugifyInput(name)}` },
          });
          id = tag.id;
          tagIds.set(name, id);
        }
        tags.push({ tagId: id });
      }

      const sources = [sourceLink(entry.source.title, entry.source.revision, entry.source.anchor)];
      const indexTitle = indexTitles[entry.category];
      if (indexTitle) {
        sources.push(sourceLink(indexTitle, entry.source.indexRevision ?? indexRevisions[entry.category]));
      }
      const attribution = `资料由 PRTS Wiki 的贡献者维护，采集于 ${snapshot.collectedOn}，并整理为本地结构化词条。${sources.join("、")}。[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)`;
      const content = `${entry.content || entry.summary}\n\n## 数据来源\n\n${attribution}`;
      const articleData = {
        title: entry.title,
        subtitle: entry.subtitle,
        summary: entry.summary,
        content,
        rarity: entry.rarity,
        coverImage,
        infoboxData: JSON.stringify(entry.fields),
      };

      await tx.article.create({
        data: {
          ...articleData,
          slug: entry.slug,
          categoryId,
          authorId: editor.id,
          tags: { create: tags },
          revisions: {
            create: {
              ...articleData,
              revisionNumber: 1,
              tagsSnapshot: JSON.stringify(entry.tags.map(({ name }) => name)),
              changeSummary: `从 PRTS Wiki 导入 ${snapshot.collectedOn} 数据`,
              editorId: editor.id,
            },
          },
        },
      });
      titles.add(articleKey);
      created[entry.category] = (created[entry.category] ?? 0) + 1;
    }

    let operatorsRemoved = 0;
    if (updateOperators) {
      const categoryId = categoryIds.get("operators");
      if (!categoryId) {
        throw new Error("缺少干员分类，请先初始化数据库。");
      }

      const { add, remove } = snapshot.operatorUpdate;
      const importedCount = await tx.article.count({
        where: { categoryId, status: "PUBLISHED", OR: add },
      });
      if (importedCount !== add.length) {
        throw new Error("指定的新干员尚未全部发布，已取消本次导入和删除。");
      }

      const deleted = await tx.article.deleteMany({
        where: { categoryId, OR: remove },
      });
      operatorsRemoved = deleted.count;
    }

    return { created, coversUpdated, skipped, operatorsRemoved };
  }, { timeout: 30_000 });
}

if (require.main === module) {
  const prisma = new PrismaClient();
  importPrtsSnapshot(prisma, { updateOperators: process.argv.includes("--update-operators") })
    .then((result) => console.log("PRTS Wiki 数据导入完成", result))
    .catch((error) => {
      console.error("PRTS Wiki 数据导入失败", error);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
