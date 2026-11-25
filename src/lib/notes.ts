import type { Prisma } from "@prisma/client";

export const NOTE_COLORS = ["default", "red", "orange", "yellow", "green", "teal", "blue", "violet", "pink"] as const;
export type NoteColor = (typeof NOTE_COLORS)[number];

export type ChecklistItem = { id: string; text: string; done: boolean };

/** Plain, serialisable shape sent to client components. */
export type NoteDTO = {
  id: string;
  kind: "TEXT" | "LIST";
  title: string;
  body: string;
  items: ChecklistItem[];
  color: NoteColor;
  pinned: boolean;
  archived: boolean;
  trashed: boolean;
  sourceUrl: string;
  sourceName: string;
  linkId: string | null;
  labels: string[];
  createdAt: string;
  updatedAt: string;
};

export const noteInclude = { labels: { select: { name: true } } } satisfies Prisma.NoteInclude;
type NoteRow = Prisma.NoteGetPayload<{ include: typeof noteInclude }>;

export function parseItems(raw: unknown): ChecklistItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const { id, text, done } = r as Record<string, unknown>;
    return typeof id === "string" && typeof text === "string" ? [{ id, text, done: done === true }] : [];
  });
}

export function toDTO(n: NoteRow): NoteDTO {
  return {
    id: n.id,
    kind: n.kind,
    title: n.title,
    body: n.body,
    items: parseItems(n.items),
    color: (NOTE_COLORS as readonly string[]).includes(n.color) ? (n.color as NoteColor) : "default",
    pinned: n.pinned,
    archived: n.archived,
    trashed: n.trashedAt !== null,
    sourceUrl: n.sourceUrl ?? "",
    sourceName: n.sourceName ?? "",
    linkId: n.linkId,
    labels: n.labels.map((l) => l.name).sort((a, b) => a.localeCompare(b)),
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
  };
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
