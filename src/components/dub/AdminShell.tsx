"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "./useTheme";

export type AdminNavItem = { href: string; label: string; icon: string; group: string };

const ICONS: Record<string, React.ReactNode> = {
  home: <path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10" />,
  doc: (
    <>
      <path d="M6 3h9l4 4v14H6Z" />
      <path d="M14 3v5h5M9 13h7M9 17h5" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m4 18 5-5 4 4 3-3 4 4" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8Z" />
      <circle cx="7.5" cy="8.5" r="1.3" />
    </>
  ),
  layout: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.5a3 3 0 0 1 0 5.5M18 14.5c1.8.8 3 2.7 3 5.5" />
    </>
  ),
  note: (
    <>
      <path d="M5 4h14v12l-5 5H5Z" />
      <path d="M14 21v-5h5M8 9h8M8 13h4" />
    </>
  ),
  pen: <path d="m4 20 1-5L16 4l4 4L9 19ZM14 6l4 4" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
    </>
  ),
};

function Icon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px] shrink-0"
      aria-hidden="true"
    >
      {ICONS[name] ?? ICONS.doc}
    </svg>
  );
}

export function AdminShell({
  nav,
  user,
  signOutAction,
  children,
}: {
  nav: AdminNavItem[];
  user: { name: string; role: string };
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const { theme, toggle } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups = [...new Set(nav.map((n) => n.group))];

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 text-lg font-black text-white shadow-lg">
          D
        </span>
        <span className="leading-tight">
          <span className="block text-lg font-black tracking-tight">
            Dubeune<span className="text-d-accent">.net</span>
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-d-muted">Studio</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
        {groups.map((g) => (
          <div key={g}>
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-d-muted">{g}</p>
            <ul className="space-y-0.5">
              {nav
                .filter((n) => n.group === g)
                .map((n) => {
                  const exactOnly = ["/", "/admin", "/notes"].includes(n.href);
                  const on = pathname === n.href || (!exactOnly && pathname.startsWith(n.href + "/"));
                  return (
                    <li key={n.href}>
                      <Link
                        href={n.href}
                        onClick={() => setOpen(false)}
                        aria-current={on ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                          on
                            ? "bg-d-accent/15 font-semibold text-d-text"
                            : "text-d-muted hover:bg-d-text/5 hover:text-d-text"
                        }`}
                      >
                        {on && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-d-accent" />}
                        <span className={on ? "text-d-accent" : ""}>
                          <Icon name={n.icon} />
                        </span>
                        {n.label}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-d-line p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-d-accent/20 text-sm font-bold text-d-accent">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-[10px] uppercase tracking-wider text-d-muted">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={toggle}
            className="rounded-lg border border-d-line px-2 py-1 text-sm text-d-muted hover:text-d-text"
            aria-label={`Switch to ${theme === "dark" ? "daylight" : "obsidian"} mode`}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
        <form action={signOutAction}>
          <button className="w-full rounded-lg border border-d-line px-3 py-1.5 text-sm text-d-muted hover:text-d-text">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div data-theme={theme} className="dub relative min-h-screen md:flex">
      <div aria-hidden="true" className="dub-glow pointer-events-none absolute inset-x-0 top-0 h-80 opacity-70" />

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-d-line bg-d-glass px-4 py-3 backdrop-blur-xl md:hidden">
        <Link href="/admin" className="font-black">
          Dubeune<span className="text-d-accent">.net</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="rounded-lg border border-d-line px-3 py-1 text-sm"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-30 overflow-y-auto bg-d-bg pt-14 md:hidden">{sidebar}</div>
      )}

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-d-line bg-d-panel/60 backdrop-blur-xl md:block">
        {sidebar}
      </aside>
      <main className="relative min-w-0 flex-1 p-4 md:p-10">{children}</main>
    </div>
  );
}
