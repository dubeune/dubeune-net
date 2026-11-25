import { db } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { Uploader } from "@/components/admin/Uploader";
import { deleteMedia } from "../actions";

export const metadata = { title: "Media" };

export default async function MediaPage() {
  const user = await requireUser();
  const items = await db.media.findMany({ orderBy: { uploadedAt: "desc" }, take: 200 });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Media library</h1>
        <Uploader />
      </div>
      {items.length === 0 && <p className="text-zinc-500">No images uploaded yet.</p>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {items.map((m) => (
          <div key={m.id} className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="aspect-square bg-d-panel2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt ?? ""} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-1 p-2 text-xs text-zinc-500">
              <p>{(m.size / 1024).toFixed(0)} KB</p>
              {user.role !== "WRITER" && (
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={m.id} />
                  <button className="text-red-400 hover:text-red-300">Remove</button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
