"use client";

import { useLocale } from "@/i18n/client";

/** What we say instead of a dream: people first, or a plain no. */
export function HelpPanel({ status }: { status: "support" | "declined" }) {
  const { goal } = useLocale().m;
  if (status === "declined") return <p className="mt-3 text-sun-bright">{goal.declined}</p>;
  return (
    <div className="mt-4 rounded-screen border border-sun p-5">
      <p className="font-semibold">{goal.supportTitle}</p>
      <p className="mt-1">
        {goal.supportText}{" "}
        <a className="underline" href="https://findahelpline.com" rel="noreferrer">
          findahelpline.com
        </a>
        . {goal.supportDanger}
      </p>
    </div>
  );
}
