import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedResources } from "./seed-resources";

const db = new PrismaClient();

const CATEGORIES = [
  { name: "World", color: "#e50914" },
  { name: "Politics", color: "#2563eb" },
  { name: "Tech", color: "#7c3aed" },
  { name: "Culture", color: "#db2777" },
  { name: "Sports", color: "#16a34a" },
];

const SAMPLE_TITLES = [
  "City council approves sweeping transit overhaul after marathon session",
  "Inside the race to build the next generation of battery storage",
  "Film festival opens with a surprise premiere and standing ovation",
  "Local team clinches title in dramatic overtime finish",
  "Opinion: what the new housing bill gets right — and wrong",
  "How small studios are reinventing the streaming era",
  "Markets rally as inflation cools for third straight month",
  "A weekend in the mountains: the quiet revival of rural towns",
  "Researchers unveil open model that runs on a laptop",
  "Election officials outline plan for smoother voting this fall",
  "The comeback kid: a veteran forward's improbable season",
  "Museum reopens with a bold new wing and free admission week",
];

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@dubeune.net").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 10) {
    throw new Error("Set SEED_ADMIN_PASSWORD (10+ characters) in .env before seeding.");
  }

  const admin = await db.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Site Admin",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(password, 12),
    },
  });
  console.log(`Admin user ready: ${admin.email}`);

  for (const c of CATEGORIES) {
    const slug = c.name.toLowerCase();
    await db.category.upsert({
      where: { slug },
      update: {},
      create: { ...c, slug },
    });
  }

  await seedResources(db);

  if (process.env.SEED_DEMO === "false" || (await db.article.count()) > 0) return;

  const cats = await db.category.findMany();
  for (let i = 0; i < SAMPLE_TITLES.length; i++) {
    const title = SAMPLE_TITLES[i];
    await db.article.create({
      data: {
        title,
        slug: title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
          .slice(0, 80),
        excerpt: "Sample story — replace or delete it from the dashboard.",
        body: "<p>This is demo content created by the seed script. Edit or delete it in the dashboard.</p><h2>A subheading</h2><p>Add images, links and quotes with the editor toolbar.</p>",
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - i * 3_600_000),
        breaking: i === 0,
        authorId: admin.id,
        categoryId: cats[i % cats.length].id,
      },
    });
  }
  console.log(`Created ${SAMPLE_TITLES.length} demo articles (set SEED_DEMO=false to skip).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
