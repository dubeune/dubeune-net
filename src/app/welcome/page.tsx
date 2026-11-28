import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Welcome",
  description:
    "Dubeune.net is a curated directory of the best learning resources, creators and communities, all in one place.",
};

const features = [
  {
    title: "Curated sources",
    body: "Hand-picked creators, publishers and communities, each with a short description of what they're best for.",
  },
  {
    title: "Browse by topic",
    body: "Jump straight to what you're learning, from AI and admin work to development and community.",
  },
  {
    title: "Every link in one place",
    body: "Websites, YouTube channels, playlists and blogs from each source, gathered on a single card.",
  },
  {
    title: "Your own notebook",
    body: "Save notes and checklists from any resource and keep your research together.",
  },
];

const steps = [
  { n: "1", title: "Explore", body: "Scroll the directory or search for a creator or topic." },
  { n: "2", title: "Filter", body: "Narrow it down by topic to find what fits your goals." },
  { n: "3", title: "Learn", body: "Open the links, take notes and come back anytime." },
];

export default function WelcomePage() {
  return (
    <main className="flex-1 bg-[#8e9aa6] text-[#18181b]">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/welcome" className="text-lg font-bold tracking-tight">
          Dubeune<span className="text-[#e50914]">.net</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link href="/" className="hover:text-[#e50914]">
            Directory
          </Link>
          <Link
            href="/login"
            className="rounded-full bg-[#18181b] px-4 py-1.5 text-white hover:bg-[#e50914]"
          >
            Sign in
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 text-center sm:pt-24">
        <p className="mb-4 inline-block rounded-full border border-[#6f7b87] bg-[#7f8b97] px-3 py-1 text-xs font-semibold uppercase tracking-widest">
          A curated resource directory
        </p>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Find the best places to learn,{" "}
          <span className="text-[#e50914]">all in one spot.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[#3f3f46]">
          Dubeune.net gathers the creators, communities and courses worth your time, so you can
          stop searching and start learning.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="rounded-full bg-[#e50914] px-7 py-3 font-semibold text-white shadow-lg hover:bg-[#b8070f]"
          >
            Browse the directory
          </Link>
          <Link
            href="/register"
            className="rounded-full border-2 border-[#18181b] px-7 py-3 font-semibold hover:bg-[#18181b] hover:text-white"
          >
            Create an account
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-[#7f8b97] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">Why Dubeune.net</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-[#6f7b87] bg-[#8e9aa6] p-6 shadow-sm"
              >
                <div className="mb-4 h-1.5 w-10 rounded-full bg-[#e50914]" />
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3f3f46]">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">How it works</h2>
        <ol className="mt-12 grid gap-8 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#18181b] text-lg font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-[#3f3f46]">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Final CTA */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-4xl rounded-3xl bg-[#18181b] px-8 py-14 text-center text-white">
          <h2 className="text-3xl font-bold tracking-tight">Ready to start exploring?</h2>
          <p className="mx-auto mt-3 max-w-xl text-[#d4d4d8]">
            Open the directory and find your next favorite resource.
          </p>
          <Link
            href="/"
            className="mt-8 inline-block rounded-full bg-[#e50914] px-7 py-3 font-semibold text-white hover:bg-[#b8070f]"
          >
            Browse the directory
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#6f7b87] py-6 text-center text-sm text-[#3f3f46]">
        © {new Date().getFullYear()} Dubeune.net
      </footer>
    </main>
  );
}
