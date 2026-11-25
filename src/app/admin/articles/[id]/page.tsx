import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata = { title: "Edit article" };

/** Converts a Date to the local-time string a datetime-local input expects. */
function toLocalInput(d: Date | null) {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { saved } = await searchParams;

  const [article, categories] = await Promise.all([
    db.article.findUnique({ where: { id }, include: { tags: { include: { tag: true } } } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!article) notFound();

  const writerLocked =
    user.role === "WRITER" && (article.authorId !== user.id || article.status !== "DRAFT");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit article</h1>
        <Link href={`/article/${article.slug}?preview=1`} target="_blank" className="text-sm text-zinc-400 hover:text-d-text">
          Preview &#8599;
        </Link>
      </div>
      {saved && (
        <p role="status" className="rounded bg-emerald-950 px-4 py-2 text-sm text-emerald-300">
          Saved.
        </p>
      )}
      {writerLocked ? (
        <p className="rounded border border-line bg-surface p-6 text-zinc-400">
          Writers can only edit their own drafts. Ask an editor to make changes to this story.
        </p>
      ) : (
        <ArticleForm
          categories={categories}
          canPublish={user.role !== "WRITER"}
          values={{
            id: article.id,
            title: article.title,
            slug: article.slug,
            subtitle: article.subtitle ?? "",
            excerpt: article.excerpt ?? "",
            body: article.body,
            heroImage: article.heroImage ?? "",
            heroAlt: article.heroAlt ?? "",
            posterImage: article.posterImage ?? "",
            categoryId: article.categoryId ?? "",
            tags: article.tags.map((t) => t.tag.name).join(", "),
            status: article.status,
            publishedAt: toLocalInput(article.publishedAt),
            breaking: article.breaking,
          }}
        />
      )}
    </div>
  );
}
