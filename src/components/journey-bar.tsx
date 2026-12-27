"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "./wordmark";

const LINKS = [
  { href: "/vision", label: "Vision" },
  { href: "/blueprint", label: "Blueprint" },
  { href: "/cinema", label: "Cinema" },
];

/** Moves between the three results. Shown only once they exist. */
export function JourneyBar({ tone }: { tone: "night" | "day" }) {
  const pathname = usePathname();
  const night = tone === "night";
  return (
    <header
      className={
        night
          ? "fixed inset-x-0 top-0 z-30 bg-linear-to-b from-night/95 via-night/70 via-55% to-transparent pb-10"
          : "sticky top-0 z-30 border-b border-day-line bg-day"
      }
    >
      <div className="shell flex items-center justify-between py-2">
        <Wordmark />
        <nav aria-label="Your dream" className="-mr-2 flex">
          {LINKS.map(({ href, label }) => {
            const current = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-11 items-center px-2 text-[0.9375rem] sm:px-4 ${
                  current
                    ? `font-semibold underline decoration-2 underline-offset-8 ${night ? "decoration-sun" : "decoration-ember"}`
                    : night
                      ? "text-screen hover:text-sun-bright"
                      : "text-ink-soft hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
