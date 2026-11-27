import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { LibraryBrowser, type LibraryCard } from "@/components/library/LibraryBrowser";
import { KIND_LABEL, safeUrl, visibleSources } from "@/lib/resources";
import { HomeAuthClient } from "@/components/HomeAuthClient";

export const metadata = {
  title: "Resource directory",
  description:
    "Curated Salesforce, Agentforce, Slack, Google AI, and developer learning resources, with Carrie notebook and Paper & Article Studio for turning research into papers and articles.",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; articlePage?: string }>;
}) {
  const { articlePage } = await searchParams;
  const page = parseInt(articlePage || "1", 10);
  const pageSize = 3;
  const skip = (page - 1) * pageSize;

  const [sources, session, { topic }, articleCount, articles] = await Promise.all([
    visibleSources(),
    auth(),
    searchParams,
    db.article.count({ where: { status: "PUBLISHED" } }),
    db.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      skip,
      take: pageSize,
      select: { id: true, slug: true, title: true, excerpt: true, heroImage: true, author: { select: { name: true } }, publishedAt: true },
    }),
  ]);
  const totalPages = Math.ceil(articleCount / pageSize);

  const cards: LibraryCard[] = sources.flatMap((s) =>
    s.links.flatMap((l, i) => {
      const url = safeUrl(l.url);
      if (!url) return [];
      return {
        id: l.id,
        label: l.label,
        url,
        kind: l.kind,
        kindLabel: KIND_LABEL[l.kind] ?? l.kind,
        description: l.description ?? s.tagline ?? "",
        sourceName: s.name,
        sourceTagline: s.tagline ?? "",
        logoUrl: s.logoUrl,
        logoIsArt: s.logoIsArt,
        accent: s.accent,
        topics: JSON.parse(s.topics),
        // The lead resource of any publisher with 3+ links gets the wide spotlight.
        featured: i === 0 && s.links.length >= 3,
      };
    }),
  );
  // Count topics by cards, not by publishers
  const topicCounts = new Map<string, number>();
  for (const c of cards) for (const t of c.topics) topicCounts.set(t, (topicCounts.get(t) ?? 0) + 1);
  const topics = [...topicCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const stats: [number, string][] = [
    [cards.length, "Resources"],
    [sources.length, "Publishers"],
    [topics.length, "Topics"],
    [cards.filter((c) => c.kind === "PLAYLIST" || c.kind === "YOUTUBE").length, "Video sources"],
  ];

  return (
    <>
      <HomeAuthClient isLoggedIn={!!session?.user} />
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="dub-glow absolute inset-0" />
        <div aria-hidden="true" className="dub-grid absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 md:px-6 md:pb-20 md:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-d-line bg-d-panel px-3 py-1 text-xs font-medium text-d-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-d-accent" /> Press <kbd className="font-semibold">⌘K</kbd> to
            search everything
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
            The <span className="dub-gradient-text">Salesforce, Agentforce, Slack</span> &amp; <span className="dub-gradient-text">Google AI</span> knowledge library.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-d-muted">
            {cards.length} hand-picked sites, courses, codelabs and guides. Clip what matters into{" "}
            <strong className="text-d-text">Carrie</strong>, report on your research, and write it up in the{" "}
            <strong className="text-d-text">Paper &amp; Article Studio</strong>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#library" className="rounded-lg bg-d-accent px-5 py-2.5 font-semibold text-d-accent-fg">
              Browse the directory
            </a>
            <Link href="/notes" className="rounded-lg border border-d-line bg-d-panel px-5 py-2.5 font-semibold">
              {session?.user ? "Open Carrie" : "Sign in to Carrie"}
            </Link>
          </div>
          <ul className="mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Directory at a glance">
            {stats.map(([n, l]) => (
              <li key={l} className="rounded-xl border border-d-line bg-d-panel/80 p-4">
                <p className="text-3xl font-black">{n}</p>
                <p className="text-xs text-d-muted">{l}</p>
              </li>
            ))}
          </ul>
        </div>
        {articles.length > 0 && (
          <div className="relative border-b border-d-line bg-d-panel/20 py-12">
            <div className="mx-auto max-w-7xl px-4 md:px-6">
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-2xl font-black tracking-tight">Latest articles</h2>
                {totalPages > 1 && (
                  <div className="flex gap-2">
                    {page > 1 && (
                      <Link href={`/?articlePage=${page - 1}`} className="rounded-lg border border-d-line bg-d-panel px-3 py-1.5 text-sm font-medium text-d-muted hover:text-d-text">
                        ← Prev
                      </Link>
                    )}
                    <span className="flex items-center px-3 text-sm text-d-muted">{page} / {totalPages}</span>
                    {page < totalPages && (
                      <Link href={`/?articlePage=${page + 1}`} className="rounded-lg border border-d-line bg-d-panel px-3 py-1.5 text-sm font-medium text-d-muted hover:text-d-text">
                        Next →
                      </Link>
                    )}
                  </div>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((a) => (
                  <Link key={a.id} href={`/article/${a.slug}`} className="group overflow-hidden rounded-2xl border border-d-line bg-d-panel p-5 transition hover:border-d-accent/50 hover:-translate-y-0.5">
                    {a.heroImage && (
                      <div className="mb-4 h-32 overflow-hidden rounded-lg bg-d-panel2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.heroImage} alt={a.title} className="h-full w-full object-cover group-hover:scale-105 transition duration-300" />
                      </div>
                    )}
                    <h3 className="font-bold leading-snug text-d-text group-hover:text-d-accent">{a.title}</h3>
                    {a.excerpt && <p className="mt-2 line-clamp-2 text-sm text-d-muted">{a.excerpt}</p>}
                    <p className="mt-3 text-xs text-d-muted">{a.author.name} · {new Date(a.publishedAt || Date.now()).toLocaleDateString()}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="relative overflow-hidden border-y border-d-line bg-d-panel/40 py-4" aria-hidden="true">
          <div className="dub-marquee flex gap-4">
            {[...sources, ...sources].map((s, i) => (
              <span key={i} className="flex shrink-0 items-center gap-2.5 rounded-full border border-d-line bg-d-panel px-4 py-2 text-sm font-medium">
                {s.logoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logoUrl} alt="" className="h-6 w-6 rounded bg-white object-contain p-0.5" />
                )}
                {s.name}
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.accent }} />
              </span>
            ))}
          </div>
        </div>
      </section>
      <LibraryBrowser cards={cards} topics={topics} initialTopic={topics.some(([t]) => t === topic) ? topic! : ""} />
    </>
  );
}
