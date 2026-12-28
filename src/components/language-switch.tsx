"use client";

import { useLocale, useSwitchLocale } from "@/i18n/client";
import { LOCALES } from "@/i18n/locale";
import { SWITCH_LABELS } from "@/i18n/switch-labels";

/** One button per other language, labelled in that language. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { locale } = useLocale();
  const { switchTo, pending } = useSwitchLocale();
  return (
    <span className={`inline-flex ${className}`}>
      {LOCALES.filter((other) => other !== locale).map((other) => (
        <button
          key={other}
          type="button"
          lang={other}
          disabled={pending}
          aria-label={SWITCH_LABELS[other]}
          title={SWITCH_LABELS[other]}
          onClick={() => switchTo(other)}
          className="min-h-11 min-w-11 px-2 text-[0.9375rem] font-semibold uppercase tracking-wide underline-offset-8 hover:underline disabled:opacity-50"
        >
          {other}
        </button>
      ))}
    </span>
  );
}
