import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const driver = () => (process.env.STORAGE_DRIVER ?? "local").toLowerCase();
const uploadDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "./uploads");

/** Saves a file and returns the public URL to reference it by. */
export async function saveFile(data: Buffer, filename: string, mimeType: string) {
  if (driver() === "gcs") {
    const bucketName = process.env.GCS_BUCKET;
    if (!bucketName) throw new Error("GCS_BUCKET is not set");
    const { Storage } = await import("@google-cloud/storage");
    const bucket = new Storage().bucket(bucketName);
    await bucket.file(filename).save(data, {
      contentType: mimeType,
      resumable: false,
      metadata: { cacheControl: "public, max-age=31536000, immutable" },
    });
    return `https://storage.googleapis.com/${bucketName}/${filename}`;
  }

  await mkdir(uploadDir(), { recursive: true });
  await writeFile(path.join(uploadDir(), filename), data);
  return `/uploads/${filename}`;
}

/** Local driver only: read a stored file (used by /uploads/[name]). */
export async function readLocalFile(filename: string) {
  return readFile(path.join(uploadDir(), filename));
}
