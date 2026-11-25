"use client";

import Link from "next/link";
import { useRef, useState, useEffect, useCallback } from "react";

/** Netflix-style horizontally scrolling row with arrow buttons and swipe support. */
export function CardRow({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="group/row relative">
      <div className="mx-auto flex max-w-7xl items-baseline justify-between px-4 md:px-6">
        <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
        {href && (
          <Link href={href} className="text-sm text-zinc-400 hover:text-black">
            See all &rsaquo;
          </Link>
        )}
      </div>

      <div className="relative">
        {canLeft && (
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollBy(-1)}
            className="absolute inset-y-0 left-0 z-40 hidden w-12 items-center justify-center bg-gradient-to-r from-white to-transparent text-3xl text-black opacity-0 transition group-hover/row:opacity-100 md:flex"
          >
            &#8249;
          </button>
        )}
        <div
          ref={scroller}
          onScroll={update}
          className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 py-8 md:gap-4 md:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
        >
          {children}
        </div>
        {canRight && (
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollBy(1)}
            className="absolute inset-y-0 right-0 z-40 hidden w-12 items-center justify-center bg-gradient-to-l from-white to-transparent text-3xl text-black opacity-0 transition group-hover/row:opacity-100 md:flex"
          >
            &#8250;
          </button>
        )}
      </div>
    </section>
  );
}
