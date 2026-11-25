"use client";

import { useMemo, useState } from "react";
import { escapeHtml, type NoteDTO } from "@/lib/notes";
import { buildReport, download, noteBody, reportCsv, reportMarkdown } from "./report";

function Bars({ rows, max = 8 }: { rows: [string, number][]; max?: number }) {
  const top = rows.slice(0, max);
  const peak = Math.max(1, ...top.map(([, n]) => n));
  if (!top.length) return <p className="text-sm text-d-muted">Nothing yet.</p>;
  return (
    <ul className="space-y-1.5">
      {top.map(([label, n]) => (
        <li key={label} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-2 text-sm">
          <span className="truncate" title={label}>
            {label}
          </span>
          <span className="h-2 rounded-full bg-d-panel2">
            <span className="block h-2 rounded-full bg-d-accent" style={{ width: `${(n / peak) * 100}%` }} />
          </span>
          <span className="text-right text-d-muted">{n}</span>
        </li>
      ))}
    </ul>
  );
}

function printReport(notes: NoteDTO[], md: string) {
  const w = window.open("", "_blank");
  if (!w) return;
  const body = notes
    .map(
      (n) =>
        `<h3>${escapeHtml(n.title || "(untitled)")}</h3><p><em>${escapeHtml(n.labels.join(", "))}</em></p><pre>${escapeHtml(noteBody(n))}</pre>${
          n.sourceUrl ? `<p>Source: ${escapeHtml(n.sourceUrl)}</p>` : ""
        }`,
    )
    .join("");
  w.document.write(
    `<!doctype html><title>Carrie report</title><style>body{font:14px/1.5 system-ui;max-width:760px;margin:2rem auto;padding:0 1rem}pre{white-space:pre-wrap;font:inherit}h3{margin-bottom:0}</style><h1>Carrie notes report</h1><pre>${escapeHtml(md.split("## Notes")[0])}</pre><h2>Notes</h2>${body}`,
  );
  w.document.close();
  w.focus();
  w.print();
}

export function ReportDialog({ notes, onClose }: { notes: NoteDTO[]; onClose: () => void }) {
  const [tag, setTag] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [copied, setCopied] = useState(false);

  const allTags = useMemo(() => [...new Set(notes.flatMap((n) => n.labels))].sort(), [notes]);
  const scoped = useMemo(
    () =>
      notes.filter(
        (n) =>
          (!tag || n.labels.includes(tag)) &&
          (!from || n.createdAt.slice(0, 10) >= from) &&
          (!to || n.createdAt.slice(0, 10) <= to),
      ),
    [notes, tag, from, to],
  );
  const r = useMemo(() => buildReport(scoped), [scoped]);
  const stamp = new Date().toISOString().slice(0, 10);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportMarkdown(r));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: user can use the download buttons */
    }
  };

  const btn = "rounded-lg border border-d-line bg-d-panel2 px-3 py-1.5 text-sm font-medium hover:bg-d-panel";
  const input = "rounded-md border border-d-line bg-d-panel2 px-2.5 py-1.5 text-sm";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Notes report"
    >
      <div className="my-8 w-full max-w-3xl rounded-2xl border border-d-line bg-d-panel p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Notes report</h2>
            <p className="text-sm text-d-muted">Tag distribution, sources and activity for the notes you choose.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close report" className="text-2xl leading-none text-d-muted hover:text-d-text">
            ×
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <select value={tag} onChange={(e) => setTag(e.target.value)} className={input} aria-label="Filter by tag">
            <option value="">All tags</option>
            {allTags.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-xs text-d-muted">
            From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={input} />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-d-muted">
            To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={input} />
          </label>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Notes", r.total],
            ["Checklists", r.checklists],
            ["Items done", `${r.itemsDone}/${r.itemsTotal}`],
            ["With source", r.withSource],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-d-line bg-d-panel2 p-3">
              <dd className="text-2xl font-black">{v}</dd>
              <dt className="text-xs text-d-muted">{k}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section>
            <h3 className="mb-2 text-sm font-semibold">Tag distribution</h3>
            <Bars rows={r.tags} />
          </section>
          <section>
            <h3 className="mb-2 text-sm font-semibold">Top sources</h3>
            <Bars rows={r.sources} />
          </section>
          <section className="sm:col-span-2">
            <h3 className="mb-2 text-sm font-semibold">Notes created per week</h3>
            <Bars rows={r.weeks} max={12} />
          </section>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-d-line pt-4">
          <button type="button" className={btn} disabled={!r.total} onClick={() => download(`keep-report-${stamp}.md`, reportMarkdown(r), "text/markdown")}>
            Markdown (.md)
          </button>
          <button type="button" className={btn} disabled={!r.total} onClick={() => download(`keep-report-${stamp}.csv`, reportCsv(r), "text/csv")}>
            CSV (.csv)
          </button>
          <button type="button" className={btn} disabled={!r.total} onClick={copy}>
            {copied ? "Copied ✓" : "Copy to clipboard"}
          </button>
          <button type="button" className={btn} disabled={!r.total} onClick={() => printReport(scoped, reportMarkdown(r))}>
            Print / PDF
          </button>
        </div>
      </div>
    </div>
  );
}
