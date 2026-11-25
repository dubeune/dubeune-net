"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { sanitizeHtml, toSlug } from "@/lib/utils";

type Role = "ADMIN" | "EDITOR" | "WRITER";
export type FormState = { error?: string } | undefined;

async function actor(roles?: Role[]) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (roles && !roles.includes(session.user.role)) {
    throw new Error("You do not have permission to do that.");
  }
  return session.user;
}

function refreshSite() {
  revalidatePath("/", "layout");
}

/* ------------------------------ Articles ------------------------------ */

const articleSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  slug: z.string().trim().max(120).optional(),
  subtitle: z.string().trim().max(300).optional(),
  excerpt: z.string().trim().max(500).optional(),
  body: z.string().max(500_000),
  heroImage: z.string().trim().max(500).optional(),
  heroAlt: z.string().trim().max(300).optional(),
  posterImage: z.string().trim().max(500).optional(),
  categoryId: z.string().trim().optional(),
  tags: z.string().trim().max(300).optional(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]),
  publishedAt: z.string().trim().optional(),
});

const blank = (v: string | undefined) => (v ? v : null);

export async function saveArticle(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await actor();
  const parsed = articleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const id = String(formData.get("id") ?? "") || null;
  const breaking = formData.get("breaking") === "on";
  const canPublish = user.role !== "WRITER";

  let existing = null;
  if (id) {
    existing = await db.article.findUnique({ where: { id } });
    if (!existing) return { error: "Article not found." };
    if (user.role === "WRITER" && (existing.authorId !== user.id || existing.status !== "DRAFT")) {
      return { error: "Writers can only edit their own drafts." };
    }
  }

  // Status & publish date. Writers can only save drafts.
  let status = canPublish ? d.status : "DRAFT";
  let publishedAt: Date | null = d.publishedAt ? new Date(d.publishedAt) : null;
  if (publishedAt && Number.isNaN(publishedAt.getTime())) return { error: "Invalid publish date." };
  if (status === "PUBLISHED") {
    publishedAt = existing?.publishedAt && !d.publishedAt ? existing.publishedAt : (publishedAt ?? new Date());
  } else if (status === "SCHEDULED") {
    if (!publishedAt) return { error: "Choose a publish date for a scheduled article." };
    if (publishedAt <= new Date()) status = "PUBLISHED";
  }

  // Unique slug
  const base = toSlug(d.slug || d.title) || "article";
  let slug = base;
  for (let i = 2; ; i++) {
    const clash = await db.article.findUnique({ where: { slug } });
    if (!clash || clash.id === id) break;
    slug = `${base}-${i}`;
  }

  const tagNames = Array.from(
    new Set((d.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean)),
  ).slice(0, 12);

  const data = {
    title: d.title,
    slug,
    subtitle: blank(d.subtitle),
    excerpt: blank(d.excerpt),
    body: sanitizeHtml(d.body),
    heroImage: blank(d.heroImage),
    heroAlt: blank(d.heroAlt),
    posterImage: blank(d.posterImage),
    categoryId: blank(d.categoryId),
    status,
    publishedAt,
    breaking: canPublish && breaking,
  };

  const saved = existing
    ? await db.article.update({ where: { id: existing.id }, data })
    : await db.article.create({ data: { ...data, authorId: user.id } });

  await db.articleTag.deleteMany({ where: { articleId: saved.id } });
  for (const name of tagNames) {
    const tag = await db.tag.upsert({
      where: { slug: toSlug(name) },
      update: {},
      create: { name, slug: toSlug(name) },
    });
    await db.articleTag.create({ data: { articleId: saved.id, tagId: tag.id } });
  }

  refreshSite();
  redirect(`/admin/articles/${saved.id}?saved=1`);
}

export async function deleteArticle(formData: FormData): Promise<void> {
  const user = await actor();
  const id = String(formData.get("id") ?? "");
  const article = await db.article.findUnique({ where: { id } });
  if (!article) return;
  if (user.role === "WRITER" && (article.authorId !== user.id || article.status !== "DRAFT")) {
    throw new Error("Writers can only delete their own drafts.");
  }
  await db.article.delete({ where: { id } });
  refreshSite();
  redirect("/admin/articles");
}

/* ----------------------------- Categories ----------------------------- */

const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color must look like #e50914"),
});

export async function saveCategory(formData: FormData): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/categories?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const id = String(formData.get("id") ?? "") || null;
  const { name, description, color } = parsed.data;
  const slug = toSlug(name);
  try {
    if (id) {
      await db.category.update({ where: { id }, data: { name, slug, description: blank(description), color } });
    } else {
      await db.category.create({ data: { name, slug, description: blank(description), color } });
    }
  } catch {
    redirect("/admin/categories?error=That+category+name+already+exists");
  }
  refreshSite();
  redirect("/admin/categories");
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  await db.category.delete({ where: { id: String(formData.get("id")) } });
  refreshSite();
  redirect("/admin/categories");
}

/* -------------------------------- Media -------------------------------- */

export async function deleteMedia(formData: FormData): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  await db.media.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/media");
}

/* ---------------------- Homepage layout builder ---------------------- */

const sectionSchema = z.object({
  title: z.string().trim().min(2).max(80),
  kind: z.enum(["HERO", "GRID", "ROW"]),
  source: z.enum(["LATEST", "CATEGORY", "MANUAL"]),
  categoryId: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(30),
});

export async function addSection(): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  const last = await db.homeSection.findFirst({ orderBy: { position: "desc" } });
  await db.homeSection.create({
    data: { title: "New section", kind: "ROW", source: "LATEST", position: (last?.position ?? -1) + 1 },
  });
  revalidatePath("/admin/homepage");
}

export async function saveSection(formData: FormData): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  const id = String(formData.get("id"));
  const parsed = sectionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/homepage?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const s = parsed.data;
  await db.homeSection.update({
    where: { id },
    data: {
      title: s.title,
      kind: s.kind,
      source: s.source,
      categoryId: s.source === "CATEGORY" ? blank(s.categoryId) : null,
      limit: s.limit,
      visible: formData.get("visible") === "on",
    },
  });

  if (s.source === "MANUAL") {
    const ids = String(formData.get("articleIds") ?? "").split(",").filter(Boolean);
    await db.homeSectionItem.deleteMany({ where: { sectionId: id } });
    if (ids.length) {
      await db.homeSectionItem.createMany({
        data: ids.map((articleId, position) => ({ sectionId: id, articleId, position })),
        skipDuplicates: true,
      });
    }
  }
  refreshSite();
  redirect("/admin/homepage?saved=1");
}

export async function moveSection(formData: FormData): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  const id = String(formData.get("id"));
  const dir = formData.get("dir") === "up" ? -1 : 1;
  const all = await db.homeSection.findMany({ orderBy: { position: "asc" } });
  const i = all.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await db.$transaction(
    all.map((s, position) => db.homeSection.update({ where: { id: s.id }, data: { position } })),
  );
  refreshSite();
  revalidatePath("/admin/homepage");
}

export async function deleteSection(formData: FormData): Promise<void> {
  await actor(["ADMIN", "EDITOR"]);
  await db.homeSection.delete({ where: { id: String(formData.get("id")) } });
  refreshSite();
  revalidatePath("/admin/homepage");
}

/* -------------------------------- Users -------------------------------- */

const userSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(10, "Password must be at least 10 characters").max(200),
  role: z.enum(["ADMIN", "EDITOR", "WRITER"]),
});

export async function createUser(formData: FormData): Promise<void> {
  await actor(["ADMIN"]);
  const parsed = userSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/users?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const { name, email, password, role } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) {
    redirect("/admin/users?error=A+user+with+that+email+already+exists");
  }
  await db.user.create({
    data: { name, email, role, passwordHash: await bcrypt.hash(password, 12) },
  });
  redirect("/admin/users");
}

export async function updateUserRole(formData: FormData): Promise<void> {
  const me = await actor(["ADMIN"]);
  const id = String(formData.get("id"));
  const role = z.enum(["ADMIN", "EDITOR", "WRITER"]).parse(formData.get("role"));
  if (id === me.id) redirect("/admin/users?error=You+cannot+change+your+own+role");
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
}

export async function deleteUser(formData: FormData): Promise<void> {
  const me = await actor(["ADMIN"]);
  const id = String(formData.get("id"));
  if (id === me.id) redirect("/admin/users?error=You+cannot+delete+yourself");
  const owned = await db.article.count({ where: { authorId: id } });
  if (owned > 0) redirect("/admin/users?error=This+user+still+has+articles.+Delete+or+reassign+them+first");
  await db.user.delete({ where: { id } });
  revalidatePath("/admin/users");
}
