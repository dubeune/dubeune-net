import { hostOf, type NoteDTO } from "@/lib/notes";

export type Report = {
  generated: string;
  total: number;
  checklists: number;
  itemsDone: number;
  itemsTotal: number;
  withSource: number;
  tags: [string, number][];
  sources: [string, number][];
  colors: [string, number][];
  weeks: [string, number][];
  notes: NoteDTO[];
};

function tally(values: string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function weekStart(iso: string) {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function buildReport(notes: NoteDTO[]): Report {
  const lists = notes.filter((n) => n.kind === "LIST");
  const items = lists.flatMap((n) => n.items);
  return {
    generated: new Date().toISOString(),
    total: notes.length,
    checklists: lists.length,
    itemsDone: items.filter((i) => i.done).length,
    itemsTotal: items.length,
    withSource: notes.filter((n) => n.sourceUrl).length,
    tags: tally(notes.flatMap((n) => (n.labels.length ? n.labels : ["(untagged)"]))),
    sources: tally(notes.filter((n) => n.sourceUrl).map((n) => n.sourceName || hostOf(n.sourceUrl))),
    colors: tally(notes.map((n) => n.color)),
    weeks: tally(notes.map((n) => weekStart(n.createdAt))).sort((a, b) => a[0].localeCompare(b[0])),
    notes,
  };
}

/** Plain-text body of a note (checklists become task lists). */
export function noteBody(n: NoteDTO) {
  return n.kind === "LIST" ? n.items.map((i) => `- [${i.done ? "x" : " "}] ${i.text}`).join("\n") : n.body;
}

export function reportMarkdown(r: Report) {
  const lines = [
    "# Carrie notes report",
    "",
    `Generated ${new Date(r.generated).toLocaleString()}`,
    "",
    "## Summary",
    `- Notes: ${r.total} (${r.checklists} checklists)`,
    `- Checklist items done: ${r.itemsDone}/${r.itemsTotal}`,
    `- Notes with a source: ${r.withSource}`,
    "",
    "## Tags",
    ...r.tags.map(([t, n]) => `- ${t}: ${n}`),
    "",
    "## Sources",
    ...(r.sources.length ? r.sources.map(([t, n]) => `- ${t}: ${n}`) : ["- none"]),
    "",
    "## Notes",
  ];
  for (const n of r.notes) {
    lines.push("", `### ${n.title || "(untitled)"}`);
    if (n.labels.length) lines.push(`Tags: ${n.labels.join(", ")}`);
    lines.push(`Created ${new Date(n.createdAt).toLocaleDateString()}`, "");
    lines.push(noteBody(n));
    if (n.sourceUrl) lines.push("", `Source: [${n.sourceName || hostOf(n.sourceUrl)}](${n.sourceUrl})`);
  }
  return lines.join("\n") + "\n";
}

/** CSV with formula-injection protection (cells starting with = + - @ are prefixed). */
export function reportCsv(r: Report) {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [
    ["Title", "Type", "Tags", "Color", "Pinned", "Archived", "Source name", "Source URL", "Created", "Updated", "Content"],
    ...r.notes.map((n) => [
      n.title,
      n.kind,
      n.labels.join("; "),
      n.color,
      String(n.pinned),
      String(n.archived),
      n.sourceName,
      n.sourceUrl,
      n.createdAt,
      n.updatedAt,
      noteBody(n),
    ]),
  ];
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
