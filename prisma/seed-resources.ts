import { PrismaClient } from "@prisma/client";
import { SOURCES } from "./resources-data";

/** Idempotent: creates missing sources/links, never overwrites edits made in the dashboard. */
export async function seedResources(db: PrismaClient) {
  let created = 0;
  for (const [position, s] of SOURCES.entries()) {
    const existing = await db.resourceSource.findUnique({ where: { slug: s.slug } });
    if (existing) continue;
    await db.resourceSource.create({
      data: {
        name: s.name,
        slug: s.slug,
        tagline: s.tagline,
        description: s.description,
        logoUrl: s.logoUrl,
        logoIsArt: s.logoIsArt,
        accent: s.accent,
        topics: JSON.stringify(s.topics),
        position,
        links: {
          create: s.links.map((l, i) => ({ ...l, position: i })),
        },
      },
    });
    created++;
  }
  console.log(`Resource library: ${created} new source(s), ${SOURCES.length - created} already present.`);
}

// Run directly: `npx tsx --env-file=.env prisma/seed-resources.ts`
if (process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed-resources.ts")) {
  const db = new PrismaClient();
  seedResources(db)
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => db.$disconnect());
}
