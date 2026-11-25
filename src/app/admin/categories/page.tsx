import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { deleteCategory, saveCategory } from "../actions";

export const metadata = { title: "Categories" };

const input =
  "rounded border border-line bg-d-panel2 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none";

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireUser(["ADMIN", "EDITOR"]);
  const { error } = await searchParams;
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="text-2xl font-bold">Categories</h1>
      {error && <p role="alert" className="rounded bg-red-950 px-4 py-2 text-sm text-red-300">{error}</p>}

      <form action={saveCategory} className="grid gap-3 rounded-lg border border-line bg-surface p-4 md:grid-cols-[1fr_2fr_auto_auto]">
        <input name="name" placeholder="Name (e.g. Politics)" required className={input} />
        <input name="description" placeholder="Description (optional)" className={input} />
        <input name="color" type="color" defaultValue="#e50914" aria-label="Badge color" className="h-10 w-14 rounded border border-line bg-d-panel2" />
        <button className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white">Add</button>
      </form>

      <div className="divide-y divide-line rounded-lg border border-line bg-surface">
        {categories.length === 0 && <p className="p-6 text-zinc-500">No categories yet.</p>}
        {categories.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            <form action={saveCategory} className="flex flex-1 flex-wrap items-center gap-3">
              <input type="hidden" name="id" value={c.id} />
              <input name="name" defaultValue={c.name} required className={`${input} w-40`} />
              <input name="description" defaultValue={c.description ?? ""} className={`${input} min-w-40 flex-1`} />
              <input name="color" type="color" defaultValue={c.color} aria-label="Badge color" className="h-10 w-14 rounded border border-line bg-d-panel2" />
              <button className="text-sm text-zinc-300 hover:text-d-text">Save</button>
            </form>
            <span className="text-xs text-zinc-500">{c._count.articles} articles</span>
            <form action={deleteCategory}>
              <input type="hidden" name="id" value={c.id} />
              <button className="text-sm text-red-400 hover:text-red-300">Delete</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
