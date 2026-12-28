"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/i18n/client";
import { TopBar } from "./top-bar";

/** Moves between the dream and the plan. Shown only once they exist. */
export function JourneyBar({ tone, hidden = false }: { tone: "night" | "day"; hidden?: boolean }) {
  const pathname = usePathname();
  const { m } = useLocale();
  const night = tone === "night";
  const links = [
    { href: "/my-dream", label: m.nav.dream },
    { href: "/my-plan", label: m.nav.plan },
  ];
  return (
    <header
      className={`top-0 z-30 transition-opacity duration-500 ${
        night
          ? "fixed inset-x-0 bg-linear-to-b from-night/95 via-night/60 via-55% to-transparent pb-8"
          : "sticky border-b border-day-line bg-day"
      } ${hidden ? "pointer-events-none opacity-0 has-focus-visible:pointer-events-auto has-focus-visible:opacity-100" : ""}`}
    >
      <div className="shell">
        <TopBar>
          <nav aria-label={m.nav.label} className="flex">
            {links.map(({ href, label }) => {
              const current = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`flex min-h-11 items-center whitespace-nowrap px-2 text-[0.9375rem] sm:px-4 ${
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
        </TopBar>
      </div>
    </header>
  );
}
