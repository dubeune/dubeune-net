import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Create account" };
export const dynamic = "force-dynamic";

async function register(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (password !== confirmPassword) {
    return redirect("/register?error=mismatch");
  }

  if (password.length < 6) {
    return redirect("/register?error=short");
  }

  try {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) return redirect("/register?error=exists");

    const hash = await bcrypt.hash(password, 10);
    await db.user.create({
      data: {
        email,
        name,
        passwordHash: hash,
        role: "WRITER",
      },
    });
    return redirect("/login?registered=1");
  } catch (e) {
    return redirect("/register?error=1");
  }
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if ((await auth())?.user) redirect("/admin");
  const { error } = await searchParams;

  const errorMessages: Record<string, string> = {
    "1": "Something went wrong. Please try again.",
    mismatch: "Passwords do not match.",
    short: "Password must be at least 6 characters.",
    exists: "Email already registered.",
  };

  return (
    <div className="dub dub-glow flex flex-1 items-center justify-center px-4 py-20">
      <form action={register} className="w-full max-w-sm space-y-5 rounded-2xl border border-d-line bg-d-panel p-8 backdrop-blur-sm">
        <div>
          <Link href="/" className="text-2xl font-black">
            Dubeune<span className="text-d-accent">.net</span>
          </Link>
          <p className="mt-1 text-sm text-d-muted">Create your account</p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/15 px-4 py-2 text-sm text-red-400">
            {errorMessages[error] || "An error occurred."}
          </p>
        )}

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-d-text">Full name</span>
          <input
            name="name"
            type="text"
            required
            placeholder="Your name"
            className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-d-text">Email</span>
          <input
            name="email"
            type="email"
            required
            placeholder="your@email.com"
            autoComplete="email"
            className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-d-text">Password</span>
          <input
            name="password"
            type="password"
            required
            placeholder="At least 6 characters"
            autoComplete="new-password"
            className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-d-text">Confirm password</span>
          <input
            name="confirmPassword"
            type="password"
            required
            placeholder="Repeat password"
            autoComplete="new-password"
            className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
          />
        </label>

        <button className="w-full rounded-lg bg-d-accent px-4 py-2.5 font-semibold text-d-accent-fg hover:opacity-90 transition">
          Create account
        </button>

        <p className="text-center text-sm text-d-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-d-accent hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
