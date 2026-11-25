import { readLocalFile } from "@/lib/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // Only our own generated filenames are allowed (no path traversal).
  const match = /^[a-z0-9-]{8,64}\.(jpg|png|webp|gif|avif)$/.exec(name);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const data = await readLocalFile(name);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[match[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
