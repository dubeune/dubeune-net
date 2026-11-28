import { db } from "@/lib/db";

/**
 * Profile-card data for a user: public profile fields plus the number of
 * articles they have published.
 */
export async function getMemberProfileWithArticleCount(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      location: true, // defaults to "Earth"
      bio: true,
      createdAt: true,
      _count: { select: { articles: { where: { status: "PUBLISHED" } } } },
    },
  });
  if (!user) return null;

  const { _count, ...profile } = user;
  return { ...profile, totalArticlesPosted: _count.articles };
}
