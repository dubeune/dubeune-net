"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!res?.ok) {
        setError("Incorrect email or password.");
      } else {
        onClose();
        router.push("/admin");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setError("");
        setMode("login");
        setEmail("");
        setPassword("");
        setName("");
        setConfirmPassword("");
        // Auto-fill email for convenience
        setEmail(email);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm rounded-2xl border border-d-line bg-d-panel p-8 relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-d-muted hover:text-d-text text-2xl"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="mb-6">
          <Link href="/" className="text-2xl font-black">
            Dubeune<span className="text-d-accent">.net</span>
          </Link>
          <p className="mt-1 text-sm text-d-muted">
            {mode === "login" ? "Sign in to your account" : "Create your account"}
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-500/15 px-4 py-2 text-sm text-red-400 mb-4">
            {error}
          </p>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-d-text">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
                className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-d-text">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-d-accent px-4 py-2.5 font-semibold text-d-accent-fg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
            <p className="text-center text-sm text-d-muted">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                  setEmail("");
                  setPassword("");
                }}
                className="text-d-accent hover:underline font-medium"
              >
                Create one
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-d-text">Full name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Your name"
                className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-d-text">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
                className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-d-text">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-d-text">Confirm password</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Repeat password"
                className="w-full rounded-lg border border-d-line bg-d-panel2 px-4 py-2.5 text-d-text placeholder:text-d-muted focus:border-d-accent focus:outline-none transition"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-d-accent px-4 py-2.5 font-semibold text-d-accent-fg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
            <p className="text-center text-sm text-d-muted">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setName("");
                  setConfirmPassword("");
                }}
                className="text-d-accent hover:underline font-medium"
              >
                Sign in
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
