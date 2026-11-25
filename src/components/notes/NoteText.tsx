import { Fragment } from "react";

/** Inline formatting: **bold**, *italic*, `code`, and bare links. Rendered as React nodes, never raw HTML. */
function inline(text: string, keyBase: string): React.ReactNode[] {
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|https?:\/\/[^\s<]+)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `${keyBase}-${i++}`;
    if (t.startsWith("**")) out.push(<strong key={key}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) {
      out.push(
        <code key={key} className="rounded bg-black/20 px-1 font-mono text-[0.9em]">
          {t.slice(1, -1)}
        </code>,
      );
    } else if (t.startsWith("*")) out.push(<em key={key}>{t.slice(1, -1)}</em>);
    else {
      const url = t.replace(/[.,;:!?)]+$/, "");
      out.push(
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-d-accent underline"
          onClick={(e) => e.stopPropagation()}
        >
          {url}
        </a>,
      );
      if (url.length < t.length) out.push(t.slice(url.length));
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function NoteText({ text, clamp }: { text: string; clamp?: number }) {
  const lines = text.split("\n");
  const shown = clamp ? lines.slice(0, clamp) : lines;
  return (
    <div className="space-y-1 break-words text-sm leading-relaxed">
      {shown.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />;
        const h = /^(#{1,3})\s+(.*)/.exec(line);
        if (h) {
          return (
            <p key={i} className="font-semibold">
              {inline(h[2], `h${i}`)}
            </p>
          );
        }
        const b = /^\s*[-*]\s+(.*)/.exec(line);
        if (b) {
          return (
            <p key={i} className="flex gap-2">
              <span aria-hidden="true">•</span>
              <span>{inline(b[1], `b${i}`)}</span>
            </p>
          );
        }
        return <Fragment key={i}><p>{inline(line, `p${i}`)}</p></Fragment>;
      })}
      {clamp && lines.length > clamp && <p className="text-d-muted">…</p>}
    </div>
  );
}
