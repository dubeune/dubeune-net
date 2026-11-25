"use client";

import { useState } from "react";

type Option = { id: string; title: string };

/** Ordered list of hand-picked articles; writes ids (in order) to a hidden input. */
export function ManualPicker({
  name,
  options,
  initialIds,
}: {
  name: string;
  options: Option[];
  initialIds: string[];
}) {
  const [ids, setIds] = useState(initialIds);
  const byId = new Map(options.map((o) => [o.id, o.title]));
  const available = options.filter((o) => !ids.includes(o.id));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    const next = [...ids];
    [next[i], next[j]] = [next[j], next[i]];
    setIds(next);
  };

  return (
    <div className="space-y-2 rounded border border-line bg-d-panel2 p-3">
      <input type="hidden" name={name} value={ids.join(",")} />
      <p className="text-xs text-zinc-500">Hand-picked articles, shown in this order.</p>
      <ol className="space-y-1">
        {ids.map((id, i) => (
          <li key={id} className="flex items-center gap-2 rounded bg-surface px-2 py-1 text-sm">
            <span className="w-5 text-zinc-500">{i + 1}.</span>
            <span className="flex-1 truncate">{byId.get(id) ?? "(removed article)"}</span>
            <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="px-1 text-zinc-400 hover:text-d-text">&uarr;</button>
            <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="px-1 text-zinc-400 hover:text-d-text">&darr;</button>
            <button type="button" aria-label="Remove" onClick={() => setIds(ids.filter((x) => x !== id))} className="px-1 text-red-400">&times;</button>
          </li>
        ))}
      </ol>
      <select
        value=""
        onChange={(e) => e.target.value && setIds([...ids, e.target.value])}
        className="w-full rounded border border-line bg-d-panel2 px-2 py-1.5 text-sm"
        aria-label="Add an article"
      >
        <option value="">+ Add an article…</option>
        {available.map((o) => (
          <option key={o.id} value={o.id}>
            {o.title}
          </option>
        ))}
      </select>
    </div>
  );
}
