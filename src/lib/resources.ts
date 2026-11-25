import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const sourceInclude = {
  links: { orderBy: { position: "asc" } },
} satisfies Prisma.ResourceSourceInclude;

export type SourceWithLinks = Prisma.ResourceSourceGetPayload<{ include: typeof sourceInclude }>;

export function visibleSources() {
  return db.resourceSource.findMany({
    where: { visible: true },
    orderBy: { position: "asc" },
    include: sourceInclude,
  });
}

/** Ordered list of topics that appear on at least one visible source. */
export function topicsOf(sources: { topics: string[] }[]) {
  const counts = new Map<string, number>();
  for (const s of sources) for (const t of s.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const KIND_LABEL: Record<string, string> = {
  WEBSITE: "Website",
  YOUTUBE: "YouTube",
  PLAYLIST: "Playlist",
  ARTICLE: "Article",
  BLOG: "Blog",
  HUB: "Hub",
};

/** Only http(s) URLs may be stored or rendered as links. */
export function safeUrl(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
