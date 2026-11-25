import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { ArticleCard } from "@/components/ArticleCard";
import { CardRow } from "@/components/CardRow";
import { getArticleBySlug, relatedArticles } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

async function load({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  let allowDraft = false;
  if (preview) allowDraft = Boolean((await auth())?.user);
  return getArticleBySlug(slug, allowDraft);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const article = await load(props);
  if (!article) return {};
  const description = article.excerpt ?? article.subtitle ?? undefined;
  return {
    title: article.title,
    description,
    openGraph: {
      title: article.title,
      description,
      type: "article",
      publishedTime: article.publishedAt?.toISOString(),
      images: article.heroImage ? [article.heroImage] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ArticlePage(props: Props) {
  const article = await load(props);
  if (!article) notFound();

  const related = await relatedArticles(article.id, article.categoryId);
  const isDraft = article.status !== "PUBLISHED";

  return (
    <>
      {isDraft && (
        <div className="bg-amber-500 px-4 py-2 text-center text-sm font-semibold text-black">
          Preview — this article is not public ({article.status.toLowerCase()})
        </div>
      )}
      <div className="border-b border-d-line px-4 py-5 md:px-6">
        <Link href="/" className="text-2xl font-bold text-d-accent hover:text-d-accent/80 transition">
          ← Back to Dubeune
        </Link>
      </div>
      <article className="mx-auto max-w-3xl px-4 pt-10 md:px-6">
        <header className="space-y-4">
          {article.category && (
            <Link
              href={`/category/${article.category.slug}`}
              className="inline-block rounded-sm px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: article.category.color }}
            >
              {article.category.name}
            </Link>
          )}
          <h1 className="font-serif text-4xl font-black leading-tight md:text-5xl">
            {article.title}
          </h1>
          {article.subtitle && <p className="text-xl text-zinc-400">{article.subtitle}</p>}
          <p className="text-sm text-zinc-500">
            By <span className="text-zinc-300">{article.author.name}</span>
            {article.publishedAt && <> · {formatDate(article.publishedAt)}</>}
          </p>
        </header>

        {article.heroImage && (
          <figure className="mt-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.heroImage}
              alt={article.heroAlt ?? article.title}
              className="w-full rounded-lg"
            />
            {article.heroAlt && (
              <figcaption className="mt-2 text-sm text-zinc-500">{article.heroAlt}</figcaption>
            )}
          </figure>
        )}

        <div
          className="prose-article mt-10"
          // Body is sanitized on save (see sanitizeHtml) and only editable by staff.
          dangerouslySetInnerHTML={{ __html: article.body }}
        />

        {article.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {article.tags.map(({ tag }) => (
              <Link
                key={tag.id}
                href={`/tag/${tag.slug}`}
                className="rounded-full border border-line px-3 py-1 text-sm text-zinc-300 hover:border-zinc-500"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <div className="mt-16">
          <CardRow title="More to read">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} variant="poster" />
            ))}
          </CardRow>
        </div>
      )}
    </>
  );
}
