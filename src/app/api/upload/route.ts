import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { saveFile } from "@/lib/storage";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  const ext = EXT[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF or AVIF images" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be under 10 MB" }, { status: 400 });
  }

  const filename = `${randomUUID()}.${ext}`;
  const url = await saveFile(Buffer.from(await file.arrayBuffer()), filename, file.type);
  const alt = String(form.get("alt") ?? "") || null;
  const media = await db.media.create({
    data: { filename, url, mimeType: file.type, size: file.size, alt },
  });
  return NextResponse.json({ id: media.id, url: media.url, alt: media.alt });
}
