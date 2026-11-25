"use client";

import { useRef, useState } from "react";
import { NOTE_COLORS, type ChecklistItem, type NoteColor, type NoteDTO } from "@/lib/notes";

export type Draft = Pick<
  NoteDTO,
  "kind" | "title" | "body" | "items" | "color" | "labels" | "sourceUrl" | "sourceName"
> & { id?: string; linkId?: string | null };

export const emptyDraft = (kind: "TEXT" | "LIST" = "TEXT"): Draft => ({
  kind,
  title: "",
  body: "",
  items: [],
  color: "default",
  labels: [],
  sourceUrl: "",
  sourceName: "",
  linkId: null,
});

const uid = () => Math.random().toString(36).slice(2, 10);

const field =
  "w-full bg-transparent text-d-text placeholder:text-d-muted focus:outline-none";

export function NoteEditor({
  initial,
  allLabels,
  saving,
  error,
  onSave,
  onCancel,
  autoFocus,
}: {
  initial: Draft;
  allLabels: string[];
  saving: boolean;
  error?: string;
  onSave: (d: Draft) => void;
  onCancel: () => void;
  autoFocus?: boolean;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [labelInput, setLabelInput] = useState("");
  const [showSource, setShowSource] = useState(Boolean(initial.sourceUrl));
  const itemRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  const addLabel = (raw: string) => {
    const name = raw.trim().toLowerCase().replace(/,+$/, "");
    if (name && !d.labels.includes(name)) set("labels", [...d.labels, name]);
    setLabelInput("");
  };

  const setItem = (id: string, patch: Partial<ChecklistItem>) =>
    set("items", d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const addItem = (after?: string) => {
    const item = { id: uid(), text: "", done: false };
    const at = after ? d.items.findIndex((i) => i.id === after) + 1 : d.items.length;
    set("items", [...d.items.slice(0, at), item, ...d.items.slice(at)]);
    setTimeout(() => itemRefs.current[item.id]?.focus(), 0);
  };

  const toggleKind = () => {
    if (d.kind === "TEXT") {
      const lines = d.body.split("\n").map((t) => t.replace(/^\s*[-*]\s+/, "").trim()).filter(Boolean);
      setD((p) => ({ ...p, kind: "LIST", body: "", items: lines.map((text) => ({ id: uid(), text, done: false })) }));
    } else {
      setD((p) => ({ ...p, kind: "TEXT", items: [], body: p.items.map((i) => `- ${i.text}`).join("\n") }));
    }
  };

  const empty =
    !d.title.trim() && !d.body.trim() && !d.items.some((i) => i.text.trim()) && !d.sourceUrl.trim();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (labelInput.trim()) addLabel(labelInput);
        onSave({
          ...d,
          labels: labelInput.trim() ? [...new Set([...d.labels, labelInput.trim().toLowerCase()])] : d.labels,
          items: d.items.filter((i) => i.text.trim()),
        });
      }}
      className={`nc-${d.color} rounded-2xl border border-d-line p-4 shadow-lg`}
    >
      <input
        value={d.title}
        onChange={(e) => set("title", e.target.value)}
        placeholder="Title"
        aria-label="Note title"
        autoFocus={autoFocus}
        maxLength={200}
        className={`${field} mb-2 text-base font-semibold`}
      />
      {d.kind === "TEXT" ? (
        <textarea
          value={d.body}
          onChange={(e) => set("body", e.target.value)}
          placeholder="Take a note… (supports **bold**, *italic*, `code`, - bullets, # headings)"
          aria-label="Note body"
          rows={Math.min(14, Math.max(4, d.body.split("\n").length + 1))}
          className={`${field} resize-none text-sm leading-relaxed`}
        />
      ) : (
        <ul className="space-y-1" aria-label="Checklist">
          {d.items.map((i) => (
            <li key={i.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={i.done}
                onChange={(e) => setItem(i.id, { done: e.target.checked })}
                aria-label="Done"
              />
              <input
                ref={(el) => {
                  itemRefs.current[i.id] = el;
                }}
                value={i.text}
                onChange={(e) => setItem(i.id, { text: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(i.id);
                  } else if (e.key === "Backspace" && !i.text) {
                    e.preventDefault();
                    set("items", d.items.filter((x) => x.id !== i.id));
                  }
                }}
                placeholder="List item"
                className={`${field} text-sm ${i.done ? "line-through opacity-60" : ""}`}
              />
              <button
                type="button"
                aria-label="Remove item"
                onClick={() => set("items", d.items.filter((x) => x.id !== i.id))}
                className="text-d-muted hover:text-d-text"
              >
                ×
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => addItem()} className="text-sm text-d-muted hover:text-d-text">
              + List item
            </button>
          </li>
        </ul>
      )}

      {showSource && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input
            value={d.sourceName}
            onChange={(e) => set("sourceName", e.target.value)}
            placeholder="Source name (author, site…)"
            aria-label="Source name"
            className="rounded-md border border-d-line bg-transparent px-2.5 py-1.5 text-xs placeholder:text-d-muted"
          />
          <input
            value={d.sourceUrl}
            onChange={(e) => set("sourceUrl", e.target.value)}
            placeholder="https://source-url"
            aria-label="Source URL"
            inputMode="url"
            className="rounded-md border border-d-line bg-transparent px-2.5 py-1.5 text-xs placeholder:text-d-muted"
          />
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {d.labels.map((l) => (
          <span key={l} className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 text-xs">
            {l}
            <button
              type="button"
              aria-label={`Remove tag ${l}`}
              onClick={() => set("labels", d.labels.filter((x) => x !== l))}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={labelInput}
          onChange={(e) => setLabelInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addLabel(labelInput);
            }
          }}
          list="label-suggestions"
          placeholder="Add tag…"
          aria-label="Add tag"
          className="w-24 bg-transparent text-xs placeholder:text-d-muted focus:outline-none"
        />
        <datalist id="label-suggestions">
          {allLabels.filter((l) => !d.labels.includes(l)).map((l) => (
            <option key={l} value={l} />
          ))}
        </datalist>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded bg-red-500/15 px-3 py-1.5 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-d-line pt-3">
        <div className="flex gap-1" role="radiogroup" aria-label="Colour">
          {NOTE_COLORS.map((c: NoteColor) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={d.color === c}
              aria-label={c}
              title={c}
              onClick={() => set("color", c)}
              className={`nc-${c} h-5 w-5 rounded-full border ${
                d.color === c ? "border-d-text ring-2 ring-d-accent" : "border-d-line"
              }`}
            />
          ))}
        </div>
        <button type="button" onClick={toggleKind} className="rounded px-2 py-1 text-xs text-d-muted hover:text-d-text">
          {d.kind === "TEXT" ? "☑ Make checklist" : "¶ Make text"}
        </button>
        <button
          type="button"
          onClick={() => setShowSource((s) => !s)}
          className="rounded px-2 py-1 text-xs text-d-muted hover:text-d-text"
        >
          🔗 Source
        </button>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg px-3 py-1.5 text-sm text-d-muted hover:text-d-text">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || empty}
            className="rounded-lg bg-d-accent px-4 py-1.5 text-sm font-semibold text-d-accent-fg disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
}
