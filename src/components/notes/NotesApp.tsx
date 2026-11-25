"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  clipFromLink,
  deleteLabel,
  deleteNoteForever,
  emptyTrash,
  patchNote,
  saveNote,
} from "@/app/(dub)/notes/actions";
import { hostOf, type NoteDTO } from "@/lib/notes";
import { emptyDraft, NoteEditor, type Draft } from "./NoteEditor";
import { NoteText } from "./NoteText";
import { ReportDialog } from "./ReportDialog";

type View = "notes" | "archive" | "trash";

function NoteCard({
  n,
  selected,
  selecting,
  onOpen,
  onToggleSelect,
  onChange,
  onError,
}: {
  n: NoteDTO;
  selected: boolean;
  selecting: boolean;
  onOpen: () => void;
  onToggleSelect: () => void;
  onChange: (n: NoteDTO) => void;
  onError: (m: string) => void;
}) {
  const run = async (p: Parameters<typeof patchNote>[1]) => {
    try {
      onChange(await patchNote(n.id, p));
    } catch (e) {
      onError(e instanceof Error ? e.message : "Something went wrong.");
    }
  };
  const doneCount = n.items.filter((i) => i.done).length;

  return (
    <article
      className={`nc-${n.color} group relative break-inside-avoid rounded-2xl border transition duration-200 ${
        selected
          ? "border-d-accent bg-d-panel/80 ring-2 ring-d-accent/50 shadow-lg"
          : "border-d-line bg-d-panel hover:border-d-accent/30 hover:shadow-md"
      } ${n.trashed ? "opacity-60" : ""} overflow-hidden`}
    >
      <div className="relative p-5">
        {n.pinned && <span className="absolute right-4 top-4 text-lg" title="Pinned">📌</span>}

        <button
          type="button"
          onClick={selecting ? onToggleSelect : onOpen}
          className="block w-full text-left mb-3"
          aria-label={`${selecting ? "Select" : "Open"} note ${n.title || "untitled"}`}
        >
          {n.title && <h3 className="text-base font-bold leading-tight text-d-text">{n.title}</h3>}
          {n.kind === "TEXT" && n.body && <NoteText text={n.body} clamp={6} />}
        </button>

        {n.kind === "LIST" && n.items.length > 0 && (
          <>
            <ul className="space-y-2 text-sm mb-3">
              {n.items.slice(0, 8).map((i) => (
                <li key={i.id} className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={i.done}
                    disabled={n.trashed}
                    onChange={() => run({ items: n.items.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)) })}
                    aria-label={i.text}
                    className="mt-0.5 flex-shrink-0 rounded"
                  />
                  <span className={`break-words flex-1 ${i.done ? "line-through text-d-muted opacity-70" : "text-d-text"}`}>{i.text}</span>
                </li>
              ))}
              {n.items.length > 8 && <li className="text-xs text-d-muted px-1">+{n.items.length - 8} more items</li>}
            </ul>
            <div className="mb-3 h-1 w-full bg-d-panel2 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-d-accent to-d-accent/60" style={{ width: `${(doneCount / n.items.length) * 100}%` }} />
            </div>
            <p className="text-xs text-d-muted font-medium">{doneCount}/{n.items.length} completed</p>
          </>
        )}

        {n.sourceUrl && (
          <a
            href={n.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block truncate rounded-lg bg-d-panel2/50 px-3 py-2 text-xs text-d-accent hover:bg-d-panel2 hover:underline transition border border-transparent hover:border-d-accent/20"
          >
            🔗 {n.sourceName || hostOf(n.sourceUrl)}
          </a>
        )}

        {n.labels.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {n.labels.map((l) => (
              <span key={l} className="inline-block rounded-full bg-d-accent/15 px-2.5 py-1 text-xs font-medium text-d-accent border border-d-accent/20">
                #{l}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-d-line/50 bg-gradient-to-r from-d-panel/50 to-d-panel/30 p-3 opacity-100 transition duration-200 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
        <div className="flex flex-wrap gap-1.5">
          {n.trashed ? (
            <>
              <button
                type="button"
                onClick={() => run({ trashed: false })}
                className="flex-1 rounded-lg bg-d-accent/20 px-2.5 py-1.5 text-xs font-semibold text-d-accent hover:bg-d-accent/30 transition"
              >
                Restore
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm("Delete this note forever?")) return;
                  await deleteNoteForever([n.id]);
                  onChange({ ...n, id: `gone:${n.id}` });
                }}
                className="flex-1 rounded-lg bg-red-500/20 px-2.5 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/30 transition"
              >
                Delete forever
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => run({ pinned: !n.pinned })}
                aria-pressed={n.pinned}
                title={n.pinned ? "Unpin" : "Pin to top"}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-d-muted hover:text-d-text hover:bg-d-panel2 transition"
              >
                {n.pinned ? "📌 Pinned" : "📌"}
              </button>
              <button
                type="button"
                onClick={() => run({ archived: !n.archived })}
                title={n.archived ? "Unarchive" : "Archive"}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-d-muted hover:text-d-text hover:bg-d-panel2 transition"
              >
                {n.archived ? "🗄 Archived" : "🗄"}
              </button>
              <button
                type="button"
                onClick={onToggleSelect}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "bg-d-accent/20 text-d-accent"
                    : "text-d-muted hover:text-d-text hover:bg-d-panel2"
                }`}
              >
                {selected ? "✓ Selected" : "☐"}
              </button>
              <button
                type="button"
                onClick={() => run({ trashed: true })}
                title="Move to trash"
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-d-muted hover:text-red-400 hover:bg-red-500/10 transition"
              >
                🗑
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function NotesApp({
  initialNotes,
  clipId,
  editId,
  editNote,
  isNew,
}: {
  initialNotes: NoteDTO[];
  clipId?: string;
  editId?: string;
  editNote?: NoteDTO | null;
  isNew?: boolean;
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [view, setView] = useState<View>("notes");
  const [label, setLabel] = useState("");
  const [q, setQ] = useState("");
  const [composing, setComposing] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<NoteDTO | null>(editNote || null);
  const [selected, setSelected] = useState<string[]>([]);
  const [report, setReport] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  // "Clip to Carrie" from the directory opens the composer pre-filled.
  useEffect(() => {
    if (!clipId) return;
    clipFromLink(clipId).then((c) => {
      if (c) setComposing({ ...emptyDraft(), ...c });
    });
    window.history.replaceState(null, "", "/notes");
  }, [clipId]);

  // Open composer for new note or editor for editing
  useEffect(() => {
    if (isNew) {
      setComposing(emptyDraft());
      window.history.replaceState(null, "", "/notes");
    }
  }, [isNew]);

  const apply = useCallback((n: NoteDTO) => {
    setNotes((all) => {
      if (n.id.startsWith("gone:")) return all.filter((x) => x.id !== n.id.slice(5));
      return all.some((x) => x.id === n.id) ? all.map((x) => (x.id === n.id ? n : x)) : [n, ...all];
    });
  }, []);

  const allLabels = useMemo(
    () => [...new Set(notes.filter((n) => !n.trashed).flatMap((n) => n.labels))].sort(),
    [notes],
  );

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return notes
      .filter((n) => (view === "trash" ? n.trashed : !n.trashed && n.archived === (view === "archive")))
      .filter((n) => !label || n.labels.includes(label))
      .filter(
        (n) =>
          !needle ||
          `${n.title} ${n.body} ${n.items.map((i) => i.text).join(" ")} ${n.labels.join(" ")} ${n.sourceName} ${n.sourceUrl}`
            .toLowerCase()
            .includes(needle),
      )
      .sort((a, b) => +b.pinned - +a.pinned || b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, view, label, q]);

  const pinned = view === "notes" ? visible.filter((n) => n.pinned) : [];
  const others = view === "notes" ? visible.filter((n) => !n.pinned) : visible;

  const save = (d: Draft, close: () => void) => {
    setError("");
    start(async () => {
      try {
        apply(await saveNote(d));
        close();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save the note.");
      }
    });
  };

  const toggleSelect = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const tab = (v: View, text: string) => (
    <button
      type="button"
      onClick={() => {
        setView(v);
        setLabel("");
        setSelected([]);
      }}
      className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
        view === v && !label ? "bg-d-panel2 font-semibold" : "text-d-muted hover:text-d-text"
      }`}
    >
      {text}
    </button>
  );

  const grid = (list: NoteDTO[]) => (
    <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
      {list.map((n) => (
        <NoteCard
          key={n.id}
          n={n}
          selected={selected.includes(n.id)}
          selecting={selected.length > 0}
          onOpen={() => !n.trashed && setEditing(n)}
          onToggleSelect={() => toggleSelect(n.id)}
          onChange={apply}
          onError={setError}
        />
      ))}
    </div>
  );

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[15rem_1fr] md:px-6">
      <aside className="no-print space-y-4 md:sticky md:top-20 md:self-start">
        <div className="space-y-1.5 rounded-2xl border border-d-line bg-d-panel/40 p-3">
          <p className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-d-muted">Views</p>
          {tab("notes", "📝 Notes")}
          {tab("archive", "🗄 Archive")}
          {tab("trash", "🗑 Trash")}
        </div>

        {allLabels.length > 0 && (
          <div className="space-y-1.5 rounded-2xl border border-d-line bg-d-panel/40 p-3">
            <p className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-d-muted">Tags</p>
            {allLabels.map((l) => (
              <div key={l} className="group flex items-center rounded-lg hover:bg-d-panel2/50 transition">
                <button
                  type="button"
                  onClick={() => {
                    setLabel(label === l ? "" : l);
                    setView("notes");
                  }}
                  className={`flex-1 truncate rounded-lg px-2.5 py-2 text-left text-sm font-medium transition ${
                    label === l
                      ? "bg-d-accent/15 text-d-accent"
                      : "text-d-muted hover:text-d-text"
                  }`}
                >
                  #{l}
                </button>
                <button
                  type="button"
                  aria-label={`Delete tag ${l}`}
                  title="Delete tag"
                  className="px-2 py-1.5 text-d-muted opacity-0 hover:text-red-400 group-hover:opacity-100 focus:opacity-100 transition"
                  onClick={async () => {
                    if (!confirm(`Delete the tag "${l}"? Notes keep their content.`)) return;
                    await deleteLabel(l);
                    setNotes((all) => all.map((n) => ({ ...n, labels: n.labels.filter((x) => x !== l) })));
                    if (label === l) setLabel("");
                  }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => setReport(true)}
            className="w-full rounded-xl border border-d-accent/30 bg-gradient-to-br from-d-accent/10 to-d-accent/5 px-4 py-2.5 text-sm font-semibold text-d-accent hover:border-d-accent/50 hover:from-d-accent/15 hover:to-d-accent/10 transition"
          >
            📊 Generate report
          </button>
          <Link
            href="/notes/studio"
            className="block rounded-xl border border-d-line bg-gradient-to-br from-d-panel to-d-panel/60 px-4 py-2.5 text-sm font-semibold text-d-text hover:border-d-accent/50 hover:from-d-panel hover:to-d-panel/50 transition"
          >
            ✍ Paper &amp; Article Studio
          </Link>
        </div>
      </aside>

      <section className="min-w-0 space-y-6">
        <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search notes, tags, sources…"
            aria-label="Search notes"
            className="w-full rounded-lg border border-d-line bg-d-panel px-4 py-2 text-sm placeholder:text-d-muted sm:max-w-md"
          />
          {view === "trash" && visible.length > 0 && (
            <button
              type="button"
              onClick={async () => {
                if (!confirm("Permanently delete everything in the trash?")) return;
                await emptyTrash();
                setNotes((all) => all.filter((n) => !n.trashed));
              }}
              className="rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-400"
            >
              Empty trash
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/15 px-4 py-2 text-sm text-red-400">
            {error}
          </p>
        )}

        {selected.length > 0 && (
          <div className="sticky top-16 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-d-accent bg-d-panel px-4 py-2.5 shadow-lg">
            <span className="text-sm font-semibold">{selected.length} selected</span>
            <Link
              href={`/notes/studio?ids=${selected.join(",")}`}
              className="rounded-lg bg-d-accent px-3 py-1.5 text-sm font-semibold text-d-accent-fg"
            >
              Write with these notes →
            </Link>
            <button type="button" className="text-sm text-d-muted hover:text-d-text" onClick={() => setSelected([])}>
              Clear
            </button>
          </div>
        )}

        {view === "notes" && !label && (
          <div className="mx-auto max-w-xl">
            {composing ? (
              <NoteEditor
                initial={composing}
                allLabels={allLabels}
                saving={pending}
                error={error}
                autoFocus
                onSave={(d) => save(d, () => setComposing(null))}
                onCancel={() => setComposing(null)}
              />
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setComposing(emptyDraft())}
                  className="w-full rounded-2xl border border-d-line bg-gradient-to-br from-d-panel to-d-panel/60 px-5 py-4 text-left font-medium text-d-muted hover:border-d-accent/50 hover:text-d-text transition group"
                >
                  <span className="group-hover:text-d-accent">✍ Take a note…</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComposing(emptyDraft("LIST"))}
                  className="w-full rounded-2xl border border-d-line bg-gradient-to-br from-d-panel to-d-panel/60 px-5 py-4 text-left font-medium text-d-muted hover:border-d-accent/50 hover:text-d-text transition group"
                  aria-label="New checklist"
                  title="New checklist"
                >
                  <span className="group-hover:text-d-accent">☑ Create a checklist…</span>
                </button>
              </div>
            )}
          </div>
        )}

        {visible.length === 0 ? (
          <p className="py-16 text-center text-d-muted">
            {q || label
              ? "No notes match."
              : view === "notes"
                ? "Notes you add appear here. Clip a resource from the directory to start."
                : view === "archive"
                  ? "Archived notes appear here."
                  : "Trash is empty."}
          </p>
        ) : (
          <>
            {pinned.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-d-muted">Pinned</p>
                {grid(pinned)}
              </div>
            )}
            <div>
              {pinned.length > 0 && others.length > 0 && (
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-d-muted">Others</p>
              )}
              {grid(others)}
            </div>
          </>
        )}
      </section>

      {editing && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Edit note"
        >
          <div className="my-10 w-full max-w-xl">
            <NoteEditor
              initial={{ ...editing, linkId: editing.linkId }}
              allLabels={allLabels}
              saving={pending}
              error={error}
              autoFocus
              onSave={(d) => save({ ...d, id: editing.id }, () => setEditing(null))}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}

      {report && <ReportDialog notes={notes.filter((n) => !n.trashed)} onClose={() => setReport(false)} />}
    </div>
  );
}
