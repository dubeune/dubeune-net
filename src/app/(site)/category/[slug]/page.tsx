import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { db } from "@/lib/db";
import { categoryArticles } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await db.category.findUnique({ where: { slug } });
  return c ? { title: c.name, description: c.description ?? undefined } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const articles = await categoryArticles(category.id, 48);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1
        className="border-l-4 pl-4 text-4xl font-black"
        style={{ borderColor: category.color }}
      >
        {category.name}
      </h1>
      {category.description && <p className="mt-2 pl-5 text-zinc-400">{category.description}</p>}
      {articles.length === 0 ? (
        <p className="mt-10 text-zinc-500">No articles in this category yet.</p>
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
