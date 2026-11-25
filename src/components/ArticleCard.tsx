import Link from "next/link";
import type { CardArticle } from "@/lib/queries";
import { timeAgo } from "@/lib/utils";

type Variant = "poster" | "landscape" | "hero" | "compact" | "side";

function Cover({
  article,
  portrait,
  className = "",
}: {
  article: CardArticle;
  portrait?: boolean;
  className?: string;
}) {
  const src = portrait
    ? (article.posterImage ?? article.heroImage)
    : (article.heroImage ?? article.posterImage);
  const color = article.category?.color ?? "#e50914";
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={article.heroAlt ?? article.title}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div
      className={`h-full w-full ${className}`}
      style={{ background: `linear-gradient(135deg, ${color}, #09142a 85%)` }}
    />
  );
}

function CategoryBadge({ article }: { article: CardArticle }) {
  if (!article.category) return null;
  return (
    <span
      className="inline-block rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white"
      style={{ backgroundColor: article.category.color }}
    >
      {article.category.name}
    </span>
  );
}

export function ArticleCard({
  article,
  variant = "landscape",
}: {
  article: CardArticle;
  variant?: Variant;
}) {
  const href = `/article/${article.slug}`;

  // Netflix-style portrait poster card: scales up on hover and reveals the summary.
  if (variant === "poster") {
    return (
      <Link
        href={href}
        className="group/card relative block w-40 shrink-0 snap-start sm:w-48 md:w-56"
      >
        <div className="relative aspect-[2/3] origin-center overflow-hidden rounded-md bg-zinc-900 shadow-lg ring-1 ring-black/10 transition duration-300 ease-out group-hover/card:z-30 group-hover/card:scale-110 group-hover/card:shadow-2xl group-hover/card:ring-black/30 group-focus-visible/card:scale-110">
          <Cover article={article} portrait className="transition duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-3">
            <CategoryBadge article={article} />
            <h3 className="line-clamp-3 text-sm font-bold leading-tight text-white md:text-base">
              {article.title}
            </h3>
            <div className="max-h-0 overflow-hidden opacity-0 transition-all duration-300 group-hover/card:max-h-32 group-hover/card:opacity-100">
              {article.excerpt && (
                <p className="line-clamp-3 text-xs text-zinc-300">{article.excerpt}</p>
              )}
              <p className="mt-1 text-[11px] text-zinc-400">
                {timeAgo(article.publishedAt)}
                {article.author?.name ? ` · ${article.author.name}` : ""}
              </p>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "hero") {
    return (
      <Link href={href} className="group relative block overflow-hidden rounded-lg bg-zinc-900">
        <div className="aspect-[16/10] md:aspect-[16/9]">
          <Cover article={article} className="transition duration-700 group-hover:scale-105" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 space-y-3 p-5 md:p-8">
          <CategoryBadge article={article} />
          <h2 className="font-serif text-2xl font-bold leading-tight text-white md:text-5xl">
            {article.title}
          </h2>
          {article.excerpt && (
            <p className="hidden max-w-2xl text-zinc-300 md:block md:text-lg">{article.excerpt}</p>
          )}
          <p className="text-xs text-zinc-400">
            {timeAgo(article.publishedAt)}
            {article.author?.name ? ` · By ${article.author.name}` : ""}
          </p>
        </div>
      </Link>
    );
  }

  // Small card shown beside the hero: image on top, text description below.
  if (variant === "side") {
    return (
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-zinc-950 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
      >
        <div className="aspect-[16/10] shrink-0 overflow-hidden bg-zinc-900">
          <Cover article={article} className="transition duration-500 group-hover:scale-105" />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <div><CategoryBadge article={article} /></div>
          <h3 className="line-clamp-3 font-serif text-base font-bold leading-snug group-hover:underline">
            {article.title}
          </h3>
          {article.excerpt && <p className="line-clamp-3 text-sm text-zinc-400">{article.excerpt}</p>}
          <p className="mt-auto pt-1 text-xs text-zinc-500">{timeAgo(article.publishedAt)}</p>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={href} className="group flex gap-3">
        <div className="h-20 w-28 shrink-0 overflow-hidden rounded bg-zinc-900">
          <Cover article={article} className="transition duration-500 group-hover:scale-105" />
        </div>
        <div className="min-w-0 space-y-1">
          <h3 className="line-clamp-3 text-sm font-semibold leading-snug group-hover:underline">
            {article.title}
          </h3>
          <p className="text-[11px] text-zinc-500">{timeAgo(article.publishedAt)}</p>
        </div>
      </Link>
    );
  }

  // landscape (magazine grid)
  return (
    <Link href={href} className="group block space-y-3">
      <div className="aspect-[16/10] overflow-hidden rounded-md bg-zinc-900 ring-1 ring-black/10">
        <Cover article={article} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="space-y-1.5">
        <CategoryBadge article={article} />
        <h3 className="font-serif text-lg font-bold leading-snug group-hover:underline md:text-xl">
          {article.title}
        </h3>
        {article.excerpt && <p className="line-clamp-2 text-sm text-zinc-400">{article.excerpt}</p>}
        <p className="text-xs text-zinc-500">
          {timeAgo(article.publishedAt)}
          {article.author?.name ? ` · ${article.author.name}` : ""}
        </p>
      </div>
    </Link>
  );
}
