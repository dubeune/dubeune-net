"use client";

import { useActionState } from "react";
import { saveArticle, type FormState } from "@/app/admin/actions";
import { ImageField } from "./ImageField";
import { RichEditor } from "./RichEditor";

export type ArticleFormValues = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  body: string;
  heroImage: string;
  heroAlt: string;
  posterImage: string;
  categoryId: string;
  tags: string;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED";
  publishedAt: string; // datetime-local value
  breaking: boolean;
};

const input =
  "w-full rounded border border-line bg-d-panel2 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-300">{label}</span>
      {children}
      {hint && <span className="block text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

export function ArticleForm({
  values,
  categories,
  canPublish,
}: {
  values: ArticleFormValues;
  categories: { id: string; name: string }[];
  canPublish: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveArticle, undefined);

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <div className="min-w-0 space-y-5">
        <Field label="Headline">
          <input name="title" defaultValue={values.title} required minLength={3} maxLength={200} className={`${input} text-lg font-bold`} />
        </Field>
        <Field label="Subheadline (optional)">
          <input name="subtitle" defaultValue={values.subtitle} maxLength={300} className={input} />
        </Field>
        <Field label="Summary" hint="Shown on cards and in search results. Keep it under ~160 characters.">
          <textarea name="excerpt" defaultValue={values.excerpt} rows={2} maxLength={500} className={input} />
        </Field>
        <div className="space-y-1.5">
          <span className="text-sm font-medium text-zinc-300">Story</span>
          <RichEditor name="body" initialHtml={values.body} />
        </div>
      </div>

      <aside className="space-y-6">
        <div className="space-y-4 rounded-lg border border-line bg-surface p-4">
          <h2 className="font-semibold">Publish</h2>
          {canPublish ? (
            <>
              <Field label="Status">
                <select name="status" defaultValue={values.status} className={input}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="SCHEDULED">Scheduled</option>
                </select>
              </Field>
              <Field label="Publish date" hint="Leave blank to publish now. Pick a future date to schedule.">
                <input type="datetime-local" name="publishedAt" defaultValue={values.publishedAt} className={input} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="breaking" defaultChecked={values.breaking} />
                Show in the breaking-news bar
              </label>
            </>
          ) : (
            <>
              <input type="hidden" name="status" value="DRAFT" />
              <p className="text-sm text-zinc-400">
                Writers save drafts. An editor will review and publish your story.
              </p>
            </>
          )}
          {state?.error && (
            <p role="alert" className="rounded bg-red-950 px-3 py-2 text-sm text-red-300">
              {state.error}
            </p>
          )}
          <button
            disabled={pending}
            className="w-full rounded bg-accent py-2.5 font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save"}
          </button>
        </div>

        <div className="space-y-4 rounded-lg border border-line bg-surface p-4">
          <h2 className="font-semibold">Details</h2>
          <Field label="Category">
            <select name="categoryId" defaultValue={values.categoryId} className={input}>
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tags" hint="Comma separated">
            <input name="tags" defaultValue={values.tags} className={input} />
          </Field>
          <Field label="URL slug" hint="Auto-generated from the headline if blank">
            <input name="slug" defaultValue={values.slug} className={input} />
          </Field>
        </div>

        <div className="space-y-5 rounded-lg border border-line bg-surface p-4">
          <h2 className="font-semibold">Images</h2>
          <ImageField name="heroImage" label="Main image" hint="Wide image for the article and grid cards." defaultValue={values.heroImage} />
          <Field label="Image caption / alt text">
            <input name="heroAlt" defaultValue={values.heroAlt} maxLength={300} className={input} />
          </Field>
          <ImageField
            name="posterImage"
            label="Poster image (optional)"
            hint="Tall 2:3 image for the Netflix-style rows. Falls back to the main image."
            defaultValue={values.posterImage}
            aspect="aspect-[2/3]"
          />
        </div>
      </aside>
    </form>
  );
}
