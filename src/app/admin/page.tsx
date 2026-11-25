import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { timeAgo } from "@/lib/utils";

export const metadata = { title: "Overview" };

const DAY = 86_400_000;

/** Time-dependent values live outside the component so render stays pure. */
function windows() {
  const now = Date.now();
  return {
    weekAgo: new Date(now - 7 * DAY),
    sixDaysAgo: new Date(now - 6 * DAY),
    dayStamps: Array.from({ length: 7 }, (_, i) => new Date(now - (6 - i) * DAY)),
  };
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Burning the midnight oil" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default async function AdminHome() {
  const user = await requireUser();
  const mine = user.role === "WRITER" ? { authorId: user.id } : {};
  const { weekAgo, sixDaysAgo, dayStamps } = windows();

  const [published, drafts, scheduled, notes, noteWeek, resources, recent, recentNotes, week] = await Promise.all([
    db.article.count({ where: { ...mine, status: "PUBLISHED" } }),
    db.article.count({ where: { ...mine, status: "DRAFT" } }),
    db.article.count({ where: { ...mine, status: "SCHEDULED" } }),
    db.note.count({ where: { userId: user.id, trashedAt: null } }),
    db.note.count({ where: { userId: user.id, trashedAt: null, createdAt: { gte: weekAgo } } }),
    db.resourceLink.count(),
    db.article.findMany({
      where: mine,
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: { author: { select: { name: true } } },
    }),
    db.note.findMany({
      where: { userId: user.id, trashedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { labels: { select: { name: true } } },
    }),
    db.note.findMany({
      where: { userId: user.id, createdAt: { gte: sixDaysAgo } },
      select: { createdAt: true },
    }),
  ]);

  // Notes created per day for the last 7 days (oldest first).
  const days = dayStamps.map((d) => {
    const key = d.toDateString();
    return {
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      count: week.filter((n) => n.createdAt.toDateString() === key).length,
    };
  });
  const peak = Math.max(1, ...days.map((d) => d.count));

  const tiles = [
    { label: "Published", value: published, hue: "from-emerald-500/25", href: "/admin/articles" },
    { label: "Drafts", value: drafts, hue: "from-amber-500/25", href: "/admin/articles" },
    { label: "Scheduled", value: scheduled, hue: "from-sky-500/25", href: "/admin/articles" },
    { label: "Your notes", value: notes, hue: "from-violet-500/30", href: "/notes" },
    { label: "Resources", value: resources, hue: "from-pink-500/25", href: "/" },
  ];

  const actions = [
    { href: "/notes", title: "Capture a note", text: "Jot an idea, checklist or source.", emoji: "✍", accent: "from-violet-500 to-fuchsia-500" },
    { href: "/notes/studio", title: "Open the Studio", text: "Turn notes into a paper or article.", emoji: "📝", accent: "from-sky-500 to-indigo-500" },
    { href: "/admin/articles/new", title: "New article", text: "Start a story from scratch.", emoji: "📄", accent: "from-amber-400 to-orange-500" },
    { href: "/", title: "Browse resources", text: "89 resources to discover and clip.", emoji: "🔍", accent: "from-emerald-400 to-teal-500" },
  ];

  const card = "rounded-2xl border border-d-line bg-gradient-to-br from-d-panel to-d-panel/60 backdrop-blur-sm";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header className="dub-rise pb-4 border-b border-d-line/50">
        <p className="text-xs font-bold uppercase tracking-widest text-d-muted/80">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl font-black tracking-tight">
          {greeting()}, <span className="dub-gradient-text">{user.name?.split(" ")[0]}</span>
        </h1>
        <p className="mt-3 text-base text-d-muted/90">
          {noteWeek > 0
            ? `🔥 You captured ${noteWeek} note${noteWeek === 1 ? "" : "s"} this week — momentum strong.`
            : "👋 A fresh week ahead. Clip a resource and start your next piece."}
        </p>
      </header>

      <section aria-label="Quick actions" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((a, i) => (
          <Link
            key={a.href}
            href={a.href}
            style={{ animationDelay: `${i * 70}ms` }}
            className={`dub-rise group relative overflow-hidden ${card} p-6 transition hover:-translate-y-1 hover:border-d-accent/40 hover:shadow-lg`}
          >
            <div
              aria-hidden="true"
              className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${a.accent} opacity-20 blur-3xl transition group-hover:opacity-40`}
            />
            <div className="relative">
              <div className={`text-3xl mb-3`}>{a.emoji}</div>
              <div className={`h-1 w-8 rounded-full bg-gradient-to-r ${a.accent} mb-4`} />
              <p className="text-sm font-bold text-d-text">{a.title}</p>
              <p className="mt-2 text-xs text-d-muted leading-relaxed">{a.text}</p>
              <span className="absolute right-2 top-2 text-d-muted opacity-0 group-hover:opacity-100 transition group-hover:translate-x-1">→</span>
            </div>
          </Link>
        ))}
      </section>

      <section aria-label="Stats" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className={`group relative overflow-hidden ${card} bg-gradient-to-br ${t.hue} to-d-panel p-5 transition hover:border-d-accent/40 hover:shadow-md hover:-translate-y-0.5`}
          >
            <div
              aria-hidden="true"
              className="absolute -right-4 -bottom-4 h-16 w-16 rounded-full opacity-10 blur-2xl transition group-hover:opacity-20"
              style={{ backgroundColor: t.hue.split("-")[1] }}
            />
            <p className="relative text-3xl md:text-4xl font-black tabular-nums text-d-text">{t.value}</p>
            <p className="relative text-xs font-semibold text-d-muted mt-2 uppercase tracking-wide">{t.label}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className={`${card} p-5 lg:col-span-2`}>
          <h2 className="font-semibold">Notes this week</h2>
          <p className="text-sm text-d-muted">{noteWeek} captured in the last 7 days</p>
          <div className="mt-6 flex h-32 items-end gap-2" role="img" aria-label={`Notes per day: ${days.map((d) => `${d.label} ${d.count}`).join(", ")}`}>
            {days.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-violet-500 to-fuchsia-400"
                    style={{ height: `${Math.max(d.count ? 12 : 3, (d.count / peak) * 100)}%`, opacity: d.count ? 1 : 0.25 }}
                    title={`${d.count} on ${d.label}`}
                  />
                </div>
                <span className="text-[10px] text-d-muted">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={`${card} lg:col-span-3`}>
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="font-semibold">Latest notes</h2>
            <Link href="/notes" className="text-sm text-d-accent hover:underline">Open Carrie →</Link>
          </div>
          <ul className="mt-3 divide-y divide-d-line">
            {recentNotes.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-d-muted">No notes yet. They will show up here.</li>
            )}
            {recentNotes.map((n) => (
              <li key={n.id}>
                <Link href="/notes" className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-d-text/5">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{n.title || n.body.slice(0, 60) || "(untitled)"}</span>
                    <span className="text-xs text-d-muted">{n.labels.map((l) => `#${l.name}`).join(" ")}</span>
                  </span>
                  <span className="shrink-0 text-xs text-d-muted">{timeAgo(n.updatedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={card}>
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="font-semibold">Recently updated articles</h2>
          <Link href="/admin/articles" className="text-sm text-d-accent hover:underline">All articles →</Link>
        </div>
        <ul className="mt-3 divide-y divide-d-line">
          {recent.length === 0 && <li className="px-5 py-8 text-center text-sm text-d-muted">No articles yet.</li>}
          {recent.map((a) => (
            <li key={a.id}>
              <Link href={`/admin/articles/${a.id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-d-text/5">
                <span className="truncate text-sm font-medium">{a.title}</span>
                <span className="flex shrink-0 items-center gap-3 text-xs text-d-muted">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      a.status === "PUBLISHED"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : a.status === "SCHEDULED"
                          ? "bg-sky-500/15 text-sky-400"
                          : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {a.status.toLowerCase()}
                  </span>
                  {timeAgo(a.updatedAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
