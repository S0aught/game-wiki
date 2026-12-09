import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeRarity,
  safeParseJson,
  type InfoboxField,
  type RarityKey,
} from "@/lib/types";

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
    take: filter.limit,
    orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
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

  return rows.map((row) => ({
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
