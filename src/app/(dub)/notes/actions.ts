"use server";

import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NOTE_COLORS, noteInclude, toDTO, type NoteDTO } from "@/lib/notes";
import { safeUrl } from "@/lib/resources";
import { sanitizeHtml, toSlug } from "@/lib/utils";

async function me() {
  const session = await auth();
  if (!session?.user) throw new Error("Please sign in again.");
  return session.user;
}

const itemSchema = z.object({
  id: z.string().min(1).max(40),
  text: z.string().max(500),
  done: z.boolean(),
});

const saveSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(["TEXT", "LIST"]),
  title: z.string().trim().max(200),
  body: z.string().max(100_000),
  items: z.array(itemSchema).max(200),
  color: z.enum(NOTE_COLORS),
  labels: z.array(z.string().trim().min(1).max(40)).max(20),
  sourceUrl: z.string().trim().max(1000),
  sourceName: z.string().trim().max(200),
  linkId: z.string().nullable().optional(),
});

export type SaveNoteInput = z.input<typeof saveSchema>;

export async function saveNote(input: SaveNoteInput): Promise<NoteDTO> {
  const user = await me();
  const d = saveSchema.parse(input);
  const sourceUrl = d.sourceUrl ? safeUrl(d.sourceUrl) : null;
  if (d.sourceUrl && !sourceUrl) throw new Error("Source must be a valid http(s) link.");
  const labels = [...new Set(d.labels.map((l) => l.toLowerCase()))];

  const data = {
    kind: d.kind,
    title: d.title,
    body: d.body,
    items: d.kind === "LIST" ? d.items : [],
    color: d.color,
    sourceUrl,
    sourceName: d.sourceName || null,
    linkId: d.linkId ?? null,
    labels: {
      set: [],
      connectOrCreate: labels.map((name) => ({
        where: { userId_name: { userId: user.id, name } },
        create: { userId: user.id, name },
      })),
    },
  };

  if (d.id) {
    const owned = await db.note.findFirst({ where: { id: d.id, userId: user.id }, select: { id: true } });
    if (!owned) throw new Error("Note not found.");
    return toDTO(await db.note.update({ where: { id: d.id }, data, include: noteInclude }));
  }
  return toDTO(
    await db.note.create({
      data: { ...data, labels: { connectOrCreate: data.labels.connectOrCreate }, userId: user.id },
      include: noteInclude,
    }),
  );
}

const patchSchema = z.object({
  pinned: z.boolean().optional(),
  archived: z.boolean().optional(),
  trashed: z.boolean().optional(),
  color: z.enum(NOTE_COLORS).optional(),
  items: z.array(itemSchema).max(200).optional(),
});

export async function patchNote(id: string, patch: z.input<typeof patchSchema>): Promise<NoteDTO> {
  const user = await me();
  const p = patchSchema.parse(patch);
  const owned = await db.note.findFirst({ where: { id, userId: user.id }, select: { id: true } });
  if (!owned) throw new Error("Note not found.");
  return toDTO(
    await db.note.update({
      where: { id },
      data: {
        pinned: p.pinned,
        archived: p.archived,
        color: p.color,
        items: p.items,
        trashedAt: p.trashed === undefined ? undefined : p.trashed ? new Date() : null,
        // Pinning and archiving are mutually exclusive, as in Keep.
        ...(p.pinned ? { archived: false } : {}),
        ...(p.archived ? { pinned: false } : {}),
      },
      include: noteInclude,
    }),
  );
}

export async function deleteNoteForever(ids: string[]): Promise<void> {
  const user = await me();
  await db.note.deleteMany({ where: { id: { in: ids.slice(0, 500) }, userId: user.id, trashedAt: { not: null } } });
}

export async function emptyTrash(): Promise<void> {
  const user = await me();
  await db.note.deleteMany({ where: { userId: user.id, trashedAt: { not: null } } });
}

export async function deleteLabel(name: string): Promise<void> {
  const user = await me();
  await db.label.deleteMany({ where: { userId: user.id, name } });
}

/** A resource link, turned into note starter content (for "Clip to Carrie"). */
export async function clipFromLink(linkId: string) {
  await me();
  const l = await db.resourceLink.findUnique({ where: { id: linkId }, include: { source: true } });
  if (!l) return null;
  const topics = typeof l.source.topics === "string" ? JSON.parse(l.source.topics) : l.source.topics;
  return {
    title: l.label,
    body: l.description ?? "",
    sourceUrl: l.url,
    sourceName: l.source.name,
    linkId: l.id,
    labels: (Array.isArray(topics) ? topics : []).map((t) => t.toLowerCase()),
  };
}

/* ----------------------------- Studio ----------------------------- */

const draftSchema = z.object({
  title: z.string().trim().min(3, "Give the draft a title of at least 3 characters.").max(200),
  html: z.string().max(500_000),
  noteIds: z.array(z.string()).max(200),
});

/** Saves the manuscript as a DRAFT article and records which notes it came from. */
export async function saveManuscriptAsArticle(
  input: z.input<typeof draftSchema>,
): Promise<{ id: string } | { error: string }> {
  const user = await me();
  const parsed = draftSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const base = toSlug(d.title) || "draft";
  let slug = base;
  for (let i = 2; await db.article.findUnique({ where: { slug }, select: { id: true } }); i++) {
    slug = `${base}-${i}`;
  }
  const owned = await db.note.findMany({
    where: { id: { in: d.noteIds }, userId: user.id },
    select: { id: true },
  });

  const article = await db.article.create({
    data: {
      title: d.title,
      slug,
      body: sanitizeHtml(d.html),
      status: "DRAFT",
      authorId: user.id,
      notes: { create: owned.map((n) => ({ noteId: n.id })) },
    },
  });
  return { id: article.id };
}

