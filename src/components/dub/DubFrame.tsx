import { auth } from "@/auth";
import { safeUrl, topicsOf, visibleSources } from "@/lib/resources";
import { DubShell, type PaletteItem } from "./DubShell";

/** Server wrapper: gathers palette data and the session, then renders the themed shell. */
export async function DubFrame({ children }: { children: React.ReactNode }) {
  const [sources, session] = await Promise.all([visibleSources(), auth()]);

  const sourcesWithParsedTopics = sources.map(s => ({
    ...s,
    topics: typeof s.topics === "string" ? JSON.parse(s.topics) : s.topics,
  }));

  const items: PaletteItem[] = [
    { id: "g-dir", label: "Resource directory", hint: "Page", group: "Go to", href: "/" },
    { id: "g-keep", label: "Carrie notebook", hint: "Page", group: "Go to", href: "/notes" },
    { id: "g-studio", label: "Paper & Article Studio", hint: "Page", group: "Go to", href: "/notes/studio" },
    { id: "g-dash", label: "Dashboard", hint: "Page", group: "Go to", href: "/admin" },
    ...topicsOf(sourcesWithParsedTopics).map(([t, n]): PaletteItem => ({
      id: `t-${t}`,
      label: t,
      hint: `${n} publishers`,
      group: "Topics",
      href: `/?topic=${encodeURIComponent(t)}#library`,
    })),
    ...sources.flatMap((s) =>
      s.links.flatMap((l): PaletteItem[] => {
        const href = safeUrl(l.url);
        return href
          ? [{ id: l.id, label: `${s.name}: ${l.label}`, hint: l.kind.toLowerCase(), group: "Resources", href, external: true }]
          : [];
      }),
    ),
  ];

  return (
    <DubShell items={items} signedIn={Boolean(session?.user)} userName={session?.user?.name}>
      {children}
    </DubShell>
  );
}
