import { StudioApp } from "@/components/notes/StudioApp";
import { db } from "@/lib/db";
import { noteInclude, toDTO } from "@/lib/notes";
import { requireUser } from "@/lib/permissions";

export const metadata = { title: "Paper & Article Studio" };

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const user = await requireUser();
  const { ids } = await searchParams;
  const notes = await db.note.findMany({
    where: { userId: user.id, trashedAt: null },
    orderBy: { updatedAt: "desc" },
    take: 1000,
    include: noteInclude,
  });
  const initialPicked = (ids ?? "").split(",").filter(Boolean).slice(0, 200);
  return <StudioApp notes={notes.map(toDTO)} initialPicked={initialPicked} />;
}
