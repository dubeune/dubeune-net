import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { ManualPicker } from "@/components/admin/ManualPicker";
import { addSection, deleteSection, moveSection, saveSection } from "../actions";

export const metadata = { title: "Homepage layout" };

const input =
  "w-full rounded border border-line bg-d-panel2 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none";

const KIND_HELP = {
  HERO: "One big lead story with a list of headlines beside it.",
  GRID: "Magazine grid of landscape cards.",
  ROW: "Netflix-style scrolling row of poster cards.",
} as const;

export default async function HomepageBuilder({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireUser(["ADMIN", "EDITOR"]);
  const { error, saved } = await searchParams;

  const [sections, categories, articles] = await Promise.all([
    db.homeSection.findMany({
      orderBy: { position: "asc" },
      include: { items: { orderBy: { position: "asc" } } },
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.article.findMany({
      where: { status: { in: ["PUBLISHED", "SCHEDULED"] } },
      orderBy: { publishedAt: "desc" },
      take: 150,
      select: { id: true, title: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Homepage layout</h1>
          <p className="text-sm text-zinc-400">
            Build the front page from top to bottom. Changes appear on the site immediately.
          </p>
        </div>
        <form action={addSection}>
          <button className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white">Add section</button>
        </form>
      </div>

      {error && <p role="alert" className="rounded bg-red-950 px-4 py-2 text-sm text-red-300">{error}</p>}
      {saved && <p role="status" className="rounded bg-emerald-950 px-4 py-2 text-sm text-emerald-300">Saved.</p>}

      {sections.length === 0 && (
        <p className="rounded-lg border border-line bg-surface p-6 text-zinc-400">
          No custom layout yet, so the site shows an automatic one (top stories, latest, then a row per
          category). Add a section to take control.
        </p>
      )}

      {sections.map((s, i) => (
        <div key={s.id} className="rounded-lg border border-line bg-surface p-4">
          <form action={saveSection} className="space-y-4">
            <input type="hidden" name="id" value={s.id} />
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-zinc-500">
              <span>Section {i + 1}</span>
              <span>{KIND_HELP[s.kind]}</span>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              <label className="space-y-1 md:col-span-2">
                <span className="text-xs text-zinc-400">Title</span>
                <input name="title" defaultValue={s.title} required className={input} />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Style</span>
                <select name="kind" defaultValue={s.kind} className={input}>
                  <option value="HERO">Hero + headlines</option>
                  <option value="GRID">Magazine grid</option>
                  <option value="ROW">Netflix row</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Max articles</span>
                <input name="limit" type="number" min={1} max={30} defaultValue={s.limit} className={input} />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Content from</span>
                <select name="source" defaultValue={s.source} className={input}>
                  <option value="LATEST">Latest articles</option>
                  <option value="CATEGORY">A category</option>
                  <option value="MANUAL">Hand-picked</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Category (if “A category”)</span>
                <select name="categoryId" defaultValue={s.categoryId ?? ""} className={input}>
                  <option value="">—</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-end gap-2 pb-2 text-sm">
                <input type="checkbox" name="visible" defaultChecked={s.visible} />
                Visible on homepage
              </label>
            </div>
            {s.source === "MANUAL" ? (
              <ManualPicker name="articleIds" options={articles} initialIds={s.items.map((it) => it.articleId)} />
            ) : (
              <p className="text-xs text-zinc-500">
                To hand-pick articles, set “Content from” to Hand-picked and save, then choose them here.
              </p>
            )}
            <div className="flex items-center justify-between">
              <button className="rounded bg-d-panel2 px-4 py-1.5 text-sm font-semibold text-d-text">Save section</button>
            </div>
          </form>
          <div className="mt-3 flex gap-4 border-t border-line pt-3 text-sm">
            <form action={moveSection}>
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="dir" value="up" />
              <button disabled={i === 0} className="text-zinc-400 hover:text-d-text disabled:opacity-30">&uarr; Move up</button>
            </form>
            <form action={moveSection}>
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="dir" value="down" />
              <button disabled={i === sections.length - 1} className="text-zinc-400 hover:text-d-text disabled:opacity-30">&darr; Move down</button>
            </form>
            <form action={deleteSection} className="ml-auto">
              <input type="hidden" name="id" value={s.id} />
              <button className="text-red-400 hover:text-red-300">Delete section</button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}
