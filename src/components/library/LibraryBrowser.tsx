"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { KindIcon } from "./KindIcon";

export type LibraryCard = {
  id: string;
  label: string;
  url: string;
  kind: string;
  kindLabel: string;
  description: string;
  sourceName: string;
  sourceTagline: string;
  logoUrl: string | null;
  logoIsArt: boolean;
  accent: string;
  topics: string[];
  featured: boolean;
};

const TOPIC_COLORS: Record<string, string> = {
  "Agentforce & AI": "#a78bfa",
  Admin: "#38bdf8",
  Developer: "#34d399",
  Architecture: "#fbbf24",
  Marketing: "#f472b6",
  Slack: "#fb7185",
  Community: "#fb923c",
  "AI & ML": "#4285F4",
  Learning: "#34A853",
};
const topicColor = (t: string) => TOPIC_COLORS[t] ?? "#94a3b8";

function Logo({ card, big }: { card: LibraryCard; big?: boolean }) {
  return (
    <div
      className={`${big ? "h-16 w-16" : "h-12 w-12"} flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5`}
      style={{ boxShadow: `0 0 0 1px ${card.accent}55, 0 6px 20px -6px ${card.accent}66` }}
    >
      {card.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={card.logoUrl}
          alt={`${card.sourceName} logo`}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      ) : (
        <span className="text-xl font-black" style={{ color: card.accent }}>
          {card.sourceName[0]}
        </span>
      )}
    </div>
  );
}

function Card({ c, onTopic }: { c: LibraryCard; onTopic: (t: string) => void }) {
  const spot = c.featured;
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-d-line bg-d-panel p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[color:var(--c)] ${
        spot ? "sm:col-span-2 sm:p-7" : ""
      }`}
      style={{ ["--c" as string]: `${c.accent}99` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-0 blur-3xl transition duration-500 group-hover:opacity-30"
        style={{ backgroundColor: c.accent }}
      />
      <header className="relative flex items-start gap-4">
        <Logo card={c} big={spot} />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: c.accent }}>
            {c.sourceName}
            {spot && <span className="ml-2 rounded-full bg-d-panel2 px-2 py-0.5 text-d-muted">Spotlight</span>}
          </p>
          <h3 className={`mt-0.5 font-bold leading-snug text-d-text ${spot ? "text-2xl" : "text-base"}`}>
            {c.label}
          </h3>
          {spot && <p className="mt-0.5 text-sm text-d-muted">{c.sourceTagline}</p>}
        </div>
      </header>
      <p className={`relative mt-3 flex-1 leading-relaxed text-d-muted ${spot ? "text-base" : "text-sm"}`}>
        {c.description}
      </p>
      <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{ backgroundColor: `${c.accent}26`, color: c.accent }}
        >
          <KindIcon kind={c.kind} className="h-3 w-3" /> {c.kindLabel}
        </span>
        {c.topics.slice(0, spot ? 4 : 2).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTopic(t)}
            className="rounded-full bg-d-panel2 px-2 py-0.5 text-[11px] text-d-muted hover:text-d-text"
          >
            {t}
          </button>
        ))}
      </div>
      <div className="relative mt-4 flex gap-2 border-t border-d-line pt-4">
        <a
          href={c.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-lg bg-d-text px-3 py-2 text-center text-sm font-semibold text-d-bg hover:opacity-90"
        >
          Open <span aria-hidden="true">↗</span>
          <span className="sr-only"> {c.label} in a new tab</span>
        </a>
        <Link
          href={`/notes?from=${c.id}`}
          className="rounded-lg border border-d-line px-3 py-2 text-sm font-semibold text-d-text hover:bg-d-panel2"
          title="Carrie will file this in your vault"
        >
          + Clip to Carrie
        </Link>
      </div>
    </article>
  );
}

export function LibraryBrowser({
  cards,
  topics,
  initialTopic,
}: {
  cards: LibraryCard[];
  topics: [string, number][];
  initialTopic: string;
}) {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState(initialTopic);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cards.filter((c) => {
      if (topic && !c.topics.includes(topic)) return false;
      if (!needle) return true;
      return `${c.label} ${c.description} ${c.sourceName} ${c.kindLabel} ${c.topics.join(" ")}`
        .toLowerCase()
        .includes(needle);
    });
  }, [cards, q, topic]);

  const pill = (on: boolean) =>
    `inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition ${
      on
        ? "border-transparent font-semibold text-black"
        : "border-d-line bg-d-panel text-d-muted hover:text-d-text"
    }`;

  return (
    <section id="library" className="mx-auto max-w-7xl scroll-mt-16 px-4 pb-20 md:px-6">
      <div className="sticky top-[53px] z-30 -mx-4 space-y-3 border-b border-d-line bg-d-glass px-4 py-3 backdrop-blur-xl md:-mx-6 md:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${cards.length} resources…`}
            aria-label="Search resources"
            className="w-full rounded-lg border border-d-line bg-d-panel px-4 py-2 text-sm text-d-text placeholder:text-d-muted sm:max-w-sm"
          />
          <p className="text-sm text-d-muted" aria-live="polite">
            {shown.length} of {cards.length} resources
          </p>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Filter by category">
          <button type="button" className={pill(topic === "")} onClick={() => setTopic("")}>
            All
          </button>
          {topics.map(([t, n]) => (
            <button
              key={t}
              type="button"
              className={pill(topic === t)}
              style={topic === t ? { backgroundColor: topicColor(t) } : undefined}
              onClick={() => setTopic(topic === t ? "" : t)}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: topicColor(t) }} />
              {t} <span className="opacity-60">{n}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-24 text-center text-d-muted">Nothing matches that search. Try a broader term.</p>
      ) : (
        <div className="mt-6 grid grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <Card key={c.id} c={c} onTopic={setTopic} />
          ))}
        </div>
      )}
    </section>
  );
}
