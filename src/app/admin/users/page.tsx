import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { createUser, deleteUser, updateUserRole } from "../actions";

export const metadata = { title: "Users" };

const input =
  "rounded border border-line bg-d-panel2 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const me = await requireUser(["ADMIN"]);
  const { error } = await searchParams;
  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { articles: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="text-2xl font-bold">Users</h1>
      {error && <p role="alert" className="rounded bg-red-950 px-4 py-2 text-sm text-red-300">{error}</p>}

      <form action={createUser} className="grid gap-3 rounded-lg border border-line bg-surface p-4 md:grid-cols-5">
        <input name="name" placeholder="Full name" required className={input} />
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password (10+ chars)" required minLength={10} className={input} />
        <select name="role" defaultValue="WRITER" className={input}>
          <option value="WRITER">Writer</option>
          <option value="EDITOR">Editor</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white">Add user</button>
      </form>

      <div className="divide-y divide-line rounded-lg border border-line bg-surface">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {u.name} {u.id === me.id && <span className="text-xs text-zinc-500">(you)</span>}
              </p>
              <p className="text-xs text-zinc-500">
                {u.email} · {u._count.articles} articles
              </p>
            </div>
            {u.id !== me.id && (
              <>
                <form action={updateUserRole} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <select name="role" defaultValue={u.role} className={input} aria-label={`Role for ${u.name}`}>
                    <option value="WRITER">Writer</option>
                    <option value="EDITOR">Editor</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <button className="text-sm text-zinc-300 hover:text-d-text">Update</button>
                </form>
                <form action={deleteUser}>
                  <input type="hidden" name="id" value={u.id} />
                  <button className="text-sm text-red-400 hover:text-red-300">Delete</button>
                </form>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
