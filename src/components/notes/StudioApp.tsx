"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TiptapLink from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useMemo, useState, useTransition } from "react";
import { saveManuscriptAsArticle, patchNote, deleteNoteForever, saveNote } from "@/app/(dub)/notes/actions";
import { escapeHtml, hostOf, type NoteDTO } from "@/lib/notes";
import { download } from "./report";

type Mode = "article" | "paper";
const STORE = "dubeune-studio-v1";

const para = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");

function noteHtml(n: NoteDTO, num: number) {
  const body =
    n.kind === "LIST"
      ? `<ul>${n.items.map((i) => `<li>${escapeHtml(i.text)}</li>`).join("")}</ul>`
      : para(n.body);
  return `<h3>${escapeHtml(n.title || "Note")}</h3>${body}<p><sup>[${num}]</sup></p>`;
}

function bibliography(cited: NoteDTO[]) {
  if (!cited.length) return "";
  const items = cited
    .map((n) => {
      const label = escapeHtml(n.sourceName || (n.sourceUrl ? hostOf(n.sourceUrl) : "Research note"));
      const link = n.sourceUrl
        ? ` <a href="${escapeHtml(n.sourceUrl)}">${escapeHtml(n.sourceUrl)}</a>`
        : "";
      return `<li>${label}${n.title ? `, “${escapeHtml(n.title)}”` : ""}.${link}</li>`;
    })
    .join("");
  return `<h2>References</h2><ol>${items}</ol>`;
}

const btn =
  "rounded-lg border border-d-line bg-d-panel2 px-3 py-1.5 text-sm font-medium hover:bg-d-panel disabled:opacity-40";

export function StudioApp({ notes, initialPicked }: { notes: NoteDTO[]; initialPicked: string[] }) {
  const router = useRouter();
  const [allNotes, setAllNotes] = useState(notes);
  const byId = useMemo(() => new Map(allNotes.map((n) => [n.id, n])), [allNotes]);
  const [picked, setPicked] = useState<string[]>(initialPicked.filter((id) => byId.has(id)));
  const [cited, setCited] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<Mode>("article");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const [ready, setReady] = useState(false);

  // Note editor modal state
  const [editingNote, setEditingNote] = useState<NoteDTO | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: false }),
      TiptapLink.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({ placeholder: "Start writing, or insert notes from the research tray…" }),
    ],
    content: "",
    editorProps: { attributes: { class: "manuscript min-h-[55vh] focus:outline-none" } },
    onUpdate: ({ editor: e }) => persist({ html: e.getHTML() }),
  });

  // Local persistence so a refresh never loses the manuscript.
  function persist(patch: Record<string, unknown>) {
    try {
      const prev = JSON.parse(localStorage.getItem(STORE) ?? "{}");
      localStorage.setItem(STORE, JSON.stringify({ ...prev, ...patch }));
    } catch {
      /* storage unavailable */
    }
  }

  useEffect(() => {
    if (!editor || ready) return;
    /* One-time restore of the locally saved manuscript after hydration (browser-only data). */
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}");
      if (typeof saved.title === "string") setTitle(saved.title);
      if (saved.mode === "paper" || saved.mode === "article") setMode(saved.mode);
      if (Array.isArray(saved.cited)) setCited(saved.cited.filter((id: unknown) => typeof id === "string" && byId.has(id as string)));
      if (typeof saved.html === "string" && saved.html) editor.commands.setContent(saved.html);
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [editor, ready, byId]);

  const citedNotes = cited.map((id) => byId.get(id)).filter((n): n is NoteDTO => Boolean(n));

  /** Cite a note (returns its reference number), adding it to the bibliography if new. */
  const cite = (id: string, current: string[]) => {
    const i = current.indexOf(id);
    return i >= 0 ? { num: i + 1, list: current } : { num: current.length + 1, list: [...current, id] };
  };

  const append = (html: string) => editor?.chain().focus("end").insertContent(html).run();

  const openNoteEditor = (note?: NoteDTO) => {
    if (note) {
      setEditingNote(note);
      setEditTitle(note.title);
      setEditBody(note.body);
    } else {
      setEditingNote(null);
      setEditTitle("");
      setEditBody("");
    }
  };

  const saveNoteHandler = async () => {
    if (!editTitle.trim() && !editBody.trim()) return;
    setSavingNote(true);
    try {
      if (editingNote) {
        const updated = await patchNote(editingNote.id, { title: editTitle, body: editBody });
        setAllNotes((all) => all.map((n) => (n.id === editingNote.id ? updated : n)));
      } else {
        const created = await saveNote({
          title: editTitle,
          body: editBody,
          kind: "TEXT",
          items: [],
          color: "default",
          labels: [],
          sourceUrl: "",
          sourceName: "",
        });
        setAllNotes((all) => [created, ...all]);
      }
      setEditingNote(null);
      setEditTitle("");
      setEditBody("");
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSavingNote(false);
    }
  };

  const insertNotes = (ids: string[]) => {
    let list = cited;
    let html = "";
    for (const id of ids) {
      const n = byId.get(id);
      if (!n) continue;
      const c = cite(id, list);
      list = c.list;
      html += noteHtml(n, c.num);
    }
    if (!html) return;
    append(html);
    setCited(list);
    persist({ cited: list });
  };

  const outline = () => {
    const chosen = picked.map((id) => byId.get(id)).filter((n): n is NoteDTO => Boolean(n));
    if (!chosen.length) return setMsg("Tick some notes in the tray first.");
    let list = cited;
    const groups = new Map<string, string[]>();
    for (const n of chosen) {
      const c = cite(n.id, list);
      list = c.list;
      const key = n.labels[0] ?? "Other notes";
      groups.set(key, [...(groups.get(key) ?? []), `<li>${escapeHtml(n.title || n.body.slice(0, 60))} <sup>[${c.num}]</sup></li>`]);
    }
    const sections = [...groups.entries()]
      .map(([k, li]) => `<h2>${escapeHtml(k.replace(/^./, (c) => c.toUpperCase()))}</h2><ul>${li.join("")}</ul><p></p>`)
      .join("");
    const html =
      mode === "paper"
        ? `<h2>Abstract</h2><p></p><h2>Introduction</h2><p></p><h2>Background</h2><p></p>${sections}<h2>Discussion</h2><p></p><h2>Conclusion</h2><p></p>`
        : `<h2>Introduction</h2><p></p>${sections}<h2>Key takeaways</h2><p></p>`;
    append(html);
    setCited(list);
    persist({ cited: list });
    setMsg("Outline added. Fill in each section, and use Insert on any note to pull in its full text.");
  };

  const draft = () => {
    if (!picked.length) return setMsg("Tick some notes in the tray first.");
    insertNotes(picked);
    setMsg(`Added ${picked.length} note(s) to the manuscript.`);
  };

  const fullHtml = () => (editor?.getHTML() ?? "") + bibliography(citedNotes);
  const filename = () => (title.trim().replace(/[^\w-]+/g, "-").toLowerCase() || "manuscript");

  const saveDraft = () =>
    start(async () => {
      const res = await saveManuscriptAsArticle({ title, html: fullHtml(), noteIds: cited });
      if ("error" in res) setMsg(res.error);
      else router.push(`/admin/articles/${res.id}`);
    });

  const shown = notes.filter((n) => {
    const needle = q.trim().toLowerCase();
    return (
      !needle ||
      `${n.title} ${n.body} ${n.items.map((i) => i.text).join(" ")} ${n.labels.join(" ")}`.toLowerCase().includes(needle)
    );
  });

  const wordCount = (editor?.getText().trim().split(/\s+/).filter(Boolean).length ?? 0) | 0;

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-4 py-6 md:px-6 lg:grid-cols-[22rem_1fr]">
      <aside className="no-print flex flex-col rounded-2xl border border-d-line bg-d-panel lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]">
        <div className="space-y-2 border-b border-d-line p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Research tray</h2>
            <div className="flex gap-1">
              <button
                onClick={() => openNoteEditor()}
                className="rounded px-2 py-0.5 text-xs text-d-accent hover:bg-d-accent/15 font-medium"
                title="Create new note"
              >
                + New
              </button>
              <Link href="/notes" className="text-xs text-d-muted hover:text-d-text">
                ← Carrie
              </Link>
            </div>
          </div>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter notes…"
            aria-label="Filter notes in tray"
            className="w-full rounded-md border border-d-line bg-d-panel2 px-3 py-1.5 text-sm placeholder:text-d-muted"
          />
          <div className="flex gap-2 text-xs text-d-muted">
            <button type="button" className="hover:text-d-text" onClick={() => setPicked(shown.map((n) => n.id))}>
              Tick all shown
            </button>
            <button type="button" className="hover:text-d-text" onClick={() => setPicked([])}>
              Clear ({picked.length})
            </button>
          </div>
        </div>
        <ul className="min-h-40 flex-1 space-y-2 overflow-y-auto p-3">
          {shown.length === 0 && <li className="py-8 text-center text-sm text-d-muted">No notes yet. Add some in Carrie.</li>}
          {shown.map((n) => {
            const num = cited.indexOf(n.id) + 1;
            return (
              <li key={n.id} className={`nc-${n.color} rounded-xl border border-d-line p-3 text-sm`}>
                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={picked.includes(n.id)}
                    onChange={() => setPicked((p) => (p.includes(n.id) ? p.filter((x) => x !== n.id) : [...p, n.id]))}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{n.title || "(untitled)"}</span>
                    <span className="line-clamp-2 block text-xs text-d-muted">
                      {n.kind === "LIST" ? n.items.map((i) => i.text).join(", ") : n.body}
                    </span>
                  </span>
                </label>
                <div className="mt-2 flex items-center gap-1.5 text-xs flex-wrap">
                  <button
                    type="button"
                    className="rounded bg-d-accent/20 px-2 py-0.5 font-medium text-d-accent hover:bg-d-accent/30"
                    onClick={() => insertNotes([n.id])}
                    title="Insert into manuscript"
                  >
                    Insert
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm("Delete this note?")) return;
                      try {
                        await deleteNoteForever([n.id]);
                        setAllNotes((all) => all.filter((note) => note.id !== n.id));
                      } catch (err) {
                        console.error("Delete failed:", err);
                      }
                    }}
                    className="rounded bg-red-500/15 px-2 py-0.5 text-red-400 hover:bg-red-500/25 font-medium"
                    title="Delete note forever"
                  >
                    🗑
                  </button>
                  <button
                    type="button"
                    onClick={() => openNoteEditor(n)}
                    className="rounded bg-d-panel2 px-2 py-0.5 text-d-muted hover:text-d-text hover:bg-d-panel"
                    title="Edit note"
                  >
                    ✎
                  </button>
                  {num > 0 && <span className="text-d-muted text-[10px]" title="Times cited">[{num}]</span>}
                  {n.sourceUrl && <span className="truncate text-d-accent text-[10px]">🔗</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="min-w-0 space-y-4">
        <div className="no-print flex flex-wrap items-center gap-2">
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as Mode);
              persist({ mode: e.target.value });
            }}
            aria-label="Format"
            className="rounded-lg border border-d-line bg-d-panel px-3 py-1.5 text-sm"
          >
            <option value="article">Article</option>
            <option value="paper">Research paper</option>
          </select>
          <button type="button" className={btn} onClick={outline}>
            Generate outline
          </button>
          <button type="button" className={btn} onClick={draft}>
            Draft from ticked notes
          </button>
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => download(`${filename()}.html`, `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title)}</title><h1>${escapeHtml(title)}</h1>${fullHtml()}`, "text/html")}>
              Download .html
            </button>
            <button type="button" className={btn} onClick={() => window.print()}>
              Print / PDF
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={saveDraft}
              className="rounded-lg bg-d-accent px-4 py-1.5 text-sm font-semibold text-d-accent-fg disabled:opacity-40"
            >
              {pending ? "Saving…" : "Save as article draft"}
            </button>
          </div>
        </div>
        {msg && (
          <p role="status" className="no-print rounded-lg bg-d-panel2 px-4 py-2 text-sm text-d-muted">
            {msg}
          </p>
        )}

        <div className="rounded-2xl border border-d-line bg-d-panel">
          <div className="no-print flex flex-wrap gap-1 border-b border-d-line p-2 text-sm">
            {[
              ["B", "Bold", () => editor?.chain().focus().toggleBold().run()],
              ["I", "Italic", () => editor?.chain().focus().toggleItalic().run()],
              ["H2", "Heading", () => editor?.chain().focus().toggleHeading({ level: 2 }).run()],
              ["H3", "Subheading", () => editor?.chain().focus().toggleHeading({ level: 3 }).run()],
              ["• List", "Bullet list", () => editor?.chain().focus().toggleBulletList().run()],
              ["1. List", "Numbered list", () => editor?.chain().focus().toggleOrderedList().run()],
              ["❝", "Quote", () => editor?.chain().focus().toggleBlockquote().run()],
              ["↶", "Undo", () => editor?.chain().focus().undo().run()],
              ["↷", "Redo", () => editor?.chain().focus().redo().run()],
            ].map(([label, aria, fn]) => (
              <button
                key={label as string}
                type="button"
                aria-label={aria as string}
                title={aria as string}
                onClick={fn as () => void}
                className="rounded px-2.5 py-1 text-d-muted hover:bg-d-panel2 hover:text-d-text"
              >
                {label as string}
              </button>
            ))}
            <span className="ml-auto self-center pr-2 text-xs text-d-muted">{wordCount} words · saved locally</span>
          </div>
          <div className="p-5 md:p-8">
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                persist({ title: e.target.value });
              }}
              placeholder="Title"
              aria-label="Manuscript title"
              className="mb-5 w-full bg-transparent text-3xl font-black tracking-tight placeholder:text-d-muted focus:outline-none"
            />
            <EditorContent editor={editor} />
          </div>
        </div>

        <div className="rounded-2xl border border-d-line bg-d-panel p-5">
          <h2 className="text-sm font-semibold">Bibliography (auto-compiled)</h2>
          {citedNotes.length === 0 ? (
            <p className="mt-2 text-sm text-d-muted">Insert a note and its source is cited here automatically.</p>
          ) : (
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
              {citedNotes.map((n) => (
                <li key={n.id}>
                  {n.sourceName || (n.sourceUrl ? hostOf(n.sourceUrl) : "Research note")}
                  {n.title ? `, “${n.title}”` : ""}.{" "}
                  {n.sourceUrl && (
                    <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="break-all text-d-accent underline">
                      {n.sourceUrl}
                    </a>
                  )}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-3 text-xs text-d-muted">The references are appended automatically when you download or save the draft.</p>
        </div>
      </section>

      {editingNote !== undefined && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-d-line bg-d-panel p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingNote ? "Edit note" : "Create new note"}</h2>
              <button
                onClick={() => setEditingNote(undefined)}
                className="text-d-muted hover:text-d-text"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-d-text mb-1">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Note title (optional)"
                  className="w-full rounded-lg border border-d-line bg-d-panel2 px-3 py-2 text-d-text placeholder-d-muted focus:border-d-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-d-text mb-1">Content</label>
                <textarea
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  placeholder="Note content"
                  rows={8}
                  className="w-full rounded-lg border border-d-line bg-d-panel2 px-3 py-2 text-d-text placeholder-d-muted focus:border-d-accent focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-d-line">
                <button
                  onClick={() => setEditingNote(undefined)}
                  className="rounded-lg border border-d-line bg-d-panel px-4 py-2 font-medium text-d-text hover:bg-d-panel2 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={saveNoteHandler}
                  disabled={savingNote}
                  className="rounded-lg bg-d-accent px-4 py-2 font-medium text-d-accent-fg hover:opacity-90 disabled:opacity-50 transition"
                >
                  {savingNote ? "Saving…" : "Save note"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
