import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await db.media.findMany({
    orderBy: { uploadedAt: "desc" },
    take: 60,
    select: { id: true, url: true, alt: true },
  });
  return NextResponse.json(items);
}
