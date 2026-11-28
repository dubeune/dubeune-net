import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/auth";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

async function login(formData: FormData) {
  "use server";
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/admin",
    });
  } catch (e) {
    if (e instanceof AuthError) redirect("/login?error=1");
    throw e; // redirects are thrown and must propagate
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if ((await auth())?.user) redirect("/admin");
  const { error } = await searchParams;

  return (
    <div className="dub dub-glow flex flex-1 items-center justify-center px-4 py-20">
      <form action={login} className="w-full max-w-sm space-y-5 rounded-2xl border border-d-line bg-d-panel p-8 backdrop-blur-sm">
        <div>
          <Link href="/" className="text-2xl font-black">
            Dubeune<span className="text-d-accent">.net</span>
          </Link>
          <p className="mt-1 text-sm text-d-muted">Sign in to your account</p>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-500/15 px-4 py-2 text-sm text-red-400">
            Incorrect email or password.
          </p>
        )}
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-d-text">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="your@email.com"
            className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
          />
        </label>
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-d-text">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
          />
        </label>
        <button className="w-full rounded-lg bg-d-accent px-4 py-2.5 font-semibold text-d-accent-fg hover:opacity-90 transition">
          Sign in
        </button>

        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-d-line"></div>
          </div>
          <div className="relative bg-d-panel px-3 text-xs uppercase tracking-wider text-d-muted">
            Or continue with
          </div>
        </div>

        <GoogleSignInButton callbackUrl="/admin" />

        <div className="pt-2 border-t border-d-line/50 text-center text-sm text-d-muted">
          Don't have an account?{" "}
          <Link href="/register" className="text-d-accent hover:underline font-medium">
            Create one
          </Link>
        </div>
      </form>
    </div>
  );
}
