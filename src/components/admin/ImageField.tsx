"use client";

import { useState } from "react";
import { MediaDialog } from "./MediaDialog";

/** Form field that stores an image URL, picked from the media library. */
export function ImageField({
  name,
  label,
  hint,
  defaultValue = "",
  aspect = "aspect-video",
}: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string;
  aspect?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-zinc-300">{label}</p>
      {hint && <p className="text-xs text-zinc-500">{hint}</p>}
      <input type="hidden" name={name} value={value} />
      <div
        className={`${aspect} w-full max-w-xs overflow-hidden rounded border border-dashed border-line bg-d-panel2`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-600">
            No image
          </div>
        )}
      </div>
      <div className="flex gap-3 text-sm">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded border border-line px-3 py-1.5 hover:border-zinc-500"
        >
          {value ? "Change" : "Choose image"}
        </button>
        {value && (
          <button type="button" onClick={() => setValue("")} className="text-zinc-400 hover:text-d-text">
            Remove
          </button>
        )}
      </div>
      <MediaDialog open={open} onClose={() => setOpen(false)} onSelect={(m) => setValue(m.url)} />
    </div>
  );
}
