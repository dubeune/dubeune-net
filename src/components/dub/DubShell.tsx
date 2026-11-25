"use client";

import Link from "next/link";
import { useTheme } from "./useTheme";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type PaletteItem = {
  id: string;
  label: string;
  hint: string;
  group: "Go to" | "Resources" | "Topics";
  href: string;
  external?: boolean;
};

function Palette({ items, onClose }: { items: PaletteItem[]; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = needle
      ? items.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(needle))
      : items.filter((i) => i.group !== "Resources");
    return list.slice(0, 30);
  }, [items, q]);

  useEffect(() => inputRef.current?.focus(), []);

  const run = (i: PaletteItem | undefined) => {
    if (!i) return;
    onClose();
    if (i.external) window.open(i.href, "_blank", "noopener,noreferrer");
    else router.push(i.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === "Escape") onClose();
  };

  useEffect(() => {
    document.getElementById(`pal-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-d-line bg-d-panel shadow-2xl">
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
          placeholder="Search resources, topics, pages…"
          className="w-full border-b border-d-line bg-transparent px-5 py-4 text-base text-d-text placeholder:text-d-muted focus:outline-none"
          role="combobox"
          aria-expanded="true"
          aria-controls="pal-list"
        />
        <ul id="pal-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-d-muted">No results</li>}
          {results.map((r, idx) => {
            const header = idx === 0 || results[idx - 1].group !== r.group ? r.group : null;
            return (
              <li key={r.id} role="presentation">
                {header && (
                  <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-d-muted">
                    {header}
                  </p>
                )}
                <button
                  id={`pal-${idx}`}
                  role="option"
                  aria-selected={idx === active}
                  type="button"
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => run(r)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm ${
                    idx === active ? "bg-d-panel2 text-d-text" : "text-d-text"
                  }`}
                >
                  <span className="truncate">{r.label}</span>
                  <span className="shrink-0 text-xs text-d-muted">
                    {r.hint}
                    {r.external ? " ↗" : ""}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex justify-between border-t border-d-line px-4 py-2 text-[11px] text-d-muted">
          <span>↑↓ navigate · ↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}

export function DubShell({
  items,
  signedIn,
  userName,
  children,
}: {
  items: PaletteItem[];
  signedIn: boolean;
  userName?: string | null;
  children: React.ReactNode;
}) {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const link = (href: string, label: string) => {
    const on = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        href={href}
        className={`rounded-md px-3 py-1.5 text-sm transition ${
          on ? "bg-d-panel2 text-d-text" : "text-d-muted hover:text-d-text"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div data-theme={theme} className="dub flex min-h-screen flex-1 flex-col">
      <header className="no-print sticky top-0 z-50 border-b border-d-line bg-d-glass backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 md:px-6">
          <Link href="/" className="mr-3 text-lg font-black tracking-tight">
            Dubeune<span className="text-d-accent">.net</span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main">
            {link("/", "Directory")}
            {link("/notes", "Carrie")}
            {link("/notes/studio", "Studio")}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-d-line bg-d-panel px-3 py-1.5 text-sm text-d-muted hover:text-d-text"
              aria-label="Open command palette"
            >
              <span className="hidden sm:inline">Search…</span>
              <kbd className="rounded border border-d-line px-1.5 text-[11px]">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={toggle}
              className="rounded-lg border border-d-line bg-d-panel px-2.5 py-1.5 text-sm text-d-muted hover:text-d-text"
              aria-label={`Switch to ${theme === "dark" ? "daylight" : "obsidian"} mode`}
              title={theme === "dark" ? "Daylight mode" : "Obsidian mode"}
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
            {signedIn ? (
              <Link
                href="/admin"
                className="rounded-lg bg-d-accent px-3 py-1.5 text-sm font-semibold text-d-accent-fg"
                title={userName ?? undefined}
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-d-accent px-3 py-1.5 text-sm font-semibold text-d-accent-fg"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="no-print border-t border-d-line px-4 py-8 text-center text-xs text-d-muted">
        Dubeune.net · Logos belong to their respective owners and are shown for identification only.
      </footer>
      {open && <Palette items={items} onClose={() => setOpen(false)} />}
    </div>
  );
}
