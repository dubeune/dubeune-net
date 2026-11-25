import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata = { title: "New article" };

export default async function NewArticlePage() {
  const user = await requireUser();
  const categories = await db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold">New article</h1>
      <ArticleForm
        categories={categories}
        canPublish={user.role !== "WRITER"}
        values={{
          title: "",
          slug: "",
          subtitle: "",
          excerpt: "",
          body: "",
          heroImage: "",
          heroAlt: "",
          posterImage: "",
          categoryId: "",
          tags: "",
          status: "DRAFT",
          publishedAt: "",
          breaking: false,
        }}
      />
    </div>
  );
}
