import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return Response.json({ error: "Invalid input." }, { status: 400 });
    }

    const { email, password, name } = parsed.data;
    const lowerEmail = email.toLowerCase();

    const existing = await db.user.findUnique({ where: { email: lowerEmail } });
    if (existing) {
      return Response.json({ error: "Email already registered." }, { status: 400 });
    }

    const hash = await bcrypt.hash(password, 10);
    await db.user.create({
      data: {
        email: lowerEmail,
        name,
        passwordHash: hash,
        role: "WRITER",
      },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Registration error:", error);
    return Response.json({ error: "Registration failed." }, { status: 500 });
  }
}
