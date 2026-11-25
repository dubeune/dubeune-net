# Dubeune.net

A news/magazine site with a staff dashboard. Next.js (App Router) + TypeScript + Tailwind, PostgreSQL via Prisma, Auth.js for staff login.

- **Public site:** home page built from sections (hero, magazine grid, Netflix-style poster rows), article pages, categories, tags, search, sitemap.
- **Dashboard (`/admin`):** articles (rich-text editor, drafts, scheduling), media library, categories, homepage layout builder, user management.
- **Roles:** `ADMIN` (everything), `EDITOR` (publish, categories, homepage), `WRITER` (own drafts only).

## Local setup

1. Install Node 22 LTS (`.nvmrc`), then `npm install`.
2. Copy `.env.example` to `.env` and fill it in (a `DATABASE_URL`, an `AUTH_SECRET`, and `SEED_ADMIN_PASSWORD`).
3. Start Postgres — either:
   - **Docker:** `docker compose up -d db` (uses the `DATABASE_URL` in `.env.example`), or
   - a free hosted Postgres (Neon, Supabase): paste its connection string into `DATABASE_URL`.
4. Create the tables and the first admin:
   ```
   npx prisma migrate dev --name init
   npm run db:seed
   ```
5. `npm run dev` → http://localhost:3000 (site) and http://localhost:3000/admin (dashboard).

Useful: `npm run db:studio` (browse the DB), `npm run typecheck`, `npm run lint`.

## Images

`STORAGE_DRIVER=local` stores uploads in `UPLOAD_DIR` and serves them at `/uploads/...` (development).
On Cloud Run the disk is temporary, so production uses `STORAGE_DRIVER=gcs` with a Google Cloud Storage bucket (`GCS_BUCKET`), which must allow public reads.

## Deploying to Google Cloud (Cloud Run)

One-time setup (replace names as you like):

```
gcloud config set project YOUR_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
gcloud artifacts repositories create dubeune --repository-format=docker --location=us-central1
gsutil mb -l us-central1 gs://YOUR_BUCKET
gsutil iam ch allUsers:objectViewer gs://YOUR_BUCKET
```

Database: use any Postgres reachable from Cloud Run (a free hosted Postgres, Postgres on a free-tier `e2-micro` VM, or Cloud SQL). Store `DATABASE_URL` and `AUTH_SECRET` in Secret Manager.

Apply migrations once from your machine against the production database (`DATABASE_URL=... npx prisma migrate deploy`) or with `Dockerfile.migrate` as a Cloud Run Job. Then deploy:

```
gcloud builds submit --config cloudbuild.yaml
gcloud run services update dubeune-net --region us-central1 \
  --set-env-vars STORAGE_DRIVER=gcs,GCS_BUCKET=YOUR_BUCKET,SITE_URL=https://your-domain,AUTH_TRUST_HOST=true \
  --set-secrets DATABASE_URL=DATABASE_URL:latest,AUTH_SECRET=AUTH_SECRET:latest
```

The Cloud Run service account needs `Storage Object Admin` on the bucket.

## Notes

- Scheduled articles go live automatically once their publish time passes (no cron needed).
- Publish times entered in the dashboard use the server's time zone (UTC on Cloud Run).
- Article HTML is sanitized on save; only signed-in staff can write it.
