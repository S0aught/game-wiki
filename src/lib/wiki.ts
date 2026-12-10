import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeRarity,
  safeParseJson,
  type InfoboxField,
  type RarityKey,
} from "@/lib/types";

const RARITY_RANK: Record<RarityKey, number> = {
  LEGENDARY: 5,
  EPIC: 4,
  RARE: 3,
  COMMON: 2,
  MECHANIC: 0,
};

export interface ArticleSummaryDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  rarity: RarityKey;
  coverEmoji: string;
  coverImage: string;
  infobox: InfoboxField[];
  isFeatured: boolean;
  isPlaceholder: boolean;
  viewCount: number;
  currentRevNum: number;
  updatedAt: Date;
  category: {
    id: string;
    slug: string;
    name: string;
  };
  author: {
    displayName: string;
    username: string;
  };
  tags: Array<{
    id: string;
    slug: string;
    name: string;
    group: string;
  }>;
}

export interface ArticleQueryFilter {
  category?: string;
  rarity?: string;
  tag?: string;
  q?: string;
  featured?: boolean;
  limit?: number;
}

function rarityRank(article: ArticleSummaryDTO): number {
  // T1 和 T2 道具共用 COMMON 筛选档，排序时保留原有等级区别。
  if (
    article.rarity === "COMMON" &&
    article.category.slug === "items" &&
    article.infobox.some(({ key, value }) => key === "道具分类" && /\bT1\b/.test(value))
  ) {
    return 1;
  }
  return RARITY_RANK[article.rarity];
}

export async function getCategoriesWithCount() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { articles: true },
      },
    },
  });
}

export async function getTagsGrouped() {
  const tags = await prisma.tag.findMany({
    orderBy: [{ group: "asc" }, { name: "asc" }],
  });

  const grouped: Record<string, typeof tags> = {};
  for (const tag of tags) {
    if (!grouped[tag.group]) {
      grouped[tag.group] = [];
    }
    grouped[tag.group].push(tag);
  }
  return grouped;
}

export async function queryArticles(
  filter: ArticleQueryFilter = {}
): Promise<ArticleSummaryDTO[]> {
  const where: Prisma.ArticleWhereInput = {
    status: "PUBLISHED",
  };

  if (filter.category) {
    where.category = { slug: filter.category };
  }

  if (filter.rarity) {
    where.rarity = filter.rarity;
  }

  if (filter.tag) {
    where.tags = {
      some: {
        tag: { slug: filter.tag },
      },
    };
  }

  if (filter.featured) {
    where.isFeatured = true;
  }

  const keyword = filter.q?.trim();
  if (keyword) {
    where.OR = [
      { title: { contains: keyword } },
      { subtitle: { contains: keyword } },
      { summary: { contains: keyword } },
      { content: { contains: keyword } },
      { infoboxData: { contains: keyword } },
    ];
  }

  const rows = await prisma.article.findMany({
    where,
    orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }, { slug: "asc" }],
    include: {
      category: {
        select: { id: true, slug: true, name: true },
      },
      author: {
        select: { displayName: true, username: true },
      },
      tags: {
        include: {
          tag: {
            select: { id: true, slug: true, name: true, group: true },
          },
        },
      },
    },
  });

  const articles = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    summary: row.summary,
    rarity: normalizeRarity(row.rarity),
    coverEmoji: row.coverEmoji,
    coverImage: row.coverImage,
    infobox: safeParseJson<InfoboxField[]>(row.infoboxData, []),
    isFeatured: row.isFeatured,
    isPlaceholder: row.isPlaceholder,
    viewCount: row.viewCount,
    currentRevNum: row.currentRevNum,
    updatedAt: row.updatedAt,
    category: row.category,
    author: row.author,
    tags: row.tags.map((item) => item.tag),
  }));
  articles.sort((a, b) => rarityRank(b) - rarityRank(a));
  return articles.slice(0, filter.limit);
}

export async function getRecentRevisions(limit = 6) {
  return prisma.revision.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      article: {
        select: { slug: true, title: true },
      },
      editor: {
        select: { displayName: true, avatarColor: true },
      },
    },
  });
}

export async function getWikiStats() {
  const [articleCount, categoryCount, revisionCount, userCount] =
    await Promise.all([
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.category.count(),
      prisma.revision.count(),
      prisma.user.count(),
    ]);

  return { articleCount, categoryCount, revisionCount, userCount };
}
