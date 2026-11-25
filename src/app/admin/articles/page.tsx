import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { deleteArticle } from "../actions";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Articles" };

const STATUS_STYLE: Record<string, string> = {
  PUBLISHED: "bg-emerald-950 text-emerald-300",
  DRAFT: "bg-zinc-800 text-zinc-300",
  SCHEDULED: "bg-amber-950 text-amber-300",
};

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const user = await requireUser();
  const { status, q } = await searchParams;
  const articles = await db.article.findMany({
    where: {
      ...(user.role === "WRITER" ? { authorId: user.id } : {}),
      ...(status === "PUBLISHED" || status === "DRAFT" || status === "SCHEDULED" ? { status } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { category: true, author: { select: { name: true } } },
  });

  const tabs = [
    ["", "All"],
    ["PUBLISHED", "Published"],
    ["DRAFT", "Drafts"],
    ["SCHEDULED", "Scheduled"],
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Articles</h1>
        <Link href="/admin/articles/new" className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white">
          New article
        </Link>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 text-sm">
          {tabs.map(([value, label]) => (
            <Link
              key={label}
              href={value ? `/admin/articles?status=${value}` : "/admin/articles"}
              className={`rounded-full px-3 py-1 ${(status ?? "") === value ? "bg-d-accent text-d-accent-fg" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"}`}
            >
              {label}
            </Link>
          ))}
        </div>
        <form className="text-sm">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search titles"
            className="rounded border border-line bg-d-panel2 px-3 py-1.5 focus:outline-none"
          />
        </form>
      </div>

      <div className="divide-y divide-line rounded-lg border border-line bg-surface">
        {articles.length === 0 && <p className="p-6 text-zinc-500">No articles found.</p>}
        {articles.map((a) => (
          <div key={a.id} className="flex items-center gap-4 px-4 py-3">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/articles/${a.id}`} className="block truncate font-medium hover:underline">
                {a.title}
              </Link>
              <p className="text-xs text-zinc-500">
                {a.author.name}
                {a.category ? ` · ${a.category.name}` : ""} · {formatDate(a.publishedAt ?? a.updatedAt)}
              </p>
            </div>
            <span className={`rounded px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[a.status]}`}>
              {a.status.toLowerCase()}
            </span>
            <Link href={`/article/${a.slug}?preview=1`} target="_blank" className="text-sm text-zinc-400 hover:text-d-text">
              Preview
            </Link>
            {(user.role !== "WRITER" || (a.authorId === user.id && a.status === "DRAFT")) && (
              <form action={deleteArticle}>
                <input type="hidden" name="id" value={a.id} />
                <button className="text-sm text-red-400 hover:text-red-300">Delete</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
