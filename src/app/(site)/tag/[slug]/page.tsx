import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { db } from "@/lib/db";
import { tagArticles } from "@/lib/queries";

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tag = await db.tag.findUnique({ where: { slug } });
  if (!tag) notFound();
  const articles = await tagArticles(tag.id, 48);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="text-4xl font-black">#{tag.name}</h1>
      {articles.length === 0 ? (
        <p className="mt-10 text-zinc-500">No articles with this tag yet.</p>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} variant="landscape" />
          ))}
        </div>
      )}
    </div>
  );
}
