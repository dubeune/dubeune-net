import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { publicWhere } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const [articles, categories] = await Promise.all([
    db.article.findMany({
      where: publicWhere(),
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 1000,
    }),
    db.category.findMany({ select: { slug: true } }),
  ]);
  return [
    { url: base, changeFrequency: "hourly", priority: 1 },
    ...categories.map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: "daily" as const })),
    ...articles.map((a) => ({ url: `${base}/article/${a.slug}`, lastModified: a.updatedAt })),
  ];
}
