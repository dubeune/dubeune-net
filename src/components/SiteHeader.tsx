import Link from "next/link";
import { breakingArticles, navCategories } from "@/lib/queries";
import { SITE_NAME } from "@/lib/utils";

export async function SiteHeader() {
  const [categories, breaking] = await Promise.all([navCategories(), breakingArticles()]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/95 backdrop-blur">
      {breaking.length > 0 && (
        <div className="bg-accent text-white">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-1.5 text-sm md:px-6">
            <span className="rounded-sm bg-white px-1.5 text-[11px] font-black uppercase tracking-wider text-accent">
              Breaking
            </span>
            <Link href={`/article/${breaking[0].slug}`} className="truncate font-medium hover:underline">
              {breaking[0].title}
            </Link>
          </div>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 md:px-6">
        <Link href="/" className="text-2xl font-black tracking-tight">
          Dubeune<span className="text-accent">.net</span>
          <span className="sr-only"> — {SITE_NAME}</span>
        </Link>
        <nav className="no-scrollbar hidden flex-1 gap-5 overflow-x-auto text-sm font-medium text-zinc-300 md:flex">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="whitespace-nowrap hover:text-black">
              {c.name}
            </Link>
          ))}
        </nav>
        <form action="/search" className="ml-auto">
          <input
            type="search"
            name="q"
            placeholder="Search"
            aria-label="Search articles"
            className="w-32 rounded-full border border-line bg-zinc-950 px-4 py-1.5 text-sm placeholder:text-zinc-500 focus:w-48 focus:border-zinc-500 focus:outline-none md:w-44"
          />
        </form>
        <Link
          href="/login"
          className="shrink-0 rounded-full bg-black px-4 py-1.5 text-sm font-semibold text-white hover:bg-accent"
        >
          Log in
        </Link>
      </div>
      {categories.length > 0 && (
        <nav className="no-scrollbar flex gap-5 overflow-x-auto px-4 pb-2 text-sm text-zinc-300 md:hidden">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="whitespace-nowrap">
              {c.name}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
