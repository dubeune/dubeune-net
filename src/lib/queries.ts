import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

/** Articles visible to the public: published, or scheduled and now due. */
export function publicWhere(): Prisma.ArticleWhereInput {
  return {
    status: { in: ["PUBLISHED", "SCHEDULED"] },
    publishedAt: { lte: new Date() },
  };
}

const cardInclude = {
  category: { select: { name: true, slug: true, color: true } },
  author: { select: { name: true } },
} satisfies Prisma.ArticleInclude;

export type CardArticle = Prisma.ArticleGetPayload<{ include: typeof cardInclude }>;

const newestFirst: Prisma.ArticleOrderByWithRelationInput[] = [{ publishedAt: "desc" }];

export function latestArticles(take = 12, skip = 0) {
  return db.article.findMany({
    where: publicWhere(),
    orderBy: newestFirst,
    take,
    skip,
    include: cardInclude,
  });
}

export function categoryArticles(categoryId: string, take = 24, skip = 0) {
  return db.article.findMany({
    where: { ...publicWhere(), categoryId },
    orderBy: newestFirst,
    take,
    skip,
    include: cardInclude,
  });
}

export function tagArticles(tagId: string, take = 24) {
  return db.article.findMany({
    where: { ...publicWhere(), tags: { some: { tagId } } },
    orderBy: newestFirst,
    take,
    include: cardInclude,
  });
}

export function searchArticles(q: string, take = 30) {
  return db.article.findMany({
    where: {
      ...publicWhere(),
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { excerpt: { contains: q, mode: "insensitive" } },
        { subtitle: { contains: q, mode: "insensitive" } },
      ],
    },
    orderBy: newestFirst,
    take,
    include: cardInclude,
  });
}

export function breakingArticles() {
  return db.article.findMany({
    where: { ...publicWhere(), breaking: true },
    orderBy: newestFirst,
    take: 3,
    select: { title: true, slug: true },
  });
}

export function navCategories() {
  return db.category.findMany({ orderBy: { name: "asc" }, take: 8 });
}

export function getArticleBySlug(slug: string, allowDraft = false) {
  return db.article.findFirst({
    where: allowDraft ? { slug } : { slug, ...publicWhere() },
    include: {
      category: true,
      author: { select: { name: true, bio: true, avatarUrl: true } },
      tags: { include: { tag: true } },
    },
  });
}

export function relatedArticles(articleId: string, categoryId: string | null, take = 12) {
  return db.article.findMany({
    where: {
      ...publicWhere(),
      id: { not: articleId },
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: newestFirst,
    take,
    include: cardInclude,
  });
}

export type ResolvedSection = {
  id: string;
  title: string;
  kind: "HERO" | "GRID" | "ROW";
  articles: CardArticle[];
  categorySlug?: string;
};

/** Resolves the homepage layout (built in the dashboard) into articles. */
export async function getHomeLayout(): Promise<ResolvedSection[]> {
  const sections = await db.homeSection.findMany({
    where: { visible: true },
    orderBy: { position: "asc" },
    include: {
      category: { select: { slug: true } },
      items: { orderBy: { position: "asc" } },
    },
  });

  if (sections.length === 0) return defaultLayout();

  const resolved = await Promise.all(
    sections.map(async (s): Promise<ResolvedSection> => {
      let articles: CardArticle[] = [];
      if (s.source === "MANUAL") {
        const ids = s.items.map((i) => i.articleId);
        const found = await db.article.findMany({
          where: { ...publicWhere(), id: { in: ids } },
          include: cardInclude,
        });
        articles = ids
          .map((id) => found.find((a) => a.id === id))
          .filter((a): a is CardArticle => Boolean(a));
      } else if (s.source === "CATEGORY" && s.categoryId) {
        articles = await categoryArticles(s.categoryId, s.limit);
      } else {
        articles = await latestArticles(s.limit);
      }
      return {
        id: s.id,
        title: s.title,
        kind: s.kind,
        articles: articles.slice(0, s.limit),
        categorySlug: s.category?.slug,
      };
    }),
  );
  return resolved.filter((s) => s.articles.length > 0);
}

/** Used until an editor builds a layout: hero, grid, then a row per category. */
async function defaultLayout(): Promise<ResolvedSection[]> {
  const latest = await latestArticles(16);
  const out: ResolvedSection[] = [];
  if (latest.length) {
    out.push({ id: "d-hero", title: "Top Stories", kind: "HERO", articles: latest.slice(0, 5) });
  }
  if (latest.length > 5) {
    out.push({ id: "d-grid", title: "Latest", kind: "GRID", articles: latest.slice(5, 13) });
  }
  const cats = await db.category.findMany({ orderBy: { name: "asc" }, take: 4 });
  for (const c of cats) {
    const articles = await categoryArticles(c.id, 12);
    if (articles.length) {
      out.push({ id: `d-${c.id}`, title: c.name, kind: "ROW", articles, categorySlug: c.slug });
    }
  }
  return out;
}
