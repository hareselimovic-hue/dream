"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition, type ReactNode } from "react";
import { LOCALE_COOKIE, type Locale } from "./locale";
import type { Messages } from "./messages/en";

const LocaleContext = createContext<{ locale: Locale; m: Messages } | null>(null);

export function LocaleProvider({ locale, m, children }: { locale: Locale; m: Messages; children: ReactNode }) {
  return <LocaleContext value={{ locale, m }}>{children}</LocaleContext>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale needs a LocaleProvider");
  return value;
}

/** Remembers the choice for a year and redraws the page in place. */
export function useSwitchLocale() {
  const router = useRouter();
  const [pending, begin] = useTransition();
  const switchTo = (locale: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
    begin(() => router.refresh());
  };
  return { switchTo, pending };
}
