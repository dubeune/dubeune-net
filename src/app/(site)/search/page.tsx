import type { Metadata } from "next";
import { ArticleCard } from "@/components/ArticleCard";
import { searchArticles } from "@/lib/queries";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const results = q ? await searchArticles(q) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="text-3xl font-black">{q ? `Results for “${q}”` : "Search"}</h1>
      {q && results.length === 0 && <p className="mt-8 text-zinc-500">No matching articles.</p>}
      <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {results.map((a) => (
          <ArticleCard key={a.id} article={a} variant="landscape" />
        ))}
      </div>
    </div>
  );
}
