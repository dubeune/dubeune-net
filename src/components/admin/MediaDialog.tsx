"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; url: string; alt: string | null };

/** Modal to pick an existing image or upload a new one. */
export function MediaDialog({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: { url: string; alt: string | null }) => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch("/api/media")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => !cancelled && setItems(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  async function upload(file: File) {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Upload failed");
      onSelect({ url: json.url, alt: json.alt ?? null });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-d-bg/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose an image"
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line p-4">
          <h2 className="font-semibold">Choose an image</h2>
          <div className="flex items-center gap-3">
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              className="rounded bg-accent px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Uploading…" : "Upload new"}
            </button>
            <button type="button" onClick={onClose} className="text-zinc-400 hover:text-d-text">
              Close
            </button>
          </div>
        </div>
        {error && <p className="px-4 pt-3 text-sm text-red-400">{error}</p>}
        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 md:grid-cols-4">
          {items.length === 0 && <p className="col-span-full text-zinc-500">No images uploaded yet.</p>}
          {items.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onSelect({ url: m.url, alt: m.alt });
                onClose();
              }}
              className="aspect-square overflow-hidden rounded border border-line hover:border-accent"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt ?? ""} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
