"use client";

import { useState } from "react";
import { AuthModal } from "./AuthModal";

export function HomeAuthClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [authOpen, setAuthOpen] = useState(false);

  if (isLoggedIn) return null;

  return (
    <>
      <div className="border-b border-d-line bg-d-panel/40 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 md:px-6 flex items-center justify-between">
          <p className="text-sm text-d-muted">
            Sign in to Carrie and the Studio to save your research and write articles.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setAuthOpen(true)}
              className="rounded-lg border border-d-line bg-d-panel px-4 py-2 text-sm font-medium text-d-muted hover:text-d-text hover:border-d-accent/50 transition"
            >
              Sign in
            </button>
            <button
              onClick={() => setAuthOpen(true)}
              className="rounded-lg bg-d-accent px-4 py-2 text-sm font-medium text-d-accent-fg hover:opacity-90 transition"
            >
              Create account
            </button>
          </div>
        </div>
      </div>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
