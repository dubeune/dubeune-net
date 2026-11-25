import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-zinc-500 md:flex-row md:items-center md:justify-between md:px-6">
        <p>&copy; {new Date().getFullYear()} Dubeune.net. All rights reserved.</p>
        <Link href="/login" className="hover:text-zinc-300">
          Staff sign in
        </Link>
      </div>
    </footer>
  );
}
