import { NotesApp } from "@/components/notes/NotesApp";
import { db } from "@/lib/db";
import { noteInclude, toDTO, type NoteDTO } from "@/lib/notes";
import { requireUser } from "@/lib/permissions";

export const metadata = { title: "Carrie notebook" };

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; edit?: string; new?: string }>;
}) {
  const user = await requireUser();
  const { from, edit, new: isNew } = await searchParams;
  const notes = await db.note.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    take: 1000,
    include: noteInclude,
  });

  let editingNote: NoteDTO | null = null;
  if (edit) {
    const note = await db.note.findUnique({
      where: { id: edit, userId: user.id },
      include: noteInclude,
    });
    if (note) editingNote = toDTO(note);
  }

  return <NotesApp initialNotes={notes.map(toDTO)} clipId={from} editId={edit} editNote={editingNote} isNew={!!isNew} />;
}
